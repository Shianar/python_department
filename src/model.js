// A finite, explicit teaching model. No eval and no arbitrary Python execution.
export const lessons = [
  { id: 'if', title: 'Одно условие', label: 'Знакомство с if', note: 'Если условие ложно, блок if пропускается. Отсутствие вывода — тоже корректный результат.', defaultAge: 17 },
  { id: 'else', title: 'План Б: else', label: 'Две возможные ветки', note: 'У else нет условия. В паре if/else обязательно выполняется одна из двух веток.', defaultAge: 15 },
  { id: 'chain', title: 'if / elif / else', label: 'Три кабинета. Одно решение.', note: 'Проверки идут сверху вниз. Первая истинная ветка завершает выбор: остальные условия даже не вычисляются.', defaultAge: 17 },
  { id: 'multiple', title: 'Несколько elif', label: 'Очередь альтернатив', note: 'Более узкую категорию проверяем раньше широкой: возраст 65 удовлетворяет и >= 65, и >= 18, но выполняется только первая ветка.', defaultAge: 65 },
  { id: 'nested', title: 'Вложенные условия', label: 'Проверка внутри проверки', note: 'Внутренний if проверяется только после входа во внешний блок. Каждый else относится к if с тем же отступом.', defaultAge: 19 },
  { id: 'indent', title: 'Отступы и блоки', label: 'Четыре пробела имеют значение', note: 'Отступ определяет принадлежность к блоку. Последняя строка без отступа выполняется независимо от результата if. Четыре пробела — принятый стиль, а не единственная допустимая ширина.', defaultAge: 17 },
];
export const lessonById = id => lessons.find(l => l.id === id) ?? lessons[2];
export const validAge = value => /^\d+$/.test(String(value)) && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 120;

export function codeFor(id, age = 17, hasPass = false) {
  const start = `age = ${age}\n\n`;
  if (id === 'if') return start + 'if age >= 18:\n    print("Доступ разрешён")';
  if (id === 'else') return start + 'if age >= 18:\n    print("Доступ разрешён")\nelse:\n    print("Доступ запрещён")';
  if (id === 'multiple') return start + 'if age >= 65:\n    print("Пенсионный тариф")\nelif age >= 18:\n    print("Взрослый тариф")\nelif age >= 12:\n    print("Подростковый тариф")\nelse:\n    print("Детский тариф")';
  if (id === 'nested') return `age = ${age}\nhas_pass = ${hasPass ? 'True' : 'False'}\n\nif age >= 18:\n    if has_pass:\n        print("Доступ разрешён")\n    else:\n        print("Нужен пропуск")\nelse:\n    print("Доступ запрещён")`;
  if (id === 'indent') return start + 'if age >= 18:\n    print("Доступ разрешён")\nprint("Проверка завершена")';
  return start + 'if age >= 18:\n    print("Доступ разрешён")\nelif age >= 16:\n    print("Требуется разрешение")\nelse:\n    print("Доступ запрещён")';
}

export function simulate(id, age, hasPass = false) {
  if (!validAge(age)) throw new RangeError('Возраст должен быть целым числом от 0 до 120.');
  age = Number(age);
  id = lessonById(id).id;
  const trace = [];
  const output = [];
  const add = (line, actor, state, message, extras = {}) => trace.push({ line, actor, state, message, ...extras });
  const check = (line, actor, expression, value) => {
    add(line, actor, 'checking', `Проверяем ${expression}.`, { expression });
    add(line, actor, value ? 'success' : 'rejected', `${expression} → ${value ? 'True' : 'False'}. ${value ? 'Условие истинно. Входим в этот блок.' : 'Условие ложно. Этот блок пропускаем.'}`, { expression, result: value });
    return value;
  };
  const emit = (line, actor, text) => {
    output.push(text);
    add(line, actor, 'success', `print() выводит строку «${text}».`, { output: text });
  };
  const otherwise = line => add(line, 'else', 'success', 'Предыдущие проверки отказали. Входим в else без дополнительного условия.');
  add(1, null, 'waiting', `Имя age связывается с целым числом ${age}. Знак = присваивает значение, а не сравнивает.`);
  if (id === 'nested') {
    add(2, null, 'waiting', `has_pass = ${hasPass ? 'True' : 'False'}: логическое значение, bool.`);
    if (check(4, 'if', `${age} >= 18`, age >= 18)) {
      if (check(5, 'elif', `has_pass (${hasPass ? 'True' : 'False'})`, hasPass)) emit(6, 'elif', 'Доступ разрешён');
      else { add(7, 'else', 'success', 'Внутренний if ложен. Входим во внутренний else. Внешний else пропускается.'); emit(8, 'else', 'Нужен пропуск'); }
    } else { otherwise(9); emit(10, 'else', 'Доступ запрещён'); }
  } else if (id === 'multiple') {
    if (check(3, 'if', `${age} >= 65`, age >= 65)) emit(4, 'if', 'Пенсионный тариф');
    else if (check(5, 'elif', `${age} >= 18`, age >= 18)) emit(6, 'elif', 'Взрослый тариф');
    else if (check(7, 'elif', `${age} >= 12`, age >= 12)) emit(8, 'elif', 'Подростковый тариф');
    else { otherwise(9); emit(10, 'else', 'Детский тариф'); }
  } else {
    if (check(3, 'if', `${age} >= 18`, age >= 18)) emit(4, 'if', 'Доступ разрешён');
    else if (id === 'chain') {
      if (check(5, 'elif', `${age} >= 16`, age >= 16)) emit(6, 'elif', 'Требуется разрешение');
      else { otherwise(7); emit(8, 'else', 'Доступ запрещён'); }
    } else if (id === 'else') { otherwise(5); emit(6, 'else', 'Доступ запрещён'); }
    if (id === 'indent') emit(5, null, 'Проверка завершена');
  }
  return { code: codeFor(id, age, hasPass), trace, output, lesson: id };
}

export const exercises = [
  { id: 'p1', mode: 'predict', title: 'На пороге', question: 'age = 18. Что появится в выводе?', lesson: 'chain', age: 18, options: ['Доступ разрешён', 'Требуется разрешение', 'Обе строки'], answer: 0, explanation: '18 >= 18 — True. Выполняется if. Хотя 18 >= 16 тоже было бы истинно, проверка elif вообще не происходит.' },
  { id: 'p2', mode: 'predict', title: 'Второй кабинет', question: 'age = 16. Какое решение примет отдел?', lesson: 'chain', age: 16, options: ['Доступ запрещён', 'Требуется разрешение', 'Ничего не выведется'], answer: 1, explanation: '16 >= 18 — False. Затем 16 >= 16 — True. Срабатывает elif; до else управление не доходит.' },
  { id: 'p3', mode: 'predict', title: 'Никто не согласился', question: 'age = 15. Какая ветка сработает?', lesson: 'chain', age: 15, options: ['if: Доступ разрешён', 'elif: Требуется разрешение', 'else: Доступ запрещён'], answer: 2, explanation: 'Обе проверки ложны: 15 меньше 18 и меньше 16. У else нет своей проверки: он обрабатывает оставшийся случай.' },
  { id: 'p4', mode: 'predict', title: 'Один тариф на человека', question: 'age = 70. Сколько тарифов напечатает программа?', lesson: 'multiple', age: 70, options: ['Три: все подходящие', 'Один: Пенсионный тариф', 'Один: Взрослый тариф'], answer: 1, explanation: 'Первая проверка 70 >= 65 истинна. Цепочка выбирает ровно одну ветку; два последующих elif даже не вычисляются.' },
  { id: 'p5', mode: 'predict', title: 'Пропуск забыли дома', question: 'Возраст подходит, но has_pass = False. Что выведется?', lesson: 'nested', age: 20, hasPass: false, options: ['Доступ разрешён', 'Доступ запрещён', 'Нужен пропуск'], answer: 2, explanation: 'Внешний if истинен. Внутренний if has_pass ложен, поэтому срабатывает внутренний else. Внешний else пропускается.' },
  { id: 'e1', mode: 'error', title: 'Равенство без полномочий', question: 'Почему этот код не запускается?', code: 'age = 18\n\nif age = 18:\n    print("Совершеннолетний")', fixed: 'age = 18\n\nif age == 18:\n    print("Совершеннолетний")', options: ['После if нужен оператор сравнения ==', 'Нужно убрать двоеточие', 'print() нельзя использовать в if'], answer: 0, explanation: 'Это SyntaxError: обычное присваивание через = недопустимо в условии. Для сравнения используют ==. После if также можно использовать логическое выражение, не только сравнение.' },
  { id: 'e2', mode: 'error', title: 'Самовольный выход из блока', question: 'Какая ошибка допущена на четвёртой строке?', code: 'age = 20\n\nif age >= 18:\nprint("Доступ разрешён")', fixed: 'age = 20\n\nif age >= 18:\n    print("Доступ разрешён")', options: ['Нужен elif', 'Перед print() нужен отступ', 'Возраст должен быть строкой'], answer: 1, explanation: 'Это IndentationError, разновидность SyntaxError. После двоеточия нужен блок с отступом. Исправление: добавляем четыре пробела перед print(). Смешивание табуляции и пробелов может приводить к TabError.' },
  { id: 'e3', mode: 'error', title: 'Слишком широкий вход', question: 'При age = 70 программа выбирает «Взрослый тариф». Почему?', code: 'age = 70\n\nif age >= 18:\n    print("Взрослый тариф")\nelif age >= 65:\n    print("Пенсионный тариф")', fixed: 'age = 70\n\nif age >= 65:\n    print("Пенсионный тариф")\nelif age >= 18:\n    print("Взрослый тариф")', options: ['Python неправильно сравнивает числа', 'Это синтаксическая ошибка', 'Первая истинная ветка перехватывает случай'], answer: 2, explanation: 'Синтаксис корректен: это логическая ошибка относительно желаемой тарифной политики. 70 >= 18 истинно, поэтому elif не проверяется. Сначала проверяем более узкую категорию >= 65.' },
];

export const STORAGE_KEY = 'python-department:v1';
export const defaults = () => ({ version: 1, lesson: 'chain', module: 3, mode: 'learn', age: 17, hasPass: false, completed: [], results: {}, positions: { predict: 0, error: 0 }, settings: { reducedMotion: false, largeCode: false } });
export function sanitizeProgress(data) {
  const base = defaults();
  if (!data || data.version !== 1) return base;
  base.lesson = lessonById(data.lesson).id;
  if (['learn', 'experiment', 'predict', 'error', 'write'].includes(data.mode)) base.mode = data.mode;
  if (validAge(data.age)) base.age = Number(data.age);
  base.hasPass = data.hasPass === true;
  base.completed = lessons.filter(l => Array.isArray(data.completed) && data.completed.includes(l.id)).map(l => l.id);
  for (const e of exercises) {
    const r = data.results?.[e.id];
    if (r && Number.isSafeInteger(r.attempts) && r.attempts >= 1) base.results[e.id] = { attempts: r.attempts, solved: r.solved === true };
  }
  for (const mode of ['predict', 'error']) {
    const n = data.positions?.[mode];
    if (Number.isInteger(n) && n >= 0 && n < exercises.filter(e => e.mode === mode).length) base.positions[mode] = n;
  }
  base.settings.reducedMotion = data.settings?.reducedMotion === true;
  base.settings.largeCode = data.settings?.largeCode === true;
  return base;
}
export function recordAnswer(progress, id, correct) {
  if (!exercises.some(e => e.id === id)) return progress;
  const old = progress.results[id] ?? { attempts: 0, solved: false };
  return { ...progress, results: { ...progress.results, [id]: { attempts: Math.min(Number.MAX_SAFE_INTEGER, old.attempts + 1), solved: old.solved || correct } } };
}
export function progressCount(progress) {
  const solved = exercises.filter(e => progress.results[e.id]?.solved).length;
  const done = progress.completed.length + solved;
  return { solved, done, total: lessons.length + exercises.length, percent: Math.round(done / (lessons.length + exercises.length) * 100) };
}
