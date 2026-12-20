import { starts, continues, keywords, zeros, whitespace } from './python-unicode.js';

function inRanges(cp, ranges) {
  let low = 0, high = ranges.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1, [a, b] = ranges[mid];
    if (cp < a) high = mid - 1;
    else if (cp > b) low = mid + 1;
    else return true;
  }
  return false;
}
export function validateIdentifier(raw) {
  const chars = Array.from(String(raw));
  const syntax = chars.length > 0 && inRanges(chars[0].codePointAt(0), starts) && chars.slice(1).every(c => inRanges(c.codePointAt(0), continues));
  const keyword = keywords.includes(raw);
  const protectedName = raw.normalize('NFKC') === '__debug__';
  const valid = syntax && !keyword && !protectedName;
  let message = !chars.length ? 'Введите имя: реестр не принимает пустые подписи.'
    : keyword ? `«${raw}» — ключевое слово Python. Оно занято языком.`
    : protectedName ? '__debug__ — специальная константа Python: присваивать ей нельзя, хотя это допустимый идентификатор.'
    : !syntax ? /^\p{Nd}/u.test(raw) ? 'Имя не может начинаться с цифры. Используйте букву или _.' : /\s/u.test(raw) ? 'Пробелы внутри имени недопустимы. Например, cat_name — допустимое имя.' : 'Недопустимый идентификатор. Нужны буква или _ в начале, затем допустимые буквы, цифры или _.'
    : 'Идентификатор допустим. Cat и cat — разные имена.';
  const warnings = [];
  if (valid && ['print','type','input','int','str','float','bool','list'].includes(raw)) warnings.push('Имя затеняет встроенное средство Python. Синтаксис допустим, но такое имя мешает читать и использовать код.');
  if (valid && !/^[a-z_][a-z0-9_]*$/.test(raw)) warnings.push('Допустимое имя не обязательно удобно по стилю. Для обычных переменных принято snake_case латиницей.');
  if (valid && ['match','case','type','_'].includes(raw)) warnings.push('В некоторых конструкциях это мягкое ключевое слово, но в этом присваивании оно допустимо.');
  if (valid && raw.normalize('NFKC') !== raw) warnings.push(`Python нормализует имя в «${raw.normalize('NFKC')}» (NFKC).`);
  return { valid, identifier: syntax, keyword, canonical: raw.normalize('NFKC'), message, warnings };
}
export function parsePythonInt(text) {
  let chars = Array.from(String(text));
  const isSpace = c => whitespace.includes(c.codePointAt(0));
  while (chars.length && isSpace(chars[0])) chars.shift();
  while (chars.length && isSpace(chars.at(-1))) chars.pop();
  const normalized = chars.map(c => {
    const cp = c.codePointAt(0), zero = zeros.find(z => cp >= z && cp < z + 10);
    return zero === undefined ? c : String(cp - zero);
  }).join('');
  if (!/^[+-]?[0-9](?:_?[0-9])*$/.test(normalized)) return { ok: false, error: 'ValueError' };
  return { ok: true, value: BigInt(normalized.replaceAll('_', '')).toString() };
}
export const pyString = value => JSON.stringify(String(value));
export const py = (type, value) => ({ type, value: type === 'int' ? String(value) : value });
export function literal(object) {
  if (!object) return '—';
  if (object.type === 'str') return pyString(object.value);
  if (object.type === 'NoneType') return 'None';
  if (object.type === 'bool') return object.value ? 'True' : 'False';
  if (object.type === 'type') return `<class '${object.value}'>`;
  if (object.type === 'float') return Object.is(object.value, -0) ? '-0.0' : Number.isInteger(object.value) ? `${object.value}.0` : String(object.value);
  return object.value;
}
export const printValue = object => object.type === 'str' ? object.value : literal(object);
const text = (key, label, value, extra = {}) => ({ key, label, kind: 'text', value, ...extra });
const number = (key, label, value, extra = {}) => ({ key, label, kind: 'number', value: String(value), ...extra });
const select = (key, label, value, options) => ({ key, label, kind: 'select', value, options });
const checkbox = (key, label, value = false) => ({ key, label, kind: 'checkbox', value });
const typeOptions = [['int','int — целое'],['float','float — дробное'],['str','str — строка'],['bool','bool — логическое'],['NoneType','NoneType — отсутствие значения']];
export const variableLessons = [
  { id:'v-concept', title:'Что такое переменная', label:'Каждому значению — своё имя', note:'Переменная — имя, связанное с объектом. Тип принадлежит объекту. Картотека — схема связей, а не коробки с содержимым.', controls:[text('name','Значение для name','Мурзик')] },
  { id:'v-assignment', title:'Присваивание значений', label:'Один знак — назначение. Два — сравнение.', note:'Сначала вычисляется правая часть, затем имя слева связывается с результатом. = присваивает; == сравнивает значения и возвращает bool.', controls:[number('cats','Число котов: cats',5),number('expected','С чем сравнить',5)] },
  { id:'v-reassign', title:'Изменение значения', label:'Имя прежнее. Значение новое.', note:'Переприсваивание меняет связь имени с объектом. Скомканная карточка — устаревшая запись картотеки, а не уничтоженный объект Python. Другие имена могут сохранить связь со старым объектом.', controls:[number('before','Сначала salary =',100),number('after','Затем salary =',150),select('kind','Тип нового значения','int',[['int','int — число'],['str','str — строка']])] },
  { id:'v-names', title:'Имена переменных', label:'Без подписи дело не принимается', note:'Регистр важен: cat и Cat — разные имена. Python допускает многие Unicode-буквы и нормализует имена NFKC. Допустимость имени и хороший стиль — разные вопросы.', controls:[text('identifier','Имя переменной','cat_name',{maxLength:50})] },
  { id:'v-types', title:'Основные типы данных', label:'По документам совершенно разные', note:'int, float, str и bool — типы объектов. bool — подкласс int: type(True) — bool, а isinstance(True, int) — True. Динамическая типизация позволяет имени позже связаться с объектом другого типа.', controls:[number('age','age — целое число',5),number('price','price — дробное число','12.5',{decimal:true}),text('name','name — строка','Барсик'),checkbox('hungry','is_hungry — кот голоден',true),checkbox('dynamic','Затем переприсвоить age строку «пять»')] },
  { id:'v-type', title:'Проверка типа с type()', label:'Инспектор просит предъявить тип', note:'type(age) возвращает объект типа, например int. print() выводит его представление <class \'int\'>. Возвращаемый объект и напечатанный текст — не одно и то же.', controls:[select('kind','Объект для проверки','int',typeOptions)] },
  { id:'v-convert', title:'Преобразование типов', label:'Строка подаёт заявление на число', note:'int() создаёт целое из подходящей строки. «кот» и «5.0» не подходят: возникает ValueError. input() всегда возвращает строку; числовой вид введённого текста сам по себе тип не меняет.', controls:[text('text','Текст для преобразования','5'),select('source','Источник строки','literal',[['literal','Строковый литерал'],['input','Смоделированный ответ input()']])] },
  { id:'v-multiple', title:'Несколько переменных', label:'Обмен без потери документов', note:'При a, b = b, a сначала вычисляется вся правая часть со старыми связями, затем выполняется присваивание. a = b = 10 связывает оба имени с одним объектом; последующее a = 20 не меняет b.', controls:[number('a','Первое значение',10),number('b','Второе значение',20),select('variant','Служебная операция','swap',[['swap','Обмен: a, b = b, a'],['chain','Цепочное: a = b = …']])] },
  { id:'v-none', title:'None и отсутствие значения', label:'Отсутствие тоже подлежит учёту', note:'None — специальный объект типа NoneType. Это не строка «None», не False и не 0. Проверка is None проверяет именно этот объект, а не общую ложность значения.', controls:[select('sample','С чем связано result','none',[['none','None — объект'],['string','"None" — строка'],['zero','0 — целое'],['false','False — bool'],['empty','"" — пустая строка']])] },
  { id:'v-practice', title:'Практикум отдела учёта', label:'Кошачья бухгалтерия', note:'Решите три служебных дела: численность, переприсваивание зарплаты и тип записи. Урок засчитывается после трёх верных решений. Запуск с неверными данными покажет их фактический результат и объяснит несоответствие.', controls:[select('task','Дело бухгалтерии','staff',[['staff','01 — Учёт сотрудников'],['salary','02 — Новая зарплата'],['type','03 — Тип записи']]),number('employees','Новое значение employees',5),number('salary','Новое значение salary',100),select('typeAnswer','Тип объекта record','int',typeOptions)] },
];
export const variableLessonById = id => variableLessons.find(l => l.id === id) ?? variableLessons[0];
export function defaultInputs(id) { return Object.fromEntries(variableLessonById(id).controls.map(f => [f.key, f.value])); }
export function variableInputs(id, input = {}) {
  if (!input || typeof input !== 'object') input = {};
  return Object.fromEntries(variableLessonById(id).controls.map(f => {
    const value = input[f.key];
    if (f.kind === 'checkbox') return [f.key, typeof value === 'boolean' ? value : f.value];
    if (f.kind === 'select') return [f.key, f.options.some(([v]) => v === value) ? value : f.value];
    return [f.key, typeof value === 'string' ? value.slice(0, f.maxLength ?? 80) : f.value];
  }));
}
export function inputErrors(id, input = {}) {
  const v = variableInputs(id, input), errors = {};
  for (const field of variableLessonById(id).controls) {
    if (field.kind !== 'number') continue;
    if (id === 'v-practice' && ((v.task === 'staff' && field.key !== 'employees') || (v.task === 'salary' && field.key !== 'salary') || v.task === 'type')) continue;
    const pattern = field.decimal ? /^-?\d+(?:\.\d{1,2})?$/ : /^-?\d+$/;
    if (!pattern.test(v[field.key]) || Math.abs(Number(v[field.key])) > 1000000) errors[field.key] = field.decimal ? 'Число от −1 000 000 до 1 000 000, до двух знаков после точки.' : 'Целое число от −1 000 000 до 1 000 000.';
  }
  return errors;
}
const int = n => py('int', BigInt(n).toString());
const str = s => py('str', s);
const bool = b => py('bool', b);
const sampleTypes = { int:int(5), float:py('float',12.5), str:str('5'), bool:bool(true), NoneType:py('NoneType',null) };
export function variableCode(id, input = {}) {
  const v = variableInputs(id, input);
  if (Object.keys(inputErrors(id,v)).length) return '# Введите корректные входные данные перед запуском.';
  if (id === 'v-concept') return `name = ${pyString(v.name)}\nprint(name)`;
  if (id === 'v-assignment') return `cats = ${int(v.cats).value}\nsame = cats == ${int(v.expected).value}\nprint(same)`;
  if (id === 'v-reassign') return `salary = ${int(v.before).value}\nsalary = ${v.kind === 'str' ? pyString(v.after) : int(v.after).value}\nprint(salary)`;
  if (id === 'v-names') return `${v.identifier} = 5`;
  if (id === 'v-types') return `age = ${int(v.age).value}\nprice = ${literal(py('float',Number(v.price)))}\nname = ${pyString(v.name)}\nis_hungry = ${literal(bool(v.hungry))}${v.dynamic ? '\nage = "пять"' : ''}\nprint(type(is_hungry))\nprint(isinstance(is_hungry, int))`;
  if (id === 'v-type') return `age = ${literal(sampleTypes[v.kind])}\nprint(type(age))`;
  if (id === 'v-convert') return `age = ${v.source === 'input' ? 'input()' : pyString(v.text)}\nage_number = int(age)\nprint(age_number)`;
  if (id === 'v-multiple') return v.variant === 'chain' ? `a = b = ${int(v.a).value}\na = ${int(v.b).value}\nprint(a, b)` : `a = ${int(v.a).value}\nb = ${int(v.b).value}\na, b = b, a\nprint(a, b)`;
  if (id === 'v-none') return `result = ${{none:'None',string:'"None"',zero:'0',false:'False',empty:'""'}[v.sample]}\nprint(result is None)\nprint(type(result))`;
  if (id === 'v-practice') return v.task === 'staff' ? `employees = 5\nemployees = ${int(v.employees).value}\nprint(employees)` : v.task === 'salary' ? `salary = 100\nsalary = ${int(v.salary).value}\nprint(salary)` : 'record = "5"\nrecord_type = type(record)\nprint(record_type)';
  return variableCode('v-concept', input);
}
export const practiceTasks = [
  {id:'v-pr-staff',key:'staff',prompt:'В отдел поступило пять котов. Двое уволились. Переприсвойте employees актуальную численность.'},
  {id:'v-pr-salary',key:'salary',prompt:'Ставка salary была 100. Приказ требует увеличить её до 150. Внесите новое целое значение.'},
  {id:'v-pr-type',key:'type',prompt:'В ведомости record = "5". Укажите тип самого record, затем запустите проверку. Кавычки — часть записи литерала.'},
];
export function simulateVariables(id, input = {}) {
  id = variableLessonById(id).id;
  const v = variableInputs(id,input), errors = inputErrors(id,v);
  if (Object.keys(errors).length) throw new RangeError(Object.values(errors)[0]);
  const trace = [], output = [], bindings = Object.create(null);
  let counter = 0;
  const object = value => ({ ...value, ref:`объект ${String(++counter).padStart(2,'0')}` });
  const snapshot = () => Object.fromEntries(Object.entries(bindings).map(([k,val]) => [k,{...val}]));
  const add = (line, actor, message, extra = {}) => trace.push({line,actor,state:'success',message,bindings:snapshot(),...extra});
  const bind = (line, name, value, message, extra = {}) => {
    const previous = bindings[name] ? {...bindings[name]} : null;
    bindings[name] = object(value);
    add(line, previous ? 'value' : 'name',message,{ previous: previous ? {name,...previous} : null, focus:name, animation:previous ? 'replace' : 'register', reactions:{name:`Имя ${name} ${previous ? 'сохранено' : 'зарегистрировано'}.`,value:previous ? 'Имя прежнее. Значение новое. Никакой мистики, только кадровые перестановки.' : `Значение ${literal(value)} принято на учёт.`,type:`Тип объекта — ${value.type}. Документы проверены.`},...extra });
  };
  const emit = (line, objects, message) => {
    const result = objects.map(printValue).join(' '); output.push(result);
    add(line,'type',message ?? 'print() показывает результат. Кавычки строкового литерала в вывод не входят.',{output:result,reactions:{type:'Вывод сверён с документами.'}});
  };
  let error = null;
  const fail = (line, kind, message) => { error = {kind,message}; add(line,'type',message,{state:'rejected',error,reactions:{name:'В документах несоответствие.',value:'Новая запись не создана.',type:`${kind}. ОТКАЗ.`}}); };
  if (id === 'v-concept') {
    bind(1,'name',str(v.name),'Имя name связывается со строковым объектом. Имя и строка — разные сущности.');
    emit(2,[bindings.name]);
  } else if (id === 'v-assignment') {
    bind(1,'cats',int(v.cats),'Знак = связывает имя cats с результатом справа. Это присваивание, не сравнение.');
    bind(2,'same',bool(BigInt(v.cats) === BigInt(v.expected)),`== сравнивает значения. Результат — ${BigInt(v.cats) === BigInt(v.expected) ? 'True' : 'False'} типа bool; = связывает имя same с ним.`);
    emit(3,[bindings.same]);
  } else if (id === 'v-reassign') {
    bind(1,'salary',int(v.before),'Зарегистрирована первая связь salary с целым числом.');
    bind(2,'salary',v.kind === 'str' ? str(v.after) : int(v.after),'Предыдущее значение больше не закреплено за этим именем. Меняется связь salary, а не содержимое числового объекта. Скомканная запись не означает уничтожение старого объекта.');
    emit(3,[bindings.salary]);
  } else if (id === 'v-names') {
    const check = validateIdentifier(v.identifier);
    if (!check.valid) fail(1,'SyntaxError',check.message);
    else bind(1,check.canonical,int(5),[check.message,...check.warnings].join(' '));
  } else if (id === 'v-types') {
    bind(1,'age',int(v.age),'Целое число имеет тип int.');
    bind(2,'price',py('float',Number(v.price)),'Число с дробной частью записано как float. Даже 5.0 имеет тип float.');
    bind(3,'name',str(v.name),'Кавычки обозначают строковый литерал. Его объект имеет тип str.');
    bind(4,'is_hungry',bool(v.hungry),'True и False — значения типа bool.');
    if (v.dynamic) bind(5,'age',str('пять'),'Теперь age связан со строкой, а не с числом. Тип принадлежит объекту; имя не имеет фиксированного типа.');
    emit(v.dynamic ? 6 : 5,[py('type','bool')],'type(is_hungry) возвращает объект bool; print() отображает его как <class \'bool\'>.');
    emit(v.dynamic ? 7 : 6,[bool(true)],'bool — подкласс int. Поэтому isinstance(is_hungry, int) истинно, хотя точный тип объекта — bool.');
  } else if (id === 'v-type') {
    bind(1,'age',sampleTypes[v.kind],`Имя age связано с объектом ${v.kind}. Имя само по себе не определяет тип.`);
    emit(2,[py('type',v.kind)],`type(age) возвращает объект типа ${v.kind}. print() отображает представление этого объекта.`);
  } else if (id === 'v-convert') {
    bind(1,'age',str(v.text),v.source === 'input' ? 'Симулируем ответ input(): он возвращает строку, даже когда введены цифры.' : 'Кавычки задают строку. Значение age пока имеет тип str.');
    const parsed = parsePythonInt(v.text);
    if (!parsed.ok) fail(2,'ValueError',`int(${pyString(v.text)}) не может разобрать эту строку как десятичное целое. age_number не создано; выполнение остановлено.`);
    else { bind(2,'age_number',py('int',parsed.value),'int(age) возвращает целое. Исходный age остаётся строкой; создаётся новая связь age_number.'); emit(3,[bindings.age_number]); }
  } else if (id === 'v-multiple') {
    if (v.variant === 'chain') {
      const shared = object(int(v.a)); bindings.a = shared; bindings.b = shared;
      add(1,'value','Правая часть вычислена один раз: a и b связаны с одним объектом.',{focus:'a',reactions:{name:'Два имени зарегистрированы.',value:'Один объект. Две связи.',type:'Оба имени указывают на int.'}});
      bind(2,'a',int(v.b),'Переприсвоено только a. Связь b с прежним объектом сохраняется.');
      emit(3,[bindings.a,bindings.b]);
    } else {
      bind(1,'a',int(v.a),'Зарегистрировано a.'); bind(2,'b',int(v.b),'Зарегистрировано b.');
      const a = bindings.a, b = bindings.b; bindings.a = b; bindings.b = a;
      add(3,'value','Сначала прочитаны старые b и a справа. Затем оба имени получили новые связи. Промежуточного состояния с потерянным значением нет.',{focus:'a',animation:'swap',reactions:{name:'Имена прежние.',value:'Обмен связями завершён. Ни одного потерянного документа.',type:'Типы объектов не изменились.'}});
      emit(4,[bindings.a,bindings.b]);
    }
  } else if (id === 'v-none') {
    const value = {none:py('NoneType',null),string:str('None'),zero:int(0),false:bool(false),empty:str('')}[v.sample];
    bind(1,'result',value,'Имя result получает выбранный объект. Объект None существует и имеет тип NoneType.');
    emit(2,[bool(value.type === 'NoneType')],'is None проверяет, является ли объект именно None. Строка "None", 0, False и пустая строка эту проверку не проходят.');
    emit(3,[py('type',value.type)],'type(result) возвращает объект точного типа выбранного значения.');
  } else if (id === 'v-practice') {
    let correct;
    if (v.task === 'type') {
      bind(1,'record',str('5'),'Кавычки в коде задают строковый объект.');
      bind(2,'record_type',py('type','str'),'type(record) возвращает объект str. Поэтому точный тип самого record_type — type.');
      emit(3,[bindings.record_type]); correct = v.typeAnswer === 'str';
    } else {
      const name = v.task === 'staff' ? 'employees' : 'salary', first = v.task === 'staff' ? 5 : 100;
      bind(1,name,int(first),'Исходная запись бухгалтерии.');
      bind(2,name,int(v.task === 'staff' ? v.employees : v.salary),'Выполнено предложенное вами переприсваивание.');
      emit(3,[bindings[name]]);
      correct = BigInt(v.task === 'staff' ? v.employees : v.salary) === BigInt(v.task === 'staff' ? 3 : 150);
    }
    const last = trace.at(-1), task = practiceTasks.find(t => t.key === v.task);
    last.practice = {id:task.id,correct};
    last.state = correct ? 'success' : 'unhappy';
    last.message += correct ? ' Задание выполнено. УЧТЕНО.' : ` Задание не выполнено. ${v.task === 'staff' ? '5 − 2 = 3: нужен employees = 3.' : v.task === 'salary' ? 'Приказ требует salary = 150.' : 'Объект record имеет тип str; цифра внутри строки не делает его числом.'}`;
    last.reactions = {name:correct ? 'Основание для записи имеется.' : 'Числа не сходятся с заданием.',value:correct ? 'Ведомость принята.' : 'Верните ведомость на доработку.',type:correct ? 'УЧТЕНО.' : 'Ответ не соответствует документам.'};
  }
  return {code:variableCode(id,v),trace,output,error,bindings:snapshot(),stdin:v.source === 'input' ? v.text : null};
}

export const variableExercises = [
 {id:'v-p1',mode:'predict',title:'Кадровые перестановки',lesson:'v-reassign',inputs:{before:'100',after:'150',kind:'int'},question:'Какое значение напечатает salary после второй строки?',options:['100','150','100 150'],answer:1,explanation:'Вторая строка меняет связь salary. print(salary) обращается к новой связи и выводит 150.'},
 {id:'v-p2',mode:'predict',title:'По документам — строка',lesson:'v-type',inputs:{kind:'str'},question:'Что напечатает type() для age = "5"?',options:["<class 'int'>","<class 'str'>",'5'],answer:1,explanation:'Кавычки задают str. type(age) возвращает объект str, а print() отображает его как <class \'str\'>.'},
 {id:'v-p3',mode:'predict',title:'Обмен без потерь',lesson:'v-multiple',inputs:{a:'10',b:'20',variant:'swap'},question:'Что выведет программа после обмена?',options:['10 20','20 20','20 10'],answer:2,explanation:'Правая часть b, a вычисляется со старыми значениями 20 и 10. После присваивания a = 20, b = 10.'},
 {id:'v-p4',mode:'predict',title:'Отсутствие не строка',lesson:'v-none',inputs:{sample:'string'},question:'result = "None". Какой будет вывод двух print()?',options:["True\n<class 'NoneType'>","False\n<class 'str'>","False\n<class 'NoneType'>"],answer:1,explanation:'"None" — строка str, а не специальный объект None. is None даёт False; точный тип — str.'},
 {id:'v-p5',mode:'predict',title:'Равенство без назначения',lesson:'v-assignment',inputs:{cats:'5',expected:'5'},question:'Что выведет сравнение cats == 5?',options:['5','False','True'],answer:2,explanation:'== сравнивает значения. 5 равно 5, поэтому результат True. = в начале строки same = ... присваивает этот результат имени same.'},
 {id:'v-e1',mode:'error',title:'Имя начинает не с того',question:'Почему присваивание не запускается?',code:'2cats = 5',fixed:'cats_2 = 5',options:['Имя начинается с цифры','Числа нельзя присваивать','В имени нужна заглавная буква'],answer:0,explanation:'Имя не может начинаться с цифры. cats_2 — допустимый вариант; регистр не исправляет начальную цифру.'},
 {id:'v-e2',mode:'error',title:'Сравнил, но не назначил',question:'Как создать имя salary и связать его с числом?',code:'salary == 150\nprint(salary)',fixed:'salary = 150\nprint(salary)',options:['Заменить print на input','Использовать salary = 150','Поставить кавычки вокруг salary'],answer:1,explanation:'== сравнивает уже существующие значения. В свежем окружении salary ещё не определено, поэтому сравнение вызывает NameError. Для создания связи нужен =.'},
 {id:'v-e3',mode:'error',title:'Кот отказывается стать числом',question:'Почему int(age) не сработает?',code:'age = "кот"\nage_number = int(age)',fixed:'age = "5"\nage_number = int(age)',options:['int() не работает со строками','Нужна переменная с именем int','Строка не является записью целого'],answer:2,explanation:'int() умеет преобразовывать подходящие строки, но "кот" — не запись целого числа. Возникает ValueError. Строка "5" преобразуется успешно.'},
];
