// Finite Python learning scenarios. Source is generated from these explicit trees.
import {py,literal} from './variables-model.js';
import {pythonTruthy,compareValues} from './comparisons-model.js';
const B=value=>py('bool',value), I=value=>py('int',String(value)), S=value=>py('str',value);
const atom=value=>({kind:'literal',value}), ref=name=>({kind:'ref',name});
const binary=(kind,a,b)=>({kind,a,b}), negate=a=>({kind:'not',a});
const group=a=>({kind:'group',a}), compare=(a,op,b)=>({kind:'compare',a,op,b});
const check=()=>({kind:'call'});
const f=(key,label,value,kind='checkbox',options)=>({key,label,value,kind,options});
const select=(key,label,value,options)=>f(key,label,value,'select',options);
const boolPair=()=>[f('a','Операнд a',true),f('b','Операнд b',false)];
const ops=[['and','and — оба условия'],['or','or — хотя бы одно'],['not','not — отрицание a']];
const values={zero:I(0),five:I(5),empty:S(''),cat:S('кот'),robot:S('робот'),none:py('NoneType',null),false:B(false),true:B(true),falseText:S('False'),zeroText:S('0')};
const valueOptions=Object.entries(values).map(([key,v])=>[key,`${literal(v)} · ${v.type}`]);
export const logicTasks=[
 {id:'l-pr-and',key:'and',title:'01 · Два обязательных документа',kind:'result',question:'Что напечатает True and False?',options:['True','False','None'],answer:'1',explanation:'and возвращает первый ложный операнд. Здесь это False; второго одобрения нет.',scenario:'l-operators',inputs:{a:true,b:false,op:'and'}},
 {id:'l-pr-or',key:'or',title:'02 · Достаточное основание',kind:'result',question:'Что напечатает False or True?',options:['False','True','None'],answer:'1',explanation:'Первый операнд ложный: or вычисляет и возвращает второй — True.',scenario:'l-operators',inputs:{a:false,b:true,op:'or'}},
 {id:'l-pr-not',key:'not',title:'03 · Определённое отрицание',kind:'result',question:'Чему равно not False?',options:['False','True','Случайный результат'],answer:'1',explanation:'not False всегда True типа bool. Никакой случайности в сомнениях робота.',scenario:'l-operators',inputs:{a:false,op:'not'}},
 {id:'l-pr-both',key:'both',title:'04 · Выберите обязательность',kind:'operator',question:'Доступ требует И совершеннолетия, И билета. Вставьте оператор между age >= 18 и has_ticket.',options:['and','or'],answer:'0',explanation:'Нужны оба условия, поэтому and. При age = 20 без билета доступ запрещён; or ошибочно разрешил бы его.'},
 {id:'l-pr-either',key:'either',title:'05 · Запасной документ',kind:'operator',question:'Достаточно совершеннолетия ИЛИ специального разрешения. Выберите оператор.',options:['and','or'],answer:'1',explanation:'Достаточно одного основания: or. При age = 16 и has_permission = True доступ разрешён.'},
 {id:'l-pr-range',key:'range',title:'06 · Исправьте диапазон',kind:'repair',question:'Нужно 18 <= age < 65. При age = 12 запись age >= 18 or age < 65 даёт True. Какая замена верна?',options:['age >= 18 and age < 65','age < 18 and age >= 65','age >= 18 or age < 65'],answer:'0',explanation:'Диапазон требует обеих границ одновременно. Для 12 первая проверка False, вторая не нужна.'},
 {id:'l-pr-negate',key:'negate',title:'07 · Уберите запрет',kind:'repair',question:'banned = False. Пропускаем только тех, у кого запрета нет. Как записать условие?',options:['banned','not banned','not not banned'],answer:'1',explanation:'not banned инвертирует истинность запрета. Когда запрета нет, результат True.'},
 {id:'l-pr-order',key:'order',title:'08 · Очерёдность проверки',kind:'order',question:'a = False, b = True, c = False. В каком порядке читаются имена в a or b and c?',options:['b, c, a: приоритет требует начать с and','a, b, c: слева направо, группировка a or (b and c)','Только a и c'],answer:'1',explanation:'Приоритет задаёт группировку, а не требует начать с правой части. Читается a; затем b and c: b и c.',scenario:'l-priority',inputs:{a:false,b:true,c:false,variant:'plain'}},
 {id:'l-pr-short-and',key:'short-and',title:'09 · Невызванная функция',kind:'short',question:'Вызовется ли check() в False and check()?',options:['Да, один раз','Нет, результат False','Нет, результат True'],answer:'1',explanation:'Первый операнд and ложный. Он и возвращается; check() пропущена и не печатает диагностическое сообщение.',scenario:'l-short',inputs:{a:false,b:true,op:'and'}},
 {id:'l-pr-short-or',key:'short-or',title:'10 · Уже достаточно',kind:'short',question:'Вызовется ли check() в True or check()?',options:['Нет, результат True','Да, один раз','Нет, результат False'],answer:'0',explanation:'Первый операнд or истинный. Он возвращается без вызова check().',scenario:'l-short',inputs:{a:true,b:false,op:'or'}},
 {id:'l-pr-operand',key:'operand',title:'11 · Вернулся объект',kind:'type',question:'Каковы значение и точный тип результата "кот" and "робот"?',options:['True · bool','"кот" · str','"робот" · str'],answer:'2',explanation:'Непустая строка "кот" истинна, поэтому and возвращает второй операнд — строку "робот", не bool.',scenario:'l-values',inputs:{variant:'custom',left:'cat',right:'robot',op:'and'}},
 {id:'l-pr-build',key:'build',title:'12 · Соберите условие',kind:'build',question:'Нужны возраст не меньше 18 И отсутствие запрета. Соберите выражение из трёх частей.',explanation:'age >= 18 and not banned. Сравнение связывается сильнее not, затем and. При age = 20 и banned = False допуск разрешён.'},
];
export const logicLessons=[
 {id:'l-intro',title:'Что такое логика',label:'Истина. Ложь. Служебная необходимость.',note:'True и False — два значения типа bool. Выражения помогают выбрать действие. Переключатели меняют именно bool, а не строки "True" и "False".',controls:boolPair()},
 {id:'l-operators',title:'Операторы and, or, not',label:'Три робота. Три регламента.',note:'Для bool: and требует оба True; or достаточно одного True. not всегда возвращает bool, противоположный истинности операнда. В not второй операнд не участвует. and/or не заменяются на &/|: побитовые операции вычисляют оба операнда и имеют другой приоритет.',controls:[...boolPair(),select('op','Оператор','and',ops)]},
 {id:'l-tables',title:'Таблицы истинности',label:'Все варианты внесены в протокол',note:'Выберите любую из десяти строк. Таблицы относятся к булевым операндам. and/or с произвольными объектами возвращают выбранный операнд — это отдельный урок.',controls:[...boolPair(),select('op','Оператор','and',ops)]},
 {id:'l-short',title:'Короткое замыкание',label:'Вторая проверка может не состояться',note:'and прекращает вычисление на первом falsy операнде; or — на первом truthy. Если второй операнд — вызов функции, пропускается весь вызов вместе с его побочными эффектами. Последний выбранный операнд не требует дополнительного преобразования в bool.',controls:[f('a','Первый операнд',false),select('op','Оператор','and',ops.slice(0,2)),f('b','check() возвращает',true)]},
 {id:'l-values',title:'Логические выражения',label:'Truthy — характеристика. True — значение.',note:'0, пустая строка и None ложны в условии, но это разные объекты. 5 и "кот" истинны, однако не равны True. Строки "False" и "0" тоже truthy. and/or возвращают один из операндов; not возвращает bool.',controls:[select('variant','Сценарий','bool',[['bool','bool(): пять значений'],['operands','and/or: три исходных операнда'],['custom','Сравнить свои операнды из списка']]),select('left','Левый объект','zero',valueOptions),select('op','Оператор','or',ops),select('right','Правый объект','five',valueOptions)]},
 {id:'l-priority',title:'Приоритет операций',label:'Группировка — по рангу. Чтение — по порядку.',note:'Среди логических операторов not связывается сильнее and, затем or. Это относительный список: сравнения связываются сильнее not. Скобки меняют группировку. Вычисление идёт слева направо с учётом короткого замыкания.',controls:[...boolPair(),f('c','Операнд c',false),select('variant','Выражение','both',[['both','Два выражения: без скобок и со скобками'],['plain','a or b and c'],['grouped','(a or b) and c'],['not','not a and b or c']])]},
 {id:'l-combine',title:'Комбинирование условий',label:'Пропуск оформляется по совокупности',note:'and: требуются возраст и билет. or: достаточно возраста или специального разрешения. not: нужны совершеннолетие и отсутствие запрета. if проверяет истинность результата; else получает оставшиеся случаи.',controls:[f('age','Возраст age','20','number'),f('ticket','Есть билет has_ticket',true),f('permission','Есть особое разрешение',false),f('banned','Есть запрет banned',false),select('op','Правило доступа','and',[['and','and — возраст и билет'],['or','or — возраст или разрешение'],['not','not — возраст и отсутствие запрета']])]},
 {id:'l-practice',title:'Практикум отдела логики',label:'Логическая комиссия',note:'Двенадцать дел: результаты, операторы, исправления, порядок чтения, короткое замыкание, возвращаемый объект и сборка выражения. Каждый неверный ответ сопровождается объяснением. Практикум завершается после всех двенадцати решений.',controls:[select('task','Дело комиссии','and',logicTasks.map(t=>[t.key,t.title])),select('answer','Ваше решение','',[]),select('partLeft','Первая часть','',[['','Выберите часть'],['adult','age >= 18'],['child','age < 18']]),select('partOp','Связка','',[['','Выберите оператор'],['and','and'],['or','or']]),select('partRight','Вторая часть','',[['','Выберите часть'],['safe','not banned'],['banned','banned']])]},
];
export const logicLessonById=id=>logicLessons.find(l=>l.id===id)??logicLessons[0];
export const logicDefaults=id=>Object.fromEntries(logicLessonById(id).controls.map(c=>[c.key,c.value]));
export const logicTask=key=>logicTasks.find(t=>t.key===key)??logicTasks[0];
export function logicInputs(id,input={}) {
  if(!input||typeof input!=='object')input={};
  const task=logicTask(input.task);
  return Object.fromEntries(logicLessonById(id).controls.map(c=>{
    const v=input[c.key];
    if(c.kind==='checkbox')return [c.key,typeof v==='boolean'?v:c.value];
    const options=c.key==='answer'?[['',''],...(task.options??[]).map((s,i)=>[String(i),s])]:c.options;
    if(c.kind==='select')return [c.key,options.some(([key])=>key===v)?v:c.value];
    return [c.key,typeof v==='string'?v.slice(0,20):c.value];
  }));
}
export function logicInputErrors(id,input={}) {
  const v=logicInputs(id,input),errors={};
  if(id==='l-combine'&&(!/^\d{1,3}$/.test(v.age)||Number(v.age)>120))errors.age='Введите целый возраст от 0 до 120.';
  if(id==='l-practice') {
    if(logicTask(v.task).kind==='build') {for(const key of ['partLeft','partOp','partRight'])if(!v[key])errors[key]='Выберите часть выражения.';}
    else if(!v.answer)errors.answer='Сначала выберите решение.';
  }
  return errors;
}
const ranks={literal:100,ref:100,call:100,bool:100,group:100,compare:40,not:30,and:20,or:10};
export function logicExpression(n,parent=0) {
  let code;
  if(n.kind==='literal')code=literal(n.value);
  else if(n.kind==='ref')code=n.name;
  else if(n.kind==='call')code='check()';
  else if(n.kind==='bool')code=`bool(${logicExpression(n.a)})`;
  else if(n.kind==='group')code=`(${logicExpression(n.a)})`;
  else if(n.kind==='not')code=`not ${logicExpression(n.a,ranks.not)}`;
  else code=`${logicExpression(n.a,ranks[n.kind])} ${n.kind==='compare'?n.op:n.kind} ${logicExpression(n.b,ranks[n.kind]+(n.kind==='compare'?1:0))}`;
  return ranks[n.kind]<parent?`(${code})`:code;
}
export function logicProgram(id,input={}) {
  id=logicLessonById(id).id;const v=logicInputs(id,input);
  if(id==='l-combine'&&logicInputErrors(id,v).age)return null;
  if(id==='l-practice')return practiceProgram(v);
  const lines=[],statements=[];
  const assign=(name,value)=>{lines.push(`${name} = ${literal(value)}`);statements.push({kind:'assign',name,value,line:lines.length});};
  const output=(expr)=>{if(statements.at(-1)?.kind==='assign')lines.push('');lines.push(`print(${logicExpression(expr)})`);statements.push({kind:'print',expr,line:lines.length});};
  let resultName=null,callReturn=B(true);
  if(['l-intro','l-operators','l-tables','l-priority'].includes(id)) {
    assign('a',B(v.a));assign('b',B(v.b));
    if(id==='l-priority') {
      assign('c',B(v.c));
      const plain=binary('or',ref('a'),binary('and',ref('b'),ref('c'))),grouped=binary('and',group(binary('or',ref('a'),ref('b'))),ref('c'));
      if(v.variant==='both'||v.variant==='plain')output(plain);
      if(v.variant==='both'||v.variant==='grouped')output(grouped);
      if(v.variant==='not')output(binary('or',binary('and',negate(ref('a')),ref('b')),ref('c')));
    } else if(id==='l-intro') {
      output(binary('and',ref('a'),ref('b')));output(binary('or',ref('a'),ref('b')));output(negate(ref('a')));output(negate(ref('b')));
    } else output(v.op==='not'?negate(ref('a')):binary(v.op,ref('a'),ref('b')));
  } else if(id==='l-short') {
    lines.push('def check():','    print("Вторая проверка")',`    return ${v.b?'True':'False'}`,'',`result = ${v.a?'True':'False'} ${v.op} check()`);
    statements.push({kind:'def',line:1},{kind:'assignExpr',name:'result',expr:binary(v.op,atom(B(v.a)),check()),line:5});
    resultName='result';callReturn=B(v.b);
  } else if(id==='l-values') {
    if(v.variant==='bool')for(const value of [I(0),I(5),S(''),S('кот'),py('NoneType',null)])output({kind:'bool',a:atom(value)});
    else if(v.variant==='operands') {output(binary('or',atom(I(0)),atom(I(10))));output(binary('and',atom(S('кот')),atom(S('робот'))));output(binary('or',atom(S('')),atom(S('значение'))));}
    else output(v.op==='not'?negate(atom(values[v.left])):binary(v.op,atom(values[v.left]),atom(values[v.right])));
  } else if(id==='l-combine') {
    assign('age',I(Number(v.age)));
    if(v.op==='and')assign('has_ticket',B(v.ticket));
    else if(v.op==='or')assign('has_permission',B(v.permission));
    else assign('banned',B(v.banned));
    const adult=compare(ref('age'),'>=',atom(I(18))),expr=binary(v.op==='or'?'or':'and',adult,v.op==='not'?negate(ref('banned')):ref(v.op==='and'?'has_ticket':'has_permission'));
    lines.push('',`if ${logicExpression(expr)}:`,'    print("Доступ разрешён")','else:','    print("Доступ запрещён")');
    statements.push({kind:'if',expr,line:4,yes:5,no:7});
  }
  return finalize({id,inputs:v,lines,statements,callReturn,resultName});
}
function practiceProgram(v) {
  const task=logicTask(v.task);let p;
  if(task.scenario)p=logicProgram(task.scenario,task.inputs);
  else {
    const lines=[],statements=[];
    const assign=(name,value)=>{lines.push(`${name} = ${literal(value)}`);statements.push({kind:'assign',name,value,line:lines.length});};
    let expr;
    if(task.key==='both'||task.key==='either') {
      const both=task.key==='both';assign('age',I(both?20:16));assign(both?'has_ticket':'has_permission',B(!both));
      expr=binary(task.options[Number(v.answer)]??'and',compare(ref('age'),'>=',atom(I(18))),ref(both?'has_ticket':'has_permission'));
    } else if(task.key==='range') {
      assign('age',I(12));
      expr=v.answer==='1'?binary('and',compare(ref('age'),'<',atom(I(18))),compare(ref('age'),'>=',atom(I(65)))):binary(v.answer==='2'?'or':'and',compare(ref('age'),'>=',atom(I(18))),compare(ref('age'),'<',atom(I(65))));
    } else if(task.key==='negate') {
      assign('banned',B(false));expr=v.answer==='0'?ref('banned'):v.answer==='2'?negate(negate(ref('banned'))):negate(ref('banned'));
    } else {
      assign('age',I(20));assign('banned',B(false));
      expr=binary(v.partOp||'and',compare(ref('age'),v.partLeft==='child'?'<':'>=',atom(I(18))),v.partRight==='banned'?ref('banned'):negate(ref('banned')));
    }
    lines.push('',`print(${logicExpression(expr)})`);statements.push({kind:'print',expr,line:lines.length});
    p=finalize({id:'l-practice',inputs:v,lines,statements,callReturn:B(true)});
  }
  return {...p,id:'l-practice',inputs:v,practice:task};
}
function finalize(p) {
  let serial=0;
  const visit=(n,line)=>{n.id=`n${++serial}`;n.line=line;if(n.a)visit(n.a,line);if(n.b)visit(n.b,line);};
  for(const s of p.statements)if(s.expr)visit(s.expr,s.line);
  return {...p,code:p.lines.join('\n')};
}
export function logicCode(id,input={}) {
  if(id==='l-practice'&&Object.keys(logicInputErrors(id,input)).length)return '# Логическая комиссия\n# Сначала выберите решение или соберите выражение.\n# Затем проверим выбранный вариант по шагам.';
  return logicProgram(id,input)?.code??'# Исправьте входные данные перед запуском.';
}
export const logicChildren=n=>[n.a,n.b].filter(Boolean);
export function simulateLogic(id,input={}) {
  const program=logicProgram(id,input),errors=logicInputErrors(id,input);
  if(!program||Object.keys(errors).length)return {trace:[],errors,code:logicCode(id,input)};
  const trace=[],bindings=Object.create(null),nodeStates={},reads=[],events=[];let calls=0,result=null;
  const add=(line,message,extra={})=>{trace.push({line,message,bindings:{...bindings},nodes:structuredClone(nodeStates),reads:[...reads],calls,events:structuredClone(events),...extra});};
  const skip=(node)=>{nodeStates[node.id]={phase:'skipped'};for(const child of logicChildren(node))skip(child);};
  function evaluate(n,line) {
    const expression=logicExpression(n),actor=['and','or','not'].includes(n.kind)?n.kind:null;
    nodeStates[n.id]={phase:'active'};
    if(actor)add(line,`Оператор ${actor}: начинаем с ${logicExpression(n.a)}.`,{actor,state:'checking',expression,rootId:n.id});
    let value;
    if(n.kind==='literal')value=n.value;
    else if(n.kind==='ref') {value=bindings[n.name];reads.push(n.name);}
    else if(n.kind==='group')value=evaluate(n.a,line);
    else if(n.kind==='call') {
      calls++;add(2,'check() вызвана: выполняется диагностический print().',{output:'Вторая проверка',expression});
      value=program.callReturn;add(3,`check() возвращает ${literal(value)}.`,{expression,value});
    } else if(n.kind==='compare') {
      const a=evaluate(n.a,line),b=evaluate(n.b,line);value=B(compareValues(a,b,n.op).value);
    } else if(n.kind==='bool'||n.kind==='not') {
      const a=evaluate(n.a,line);value=B(n.kind==='not'?!pythonTruthy(a):pythonTruthy(a));
    } else {
      const a=evaluate(n.a,line),truth=pythonTruthy(a),stop=n.kind==='and'?!truth:truth;
      events.push({kind:'truth',expression:logicExpression(n.a),truth,operator:n.kind});
      add(line,`${logicExpression(n.a)} → ${literal(a)} (${a.type}), истинность ${truth?'True':'False'}. ${stop?'Второй операнд не нужен.':'Теперь нужен второй операнд.'}`,{actor,state:'checking',expression,rootId:n.id});
      if(stop) {
        skip(n.b);events.push({kind:'skip',expression:logicExpression(n.b),operator:n.kind});
        add(line,`${logicExpression(n.b)} не вычисляется: короткое замыкание ${n.kind}. Возвращается первый операнд.`,{actor,state:'checking',expression,rootId:n.id});value=a;
      } else value=evaluate(n.b,line);
    }
    nodeStates[n.id]={phase:'evaluated',value};
    events.push({kind:'value',expression,value,operator:actor});
    add(line,`${expression} → ${literal(value)} · ${value.type}.${actor==='not'?' not всегда возвращает bool.':actor==='and'||actor==='or'?' Возвращён исходный операнд.':''}`,{actor,state:pythonTruthy(value)?'success':'rejected',expression,value,rootId:n.id});
    return value;
  }
  for(const s of program.statements) {
    if(s.kind==='assign') {bindings[s.name]=s.value;add(s.line,`${s.name} получает ${literal(s.value)} · ${s.value.type}.`);}
    else if(s.kind==='def')add(s.line,'Функция check определена. Её тело ещё не выполнялось.');
    else {
      result=evaluate(s.expr,s.line);
      if(s.kind==='assignExpr') {bindings[s.name]=result;add(s.line,`Имя ${s.name} связано с ${literal(result)} · ${result.type}. Вызовов check(): ${calls}.`,{returned:result});}
      else if(s.kind==='if') {
        const allowed=pythonTruthy(result);add(s.line,`Условие if ${allowed?'истинно: выбирается его блок':'ложно: выбирается else'}.`,{returned:result});
        add(allowed?s.yes:s.no,`Выполняется только выбранный print().`,{output:allowed?'Доступ разрешён':'Доступ запрещён',printed:S(allowed?'Доступ разрешён':'Доступ запрещён'),returned:result});
      } else add(s.line,`print() выводит ${literal(result)}. Тип результата выражения — ${result.type}; сам print() возвращает None.`,{output:result.type==='str'?result.value:literal(result),printed:result,returned:result});
    }
  }
  if(program.practice&&trace.length) {
    const t=program.practice,v=program.inputs;
    const correct=t.kind==='build'?v.partLeft==='adult'&&v.partOp==='and'&&v.partRight==='safe':v.answer===t.answer;
    trace.at(-1).practice={id:t.id,correct,explanation:t.explanation};
  }
  return {trace,code:program.code,program,result,reads,calls};
}
const predict=(i,lesson,title,inputs,options,answer,explanation)=>({id:`l-p${i}`,mode:'predict',lesson,title,question:'Каков результат показанного кода?',inputs,options,answer,explanation});
const error=(i,lesson,title,code,fixed,question,options,answer,explanation)=>({id:`l-e${i}`,mode:'error',lesson,title,code,fixed,question,options,answer,explanation});
export const logicExercises=[
 predict(1,'l-intro','Четыре решения',{a:true,b:false},['False / True / False / True','True / False / True / False','False / False / True / True'],0,'True and False → False; True or False → True; not True → False; not False → True.'),
 predict(2,'l-operators','Одного достаточно',{a:false,b:true,op:'or'},['False','True','None'],1,'Первый операнд False, поэтому or вычисляет и возвращает второй: True.'),
 predict(3,'l-tables','Ни одного согласования',{a:false,b:false,op:'and'},['True','None','False'],2,'and останавливается на первом False. Второй операнд не вычисляется.'),
 predict(4,'l-short','Дежурный не вызван',{a:true,b:false,op:'or'},['Вывода нет; result = True, вызовов 0','Вторая проверка; result = False','Вывода нет; result = False'],0,'True достаточно для or. check() не вызвана: диагностического вывода нет, result — True.'),
 predict(5,'l-values','Объекты остаются собой',{variant:'operands'},['True / True / True','10 / робот / значение','0 / кот / пустая строка'],1,'0 or 10 возвращает int 10; "кот" and "робот" — str "робот"; "" or "значение" — str "значение".'),
 predict(6,'l-priority','Скобки меняют допуск',{a:true,b:false,c:false,variant:'both'},['True / True','False / False','True / False'],2,'Без скобок True or (False and False) сразу возвращает True. В (True or False) and False требуется c, результат False.'),
 predict(7,'l-combine','Билет отсутствует',{age:'20',ticket:false,op:'and'},['Доступ запрещён','Доступ разрешён','Ничего не выведено'],0,'age >= 18 истинно, но has_ticket ложно: and возвращает False и выбирается else.'),
 {...predict(8,'l-practice','Строка против отрицания',{variant:'custom',left:'falseText',op:'not'},['False · bool','True · bool','"False" · str'],0,'Строка "False" непустая, поэтому truthy. not возвращает False типа bool.'),scenario:'l-values'},
 error(1,'l-intro','Строка с названием истины','a = "False"\nif a:\n    print("Допуск")','a = False\nif a:\n    print("Допуск")','Нужен логический False и отсутствие допуска. Почему исходный код печатает «Допуск»?',['Python не распознаёт слово False','Непустая строка truthy; нужен bool False','if всегда выбирает свой блок'],1,'"False" — строка, и она truthy. False без кавычек — значение bool; с ним блок пропускается.'),
 error(2,'l-operators','Два знака из другого языка','a = True\nb = False\nprint(a && b)','a = True\nb = False\nprint(a and b)','Как заменить недопустимый в Python оператор &&?',['На and','На & во всех случаях','На AND'],0,'Логический оператор Python пишется and. && вызывает SyntaxError; & — отдельный побитовый оператор без короткого замыкания.'),
 error(3,'l-tables','Слишком лёгкий допуск','a = True\nb = False\nprint(a or b)','a = True\nb = False\nprint(a and b)','По регламенту нужны оба True. Почему исходное условие пропускает дело?',['or проверяет ложность','Нужен not a','Нужен and: or достаточно одного True'],2,'Для обоих обязательных bool используется and. При True и False он возвращает False.'),
 error(4,'l-short','Опасная подмена','def check():\n    print("Вторая проверка")\n    return True\n\nresult = False & check()','def check():\n    print("Вторая проверка")\n    return True\n\nresult = False and check()','Нужно пропустить check() при False слева. Почему & не подходит?',['& вычисляет оба операнда; нужен and','& — другое написание and','and тоже всегда вызывает check()'],0,'& выполняет побитовое И и вычисляет оба операнда. Даже с bool результат может совпасть, но побочный эффект check() останется.'),
 error(5,'l-values','Не тот тип отчёта','result = "кот" and "робот"\nprint(type(result))','result = bool("кот" and "робот")\nprint(type(result))','Для отчёта нужен bool. Почему исходный result имеет тип str?',['Строки нельзя использовать в and','and возвращает операнд; нужен явный bool()','Тип зависит от случайности'],1,'Обе строки truthy; and возвращает вторую строку. Явный bool() преобразует её истинность в True типа bool.'),
 error(6,'l-priority','Неучтённая группировка','a = True\nb = False\nc = False\nprint(a or b and c)','a = True\nb = False\nc = False\nprint((a or b) and c)','Условие c обязательно. Как обеспечить это для всей альтернативы a or b?',['Заменить or на |','Поставить скобки вокруг a or b','Удалить c'],1,'and связывается сильнее or. Скобки заставляют применить and c к результату всей альтернативы.'),
 error(7,'l-combine','Возраст ИЛИ билет','age = 20\nhas_ticket = False\nif age >= 18 or has_ticket:\n    print("Доступ разрешён")','age = 20\nhas_ticket = False\nif age >= 18 and has_ticket:\n    print("Доступ разрешён")','Требуются и возраст, и билет. В чём логическая ошибка?',['Возраст должен быть строкой','Нужно == вместо >=','or следует заменить на and'],2,'or разрешает доступ по одному возрасту. and проверит билет после истинного сравнения возраста и не выполнит print().'),
 error(8,'l-practice','Инверсия без случайности','banned = False\nallowed = banned\nprint(allowed)','banned = False\nallowed = not banned\nprint(allowed)','allowed должно означать отсутствие запрета. Как исправить связь?',['allowed = not banned','allowed = banned or False','allowed = bool(banned)'],0,'not banned определённо меняет False на True. Копирование banned оставляет противоположный смысл.'),
];
