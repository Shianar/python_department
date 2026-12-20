"""Скобкин: настоящий compile/exec в изолированном браузерном Worker.
Загружается после write_check.py ради общего style_notes и Capture.
Не используется старый исполнитель с полным набором builtins.
"""
import copy

SX_FILENAME = '<инспекция>'
SX_STEPS = 6000
SX_SIZE = 10000


class InspectionLimit(BaseException):
    pass


def sx_mul(a, b):
    if isinstance(a, (str, list, tuple)) and isinstance(b, int):
        if len(a) * max(0, b) > SX_SIZE:
            raise InspectionLimit('Слишком большая последовательность')
    if isinstance(b, (str, list, tuple)) and isinstance(a, int):
        return sx_mul(b, a)
    result = a * b
    if isinstance(result, int) and result.bit_length() > 4096:
        raise InspectionLimit('Слишком большое число')
    return result


def sx_add(a, b):
    if isinstance(a, (str, list, tuple)) and isinstance(b, type(a)) and len(a) + len(b) > SX_SIZE:
        raise InspectionLimit('Слишком большая последовательность')
    return a + b


def sx_pow(a, b):
    if isinstance(b,(int,float)) and abs(b)>100:
        raise InspectionLimit('Слишком большая степень')
    if isinstance(a,int) and isinstance(b,int) and b>=0 and a.bit_length()*b>4096:
        raise InspectionLimit('Слишком большое число')
    return a ** b


def sx_range(*args):
    r = range(*args)
    if len(r) > SX_SIZE:
        raise InspectionLimit('Слишком большой диапазон')
    return r


def sx_method(obj, method, *args, **kwargs):
    function = getattr(obj, method)  # Preserve native AttributeError for the wrong object.
    if isinstance(obj,list):
        if method in ('append','insert') and len(args)==(1 if method=='append' else 2) and not kwargs and len(obj)>=SX_SIZE:
            raise InspectionLimit('Слишком большой список')
        if method=='extend' and len(args)==1 and not kwargs and hasattr(args[0], '__len__') and len(obj)+len(args[0])>SX_SIZE:
            raise InspectionLimit('Слишком большой список')
    result = function(*args, **kwargs)  # Python handles missing/invalid arguments itself.
    if isinstance(obj,list) and len(obj)>SX_SIZE:
        raise InspectionLimit('Слишком большой список')
    return result


class InspectionGuard(ast.NodeTransformer):
    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func,ast.Attribute):
            return ast.copy_location(ast.Call(func=ast.Name(id='_sx_method',ctx=ast.Load()), args=[node.func.value,ast.Constant(value=node.func.attr)]+node.args, keywords=node.keywords),node)
        return node

    def visit_AugAssign(self, node):
        self.generic_visit(node)
        if isinstance(node.op,(ast.Mult,ast.Add,ast.Pow)) and isinstance(node.target,ast.Name):
            helper='_sx_mul' if isinstance(node.op,ast.Mult) else '_sx_pow' if isinstance(node.op,ast.Pow) else '_sx_add'
            return ast.copy_location(ast.Assign(targets=[node.target],value=ast.Call(func=ast.Name(id=helper,ctx=ast.Load()),args=[ast.Name(id=node.target.id,ctx=ast.Load()),node.value],keywords=[])),node)
        return node

    def visit_BinOp(self, node):
        self.generic_visit(node)
        if isinstance(node.op, (ast.Mult, ast.Add, ast.Pow)):
            helper = '_sx_mul' if isinstance(node.op, ast.Mult) else '_sx_pow' if isinstance(node.op,ast.Pow) else '_sx_add'
            return ast.copy_location(ast.Call(func=ast.Name(id=helper, ctx=ast.Load()), args=[node.left, node.right], keywords=[]), node)
        return node


SX_ALLOWED = (ast.Module, ast.Expr, ast.Assign, ast.AugAssign, ast.If, ast.For, ast.While,
              ast.Break, ast.Continue, ast.Pass, ast.FunctionDef, ast.Return, ast.arguments, ast.arg,
              ast.Name, ast.Load, ast.Store, ast.Constant, ast.List, ast.Tuple, ast.Subscript, ast.Slice,
              ast.Call, ast.keyword, ast.Attribute, ast.BinOp, ast.UnaryOp, ast.BoolOp, ast.Compare,
              ast.Add, ast.Sub, ast.Mult, ast.Pow, ast.Div, ast.FloorDiv, ast.Mod, ast.USub, ast.UAdd, ast.Not,
              ast.And, ast.Or, ast.Eq, ast.NotEq, ast.Lt, ast.LtE, ast.Gt, ast.GtE, ast.Is, ast.IsNot,
              ast.In, ast.NotIn)
SX_METHODS = {'append', 'extend', 'insert', 'pop', 'remove', 'copy', 'count', 'index'}


def sx_scope(tree):
    for n in ast.walk(tree):
        if not isinstance(n, SX_ALLOWED):
            return f'Конструкция {type(n).__name__} не входит в этот практикум. Достаточно условий, циклов, функций и списков.'
        name = n.id if isinstance(n, ast.Name) else n.arg if isinstance(n, ast.arg) else n.name if isinstance(n, ast.FunctionDef) else ''
        if name.startswith('__') or name.startswith('_sx_'):
            return 'Служебные имена интерпретатора не входят в практикум.'
        if isinstance(n, ast.Attribute) and n.attr not in SX_METHODS:
            return 'В этом практикуме доступны методы списков: append, extend, insert, pop, remove, copy, count, index.'
        if isinstance(n, ast.Constant) and isinstance(n.value, int) and abs(n.value) > 100000:
            return 'Числовой литерал слишком велик для заданий инспекции.'
    return None


def sx_diagnostic(error):
    name = type(error).__name__
    if isinstance(error, SyntaxError):
        msg = error.msg
        if isinstance(error, TabError): kind, text = 'tabs', 'Табуляция и пробелы смешаны так, что уровни отступа неоднозначны. Используйте согласованные отступы.'
        elif isinstance(error, IndentationError): kind, text = 'indent', 'Проверьте уровни отступов и принадлежность строк блокам. Четыре пробела — рекомендуемый стиль.'
        elif 'was never closed' in msg: kind, text = 'bracket', 'Одна из открывающих скобок осталась без пары.'
        elif 'unterminated' in msg: kind, text = 'quote', 'Строковый литерал не завершён согласованными кавычками.'
        elif "expected ':'" in msg: kind, text = 'colon', 'После заголовка этой конструкции требуется двоеточие.'
        elif 'outside' in msg: kind, text = 'block', 'Эта инструкция допустима только внутри соответствующего блока: функции или цикла.'
        else: kind, text = 'syntax', 'Python не смог разобрать запись программы. Проверьте конструкцию и соседние строки.'
        return dict(status='syntax', kind=kind, errorName=name, text=text, original=f'{name}: {msg}', line=error.lineno, column=error.offset)
    texts = {'NameError':'Имя не найдено. Проверьте написание и порядок определения.',
             'TypeError':'Операции или функции передан неподходящий объект либо набор аргументов.',
             'ValueError':'Тип аргумента подходит, но значение недопустимо.',
             'IndexError':'Индекс выходит за доступные элементы последовательности.',
             'ZeroDivisionError':'Выполнено деление на ноль.',
             'UnboundLocalError':'Локальное имя использовано до присваивания.',
             'RecursionError':'Превышена допустимая глубина вызовов.'}
    tb = error.__traceback__; line = None
    while tb:
        if tb.tb_frame.f_code.co_filename == SX_FILENAME: line = tb.tb_lineno
        tb = tb.tb_next
    return dict(status='runtime', kind='runtime', errorName=name, text=texts.get(name,'Выполнение остановлено исключением Python.'), original=f'{name}: {error}', line=line)


def sx_equivalent(actual, expected):
    # A numeric result need not use the exact same numeric type unless the task says so.
    if type(actual) in (int,float) and type(expected) in (int,float):
        return actual == expected
    if type(actual) is not type(expected):
        return False
    if isinstance(actual,(list,tuple)):
        return len(actual)==len(expected) and all(sx_equivalent(a,b) for a,b in zip(actual,expected))
    return actual == expected


def sx_rules(tree, rules, executed):
    nodes = list(ast.walk(tree))
    loops = [n for n in nodes if isinstance(n, (ast.For, ast.While))]
    def live(n): return getattr(n, 'lineno', None) in executed
    for rule in rules:
        k = rule['kind']; candidates = []
        if k in ('if','for','while','break','continue','return','list','print','assign','def','default'):
            types = {'if':ast.If,'for':ast.For,'while':ast.While,'break':ast.Break,'continue':ast.Continue,'return':ast.Return,'list':ast.List,'print':ast.Call,'assign':ast.Assign,'def':ast.FunctionDef,'default':ast.FunctionDef}
            candidates = [n for n in nodes if isinstance(n, types[k]) and live(n)]
            if k == 'print': candidates = [n for n in candidates if isinstance(n.func, ast.Name) and n.func.id == 'print']
            if k == 'assign': candidates = [n for n in candidates if any(isinstance(t,ast.Name) and t.id==rule.get('name') for t in n.targets)]
            if k == 'def': candidates = [n for n in candidates if n.name==rule.get('name') and [a.arg for a in n.args.args]==rule.get('params',[])]
            if k == 'default': candidates = [n for n in candidates if n.args.defaults]
            if k == 'return': candidates = [n for n in candidates if n.value is not None]
        elif k == 'else': candidates = [n for n in nodes if isinstance(n,ast.If) and n.orelse and live(n) and not (isinstance(n.orelse[0],ast.If) and n.orelse[0].col_offset == n.col_offset)]
        elif k == 'elif': candidates = [n for p in nodes if isinstance(p,ast.If) for n in p.orelse if isinstance(n,ast.If) and n.col_offset==p.col_offset and live(n)]
        elif k == 'nested-if': candidates = [n for p in nodes if isinstance(p,ast.If) for s in p.body for n in ast.walk(s) if isinstance(n,ast.If) and live(n)]
        elif k == 'if-in-loop': candidates = [n for p in loops for s in p.body for n in ast.walk(s) if isinstance(n,ast.If) and live(n)]
        elif k == 'nested-loops': candidates = [n for p in loops for s in p.body for n in ast.walk(s) if isinstance(n,(ast.For,ast.While)) and live(n)]
        elif k == 'loop-else': candidates = [n for n in loops if n.orelse and live(n)]
        if not candidates: return rule['label']
    return None


def syntax_check(code, task):
    base = dict(status='wrong', stdout=[], cases=[], style=[])
    if not code.strip(): return {**base,'kind':'empty','text':'Редактор пуст. Сохраните назначение программы и напишите решение.'}
    if len(code)>20000: return {**base,'status':'limit','text':'Слишком большой исходный текст: предел — 20 000 символов.'}
    try:
        # Compile the original text first, before restriction checks or instrumentation.
        tree = ast.parse(code, SX_FILENAME, 'exec'); compile(tree, SX_FILENAME, 'exec')
    except SyntaxError as error: return {**base,**sx_diagnostic(error)}
    except (ValueError, RecursionError) as error: return {**base,'status':'limit','text':'Текст превышает возможности учебной проверки. Уменьшите размер или вложенность.'}
    scope = sx_scope(tree)
    if scope: return {**base,'status':'unsupported','text':scope}
    guarded = ast.fix_missing_locations(InspectionGuard().visit(copy.deepcopy(tree)))
    compiled = compile(guarded, SX_FILENAME, 'exec')
    executed = set(); rows = []; all_output = []; failure = None
    for i, case in enumerate(task['cases']):
        capture = Capture(); steps = [0]
        def trace(frame,event,arg):
            if frame.f_code.co_filename == SX_FILENAME and event == 'line':
                steps[0] += 1; executed.add(frame.f_lineno)
                if steps[0] > SX_STEPS: raise InspectionLimit('Превышен предел выполненных строк')
            return trace if frame.f_code.co_filename == SX_FILENAME else None
        safe = {k:getattr(builtins,k) for k in ['print','len','enumerate','int','str','float','bool','list','tuple','sum','min','max','abs','round','zip','reversed','sorted','all','any']}
        safe['range'] = sx_range
        env = {'__builtins__':safe, '_sx_mul':sx_mul, '_sx_add':sx_add, '_sx_method':sx_method, '_sx_pow':sx_pow, **copy.deepcopy(case.get('given',{}))}
        old = sys.stdout; sys.stdout=capture
        actual_return = None; run_error = None
        try:
            sys.settrace(trace); exec(compiled,env)
            probe = case.get('probe')
            if probe:
                function=env.get(probe['name'])
                if not callable(function):
                    run_error=dict(status='structure',text='Определите указанную в условии функцию: '+probe['name']+'.')
                else:
                    actual_return = function(*copy.deepcopy(probe['args']))
        except (InspectionLimit, StepLimit, OutputLimit, MemoryError) as error:
            run_error = dict(status='limit',kind='resource',text='Выполнение остановлено: превышен предел шагов, размера данных или вывода.')
        except BaseException as error: run_error = sx_diagnostic(error)
        finally: sys.settrace(None); sys.stdout=old
        lines = output_lines(capture.text()); all_output += [f'# Проверка {i+1}'] + lines[:40]
        row = dict(number=i+1, expected=case['expected'], actual=lines[:40], ok=False)
        if run_error:
            rows.append(row); return {**base,**run_error,'stdout':all_output[:80],'cases':rows}
        good = lines == case['expected']
        if case.get('probe'):
            good = good and sx_equivalent(actual_return,case['probe']['expected'])
            row.update(returned=repr(actual_return)[:200],expectedReturn=repr(case['probe']['expected']))
        if case.get('bindings'):
            good = good and all(k in env and sx_equivalent(env[k],v) for k,v in case['bindings'].items())
        row['ok']=good; rows.append(row)
        if not good: failure = True
    result = {**base,'stdout':all_output[:80],'cases':rows}
    if failure: return {**result,'status':'wrong','kind':'behavior','text':'Синтаксис допустим. Результат не соответствует заданию: сравните прогоны и принадлежность блоков.'}
    missing = sx_rules(tree,task.get('rules',[]),executed)
    if missing: return {**result,'status':'structure','text':'Поведение совпало. Нужна конструкция из условия: '+missing+'.'}
    return {**result,'status':'ok','text':'Синтаксис и поведение проверены на всех прогонах.','style':style_notes(code)}


def syntax_check_json(code, task_json):
    return json.dumps(syntax_check(code,json.loads(task_json)),ensure_ascii=False)
