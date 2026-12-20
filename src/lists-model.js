// Finite list scenarios with an explicit heap. Names point to objects; snapshots are independent.
import {py} from './variables-model.js';
import {compareValues} from './comparisons-model.js';
const I=n=>py('int',BigInt(n).toString()), S=s=>py('str',s), B=b=>py('bool',b), NONE=py('NoneType',null);
export function listStringRepr(text) {
  const q=text.includes("'")&&!text.includes('"')?'"':"'";
  let result=q;
  for(const c of Array.from(text)) {
    const n=c.codePointAt(0);
    if(c===q||c==='\\')result+='\\'+c;
    else if(c==='\n')result+='\\n';else if(c==='\r')result+='\\r';else if(c==='\t')result+='\\t';
    else if(c!==' '&&/[\p{C}\p{Z}]/u.test(c))result+=n<=255?'\\x'+n.toString(16).padStart(2,'0'):n<=65535?'\\u'+n.toString(16).padStart(4,'0'):'\\U'+n.toString(16).padStart(8,'0');
    else result+=c;
  }
  return result+q;
}
export function listRepr(v,heap) {
  if(!v)return '—';
  if(v.type==='list')return '['+heap[v.ref].items.map(x=>listRepr(x,heap)).join(', ')+']';
  if(v.type==='str')return listStringRepr(v.value);
  if(v.type==='bool')return v.value?'True':'False';
  if(v.type==='NoneType')return 'None';
  return String(v.value);
}
export const listPrint=(v,heap)=>v.type==='str'?v.value:listRepr(v,heap);
export function decodedListValue(v,heap) {return v.type==='list'?{type:'list',value:heap[v.ref].items.map(x=>decodedListValue(x,heap))}:{...v};}
export function listIndex(index,length) {return index<0?index+length:index;}
export function sliceIndices(length,start=null,stop=null,step=null) {
  const stride=step??1;if(stride===0)return {error:{kind:'ValueError',message:'slice step cannot be zero'}};
  const bound=(x,fallback)=>x===null?fallback:x<0?Math.max(length+x,stride>0?0:-1):Math.min(x,stride>0?length:length-1);
  const first=bound(start,stride>0?0:length-1),last=bound(stop,stride>0?length:-1),indices=[];
  for(let i=first;stride>0?i<last:i>last;i+=stride)indices.push(i);
  return {indices,start:first,stop:last,step:stride};
}
const lit=value=>({kind:'value',value}), name=name=>({kind:'name',name}), array=items=>({kind:'list',items:items.map(x=>Array.isArray(x)?array(x):lit(x))});
const at=(target,index)=>({kind:'index',target:typeof target==='string'?name(target):target,index});
const call=(target,method,args=[])=>({kind:'call',target:typeof target==='string'?name(target):target,method,args});
const slice=(target,start,stop,step)=>({kind:'slice',target:name(target),start,stop,step});
const assign=(target,expr)=>({kind:'assign',name:target,expr}), print=(...exprs)=>({kind:'print',exprs:exprs.map(e=>typeof e==='string'?name(e):e)});
const statement=expr=>({kind:'expression',expr});
const f=(key,label,value,kind='number',options)=>({key,label,value:String(value),kind,options});
const select=(key,label,value,options)=>f(key,label,value,'select',options);
const check=(key,label,value=false)=>({key,label,value,kind:'checkbox'});
export const listDatasets={wardrobe:[S('Шляпа'),S('Пальто'),S('Зонт')],duplicates:[S('Шляпа'),S('Пальто'),S('Шляпа')],mixed:[S('Шляпа'),I(15),B(true),NONE],numbers:[0,1,2,3,4,5].map(I),empty:[]};
const inventory=(count=3,dataset='wardrobe')=>[select('dataset','Начальная опись',dataset,[['wardrobe','Шляпа, Пальто, Зонт'],['duplicates','Два одинаковых предмета'],['mixed','Смешанные типы'],['numbers','Числа 0–5'],['empty','Пустой список']]),f('count','Число ячеек',count)];
const typeOptions=[['str','str — строка'],['int','int — целое'],['bool','bool — True/False'],['NoneType','None'],['list','list — Перчатки и Сумка']];
const newValue=(text='Куртка')=>[select('valueType','Тип нового значения','str',typeOptions),f('value','Новое значение',text,'text')];
const numbering=()=>select('numbering','Нумерация на стеллаже','both',[['both','Положительная и отрицательная'],['positive','Только положительная'],['negative','Только отрицательная']]);
export const listLessons=[
 {id:'list-intro',title:'Что такое список',label:'Опись составлена. Порядок установлен.',note:'list — упорядоченная изменяемая коллекция. Элементы перечислены в квадратных скобках через запятую; типы могут различаться, значения — повторяться. Список хранит ссылки на объекты. Ячейки гардероба — схема, а не описание физического размещения объектов в памяти.',controls:inventory()},
 {id:'list-index',title:'Индексы и обращение к элементам',label:'Первая ячейка имеет номер НОЛЬ',note:'Индекс — позиция, значение — объект в этой позиции. items[0] возвращает первый элемент, не удаляя его из списка. Недопустимый индекс вызывает IndexError. Нумерация и значения могут выглядеть одинаковыми числами, но означают разное.',controls:[...inventory(),f('index','Индекс для items[index]',0),numbering()]},
 {id:'list-negative',title:'Отрицательные индексы',label:'Минус один? Последняя ячейка.',note:'-1 обращается к последнему, -2 — к предпоследнему элементу. При длине n допустимы индексы от -n до n-1. Отрицательные индексы тоже ограничены. Измените длину описи и сравните, какому значению теперь соответствует номерок.',controls:[...inventory(),f('index','Индекс для items[index]',-1),numbering()]},
 {id:'list-change',title:'Изменение элементов',label:'Предмет новый. Список прежний.',note:'items[i] = value заменяет ссылку в существующем списке. Сам список не становится новым автоматически; его условный номер объекта сохраняется. Индекс должен указывать на существующую ячейку. Другие ссылки на прежний предмет могут продолжать существовать.',controls:[...inventory(),f('index','Какую ячейку заменить',1),...newValue()]},
 {id:'list-add',title:'Добавление элементов',label:'Что принесли, то в конец поставлю',note:'append(x) добавляет ровно один элемент. insert(i, x) вставляет его со сдвигом; слишком большой индекс прижимается к концу, слишком отрицательный — к началу. extend(iterable) добавляет элементы по отдельности. Все три метода изменяют существующий список и возвращают None.',controls:[...inventory(2),select('method','Способ приёма','append',[['append','append(value)'],['insert','insert(index, value)'],['extend','extend(value)'],['appendList','append([Перчатки, Сумка]) — один элемент']]),f('index','Позиция вставки',1),...newValue('Зонт')]},
 {id:'list-remove',title:'Удаление и извлечение',label:'Изъял. Вот ваш предмет. Распишитесь.',note:'pop() удаляет последний элемент и возвращает его; pop(i) делает это по индексу. remove(x) удаляет первое равное значение и возвращает None. del items[i] — инструкция удаления, не функция и не метод; возвращаемого значения у неё нет. Ошибки не создают переменную результата и не меняют список в этих сценариях.',controls:[...inventory(),select('method','Указание утилизатору','pop',[['pop','pop() — последний'],['popIndex','pop(index)'],['remove','remove(value) — первое совпадение'],['del','del items[index] — инструкция']]),f('index','Индекс изымаемой ячейки',0),...newValue('Шляпа')]},
 {id:'list-length',title:'Длина списка и ошибки индексации',label:'Количество и последний индекс — разные цифры',note:'len(items) сообщает число элементов и не проверяет индекс. У трёх элементов положительные индексы 0, 1, 2; items[3] ошибочно. У пустого списка длина 0, но нет ни одной допустимой ячейки. Счётчик обновляется при изменении списка; проверка номера — отдельная операция.',controls:[...inventory(),f('index','Проверяемый номерок',3),check('access','После len() обратиться по номерку',true)]},
 {id:'list-slice',title:'Срезы списков',label:'Выдаём часть описи. По новым документам.',note:'items[start:stop:step] создаёт новый список из выбранных ссылок. stop не включается; параметры можно пропустить. Границы среза ограничиваются длиной, в отличие от одиночного индекса. Шаг 0 вызывает ValueError. Срез поверхностный: вложенные объекты автоматически не копируются.',controls:[...inventory(6,'numbers'),f('start','start — пусто: по умолчанию',''),f('stop','stop — пусто: по умолчанию',''),f('step','step — пусто: 1','')]},
 {id:'list-relations',title:'Списки, переменные и циклы',label:'Два имени ещё не означают два списка',note:'b = a связывает два имени с одним списком. a.copy() и a[:] создают новый внешний список, но сохраняют ссылки на вложенные объекты. for получает элементы по порядку; enumerate() добавляет индекс с 0. В примерах коллекция во время обхода не меняется.',controls:[select('variant','Служебный опыт','for',[['for','Обход for'],['enumerate','Обход enumerate()'],['alias','b = a: один список'],['copy','b = a.copy(): два списка'],['sliceCopy','b = a[:]: два списка'],['shallow','Поверхностная копия и общий вложенный список']])]},
 {id:'list-practice',title:'Практикум театрального гардероба',label:'Пятнадцать номерков до закрытия',note:'Найдите вещь, замените потерянную, примите новые предметы, извлеките нужный и проверьте копию. Каждый неверный ответ сопровождается объяснением; попытку можно повторить. Практикум засчитывается после всех пятнадцати верных решений.',controls:[select('task','Дело гардероба','first',[]),select('answer','Ваше решение','',[])]},
];
export const listLessonById=id=>listLessons.find(l=>l.id===id)??listLessons[0];
export const listDefaults=id=>Object.fromEntries(listLessonById(id).controls.map(c=>[c.key,c.value]));
export const listTasks=[
 {key:'first',title:'01 · Первая вещь',question:'Какой номерок нужен для первой вещи?',options:['0','1','-1'],answer:0,lesson:'list-index',variants:[{index:'0'},{index:'1'},{index:'-1'}],explanation:'Первый элемент имеет индекс 0. Значение в нём — «Шляпа».'},
 {key:'last',title:'02 · Последняя с конца',question:'Как получить последнюю вещь отрицательным индексом?',options:['-3','-1','-0'],answer:1,lesson:'list-negative',variants:[{index:'-3'},{index:'-1'},{index:'0'}],explanation:'-1 — последний элемент. -0 — то же число, что 0.'},
 {key:'replace',title:'03 · Потерянное пальто',question:'Нужно заменить Пальто на Куртку. Какой индекс менять?',options:['0','2','1'],answer:2,lesson:'list-change',variants:[{index:'0'},{index:'2'},{index:'1'}],explanation:'Пальто находится в ячейке 1. Меняется элемент прежнего списка.'},
 {key:'append',title:'04 · Новая вещь в конец',question:'Какой метод добавляет Зонт одним элементом в конец?',options:['append','extend','insert(0, value)'],answer:0,lesson:'list-add',variants:[{method:'append'},{method:'extend'},{method:'insert',index:'0'}],explanation:'append добавляет один объект. extend строки добавил бы её символы, insert в 0 переместил бы вещь в начало.'},
 {key:'insert',title:'05 · Вставить в середину',question:'Как поставить Шарф перед Пальто, сохранив обе вещи?',options:['items[1] = value','items.insert(1, value)','items.append(value)'],answer:1,lesson:'list-add',inputs:{method:'insert',index:'1',value:'Шарф',count:'3'},explanation:'insert(1, value) создаёт новую ячейку, сдвигая Пальто и Зонт вправо. Присваивание заменило бы Пальто.'},
 {key:'extend',title:'06 · Две самостоятельные вещи',question:'Как добавить Перчатки и Сумку двумя элементами?',options:['append([Перчатки, Сумка])','append(None)','extend([Перчатки, Сумка])'],answer:2,lesson:'list-add',inputs:{method:'extend',valueType:'list'},explanation:'extend добавляет элементы переданного списка по одному. append добавил бы сам вложенный список одним элементом.'},
 {key:'nested',title:'07 · Одна вложенная коробка',question:'После append([Перчатки, Сумка]) к двум вещам какова длина описи?',options:['3','4','2'],answer:0,lesson:'list-add',inputs:{method:'appendList'},explanation:'Добавлен один объект list. Внешних элементов теперь три, хотя во вложенном списке находятся две вещи.'},
 {key:'pop',title:'08 · Изъять и получить обратно',question:'Что окажется в removed после items.pop()?',options:['None','Зонт','Число 2'],answer:1,lesson:'list-remove',explanation:'pop() удаляет последний элемент и возвращает его значение. removed связывается со строкой «Зонт».'},
 {key:'remove',title:'09 · Две одинаковые шляпы',question:'Что останется после remove("Шляпа") в описи Шляпа, Пальто, Шляпа?',options:['Только Пальто','Пальто, Шляпа; результат — Шляпа','Пальто, Шляпа; результат — None'],answer:2,lesson:'list-remove',inputs:{method:'remove',dataset:'duplicates'},explanation:'Удаляется только первое равное значение. Результат remove — None, а вторая Шляпа остаётся.'},
 {key:'index-error',title:'10 · Четвёртый номерок',question:'При длине 3 что произойдёт с items[3]?',options:['IndexError','Вернётся None','Вернётся третья вещь'],answer:0,lesson:'list-length',explanation:'Положительные индексы равны 0, 1, 2. len() не предотвращает ошибочное обращение по 3.'},
 {key:'value-error',title:'11 · Шарфа нет в описи',question:'Что произойдёт с remove("Шарф"), если такой вещи нет?',options:['IndexError','ValueError','Удалится последняя вещь'],answer:1,lesson:'list-remove',inputs:{method:'remove',value:'Шарф'},explanation:'remove ищет равное значение. При отсутствии возникает ValueError; этот список не меняется.'},
 {key:'length',title:'12 · Пустая ведомость',question:'Чему равен len([])?',options:['-1','Нет значения','0'],answer:2,lesson:'list-length',inputs:{dataset:'empty',count:'0',access:false},explanation:'У пустого списка длина 0. Это не означает, что ячейка 0 существует.'},
 {key:'slice',title:'13 · Частичная опись',question:'Что выдаст numbers[1:4] для 0,1,2,3,4,5?',options:['[1, 2, 3]','[1, 2, 3, 4]','[0, 1, 2, 3]'],answer:0,lesson:'list-slice',inputs:{start:'1',stop:'4'},explanation:'Начальная граница включена, конечная 4 исключена. Результат — новый список.'},
 {key:'alias',title:'14 · Второй комплект документов',question:'b = a; b.append(4). Изменится ли a?',options:['Нет, b — копия','Да, это тот же список','Возникнет ошибка'],answer:1,lesson:'list-relations',inputs:{variant:'alias'},explanation:'Оба имени указывают на один список. Изменение через b видно через a.'},
 {key:'loop',title:'15 · Обход гардероба',question:'Что печатает for item in items: print(item)?',options:['Индексы 0,1,2','Весь список трижды','Шляпа, Пальто, Зонт по одному'],answer:2,lesson:'list-relations',inputs:{variant:'for'},explanation:'Переменная item связывается с текущим элементом. Нужен enumerate(), если требуется ещё и индекс.'},
].map(t=>({...t,id:`list-task-${t.key}`}));
export const listTask=key=>listTasks.find(t=>t.key===key)??listTasks[0];
export function listInputs(id,input={}) {
  if(!input||typeof input!=='object')input={};
  return Object.fromEntries(listLessonById(id).controls.map(c=>{
    const x=input[c.key];if(c.kind==='checkbox')return [c.key,typeof x==='boolean'?x:c.value];
    const options=c.key==='task'?listTasks.map(t=>[t.key,t.title]):c.key==='answer'?[['',''],...listTask(input.task).options.map((s,i)=>[String(i),s])]:c.options;
    if(c.kind==='select')return [c.key,options.some(([k])=>k===x)?x:c.value];
    return [c.key,typeof x==='string'?Array.from(x).slice(0,c.kind==='text'?40:8).join(''):c.value];
  }));
}
export function listInputErrors(id,input={}) {
  const v=listInputs(id,input),errors={};
  const integer=(key,min,max,optional=false)=>{if(optional&&v[key]==='')return;if(!/^[+-]?\d+$/.test(v[key])||Number(v[key])<min||Number(v[key])>max)errors[key]=`Целое число от ${min} до ${max}${optional?' или пустое поле':''}.`;};
  if('count'in v&&v.dataset!=='empty')integer('count',0,8);
  if('index'in v&&!(id==='list-add'&&v.method!=='insert'||id==='list-remove'&&!['popIndex','del'].includes(v.method)||id==='list-length'&&!v.access))integer('index',-30,30);
  if(id==='list-slice')for(const key of ['start','stop','step'])integer(key,-50,50,true);
  const needsValue=id==='list-change'||id==='list-add'&&v.method!=='appendList'||id==='list-remove'&&v.method==='remove';
  if(needsValue&&v.valueType==='int')integer('value',-1000000,1000000);
  if(needsValue&&v.valueType==='bool'&&!['True','False'].includes(v.value))errors.value='Введите True или False с заглавной буквы.';
  if(id==='list-practice'&&!v.answer)errors.answer='Сначала выберите решение.';
  return errors;
}
function inventoryValues(v) {
  if(v.dataset==='empty')return [];
  const source=listDatasets[v.dataset],n=Number(v.count);
  return Array.from({length:n},(_,i)=>source[i]??(v.dataset==='numbers'?I(i):S(`Вещь ${i+1}`)));
}
function enteredValue(v) {
  return v.valueType==='list'?array([S('Перчатки'),S('Сумка')]):lit(v.valueType==='int'?I(v.value):v.valueType==='bool'?B(v.value==='True'):v.valueType==='NoneType'?NONE:S(v.value));
}
function expression(e) {
  if(e.kind==='value')return listRepr(e.value,{});
  if(e.kind==='list')return '['+e.items.map(expression).join(', ')+']';
  if(e.kind==='name')return e.name;
  if(e.kind==='index')return `${expression(e.target)}[${e.index}]`;
  if(e.kind==='slice')return `${expression(e.target)}[${e.start??''}:${e.stop??''}${e.step===null?'':':'+e.step}]`;
  if(e.kind==='len')return `len(${expression(e.target)})`;
  if(e.kind==='identity')return `${e.a} is ${e.b}`;
  return `${expression(e.target)}.${e.method}(${e.args.map(expression).join(', ')})`;
}
export function listProgram(id,input={}) {
  id=listLessonById(id).id;const v=listInputs(id,input),errors=listInputErrors(id,v);
  if(Object.keys(errors).some(k=>k!=='answer'))return null;
  if(id==='list-practice') {
    const task=listTask(v.task),p=listProgram(task.lesson,{...task.inputs,...task.variants?.[Number(v.answer)]});
    return {...p,scenarioId:p.id,id,inputs:v,practice:task};
  }
  let body=[],primary='items';
  if(id==='list-relations') {
    const x=v.variant;
    if(x==='for'||x==='enumerate')body=[assign('items',array(listDatasets.wardrobe)),{kind:'for',names:x==='for'?['item']:['index','item'],source:'items',enumerate:x==='enumerate'}];
    else {
      primary='a';body=[assign('a',x==='shallow'?array([[I(1),I(2)],[I(3)]]):array([1,2,3].map(I))),assign('b',x==='alias'?name('a'):x==='sliceCopy'?slice('a',null,null,null):call('a','copy'))];
      body.push(statement(call(x==='shallow'?at('b',0):'b','append',[lit(I(x==='shallow'?9:4))])),print('a'),print('b'),print({kind:'identity',a:'a',b:'b'}));
    }
  } else {
    body=[assign('items',array(inventoryValues(v)))];
    if(id==='list-intro')body.push(print('items'));
    else if(id==='list-index'||id==='list-negative')body.push(print(at('items',Number(v.index))));
    else if(id==='list-change')body.push({kind:'set',target:name('items'),index:Number(v.index),expr:enteredValue(v)},print('items'));
    else if(id==='list-add') {
      const method=v.method==='appendList'?'append':v.method,args=method==='insert'?[lit(I(v.index)),enteredValue(v)]:[v.method==='appendList'?array([S('Перчатки'),S('Сумка')]):enteredValue(v)];
      body.push(statement(call('items',method,args)),print('items'));
    } else if(id==='list-remove') {
      if(v.method==='del')body.push({kind:'del',target:name('items'),index:Number(v.index)},print('items'));
      else if(v.method==='remove')body.push(assign('result',call('items','remove',[enteredValue(v)])),print('result'),print('items'));
      else body.push(assign('removed',call('items','pop',v.method==='popIndex'?[lit(I(v.index))]:[])),print('removed'),print('items'));
    } else if(id==='list-length') {body.push(print({kind:'len',target:name('items')}));if(v.access)body.push(print(at('items',Number(v.index))));}
    else if(id==='list-slice')body.push(assign('selected',slice('items',...['start','stop','step'].map(k=>v[k]===''?null:Number(v[k])))),print('selected'));
  }
  const lines=[];
  for(const s of body) {
    s.line=lines.length+1;
    if(s.kind==='assign')lines.push(`${s.name} = ${expression(s.expr)}`);
    else if(s.kind==='print')lines.push(`print(${s.exprs.map(expression).join(', ')})`);
    else if(s.kind==='expression')lines.push(expression(s.expr));
    else if(s.kind==='set')lines.push(`${expression(s.target)}[${s.index}] = ${expression(s.expr)}`);
    else if(s.kind==='del')lines.push(`del ${expression(s.target)}[${s.index}]`);
    else {lines.push(`for ${s.names.join(', ')} in ${s.enumerate?'enumerate('+s.source+')':s.source}:`,`    print(${s.names.join(', ')})`);s.printLine=lines.length;}
  }
  return {id,inputs:v,primary,body,code:lines.join('\n')};
}
export function listCode(id,input={}) {
  if(id==='list-practice'&&listInputErrors(id,input).answer)return '# Театральный гардероб\n# Сначала выберите решение.\n# Затем проверим служебный сценарий.';
  return listProgram(id,input)?.code??'# Проверьте входные данные.';
}
export function simulateLists(id,input={}) {
  const errors=listInputErrors(id,input),p=listProgram(id,input);
  if(Object.keys(errors).length||!p)return {trace:[],errors,code:listCode(id,input)};
  const heap=Object.create(null),bindings=Object.create(null),trace=[],output=[];let serial=0,operation=null;
  const allocate=items=>{const ref='L'+(++serial);heap[ref]={items};return {type:'list',ref};};
  const error=(kind,message)=>{throw {listError:true,kind,message};};
  const object=v=>{if(v?.type!=='list')throw new Error('Unsupported receiver');return heap[v.ref];};
  const emit=(line,message,extra={})=>{trace.push({line,message,heap:structuredClone(heap),bindings:structuredClone(bindings),operation:operation?structuredClone(operation):null,checkpoint:true,...extra});};
  function equals(a,b) {
    if(a.type==='list'&&b.type==='list'){const x=object(a).items,y=object(b).items;return x.length===y.length&&x.every((v,i)=>equals(v,y[i]));}
    if(a.type==='list'||b.type==='list')return false;
    return compareValues(a,b,'==').value;
  }
  function evaluate(e) {
    if(e.kind==='value')return e.value;
    if(e.kind==='list'){const result=allocate([]);object(result).items=e.items.map(evaluate);return result;}
    if(e.kind==='name')return bindings[e.name];
    if(e.kind==='identity') {const result=B(bindings[e.a].ref===bindings[e.b].ref);operation={kind:'identity',actor:'index',expression:expression(e),returned:result};return result;}
    const receiver=evaluate(e.target),items=object(receiver).items;
    operation={kind:e.kind==='call'?e.method:e.kind,actor:e.kind==='len'?'len':e.kind==='call'?['pop','remove'].includes(e.method)?'pop':'append':'index',ref:receiver.ref,before:[...items],beforeHeap:structuredClone(heap),expression:expression(e)};
    if(e.kind==='len'){operation.returned=I(items.length);return operation.returned;}
    if(e.kind==='index') {
      const i=listIndex(e.index,items.length);operation.index=e.index;operation.selectedIndices=[i];
      if(i<0||i>=items.length)error('IndexError','list index out of range');
      operation.returned=items[i];return items[i];
    }
    if(e.kind==='slice') {
      const plan=sliceIndices(items.length,e.start,e.stop,e.step);if(plan.error)error(plan.error.kind,plan.error.message);
      operation.selectedIndices=plan.indices;operation.returned=allocate(plan.indices.map(i=>items[i]));return operation.returned;
    }
    const args=e.args.map(evaluate),method=e.method;
    // Arguments can contain new list expressions; retain the action for this call.
    operation={kind:method,actor:['pop','remove'].includes(method)?'pop':method==='copy'?'index':'append',ref:receiver.ref,before:[...items],beforeHeap:structuredClone(heap),expression:expression(e),addedIndices:[],removedIndices:[],shiftedIndices:[]};
    let returned=NONE;
    if(method==='append'){operation.addedIndices=[items.length];items.push(args[0]);}
    else if(method==='insert') {
      const position=Number(args[0].value),i=position<0?Math.max(0,items.length+position):Math.min(position,items.length);
      items.splice(i,0,args[1]);operation.addedIndices=[i];operation.shiftedIndices=items.map((_,j)=>j).filter(j=>j>i);
    } else if(method==='extend') {
      const v=args[0];let extra;
      if(v.type==='list')extra=[...object(v).items];else if(v.type==='str')extra=Array.from(v.value).map(S);else error('TypeError',`'${v.type}' object is not iterable`);
      operation.addedIndices=extra.map((_,i)=>items.length+i);items.push(...extra);
    } else if(method==='pop') {
      if(!items.length)error('IndexError','pop from empty list');
      const original=args.length?Number(args[0].value):-1,i=listIndex(original,items.length);operation.index=original;
      if(i<0||i>=items.length)error('IndexError','pop index out of range');
      returned=items.splice(i,1)[0];operation.removedIndices=[i];operation.shiftedIndices=items.map((_,j)=>j).filter(j=>j>=i);
    } else if(method==='remove') {
      const i=items.findIndex(v=>equals(v,args[0]));
      if(i<0)error('ValueError','list.remove(x): x not in list');
      items.splice(i,1);operation.removedIndices=[i];operation.shiftedIndices=items.map((_,j)=>j).filter(j=>j>=i);
    } else if(method==='copy')returned=allocate([...items]);
    else throw new Error('Unsupported method');
    operation.returned=returned;operation.after=[...items];return returned;
  }
  try {
    for(const s of p.body) {
      operation=null;
      if(s.kind==='assign') {
        const result=evaluate(s.expr);bindings[s.name]=result;
        if(!operation)operation={kind:s.expr.kind==='list'?'create':'bind',actor:s.expr.kind==='list'?'len':'index',ref:result.ref,name:s.name};
        emit(s.line,`${s.name} связано с ${listRepr(result,heap)} · ${result.type}.${result.ref?' Условный объект '+result.ref+'.':''}`);
      } else if(s.kind==='print') {
        const values=s.exprs.map(evaluate),text=values.map(v=>listPrint(v,heap)).join(' ');output.push(text);
        emit(s.line,'print() выводит представление значений. Это отдельное действие после изменения объекта или получения результата.',{output:text,printed:values});
      } else if(s.kind==='expression') {const result=evaluate(s.expr);emit(s.line,`${expression(s.expr)} изменяет существующий список. Результат вызова: ${listRepr(result,heap)} · ${result.type}.`);}
      else if(s.kind==='set'||s.kind==='del') {
        const receiver=evaluate(s.target),items=object(receiver).items,i=listIndex(s.index,items.length);
        const newValue=s.kind==='set'?evaluate(s.expr):null;
        operation={kind:s.kind,actor:s.kind==='set'?'index':'pop',ref:receiver.ref,index:s.index,before:[...items],beforeHeap:structuredClone(heap),hasReturn:false};
        if(i<0||i>=items.length)error('IndexError','list assignment index out of range');
        if(s.kind==='set'){items[i]=newValue;operation.changedIndices=[i];}
        else {items.splice(i,1);operation.removedIndices=[i];operation.shiftedIndices=items.map((_,j)=>j).filter(j=>j>=i);}
        operation.after=[...items];emit(s.line,s.kind==='set'?'Заменена ссылка в существующем списке. Сам объект списка прежний.':'Инструкция del удалила элемент. Возвращаемого значения у инструкции нет.');
      } else {
        const items=[...object(bindings[s.source]).items];emit(s.line,'for получает элементы списка по порядку.',{iteration:0,checkpoint:false});
        for(let i=0;i<items.length;i++) {
          if(s.enumerate)bindings[s.names[0]]=I(i);
          bindings[s.names.at(-1)]=items[i];operation={kind:'index',actor:'index',ref:bindings[s.source].ref,selectedIndices:[i],returned:items[i]};
          emit(s.line,`Итерация ${i+1}: имя элемента получает очередное значение.`,{iteration:i+1,checkpoint:false});
          const values=s.names.map(n=>bindings[n]),text=values.map(v=>listPrint(v,heap)).join(' ');output.push(text);
          emit(s.printLine,'Печатается текущий элемент, при enumerate — вместе с индексом.',{iteration:i+1,output:text,printed:values});
        }
        operation=null;emit(s.line,'Список исчерпан. Цикл завершён штатно.',{checkpoint:false});
      }
    }
    operation=null;emit(p.body.at(-1).kind==='for'?p.body.at(-1).line:p.body.at(-1).line,'Сценарий рассмотрен. Состояние объектов и результаты операций сохранены.',{termination:'normal',checkpoint:false});
  } catch(e) {
    if(!e.listError)throw e;
    if(operation)operation.error=true;
    const line=p.body.find(s=>s.line>(trace.at(-1)?.line??0))?.line??p.body.at(-1).line;
    emit(line,`${e.kind}: ${e.message}. Выполнение остановлено. В этом сценарии операция не изменила список и не создала имя результата.`,{error:{kind:e.kind,message:e.message},termination:'error',checkpoint:false});
  }
  if(p.practice&&trace.length)trace.at(-1).practice={id:p.practice.id,correct:Number(p.inputs.answer)===p.practice.answer,explanation:p.practice.explanation};
  return {trace,code:p.code,program:p,output,heap:structuredClone(heap),bindings:structuredClone(bindings),termination:trace.at(-1).termination,error:trace.at(-1).error??null};
}

export function initialListState(program) {
  const heap={},bindings={};let serial=0;
  function build(e){if(e.kind==='value')return e.value;const ref='L'+(++serial);heap[ref]={items:[]};heap[ref].items=e.items.map(build);return {type:'list',ref};}
  const first=program.body[0];bindings[first.name]=build(first.expr);return {heap,bindings};
}
export const listMethodTable=[
 ['append(x)','Добавляет один объект в конец','None'],['insert(i, x)','Вставляет один объект, сдвигая следующие','None'],['extend(iterable)','Добавляет элементы итерируемого объекта','None'],['pop()','Удаляет последний элемент','Удалённое значение'],['pop(i)','Удаляет по индексу','Удалённое значение'],['remove(x)','Удаляет первое равное значение','None'],['del items[i]','Инструкция удаления по индексу','Возвращаемого значения нет'],
];
const prediction=(n,lesson,title,inputs,options,answer,explanation,extra={})=>({id:`list-p${n}`,mode:'predict',lesson,title,inputs,options,answer,question:'Предскажите поведение показанного кода.',explanation,...extra});
const mistake=(n,lesson,title,code,fixed,question,options,answer,explanation)=>({id:`list-e${n}`,mode:'error',lesson,title,code,fixed,question,options,answer,explanation});
export const listExercises=[
 prediction(1,'list-intro','Разные типы под одной крышей',{dataset:'mixed',count:'4'},["['Шляпа', 15, True, None]",'TypeError','Четыре одинаковые строки'],0,'Список может хранить ссылки на объекты разных типов: str, int, bool и NoneType.'),
 prediction(2,'list-index','Первый номерок',{index:'0'},['Пальто','Шляпа','0'],1,'Индекс 0 указывает на первый элемент. Печатается его значение — строка «Шляпа».'),
 prediction(3,'list-negative','С конца тоже по порядку',{index:'-2'},['Шляпа','Зонт','Пальто'],2,'При длине 3 индекс -2 соответствует положительному индексу 1.'),
 prediction(4,'list-change','Новая вещь, прежняя опись',{index:'1',value:'Куртка'},["['Шляпа', 'Куртка', 'Зонт']","['Куртка', 'Пальто', 'Зонт']",'Создаётся отдельный список автоматически'],0,'Заменена ссылка в ячейке 1. Сам список остаётся тем же объектом.'),
 prediction(5,'list-add','Один вложенный список',{method:'appendList'},['Четыре элемента','Три элемента, последний — список','TypeError'],1,'append добавляет один объект. Два элемента внутри вложенного списка не увеличивают внешнюю длину на два.'),
 prediction(6,'list-remove','Результат извлечения',{method:'pop'},['None и пустой список','Число 2',"Зонт / ['Шляпа', 'Пальто']"],2,'pop() удаляет последний элемент и возвращает строку «Зонт», которая сохраняется в removed.'),
 prediction(7,'list-length','Три не значит третий индекс',{index:'3',access:true},['Сначала 3, затем IndexError','Сначала 3, затем Зонт','Сначала 2, затем None'],0,'len() возвращает количество 3. Положительный последний индекс — 2, поэтому items[3] ошибочно.'),
 prediction(8,'list-slice','Выдача через одну ячейку',{step:'2'},['[0, 1, 2]','[0, 2, 4]','[1, 3, 5]'],1,'Пропущенные границы берутся по умолчанию. С шагом 2 выбираются индексы 0, 2, 4.'),
 prediction(9,'list-relations','Копия хранит свои ячейки',{variant:'copy'},['Оба списка станут [1, 2, 3, 4]','Оба списка останутся [1, 2, 3]','a = [1, 2, 3], b = [1, 2, 3, 4], a is b → False'],2,'copy() создаёт новый внешний список. Добавление в b не меняет a; это разные объекты.'),
 prediction(10,'list-practice','Удаление без выдачи',{method:'remove',dataset:'duplicates'},["None / ['Пальто', 'Шляпа']","Шляпа / ['Пальто']",'Удаляются обе Шляпы'],0,'remove удаляет только первое равное значение и возвращает None.',{scenario:'list-remove'}),
 mistake(1,'list-intro','Список объявили строкой',"items = \"['Шляпа', 'Пальто']\"\nprint(type(items).__name__)","items = ['Шляпа', 'Пальто']\nprint(type(items).__name__)",'Нужен список. Почему type сообщает str?',['В списках запрещены строки','Внешние кавычки создают строку, их нужно убрать','Нужно заменить квадратные скобки круглыми'],1,'Кавычки вокруг всей записи создают один объект str. Литерал списка пишется без внешних кавычек.'),
 mistake(2,'list-index','Нумерация с единицы',"items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[1])","items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[0])",'Нужно получить Шляпу. Какой номер использовать?',['0','1','3'],0,'Первая позиция имеет индекс 0. По 1 находится Пальто.'),
 mistake(3,'list-negative','Ноль с минусом',"items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[-0])","items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[-1])",'Нужна последняя вещь. Почему получена первая?',['Нельзя использовать отрицательные индексы','Нужно -3','-0 равно 0; для последней нужен -1'],2,'-0 — то же целое число, что 0. Последний элемент получает отрицательный индекс -1.'),
 mistake(4,'list-change','Несуществующая ячейка',"items = ['Шляпа', 'Пальто', 'Зонт']\nitems[3] = 'Куртка'\nprint(items)","items = ['Шляпа', 'Пальто', 'Зонт']\nitems[2] = 'Куртка'\nprint(items)",'Нужно заменить Зонт. Почему возник IndexError?',['Индекс 3 отсутствует, последний — 2','Присваивание создаёт новый список','Список нельзя менять'],0,'Присваивание по индексу заменяет существующую ячейку. Для добавления нужен append или другой метод.'),
 mistake(5,'list-add','Результат метода приняли за опись',"items = ['Шляпа', 'Пальто']\nitems = items.append('Зонт')\nprint(items)","items = ['Шляпа', 'Пальто']\nitems.append('Зонт')\nprint(items)",'Почему имя items стало связано с None?',['append не изменяет список','append возвращает None; результат не нужно присваивать items','Нужно вызывать APPEND заглавными'],1,'append меняет исходный объект и возвращает None. Присваивание его результата отвязывает имя items от списка.'),
 mistake(6,'list-remove','Перепутали remove и извлечение',"items = ['Шляпа', 'Пальто', 'Зонт']\nremoved = items.remove('Зонт')\nprint(removed)","items = ['Шляпа', 'Пальто', 'Зонт']\nremoved = items.pop()\nprint(removed)",'Нужно изъять последний предмет и получить его значение. Что выбрать?',['del как функцию','len(items)','pop(): remove возвращает None'],2,'pop возвращает удалённый элемент. remove удаляет по значению, возвращая None. del — инструкция без результата.'),
 mistake(7,'list-length','Количество вместо последнего номера',"items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[len(items)])","items = ['Шляпа', 'Пальто', 'Зонт']\nprint(items[-1])",'Почему len() не помог получить последнюю вещь?',['Количество не является допустимым положительным индексом','len предотвращает все IndexError','Нужно индекс 3'],0,'При длине 3 последний положительный индекс — 2. В данном непустом списке можно использовать -1. Для пустого списка и -1 ошибочен.'),
 mistake(8,'list-slice','Срез без продвижения','numbers = [0, 1, 2, 3, 4, 5]\nprint(numbers[::0])','numbers = [0, 1, 2, 3, 4, 5]\nprint(numbers[::2])','Нужно взять элементы через один. Почему возникла ошибка?',['Нужно поменять список на строку','Нулевой шаг вызывает ValueError; нужен шаг 2','Срезы не поддерживают шаг'],1,'Шаг среза не может быть 0. [::2] выдаёт [0, 2, 4].'),
 mistake(9,'list-relations','Второе имя приняли за копию','a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)','a = [1, 2, 3]\nb = a.copy()\nb.append(4)\nprint(a)','Нужно, чтобы изменение b не меняло внешний список a. Как исправить?',['Присвоить b = a ещё раз','Использовать только другое имя','Создать поверхностную копию через a.copy()'],2,'b = a сохраняет общую ссылку. copy() создаёт отдельный внешний список; вложенные объекты при этом не копируются глубоко.'),
 mistake(10,'list-practice','Извлечение с пустого склада','items = []\nremoved = items.pop()\nprint(removed)','items = []\nif items:\n    removed = items.pop()\n    print(removed)\nelse:\n    print(\'Склад пуст\')','Почему pop() остановил программу?',['На пустом списке pop вызывает IndexError; нужна отдельная проверка','pop возвращает None на пустом списке','В [] есть ячейка 0'],0,'На пустом списке нечего извлекать. Проверка истинности списка — отдельное решение; len() сам по себе не защищает от ошибки.'),
];
