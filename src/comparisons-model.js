// Explicit expression trees for the comparison department; no source-code evaluator.
import { py, literal, pyString } from './variables-model.js';
export const comparisonOperators = ['==','!=','>','<','>=','<='];
const numeric = new Set(['int','float','bool']);
const integer = x => py('int',BigInt(x).toString());
const boolean = x => py('bool',x);
const string = x => py('str',x);
const numericValue = o => o.type==='int'?BigInt(o.value):o.type==='bool'?(o.value?1n:0n):o.value;
export const pythonTruthy = o => o.type==='NoneType'?false:o.type==='str'?o.value.length>0:o.type==='int'?BigInt(o.value)!==0n:o.type==='bool'?o.value:o.value!==0;
export function stringDifference(a,b) {
  const left=Array.from(a),right=Array.from(b),limit=Math.min(left.length,right.length);
  let index=0;while(index<limit&&left[index]===right[index])index++;
  return {left,right,index,equal:index===left.length&&index===right.length,prefix:index===limit&&left.length!==right.length,leftCode:left[index]?.codePointAt(0)??null,rightCode:right[index]?.codePointAt(0)??null};
}
function numericEqual(a,b) {
  const x=numericValue(a),y=numericValue(b);
  if(typeof x===typeof y)return x===y;
  const n=typeof x==='number'?x:y,i=typeof x==='bigint'?x:y;
  return Number.isInteger(n)&&Number.isFinite(n)&&BigInt(n)===i;
}
export function compareValues(a,b,op) {
  if(!comparisonOperators.includes(op))throw new RangeError('Оператор не поддерживается.');
  let equal;
  if(numeric.has(a.type)&&numeric.has(b.type))equal=numericEqual(a,b);
  else equal=a.type===b.type&&(a.type==='NoneType'||a.value===b.value);
  if(op==='=='||op==='!=')return {value:op==='=='?equal:!equal,difference:a.type==='str'&&b.type==='str'?stringDifference(a.value,b.value):null};
  let order;
  if(numeric.has(a.type)&&numeric.has(b.type)) {
    const x=numericValue(a),y=numericValue(b);if(typeof x==='number'&&Number.isNaN(x)||typeof y==='number'&&Number.isNaN(y))return {value:false,difference:null};order=x<y?-1:x>y?1:0;
  } else if(a.type==='str'&&b.type==='str') {
    const diff=stringDifference(a.value,b.value);
    order=diff.equal?0:diff.prefix?(diff.left.length<diff.right.length?-1:1):(diff.leftCode<diff.rightCode?-1:1);
  } else return {error:{kind:'TypeError',message:`'${op}' not supported between instances of '${a.type}' and '${b.type}'`}};
  return {value:op==='<'?order<0:op==='>'?order>0:op==='<='?order<=0:order>=0,difference:a.type==='str'&&b.type==='str'?stringDifference(a.value,b.value):null};
}
const field=(key,label,value,kind='text',extra={})=>({key,label,value,kind,...extra});
const number=(key,label,value)=>field(key,label,String(value),'number');
const select=(key,label,value,options)=>field(key,label,value,'select',{options});
const ops=()=>select('op','Оператор сравнения','>',comparisonOperators.map(op=>[op,op]));
const pair=(a=10,b=5)=>[number('a','Значение a',a),number('b','Значение b',b),ops()];
const typeOptions=[['int','int — целое'],['float','float — дробное'],['str','str — строка'],['bool','bool — логическое'],['NoneType','NoneType — None']];
export const comparisonLessons=[
 {id:'c-intro',title:'Что такое сравнение',label:'Десять больше пяти. Никакой драмы.',note:'Для показанных встроенных типов обычное сравнение возвращает True или False типа bool. False — корректный результат, а не ошибка выполнения. Пользовательские классы могут определять своё поведение сравнений.',controls:pair()},
 {id:'c-operators',title:'Операторы сравнения',label:'Шесть операторов. Один регламент.',note:'== проверяет равенство значений, != — неравенство. > и < строгие; >= и <= включают равенство. Один знак = выполняет присваивание и не заменяет ==.',controls:[number('a','Значение a',5),number('b','Значение b',5),select('op','Оператор сравнения','>=',comparisonOperators.map(op=>[op,op]))]},
 {id:'c-numbers',title:'Сравнение чисел',label:'Отрицательные тоже состоят на учёте',note:'int и float можно сравнивать численно. Двоичные float не всегда точно представляют десятичные дроби: 0.1 + 0.2 == 0.3 даёт False. Для приблизительного сравнения выбирают подходящие rel_tol и abs_tol в math.isclose(), а не произвольно округляют все числа.',controls:[...pair(-2,0),field('precision','Проверить точность: 0.1 + 0.2',false,'checkbox')]},
 {id:'c-strings',title:'Сравнение строк',label:'Порядок символов установлен',note:'Строки сравниваются лексикографически по числовым кодовым точкам Unicode, с учётом регистра. Решает первая различающаяся кодовая точка; если одна строка — префикс другой, короткая меньше. Это не словарная сортировка человеческого языка, и нормализация автоматически не выполняется.',controls:[field('a','Строка a','cat'),field('b','Строка b','Cat'),select('op','Оператор сравнения','==',comparisonOperators.map(op=>[op,op]))]},
 {id:'c-types',title:'Сравнение разных типов',label:'Внешне похоже. По документам — нет.',note:'5 == "5" — False, 5 == 5.0 — True. Упорядоченное сравнение числа и строки вызывает TypeError. True == 1 и False == 0 истинны: bool — подкласс int. == сравнивает значения; is проверяет тождественность объекта и не служит заменой ==.',controls:[select('at','Тип a','int',typeOptions),field('a','Значение a','5'),select('bt','Тип b','str',typeOptions),field('b','Значение b','5'),select('op','Оператор сравнения','==',comparisonOperators.map(op=>[op,op]))]},
 {id:'c-chain',title:'Цепочки сравнений',label:'Одна цепочка. Без повторного вызова.',note:'В 18 <= age < 65 сначала проверяется 18 <= age. Если это False, age < 65 не проверяется. Средний операнд age вычисляется один раз и используется в обеих проверках, в отличие от самостоятельной повторной записи выражения.',controls:[number('age','Возраст age',20),number('lower','Нижняя граница включительно',18),number('upper','Верхняя граница исключительно',65)]},
 {id:'c-logic',title:'Логика сравнений',label:'Сначала порядок. Потом выводы.',note:'Сравнения связываются сильнее, чем not; затем идут and и or. Скобки меняют группировку. and и or вычисляют операнды слева направо с коротким замыканием и возвращают выбранный операнд. Только not всегда возвращает bool.',controls:[number('a','Значение a',10),number('b','Значение b',5),select('variant','Логическое выражение','and',[['and','a > 0 and b < 10'],['or','a > 0 or b < 10'],['not','not (a == b)'],['precedence','a > 0 or b > 0 and a < b'],['grouped','(a > 0 or b > 0) and a < b'],['operands','and / or возвращают операнд']])]},
 {id:'c-practice',title:'Практикум отдела сравнений',label:'Комиссия по сравнению',note:'Пять дел: числа, строки, несовместимые типы, диапазон и приоритет операций. Сначала выберите ожидаемый результат, затем запустите проверку. Урок завершается после всех пяти верных решений.',controls:[select('task','Дело комиссии','number',[['number','01 — Какое число больше'],['strings','02 — Равны ли строки'],['types','03 — Ошибка разных типов'],['range','04 — Входит ли в диапазон'],['logic','05 — Порядок нескольких сравнений']]),number('age','Возраст в деле о диапазоне',20),select('answer','Ваш вердикт','',[['','Выберите вердикт'],['True','True'],['False','False'],['TypeError','TypeError']])]},
];
export const comparisonLessonById=id=>comparisonLessons.find(l=>l.id===id)??comparisonLessons[0];
export const comparisonDefaults=id=>Object.fromEntries(comparisonLessonById(id).controls.map(f=>[f.key,f.value]));
export function comparisonInputs(id,input={}) {
  if(!input||typeof input!=='object')input={};
  return Object.fromEntries(comparisonLessonById(id).controls.map(f=>{
    const value=input[f.key];
    if(f.kind==='checkbox')return [f.key,typeof value==='boolean'?value:f.value];
    if(f.kind==='select')return [f.key,f.options.some(([v])=>v===value)?value:f.value];
    return [f.key,typeof value==='string'?Array.from(value).slice(0,f.kind==='number'?40:48).join(''):f.value];
  }));
}
function parseNumeric(value,type='auto') {
  const pattern=type==='int'?/^[+-]?\d+$/:/^[+-]?\d+(?:\.\d{1,6})?$/;
  if(!pattern.test(value)||Math.abs(Number(value))>1000000)return null;
  return type==='int'||(type==='auto'&&!value.includes('.'))?integer(value):py('float',Number(value));
}
function parseTyped(type,text) {
  if(type==='NoneType')return py('NoneType',null);
  if(type==='str')return string(text);
  if(type==='bool')return text==='True'?boolean(true):text==='False'?boolean(false):null;
  return parseNumeric(text,type);
}
export function comparisonInputErrors(id,input={}) {
  const v=comparisonInputs(id,input),errors={};
  for(const f of comparisonLessonById(id).controls) {
    if(id==='c-numbers'&&v.precision&&f.key!=='precision')continue;
    if(id==='c-logic'&&v.variant==='operands'&&f.kind==='number')continue;
    if(id==='c-practice'&&f.key==='age'&&v.task!=='range')continue;
    if(f.kind==='number'&&!parseNumeric(v[f.key]))errors[f.key]='Число от −1 000 000 до 1 000 000, не более 6 знаков после точки.';
  }
  if(id==='c-types')for(const [key,type]of[['a',v.at],['b',v.bt]])if(!parseTyped(type,v[key]))errors[key]=type==='bool'?'Введите True или False с заглавной буквы.':'Введите число выбранного типа в учебном диапазоне.';
  if(id==='c-chain'||id==='c-practice'&&v.task==='range')for(const key of id==='c-chain'?['age','lower','upper']:['age'])if(!parseNumeric(v[key],'int'))errors[key]='Для этого примера нужно целое число от −1 000 000 до 1 000 000.';
  if(id==='c-practice'&&!v.answer)errors.answer='Выберите вердикт до запуска.';
  return errors;
}
const atom=value=>({kind:'literal',value});
const ref=name=>({kind:'ref',name});
const cmp=(a,op,b)=>({kind:'compare',a,op,b});
const logic=(kind,a,b)=>({kind,a,b});
const chain=(age,lower,upper)=>({kind:'chain',operands:[atom(integer(lower)),ref(age),atom(integer(upper))],ops:['<=','<']});
const precedence={literal:100,ref:100,group:100,isclose:100,add:60,compare:40,chain:40,not:30,and:20,or:10};
export function expressionCode(node,parent=0) {
  let code;
  if(node.kind==='literal')code=String(literal(node.value));
  else if(node.kind==='ref')code=node.name;
  else if(node.kind==='group')code=`(${expressionCode(node.a)})`;
  else if(node.kind==='chain')code=node.operands.map((n,i)=>`${i?' '+node.ops[i-1]+' ':''}${expressionCode(n,41)}`).join('');
  else if(node.kind==='not')code=`not ${expressionCode(node.a,30)}`;
  else if(node.kind==='isclose')code=`math.isclose(${expressionCode(node.a)}, ${expressionCode(node.b)})`;
  else code=`${expressionCode(node.a,precedence[node.kind])} ${node.kind==='compare'?node.op:node.kind==='add'?'+':node.kind} ${expressionCode(node.b,precedence[node.kind]+(node.kind==='compare'?1:0))}`;
  return precedence[node.kind]<parent?`(${code})`:code;
}
export const comparisonTasks=[
 {id:'c-pr-number',key:'number',question:'В ведомости a = 10, b = 5. Верно ли a > b?'},
 {id:'c-pr-strings',key:'strings',question:'Комиссия получила строки "cat" и "Cat". Равны ли они без дополнительных преобразований?'},
 {id:'c-pr-types',key:'types',question:'Можно ли получить True или False при 5 < "5", или выполнение остановится с TypeError?'},
 {id:'c-pr-range',key:'range',question:'Проверьте, входит ли указанный возраст в диапазон 18 включительно и 65 исключительно.'},
 {id:'c-pr-logic',key:'logic',question:'a = 10, b = 5. Сначала разберите приоритет and и or, затем вынесите вердикт по коду.'},
];
export function comparisonProgram(id,input={}) {
  id=comparisonLessonById(id).id;
  const v=comparisonInputs(id,input),errors=comparisonInputErrors(id,v);
  if(Object.keys(errors).some(key=>key!=='answer'))return null;
  const statements=[],lines=[];
  const assign=(name,value)=>{lines.push(`${name} = ${literal(value)}`);statements.push({kind:'assign',name,value,line:lines.length});};
  const print=expr=>{if(statements.at(-1)?.kind==='assign')lines.push('');lines.push(`print(${expressionCode(expr)})`);statements.push({kind:'print',expr,line:lines.length});};
  let visual={kind:'numbers'},expression;
  if(id==='c-chain'||id==='c-practice'&&v.task==='range') {
    const lower=id==='c-chain'?v.lower:'18',upper=id==='c-chain'?v.upper:'65';
    assign('age',parseNumeric(v.age,'int'));expression=chain('age',lower,upper);print(expression);visual={kind:'chain',age:integer(v.age),lower:integer(lower),upper:integer(upper)};
  } else if(id==='c-numbers'&&v.precision) {
    lines.push('import math','');statements.push({kind:'import',line:1});
    const sum={kind:'add',a:atom(py('float',0.1)),b:atom(py('float',0.2))};
    print(sum);print(cmp(sum,'==',atom(py('float',0.3))));print({kind:'isclose',a:sum,b:atom(py('float',0.3))});
    visual={kind:'precision'};
  } else if(id==='c-logic'||id==='c-practice'&&v.task==='logic') {
    const variant=id==='c-practice'?'precedence':v.variant;
    if(variant==='operands') {
      assign('a',string('готово'));assign('b',integer(0));print(logic('or',ref('a'),ref('b')));print(logic('and',ref('b'),atom(string('дальше'))));
      visual={kind:'logic',variant};
    } else {
      assign('a',parseNumeric(id==='c-practice'?'10':v.a));assign('b',parseNumeric(id==='c-practice'?'5':v.b));
      const aPositive=cmp(ref('a'),'>',atom(integer(0))),bPositive=cmp(ref('b'),'>',atom(integer(0))),aLessB=cmp(ref('a'),'<',ref('b'));
      expression=variant==='and'?logic('and',aPositive,cmp(ref('b'),'<',atom(integer(10)))):variant==='or'?logic('or',aPositive,cmp(ref('b'),'<',atom(integer(10)))):variant==='not'?{kind:'not',a:{kind:'group',a:cmp(ref('a'),'==',ref('b'))}}:variant==='grouped'?logic('and',{kind:'group',a:logic('or',aPositive,bPositive)},aLessB):logic('or',aPositive,logic('and',bPositive,aLessB));
      print(expression);visual={kind:'logic',variant};
    }
  } else {
    let a,b,op;
    if(id==='c-strings'){a=string(v.a);b=string(v.b);op=v.op;visual.kind='strings';}
    else if(id==='c-types'){a=parseTyped(v.at,v.a);b=parseTyped(v.bt,v.b);op=v.op;visual.kind='mixed';}
    else if(id==='c-practice') {
      if(v.task==='strings'){a=string('cat');b=string('Cat');op='==';visual.kind='strings';}
      else if(v.task==='types'){a=integer(5);b=string('5');op='<';visual.kind='mixed';}
      else{a=integer(10);b=integer(5);op='>';}
    } else {a=parseNumeric(v.a);b=parseNumeric(v.b);op=v.op;}
    assign('a',a);assign('b',b);expression=cmp(ref('a'),op,ref('b'));print(expression);visual={...visual,a,b,op};
  }
  return {code:lines.join('\n'),statements,visual,inputs:v,id};
}
export function comparisonCode(id,input={}) {return comparisonProgram(id,input)?.code??'# Исправьте входные данные перед запуском.';}
const actorFor=(a,b,op)=>a.type==='str'&&b.type==='str'?'string':op==='=='||op==='!='?'equality':'number';
function comparisonExplanation(a,b,op,result,difference) {
  if(a.type==='str'&&b.type==='str') {
    if(difference.equal)return 'Обе строки имеют одинаковую последовательность кодовых точек Unicode. '+`${pyString(a.value)} ${op} ${pyString(b.value)} → ${result?'True':'False'}.`;
    if(difference.prefix)return `Совпавшая часть — префикс. Более короткая строка меньше. ${pyString(a.value)} ${op} ${pyString(b.value)} → ${result?'True':'False'}.`;
    return `Первая различающаяся позиция ${difference.index+1}: U+${difference.leftCode.toString(16).toUpperCase().padStart(4,'0')} (${difference.leftCode}) и U+${difference.rightCode.toString(16).toUpperCase().padStart(4,'0')} (${difference.rightCode}). Регистр и кодовые точки учитываются; ${op} даёт ${result?'True':'False'}.`;
  }
  if(numeric.has(a.type)&&numeric.has(b.type))return `${literal(a)} (${a.type}) ${op} ${literal(b)} (${b.type}) → ${result?'True':'False'}. Числовые типы сравниваются по числовому значению.${a.type==='bool'||b.type==='bool'?' bool — подкласс int; True соответствует 1, False — 0.':''}`;
  return `Сравнение значений ${literal(a)} (${a.type}) ${op} ${literal(b)} (${b.type}) → ${result?'True':'False'}. Автоматического преобразования строки в число здесь нет.`;
}
export function simulateComparisons(id,input={}) {
  id=comparisonLessonById(id).id;
  const errors=comparisonInputErrors(id,input);
  if(Object.keys(errors).length)throw new RangeError(Object.values(errors)[0]);
  const program=comparisonProgram(id,input),trace=[],output=[],ledger=[],skipped=[],readLog=[],reads={},bindings=Object.create(null);
  const copy=x=>JSON.parse(JSON.stringify(x));
  let error=null,lastValue=null;
  const add=(line,actor,message,extra={})=>trace.push({line,actor,state:'success',message,reads:{...reads},readLog:[...readLog],ledger:copy(ledger),skipped:[...skipped],bindings:copy(bindings),...extra});
  function compare(a,b,op,line,source) {
    const actor=actorFor(a,b,op),entry={id:ledger.length+1,expression:source,a,b,op,result:null};ledger.push(entry);
    add(line,actor,`Проверяем ${source}.`,{state:'checking',comparison:copy(entry)});
    const answer=compareValues(a,b,op);
    if(answer.error){entry.error=answer.error.kind;error=answer.error;add(line,actor,`Упорядоченное сравнение ${a.type} и ${b.type} для ${op} не определено. Python останавливает выполнение с TypeError.`,{state:'rejected',error,comparison:copy(entry)});throw error;}
    entry.result=answer.value;entry.difference=answer.difference;
    add(line,actor,comparisonExplanation(a,b,op,answer.value,answer.difference),{comparison:copy(entry)});
    return boolean(answer.value);
  }
  function evaluate(node,line) {
    if(node.kind==='literal')return node.value;
    if(node.kind==='ref') {
      reads[node.name]=(reads[node.name]??0)+1;readLog.push(node.name);
      const value=bindings[node.name];add(line,value.type==='str'?'string':'number',`Читаем ${node.name}: ${literal(value)} (${value.type}).`,{read:node.name});return value;
    }
    if(node.kind==='group')return evaluate(node.a,line);
    if(node.kind==='add') {
      const a=evaluate(node.a,line),b=evaluate(node.b,line),value=py('float',Number(numericValue(a))+Number(numericValue(b)));
      add(line,'number',`Двоичный float: 0.1 + 0.2 даёт ${value.value}. Это близко к 0.3, но не равно ему точно.`,{calculated:value});return value;
    }
    if(node.kind==='compare')return compare(evaluate(node.a,line),evaluate(node.b,line),node.op,line,expressionCode(node));
    if(node.kind==='chain') {
      let left=evaluate(node.operands[0],line);
      for(let i=0;i<node.ops.length;i++) {
        const right=evaluate(node.operands[i+1],line),source=`${expressionCode(node.operands[i])} ${node.ops[i]} ${expressionCode(node.operands[i+1])}`;
        const result=compare(left,right,node.ops[i],line,source);
        if(!result.value){
          if(i<node.ops.length-1){skipped.push(`${expressionCode(node.operands[i+1])} ${node.ops[i+1]} ${expressionCode(node.operands[i+2])}`);add(line,'number','Первая проверка ложна. Вторая проверка и её правый операнд не вычисляются. Средний операнд age уже вычислен один раз.',{shortCircuit:true});}
          return boolean(false);
        }
        left=right;
      }
      add(line,'number','Все проверки цепочки истинны. Средний операнд age использован повторно без повторного вычисления.');return boolean(true);
    }
    if(node.kind==='and'||node.kind==='or') {
      const left=evaluate(node.a,line),truth=pythonTruthy(left),stop=node.kind==='and'?!truth:truth;
      if(stop){skipped.push(expressionCode(node.b));add(line,'equality',`${node.kind}: левый операнд ${literal(left)} (${left.type}) ${truth?'истинен':'ложен'} по правилам истинности. Возвращаем этот операнд, правый не вычисляется.`,{shortCircuit:true,returned:left});return left;}
      add(line,'equality',`${node.kind}: для выбора результата нужен правый операнд. Вычисляем его.`);
      const right=evaluate(node.b,line);add(line,'equality',`${node.kind} возвращает правый операнд ${literal(right)} типа ${right.type}, без обязательного преобразования в bool.`,{returned:right});return right;
    }
    if(node.kind==='not') {
      const value=evaluate(node.a,line),result=boolean(!pythonTruthy(value));add(line,'equality',`not меняет логическую истинность ${literal(value)} на ${literal(result)}. Результат not всегда имеет тип bool.`,{returned:result});return result;
    }
    if(node.kind==='isclose') {
      const a=evaluate(node.a,line),b=evaluate(node.b,line),x=Number(numericValue(a)),y=Number(numericValue(b)),result=boolean(Math.abs(x-y)<=1e-9*Math.max(Math.abs(x),Math.abs(y)));
      add(line,'number','math.isclose() с rel_tol=1e-9 и abs_tol=0 признаёт эти конечные числа достаточно близкими. Допуски выбирают по смыслу задачи, особенно около нуля.',{returned:result});return result;
    }
    throw new RangeError('Неизвестная конструкция учебной модели.');
  }
  for(const s of program.statements) {
    if(s.kind==='assign'){bindings[s.name]=s.value;add(s.line,s.value.type==='str'?'string':'number',`Имя ${s.name} связано с ${literal(s.value)} типа ${s.value.type}.`);continue;}
    if(s.kind==='import'){add(s.line,'number','В этом фиксированном сценарии подключён math для приблизительного сравнения. Никакого обращения к сети нет.');continue;}
    try {
      lastValue=evaluate(s.expr,s.line);const result=lastValue.type==='str'?lastValue.value:String(literal(lastValue));output.push(result);
      add(s.line,'equality',`print() выводит ${pyString(result)}. Сам результат выражения имеет тип ${lastValue.type}.`,{output:result,finalResult:lastValue});
    }catch(caught){if(caught!==error)throw caught;break;}
  }
  if(id==='c-practice') {
    const task=comparisonTasks.find(t=>t.key===program.inputs.task),expected=error?'TypeError':String(literal(lastValue)),correct=program.inputs.answer===expected,last=trace.at(-1);
    last.practice={id:task.id,correct,expected};
    last.message+=correct?' Вердикт верен. Дело принято.':` Вердикт не совпал: по коду требуется ${expected}. Разберите показанный порядок вычислений и повторите дело.`;
    if(!error&&!correct)last.state='unhappy';
  }
  return {code:program.code,trace,output,error,reads,readLog,ledger,skipped,result:lastValue,visual:program.visual};
}
const predictionData=[
 ['c-intro','Никакой драмы',{},'Что выведет 10 > 5?',['True','False','10'],0,'10 больше 5: сравнение возвращает True типа bool. Это не число 10 и не команда присваивания.'],
 ['c-operators','Равенство допускается',{},'a = 5, b = 5. Каков результат a >= b?',['False','True','TypeError'],1,'>= включает равенство. При одинаковых значениях результат True; строгий > дал бы False.'],
 ['c-numbers','Тонкости отчётности',{precision:true},'Что напечатает проверка с ==, то есть вторая строка вывода?',['True','False','TypeError'],1,'0.1 + 0.2 представлено как 0.30000000000000004. Точное == с 0.3 даёт False; отдельная проверка math.isclose() даёт True.'],
 ['c-strings','Регистр имеет полномочия',{},'Равны ли строки "cat" и "Cat"?',['True','False','Зависит от алфавита компьютера'],1,'Кодовая точка c — 99, C — 67. Последовательности различны; сравнение учитывает регистр и возвращает False.'],
 ['c-types','Один смысл, два числовых типа',{at:'int',a:'5',bt:'float',b:'5.0',op:'=='},'Что выведет сравнение 5 == 5.0?',['False','TypeError','True'],2,'int и float сравниваются по числовому значению. Эти значения равны, поэтому True; строка "5" дала бы другой результат.'],
 ['c-chain','Возраст ниже порога',{age:'17'},'Что напечатает цепочка 18 <= age < 65 при age = 17?',['False','True','TypeError'],0,'18 <= 17 ложно. Вторая проверка не выполняется; средний операнд age вычислен один раз.'],
 ['c-logic','Операнды остаются собой',{variant:'operands'},'Какие две строки появятся в выводе?',['True\nFalse','готово\n0','0\nготово'],1,'or возвращает непустую строку "готово"; and возвращает ложный левый операнд 0. Оба результата здесь не bool.'],
 ['c-practice','Верхняя граница',{age:'65'},'Входит ли 65 в диапазон 18 <= age < 65?',['True','False','TypeError'],1,'Нижняя граница включена, верхняя исключена. 18 <= 65 истинно, но 65 < 65 ложно.'],
];
const errorData=[
 ['c-intro','Назначение вместо проверки','a = 10\nb = 5\nprint((a = b))','a = 10\nb = 5\nprint(a == b)','Как сравнить a и b внутри print()?',['Заменить = на ==','Убрать скобки','Записать a is b'],0,'= выполняет присваивание и здесь не является выражением сравнения: этот фрагмент даёт SyntaxError. Для равенства значений нужен ==. is проверяет тождественность объекта.'],
 ['c-operators','Равных не впустили','a = 5\nb = 5\nprint(a > b)','a = 5\nb = 5\nprint(a >= b)','Требуется «a не меньше b». Почему код даёт False?',['Нужно использовать <','Оператор > не включает равенство; нужен >=','Числа нельзя сравнивать'],1,'Это логическая ошибка относительно требования. > — строгий оператор. >= возвращает True и при равенстве.'],
 ['c-numbers','Дроби подали уточнение','print(0.1 + 0.2 == 0.3)','import math\nprint(math.isclose(0.1 + 0.2, 0.3))','Нужно проверить приблизительное равенство результатов вычислений. Что учесть?',['Только целые можно сравнивать','Нужно всегда заменить == на is','Двоичную точность float; выбрать допуски math.isclose()'],2,'Синтаксис корректен, но точное равенство не означает приблизительную близость. Для этой задачи подходит math.isclose(); rel_tol и abs_tol выбирают по масштабу данных.'],
 ['c-strings','Отчёт без учёта регистра','print("cat" == "Cat")','print("cat".casefold() == "Cat".casefold())','По требованию регистр нужно игнорировать. Что исправить?',['Явно привести строки к форме для сравнения без регистра','Использовать is','Добавить = к оператору'],0,'Обычное == учитывает регистр. Если задача требует игнорировать регистр, можно явно применить casefold() к обеим строкам. Это сознательное изменение сравниваемых значений.'],
 ['c-types','Число и строка в одной очереди','a = 5\nb = "5"\nprint(a < b)','a = 5\nb = int("5")\nprint(a < b)','Почему программа остановилась и как сравнить числа?',['Разные типы всегда дают False','< для int и str вызывает TypeError; подходящую строку преобразовать явно','Нужно заменить < на is'],1,'Упорядоченное сравнение int со str не определено. Если строка действительно содержит число и задача числовая, сначала преобразуйте её. После исправления 5 < 5 даёт False.'],
 ['c-chain','Слишком широкий коридор','age = 70\nprint(age >= 18 or age < 65)','age = 70\nprint(18 <= age < 65)','Нужен диапазон от 18 включительно до 65 исключительно. Почему 70 проходит?',['Python неправильно сравнивает 70','Нужно убрать одну границу','or требует только одного истинного сравнения; нужна цепочка или and'],2,'При 70 условие age >= 18 истинно, поэтому or сразу возвращает True. Для одновременного выполнения обеих границ нужны and или цепочка сравнений.'],
 ['c-logic','Скобки не согласовали','a = 10\nb = 5\nprint(a > 0 or b > 0 and a < b)','a = 10\nb = 5\nprint((a > 0 or b > 0) and a < b)','Требуется сначала «хотя бы одно положительное», затем a < b. Чего не хватает?',['Скобок вокруг a > 0 or b > 0','Оператора == вместо and','Преобразования обоих чисел в строки'],0,'and связывается сильнее or. Исходное выражение группируется как a > 0 or (b > 0 and a < b). Поскольку a > 0 истинно, остаток пропускается. Скобки задают требуемую логику.'],
 ['c-practice','Лишний день в ведомости','age = 65\nprint(18 <= age <= 65)','age = 65\nprint(18 <= age < 65)','Требование исключает верхнюю границу 65. Какое исправление верно?',['Заменить первую <= на <','Заменить вторую <= на <','Добавить or'],1,'Второе <= включает 65 и нарушает требование. Оператор < исключает верхнюю границу; нижняя остаётся включённой.'],
];
export const comparisonExercises=[...predictionData.map(([lesson,title,inputs,question,options,answer,explanation],i)=>({id:`c-p${i+1}`,mode:'predict',lesson,scenario:lesson==='c-practice'?'c-chain':lesson,title,inputs,question,options,answer,explanation})),...errorData.map(([lesson,title,code,fixed,question,options,answer,explanation],i)=>({id:`c-e${i+1}`,mode:'error',lesson,title,code,fixed,question,options,answer,explanation}))];
export const comparisonPresets={
 'c-numbers':[{label:'−5 и 0',values:{a:'-5',b:'0',op:'<',precision:false}},{label:'Равные: 5 и 5.0',values:{a:'5',b:'5.0',op:'==',precision:false}},{label:'Точность float',values:{precision:true}}],
 'c-strings':[{label:'cat / Cat',values:{a:'cat',b:'Cat',op:'=='}},{label:'apple < banana',values:{a:'apple',b:'banana',op:'<'}},{label:'Префикс a / aa',values:{a:'a',b:'aa',op:'<'}},{label:'é / e + акцент',values:{a:'é',b:'e\u0301',op:'=='}},{label:'За пределами BMP',values:{a:'𝄞',b:'\ue000',op:'<'}}],
 'c-types':[{label:'5 == "5"',values:{at:'int',a:'5',bt:'str',b:'5',op:'=='}},{label:'5 == 5.0',values:{at:'int',a:'5',bt:'float',b:'5.0',op:'=='}},{label:'5 < "5"',values:{at:'int',a:'5',bt:'str',b:'5',op:'<'}},{label:'True == 1',values:{at:'bool',a:'True',bt:'int',b:'1',op:'=='}},{label:'None == 0',values:{at:'NoneType',a:'None',bt:'int',b:'0',op:'=='}}],
 'c-chain':[{label:'17 — до диапазона',values:{age:'17'}},{label:'18 — нижняя граница',values:{age:'18'}},{label:'65 — верхняя граница',values:{age:'65'}}],
};
