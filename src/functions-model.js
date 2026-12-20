// Explicit, bounded Python teaching programs. No source parser or eval is used at runtime.
import {py,literal} from './variables-model.js';
import {listStringRepr} from './lists-model.js';
const I=x=>py('int',BigInt(x).toString()),S=x=>py('str',x),F=x=>py('float',x),N=py('NoneType',null),B=x=>py('bool',x);
const val=x=>({kind:'value',value:typeof x==='number'?I(x):typeof x==='string'?S(x):x});
const name=x=>({kind:'name',name:x}), binary=(a,op,b)=>({kind:'binary',a,op,b}), arr=xs=>({kind:'list',items:xs.map(x=>typeof x==='object'&&x.kind?x:val(x))});
const call=(fn,args=[],keywords=[])=>({kind:'call',target:typeof fn==='string'?name(fn):fn,args:args.map(x=>x?.kind?x:val(x)),keywords:keywords.map(([k,x])=>[k,x?.kind?x:val(x)])});
const method=(target,method,args=[])=>({kind:'method',target:name(target),method,args:args.map(x=>x?.kind?x:val(x))});
const assign=(target,expr)=>({kind:'assign',target,expr}), expr=e=>({kind:'expr',expr:e}), print=(...xs)=>expr(call('print',xs.map(x=>typeof x==='string'?name(x):x))), ret=(value=null)=>({kind:'return',value}), pass=()=>({kind:'pass'});
const def=(fn,params,body)=>({kind:'def',name:fn,params:params.map(p=>typeof p==='string'?{name:p}:p),body});
const cond=(test,body,otherwise=[])=>({kind:'if',test,body,otherwise});
const loop=(target,source,body)=>({kind:'for',target,source:name(source),body});
const param=(name,defaultValue)=>({name,default:defaultValue});
const field=(key,label,value,kind='number',options)=>({key,label,value:String(value),kind,options});
const select=(key,label,value,options)=>field(key,label,value,'select',options);
const variant=options=>select('variant','Служебный опыт',options[0][0],options);
const nums=()=>[field('a','Первое число · a',5),field('b','Второе число · b',3)];
const badge={kind:'checkbox',key:'invoke',label:'После определения вызвать greet()',value:false};
export const functionLessons=[
 {id:'fn-purpose',title:'Зачем нужны функции',label:'Один чертёж. Несколько заказов.',note:'Функция объединяет повторяемые действия под именем. Определение создаёт инструкцию; вызов запускает её. Для работы без аргументов достаточно пустых круглых скобок.',controls:[variant([['function','Один чертёж — повторные вызовы'],['repeated','Те же действия без функции']]),field('calls','Число заказов · 1–3',2)]},
 {id:'fn-def',title:'Определение функции: def',label:'Чертёж утверждён. Станок ещё не запущен.',note:'def создаёт объект функции и связывает его с именем. Тело не выполняется при определении. После имени нужны скобки, двоеточие и блок с отступом; здесь принят отступ в четыре пробела.',controls:[badge]},
 {id:'fn-call',title:'Вызов функции',label:'Вызвать кто будет?',note:'produce — ссылка на объект функции. produce() — вызов. Каждый вызов имеет своё выполнение и локальные имена. Попытка вызвать число вызывает TypeError. Во вложенном опыте после double управление возвращается в calculate.',controls:[variant([['calls','Три отдельных вызова'],['name','Имя без круглых скобок'],['notCallable','Попытка вызвать число'],['nested','Два уровня вызовов']])]},
 {id:'fn-params',title:'Параметры и аргументы',label:'Бланк задан. Данные приложены.',note:'Параметры записаны в определении; аргументы передаются при вызове. Параметр связывается с переданным объектом. Для обязательного параметра нужен аргумент, а лишний аргумент без подходящего параметра вызывает TypeError.',controls:[variant([['greet','Один параметр name'],['calculate','Два параметра a и b'],['missing','Не хватает аргумента'],['extra','Лишний аргумент']]),field('name','Имя посетителя','Анна','text'),...nums()]},
 {id:'fn-arguments',title:'Позиционные и именованные аргументы',label:'Каждому аргументу свой лоток.',note:'Позиционные аргументы распределяются по порядку параметров. Именованные направляются по имени: порядок age=… и name=… здесь не меняет сопоставление. Нельзя передать значение одному параметру дважды или указать неизвестное имя.',controls:[variant([['positional','По позиции: name, age'],['keywords','По именам: age=…, name=…'],['reversed','Перепутать позиционные'],['duplicate','Один параметр указан дважды'],['unknown','Неизвестное имя параметра']]),field('name','Имя посетителя','Анна','text'),field('age','Возраст · age',25)]},
 {id:'fn-defaults',title:'Значения параметров по умолчанию',label:'Нет аргумента? Сверимся с регламентом.',note:'Значение по умолчанию вычисляется при выполнении def, один раз на это определение. Уже созданный изменяемый объект может разделяться вызовами. Вместо общего [] обычно задают None и создают новый список внутри при необходимости.',controls:[variant([['greet','Значение по умолчанию и явный аргумент'],['evaluated','Когда вычисляется значение по умолчанию'],['mutable','Общий список по умолчанию'],['safe','None и новый список для каждого вызова']]),field('name','Явно переданное имя','Анна','text')]},
 {id:'fn-return',title:'Оператор return',label:'Результат получен. Передаю заказчику.',note:'return передаёт одно значение и немедленно заканчивает текущий вызов. Без выражения и при достижении конца тела возвращается None. Несколько выражений через запятую образуют один кортеж; распаковка связывает его элементы с именами.',controls:[variant([['value','return a + b'],['bare','return без выражения'],['implicit','Конец тела без return'],['early','Ранний выход и недостижимый код'],['branches','Разные ветви с return'],['tuple','Один кортеж и его распаковка']]),...nums(),field('age','Значение для проверки · age',17)]},
 {id:'fn-print-return',title:'print() против return',label:'Напечатать или вернуть? Не путайте отчёт с результатом.',subtitle:'Громко объявить ответ и передать его программе — разные вещи.',note:'stdout — текст на экране, return — значение вызывающей стороне. Сам print() возвращает None. Функция может печатать и возвращать одновременно. После return тело текущего вызова не продолжается.',controls:[variant([['print','1. print суммы и неявный None'],['return','2. return суммы'],['compute','3. Возврат в вычисление'],['broken','3а. Печать вместо возврата: TypeError'],['both','4. Сообщение и возвращаемое значение'],['nothing','5. pass и неявный None'],['printResult','Дополнительно: return print(…)']]),...nums(),field('number','Число для double · number',5)]},
 {id:'fn-scope',title:'Локальные и глобальные переменные',label:'Внутри лаборатории свои переменные.',note:'Локальные имена принадлежат конкретному вызову. После его завершения они не становятся глобальными. Функция может читать глобальные имена; локальное присваивание одноимённой переменной не меняет глобальную автоматически. global и nonlocal в этом вводном опыте не используются.',controls:[variant([['local','Локальное имя и возвращённое значение'],['nameError','Обращение к локальному имени снаружи'],['global','Чтение глобального tax'],['shadow','Одно имя в двух областях'],['unbound','Чтение локального имени до присваивания']]),field('price','Цена · price',100)]},
 {id:'fn-integration',title:'Функции, условия, циклы и списки',label:'Всё бюро работает по одной инструкции.',note:'Изменение переданного списка, возвращение значения, печать и локальное переприсваивание — четыре разных действия. Локальный параметр может ссылаться на тот же список, что и глобальное имя. Новое присваивание параметру меняет локальную связь.',controls:[variant([['condition','Функция с условием'],['loop','Сумма списка через for'],['mutate','Изменить переданный список; вернуть None'],['copy','Создать и вернуть новый список'],['rebind','Переприсвоить локальный параметр']]),field('age','Возраст для check_age',17),field('numbers','Числа через запятую · до 6','10, 20, 30','text'),field('item','Новая вещь','Зонт','text')]},
 {id:'fn-practice',title:'Практикум конструкторского бюро',label:'Восемнадцать заказов до сдачи курса.',note:'Ответьте, проверьте предусмотренную программу и прочитайте объяснение. В последнем деле соберите определение, тело и вызывающую строку. Практикум засчитывается после всех восемнадцати верных решений.',controls:[select('task','Заказ бюро','define',[]),select('answer','Ваше решение','',[]),select('head','Часть 1 · определение','',[['','Выберите определение'],['def','def add(a, b):'],['bad','add(a, b):']]),select('body','Часть 2 · тело','',[['','Выберите тело'],['return','return a + b'],['print','print(a + b)'],['pass','pass']]),select('invoke','Часть 3 · использование','',[['','Выберите вызов'],['assign','result = add(5, 3); print(result)'],['name','add — только имя']])]},
];
export const functionLessonById=id=>functionLessons.find(l=>l.id===id)??functionLessons[0];
export const functionDefaults=id=>Object.fromEntries(functionLessonById(id).controls.map(f=>[f.key,f.value]));
export const functionTasks=[
 ['define','Определить функцию','Выполнили def greet(), но не вызывали greet(). Что в stdout?',['Ничего','Приветствие','None'],0,'fn-def',{},'def создаёт функцию, не выполняя тело.'],
 ['invoke','Вызвать функцию','Что запускает тело produce?',['produce','produce()','def produce():'],1,'fn-call',{variant:'calls'},'Для вызова нужны круглые скобки.'],
 ['one','Один аргумент','Как greet(name) получает Анну?',['greet','greet()','greet("Анна")'],2,'fn-params',{},'Аргумент строка связывается с параметром name.'],
 ['two','Два аргумента','Чему равно calculate(10, 5), если тело возвращает a + b?',['15','None','105'],0,'fn-params',{variant:'calculate',a:'10',b:'5'},'Возвращается целое 15.'],
 ['order','Правильный порядок','describe(name, age): какой позиционный вызов соответствует Анне, 25?',['describe(25, "Анна")','describe("Анна", 25)','describe(age)'],1,'fn-arguments',{},'Позиции сопоставляются слева направо.'],
 ['keywords','Именованные аргументы','Можно ли describe(age=25, name="Анна")?',['Нет, name обязан быть первым','Нет, значения копируются','Да, имена определяют сопоставление'],2,'fn-arguments',{variant:'keywords'},'Порядок этих именованных аргументов допустим.'],
 ['default','Значение по умолчанию','greet(name="Посетитель"): чему равен name в greet()?',['Посетитель','None','NameError'],0,'fn-defaults',{},'Аргумент не обязателен, потому что задано значение по умолчанию.'],
 ['return','Сдать сумму','Что нужно в теле add для дальнейших вычислений?',['print(a + b)','return a + b','pass'],1,'fn-return',{},'return передаёт сумму вызывающей стороне.'],
 ['missing-return','Нет return','Функция напечатала 8 и закончилась. Что получил result?',['8','Строку 8','None'],2,'fn-print-return',{},'Значение вызова — None, вывод остаётся в stdout.'],
 ['repair','Печать вместо результата','Как исправить double для double(5) + 3?',['Заменить print(number * 2) на return number * 2','Добавить ещё print','Убрать скобки вызова'],0,'fn-print-return',{variant:'compute'},'Возвращённое число можно сложить с 3.'],
 ['compute','Результат выражения','double возвращает number * 2. Чему равно double(5) + 3?',['10','13','None'],1,'fn-print-return',{variant:'compute'},'Сначала вызов возвращает 10, затем вычисляется 10 + 3.'],
 ['none','Неявный None','do_nothing(): pass. Что вернёт вызов?',['Пустую строку','0','None'],2,'fn-print-return',{variant:'nothing'},'Достижение конца тела возвращает None.'],
 ['scope','Чужое локальное имя','result создан только внутри calculate. Что делает print(result) снаружи?',['Вызывает NameError','Печатает 10','Печатает None'],0,'fn-scope',{variant:'nameError'},'Глобальное имя result не создано.'],
 ['condition','Условие в функции','Каков результат check_age(17)?',['Доступ разрешён','Доступ запрещён','None'],1,'fn-integration',{},'После ложной проверки age >= 18 выполняется второй return.'],
 ['loop','Сумма через цикл','Что вернёт total([10, 20, 30])?',['Последнее число 30','None','60'],2,'fn-integration',{variant:'loop'},'Локальный result накапливает сумму.'],
 ['list','Изменяемый объект','add_item вызывает items.append(item) и заканчивается. Что происходит?',['Общий список изменён, возврат None','Список прежний, возврат — новая вещь','Создана глубокая копия'],0,'fn-integration',{variant:'mutate'},'Параметр и вызывающая сторона ссылаются на один список.'],
 ['after','После return','Выполнится ли print после безусловного return в том же вызове?',['Всегда','Нет','Только при None'],1,'fn-return',{variant:'early',age:'20'},'return завершает текущий вызов; следующие инструкции не выполняются.'],
 ['assemble','Собрать инструкцию','Соберите add(a, b), которая возвращает сумму и передаёт её в result для печати.',['Собрать три части'],0,'fn-return',{},'Нужны def add(a, b):, return a + b и вызов с сохранением результата.'],
].map(([key,title,question,options,answer,lesson,inputs,explanation],i)=>({key,title:`${String(i+1).padStart(2,'0')} · ${title}`,question,options,answer,lesson,inputs,explanation,id:`fn-task-${key}`}));
export const functionTask=key=>functionTasks.find(t=>t.key===key)??functionTasks[0];
export function functionInputs(id,input={}) {
 if(!input||typeof input!=='object')input={};
 return Object.fromEntries(functionLessonById(id).controls.map(f=>{const x=input[f.key];if(f.kind==='checkbox')return[f.key,typeof x==='boolean'?x:f.value];const options=f.key==='task'?functionTasks.map(t=>[t.key,t.title]):f.key==='answer'?[['',''],...functionTask(input.task).options.map((s,i)=>[String(i),s])]:f.options;return[f.key,f.kind==='select'?(options.some(([k])=>x===k)?x:f.value):typeof x==='string'?Array.from(x).slice(0,40).join(''):f.value];}));
}
export function functionVisibleFields(id,v) {
 return functionLessonById(id).controls.filter(f=>{
  if(id==='fn-practice')return ['head','body','invoke'].includes(f.key)?v.task==='assemble':f.key==='answer'?v.task!=='assemble':true;
  if(f.key==='name')return id==='fn-params'?v.variant==='greet':id==='fn-defaults'?v.variant==='greet':true;
  if(['a','b'].includes(f.key))return id==='fn-params'?v.variant!=='greet':id==='fn-return'?['value','tuple'].includes(v.variant):['print','return','both','printResult'].includes(v.variant);
  if(f.key==='number')return ['compute','broken'].includes(v.variant);
  if(f.key==='age')return id==='fn-return'?['early','branches'].includes(v.variant):id==='fn-integration'?v.variant==='condition':true;
  if(f.key==='price')return v.variant==='global';
  if(f.key==='numbers')return v.variant==='loop';
  if(f.key==='item')return ['mutate','copy','rebind'].includes(v.variant);
  return true;
 });
}
export function functionInputErrors(id,input={}) {
 const v=functionInputs(id,input),errors={};
 for(const f of functionVisibleFields(id,v)){
  if(f.kind==='number'&&(!/^-?\d+$/.test(v[f.key])||Math.abs(Number(v[f.key]))>1000))errors[f.key]='Введите целое от −1000 до 1000.';
  if(f.key==='calls'&&(!/^[1-3]$/.test(v.calls)))errors.calls='От одного до трёх заказов.';
  if(f.key==='numbers'&&(v.numbers.trim()!==''&&(!v.numbers.split(',').every(x=>/^\s*-?\d+\s*$/.test(x)&&Math.abs(Number(x))<=1000)||v.numbers.split(',').length>6)))errors.numbers='До шести целых от −1000 до 1000 через запятую. Пусто — пустой список.';
  if(id==='fn-practice'&&['answer','head','body','invoke'].includes(f.key)&&v[f.key]==='')errors[f.key]='Выберите вариант.';
 }
 return errors;
}
function expression(e){
 if(e.kind==='value')return e.value.type==='str'?listStringRepr(e.value.value):literal(e.value);
 if(e.kind==='name')return e.name;
 if(e.kind==='list')return '['+e.items.map(expression).join(', ')+']';
 if(e.kind==='tuple')return '('+e.items.map(expression).join(', ')+(e.items.length===1?',':'')+')';
 if(e.kind==='binary')return `(${expression(e.a)} ${e.op} ${expression(e.b)})`;
 if(e.kind==='format')return 'f'+JSON.stringify(e.template.replace(/\{(\w+)\}/g,'{$1}'));
 if(e.kind==='method')return `${expression(e.target)}.${e.method}(${e.args.map(expression).join(', ')})`;
 return `${expression(e.target)}(${[...e.args.map(expression),...e.keywords.map(([k,x])=>`${k}=${expression(x)}`)].join(', ')})`;
}
export function renderFunctionProgram(body) {
 const lines=[];
 function render(stmts,depth=0){for(const s of stmts){s.line=lines.length+1;const pad='    '.repeat(depth);let t='';
  if(s.kind==='def')t=`def ${s.name}(${s.params.map(p=>p.name+(p.default?'='+expression(p.default):'')).join(', ')}):`;
  if(s.kind==='assign')t=`${Array.isArray(s.target)?s.target.join(', '):s.target} = ${expression(s.expr)}`;
  if(s.kind==='expr')t=expression(s.expr);
  if(s.kind==='return')t='return'+(s.value?' '+expression(s.value):'');
  if(s.kind==='pass')t='pass';if(s.kind==='if')t=`if ${expression(s.test)}:`;
  if(s.kind==='for')t=`for ${s.target} in ${expression(s.source)}:`;
  lines.push(pad+t);if(s.body)render(s.body,depth+1);if(s.otherwise?.length){s.elseLine=lines.length+1;lines.push(pad+'else:');render(s.otherwise,depth+1);}s.endLine=lines.length;
 }}render(body);return lines.join('\n');
}
export function functionProgram(id,input={}) {
 const v=functionInputs(id,input);if(Object.keys(functionInputErrors(id,v)).length)return null;
 if(id==='fn-practice'){
  const task=functionTask(v.task);let p=functionProgram(task.lesson,task.inputs);
  if(task.key==='assemble'){
   const body=[def('add',['a','b'],v.body==='return'?[ret(binary(name('a'),'+',name('b')))]:v.body==='print'?[print(binary(name('a'),'+',name('b')))]:[pass()]),...(v.invoke==='assign'?[assign('result',call('add',[5,3])),print('result')]:[expr(name('add'))])];
   p={id:'fn-return',body,code:renderFunctionProgram(body)};
   if(v.head==='bad'){p.code=p.code.replace('def add','add');p.syntaxError={kind:'SyntaxError',message:'invalid syntax',line:1};}
  }
  return {...p,scenarioId:p.id,id,inputs:v,practice:{...task,correct:task.key==='assemble'?v.head==='def'&&v.body==='return'&&v.invoke==='assign':Number(v.answer)===task.answer}};
 }
 const a=val(Number(v.a??5)),b=val(Number(v.b??3)),age=val(Number(v.age??17)),who=val(v.name??'Анна');let body=[];
 const addBody=()=>[ret(binary(name('a'),'+',name('b')))];
 const greetBody=[print({kind:'format',template:'Здравствуйте, {name}'})];
 const pairCall=()=>[assign('result',call('add',[a,b])),print('result')];
 if(id==='fn-purpose'){const part=[print(val('Проверка оборудования')),print(val('Оборудование исправно'))];body=v.variant==='repeated'?Array.from({length:Number(v.calls)},()=>structuredClone(part)).flat():[def('check_equipment',[],part),...Array.from({length:Number(v.calls)},()=>expr(call('check_equipment')))];}
 if(id==='fn-def')body=[def('greet',[],[print(val('Добро пожаловать в бюро'))]),...(v.invoke?[expr(call('greet'))]:[])];
 if(id==='fn-call'){
  if(v.variant==='nested')body=[def('double',['number'],[ret(binary(name('number'),'*',val(2)))]),def('calculate',['number'],[ret(binary(call('double',[name('number')]),'+',val(3)))]),assign('result',call('calculate',[5])),print('result')];
  else if(v.variant==='notCallable')body=[assign('produce',val(42)),expr(call('produce'))];
  else body=[def('produce',[],[print(val('Деталь изготовлена'))]),...(v.variant==='name'?[expr(name('produce'))]:Array.from({length:3},()=>expr(call('produce'))))];
 }
 if(id==='fn-params')body=v.variant==='greet'?[def('greet',['name'],greetBody),expr(call('greet',[who]))]:[def('calculate',['a','b'],addBody()),assign('result',call('calculate',v.variant==='missing'?[a]:v.variant==='extra'?[a,b,val(1)]:[a,b])),print('result')];
 if(id==='fn-arguments'){
  const params=['name','age'],args=v.variant==='keywords'?[]:v.variant==='reversed'?[age,who]:v.variant==='unknown'?[]:[who,age];
  body=[def('describe',params,[print({kind:'format',template:'{name}: {age}'})]),expr(call('describe',v.variant==='duplicate'?[who]:args,v.variant==='keywords'?[['age',age],['name',who]]:v.variant==='duplicate'?[['name',who],['age',age]]:v.variant==='unknown'?[['person',who],['age',age]]:[]))];
 }
 if(id==='fn-defaults'){
  if(v.variant==='greet')body=[def('greet',[param('name',val('Посетитель'))],greetBody),expr(call('greet')),expr(call('greet',[who]))];
  else if(v.variant==='evaluated')body=[assign('seed',val(10)),def('read',[param('value',name('seed'))],[ret(name('value'))]),assign('seed',val(20)),print(call('read'))];
  else body=[def('collect',['item',param('items',v.variant==='mutable'?arr([]):val(N))],[...(v.variant==='safe'?[cond(binary(name('items'),'is',val(N)),[assign('items',arr([]))])]:[]),expr(method('items','append',[name('item')])),ret(name('items'))]),assign('first',call('collect',['А'])),assign('second',call('collect',['Б'])),print('first'),print('second')];
 }
 if(id==='fn-return'){
  if(v.variant==='value')body=[def('add',['a','b'],addBody()),...pairCall()];
  if(['bare','implicit'].includes(v.variant))body=[def('finish',[],v.variant==='bare'?[ret()]:[pass()]),assign('result',call('finish')),print('result')];
  if(['early','branches'].includes(v.variant))body=[def('check_age',['age'],[cond(binary(name('age'),'>=',val(18)),[ret(val('Доступ разрешён'))]),ret(val('Доступ запрещён')),...(v.variant==='early'?[print(val('НЕДОСТИЖИМО'))]:[])]),assign('result',call('check_age',[age])),print('result')];
  if(v.variant==='tuple')body=[def('calculate',['a','b'],[ret({kind:'tuple',items:[binary(name('a'),'+',name('b')),binary(name('a'),'*',name('b'))]})]),assign(['total','product'],call('calculate',[a,b])),print('total','product')];
 }
 if(id==='fn-print-return'){
  if(['print','return','both','printResult'].includes(v.variant))body=[def('add',['a','b'],v.variant==='print'?[print(binary(name('a'),'+',name('b')))]:v.variant==='printResult'?[ret(call('print',[binary(name('a'),'+',name('b'))]))]:[...(v.variant==='both'?[print(val('Выполняю расчёт'))]:[]),...addBody()]),...pairCall()];
  if(['compute','broken'].includes(v.variant))body=[def('double',['number'],v.variant==='compute'?[ret(binary(name('number'),'*',val(2)))]:[print(binary(name('number'),'*',val(2)))]),assign('result',binary(call('double',[Number(v.number)]),'+',val(3))),...(v.variant==='compute'?[print('result')]:[])];
  if(v.variant==='nothing')body=[def('do_nothing',[],[pass()]),assign('result',call('do_nothing')),print('result')];
 }
 if(id==='fn-scope'){
  if(['local','nameError'].includes(v.variant))body=[def('calculate',[],[assign('result',val(10)),ret(name('result'))]),...(v.variant==='local'?[print(call('calculate'))]:[expr(call('calculate')),print('result')])];
  if(v.variant==='global')body=[assign('tax',val(F(0.2))),def('calculate',['price'],[ret(binary(name('price'),'*',binary(val(1),'+',name('tax'))))]),assign('result',call('calculate',[Number(v.price)])),print('result')];
  if(['shadow','unbound'].includes(v.variant))body=[assign('value',val(10)),def('calculate',[],[...(v.variant==='unbound'?[print('value')]:[]),assign('value',val(20)),ret(name('value'))]),print(call('calculate')),print('value')];
 }
 if(id==='fn-integration'){
  if(v.variant==='condition')body=[def('check_age',['age'],[cond(binary(name('age'),'>=',val(18)),[ret(val('Доступ разрешён'))]),ret(val('Доступ запрещён'))]),assign('result',call('check_age',[age])),print('result')];
  if(v.variant==='loop')body=[def('total',['numbers'],[assign('result',val(0)),loop('number','numbers',[assign('result',binary(name('result'),'+',name('number')))]),ret(name('result'))]),assign('numbers',arr(v.numbers.trim()?v.numbers.split(',').map(Number):[])),assign('result',call('total',[name('numbers')])),print('result')];
  if(['mutate','copy','rebind'].includes(v.variant))body=[def('add_item',['items','item'],[...(v.variant==='copy'?[assign('new_items',method('items','copy')),expr(method('new_items','append',[name('item')])),ret(name('new_items'))]:v.variant==='rebind'?[assign('items',arr([])),expr(method('items','append',[name('item')])),ret(name('items'))]:[expr(method('items','append',[name('item')]))])]),assign('items',arr(['Шляпа','Пальто'])),assign('result',call('add_item',[name('items'),v.item])),print('items'),print('result')];
 }
 return {id,inputs:v,body,code:renderFunctionProgram(body)};
}
export const functionCode=(id,input={})=>functionProgram(id,input)?.code??'# Выберите варианты и заполните поля.\n# Выполняются только предусмотренные учебные программы.';
export const FUNCTION_LIMITS=Object.freeze({depth:4,steps:350,iterations:30,output:60});
export function functionRepr(v,heap={}) {
 if(!v)return '—';if(v.type==='list')return '['+heap[v.ref].items.map(x=>functionRepr(x,heap)).join(', ')+']';
 if(v.type==='tuple')return '('+v.items.map(x=>functionRepr(x,heap)).join(', ')+(v.items.length===1?',':'')+')';
 if(v.type==='function')return `<function ${v.name} · ${v.ref}>`;
 return v.type==='str'?listStringRepr(v.value):literal(v);
}
export function decodedFunctionValue(v,heap) {return v.type==='list'?{type:'list',value:heap[v.ref].items.map(x=>decodedFunctionValue(x,heap))}:v.type==='tuple'?{type:'tuple',value:v.items.map(x=>decodedFunctionValue(x,heap))}:v.type==='function'?{type:'function',name:v.name}:{...v};}
const localNames=body=>new Set(body.flatMap(s=>[...(s.kind==='assign'?(Array.isArray(s.target)?s.target:[s.target]):[]),...(s.kind==='for'?[s.target]:[]),...(s.body?[...localNames(s.body)]:[]),...(s.otherwise?[...localNames(s.otherwise)]:[])]));
export function simulateFunctions(id,input={}) {
 const errors=functionInputErrors(id,input),p=functionProgram(id,input);
 if(!p)return {trace:[],errors,code:functionCode(id,input)};
 return simulateFunctionProgram(p);
}
export function simulateFunctionProgram(p) {
 const globals={},heap={},definitions={},frames=[],trace=[],output=[],calls=[];let serial=0,fnSerial=0,callSerial=0,iterations=0,lastReturn=null,lastArgs=null,currentLine=1;
 const fail=(kind,message)=>{throw {functionError:true,kind,message,line:currentLine};};
 const allocate=items=>{const ref='L'+(++serial);heap[ref]={items};return {type:'list',ref};};
 const show=v=>v.type==='str'?v.value:functionRepr(v,heap);
 const emit=(line,phase,actor,message,extra={})=>{
  currentLine=line;if(trace.length>=FUNCTION_LIMITS.steps&&phase!=='error')fail('SimulationLimit','Достигнут защитный предел шагов.');
  trace.push({line,phase,actor,message,globals:structuredClone(globals),heap:structuredClone(heap),definitions:structuredClone(definitions),frames:structuredClone(frames),calls:structuredClone(calls),lastReturn:structuredClone(lastReturn),lastArgs:structuredClone(lastArgs),checkpoint:false,...extra});
 };
 function read(n){const frame=frames.at(-1);if(frame&&Object.hasOwn(frame.locals,n))return frame.locals[n];if(frame&&frame.localNames.includes(n))fail('UnboundLocalError',`cannot access local variable '${n}' where it is not associated with a value`);if(Object.hasOwn(globals,n))return globals[n];if(['print','len'].includes(n))return {type:'builtin',name:n};fail('NameError',`name '${n}' is not defined`);}
 function evaluate(e,line){currentLine=line;
  if(e.kind==='value')return e.value;
  if(e.kind==='name')return read(e.name);
  if(e.kind==='list')return allocate(e.items.map(x=>evaluate(x,line)));
  if(e.kind==='tuple')return {type:'tuple',items:e.items.map(x=>evaluate(x,line))};
  if(e.kind==='format')return S(e.template.replace(/\{(\w+)\}/g,(_,n)=>show(read(n))));
  if(e.kind==='binary'){
   const a=evaluate(e.a,line),b=evaluate(e.b,line);currentLine=line;
   if(e.op==='is')return B(a.type===b.type&&(a.ref? a.ref===b.ref:a.value===b.value));
   if(e.op==='>=')return B(Number(a.value)>=Number(b.value));
   if(!['int','float'].includes(a.type)||!['int','float'].includes(b.type))fail('TypeError',`unsupported operand type(s) for ${e.op}: '${a.type}' and '${b.type}'`);
   if(a.type==='int'&&b.type==='int')return I(e.op==='+'?BigInt(a.value)+BigInt(b.value):BigInt(a.value)*BigInt(b.value));
   return F(e.op==='+'?Number(a.value)+Number(b.value):Number(a.value)*Number(b.value));
  }
  if(e.kind==='method'){
   const target=evaluate(e.target,line),args=e.args.map(x=>evaluate(x,line));
   if(target.type!=='list')fail('AttributeError',`'${target.type}' object has no attribute '${e.method}'`);
   if(e.method==='copy')return allocate([...heap[target.ref].items]);
   if(e.method!=='append')throw new Error('Unsupported method');heap[target.ref].items.push(args[0]);
   emit(line,'execute','def','Изменён переданный объект списка; результат append() — None.',{mutation:{ref:target.ref,method:'append'}});return N;
  }
  const target=evaluate(e.target,line),args=e.args.map(x=>evaluate(x,line)),keywords=e.keywords.map(([k,x])=>[k,evaluate(x,line)]);currentLine=line;
  if(target.type==='builtin'){
   if(target.name==='len')return I(heap[args[0].ref].items.length);
   const text=args.map(show).join(' ');if(output.length>=FUNCTION_LIMITS.output)fail('SimulationLimit','Достигнут предел вывода.');output.push(text);
   emit(line,'print','def','print() записал текст в stdout и сам вернул None. Это не return функции.',{output:text,printResult:N});return N;
  }
  if(target.type!=='function')fail('TypeError',`'${target.type}' object is not callable`);
  const d=definitions[target.ref],bound={},sources={},caller=frames.at(-1)?.name??'Глобальная программа',callId=++callSerial;
  lastArgs={function:target.name,args,keywords,bindings:{},sources:{},callId,failed:false};
  emit(line,'call','args','Вызов подготовлен. Проверяем соответствие аргументов параметрам.');
  const invalid=message=>{lastArgs.failed=true;fail('TypeError',message);};
  if(args.length>d.params.length)invalid(`${target.name}() takes ${d.params.length} positional argument${d.params.length===1?'':'s'} but ${args.length} ${args.length===1?'was':'were'} given`);
  args.forEach((x,i)=>{bound[d.params[i].name]=x;sources[d.params[i].name]=`позиция ${i+1}`;});
  for(const [k,x]of keywords){if(!d.params.some(p=>p.name===k))invalid(`${target.name}() got an unexpected keyword argument '${k}'`);if(Object.hasOwn(bound,k))invalid(`${target.name}() got multiple values for argument '${k}'`);bound[k]=x;sources[k]=`имя ${k}`;}
  const missing=[];for(const param of d.params){if(!Object.hasOwn(bound,param.name)){if(Object.hasOwn(param,'defaultValue')){bound[param.name]=param.defaultValue;sources[param.name]='по умолчанию · создано при def';}else missing.push(param.name);}}
  if(missing.length){const names=missing.map(x=>`'${x}'`);invalid(`${target.name}() missing ${missing.length} required positional argument${missing.length===1?'':'s'}: ${names.length===1?names[0]:names.length===2?names.join(' and '):names.slice(0,-1).join(', ')+', and '+names.at(-1)}`);}
  lastArgs={...lastArgs,bindings:structuredClone(bound),sources};
  if(frames.length>=FUNCTION_LIMITS.depth)fail('SimulationLimit',`Глубина вызовов ограничена ${FUNCTION_LIMITS.depth} уровнями.`);
  const frame={id:callId,name:target.name,ref:target.ref,callLine:line,caller,locals:bound,localNames:[...new Set([...d.params.map(p=>p.name),...localNames(d.body)])]};frames.push(frame);calls.push({id:callId,name:target.name,line,status:'active',caller});
  emit(d.line,'bind','args',d.params.length?'Аргументы приняты. Параметры связаны с объектами.':'Аргументы не требуются. Запускаем тело функции.');
  const completion=execute(d.body);const returned=completion?.value??N;currentLine=completion?.line??d.endLine;
  lastReturn={value:returned,function:target.name,callId,line:currentLine,callLine:line,caller,implicit:!completion,bare:completion?.bare??false};
  emit(currentLine,'return','return',completion?'Return выполнен. Дальнейшие инструкции этого вызова не исполняются.':'Конец тела без return. Вызывающая сторона получает None.');
  frames.pop();calls.find(c=>c.id===callId).status='returned';
  emit(line,'resume','return',`Управление вернулось: ${caller}, строка ${line}. Локальная область завершившегося вызова больше не активна.`);return returned;
 }
 function execute(body){for(const s of body){currentLine=s.line;
  if(s.kind==='def'){
   const params=s.params.map(p=>({...p,...(p.default?{defaultValue:evaluate(p.default,s.line)}:{})})),ref='F'+(++fnSerial);
   definitions[ref]={...s,params};globals[s.name]={type:'function',ref,name:s.name};
   emit(s.line,'define','def','Чертёж зарегистрирован. Создан объект функции; её тело ещё не выполняется.',{checkpoint:true});
  }else if(s.kind==='assign'){
   const value=evaluate(s.expr,s.line),scope=frames.at(-1)?.locals??globals;
   if(Array.isArray(s.target)){if(value.type!=='tuple'||value.items.length!==s.target.length)throw new Error('Unsupported unpacking');s.target.forEach((n,i)=>scope[n]=value.items[i]);}else scope[s.target]=value;
   emit(s.line,'execute','def','Имя связано с полученным объектом в текущей области видимости.',{checkpoint:true});
  }else if(s.kind==='expr'){evaluate(s.expr,s.line);emit(s.line,'execute','def',s.expr.kind==='name'?'Имя вычислено. Без скобок вызова не произошло.':'Выражение выполнено. Значение без присваивания не сохранено.',{checkpoint:true});}
  else if(s.kind==='pass'){emit(s.line,'execute','def','pass не выполняет действий.',{checkpoint:true});}
  else if(s.kind==='return'){const value=s.value?evaluate(s.value,s.line):N;emit(s.line,'execute','def','Выражение return вычислено. Подготовлена передача одного значения.',{checkpoint:true,returnPending:value});return {value,line:s.line,bare:!s.value};}
  else if(s.kind==='if'){const test=evaluate(s.test,s.line);emit(s.line,'execute','def',`Условие → ${test.value?'True':'False'}.`,{condition:test});const completion=execute(test.value?s.body:s.otherwise);if(completion)return completion;}
  else if(s.kind==='for'){
   const source=evaluate(s.source,s.line),items=heap[source.ref].items;
   for(const item of items){if(++iterations>FUNCTION_LIMITS.iterations)fail('SimulationLimit','Достигнут предел итераций.');(frames.at(-1)?.locals??globals)[s.target]=item;emit(s.line,'execute','def',`Следующий элемент цикла связан с ${s.target}.`,{iteration:iterations});const completion=execute(s.body);if(completion)return completion;}
  }else throw new Error('Unsupported statement');
 }}
 try{if(p.syntaxError){currentLine=p.syntaxError.line;fail(p.syntaxError.kind,p.syntaxError.message);}execute(p.body);emit(p.body.at(-1).endLine,'done','def','Программа завершена. Вывод и возвращённые значения учтены отдельно.',{termination:'normal'});}
 catch(e){if(!e.functionError)throw e;for(const c of calls)if(c.status==='active')c.status='error';emit(e.line,'error',lastArgs?.failed?'args':'def',`${e.kind}: ${e.message}. Выполнение остановлено.`,{error:{kind:e.kind,message:e.message},termination:e.kind==='SimulationLimit'?'limit':'error'});}
 if(p.practice&&trace.length)trace.at(-1).practice={id:p.practice.id,correct:p.practice.correct,explanation:p.practice.explanation};
 return {trace,code:p.code,program:p,output,globals:structuredClone(globals),heap:structuredClone(heap),definitions:structuredClone(definitions),frames:structuredClone(frames),calls:structuredClone(calls),lastReturn:structuredClone(lastReturn),error:trace.at(-1)?.error??null,termination:trace.at(-1)?.termination};
}
const predictionData=[
 ['fn-purpose','Два заказа по одному чертежу','Сколько строк напечатают два вызова check_equipment()?',['4','2','0'],0,{},'Каждый из двух вызовов печатает две строки.'],
 ['fn-def','Чертёж без запуска','Что появится в stdout?',['Приветствие','Ничего','None'],1,{},'Одно определение def тело не выполняет.'],
 ['fn-call','Имя — ещё не вызов','Что напечатает выражение produce без скобок?',['Деталь','None','Ничего'],2,{variant:'name'},'Имя даёт объект функции, но не вызывает его. Скрипт сам это значение не печатает.'],
 ['fn-params','Получить сумму','Чему равно возвращённое значение calculate(10, 5)?',['15','None','105'],0,{variant:'calculate',a:'10',b:'5'},'Аргументы связываются с a и b; return передаёт целое 15.'],
 ['fn-arguments','Лотки по именам','Что напечатает describe(age=25, name="Анна")?',['25: Анна','Анна: 25','TypeError'],1,{variant:'keywords'},'Имена связывают аргументы с нужными параметрами независимо от этого порядка.'],
 ['fn-defaults','Общая опись по умолчанию','Что напечатают first и second после двух вызовов?',["['А'] / ['Б']",'None / None',"['А', 'Б'] / ['А', 'Б']"],2,{variant:'mutable'},'Оба результата ссылаются на тот же список, созданный при выполнении def.'],
 ['fn-return','Посылка в двух частях','Что возвращает calculate и что печатает распаковка?',['Один кортеж (8, 15); затем 8 15','Два независимых возврата','Только 8'],0,{variant:'tuple'},'return передаёт один объект tuple. Распаковка связывает его элементы с двумя именами.'],
 ['fn-print-return','Напечатали. Что доставить?','Разделите stdout и возвращённое значение add(5, 3).',['stdout: 8; возврат 8','stdout: 8, затем None; возврат None','Только None'],1,{},'print суммы записывает 8; конец тела возвращает None, который выводит второй print.'],
 ['fn-scope','Глобальное имя доступно','Каков вывод calculate(100) при tax = 0.2?',['NameError','100','120.0'],2,{variant:'global'},'price локален, tax читается из глобальной области. Вычисление даёт float 120.0.'],
 ['fn-integration','Список изменён. Что вернулось?','Что напечатает программа после add_item?',["['Шляпа', 'Пальто', 'Зонт'] / None",'Прежний список / Зонт','None / None'],0,{variant:'mutate'},'append меняет общий список. Функция без return возвращает None.'],
 ['fn-practice','Оборудование вызвано трижды','Сколько строк «Деталь изготовлена» будет напечатано?',['1','3','0'],1,{},'Каждый вызов выполняет тело заново.'],
 // Together with the main prediction and error, eight exercises belong to print/return.
 ['fn-print-return','Возврат без громкоговорителя','Когда впервые появляется 8 в stdout?',['Сразу при def','При return','Только на print(result)'],2,{variant:'return'},'return не пишет в stdout; печать — отдельная строка.'],
 ['fn-print-return','Откуда None?','Что связывается с result после do_nothing()?',['None','Пустая строка','0'],0,{variant:'nothing'},'Конец тела без return возвращает None.'],
 ['fn-print-return','Число для следующего расчёта','Чему равно double(5) + 3?',['10','13','None'],1,{variant:'compute'},'Сначала вернулось 10; затем прибавлено 3.'],
 ['fn-print-return','Экран получил. Выражение — нет.','Что произойдёт с печатающим double?',['Вернётся 13','Ничего не выведется','stdout 10, затем TypeError'],2,{variant:'broken'},'После вывода 10 функция возвращает None. None + 3 недопустимо; result не создаётся.'],
 ['fn-print-return','Оба канала работают','Что появится в stdout и что вернёт add?',['Сообщение, затем 5; возврат 5','Только сообщение; возврат None','Только 5; возврат None'],0,{variant:'both',a:'2',b:'3'},'Функция печатает сообщение и возвращает сумму; внешняя печать показывает 5.'],
 ['fn-print-return','После return','Выполнится ли print после безусловного return в том же вызове?',['Всегда выполнится','Не выполнится','Выполнится при возврате None'],1,{variant:'early',age:'20'},'return завершает текущий вызов. Строка НЕДОСТИЖИМО не попадёт в stdout.','fn-return'],
];
const errorData=[
 ['fn-purpose','Инструкция не запущена','Почему проверки оборудования не появились?',"def check_equipment():\n    print('Проверка оборудования')\n", "def check_equipment():\n    print('Проверка оборудования')\ncheck_equipment()",['Определение не вызывает функцию','Нужно два return','Нельзя печатать из функции'],0,'Нужна отдельная строка вызова.'],
 ['fn-def','Потеряно двоеточие','Что нарушено в определении?',"def greet()\n    print('Привет')", "def greet():\n    print('Привет')\ngreet()",['Имя слишком короткое','После скобок def нужно двоеточие','Нужен параметр'],1,'Заголовок определения заканчивается двоеточием.'],
 ['fn-call','Вызвали число','Почему возник TypeError?',"produce = 42\nproduce()", "def produce():\n    print('Деталь изготовлена')\nproduce()",['Нельзя использовать число 42','Круглые скобки не нужны никогда','int не является вызываемым объектом'],2,'В этом примере имя produce связано с числом.'],
 ['fn-params','Неполная заявка','Почему тело calculate не запустилось?',"def calculate(a, b):\n    return a + b\nresult = calculate(10)","def calculate(a, b):\n    return a + b\nresult = calculate(10, 5)",['Не передан обязательный b','Аргумент 10 слишком велик','Нужно print вместо return'],0,'Сопоставление аргументов завершается TypeError до входа в тело.'],
 ['fn-arguments','Заявка продублирована','Почему этот вызов неверен?',"def describe(name, age):\n    print(name, age)\ndescribe('Анна', name='Анна', age=25)","def describe(name, age):\n    print(name, age)\ndescribe(age=25, name='Анна')",['Нельзя менять порядок именованных аргументов','name передан по позиции и по имени','Нужен третий параметр'],1,'Один параметр не может получать два аргумента.'],
 ['fn-defaults','Общий журнал','Почему список сохранил прежнюю запись?',"def collect(item, items=[]):\n    items.append(item)\n    return items\ncollect('А')\nprint(collect('Б'))", "def collect(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\ncollect('А')\nprint(collect('Б'))",['Списки неизменяемы','Параметры всегда глобальные','Один список по умолчанию создан при def'],2,'None позволяет создавать отдельный список внутри каждого вызова, когда аргумент не передан.'],
 ['fn-return','Недостижимая инструкция','Почему второе сообщение не появилось?',"def finish():\n    return 'Готово'\n    print('После return')\nprint(finish())", "def finish():\n    print('Перед return')\n    return 'Готово'\nprint(finish())",['return завершает текущий вызов','print внутри функций запрещён','Строки нельзя возвращать'],0,'После выполненного return следующие инструкции тела не выполняются.'],
 ['fn-print-return','Отчёт вместо результата','Почему вычисление double(5) + 3 остановилось?',"def double(number):\n    print(number * 2)\nresult = double(5) + 3", "def double(number):\n    return number * 2\nresult = double(5) + 3\nprint(result)",['Печать всегда возвращает число','double вернул None; None + 3 недопустимо','Число 3 нельзя прибавлять'],1,'Сначала stdout получает 10. Затем возникает TypeError: полезное число не возвращено.'],
 ['fn-scope','Запрос не в ту область','Почему имя result не найдено?',"def calculate():\n    result = 10\n    return result\ncalculate()\nprint(result)","def calculate():\n    result = 10\n    return result\nresult = calculate()\nprint(result)",['Локальные имена автоматически глобальны','Функция не умеет возвращать числа','result существует только в локальной области вызова'],2,'Сохраните возвращённое значение во внешнем имени.'],
 ['fn-integration','append не выдаёт список','Почему result равен None?',"def add_item(items, item):\n    return items.append(item)\nitems = ['Шляпа']\nresult = add_item(items, 'Зонт')\nprint(result)","def add_item(items, item):\n    result = items.copy()\n    result.append(item)\n    return result\nitems = ['Шляпа']\nresult = add_item(items, 'Зонт')\nprint(result)",['append меняет список и возвращает None','return игнорирует методы','Переданный список всегда копируется'],0,'Возврат результата append передаёт None. Новый список можно создать и вернуть отдельно.'],
 ['fn-practice','Не тот объект','Почему исходный список остался прежним?',"def replace(items):\n    items = []\n    items.append('Зонт')\nitems = ['Шляпа']\nreplace(items)\nprint(items)","def replace(items):\n    items.append('Зонт')\nitems = ['Шляпа']\nreplace(items)\nprint(items)",['Локальный параметр нельзя присваивать','items = [] изменило локальную связь','append не меняет списки'],1,'Переприсваивание параметра не заменяет внешнюю связь имени.'],
];
export const functionExercises=[
 ...predictionData.map(([lesson,title,question,options,answer,inputs,explanation,scenario],i)=>({id:`fn-p${i+1}`,mode:'predict',lesson,scenario:scenario??(lesson==='fn-practice'?'fn-call':lesson),title,question,options,answer,inputs,explanation})),
 ...errorData.map(([lesson,title,question,code,fixed,options,answer,explanation],i)=>({id:`fn-e${i+1}`,mode:'error',lesson,title,question,code,fixed,options,answer,explanation})),
];
