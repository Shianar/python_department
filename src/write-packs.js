// Пакеты «Напиши сам»: у каждого отдела свои сотрудники, реплики и оформление табеля.
// Движок (write-ui.js) общий: редактор, проверка настоящим Python, протокол, хранение.
import { loopCharacters, loopPortrait } from './loops-art.js';
import { cats, catPortrait } from './cats-art.js';
import { comparisonCharacters, comparisonPortrait } from './comparisons-art.js';
import { characters as deciders, portrait as deciderPortrait } from './art.js';
import { logicCharacters, logicPortrait } from './logic-art.js';
import { listCharacters, listPortrait } from './lists-art.js';
import { functionCharacters, functionPortrait } from './functions-art.js';
import { loopWriteTasks, variableWriteTasks, comparisonWriteTasks, conditionWriteTasks, logicWriteTasks, listWriteTasks, functionWriteTasks } from './write-tasks.js';

const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Общие реплики о синтаксисе — подходят любому отделу.
const COMMON_SYNTAX = {
  no_indent: 'Строка {line} должна стоять с отступом.',
  extra_indent: 'Строка {line} ушла вправо без спроса.',
  mixed_indent: 'Отступы разной ширины. Так не строят.',
  tabs: 'Табуляция и пробелы вперемешку. Выберите одно — лучше пробелы.',
  bracket: 'Скобку открыли — закройте.',
  quote: 'Кавычка не закрыта. Строка утекла.',
  smart_quotes: 'Кавычки из текстового редактора. У нас прямые.',
  print_parens: 'print без скобок — это Python 2. У нас третий.',
  case: 'Регистр важен. Python не узнаёт слово.',
  typo: 'Такого слова в регламенте нет.',
  assign_vs_eq: 'Здесь сравнение, ==. Одинарное = — присваивание.',
};

// ------------------------------------------------------------------ цех (05)
const LOOP_SYNTAX = {
  ...COMMON_SYNTAX,
  colon: '…',
  no_indent: 'Тело цикла где? Строка {line} должна стоять с отступом.',
  mixed_indent: 'Отступы разной ширины. На производстве так не строят.',
  break_outside: 'Рубильник вне цеха не работает. break — только внутри цикла.',
  for_in: 'В заголовке for не хватает in.',
};
const LOOP_WRONG = {
  off_by_one: 'Одной не хватает. А выходной был так близко.',
  missing_last: 'Одной строки не хватает. А выходной был так близко.',
  from_zero: 'С нулевой смены начали? У нас отсчёт с первой.',
  one_line: 'Всё в одну строку. Табель так не заполняют.',
  once: 'Один раз напечатал — и всё? print сидит вне цикла.',
  empty: 'Тишина. Ни одной строки в табеле.',
  print_inside: 'Итог каждые пять минут? Нужен один, в конце смены.',
  no_launch: 'Отсчёт есть, пуска нет.',
  launch_inside: 'Пуск на каждом шаге? Так ракету не запускают.',
  decrease_first: 'Сначала убавил, потом записал. Порядок не тот.',
  zero_printed: 'Брак ушёл в отчёт. Проверять надо до печати.',
  skipped_not_stopped: 'Брак пропустили и поехали дальше. Нужен стоп.',
  inverted: 'Напечатали ровно то, что надо было пропустить.',
  break_instead: 'Остановились, а надо было только пропустить.',
};
const loopSpeaker = lineText => {
  const word = (lineText ?? '').trim().split(/[^A-Za-z_]/)[0];
  return word === 'for' ? 'for' : word === 'while' ? 'while' : 'dispatch';
};

function loopStaff(id, { task: t, result: r, phase, pythonState, lines }) {
  const focus = t.focus;
  const idle = { for: 'Задание получено. Жду код.', while: 'Пока кода нет — сторожу.', dispatch: 'Без основания ничего не останавливаю.' };
  if (phase === 'checking') {
    if (pythonState === 'booting') return id === 'dispatch' ? { cls: 'working', speech: 'Запускаю Python. В первый раз — несколько секунд.' } : { cls: 'waiting', speech: 'Ждём запуска.' };
    return id === focus ? { cls: 'working', speech: 'Проверяю…' } : { cls: 'waiting', speech: 'Ждём результата.' };
  }
  if (!r) return { cls: 'waiting', speech: idle[id] };
  const who = r.status === 'syntax' || r.status === 'runtime' ? loopSpeaker(lines[(r.line ?? 1) - 1]) : focus;
  const quiet = { cls: 'waiting', speech: '' };
  switch (r.status) {
    case 'ok':
      if (id === focus) return { cls: 'finished', speech: t.success, stamp: 'ВЫХОДНОЙ' };
      if (id === 'dispatch' && r.style?.length) return { cls: 'finished', speech: 'Принято. Но по оформлению есть пара замечаний.', stamp: 'ПРИНЯТО' };
      return { cls: 'finished', speech: 'Принято. Подписываю.', stamp: 'ПРИНЯТО' };
    case 'syntax': {
      if (id !== who) return { ...quiet, speech: id === 'dispatch' ? 'Python не принял код. До запуска не дошло.' : 'Не запускали: код не разобран.' };
      const quip = (LOOP_SYNTAX[r.kind] ?? 'Строка {line} не разбирается.').replace('{line}', r.line ?? '?');
      return { cls: r.kind === 'colon' ? 'reproach' : 'interrupted', speech: quip, stamp: 'НЕ ПРИНЯТО' };
    }
    case 'runtime':
      if (id === 'dispatch') return { cls: 'limit', speech: r.kind === 'name' ? `Аварийная остановка на строке ${r.line ?? '?'}. Имени нет в журнале.` : `Аварийная остановка на строке ${r.line ?? '?'}.`, stamp: 'СТОП' };
      return { ...quiet, speech: 'Работа прервана.' };
    case 'limit':
      if (id === 'while') {
        const last = r.stdout?.at(-1);
        const speech = r.kind === 'same_day' ? `Опять «${last}». И опять. И опять…` : r.kind === 'silent_loop' ? 'Хожу по кругу. Условие всё ещё True.' : 'Конца не видно. Условие не становится False.';
        return { cls: 'stuck', speech };
      }
      if (id === focus && focus !== 'dispatch') return { cls: 'waiting', speech: 'Смена не кончается.' };
      if (id === 'dispatch') return { cls: 'limit', speech: 'Остановил по лимиту. Это не Python закончил — это я дёрнул рубильник.', stamp: 'ЛИМИТ' };
      return { ...quiet, speech: 'Ждём, когда кончится.' };
    case 'wrong':
      if (id === focus) return { cls: 'interrupted', speech: LOOP_WRONG[r.kind] ?? 'Не то, что в задании. Сравните табель.', stamp: 'НЕ ПРИНЯТО' };
      return { ...quiet, speech: id === 'dispatch' ? 'Аварий не было. Претензия к результату.' : 'Python отработал без ошибок. Но результат не тот.' };
    case 'structure': {
      const need = { no_for: 'for', manual: focus === 'while' ? 'while' : 'for', no_loop: focus === 'while' ? 'while' : 'for', no_while: 'while', no_break: 'dispatch', no_continue: 'dispatch', no_print_in_loop: focus }[r.kind] ?? focus;
      if (id !== need) return { ...quiet, speech: id === 'dispatch' ? 'Вывод совпал. Вопрос к устройству кода.' : 'Вывод совпал — это уже полдела.' };
      const speech = { manual: `${r.text.split(' ')[0]} print подряд — это не цикл, это ручной труд.`, no_for: 'Результат есть, а меня не позвали. Нужен for.', no_loop: 'Результат есть, а цикла нет.', no_while: 'А сторожить кто будет? Нужен while.', no_break: 'Без моего рубильника? Нужен break.', no_continue: 'Пропуск оформляется через continue.', no_print_in_loop: 'Печать должна идти внутри цикла.' }[r.kind] ?? r.text;
      return { cls: 'interrupted', speech, stamp: 'НЕ ПРИНЯТО' };
    }
    default:
      return id === 'dispatch' ? { cls: 'waiting', speech: r.text } : { cls: 'waiting', speech: idle[id] };
  }
}

const loopsPack = {
  key: 'loops',
  beyond: ['fstring', 'def'],
  scope: 'хватит циклов, условий и сравнений. Функции и f-строки — впереди.',
  storeKey: 'python-department:write:v1',
  tasks: loopWriteTasks,
  characters: loopCharacters,
  sceneClass: 'write-scene-loops',
  sceneTitle: 'Цех · самостоятельная смена',
  boardTitle: 'Табель смены',
  planLabel: 'План смены',
  successCard: 'ВЫХОДНОЙ',
  limitCard: kind => (kind === 'same_day' ? 'тот же день' : 'без конца'),
  constructionLabel: 'Использована нужная конструкция',
  fileName: n => `смена_${n}.py`,
  showBindings: false,
  staff: loopStaff,
  character(c, i, s) {
    return `<article class="character factory-character staff-${c.id} factory-${s.cls} ${s.cls !== 'waiting' ? 'factory-active' : ''}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">ПОСТ 05.${i + 1}</span>${loopPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '<div class="factory-pipes" aria-hidden="true"></div>',
  charactersClass: 'factory-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Сначала Python разбирает код: забытое двоеточие или неровный отступ останавливают всё сразу. Затем программа выполняется; цикл, который не заканчивается, останавливается по лимиту — это защита учебной среды, а не завершение программы. После этого вывод сравнивается с планом смены построчно. Последний шаг — устройство кода: если задание про for, пять print подряд не засчитываются, даже с правильным выводом.</p><p><strong>Что не является ошибкой.</strong> Python не требует пробелов вокруг =, после запятой или отступа именно в 4 пробела — достаточно одинакового отступа в блоке. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// --------------------------------------------------------- отдел учёта (01)
// Кто из котов отвечает за ошибку: NAME — имена, VALUE — значения и перестановки, TYPE — типы.
const CAT_OWNER = {
  name: ['number_name', 'space_in_name', 'space_or_comma', 'keyword_name', 'dash_name', 'assign_target', 'assign_constant', 'wrong_name', 'name', 'case', 'typo', 'shadowed', 'colon_assign', 'quoted_name'],
  value: ['eq_not_assign', 'assign_vs_eq', 'lost_old', 'not_raised', 'lost_value', 'not_swapped', 'no_self_update', 'no_swap', 'print_literal', 'no_variables', 'quote', 'missing_quotes', 'printed_value', 'empty', 'different'],
  type: ['str_plus_int', 'type', 'int_value', 'float_value', 'quoted_value', 'comma_decimal', 'int_not_float', 'not_bool', 'wrong_type', 'quoted_none', 'zero_none', 'false_none', 'str_concat', 'no_type_call', 'no_int_call', 'no_is_none', 'smart_quotes'],
};
// Немой укор — кот просто смотрит. Для самых базовых промахов.
const CAT_STARE = new Set(['missing_quotes', 'eq_not_assign', 'colon_assign']);
const CAT_QUIPS = {
  ...COMMON_SYNTAX,
  number_name: 'Имя с цифры не начинается. Цифру — в конец: cats_2.',
  space_in_name: 'Два слова — это два имени. Нужно одно, через подчёркивание.',
  space_or_comma: 'Два слова подряд. Либо одно имя через _, либо запятая между ними.',
  keyword_name: 'Это слово занято языком. Подберите другое.',
  dash_name: 'Дефис — это минус. В имени — подчёркивание.',
  assign_target: 'Имя слева, значение справа. Не наоборот.',
  assign_constant: 'Это служебное значение. Переименованию не подлежит.',
  wrong_name: 'В приказе другое имя. Под этим я ничего не регистрировал.',
  name: 'Такого имени в реестре нет.',
  case: 'С большой буквы — уже другое имя. Регистр важен.',
  shadowed: 'Встроенное имя заняли под переменную. Теперь не работает ни то, ни другое.',
  quoted_name: 'Вы напечатали подпись, а не содержимое.',
  quote: 'Кавычку открыли — закройте. Строка утекла.',
  lost_old: 'Старое значение потеряно. Прибавлять было не к чему.',
  not_raised: 'Ставка прежняя. Приказ не исполнен.',
  lost_value: 'Один документ затёрт другим. Восстановлению не подлежит.',
  not_swapped: 'Папки лежат как лежали.',
  no_self_update: 'Сто пятьдесят — из головы? Вычисляйте из старого значения.',
  no_swap: 'Переписали заново. А обмен где?',
  print_literal: 'Готовый текст в print — это не учёт. Где переменная?',
  no_variables: 'Ни одной записи в реестре. Значения без имён не принимаю.',
  printed_value: 'Нужна проверка, а не само значение.',
  empty: 'Ведомость пустая. Ни одной строки.',
  str_plus_int: 'Строка и число. Складывать отказываюсь.',
  type: 'Операция не по типу. Документы не сходятся.',
  int_value: 'Эта строка числом не станет. Заявление отклонено.',
  float_value: 'Дробь через запятую? Через точку.',
  quoted_value: 'В кавычках — значит строка. Даже если похоже на число.',
  comma_decimal: 'Запятая — это два числа. Дробь пишется через точку.',
  int_not_float: 'Где точка? Без неё это целое.',
  not_bool: '«Да» и «нет» в Python — True и False.',
  wrong_type: 'Тип не тот. Документы не сходятся.',
  quoted_none: '"None" в кавычках — строка. Отсутствие пишется без кавычек.',
  zero_none: 'Ноль — это количество. Отсутствие — None.',
  false_none: 'False — это «нет». А нужно «ничего».',
  str_concat: '"7" + "3" = "73". Строки склеились, числа не сложились.',
  no_type_call: 'Тип от руки не пишут. Его спрашивают у type().',
  no_int_call: 'А где int()? Без заявления строка числом не становится.',
  no_is_none: 'Отсутствие проверяют через is None.',
  different: 'С ведомостью не сходится.',
};

// Общая логика для отделов, где за каждый вид ошибки отвечает свой сотрудник.
function ownerStaff({ owners, stare, quips, idle, asides, others, booter, okStamp, failStamp }) {
  const ownerOf = (kind, fallback) => Object.keys(owners).find(id => owners[id].includes(kind)) ?? fallback;
  return (id, { task: t, result: r, phase, pythonState }) => {
    const focus = t.focus;
    if (phase === 'checking') {
      if (pythonState === 'booting') return id === booter ? { cls: 'working', speech: 'Запускаю Python. В первый раз — несколько секунд.' } : { cls: 'waiting', speech: 'Ждём запуска.' };
      return id === focus ? { cls: 'working', speech: 'Сверяю…' } : { cls: 'waiting', speech: 'Ждём результата.' };
    }
    if (!r) return { cls: 'waiting', speech: idle[id] };
    if (r.status === 'ok') {
      if (id === focus) return { cls: 'finished', speech: t.success, stamp: okStamp };
      if (id === booter && r.style?.length) return { cls: 'finished', speech: 'Принято. По оформлению есть пара замечаний.', stamp: 'ПРИНЯТО' };
      return { cls: 'finished', speech: others[id], stamp: 'ПРИНЯТО' };
    }
    if (r.status === 'limit') return id === focus ? { cls: 'interrupted', speech: 'Не кончается. Остановлено по лимиту.', stamp: 'ЛИМИТ' } : { cls: 'waiting', speech: '' };
    if (!['syntax', 'runtime', 'wrong', 'structure'].includes(r.status)) return id === booter ? { cls: 'waiting', speech: r.text } : { cls: 'waiting', speech: idle[id] };
    if (id !== ownerOf(r.kind, focus)) return { cls: 'waiting', speech: asides[r.status][id].replace('{line}', r.line ?? '?') };
    if (stare.has(r.kind)) return { cls: 'reproach', speech: '…', stamp: failStamp };
    return { cls: 'interrupted', speech: (quips[r.kind] ?? quips.default).replace('{line}', r.line ?? '?'), stamp: failStamp };
  };
}

const catStaff = ownerStaff({
  owners: CAT_OWNER,
  stare: CAT_STARE,
  quips: { ...CAT_QUIPS, default: 'В документах несоответствие.' },
  idle: { name: 'Жду запись. Без имени не принимаю.', value: 'Картотека открыта.', type: 'Документы на тип — потом. Сначала код.' },
  asides: {
    syntax: { name: 'Python не принял код. В реестр ничего не внесено.', value: 'Не запускали: код не разобран.', type: 'До проверки типов не дошло.' },
    runtime: { name: 'Работа прервана на строке {line}.', value: 'Часть записей успела попасть в картотеку.', type: 'Остановка на строке {line}.' },
    wrong: { name: 'Python отработал без ошибок.', value: 'Ошибок нет. Претензия к результату.', type: 'Python доволен. Ведомость — нет.' },
    structure: { name: 'Вывод совпал — это полдела.', value: 'Вывод совпал. Вопрос к устройству кода.', type: 'Результат верный. Способ — нет.' },
  },
  others: { name: 'Принято. Подписываю.', value: 'Принято. Подписываю.', type: 'Принято. Подписываю.' },
  booter: 'type',
  okStamp: 'УЧТЕНО',
  failStamp: 'ОТКАЗ',
});

const variablesPack = {
  key: 'variables',
  beyond: ['if', 'loop', 'fstring', 'def', 'logic'],
  scope: 'хватит переменных, print, type() и int(). Условия, циклы и f-строки — впереди.',
  storeKey: 'python-department:write:variables:v1',
  tasks: variableWriteTasks,
  characters: cats,
  sceneClass: 'write-scene-cats',
  sceneTitle: 'Отдел учёта · самостоятельная запись',
  boardTitle: 'Ведомость',
  planLabel: 'По ведомости',
  successCard: 'УЧТЕНО',
  limitCard: () => 'без конца',
  constructionLabel: 'Имена и конструкции на месте',
  fileName: n => `ведомость_${n}.py`,
  showBindings: true,
  staff: catStaff,
  character(c, i, s) {
    const state = { finished: 'success cat-active', interrupted: 'unhappy', reproach: 'unhappy cat-stare', working: 'cat-working', waiting: 'waiting' }[s.cls] ?? 'waiting';
    return `<article class="character cat-character write-cat ${state} cat-${c.id}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">СТОЛ 0${i + 1}</span>${catPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '',
  charactersClass: 'cat-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Сначала Python разбирает код: имя с цифры в начале, пробел в имени или незакрытая кавычка останавливают всё сразу. Затем программа выполняется, и в картотеке видно, какие имена с какими значениями она успела создать. После этого вывод сравнивается с ведомостью построчно. Последний шаг — устройство кода: если задание требует переменную, готовый текст в print не засчитывается, даже с правильным выводом.</p><p><strong>Что не является ошибкой.</strong> Python не требует пробелов вокруг = и после запятой: x=5 работает так же, как x = 5. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// ------------------------------------------------ комиссия по сравнению (02)
const CAPY_OWNER = {
  number: ['arrow_op', 'split_op', 'math_symbol', 'inverted_bool', 'compare_types', 'no_chain', 'upper_inclusive', 'lower_strict', 'no_approx', 'exact_again', 'printed_total', 'no_import', 'missing_last'],
  string: ['case_ignored', 'numbers_not_strings', 'both_strings', 'quoted_compare', 'smart_quotes', 'quote', 'name', 'case', 'typo', 'bracket'],
  equality: ['assign_in_print', 'js_op', 'ne_old', 'bang_order', 'missing_op', 'not_converted', 'no_int_call', 'assign_vs_eq', 'eq_not_assign', 'no_compare', 'no_variables', 'print_literal'],
};
// Немой укор: капибара молча и невозмутимо смотрит.
const CAPY_STARE = new Set(['assign_in_print', 'quoted_compare', 'no_compare']);
const CAPY_QUIPS = {
  ...COMMON_SYNTAX,
  default: 'С ведомостью не сходится.',
  arrow_op: 'Сначала знак, потом равно: >=. Без суеты.',
  split_op: 'Двойной знак пишется слитно. Пробел тут лишний.',
  math_symbol: '≥ — это из учебника математики. В Python — >=.',
  inverted_bool: 'Всё наоборот. Острый конец знака смотрит на меньшее.',
  bool_mismatch: 'Одна строка не сходится. Проверьте знак. Спокойно.',
  compare_types: 'Капибары дружат со всеми. Но число со строкой не сравнишь.',
  no_chain: 'Две проверки там, где хватит одной цепочки.',
  upper_inclusive: '65 — уже не рабочий возраст. Граница строгая.',
  lower_strict: '18 — уже да. Нижняя граница включительная.',
  no_approx: 'Округлить — не значит сравнить. Нужен допуск.',
  exact_again: 'Опять точно. С float так не договориться.',
  printed_total: 'Число вижу. А сравнение где?',
  no_import: 'math сам не придёт. Его зовут: import math.',
  missing_last: 'Одной строки не хватает.',
  case_ignored: 'К и к — разные буквы. Регистр установлен.',
  numbers_not_strings: 'Без кавычек это числа. Мне нужны строки.',
  both_strings: 'В кавычках — строки. Число так не пишут.',
  smart_quotes: 'Кавычки типографские. Порядок требует прямых.',
  name: 'Такого имени в ведомости нет.',
  js_op: 'Три знака равенства — перебор. Хватит двух.',
  ne_old: '<> давно сдали в архив. Сейчас — !=.',
  bang_order: 'Сначала !, потом =. Подметаю по порядку.',
  missing_op: 'Без нужного знака не принимаю. Он указан в задании.',
  not_converted: 'Число и строка не равны. Даже если очень похожи.',
  no_int_call: 'Сначала int(). Потом сравним.',
  assign_vs_eq: 'Один = присваивает. Сравнивают два.',
  no_variables: 'Переменные из задания где? Подметать не за кем.',
  print_literal: 'Готовый текст — не сравнение.',
};
const capyStaff = ownerStaff({
  owners: CAPY_OWNER,
  stare: CAPY_STARE,
  quips: CAPY_QUIPS,
  idle: { number: 'Жду код. Капибары не торопятся.', string: 'Порядок символов установлен. Жду ваш код.', equality: 'Подмету, когда будет что.' },
  asides: {
    syntax: { number: 'Python не принял код. Считать нечего.', string: 'Код не разобран. Порядок нарушен.', equality: 'До сравнения не дошло.' },
    runtime: { number: 'Остановка на строке {line}. Без паники.', string: 'Выполнение прервано на строке {line}.', equality: 'Авария на строке {line}. Подметём потом.' },
    wrong: { number: 'Python отработал спокойно. Результат — нет.', string: 'Ошибок нет. Претензия к результату.', equality: 'Не равно ведомости. Значит, не равно.' },
    structure: { number: 'Вывод совпал — это полдела.', string: 'Результат верный. Способ — нет.', equality: 'Вывод совпал. Вопрос к устройству кода.' },
  },
  others: { number: 'Принято. Без драмы.', string: 'Принято. Порядок соблюдён.', equality: 'Принято. Подметать нечего.' },
  booter: 'number',
  okStamp: 'ПРОВЕРЕНО',
  failStamp: 'ОТКАЗ',
});

const comparisonsPack = {
  key: 'comparisons',
  beyond: ['if', 'loop', 'fstring', 'def'],
  scope: 'хватит print и операторов сравнения. if, циклы и f-строки — впереди.',
  storeKey: 'python-department:write:comparisons:v1',
  tasks: comparisonWriteTasks,
  characters: comparisonCharacters,
  sceneClass: 'write-scene-capy',
  sceneTitle: 'Комиссия по сравнению · самостоятельная сверка',
  boardTitle: 'Протокол сверки',
  planLabel: 'По ведомости',
  successCard: 'ПРОВЕРЕНО',
  limitCard: () => 'без конца',
  constructionLabel: 'Сравнение сделано нужным способом',
  fileName: n => `сверка_${n}.py`,
  showBindings: false,
  staff: capyStaff,
  character(c, i, s) {
    const state = { finished: 'success commission-active', interrupted: 'unhappy', reproach: 'unhappy capy-stare', working: 'checking commission-active', waiting: 'waiting' }[s.cls] ?? 'waiting';
    return `<article class="character comparison-character write-capy person-${c.id} ${state}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">СПЕЦ. 0${i + 1}</span>${comparisonPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '',
  charactersClass: 'comparison-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Сначала Python разбирает код: =&gt; вместо &gt;=, три знака равенства или пробел внутри &gt;= останавливают всё сразу. Затем программа выполняется — сравнение числа со строкой через &lt; или &gt; остановит её с TypeError. После этого вывод сравнивается с ведомостью построчно. Последний шаг — устройство кода: True и False, вписанные вручную, не засчитываются, даже если совпали. Их должно вычислить сравнение.</p><p><strong>Что не является ошибкой.</strong> Python не требует пробелов вокруг &gt; или ==: a&gt;b работает так же, как a &gt; b. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// ------------------------------------------- отдел принятия решений (03)
// Синтаксическую ошибку разбирает тот, чья строка: if, elif или else. Остальное — по виду ошибки.
const DECIDER_OWNER = {
  if: ['strict', 'no_condition', 'inside_if', 'never_match', 'missing_quotes', 'no_if', 'assign_vs_eq'],
  elif: ['two_ifs', 'order', 'wide_first', 'boundary', 'no_elif', 'elif_empty', 'else_if', 'no_nested'],
  else: ['else_condition', 'orphan_else', 'else_outside', 'no_else', 'wrong_else'],
};
const DECIDER_STARE = new Set(['colon', 'else_condition']);
const DECIDER_QUIPS = {
  if: {
    no_indent: 'Блок где? Строка {line} должна стоять с отступом.',
    assign_vs_eq: 'Здесь сравнение, ==. Одинарное = — это присваивание.',
    case: 'If с большой буквы — не моя должность. Пишется if.',
    strict: '18 — уже можно. Я бы пропустил, но мне сказали «больше».',
    no_condition: 'Меня даже не спросили. print выполняется сам по себе.',
    inside_if: 'Эта строка моя, пока у неё отступ. А должна быть общей.',
    never_match: 'Пароль правильный, а я не пропустил. Проверьте условие.',
    missing_quotes: 'Без кавычек это имя. А такого сотрудника у нас нет.',
    no_if: 'Без меня решили? Условие должно быть в коде.',
  },
  elif: {
    no_indent: 'Строка {line} без отступа. Альтернатива без блока не работает.',
    case: 'Elif с большой буквы — не я. Пишусь elif.',
    two_ifs: 'Два решения на одно дело. Я проверяю, только если до меня отказали.',
    order: 'Я забрал дело раньше времени. Узкое условие — первым.',
    wide_first: 'Взрослый тариф пенсионеру? Узкое условие — первым.',
    boundary: 'На границе — уже следующий тариф. Нужно >=.',
    no_elif: 'Первый вариант не подошёл — а следующий где? Нужен elif.',
    elif_empty: 'Альтернатива без условия — это уже не я, это начальник.',
    else_if: 'else if? Это я. Пишусь одним словом: elif.',
    no_nested: 'Сегодня я — внутренний if. А меня не вложили.',
  },
  else: {
    no_indent: 'Строка {line} без отступа. Мой блок пуст.',
    case: 'Else с большой буквы — не я.',
    orphan_else: 'Без своего if я не работаю. Ставьте меня сразу после его блока.',
    else_outside: 'Эта строка напечаталась без меня. Ей нужен отступ.',
    no_else: 'Зачем второй if? Всё, что осталось, — моя работа.',
    wrong_else: 'Это не мой if. Каждый else — к своему, по отступу.',
  },
};
const deciderSpeaker = lineText => {
  const word = (lineText ?? '').trim().split(/[^A-Za-z_]/)[0].toLowerCase();
  return ['if', 'elif', 'else'].includes(word) ? word : null;
};

function deciderStaff(id, { task: t, result: r, phase, pythonState, lines }) {
  const focus = t.focus;
  const idle = Object.fromEntries(deciders.map(c => [c.id, c.quote]));
  if (phase === 'checking') {
    if (pythonState === 'booting') return id === 'else' ? { cls: 'working', speech: 'Запускаю Python. В первый раз — несколько секунд.' } : { cls: 'waiting', speech: 'Ждём запуска.' };
    return id === focus ? { cls: 'working', speech: 'Рассматриваю дело при разных значениях…' } : { cls: 'waiting', speech: 'Ждём результата.' };
  }
  if (!r) return { cls: 'waiting', speech: idle[id] };
  if (r.status === 'ok') {
    if (id === focus) return { cls: 'finished', speech: t.success, stamp: 'ОДОБРЕНО' };
    if (id === 'else' && r.style?.length) return { cls: 'finished', speech: 'Одобрено. По оформлению есть пара замечаний.', stamp: 'ОДОБРЕНО' };
    return { cls: 'finished', speech: { if: 'Одобрено. Следующий.', elif: 'Альтернативы рассмотрены.', else: 'Принято. Моя проблема решена.' }[id], stamp: 'ОДОБРЕНО' };
  }
  if (r.status === 'limit') return id === focus ? { cls: 'interrupted', speech: 'Дело не заканчивается. Остановлено по лимиту.', stamp: 'ЛИМИТ' } : { cls: 'waiting', speech: '' };
  if (!['syntax', 'runtime', 'wrong', 'structure'].includes(r.status)) return id === 'else' ? { cls: 'waiting', speech: r.text } : { cls: 'waiting', speech: idle[id] };
  const byKind = Object.keys(DECIDER_OWNER).find(k => DECIDER_OWNER[k].includes(r.kind));
  const byLine = r.status === 'syntax' ? deciderSpeaker(lines[(r.line ?? 1) - 1]) : null;
  const who = byKind ?? byLine ?? focus;
  if (id !== who) {
    const aside = {
      syntax: { if: 'Код не разобран. Дело не открыто.', elif: 'До альтернатив не дошло.', else: 'Python не принял код. Разбираться пока не с чем.' },
      runtime: { if: 'Дело прервано на строке {line}.', elif: 'Рассмотрение остановлено.', else: 'Авария на строке {line}. Это даже не моя проблема.' },
      wrong: { if: 'Python отработал без ошибок.', elif: 'Ошибок нет. Решение — не то.', else: 'Решение не совпало с регламентом.' },
      structure: { if: 'Вывод верный — это полдела.', elif: 'Решение верное. Порядок — нет.', else: 'Результат есть. Оформление дела — нет.' },
    }[r.status][id];
    return { cls: 'waiting', speech: aside.replace('{line}', r.line ?? '?') };
  }
  if (DECIDER_STARE.has(r.kind)) return { cls: 'reproach', speech: '…', stamp: 'ОТКАЗ' };
  const quip = DECIDER_QUIPS[id]?.[r.kind] ?? COMMON_SYNTAX[r.kind] ?? 'В деле несоответствие. Сверьте с регламентом.';
  return { cls: 'interrupted', speech: quip.replace('{line}', r.line ?? '?'), stamp: 'ОТКАЗ' };
}

const conditionsPack = {
  key: 'conditions',
  beyond: ['loop', 'fstring', 'def', 'logic'],
  scope: 'хватит if, elif, else и сравнений. and, or, not и циклы — впереди.',
  storeKey: 'python-department:write:conditions:v1',
  tasks: conditionWriteTasks,
  characters: deciders,
  sceneClass: 'write-scene-deciders',
  sceneTitle: 'Отдел принятия решений · самостоятельное дело',
  boardTitle: 'Рассмотрение дела',
  planLabel: 'По регламенту',
  successCard: 'ОДОБРЕНО',
  limitCard: () => 'без конца',
  constructionLabel: 'Нужные ветки на месте',
  fileName: n => `дело_${n}.py`,
  showBindings: false,
  staff: deciderStaff,
  character(c, i, s) {
    const state = { finished: 'success', interrupted: 'unhappy', reproach: 'unhappy decider-stare', working: 'checking', waiting: 'waiting' }[s.cls] ?? 'waiting';
    return `<article class="character write-decider ${state}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">КАБ. 0${i + 1}</span>${deciderPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '',
  charactersClass: '',
  theory: '<p><strong>Как идёт проверка.</strong> Условие нельзя проверить одним запуском: при одном возрасте код без всякого if выведет «правильную» строку. Поэтому программа запускается несколько раз, и в первые строки вида age = 17 подставляются разные значения — в том числе граничные, вроде 18 и 65. Если хоть при одном значении сработала не та ветка, табель покажет, при каком именно. Последний шаг — устройство кода: если задание про else, второй if вместо него не засчитывается.</p><p><strong>Что не является ошибкой.</strong> Python не требует пробелов вокруг &gt;= или отступа именно в 4 пробела — достаточно одинакового отступа в блоке. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// ---------------------------------------------- отдел логического согласования (04)
// Строгий AND, самодовольный OR и сомневающийся NOT.
const ROBOT_OWNER = {
  and: ['or_instead', 'no_and', 'or_range', 'zero', 'and_symbol', 'and_incomplete', 'bitwise', 'let_in'],
  or: ['and_instead', 'no_or', 'or_constant', 'or_symbol', 'precedence'],
  not: ['inverted', 'no_not', 'not_symbol', 'not_missing'],
};
const ROBOT_STARE = new Set(['and_symbol', 'or_symbol', 'colon']);
const ROBOT_QUIPS = {
  ...COMMON_SYNTAX,
  default: 'В регламенте противоречие. Установим причину.',
  or_instead: 'Пропустили по одному документу? Мне нужны ОБА.',
  let_in: 'Пропустили лишнего. Одно условие не выполнено — значит, отказ.',
  no_and: 'Без меня справились? Два условия — это моя работа.',
  or_range: 'С or подходит кто угодно. Со мной — только рабочий возраст.',
  zero: 'Делить на ноль не буду. Проверку count ставят первой — дальше я сам остановлюсь.',
  and_incomplete: 'После меня — полное условие. С именем.',
  bitwise: '& — это не я. Я пишусь словом: and.',
  and_instead: 'Суббота И воскресенье одновременно? Тут нужен я, а не AND.',
  no_or: 'Хватит одного основания. Всегда есть варианты — запишите их через or.',
  or_constant: '"вс" истинно всегда. Я, конечно, всегда прав, но не настолько.',
  precedence: 'AND забрал себе has_card, а мне достался студент без карты. Скобки, коллеги.',
  inverted: 'Было наоборот? Или наоборот наоборот? Нужен not.',
  no_not: '== False — это не сомнение, это канцелярия. Есть not.',
  not_symbol: '«!» — это из других языков. Я пишусь словом: not.',
  not_missing: 'Запрета нет — а проверили сам запрет. Нужно отрицание.',
  logic_case: 'Логика пишется строчными: and, or, not.',
  name: 'Такого имени в регламенте нет.',
};
const robotStaff = ownerStaff({
  owners: ROBOT_OWNER,
  stare: ROBOT_STARE,
  quips: ROBOT_QUIPS,
  idle: Object.fromEntries(logicCharacters.map(c => [c.id, c.quote])),
  asides: {
    syntax: { and: 'Код не разобран. Разговора не будет.', or: 'Python не принял код. Ничего, бывает.', not: 'Код не принят? Или принят? Нет — не принят.' },
    runtime: { and: 'Остановка на строке {line}. Логика ни при чём.', or: 'Авария на строке {line}. Варианты исправить есть.', not: 'Ошибка на строке {line}. В этом я не сомневаюсь.' },
    wrong: { and: 'Python отработал. Решение — нет.', or: 'Ошибок нет. Вывод не тот, увы.', not: 'Вывод верный? Нет. Не верный.' },
    structure: { and: 'Вывод совпал — это полдела.', or: 'Результат есть. Способ — не тот.', not: 'Работает. Но так ли, как надо? Не так.' },
  },
  others: { and: 'Оба условия на месте. Поговорили.', or: 'Я же говорил: варианты есть всегда.', not: 'Всё верно. Кажется. Нет — точно верно.' },
  booter: 'and',
  okStamp: 'ПРИНЯТО',
  failStamp: 'ОТКАЗ',
});

const logicPack = {
  key: 'logic',
  beyond: ['loop', 'fstring', 'def'],
  scope: 'хватит if, elif, else, сравнений и and, or, not. Циклы и f-строки — впереди.',
  storeKey: 'python-department:write:logic:v1',
  tasks: logicWriteTasks,
  characters: logicCharacters,
  sceneClass: 'write-scene-robots',
  sceneTitle: 'Отдел логического согласования · самостоятельное дело',
  boardTitle: 'Логический протокол',
  planLabel: 'По регламенту',
  successCard: 'ПРИНЯТО',
  limitCard: () => 'без конца',
  constructionLabel: 'Нужные операторы на месте',
  fileName: n => `логика_${n}.py`,
  showBindings: false,
  staff: robotStaff,
  character(c, i, s) {
    const state = { finished: 'success robot-active', interrupted: 'unhappy', reproach: 'unhappy robot-stare', working: 'checking robot-active', waiting: 'waiting' }[s.cls] ?? 'waiting';
    return `<article class="character logic-character write-robot robot-${c.id} ${state}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">КАБ. 04.${i + 1}</span>${logicPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '',
  charactersClass: 'logic-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Как и в условиях, программа запускается несколько раз с разными значениями в первых строках — например, со всеми сочетаниями возраста и билета. Ошибка в логике обычно проявляется только в одном сочетании, и табель покажет, в каком. Последний шаг — устройство кода: если задание про and, вложенные if вместо него не засчитываются, а сравнение banned == False не заменяет not.</p><p><strong>Что не является ошибкой.</strong> Лишние скобки, вроде (age &gt;= 18) and has_ticket, Python принимает, и пробелы вокруг операторов он не требует. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// ------------------------------------------------- театральный гардероб (06)
// Четыре пингвина: ИНДЕКС выдаёт по номерку, APPEND принимает, ЛЕН ведёт опись, POP изымает.
const PENGUIN_OWNER = {
  index: ['from_one', 'index', 'no_index', 'no_negative', 'call_list', 'index_type'],
  append: ['appended_both', 'insert_one', 'not_added', 'append_args', 'none_attr', 'none_method', 'no_method', 'no_append', 'no_insert', 'alias', 'no_copy'],
  len: ['len_index', 'no_len', 'stop_excluded', 'stop_included', 'no_slice'],
  pop: ['remove_none', 'order', 'pop_empty', 'remove_missing', 'no_pop'],
};
const PENGUIN_STARE = new Set(['call_list', 'none_method']);
const PENGUIN_QUIPS = {
  ...COMMON_SYNTAX,
  default: 'В описи несоответствие. Причину укажите точно.',
  from_one: 'Первая ячейка имеет номер НОЛЬ. Жалобы не принимаются. Даже от пингвинов.',
  index: 'Такого номерка нет. И никогда не было.',
  no_index: 'Вещи по памяти не выдают. Только по номерку.',
  no_negative: 'Минус один — последняя ячейка. Считать до конца не нужно.',
  index_type: 'Номерок — целое число. Остальное в гардероб не принимают.',
  appended_both: 'Что принесли, то в конец поставлю. Мантию вперёд — это к insert.',
  insert_one: 'Позиция один — вторая. Самое начало — ноль.',
  not_added: 'Ласты устали, а в списке ничего не прибавилось.',
  append_args: 'Две вещи за раз не беру. По одной, пожалуйста.',
  none_attr: 'Список был — и стал None. append ничего не возвращает, его не присваивают.',
  no_method: 'push? Это в каком-то другом гардеробе. У нас append.',
  no_append: 'Переписали опись целиком? Принять вещь — это ко мне: append.',
  no_insert: 'Без очереди — это insert. Я так не умею, я только в конец.',
  alias: 'Я поставил пальто в coats — а оно и в резерве. Это один и тот же шкаф.',
  no_copy: 'Резерв переписан вручную. А копию делают одной строкой.',
  len_index: 'Вещей четыре. Последний индекс три. Это РАЗНЫЕ цифры!',
  no_len: 'Цифры из головы? Количество считает len.',
  stop_excluded: 'stop в срез не входит. По описи — так.',
  stop_included: 'В срезе лишняя вещь. stop не включается.',
  no_slice: 'Часть описи выдают срезом, а не поштучно.',
  remove_none: 'Удалить — удалил, а расписаться не за что: remove ничего не отдаёт.',
  order: 'Сначала предмет, потом остаток. Распишитесь в правильном порядке.',
  pop_empty: 'На пустом складе забирать нечего.',
  remove_missing: 'Такой вещи в описи нет. Изъятие отменено.',
  no_pop: 'Изъять и выдать — это pop. Одним движением ласты.',
  name: 'Такого имени в описи нет.',
};
const penguinStaff = ownerStaff({
  owners: PENGUIN_OWNER,
  stare: PENGUIN_STARE,
  quips: PENGUIN_QUIPS,
  idle: Object.fromEntries(listCharacters.map(c => [c.id, c.quote])),
  asides: {
    syntax: { index: 'Код не разобран. Номерки не выдаём.', append: 'Python не принял код. Принимать нечего.', len: 'Опись не открыта: код не разобран.', pop: 'Изымать нечего — до выполнения не дошло.' },
    runtime: { index: 'Остановка на строке {line}.', append: 'Работа встала на строке {line}.', len: 'Опись прервана на строке {line}.', pop: 'Изъятие отменено. Строка {line}.' },
    wrong: { index: 'Python отработал без ошибок.', append: 'Всё приняли — но не то.', len: 'С описью не сходится.', pop: 'Ошибок нет. Претензия к результату.' },
    structure: { index: 'Вывод совпал — это полдела.', append: 'Результат есть. Способ — не тот.', len: 'По описи верно. По регламенту — нет.', pop: 'Вывод совпал. Вопрос к устройству кода.' },
  },
  others: { index: 'Номерки сверены.', append: 'Всё на своих местах.', len: 'По описи сходится.', pop: 'Распишитесь. Можно ластой.' },
  booter: 'len',
  okStamp: 'ПРИНЯТО',
  failStamp: 'ОТКАЗ',
});

const listsPack = {
  key: 'lists',
  beyond: ['fstring', 'def'],
  scope: 'хватит списков и их методов, условий и циклов. Функции и f-строки — впереди.',
  storeKey: 'python-department:write:lists:v1',
  tasks: listWriteTasks,
  characters: listCharacters,
  sceneClass: 'write-scene-penguins',
  sceneTitle: 'Театральный гардероб · самостоятельная смена',
  boardTitle: 'Гардеробная опись',
  planLabel: 'По описи',
  successCard: 'ПРИНЯТО',
  limitCard: () => 'без конца',
  constructionLabel: 'Нужные операции на месте',
  fileName: n => `гардероб_${n}.py`,
  showBindings: false,
  staff: penguinStaff,
  character(c, i, s) {
    const state = { finished: 'clerk-working clerk-active', interrupted: 'clerk-denied clerk-active', reproach: 'clerk-denied penguin-stare', working: 'clerk-active write-penguin-busy', waiting: 'clerk-waiting' }[s.cls] ?? 'clerk-waiting';
    const issue = c.id === 'pop' && s.cls === 'finished' ? 'issue-item' : '';
    return `<article class="character cloakroom-character write-penguin clerk-${c.id} ${state} ${issue}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">ОКНО 06.${i + 1}</span>${listPortrait(c, 0)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '<div class="cloakroom-rail" aria-hidden="true"></div>',
  charactersClass: 'cloakroom-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Сначала Python разбирает код, затем выполняет его. Где важно, чтобы решение работало с любым гардеробом — отрицательные индексы, len(), — программа запускается несколько раз, и в первую строку подставляются списки разной длины: номер 3, вписанный вручную, на коротком списке не сработает. Вывод сравнивается с описью построчно; список печатается так, как его показывает Python, — в квадратных скобках и одинарных кавычках. Последний шаг — устройство кода: если задание про append, переписанная целиком опись не засчитывается.</p><p><strong>Что не является ошибкой.</strong> coats[3] и coats[-1] в списке из четырёх вещей — одна и та же ячейка; пробелы после запятой Python не требует. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

// ------------------------------------------------ конструкторское бюро (07)
// Три бобра-инженера: приёмщик аргументов, инженер DEF и курьер RETURN.
const BEAVER_OWNER = {
  args: ['missing_arg', 'extra_arg', 'swapped', 'no_params', 'default_order', 'no_default', 'positional_after_kw', 'kw_repeated', 'unknown_kwarg'],
  def: ['not_called', 'called_once', 'no_parens', 'call_before_def', 'no_def', 'def_parens', 'unbound_local', 'global_used', 'wrong_func_name', 'no_call'],
  return: ['none_result', 'print_not_return', 'both', 'printed_inside', 'no_return', 'print_none_func', 'return_in_loop', 'hardcoded', 'return_outside', 'result_lost', 'not_strict'],
};
const BEAVER_STARE = new Set(['no_parens', 'colon']);
const BEAVER_QUIPS = {
  ...COMMON_SYNTAX,
  default: 'В чертеже несоответствие. Сверьте с заказом.',
  missing_arg: 'Бланк неполный: параметр без аргумента. Лоток пустой.',
  extra_arg: 'Лишний аргумент. Лотков столько, сколько параметров.',
  swapped: 'Болты легли в лоток для количества. Аргументы идут по порядку параметров.',
  no_params: 'Всё вписано прямо в функцию? А бланк для данных где?',
  default_order: 'Параметр по умолчанию — после обычных. Таков регламент.',
  no_default: 'Нет аргумента — сверимся с регламентом. А регламента нет: нужно count=1.',
  positional_after_kw: 'Сначала по порядку, потом по именам.',
  kw_repeated: 'Один лоток заполнили дважды.',
  unknown_kwarg: 'Такого лотка у нас нет. Имя аргумента — как в def.',
  not_called: 'Чертёж утверждён. Станок ещё не запущен.',
  called_once: 'Один запуск по чертежу. А заказывали два.',
  call_before_def: 'Станок запускают раньше чертежа? Сначала def, потом вызов.',
  no_def: 'Работа без чертежа. Нужен def.',
  def_parens: 'Чертёж без скобок не утверждаю. def greet():',
  unbound_local: 'Внутри лаборатории свои переменные. Снаружи их не берут — передают параметром.',
  global_used: 'global — это как грызть чужую плотину. Работает, но некрасиво.',
  wrong_func_name: 'В заказе другое имя. Чертёж подписан не так.',
  no_call: 'Чертёж есть, а результат получен в обход станка.',
  case: 'Def с большой буквы чертежом не считается.',
  none_result: 'Мне передали None. Довёз, а в папке пусто.',
  print_not_return: 'Напечатали результат? Прекрасно. А мне что передавать?',
  printed_inside: 'Результат напечатали по дороге. Довезти — довёз, но зачем шуметь.',
  both: 'Передали — и ещё напечатали. Двойная работа.',
  no_return: 'Папка пустая: return нет.',
  print_none_func: 'В папке None. Без return мне нечего везти.',
  return_in_loop: 'Уехал после первого же слова: return сработал внутри цикла.',
  hardcoded: 'Везу всегда одно и то же число. Подозрительно.',
  return_outside: 'return вне функции? Мне некуда доставлять.',
  result_lost: 'Я доставил, а у двери никого: результат не сохранили.',
  not_strict: 'Ровно limit — это не «длиннее». Строго больше.',
  name: 'Такого имени в чертеже нет.',
};
const beaverStaff = ownerStaff({
  owners: BEAVER_OWNER,
  stare: BEAVER_STARE,
  quips: BEAVER_QUIPS,
  idle: Object.fromEntries(functionCharacters.map(c => [c.id, c.quote])),
  asides: {
    syntax: { args: 'Чертёж не разобран. Принимать нечего.', def: 'Python не принял код. Станок не включался.', return: 'Код не разобран. Доставки не будет.' },
    runtime: { args: 'Остановка на строке {line}.', def: 'Станок встал на строке {line}.', return: 'Доставка прервана на строке {line}.' },
    wrong: { args: 'Python отработал без ошибок.', def: 'Станок отработал. Изделие — не то.', return: 'Довёз. Но не то, что заказывали.' },
    structure: { args: 'Вывод совпал — это полдела.', def: 'Изделие верное. Технология — нет.', return: 'Результат есть. Способ доставки — не тот.' },
  },
  others: { args: 'Аргументы сверены.', def: 'Станок остановлен. Чертёж — в архив.', return: 'Доставлено. Распишитесь хвостом.' },
  booter: 'def',
  okStamp: 'ПРИНЯТО',
  failStamp: 'ОТКАЗ',
});

const functionsPack = {
  key: 'functions',
  beyond: ['fstring', 'lambda'],
  scope: 'хватит def, параметров, return и всего, что было раньше. lambda и f-строки не понадобятся.',
  storeKey: 'python-department:write:functions:v1',
  tasks: functionWriteTasks,
  characters: functionCharacters,
  sceneClass: 'write-scene-beavers',
  sceneTitle: 'Конструкторское бюро · самостоятельный заказ',
  boardTitle: 'Технологическая карта',
  planLabel: 'По заказу',
  successCard: 'ПРИНЯТО',
  limitCard: () => 'без конца',
  constructionLabel: 'Чертёж, вызов и return на месте',
  fileName: n => `заказ_${n}.py`,
  showBindings: false,
  staff: beaverStaff,
  character(c, i, s) {
    const state = { finished: 'bureau-considered bureau-active', interrupted: 'bureau-error bureau-considered bureau-active', reproach: 'bureau-error bureau-considered beaver-stare', working: 'bureau-active write-beaver-busy', waiting: '' }[s.cls] ?? '';
    const running = c.id === 'def' && (s.cls === 'working' || s.cls === 'finished') ? 'machine-running' : '';
    return `<article class="character bureau-character write-beaver bureau-${c.id} ${state} ${running}" data-character="${c.id}"><div class="speech ${s.speech === '…' ? 'speech-silent' : ''}">${esc(s.speech || ' ')}</div><div class="portrait-wrap"><span class="cabinet">БЮРО 07.${i + 1}</span>${functionPortrait(c)}<span class="decision-stamp" aria-hidden="true">${s.stamp ?? ''}</span></div><div class="character-label"><span class="character-number">0${i + 1}</span><div><h3>${c.name}</h3><p>${c.position}</p></div><span class="character-state"></span></div></article>`;
  },
  sceneDecor: '',
  charactersClass: 'bureau-characters',
  theory: '<p><strong>Как идёт проверка.</strong> Сначала Python разбирает код: def без скобок или без двоеточия останавливает всё сразу. Затем программа выполняется — забытый аргумент или вызов раньше определения остановят её с ошибкой, и бюро объяснит какой. Вывод сравнивается с заказом построчно. Последний шаг — устройство кода: если задание про return, print внутри функции его не заменяет, а результат, полученный в обход функции, не засчитывается.</p><p><strong>Что не является ошибкой.</strong> Имена параметров — ваше дело, если в задании не сказано иначе; пробелы вокруг = в именованном аргументе Python тоже примет. Такие места отмечены как замечания по оформлению. Работающий код засчитывается всегда.</p>',
};

export const writePacks = { loops: loopsPack, variables: variablesPack, comparisons: comparisonsPack, conditions: conditionsPack, logic: logicPack, lists: listsPack, functions: functionsPack };
