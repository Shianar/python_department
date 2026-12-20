"""Проверка заданий «Напиши сам».

Работает внутри Pyodide (в браузере, в отдельном потоке) и в тестах Node.
Главное правило: код, который принимает Python, никогда не отклоняется
за стиль. Стиль (пробелы вокруг =, ширина отступа) — только замечание
после успешного решения.

check_json(code, task_json) -> str (JSON с вердиктом)
"""
import ast
import builtins
import difflib
import io
import json
import keyword
import re
import sys
import tokenize

FILENAME = '<ваш код>'
LINE_LIMIT = 20000          # исполненных строк: защита от бесконечного цикла
OUTPUT_LINE_LIMIT = 300     # строк вывода
OUTPUT_CHAR_LIMIT = 20000   # символов вывода
SHOW_LINES = 40             # сколько строк вывода вернуть интерфейсу


class StepLimit(BaseException):
    pass


class OutputLimit(BaseException):
    pass


class InputNotAllowed(Exception):
    pass


class Capture(io.TextIOBase):
    def __init__(self):
        self.parts = []
        self.size = 0
        self.line_breaks = 0

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        self.parts.append(s)
        self.size += len(s)
        self.line_breaks += s.count('\n')
        if self.line_breaks > OUTPUT_LINE_LIMIT or self.size > OUTPUT_CHAR_LIMIT:
            raise OutputLimit()
        return len(s)

    def text(self):
        return ''.join(self.parts)


def output_lines(text):
    lines = [line.rstrip() for line in text.split('\n')]
    while lines and lines[-1] == '':
        lines.pop()
    return lines


# ---------------------------------------------------------------- syntax

QUOTES = {'“', '”', '„', '«', '»', '‘', '’'}
DASHES = {'–', '—', '−'}
CASED = {'For': 'for', 'While': 'while', 'If': 'if', 'Else': 'else', 'In': 'in',
         'Break': 'break', 'Continue': 'continue', 'Print': 'print', 'Range': 'range',
         'Elif': 'elif', 'Def': 'def', 'Return': 'return', 'DEF': 'def', 'AND': 'and', 'OR': 'or', 'NOT': 'not', 'And': 'and', 'Or': 'or', 'Not': 'not', 'ELSE': 'else', 'IF': 'if', 'Type': 'type', 'Int': 'int', 'Str': 'str', 'Float': 'float',
         'true': 'True', 'false': 'False', 'none': 'None', 'TRUE': 'True', 'FALSE': 'False', 'NONE': 'None'}
NAME_RE = r'[^\W\d]\w*'


def first_word(text):
    word = ''
    for ch in (text or '').strip():
        if ch.isalnum() or ch == '_':
            word += ch
        else:
            break
    return word


def explain_syntax(error):
    msg = error.msg or ''
    text = (error.text or '').rstrip('\n')
    word = first_word(text)
    if isinstance(error, TabError):
        return 'tabs', 'В отступах смешаны табуляция и пробелы. Используйте только пробелы — по 4 на уровень.'
    bare = re.sub(r'"[^"]*"|\'[^\']*\'', '', text)  # операторы ищем вне строк
    if '===' in bare or '!==' in bare:
        return 'js_op', 'В Python нет === и !==. Равенство — ==, неравенство — !=.'
    if '<>' in bare:
        return 'ne_old', 'Знак <> остался в старом Python. Сейчас неравенство пишется так: !='
    if '&&' in bare:
        return 'and_symbol', 'В Python нет &&. «И» пишется словом: and.'
    if '||' in bare:
        return 'or_symbol', 'В Python нет ||. «Или» пишется словом: or.'
    m = re.search(r'(?<!=)!(?!=)\s*([^\W\d]\w*)', bare)
    if m:
        return 'not_symbol', f'Отрицание в Python — слово not, а не «!»: not {m.group(1)}.'
    m = re.search(r'\b(AND|And|OR|Or|NOT|Not)\b', bare)
    if m and msg.startswith('invalid syntax'):
        return 'logic_case', f'Python различает регистр: логические операторы пишутся строчными — {m.group(1).lower()}, а не {m.group(1)}.'
    m = re.search(r'\b(and|or)\s*(?:[<>]=?|[=!]=)', bare)
    if m:
        return 'and_incomplete', f'После {m.group(1)} нужно полное условие с именем: age >= 18 {m.group(1)} age < 65 — имя повторяется.'
    m = re.search(r'(?<![<>=!])=([<>])', bare)
    if m:
        return 'arrow_op', f'Такого оператора нет: сначала знак сравнения, потом равно — {m.group(1)}=, а не ={m.group(1)}.'
    if re.search(r'=!(?!=)', bare):
        return 'bang_order', 'Неравенство пишется так: сначала !, потом = — то есть !='
    m = re.search(r'([<>!=])\s+=(?!=)', bare)
    if m and msg.startswith('invalid syntax'):
        return 'split_op', f'Двойной знак пишется слитно, без пробела: {m.group(1)}=, а не {m.group(1)} =.'
    if msg.startswith("expected '('") and word == 'def':
        return 'def_parens', 'После имени функции нужны круглые скобки, даже пустые: def greet():'
    if msg.startswith('parameter without a default follows parameter with a default'):
        return 'default_order', 'Параметры со значением по умолчанию ставят после обычных: def make(part, count=1).'
    if "'return' outside function" in msg:
        return 'return_outside', 'return работает только внутри функции. Похоже, у этой строки нет отступа и она вышла из тела def.'
    if msg.startswith('positional argument follows keyword argument'):
        return 'positional_after_kw', 'Сначала позиционные аргументы, потом именованные: make("болт", count=3), а не make(count=3, "болт").'
    if msg.startswith('keyword argument repeated'):
        return 'kw_repeated', 'Один и тот же именованный аргумент передан дважды.'
    if word in ('elseif', 'elsif', 'elsef', 'elsei'):
        return 'else_if', f'«{word}» Python не знает. «Иначе если» пишется так: elif.'
    if msg.startswith("expected ':'") and word == 'else':
        rest = text.strip()[4:].strip()
        if rest.startswith('if'):
            return 'else_if', 'В Python нет else if — пишется одним словом: elif условие:'
        if rest:
            return 'else_condition', 'У else нет условия: просто else: — он срабатывает, когда все проверки выше оказались ложными.'
    if msg.startswith('invalid syntax') and word == 'elif' and text.strip().rstrip(':').strip() == 'elif':
        return 'elif_empty', 'После elif нужно условие: elif age >= 16:'
    if msg.startswith('invalid syntax') and word in ('else', 'elif') and text.strip().startswith(word):
        return 'orphan_else', f'{word} без своего if. Он должен стоять сразу после блока if — на том же отступе, что и if, без посторонних строк между ними.'
    if msg.startswith("expected ':'"):
        return 'colon', 'После заголовка цикла или условия должно стоять двоеточие.'
    if msg.startswith('expected an indented block'):
        what = ''
        if "'" in msg:
            what = msg.split("'")[1]
        head = f'после {what}' if what else 'после строки с двоеточием'
        return 'no_indent', f'Тело {head} должно быть сдвинуто вправо на 4 пробела.'
    if msg.startswith('unexpected indent'):
        return 'extra_indent', 'Строка сдвинута вправо без причины: лишний отступ.'
    if msg.startswith('unindent does not match'):
        return 'mixed_indent', 'Отступ не совпадает ни с одним уровнем выше. Строки одного блока должны быть сдвинуты одинаково.'
    if 'was never closed' in msg:
        return 'bracket', 'Скобка открыта, но не закрыта.'
    if msg.startswith('unmatched') or 'does not match opening parenthesis' in msg:
        return 'bracket', 'Скобки не сходятся: лишняя или не та закрывающая скобка.'
    if msg.startswith('unterminated'):
        return 'quote', 'Строка не закрыта: не хватает закрывающей кавычки.'
    if msg.startswith('invalid character') and any(ch in msg for ch in '≥≤≠'):
        return 'math_symbol', 'Математические знаки ≥, ≤ и ≠ в коде не работают. В Python пишут >=, <= и !=.'
    if msg.startswith('invalid character'):
        if any(q in msg for q in QUOTES):
            return 'smart_quotes', 'Кавычки типографские. В коде нужны прямые: " или \'.'
        if any(d in msg for d in DASHES):
            return 'dash', 'Вместо минуса стоит тире. В коде нужен обычный дефис-минус: -'
        return 'bad_char', 'В строке символ, которого не бывает в коде Python.'
    if msg.startswith('Missing parentheses in call to'):
        return 'print_parens', 'У print обязательно круглые скобки: print(day).'
    if "Maybe you meant '==' or ':='" in msg:
        return 'assign_vs_eq', 'В условии нужно сравнение ==, а одинарный = — это присваивание.'
    span = text[error.offset - 1:(error.end_offset or 0) - 1] if error.offset and error.end_offset and error.end_offset > error.offset else ''
    if 'Perhaps you forgot a comma' in msg and re.fullmatch(NAME_RE + r'\s+' + NAME_RE, span.strip()):
        pair = ' '.join(span.split())
        return 'space_or_comma', f'Python видит два имени подряд: «{pair}». Если это одно имя — пробела в нём быть не может: {pair.replace(" ", "_")}. Если два значения — между ними нужна запятая.'
    if 'Perhaps you forgot a comma' in msg:
        return 'comma', 'Похоже, между значениями пропущена запятая.'
    if "'break' outside loop" in msg:
        return 'break_outside', 'break стоит вне цикла. Он работает только внутри тела цикла — проверьте отступ.'
    if "'continue' not properly in loop" in msg:
        return 'break_outside', 'continue стоит вне цикла. Он работает только внутри тела цикла — проверьте отступ.'
    if msg.startswith('invalid decimal literal'):
        return 'number_name', 'Число вплотную к букве: имя не может начинаться с цифры. Цифру можно поставить в конец: cats_2.'
    if msg.startswith('cannot assign to True') or msg.startswith('cannot assign to False') or msg.startswith('cannot assign to None'):
        what = msg.split()[-1]
        return 'assign_constant', f'{what} — встроенное значение Python, а не имя. Переменной нужно своё имя.'
    if msg.startswith('cannot assign to') or msg.startswith('cannot assign'):
        left = text.split('=')[0].strip() if '=' in text else ''
        if re.fullmatch(NAME_RE + r'(?:-\w+)+', left):
            return 'dash_name', f'Дефис в имени Python читает как минус. Соедините слова подчёркиванием: {left.replace("-", "_")}.'
        if re.fullmatch(r'[\d.]+|".*"|\'.*\'', left):
            return 'assign_target', 'Слева от = должно стоять имя, а значение — справа: cats = 5, а не 5 = cats.'
        return 'assign_target', 'Слева от = должно быть имя переменной.'
    if msg.startswith('invalid syntax') and keyword.iskeyword(span.strip()) and span.strip() not in ('True', 'False', 'None'):
        return 'keyword_name', f'«{span.strip()}» — ключевое слово Python, оно занято языком и именем переменной быть не может. Возьмите другое, например {span.strip()}_name.'
    if msg.startswith('invalid syntax'):
        m = re.match(r'\s*(' + NAME_RE + r')(?:\s+' + NAME_RE + r')+\s*=(?!=)', text)
        if m and keyword.iskeyword(m.group(1)) is False and not any(keyword.iskeyword(w) for w in re.findall(NAME_RE, text.split('=')[0])):
            left = ' '.join(text.split('=')[0].split())
            return 'space_in_name', f'В имени не может быть пробела: «{left}» — это два слова. Соедините их подчёркиванием: {left.replace(" ", "_")}.'
        m = re.match(r'\s*(' + NAME_RE + r')\s*=(?!=)', text)
        if m and keyword.iskeyword(m.group(1)):
            return 'keyword_name', f'«{m.group(1)}» — ключевое слово Python, оно занято языком. Возьмите другое имя, например {m.group(1)}_name.'
    if word in CASED:
        return 'case', f'Python различает регистр: нужно «{CASED[word]}», а не «{word}».'
    if word and not keyword.iskeyword(word):
        guess = difflib.get_close_matches(word, ['for', 'while', 'if', 'else', 'elif', 'print', 'break', 'continue'], n=1, cutoff=0.6)
        if guess and guess[0] != word:
            return 'typo', f'«{word}» — такого слова Python не знает. Может быть, «{guess[0]}»?'
    if word == 'for' and ' in ' not in f' {text} ':
        return 'for_in', 'В заголовке for нужно слово in: for day in range(1, 6):'
    return 'syntax', 'Python не смог разобрать эту строку.'


# --------------------------------------------------------------- runtime

def user_line(tb):
    line = None
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == FILENAME:
            line = tb.tb_lineno
        tb = tb.tb_next
    return line


def node_at(tree, line, kinds):
    if tree is None or line is None:
        return []
    return [n for n in ast.walk(tree) if isinstance(n, kinds) and getattr(n, 'lineno', None) == line]


def explain_runtime(error, env, tree=None, line=None):
    name = type(error).__name__
    msg = str(error)
    if isinstance(error, InputNotAllowed):
        return 'input', 'input() здесь не нужен: все данные уже есть в задании.'
    if isinstance(error, UnboundLocalError):
        local = msg.split("'")[1] if "'" in msg else '?'
        return 'unbound_local', f'Внутри функции {local} — локальная переменная: ей что-то присваивают в теле функции, а читать её до присваивания нельзя. Передайте значение параметром и верните результат через return.'
    if isinstance(error, NameError) and tree is not None:
        missing = getattr(error, 'name', None) or (msg.split("'")[1] if "'" in msg else '')
        later = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == missing and line is not None and n.lineno > line]
        if later:
            return 'call_before_def', f'Вызов стоит раньше чертежа: Python читает программу сверху вниз, а def {missing} появляется только на строке {later[0].lineno}. Перенесите определение выше вызова.'
    if isinstance(error, TypeError) and 'required positional argument' in msg:
        fn = msg.split('(')[0]
        need = re.findall(r"'([^']+)'", msg.split(':', 1)[-1])
        return 'missing_arg', f'{fn}() не получила {", ".join(need)}: сколько параметров в определении, столько аргументов нужно и при вызове — или значение по умолчанию.'
    if isinstance(error, TypeError) and 'positional argument' in msg and 'were given' in msg:
        fn = msg.split('(')[0]
        return 'extra_arg', f'{fn}() получила больше аргументов, чем у неё параметров. Сверьте вызов с определением.'
    if isinstance(error, TypeError) and 'unexpected keyword argument' in msg and 'print()' not in msg:
        fn = msg.split('(')[0]
        bad = msg.split("'")[-2] if msg.count("'") >= 2 else '?'
        return 'unknown_kwarg', f'У {fn}() нет параметра {bad}. Имена именованных аргументов должны совпадать с параметрами в def.'
    if isinstance(error, TypeError) and 'NoneType' in msg:
        return 'none_result', 'Здесь вместо числа оказался None — так выглядит результат функции без return. print внутри функции показывает значение на экране, но вызвавшему коду ничего не передаёт. Нужен return.'
    if isinstance(error, NameError):
        missing = getattr(error, 'name', None) or (msg.split("'")[1] if "'" in msg else '')
        if missing in CASED:
            return 'case', f'Python различает регистр: нужно «{CASED[missing]}», а не «{missing}».'
        if missing in ('math', 'random'):
            return 'no_import', f'Модуль {missing} нужно сначала подключить: в начале программы строка import {missing}.'
        for stmt in node_at(tree, line, ast.Expr):
            v = stmt.value
            if isinstance(v, ast.Compare) and isinstance(v.left, ast.Name) and v.left.id == missing and isinstance(v.ops[0], ast.Eq):
                return 'eq_not_assign', f'== только сравнивает, а сравнивать «{missing}» пока не с чем: имя ещё не создано. Для присваивания нужен один знак: {missing} = …'
        if tree is not None and any(isinstance(n, ast.AnnAssign) and n.value is None and isinstance(n.target, ast.Name) and n.target.id == missing for n in ast.walk(tree)):
            return 'colon_assign', f'Строка «{missing}: …» ничего не присваивает: двоеточие вместо знака =. Нужно {missing} = …'
        known = [n for n in dir(builtins) if not n.startswith('_')] + [n for n in env if not n.startswith('_')]
        guess = difflib.get_close_matches(missing, known, n=1, cutoff=0.6)
        in_compare = tree is not None and any(isinstance(c, ast.Compare) and any(isinstance(x, ast.Name) and x.id == missing for x in ast.walk(c)) for c in ast.walk(tree))
        if not guess and missing and (not missing.isascii() or (in_compare and any(ch.isdigit() for ch in missing))):
            return 'missing_quotes', f'Имя «{missing}» нигде не определено. Если это текст, а не переменная, его нужно взять в кавычки: "{missing}".'
        hint = f' Может быть, «{guess[0]}»?' if guess else ' Сначала присвойте ему значение.'
        return 'name', f'Имя «{missing}» нигде не определено.{hint}'
    if isinstance(error, TypeError) and 'unexpected keyword argument' in msg and 'print()' in msg:
        return 'assign_in_print', 'Внутри print один знак = читается как именованный аргумент, а не как сравнение. Для проверки равенства нужно ==.'
    if isinstance(error, TypeError) and 'not supported between instances of' in msg:
        parts = msg.split("'")
        op, left, right = (parts[1], parts[3], parts[5]) if len(parts) >= 6 else ('<', '?', '?')
        return 'compare_types', f'Python не может решить, что больше: {left} или {right} — оператор {op} для них не определён. Равенство проверить можно, оно просто даст False. Или приведите значения к одному типу, например int(…).'
    if isinstance(error, TypeError) and 'object is not callable' in msg:
        for call in node_at(tree, line, ast.Call):
            f = call.func
            if isinstance(f, ast.Name) and f.id in env and hasattr(builtins, f.id):
                return 'shadowed', f'{f.id} больше не функция: выше в коде имя {f.id} связали с другим значением. Назовите переменную иначе, например my_{f.id}.'
    if isinstance(error, ValueError) and 'invalid literal for int()' in msg:
        bad = msg.split(':', 1)[1].strip() if ':' in msg else ''
        return 'int_value', f'int() превращает в целое только строку из цифр. {bad} — не такая строка.' + (' Для дробных чисел есть float().' if '.' in bad or ',' in bad else '')
    if isinstance(error, ValueError) and 'could not convert string to float' in msg:
        return 'float_value', 'float() не смог прочитать строку как число. Дробную часть отделяют точкой: "12.5".'
    if isinstance(error, TypeError) and 'append() takes exactly one argument' in msg:
        return 'append_args', 'append принимает ровно одну вещь. Для нескольких — несколько вызовов append или extend([…]).'
    if isinstance(error, TypeError) and "'list' object is not callable" in msg:
        return 'call_list', 'Номерок пишут в квадратных скобках: coats[0], а не coats(0). Круглые скобки — это вызов функции.'
    if isinstance(error, TypeError) and 'list indices must be integers' in msg:
        return 'index_type', 'Номерок — целое число: coats[0], coats[-1]. Строка или дробь номером ячейки быть не могут.'
    if isinstance(error, AttributeError) and "'NoneType' object has no attribute" in msg:
        return 'none_attr', 'Здесь вместо списка оказался None. Похоже, выше стоит строка вида coats = coats.append(…): append меняет список на месте и ничего не возвращает, поэтому присваивать его результат нельзя.'
    if isinstance(error, AttributeError) and "'list' object has no attribute" in msg:
        attr = msg.split("'")[-2] if msg.count("'") >= 4 else '?'
        hint = {'push': 'append', 'add': 'append', 'push_back': 'append', 'length': 'len(coats)', 'size': 'len(coats)', 'len': 'len(coats)', 'delete': 'pop или remove', 'removeAt': 'pop(i)'}.get(attr, 'append, insert, pop или remove')
        return 'no_method', f'У списка нет метода {attr}. Здесь нужен {hint}.'
    if isinstance(error, IndexError) and 'list index out of range' in msg:
        return 'index', 'Ячейки с таким номером нет. Номера идут с нуля, поэтому последний на единицу меньше длины списка. Последняя вещь — всегда [-1].'
    if isinstance(error, IndexError) and 'pop from empty list' in msg:
        return 'pop_empty', 'Список пуст — изымать нечего.'
    if isinstance(error, ValueError) and 'list.remove(x): x not in list' in msg:
        return 'remove_missing', 'remove не нашёл такую вещь в списке. Проверьте написание: регистр и буквы должны совпадать точно.'
    if isinstance(error, TypeError):
        if 'can only concatenate str' in msg or 'unsupported operand type(s) for +' in msg and 'str' in msg:
            return 'str_plus_int', 'Строку и число нельзя сложить через +. Передайте их в print через запятую или превратите число в строку: str(n).'
        if 'object is not iterable' in msg:
            return 'not_iterable', 'for перебирает коллекцию или range(), а не одно число: for i in range(n):'
        if "'float' object cannot be interpreted as an integer" in msg:
            return 'range_float', 'range() принимает только целые числа.'
        return 'type', 'Операция не подходит для этого типа значения.'
    if isinstance(error, ZeroDivisionError):
        return 'zero', 'Деление на ноль.'
    if isinstance(error, IndexError):
        return 'index', 'Обращение к позиции, которой в списке нет.'
    if isinstance(error, (ValueError, AttributeError, KeyError)):
        return name.lower(), 'Python остановил программу с ошибкой.'
    return 'runtime', 'Python остановил программу с ошибкой.'


# ---------------------------------------------------------------- output

def as_int(values):
    try:
        return [int(v) for v in values]
    except ValueError:
        return None


def diagnose(actual, expected):
    if not actual:
        return 'empty', 'Программа ничего не вывела.'
    if len(expected) > 1 and actual == expected[:-1]:
        note = ' Если это range — правая граница в него не входит.' if as_int(expected) is not None else ''
        return 'missing_last', f'Не хватает последней строки «{expected[-1]}».{note}'
    if len(expected) > 1 and len(actual) == 1 and actual[0].split() == expected:
        return 'one_line', 'Всё вывелось в одну строку, а нужно каждое значение на отдельной.'
    if len(expected) > 1 and actual == [expected[-1]]:
        return 'once', 'Вывелось только последнее значение. Похоже, print стоит после цикла, а не внутри тела.'
    if len(expected) > 1 and actual == expected[1:]:
        return 'missing_first', f'Пропущена первая строка «{expected[0]}».'
    if actual[:-1] == expected and actual:
        return 'extra_last', f'Лишняя последняя строка «{actual[-1]}».'
    if actual[1:] == expected:
        return 'extra_first', f'Лишняя первая строка «{actual[0]}».'
    a2, e2 = as_int(actual), as_int(expected)
    if a2 and e2 and len(a2) == len(e2) == 2 and e2[1] == e2[0] - 1 and a2[1] == a2[0]:
        return 'len_index', 'Длина и последний индекс совпали, а это разные цифры: номера идут с нуля, поэтому последний индекс на единицу меньше длины.'
    bools = {'True', 'False'}
    if set(expected) <= bools and any(re.search(r'\S\s*(?:[<>]=?|[=!]=)\s*\S', x) for x in actual):
        return 'quoted_compare', 'Напечатан сам текст сравнения, а не результат: в кавычках это просто строка. Уберите кавычки — тогда Python вычислит True или False.'
    if len(actual) == len(expected) > 1 and set(actual + expected) <= bools and all(x != y for x, y in zip(actual, expected)):
        return 'inverted_bool', 'Каждый ответ наоборот. Похоже, перепутаны знаки: > и <, == и !=.'
    if len(actual) == len(expected) and set(actual + expected) <= bools:
        wrong = [i + 1 for i, (x, y) in enumerate(zip(actual, expected)) if x != y]
        return 'bool_mismatch', f'Не сходится {", ".join(map(str, wrong))}-я строка вывода: вместо {expected[wrong[0] - 1]} получилось {actual[wrong[0] - 1]}. Проверьте знак сравнения в этой строке.'
    if len(actual) == len(expected) and all(x.startswith("<class '") for x in actual + expected):
        for i, (x, y) in enumerate(zip(actual, expected)):
            if x == y:
                continue
            got, want = x[8:-2], y[8:-2]
            if got == 'str':
                return 'quoted_value', f'{i + 1}-я строка вывода: ожидался {want}, а получилась строка str. Похоже, значение взято в кавычки — кавычки превращают в текст что угодно, даже цифры и True.'
            if want == 'float' and got == 'int':
                return 'int_not_float', f'{i + 1}-я строка вывода: ожидался float. У дробного числа должна быть точка: 12.5 — и даже 5.0.'
            if want == 'float' and got == 'tuple':
                return 'comma_decimal', f'{i + 1}-я строка вывода: получился кортеж tuple. Дробную часть в Python отделяют точкой, а не запятой: 12.5.'
            if want == 'bool':
                return 'not_bool', f'{i + 1}-я строка вывода: ожидался bool. Логические значения — True и False, с большой буквы и без кавычек.'
            return 'wrong_type', f'{i + 1}-я строка вывода: ожидался {want}, а получился {got}.'
    a, e = as_int(actual), as_int(expected)
    if a is not None and e is not None and len(a) == len(e):
        if a == [x - 1 for x in e]:
            return 'shift_down', 'Каждое значение на единицу меньше нужного: возможно, счёт начался с 0.'
        if a == [x + 1 for x in e]:
            return 'shift_up', 'Каждое значение на единицу больше нужного.'
    if len(expected) > 1 and actual == expected[::-1]:
        return 'reversed', 'Значения верные, но в обратном порядке.'
    if [x.replace('ё', 'е').replace('Ё', 'Е') for x in actual] == [x.replace('ё', 'е').replace('Ё', 'Е') for x in expected]:
        return 'yo', 'Текст отличается буквой «ё»: для Python «ё» и «е» — разные символы. Скопируйте строку из задания точно.'
    if [x.lower() for x in actual] == [x.lower() for x in expected]:
        return 'case', 'Текст совпадает, кроме больших и маленьких букв.'
    if [' '.join(x.split()) for x in actual] == [' '.join(x.split()) for x in expected]:
        return 'spaces', 'Текст совпадает, кроме пробелов.'
    return 'different', 'Вывод не совпадает с ожидаемым.'


# ------------------------------------------------------------- structure

def is_print(node):
    return isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'print'


def assigned_names(tree):
    names = []
    for n in ast.walk(tree):
        targets = n.targets if isinstance(n, ast.Assign) else [n.target] if isinstance(n, (ast.AugAssign, ast.AnnAssign, ast.For)) else []
        for t in targets:
            for x in ast.walk(t):
                if isinstance(x, ast.Name) and x.id not in names:
                    names.append(x.id)
    return names


def is_call(node, *names):
    return isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in names


def self_update(tree):
    for n in ast.walk(tree):
        if isinstance(n, ast.AugAssign) and isinstance(n.target, ast.Name):
            return True
        if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name):
            if any(isinstance(x, ast.Name) and x.id == n.targets[0].id for x in ast.walk(n.value)):
                return True
    return False


def user_called(tree):
    funcs = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    return any(isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in funcs for n in ast.walk(tree))


def method_called(tree, name):
    return any(isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == name for n in ast.walk(tree))


def is_elif(node, parent):
    """elif в AST — это if внутри orelse, начинающийся на той же колонке, что и родитель."""
    return isinstance(node, ast.If) and len(parent.orelse) == 1 and node.col_offset == parent.col_offset


def has_else(tree):
    for n in ast.walk(tree):
        if isinstance(n, ast.If) and n.orelse and not is_elif(n.orelse[0], n):
            return True
    return False


def nested_if(tree):
    for n in ast.walk(tree):
        if isinstance(n, ast.If):
            blocks = n.body + ([] if n.orelse and is_elif(n.orelse[0], n) else n.orelse)
            if any(isinstance(x, ast.If) for stmt in blocks for x in ast.walk(stmt)):
                return True
    return False


def compare_printed(tree):
    """print показывает результат сравнения, а не вписанный вручную True/False."""
    from_compare = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and any(isinstance(x, ast.Compare) for x in ast.walk(n.value)):
            from_compare.update(t.id for t in n.targets if isinstance(t, ast.Name))
    for n in ast.walk(tree):
        if is_print(n):
            for a in n.args:
                for x in ast.walk(a):
                    if isinstance(x, ast.Compare) or (isinstance(x, ast.Name) and x.id in from_compare):
                        return True
    return False


OP_SIGNS = {'Gt': '>', 'Lt': '<', 'GtE': '>=', 'LtE': '<=', 'Eq': '==', 'NotEq': '!='}


def used_ops(tree):
    return {type(op).__name__ for n in ast.walk(tree) if isinstance(n, ast.Compare) for op in n.ops}


def swapped(tree):
    tuple_swap = name_copy = literal_again = False
    seen = set()
    for n in tree.body:
        if not isinstance(n, ast.Assign):
            continue
        for t in n.targets:
            if isinstance(t, ast.Tuple) and isinstance(n.value, ast.Tuple) and all(isinstance(x, ast.Name) for x in t.elts + n.value.elts):
                tuple_swap = True
            if isinstance(t, ast.Name):
                if isinstance(n.value, ast.Name):
                    name_copy = True
                if isinstance(n.value, ast.Constant) and t.id in seen:
                    literal_again = True
                seen.add(t.id)
    return (tuple_swap or name_copy) and not literal_again


def structure(tree):
    loops = [n for n in ast.walk(tree) if isinstance(n, (ast.For, ast.While))]
    user = set(assigned_names(tree))
    found = {
        'for': any(isinstance(n, ast.For) for n in loops),
        'while': any(isinstance(n, ast.While) for n in loops),
        'loop': bool(loops) or any(isinstance(n, ast.comprehension) for n in ast.walk(tree)),
        'break': any(isinstance(n, ast.Break) for n in ast.walk(tree)),
        'continue': any(isinstance(n, ast.Continue) for n in ast.walk(tree)),
        'print_in_loop': any(is_print(n) for loop in loops for stmt in loop.body for n in ast.walk(stmt)),
        'print_var': any(isinstance(x, ast.Name) and x.id in user for n in ast.walk(tree) if is_print(n) for a in n.args for x in ast.walk(a)),
        'type_call': any(is_call(n, 'type') for n in ast.walk(tree)),
        'int_call': any(is_call(n, 'int', 'float') for n in ast.walk(tree)),
        'is_none': any(isinstance(n, ast.Compare) and isinstance(n.ops[0], (ast.Is, ast.IsNot)) and any(isinstance(c, ast.Constant) and c.value is None for c in [n.left] + n.comparators) for n in ast.walk(tree)),
        'if': any(isinstance(n, ast.If) for n in ast.walk(tree)),
        'else': has_else(tree),
        'elif': any(is_elif(n, p) for p in ast.walk(tree) if isinstance(p, ast.If) for n in p.orelse),
        'nested_if': nested_if(tree),
        'and': any(isinstance(n, ast.BoolOp) and isinstance(n.op, ast.And) for n in ast.walk(tree)),
        'or': any(isinstance(n, ast.BoolOp) and isinstance(n.op, ast.Or) for n in ast.walk(tree)),
        'not': any(isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not) for n in ast.walk(tree)),
        'subscript': any(isinstance(n, ast.Subscript) and not isinstance(n.slice, ast.Slice) for n in ast.walk(tree)),
        'negative_index': any(isinstance(n, ast.Subscript) and isinstance(n.slice, ast.UnaryOp) and isinstance(n.slice.op, ast.USub) for n in ast.walk(tree)),
        'slice': any(isinstance(n, ast.Subscript) and isinstance(n.slice, ast.Slice) for n in ast.walk(tree)),
        'append': method_called(tree, 'append'),
        'insert': method_called(tree, 'insert'),
        'pop': method_called(tree, 'pop'),
        'len_call': any(is_call(n, 'len') for n in ast.walk(tree)),
        'copy': method_called(tree, 'copy') or any(is_call(n, 'list') for n in ast.walk(tree))
                or any(isinstance(n, ast.Subscript) and isinstance(n.slice, ast.Slice) and n.slice.lower is None and n.slice.upper is None for n in ast.walk(tree)),
        'def': any(isinstance(n, ast.FunctionDef) for n in ast.walk(tree)),
        'params': any(isinstance(n, ast.FunctionDef) and len(n.args.args) >= 2 for n in ast.walk(tree)),
        'default_param': any(isinstance(n, ast.FunctionDef) and n.args.defaults for n in ast.walk(tree)),
        'return_value': any(isinstance(r, ast.Return) and r.value is not None for f in ast.walk(tree) if isinstance(f, ast.FunctionDef) for r in ast.walk(f)),
        'call_user': user_called(tree),
        'no_global': not any(isinstance(n, (ast.Global, ast.Nonlocal)) for n in ast.walk(tree)),
        'compare_print': compare_printed(tree),
        'chain': any(isinstance(n, ast.Compare) and len(n.ops) >= 2 for n in ast.walk(tree)),
        'approx': any(is_call(n, 'isclose') or (isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and n.func.attr == 'isclose') for n in ast.walk(tree))
                  or any(isinstance(n, ast.Compare) and any(is_call(x, 'abs') for x in ast.walk(n)) for n in ast.walk(tree)),
        'self_update': self_update(tree),
        'swap': swapped(tree),
    }
    prints = sum(1 for n in ast.walk(tree) if is_print(n))
    return found, prints


MISSING = {
    'for': ('no_for', 'Вывод правильный, но без цикла for — а задание именно про него.'),
    'while': ('no_while', 'Вывод правильный, но без цикла while — а задание именно про него.'),
    'loop': ('no_loop', 'Вывод правильный, но цикла в коде нет.'),
    'break': ('no_break', 'Вывод правильный, но без break. В этом задании остановить цикл нужно именно им.'),
    'continue': ('no_continue', 'Вывод правильный, но без continue. В этом задании пропускать нужно именно им.'),
    'print_in_loop': ('no_print_in_loop', 'print должен выполняться внутри тела цикла.'),
    'print_var': ('print_literal', 'Вывод верный, но напечатан готовый текст, а не переменная. Здесь значение должно прийти в print через имя.'),
    'type_call': ('no_type_call', 'Вывод верный, но без type(). Тип нужно спросить у Python, а не написать вручную.'),
    'int_call': ('no_int_call', 'Вывод верный, но без преобразования. Строку нужно превратить в число через int().'),
    'is_none': ('no_is_none', 'Вывод верный, но без проверки is None. Отсутствие значения проверяют именно так.'),
    'if': ('no_if', 'Вывод верный на всех проверках, но без if. В этом задании решение принимает условие.'),
    'else': ('no_else', 'Вывод верный, но вместо else — ещё одно условие. У else нет условия: он забирает всё, что не подошло. Начальник ELSE просит не изобретать за него проверки.'),
    'elif': ('no_elif', 'Вывод верный, но без elif. Здесь варианты проверяются по очереди в одной цепочке: if → elif → else.'),
    'nested_if': ('no_nested', 'Вывод верный, и решение рабочее — но задание про вложенные условия: второй if должен стоять с отступом внутри первого.'),
    'and': ('no_and', 'Вывод верный на всех проверках, но без and. В этом задании два условия соединяются именно им, в одной строке.'),
    'or': ('no_or', 'Вывод верный на всех проверках, но без or. Здесь достаточно одного из условий — так и запишите: … or ….'),
    'not': ('no_not', 'Вывод верный, но без not. Сравнивать с True или False не нужно: not banned — короче и точнее.'),
    'subscript': ('no_index', 'Вывод верный, но вещи вписаны вручную. Их нужно выдать по номерку: coats[0].'),
    'negative_index': ('no_negative', 'Вывод верный, но без отрицательных индексов. Последняя вещь — coats[-1], и так при любой длине списка.'),
    'slice': ('no_slice', 'Вывод верный, но без среза. Часть описи выдают срезом: coats[:3].'),
    'append': ('no_append', 'Вывод верный, но без append. Новую вещь ставят в конец методом: coats.append("пальто").'),
    'insert': ('no_insert', 'Вывод верный, но без insert. Без очереди — значит, на нужную позицию: coats.insert(0, …).'),
    'pop': ('no_pop', 'Вывод верный, но без pop. Изъять и сразу получить вещь — это pop(): он и удаляет, и возвращает.'),
    'len_call': ('no_len', 'Вывод верный, но без len(). Количество считает len(coats) — при любом списке.'),
    'copy': ('no_copy', 'Вывод верный, но без копии. Отдельный список создают так: coats.copy() или coats[:].'),
    'def': ('no_def', 'Вывод верный, но функции нет. В этом задании действие оформляют чертежом: def имя(…):'),
    'params': ('no_params', 'Вывод верный, но данные не переданы параметрами. Значения должны приходить в функцию при вызове: order("болт", 5).'),
    'default_param': ('no_default', 'Вывод верный, но без значения по умолчанию. Его задают в определении: def make(part, count=1).'),
    'return_value': ('no_return', 'Вывод верный, но функция ничего не возвращает. Результат передают вызывающему коду через return, а печатает уже он.'),
    'call_user': ('no_call', 'Вывод верный, но функция ни разу не вызвана — результат получен в обход неё.'),
    'no_global': ('global_used', 'Вывод верный, но через global. Так можно, но надёжнее, когда функция получает значение параметром и возвращает результат: return total + n.'),
    'compare_print': ('no_compare', 'Вывод верный, но True и False вписаны вручную. Результат должно вычислить сравнение: print(a > b).'),
    'chain': ('no_chain', 'Вывод верный, но без цепочки. Диапазон записывается одной цепочкой сравнений: 18 <= age < 65.'),
    'approx': ('no_approx', 'Вывод верный, но второе сравнение не с допуском. Для float используйте math.isclose(total, 0.3) — округление тут не замена.'),
    'self_update': ('no_self_update', 'Вывод верный, но новое значение вписано вручную. Нужно вычислить его из старого: salary = salary + 50 или salary += 50.'),
    'swap': ('no_swap', 'Вывод верный, но a и b на самом деле не поменялись: значения вписаны заново или просто напечатаны в другом порядке. Нужен обмен: a, b = b, a — или через временную переменную.'),
}


def code_hint(tree):
    """Частые ошибки, которые видны по коду, когда вывод не совпал."""
    funcs = {n.name: n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    called = {n.func.id for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)}
    for n in ast.walk(tree):
        if isinstance(n, ast.Expr) and isinstance(n.value, ast.Name) and n.value.id in funcs:
            return 'no_parens', f'Строка {n.lineno}: {n.value.id} без скобок — это ссылка на чертёж, а не запуск. Вызов пишется со скобками: {n.value.id}().', n.lineno
    if funcs and not any(name in called for name in funcs):
        name = next(iter(funcs))
        return 'not_called', f'Функция {name} определена, но ни разу не вызвана. def только утверждает чертёж; запускает станок вызов: {name}(…).', None
    for n in ast.walk(tree):
        if is_print(n):
            for a in n.args:
                if isinstance(a, ast.Call) and isinstance(a.func, ast.Name) and a.func.id in funcs and not any(isinstance(r, ast.Return) and r.value is not None for r in ast.walk(funcs[a.func.id])):
                    return 'print_none_func', f'Строка {n.lineno}: напечатался None — в функции {a.func.id} нет return, поэтому результат её вызова — None.', n.lineno
    none_methods = ('append', 'insert', 'remove', 'sort', 'extend', 'clear', 'reverse')
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and isinstance(n.value, ast.Call) and isinstance(n.value.func, ast.Attribute) and n.value.func.attr in none_methods:
            return 'none_method', f'Строка {n.lineno}: {n.value.func.attr} меняет список на месте и возвращает None — присваивать его результат не нужно. Пишите просто coats.{n.value.func.attr}(…).', n.lineno
        if is_print(n) and any(isinstance(a, ast.Call) and isinstance(a.func, ast.Attribute) and a.func.attr in none_methods for a in n.args):
            return 'none_method', f'Строка {n.lineno}: напечатался None — {next(a.func.attr for a in n.args if isinstance(a, ast.Call) and isinstance(a.func, ast.Attribute))} ничего не возвращает, он меняет список на месте. Сначала вызовите метод, потом напечатайте список.', n.lineno
    for n in ast.walk(tree):
        if isinstance(n, ast.BoolOp) and isinstance(n.op, ast.Or) and any(isinstance(v, ast.Constant) and isinstance(v.value, str) and v.value for v in n.values):
            word = next(v.value for v in n.values if isinstance(v, ast.Constant) and isinstance(v.value, str) and v.value)
            return 'or_constant', f'Строка {n.lineno}: «or "{word}"» истинно всегда — непустая строка считается истинной. Сравнение нужно повторить целиком: day == "сб" or day == "{word}".', n.lineno
        if isinstance(n, ast.BinOp) and isinstance(n.op, (ast.BitAnd, ast.BitOr)):
            return 'bitwise', f'Строка {n.lineno}: & и | — побитовые операции, а не логические, и связываются сильнее сравнений. В условиях пишут and и or.', n.lineno
    for n in ast.walk(tree):
        if isinstance(n, ast.Expr) and isinstance(n.value, ast.Compare) and isinstance(n.value.ops[0], ast.Eq) and isinstance(n.value.left, ast.Name):
            return 'eq_not_assign', f'Строка {n.lineno}: == только сравнивает и ничего не меняет. Для присваивания нужен один знак =.', n.lineno
        if isinstance(n, ast.AnnAssign) and n.value is None and isinstance(n.target, ast.Name):
            return 'colon_assign', f'Строка {n.lineno}: двоеточие вместо знака =, поэтому {n.target.id} ничего не получил. Нужно {n.target.id} = …', n.lineno
        if (isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name)
                and isinstance(n.value, ast.Tuple) and len(n.value.elts) == 2
                and all(isinstance(x, ast.Constant) and type(x.value) is int for x in n.value.elts)):
            a, b = (x.value for x in n.value.elts)
            return 'comma_decimal', f'Строка {n.lineno}: {a},{b} — это не дробь, а пара чисел (кортеж). Дробную часть в Python отделяют точкой: {a}.{b}.', n.lineno
    return None


# ----------------------------------------------------------------- style

ASSIGN_OPS = {'=', '+=', '-=', '*=', '/=', '//=', '%=', '**='}
COMPARE_OPS = {'==', '!=', '<', '>', '<=', '>='}


def style_notes(code):
    notes, seen = [], set()

    def add(kind, row, text):
        if kind not in seen and len(notes) < 3:
            seen.add(kind)
            notes.append({'kind': kind, 'line': row, 'text': text})

    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
    except (tokenize.TokenError, SyntaxError, IndentationError):
        return notes
    depth = 0
    indents = []
    for i, tok in enumerate(tokens):
        prev = tokens[i - 1] if i else None
        nxt = tokens[i + 1] if i + 1 < len(tokens) else None
        if tok.type == tokenize.INDENT:
            width = len(tok.string.expandtabs(4))
            step = width - (indents[-1] if indents else 0)
            indents.append(width)
            if step % 4:
                add('indent_width', tok.start[0], f'Отступ в {step} пробел{"а" if step in (2, 3) else ""}. Python его принял, но по общему стандарту отступ — 4 пробела.')
            continue
        if tok.type == tokenize.DEDENT:
            if indents:
                indents.pop()
            continue
        if tok.type != tokenize.OP:
            continue
        s = tok.string
        if s in '([{':
            if s == '(' and prev is not None and prev.type == tokenize.NAME and not keyword.iskeyword(prev.string) and prev.end != tok.start and prev.end[0] == tok.start[0]:
                add('call_space', tok.start[0], f'Между именем и скобкой пробел не ставят: {prev.string}(…), а не {prev.string} (…).')
            depth += 1
            continue
        if s in ')]}':
            depth -= 1
            continue
        tight_before = prev is not None and prev.end == tok.start
        tight_after = nxt is not None and nxt.start == tok.end
        if s in ASSIGN_OPS and depth == 0:
            if tight_before or tight_after:
                add('assign_space', tok.start[0], f'Вокруг «{s}» принято ставить пробелы: total {s} 0, а не total{s}0. Python принял и так.')
        elif s == '=' and depth > 0:
            if not tight_before or not tight_after:
                add('kwarg_space', tok.start[0], 'В именованном аргументе пробелы вокруг = не ставят: end=" ", а не end = " ".')
        elif s in COMPARE_OPS:
            if tight_before or tight_after:
                add('compare_space', tok.start[0], f'Вокруг «{s}» принято ставить пробелы: n {s} 5.')
        elif s == ',':
            if nxt is not None and tight_after and nxt.string not in ')]}' and nxt.type not in (tokenize.NEWLINE, tokenize.NL):
                add('comma_space', tok.start[0], 'После запятой ставят пробел: range(1, 6), а не range(1,6).')
    return notes


# -------------------------------------------------------------- bindings

def bindings_of(env):
    """Картотека после выполнения: имена, которые создал код ученика."""
    rows = []
    for name, value in list(env.items()):
        if name.startswith('_') or name == '__builtins__' or type(value).__name__ == 'module':
            continue
        try:
            text = repr(value)
        except BaseException:  # noqa: BLE001
            text = '…'
        if len(text) > 40:
            text = text[:37] + '…'
        rows.append({'name': name, 'value': text, 'type': type(value).__name__})
        if len(rows) >= 12:
            break
    return rows


# ----------------------------------------------------------------- check

def run_once(compiled, task, extra=None):
    """Выполняет код ученика один раз: вывод, окружение, ошибка или лимит."""
    capture = Capture()
    steps = [0]

    def local_trace(frame, event, arg):
        if event == 'line':
            steps[0] += 1
            if steps[0] > LINE_LIMIT:
                raise StepLimit()
        return local_trace

    def global_trace(frame, event, arg):
        if frame.f_code.co_filename == FILENAME:
            return local_trace
        return None

    def no_input(*args, **kwargs):
        raise InputNotAllowed('input() is disabled')

    safe_builtins = dict(vars(builtins))
    safe_builtins['input'] = no_input
    env = {'__name__': '__main__', '__builtins__': safe_builtins}
    for name, value in task.get('given', {}).items():
        env[name] = value
    for name, value in (extra or {}).items():
        env[name] = value

    old_stdout = sys.stdout
    status = 'finished'
    error_info = None
    sys.stdout = capture
    sys.settrace(global_trace)
    try:
        exec(compiled, env)
    except StepLimit:
        status = 'limit'
    except OutputLimit:
        status = 'output_limit'
    except SystemExit:
        status = 'finished'
    except BaseException as error:  # noqa: BLE001 — сообщаем любую ошибку пользователю
        status = 'runtime'
        error_info = (error, user_line(error.__traceback__))
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout
    return {'status': status, 'error': error_info, 'lines': output_lines(capture.text()), 'env': env, 'steps': steps[0]}


def limit_verdict(status, lines):
    tail = lines[-20:]
    same = len(tail) >= 5 and len(set(tail)) == 1
    kind = 'same_day' if same else ('silent_loop' if not lines else 'endless')
    text = ('Цикл не заканчивается: условие продолжения всё время остаётся истинным.'
            if status == 'limit' else 'Программа выводит строки без остановки.')
    if same:
        text = f'Одна и та же строка «{tail[-1]}» снова и снова: внутри цикла ничего не меняется, и условие продолжения не становится ложным.'
    elif not lines:
        text = 'Цикл крутится, ничего не выводя, и не заканчивается: условие продолжения всё время истинно.'
    return kind, text


def output_verdict(lines, expected, tree, task):
    """(kind, text, line) — почему вывод не совпал с ожидаемым."""
    hint = code_hint(tree)
    if hint:
        return hint
    for case in task.get('diagnose', []):
        if lines == case['output']:
            return case['key'], case['text'], None
    kind, text = diagnose(lines, expected)
    return kind, text, None


BEYOND = {
    'if': ('if', lambda n: isinstance(n, (ast.If, ast.IfExp))),
    'loop': ('циклы', lambda n: isinstance(n, (ast.For, ast.While, ast.comprehension))),
    'fstring': ('f-строки', lambda n: isinstance(n, ast.JoinedStr)),
    'def': ('функции', lambda n: isinstance(n, (ast.FunctionDef, ast.Lambda))),
    'lambda': ('lambda', lambda n: isinstance(n, ast.Lambda)),
    'logic': ('and, or и not', lambda n: isinstance(n, ast.BoolOp) or (isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not))),
}


def scope_note(tree, beyond):
    """Совет «быть проще»: какие конструкции из следующих разделов есть в коде."""
    used = [BEYOND[key][0] for key in beyond if key in BEYOND and any(BEYOND[key][1](n) for n in ast.walk(tree))]
    if not used:
        return None
    return f'Проще: {", ".join(used)} здесь не нужны — задание решается тем, что уже пройдено в этом и прошлых разделах.'


def after_prefix(text):
    """Текст после «При age = 18: » начинается со строчной, если это не имя собственное вроде Python."""
    if text[:1].isupper() and not text.startswith('Python') and not (len(text) > 1 and text[1].isupper()):
        return text[0].lower() + text[1:]
    return text


def show_value(value):
    if isinstance(value, str):
        return '"' + value + '"'
    if isinstance(value, list):
        return '[' + ', '.join(show_value(v) for v in value) + ']'
    return repr(value)


def case_label(values):
    return ', '.join(f'{name} = {show_value(value)}' for name, value in values.items())


def substitute(code, values):
    """Подставляет значения в первые присваивания вида name = <литерал>; остальное — в окружение."""
    tree = ast.parse(code, FILENAME, 'exec')
    rest = dict(values)
    for stmt in tree.body:
        if (isinstance(stmt, ast.Assign) and len(stmt.targets) == 1 and isinstance(stmt.targets[0], ast.Name)
                and stmt.targets[0].id in rest and isinstance(stmt.value, (ast.Constant, ast.List, ast.Tuple))):
            literal = ast.parse(repr(rest.pop(stmt.targets[0].id)), FILENAME, 'eval').body
            stmt.value = ast.fix_missing_locations(ast.copy_location(literal, stmt.value))
            for node in ast.walk(stmt.value):
                node.lineno, node.end_lineno = stmt.value.lineno, stmt.value.end_lineno
                node.col_offset, node.end_col_offset = stmt.value.col_offset, stmt.value.end_col_offset
    return compile(tree, FILENAME, 'exec'), rest


def check(code, task):
    cases = task.get('cases')
    expected = list(task.get('expected', [])) if not cases else []
    result = {'status': None, 'kind': None, 'text': '', 'line': None, 'original': None,
              'stdout': [], 'truncated': False, 'expected': expected, 'style': [], 'steps': 0}
    if not code.strip():
        result.update(status='empty_code', kind='empty_code', text='Код пока не написан.')
        return result

    try:
        tree = ast.parse(code, FILENAME, 'exec')
        compiled = compile(tree, FILENAME, 'exec')
    except SyntaxError as error:  # включает IndentationError и TabError
        kind, text = explain_syntax(error)
        result.update(status='syntax', kind=kind, text=text, line=error.lineno,
                      original=f'{type(error).__name__}: {error.msg}')
        return result

    if cases:
        # Условия проверяются на нескольких значениях: одна и та же программа, разные входные данные.
        done = []
        terminal = []
        for case in cases:
            label = case_label(case['values'])
            prefix = f'При {label}: '
            program, extra = substitute(code, case['values'])
            run = run_once(program, task, extra)
            lines = run['lines']
            row = {'label': label, 'expected': case['expected'], 'actual': lines[:SHOW_LINES], 'ok': False}
            terminal += [f'# {label}'] + lines[:SHOW_LINES]
            result['steps'] += run['steps']
            if run['status'] in ('limit', 'output_limit'):
                kind, text = limit_verdict(run['status'], lines)
                result.update(status='limit', kind=kind, text=prefix + after_prefix(text), stdout=terminal, cases=done + [row])
                return result
            if run['status'] == 'runtime':
                error, line = run['error']
                kind, text = explain_runtime(error, run['env'], tree, line)
                text = task.get('runtime', {}).get(kind, text)
                result.update(status='runtime', kind=kind, text=prefix + after_prefix(text), line=line, stdout=terminal,
                              cases=done + [row], original=f'{type(error).__name__}: {error}')
                return result
            if lines != case['expected']:
                kind, text, line = output_verdict(lines, case['expected'], tree, task)
                result.update(status='wrong', kind=kind, text=prefix + after_prefix(text), line=line, stdout=terminal,
                              expected=case['expected'], cases=done + [row])
                return result
            row['ok'] = True
            done.append(row)
        result['cases'] = done
        result['stdout'] = terminal[:SHOW_LINES]
        result['truncated'] = len(terminal) > SHOW_LINES
    else:
        run = run_once(compiled, task)
        lines = run['lines']
        result['bindings'] = bindings_of(run['env'])
        result['steps'] = run['steps']
        result['truncated'] = len(lines) > SHOW_LINES
        result['stdout'] = lines[:SHOW_LINES]

        if run['status'] in ('limit', 'output_limit'):
            kind, text = limit_verdict(run['status'], lines)
            result.update(status='limit', kind=kind, text=text)
            return result

        if run['status'] == 'runtime':
            error, line = run['error']
            kind, text = explain_runtime(error, run['env'], tree, line)
            text = task.get('runtime', {}).get(kind, text)
            result.update(status='runtime', kind=kind, text=text, line=line,
                          original=f'{type(error).__name__}: {error}')
            return result

        if lines != expected:
            kind, text, line = output_verdict(lines, expected, tree, task)
            result.update(status='wrong', kind=kind, text=text, line=line)
            return result

    found, prints = structure(tree)
    have = assigned_names(tree)
    if (task.get('names') or 'print_var' in task.get('requires', [])) and not have:
        result.update(status='structure', kind='no_variables',
                      text='Вывод верный, но ни одной переменной не создано: значения подставлены прямо в print. Здесь их нужно сначала связать с именами.')
        return result
    for need in task.get('names', []):
        if need not in have:
            result.update(status='structure', kind='wrong_name',
                          text=f'Вывод верный, но в задании переменная называется {need}. Имя — часть задания: по нему её найдут другие строки кода.')
            return result
    defined = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    if task.get('functions') and not defined:
        kind, text = MISSING['def']
        result.update(status='structure', kind=kind, text=text)
        return result
    for need in task.get('functions', []):
        if need not in defined:
            result.update(status='structure', kind='wrong_func_name',
                          text=f'Вывод верный, но в задании функция называется {need}. Имя — часть задания: по нему её будут вызывать.')
            return result
    have_ops = used_ops(tree)
    for op in task.get('ops', []):
        if op not in have_ops:
            result.update(status='structure', kind='missing_op',
                          text=f'Вывод верный, но без оператора {OP_SIGNS.get(op, op)}. В этом задании нужен именно он.')
            return result
    for need in task.get('requires', []):
        if not found.get(need, False):
            kind, text = MISSING[need]
            if need in ('for', 'while', 'loop') and not found['loop'] and not found['def'] and prints >= len(expected) > 1:
                kind, text = 'manual', f'{prints} print подряд — это не цикл, а ручная работа. Нужен цикл, который повторяет одно действие.'
            result.update(status='structure', kind=kind, text=text)
            return result

    result.update(status='ok', kind='ok', text='Решение принято.', style=style_notes(code))
    return result


def check_with_scope(code, task):
    result = check(code, task)
    if result.get('status') in ('wrong', 'structure', 'runtime', 'limit') and task.get('beyond'):
        try:
            note = scope_note(ast.parse(code, FILENAME, 'exec'), task['beyond'])
            if note:
                result['scope'] = note
        except SyntaxError:
            pass
    return result


def check_json(code, task_json):
    try:
        return json.dumps(check_with_scope(code, json.loads(task_json)), ensure_ascii=False)
    except BaseException as error:  # noqa: BLE001 — внутренняя ошибка проверщика не должна ронять страницу
        sys.settrace(None)
        return json.dumps({'status': 'internal', 'kind': 'internal',
                           'text': 'Проверка не удалась по внутренней причине. Попробуйте ещё раз.',
                           'original': f'{type(error).__name__}: {error}', 'stdout': [], 'style': []},
                          ensure_ascii=False)
