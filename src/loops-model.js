// Explicit finite syntax trees, never a source-code interpreter.
import {py,literal} from './variables-model.js';
const I=n=>py('int',n), S=s=>py('str',s), B=b=>py('bool',b);
const list=items=>py('list',items), tuple=items=>py('tuple',items), dict=pairs=>py('dict',pairs);
export function loopLiteral(v) {
  if(!v)return '—';
  if(v.type==='list')return `[${v.value.map(loopLiteral).join(', ')}]`;
  if(v.type==='tuple')return `(${v.value.map(loopLiteral).join(', ')}${v.value.length===1?',':''})`;
  if(v.type==='dict')return `{${v.value.map(([k,x])=>`${loopLiteral(k)}: ${loopLiteral(x)}`).join(', ')}}`;
  if(v.type==='range')return `range(${v.value.join(', ')})`;
  return String(literal(v));
}
const printValue=v=>v.type==='str'?v.value:loopLiteral(v);
const value=v=>({kind:'value',value:v}), ref=name=>({kind:'ref',name});
const range=(...args)=>({kind:'range',args}), collection=(name,method)=>({kind:method??'ref',name});
const cmp=(name,op,n)=>({kind:'compare',name,op,value:I(n)});
const assign=(name,v)=>({kind:'assign',name,value:v});
const inc=(name,amount=1)=>({kind:'inc',name,amount});
const out=(...args)=>({kind:'print',args:args.map(a=>typeof a==='string'?ref(a):value(a))});
const control=kind=>({kind});
const when=(condition,body)=>({kind:'if',condition,body});
const forLoop=(names,iter,body,otherwise=[])=>({kind:'for',names:Array.isArray(names)?names:[names],iter,body,otherwise});
const whileLoop=(condition,body,otherwise=[])=>({kind:'while',condition,body,otherwise});
const field=(key,label,value,kind='number',options)=>({key,label,value:String(value),kind,options});
const select=(key,label,value,options)=>field(key,label,value,'select',options);
const checkbox=(key,label,value=false)=>({key,label,value,kind:'checkbox'});
const limit=()=>field('limit','Лимит суммарных итераций',20);
const variant=(options,value=options[0][0])=>select('variant','Производственный сценарий',value,options);
export const loopLessons=[
 {id:'loop-intro',title:'Зачем нужны циклы',label:'Одинаковая работа. Один регламент.',note:'Итерация — одно выполнение тела цикла. В for переменная цикла на каждом проходе связывается с очередным элементом. Повторение трёх print() и for по range(3) дают одинаковый вывод. Сам for получает элементы из итерируемого объекта: их количество не обязано быть известно заранее.',controls:[field('count','Число деталей',3),variant([['loop','Один цикл'],['copy','Повторяющиеся print()']]),limit()]},
 {id:'loop-for',title:'Цикл for',label:'Список получен. Приступаю к обходу.',note:'for запрашивает очередной элемент и связывает с ним cat. После исчерпания обход завершается. Пустой список не запускает тело ни разу; если cat раньше не существовало, имя не создаётся. При непустом обходе последнее значение cat остаётся доступным после цикла.',controls:[field('items','Имена через запятую; пусто = пустой список','Барсик, Мурзик, Рыжик','text'),limit()]},
 {id:'loop-range',title:'Функция range()',label:'Конечная граница в обход не входит',note:'range(stop) начинает с 0; range(start, stop) использует шаг 1; третий аргумент задаёт шаг. При положительном шаге значения меньше stop, при отрицательном — больше stop. Направление может дать пустой диапазон. Нулевой шаг вызывает ValueError. range — объект диапазона, а не готовый список чисел.',controls:[select('form','Форма range','three',[['one','range(stop)'],['two','range(start, stop)'],['three','range(start, stop, step)']]),field('start','Начало start',1),field('stop','Граница stop',6),field('step','Шаг step',1),limit()]},
 {id:'loop-while',title:'Цикл while',label:'Лампочка горит. Продолжаю.',note:'while проверяет условие перед каждым входом в тело, в том числе перед первым. Тело может не выполниться ни разу. Обновление counter способно сделать условие ложным; нулевое или неподходящее изменение может не привести к завершению.',controls:[field('start','Начальный counter',0),field('stop','Продолжаем, пока counter <',5),field('delta','Изменение counter за проход',1),limit()]},
 {id:'loop-infinite',title:'Бесконечные циклы',label:'А конец смены предусмотрели?',note:'В первом сценарии counter не меняется: при counter = 0 условие counter < 5 остаётся True. Лимит останавливает только учебную симуляцию. Достижение лимита само по себе не доказывает бесконечность: длинный конечный цикл тоже может в него упереться. Ни лимит, ни ручная остановка не запускают else.',controls:[variant([['stuck','Забыли изменить counter'],['fixed','Добавили counter += 1'],['long','Конечная смена: 100 повторений']]),checkbox('withElse','Добавить else для проверки лимита'),limit()]},
 {id:'loop-control',title:'break и continue',label:'Красный — остановка. Жёлтый — пропуск.',note:'break завершает ближайший охватывающий цикл. continue пропускает оставшуюся часть текущего тела и передаёт управление следующему шагу for или проверке while. В while изменение счётчика после continue может оказаться недостижимым: переключите порядок обновления и проверьте это.',controls:[select('loop','Вид цикла','for',[['for','for'],['while','while']]),select('action','Указание диспетчера','break',[['break','break — завершить цикл'],['continue','continue — следующий проход'],['none','Без указания']]),field('end','Последняя деталь',5),field('trigger','Номер для указания',3),select('update','Обновление while','before',[['before','Перед проверкой диспетчера'],['after','После проверки: опасно с continue']]),limit()]},
 {id:'loop-else',title:'else у циклов',label:'Дополнительная смена. Зачем циклу ELSE?',note:'else у цикла выполняется при нормальном завершении без break: for исчерпал элементы или условие while стало ложным. Ноль итераций тоже допускает else. continue сам по себе не отменяет else. Исключение, лимит симуляции и ручная остановка не являются штатным завершением. else относится к циклу по отступу и не обязателен.',controls:[variant([['normal','for: штатное завершение'],['break','for: break при 3'],['while','while: условие стало False'],['whilebreak','while: break при 1'],['empty','for: пустой диапазон'],['continue','for: continue при 1'],['search','Поиск на складе'],['whileempty','while: False до первого прохода'],['nested','Вложенность: break только внутреннего цикла']]),field('target','Искомое значение',25),checkbox('empty','Пустой склад'),limit()]},
 {id:'loop-nested',title:'Вложенные циклы',label:'Ряд за рядом. Ячейка за ячейкой.',note:'Для каждого row внутренний for создаёт новый обход column. При 3 рядах и 2 колонках тело print выполнится 6 раз, внешний цикл — 3, внутренний — 6. break останавливает только ближайший цикл; внешний продолжает работу. У каждого уровня собственный else и собственная причина завершения.',controls:[field('rows','Число рядов',3),field('columns','Число колонок',2),variant([['plain','Обычный обход'],['innerbreak','break внутреннего при column == 1'],['elses','Два else и break внутреннего цикла']]),limit()]},
 {id:'loop-collections',title:'Циклы и коллекции',label:'Числами производство не ограничивается',note:'for обходит списки, строки, кортежи и другие итерируемые объекты. Простой обход словаря даёт ключи; .items() — пары ключ/значение в порядке добавления. enumerate() даёт индекс (по умолчанию с 0) и элемент. Для строки показаны отдельные кодовые точки, не составные графемы.',controls:[select('kind','Итерируемый объект','enumerate',[['list','Список деталей'],['string','Строка «ЦЕХ»'],['tuple','Кортеж'],['dict','Словарь: ключи'],['items','Словарь: .items()'],['enumerate','enumerate(): индекс и деталь']]),limit()]},
 {id:'loop-practice',title:'Практикум заводского цеха',label:'Пятнадцать дел до конца смены',note:'Подберите диапазон, пропустите брак, остановите аварию, исправьте ночную смену и проследите за приёмкой. Каждое неверное решение объясняется. Урок засчитывается после всех 15 дел; запуск ограниченного сценария не выдаётся за завершение Python-программы.',controls:[select('task','Производственное дело','parts',[]),select('answer','Ваше решение','',[]),limit()]},
];
export const loopLessonById=id=>loopLessons.find(l=>l.id===id)??loopLessons[0];
export const loopDefaults=id=>Object.fromEntries(loopLessonById(id).controls.map(c=>[c.key,c.value]));
export const loopTasks=[
 {key:'parts',title:'01 · Детали от 1 до 10',question:'Какой range выдаст номера от 1 до 10 включительно?',options:['range(1, 11)','range(1, 10)','range(1, 12)'],answer:0,explanation:'stop не входит в диапазон. Для последней детали 10 нужен stop = 11.',lesson:'loop-range',inputs:{start:'1',stop:'11',step:'1'},variants:[{stop:'11'},{stop:'10'},{stop:'12'}]},
 {key:'reject',title:'02 · Бракованная деталь № 4',question:'Нужно пропустить только деталь 4 и продолжить партию. Какой приказ нужен?',options:['break','continue','Никакой'],answer:1,explanation:'continue пропускает оставшуюся часть текущего тела. break прекратил бы всю партию.',lesson:'loop-control',inputs:{end:'10',trigger:'4'},variants:[{action:'break'},{action:'continue'},{action:'none'}]},
 {key:'emergency',title:'03 · Авария на детали № 7',question:'Нужно остановить весь обход перед обработкой детали 7.',options:['continue','Не менять обход','break'],answer:2,explanation:'break прекращает ближайший цикл; детали 7–10 не печатаются.',lesson:'loop-control',inputs:{end:'10',trigger:'7'},variants:[{action:'continue'},{action:'none'},{action:'break'}]},
 {key:'night',title:'04 · Пять нажатий',question:'counter = 0, while counter < 5. Как изменять counter, чтобы получить 0, 1, 2, 3, 4 и закончить?',options:['counter += 1','counter += 0','counter += -1'],answer:0,explanation:'Увеличение на 1 приводит к counter = 5. Условие становится False. Остальные изменения в этом коде не завершают смену.',lesson:'loop-while',variants:[{delta:'1'},{delta:'0'},{delta:'-1'}]},
 {key:'infinite',title:'05 · Смена без изменения',question:'Почему показанная смена не завершается сама? Симуляция ограничена лимитом.',options:['У while не бывает конца','counter не меняется, условие остаётся True','Нужен print после цикла'],answer:1,explanation:'counter остаётся 0. Python продолжал бы этот конкретный цикл; остановка по лимиту принадлежит учебному приложению.',lesson:'loop-infinite',inputs:{variant:'stuck',limit:'5'}},
 {key:'accept',title:'06 · Приёмочная комиссия',question:'for исчерпал range(3), break не выполнялся. Что с else?',options:['Пропускается всегда','Выполняется один раз','Выполняется три раза'],answer:1,explanation:'else выполняется один раз после исчерпания диапазона без break.',lesson:'loop-else',inputs:{variant:'normal'}},
 {key:'search',title:'07 · Поиск на складе',question:'На складе 10, 20, 30, 40. Ищем 25. Каков вывод?',options:['Найдено','Элемент не найден','Нет вывода'],answer:1,explanation:'Совпадения нет, break не достигнут, поэтому for/else сообщает об отсутствии элемента.',lesson:'loop-else',inputs:{variant:'search',target:'25'}},
 {key:'grid',title:'08 · Производственная таблица',question:'3 ряда × 2 колонки. Сколько раз выполнится print(row, column)?',options:['6','3','9'],answer:0,explanation:'Тело внутреннего цикла выполняется 3 × 2 = 6 раз. Сумма входов в тела обоих уровней равна 9, это другой счётчик.',lesson:'loop-nested'},
 {key:'empty',title:'09 · Пустой конвейер',question:'range(0) не даёт элементов. Будет ли else?',options:['Да, один раз','Нет: нужна хотя бы одна итерация','Будет ValueError'],answer:0,explanation:'Пустой обход завершается штатно без break. else выполняется, тело for — нет.',lesson:'loop-else',inputs:{variant:'empty'}},
 {key:'continue',title:'10 · Пропуск не отменяет приёмку',question:'В for сработал continue, но ни одного break. Что с else?',options:['Пропускается из-за continue','Выполняется после штатного обхода','Заменяет пропущенный print'],answer:1,explanation:'continue не прекращает цикл целиком. После исчерпания элементов else выполняется.',lesson:'loop-else',inputs:{variant:'continue'}},
 {key:'reverse',title:'11 · Обратный ход',question:'Что печатает range(5, 0, -2)?',options:['5, 3, 1, 0','0, 2, 4','5, 3, 1'],answer:2,explanation:'Шаг отрицательный, значения строго больше stop = 0. Последнее — 1.',lesson:'loop-range',inputs:{start:'5',stop:'0',step:'-2'}},
 {key:'zero',title:'12 · Нулевой шаг',question:'Как поведёт себя range(1, 6, 0)?',options:['Пустой диапазон','ValueError','Бесконечная последовательность'],answer:1,explanation:'range не допускает нулевой шаг. Возникает ValueError до первого входа в тело.',lesson:'loop-range',inputs:{step:'0'}},
 {key:'false',title:'13 · Смена не началась',question:'while False с else: что выполнится?',options:['Только else','Тело и else','Ничего'],answer:0,explanation:'Условие ложно до первой итерации. break не было, поэтому выполняется else.',lesson:'loop-else',inputs:{variant:'whileempty'}},
 {key:'inner',title:'14 · Локальная авария',question:'Внутренний цикл каждый раз прерывается break, внешний завершается штатно. Какие else выполнятся?',options:['Оба','Только внутренний','Только внешний'],answer:2,explanation:'break относится только к ближайшему циклу. Внутренний else пропущен, внешний for исчерпан и выполняет свой else.',lesson:'loop-nested',inputs:{variant:'elses'}},
 {key:'enumerate',title:'15 · Номер и название',question:'Какую первую пару напечатает enumerate(parts) для списка «Гайка», «Болт», «Шайба»?',options:['0 Гайка','1 Гайка','Гайка 0'],answer:0,explanation:'enumerate по умолчанию начинает с 0 и отдаёт пару индекс/элемент.',lesson:'loop-collections',inputs:{kind:'enumerate'}},
].map(t=>({...t,id:`loop-task-${t.key}`}));
export const loopTask=key=>loopTasks.find(t=>t.key===key)??loopTasks[0];
export function loopInputs(id,input={}) {
  if(!input||typeof input!=='object')input={};
  return Object.fromEntries(loopLessonById(id).controls.map(c=>{
    const x=input[c.key];if(c.kind==='checkbox')return [c.key,typeof x==='boolean'?x:c.value];
    let options=c.options;
    if(c.key==='task')options=loopTasks.map(t=>[t.key,t.title]);
    if(c.key==='answer')options=[['',''],...loopTask(input.task).options.map((s,i)=>[String(i),s])];
    if(c.kind==='select')return [c.key,options.some(([k])=>k===x)?x:c.value];
    return [c.key,typeof x==='string'?Array.from(x).slice(0,c.kind==='text'?140:8).join(''):c.value];
  }));
}
export function loopInputErrors(id,input={}) {
  const v=loopInputs(id,input),errors={};
  const valid=(key,min,max)=>{if(!/^-?\d+$/.test(v[key])||Number(v[key])<min||Number(v[key])>max)errors[key]=`Целое число от ${min} до ${max}.`;};
  valid('limit',5,50);
  if(id==='loop-intro')valid('count',0,10);
  if(id==='loop-range') {if(v.form!=='one')valid('start',-20,30);valid('stop',-20,30);if(v.form==='three')valid('step',-10,10);}
  if(id==='loop-while'){valid('start',-10,20);valid('stop',-10,20);valid('delta',-3,3);}
  if(id==='loop-control'){valid('end',0,10);valid('trigger',0,11);}
  if(id==='loop-else'&&v.variant==='search')valid('target',-100,100);
  if(id==='loop-nested'){valid('rows',0,5);valid('columns',0,5);}
  if(id==='loop-for') {
    const entries=v.items?v.items.split(','):[];
    if(entries.length>8||entries.some(s=>!s.trim()||Array.from(s.trim()).length>16))errors.items='До 8 непустых имён, каждое до 16 символов. Полностью пустое поле означает [].';
  }
  if(id==='loop-practice'&&!v.answer)errors.answer='Сначала выберите решение.';
  return errors;
}
function exprCode(e) {
  if(e.kind==='value')return loopLiteral(e.value);
  if(e.kind==='ref')return e.name;
  if(e.kind==='range')return `range(${e.args.join(', ')})`;
  if(e.kind==='enumerate')return `enumerate(${e.name})`;
  if(e.kind==='items')return `${e.name}.items()`;
  if(e.kind==='compare')return `${e.name} ${e.op} ${loopLiteral(e.value)}`;
  throw new RangeError('Unsupported expression');
}
function renderProgram(program) {
  const lines=[];let sequence=0;
  function block(nodes,depth=0) {
    for(const n of nodes) {
      const pad='    '.repeat(depth);n.line=lines.length+1;
      if(n.kind==='assign')lines.push(`${pad}${n.name} = ${loopLiteral(n.value)}`);
      else if(n.kind==='inc')lines.push(`${pad}${n.name} += ${n.amount}`);
      else if(n.kind==='print')lines.push(`${pad}print(${n.args.map(exprCode).join(', ')})`);
      else if(n.kind==='break'||n.kind==='continue')lines.push(pad+n.kind);
      else if(n.kind==='if'){lines.push(`${pad}if ${exprCode(n.condition)}:`);block(n.body,depth+1);}
      else {
        n.id=`cycle-${++sequence}`;
        lines.push(`${pad}${n.kind==='for'?`for ${n.names.join(', ')} in ${exprCode(n.iter)}`:`while ${exprCode(n.condition)}`}:`);
        block(n.body,depth+1);
        if(n.otherwise.length){n.elseLine=lines.length+1;lines.push(pad+'else:');block(n.otherwise,depth+1);}
      }
    }
  }
  block(program.body);return {...program,code:lines.join('\n')};
}
const parts=[S('Гайка'),S('Болт'),S('Шайба')];
function nested(rows,columns,variant) {
  const body=[out('row','column')];
  if(variant!=='plain')body.unshift(when(cmp('column','==',1),[control('break')]));
  return [forLoop('row',range(rows),[forLoop('column',range(columns),body,variant==='elses'?[out(S('Ряд готов'))]:[])],variant==='elses'?[out(S('Стеллаж готов'))]:[])];
}
export function loopProgram(id,input={}) {
  id=loopLessonById(id).id;const v=loopInputs(id,input);
  const errors=loopInputErrors(id,v);if(Object.keys(errors).some(k=>k!=='answer'))return null;
  if(id==='loop-practice') {
    const task=loopTask(v.task),p=loopProgram(task.lesson,{...task.inputs,...task.variants?.[Number(v.answer)],limit:task.inputs?.limit??v.limit});
    return {...p,id,inputs:v,practice:task};
  }
  let body=[],visual={kind:'conveyor'};
  if(id==='loop-intro') {
    body=v.variant==='copy'?Array.from({length:Number(v.count)},()=>out(S('Деталь проверена'))):[forLoop('i',range(Number(v.count)),[out(S('Деталь проверена'))])];
    visual={kind:'conveyor',copy:Number(v.count)};
  } else if(id==='loop-for') {
    body=[assign('cats',list(v.items?v.items.split(',').map(s=>S(s.trim())):[])),forLoop('cat',ref('cats'),[out('cat')])];
  } else if(id==='loop-range') {
    const args=v.form==='one'?[Number(v.stop)]:v.form==='two'?[Number(v.start),Number(v.stop)]:[Number(v.start),Number(v.stop),Number(v.step)];
    body=[forLoop('number',range(...args),[out('number')])];visual={kind:'range',args};
  } else if(id==='loop-while'||id==='loop-infinite') {
    const infinite=id==='loop-infinite',start=infinite?0:Number(v.start),stop=infinite?(v.variant==='long'?100:5):Number(v.stop),delta=infinite?(v.variant==='stuck'?0:1):Number(v.delta);
    const commands=[out('counter')];if(!infinite||v.variant!=='stuck')commands.push(inc('counter',delta));
    body=[assign('counter',I(start)),whileLoop(cmp('counter','<',stop),commands,infinite&&v.withElse?[out(S('Смена закончилась штатно'))]:[])];visual={kind:'while'};
  } else if(id==='loop-control') {
    const action=v.action==='none'?[]:[when(cmp('number','==',Number(v.trigger)),[control(v.action)])];
    if(v.loop==='for')body=[forLoop('number',range(1,Number(v.end)+1),[...action,out('number')])];
    else if(v.update==='before')body=[assign('number',I(0)),whileLoop(cmp('number','<',Number(v.end)),[inc('number'),...action,out('number')])];
    else body=[assign('number',I(1)),whileLoop(cmp('number','<=',Number(v.end)),[...action,out('number'),inc('number')])];
    visual={kind:v.loop==='for'?'conveyor':'while'};
  } else if(id==='loop-else') {
    const x=v.variant,receipt=[out(S('Обход завершён'))];
    if(x==='normal'||x==='empty'||x==='continue')body=[forLoop('number',range(x==='empty'?0:3),[...(x==='continue'?[when(cmp('number','==',1),[control('continue')])]:[]),out('number')],receipt)];
    else if(x==='break')body=[forLoop('number',range(5),[when(cmp('number','==',3),[control('break')]),out('number')],receipt)];
    else if(x.startsWith('while'))body=[assign('counter',I(x==='whileempty'?3:0)),whileLoop(cmp('counter','<',3),[...(x==='whilebreak'?[when(cmp('counter','==',1),[control('break')])]:[]),out('counter'),inc('counter')],[out(S('Смена закончилась штатно'))])];
    else if(x==='search')body=[assign('items',list(v.empty?[]:[10,20,30,40].map(I))),forLoop('item',ref('items'),[when(cmp('item','==',Number(v.target)),[out(S('Найдено')),control('break')])],[out(S('Элемент не найден'))])];
    else body=nested(3,2,'elses');
    visual={kind:x==='nested'?'grid':x.startsWith('while')?'while':'conveyor',rows:3,columns:2,acceptance:true};
  } else if(id==='loop-nested') {body=nested(Number(v.rows),Number(v.columns),v.variant);visual={kind:'grid',rows:Number(v.rows),columns:Number(v.columns)};}
  else if(id==='loop-collections') {
    const k=v.kind,data=k==='string'?S('ЦЕХ'):k==='tuple'?tuple(parts):k==='dict'||k==='items'?dict([[S('Гайка'),I(3)],[S('Болт'),I(2)]]):list(parts);
    const names=k==='enumerate'?['index','part']:k==='items'?['part','quantity']:['part'];
    body=[assign('parts',data),forLoop(names,collection('parts',k==='enumerate'?'enumerate':k==='items'?'items':null),[out(...names)])];
  }
  return renderProgram({id,inputs:v,body,visual});
}
export function loopCode(id,input={}) {
  if(id==='loop-practice'&&loopInputErrors(id,input).answer)return '# Практикум заводского цеха\n# Сначала выберите решение.\n# Затем проверим сценарий по шагам.';
  const p=loopProgram(id,input);return p?(p.code||'# Нет команд: программа ничего не выводит.'):'# Проверьте входные данные.';
}
export function rangeValues(args) {
  const [start,stop,step]=args.length===1?[0,args[0],1]:args.length===2?[args[0],args[1],1]:args;
  if(step===0)return {error:{kind:'ValueError',message:'range() arg 3 must not be zero'}};
  const length=Math.max(0,Math.ceil((stop-start)/step));
  return {start,stop,step,length,items:Array.from({length:Math.min(length,60)},(_,i)=>I(start+i*step))};
}
export const LOOP_LIMITS={steps:600,outputLines:100,outputChars:8000};
export function simulateLoops(id,input={}) {
  const errors=loopInputErrors(id,input),p=loopProgram(id,input);
  if(Object.keys(errors).length||!p)return {trace:[],errors,code:loopCode(id,input)};
  const trace=[],bindings=Object.create(null),cycles=new Map(),stack=[];
  const output=[];let iterations=0,characters=0,termination='normal',lastLine=1;
  const budget=Number(p.inputs.limit);
  const snapshot=()=>({bindings:structuredClone(bindings),cycles:structuredClone([...cycles.values()]),iterations,stack:[...stack]});
  const add=(line,message,extra={})=>{lastLine=line;trace.push({line,message,...snapshot(),...extra});};
  const abort=(reason,line,message,error=null)=>{throw {simulationAbort:true,reason,line,message,error};};
  function evaluate(e,line) {
    if(e.kind==='value')return e.value;
    if(e.kind==='ref')return bindings[e.name];
    if(e.kind==='compare') {
      const a=BigInt(bindings[e.name].value),b=BigInt(e.value.value);
      return B(e.op==='<'?a<b:e.op==='<='?a<=b:e.op==='=='?a===b:a>b);
    }
    if(e.kind==='range') {
      const r=rangeValues(e.args);if(r.error)abort('error',line,'Нулевой шаг range запрещён до входа в тело.',r.error);
      return py('range',[r.start,r.stop,r.step]);
    }
    const source=bindings[e.name];
    if(e.kind==='enumerate')return list(iterate(source).map((v,i)=>tuple([I(i),v])));
    if(e.kind==='items')return list(source.value.map(pair=>tuple(pair)));
    throw new Error('Unsupported expression');
  }
  function iterate(v) {
    if(v.type==='range')return rangeValues(v.value).items;
    if(v.type==='str')return Array.from(v.value).map(S);
    if(v.type==='dict')return v.value.map(([key])=>key);
    return v.value;
  }
  function beginIteration(n,state) {
    if(iterations>=budget)abort('limit',n.line,`Достигнут лимит ${budget} суммарных итераций. Это остановка симуляции, не завершение Python. Проверьте причину; конечный цикл тоже может превысить лимит.`);
    iterations++;state.iteration++;state.processed++;state.status='running';
  }
  function block(nodes) {
    for(const n of nodes) {
      if(trace.length>=LOOP_LIMITS.steps-2)abort('limit',n.line,'Достигнут защитный лимит шагов симуляции. else не запускается.');
      if(n.kind==='assign'){bindings[n.name]=n.value;add(n.line,`${n.name} получает ${loopLiteral(n.value)} · ${n.value.type}.`);}
      else if(n.kind==='inc'){bindings[n.name]=I(BigInt(bindings[n.name].value)+BigInt(n.amount));add(n.line,`${n.name} изменён на ${n.amount}: теперь ${loopLiteral(bindings[n.name])}.`,{actor:'while',state:'working'});}
      else if(n.kind==='print') {
        const values=n.args.map(e=>evaluate(e,n.line)),text=values.map(printValue).join(' ');
        if(output.length>=LOOP_LIMITS.outputLines||characters+text.length>LOOP_LIMITS.outputChars)abort('limit',n.line,'Достигнут лимит вывода симуляции. Выполнение остановлено без запуска else.');
        output.push(text);characters+=text.length;
        add(n.line,`print() добавляет строку в журнал.`,{output:text,printed:values,cell:n.args.length===2&&n.args[0].name==='row'?[Number(bindings.row.value),Number(bindings.column.value)]:null});
      } else if(n.kind==='if') {
        const checked=evaluate(n.condition,n.line).value;
        add(n.line,`${exprCode(n.condition)} → ${checked?'True':'False'}. ${checked?'Входим в блок if.':'Тело if пропускается.'}`,{condition:checked,expression:exprCode(n.condition)});
        if(checked){const flow=block(n.body);if(flow)return flow;}
      } else if(n.kind==='break'||n.kind==='continue') {
        const frame=cycles.get(stack.at(-1));frame.status=n.kind;frame.reason=n.kind==='break'?'break':null;
        if(n.kind==='break')frame.elseState=frame.hasElse?'skipped':'absent';
        add(n.line,n.kind==='break'?`СТОП. Прекращён ближайший цикл. ${frame.hasElse?'Его else пропущен.':'Блок else в этом цикле не задан.'} Управление выйдет за цикл.`:'Оставшиеся команды текущего тела пропущены. Далее — следующий элемент for или проверка while.',{actor:'dispatch',state:n.kind,control:n.kind});
        return n.kind;
      } else {
        const previous=cycles.get(n.id),state={id:n.id,kind:n.kind,line:n.line,names:n.names??['counter'],depth:stack.length,iteration:0,processed:previous?.processed??0,runs:(previous?.runs??0)+1,items:[],index:-1,status:'ready',reason:null,hasElse:n.otherwise.length>0,elseState:n.otherwise.length?'pending':'absent',condition:null};
        cycles.set(n.id,state);stack.push(n.id);
        let stopped=false;
        if(n.kind==='for') {
          const source=evaluate(n.iter,n.line),items=iterate(source);state.items=items;state.sourceType=source.type;
          add(n.line,`Получен итерируемый объект ${exprCode(n.iter)}. for будет получать элементы по порядку.`,{actor:'for',state:'ready'});
          for(let index=0;index<items.length;index++) {
            beginIteration(n,state);state.index=index;const item=items[index];
            n.names.forEach((name,i)=>{bindings[name]=n.names.length===1?item:item.value[i];});
            add(n.line,`Итерация ${state.iteration}: ${n.names.join(', ')} ← ${loopLiteral(item)}.`,{actor:'for',state:'working'});
            const flow=block(n.body);if(flow==='break'){stopped=true;break;}
            state.status='next';add(n.line,'Тело этой итерации завершено. Запрашиваем следующий элемент.',{actor:'for',state:'next'});
          }
          if(!stopped){state.status='finished';state.reason='exhausted';add(n.line,'Итерируемый объект исчерпан. Обход завершился штатно.',{actor:'for',state:'finished'});}
        } else {
          while(true) {
            const truth=evaluate(n.condition,n.line).value;state.condition=truth;state.status='checking';
            add(n.line,`${exprCode(n.condition)} → ${truth?'True: лампа горит, можно войти в тело':'False: лампа погасла, цикл завершён'}.`,{actor:'while',state:truth?'working':'finished',condition:truth,expression:exprCode(n.condition)});
            if(!truth){state.status='finished';state.reason='condition-false';break;}
            beginIteration(n,state);add(n.line,`Вход в тело while: итерация ${state.iteration}.`,{actor:'while',state:'working'});
            const flow=block(n.body);if(flow==='break'){stopped=true;break;}
            state.status='next';add(n.line,'Возврат к условию while. continue не отменяет эту проверку.',{actor:'while',state:'next'});
          }
        }
        if(stopped){state.status='finished';state.reason='break';add(n.line,`Цикл завершён через break. ${state.hasElse?'Его else не выполняется.':'Блок else здесь не задан.'}`,{actor:n.kind,state:'interrupted'});}
        else if(n.otherwise.length) {
          state.elseState='running';add(n.elseLine,'Штатное завершение без break. Выполняется else именно этого цикла.',{acceptance:true,actor:n.kind,state:'acceptance'});
          const flow=block(n.otherwise);if(flow)throw new Error('Control in loop else is not a supported scenario');
          state.elseState='executed';add(n.elseLine,'Блок else выполнен. Документы приняты.',{acceptance:true,actor:n.kind,state:'finished'});
        }
        stack.pop();
      }
    }
    return null;
  }
  try {block(p.body);add(lastLine,'Учебная программа завершена. Причины завершения каждого цикла сохранены отдельно.',{termination:'normal'});}
  catch(e) {
    if(!e.simulationAbort)throw e;
    termination=e.reason;
    for(const id of stack){const c=cycles.get(id);c.status=termination;c.reason=termination;if(c.hasElse&&c.elseState==='pending')c.elseState=termination;}
    add(e.line,e.message,{termination,error:e.error??undefined,actor:stack.map(id=>cycles.get(id)).some(c=>c.kind==='while')?'while':'for',state:termination});
  }
  if(p.practice&&trace.length) {
    const task=p.practice,correct=Number(p.inputs.answer)===task.answer;
    trace.at(-1).practice={id:task.id,correct,explanation:task.explanation};
  }
  return {trace,code:p.code,program:p,output,bindings:structuredClone(bindings),cycles:structuredClone([...cycles.values()]),iterations,termination};
}
export function stopLoopTrace(trace,cursor) {
  if(cursor<0||!trace[cursor])return [];
  const retained=trace.slice(0,cursor+1),last=structuredClone(trace[cursor]);
  delete last.output;delete last.practice;delete last.printed;delete last.cell;
  last.termination='stopped';last.state='stopped';last.message='Выполнение остановлено пользователем. Оставшиеся команды, в том числе else, не выполнялись. Новый запуск начнёт сценарий сначала.';
  for(const c of last.cycles)if(['ready','running','checking','next','continue'].includes(c.status)){c.status='stopped';c.reason='stopped';if(c.hasElse&&c.elseState==='pending')c.elseState='stopped';}
  for(const c of last.cycles)if(c.elseState==='running')c.elseState='stopped';
  retained.push(last);return retained;
}

const prediction=(n,lesson,title,inputs,options,answer,explanation,extra={})=>({id:`loop-p${n}`,mode:'predict',lesson,title,inputs,options,answer,question:'Предскажите поведение показанного кода.',explanation,...extra});
const error=(n,lesson,title,code,fixed,question,options,answer,explanation)=>({id:`loop-e${n}`,mode:'error',lesson,title,code,fixed,question,options,answer,explanation});
export const loopExercises=[
 prediction(1,'loop-intro','Три одинаковых детали',{count:'3'},['Три строки «Деталь проверена»','Одна строка','Нет вывода'],0,'range(3) даёт три элемента: 0, 1, 2. Для каждого выполняется один print().'),
 prediction(2,'loop-for','Пустая ведомость',{items:''},['None','Печатается []','Нет вывода; cat не создаётся'],2,'Пустой список исчерпан сразу. Тело не выполняется, новое имя cat не связывается.'),
 prediction(3,'loop-range','Конвейер в обратную сторону',{start:'5',stop:'0',step:'-2'},['5 / 3 / 1 / 0','5 / 3 / 1','0 / 2 / 4'],1,'При отрицательном шаге значения больше stop. Нулевая граница не входит.'),
 prediction(4,'loop-while','Лампа сразу погасла',{start:'5',stop:'5',delta:'1'},['Нет вывода','5','5 / 6'],0,'5 < 5 ложно до первого прохода. Тело while не выполняется.'),
 prediction(5,'loop-infinite','Достигнут учебный лимит',{variant:'stuck',withElse:true,limit:'5'},['else выполнится после пяти повторов','Симуляция остановится; else не выполнится','Python сам завершит while'],1,'В этом коде counter не меняется. Учебный лимит останавливает симуляцию и не запускает else. Это не штатное завершение Python.'),
 prediction(6,'loop-control','Жёлтый флажок',{action:'continue',end:'5',trigger:'3'},['1 / 2','1 / 2 / 3 / 4 / 5','1 / 2 / 4 / 5'],2,'continue при 3 пропускает print только текущего тела. Следующие элементы 4 и 5 обрабатываются.'),
 prediction(7,'loop-else','Штатная приёмка',{variant:'normal'},['0 / 1 / 2 / Обход завершён','0 / 1 / 2','Только Обход завершён'],0,'После исчерпания range(3) без break выполняется else.'),
 prediction(8,'loop-nested','Два на два',{rows:'2',columns:'2'},['0 0 / 1 1','0 0 / 0 1 / 1 0 / 1 1','0 0 / 1 0 / 0 1 / 1 1'],1,'Внутренний обход начинается заново для каждого row. Сначала весь ряд 0, затем ряд 1.'),
 prediction(9,'loop-collections','Что даёт словарь',{kind:'dict'},['3 / 2','Гайка 3 / Болт 2','Гайка / Болт'],2,'Обычный обход словаря даёт ключи. Для пар ключ/значение нужна .items().'),
 prediction(10,'loop-practice','Граница производственного плана',{start:'1',stop:'4',step:'1'},['1 / 2 / 3','1 / 2 / 3 / 4','0 / 1 / 2 / 3'],0,'stop = 4 не включается. Печатаются 1, 2, 3.',{scenario:'loop-range'}),
 prediction(11,'loop-else','Приёмка после аварии',{variant:'break'},['else выполнится','else пропущен; вывод 0 / 1 / 2','else выполнится трижды'],1,'break при 3 завершает этот for и пропускает его else.',{elseExercise:true}),
 prediction(12,'loop-else','Пустой обход тоже завершён',{variant:'empty'},['Только Обход завершён','Нет вывода','ValueError'],0,'range(0) пуст, но обход завершён штатно без break. else выполняется.',{elseExercise:true}),
 prediction(13,'loop-else','Нулевая смена while',{variant:'whileempty'},['Нет вывода','Тело и else','Только Смена закончилась штатно'],2,'Условие сразу False. Итераций нет; else у while выполняется.',{elseExercise:true}),
 prediction(14,'loop-else','Прерывание дежурства',{variant:'whilebreak'},['0 / Смена закончилась штатно','0; else пропущен','1 / 2; else пропущен'],1,'Печатается 0, затем counter = 1 приводит к break. else не выполняется.',{elseExercise:true}),
 prediction(15,'loop-else','Пропуск и приёмка',{variant:'continue'},['0 / 2 / Обход завершён','0 / 2; else пропущен','Только Обход завершён'],0,'continue при 1 пропускает один print, но не отменяет else после исчерпания for.',{elseExercise:true}),
 prediction(16,'loop-else','Два уровня приёмки',{variant:'nested'},['Оба else выполнятся','Оба else пропущены','Только внешний else выполнится'],2,'break прерывает только внутренний цикл. Его else пропущен. Внешний цикл завершает все три ряда и выполняет свой else.',{elseExercise:true}),
 error(1,'loop-intro','Сломанный регламент','for i range(3):\n    print("Деталь проверена")','for i in range(3):\n    print("Деталь проверена")','Какой обязательной части синтаксиса for не хватает?',['in между целью и итерируемым объектом','else после каждого for','break в теле'],0,'Синтаксис: for цель in итерируемый_объект:. Без in возникает SyntaxError.'),
 error(2,'loop-for','Печатается вся ведомость','cats = ["Барсик", "Мурзик", "Рыжик"]\nfor cat in cats:\n    print(cats)','cats = ["Барсик", "Мурзик", "Рыжик"]\nfor cat in cats:\n    print(cat)','Нужно печатать одно имя на каждом проходе. Что исправить?',['Изменить список на число','Печатать cat вместо cats','Удалить for'],1,'cat связан с текущим элементом. cats — исходный список, который иначе печатается целиком трижды.'),
 error(3,'loop-range','Неподвижный диапазон','for number in range(1, 6, 0):\n    print(number)','for number in range(1, 6, 1):\n    print(number)','Почему выполнение останавливается до первой итерации?',['Нельзя начинать с 1','Нужен stop = 5','Нулевой step вызывает ValueError'],2,'Шаг range не может быть 0. Для обхода 1–5 можно указать шаг 1.'),
 error(4,'loop-while','Счётчик забыли','counter = 0\nwhile counter < 5:\n    print(counter)','counter = 0\nwhile counter < 5:\n    print(counter)\n    counter += 1','Почему этот конкретный while не завершится сам?',['counter не меняется, условие всегда True','while всегда бесконечен','print меняет counter'],0,'Нужен шаг, который приведёт к ложному условию. Здесь counter += 1 в теле достигает 5.'),
 error(5,'loop-infinite','Смена вообще без выхода','while True:\n    print("Работаем")','counter = 0\nwhile counter < 5:\n    print("Работаем")\n    counter += 1','Как сделать именно пять повторений и штатное завершение?',['Добавить else после while True','Ввести счётчик, условие и обновление','Убрать print'],1,'Неизменное True без break не даёт выхода. Счётчик от 0 до 5 с обновлением ограничивает работу.'),
 error(6,'loop-control','continue не доходит до счётчика','number = 0\nwhile number < 5:\n    if number == 2:\n        continue\n    print(number)\n    number += 1','number = 0\nwhile number < 5:\n    number += 1\n    if number == 3:\n        continue\n    print(number)','Нужно вывести 1, 2, 4, 5 и завершить смену. Почему исходный код застревает?',['continue выходит из while','Нельзя сравнивать с 2','continue пропускает обновление; нужен другой порядок'],2,'При number = 2 управление возвращается к условию без += 1. Исправленный код обновляет счётчик до возможного continue.'),
 error(7,'loop-else','Приёмку прикрепили к if','for number in range(3):\n    if number == 1:\n        break\n    else:\n        print("Обход завершён")','for number in range(3):\n    if number == 1:\n        break\nelse:\n    print("Обход завершён")','Приёмка нужна только после полного обхода без break. Почему исходный код принимает документы уже при 0?',['else по отступу относится к if; его нужно связать с for','else у циклов запрещён','Нужно заменить break на continue'],0,'else у if выполняется при ложном сравнении number == 1. Для else у for отступ должен совпадать с for. После break он будет пропущен.'),
 error(8,'loop-nested','Остановили только ближайший цикл','for row in range(3):\n    for column in range(2):\n        if column == 1:\n            break\n        print(row, column)','for row in range(3):\n    for column in range(2):\n        if column == 1:\n            break\n        print(row, column)\n    break','В этом фиксированном примере нужно закончить оба обхода после первого ряда. Почему одного break мало?',['break запрещён во вложенности','Он относится только к внутреннему циклу; нужен выход и из внешнего','Нужен continue снаружи'],1,'break прерывает ближайший охватывающий цикл. Дополнительный break в теле внешнего завершает и его в показанном сценарии.'),
 error(9,'loop-collections','Номера поменялись местами','parts = ["Гайка", "Болт"]\nfor part, index in enumerate(parts):\n    print(index, part)','parts = ["Гайка", "Болт"]\nfor index, part in enumerate(parts):\n    print(index, part)','Нужны строки «0 Гайка» и «1 Болт». Где перепутан смысл имён?',['enumerate начинает с 1','enumerate не работает со строками списка','enumerate отдаёт индекс, затем элемент'],2,'Первая часть пары — индекс, вторая — элемент. Переименуйте цели распаковки в правильном порядке.'),
 error(10,'loop-practice','Десятая деталь потерялась','for number in range(1, 10):\n    print(number)','for number in range(1, 11):\n    print(number)','Нужно обработать 1–10 включительно. Как исправить границу?',['stop = 11','start = 0','step = 0'],0,'Правая граница range исключается. range(1, 11) заканчивается на 10.'),
];
