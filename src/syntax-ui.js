import {syntaxTasks,syntaxTask,SYNTAX_KEY,syntaxModes,syntaxLevels,syntaxDefaults,sanitizeSyntax,recordSyntaxResult,syntaxStats} from './syntax-model.js';
import {skobkinPortrait} from './syntax-art.js';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state;try{state=sanitizeSyntax(JSON.parse(localStorage.getItem(SYNTAX_KEY)));}catch{state=syntaxDefaults();}
let options={},page=null,active=false,result=null,busy=false,saveFailed=false;
let worker=null,pending=null,seq=0,ready=false,cancelled=false,focusBefore=null,scrollBefore=0,motionTimer;
export const syntaxPageOpen=()=>active;
export function configureSyntax(callbacks){options=callbacks;}
const task=()=>syntaxTask(state.current);
const currentResult=()=>state.results[task().id]??{hints:0,attempts:0};
const draft=()=>state.drafts[task().id]??task().starter;
function save(){try{localStorage.setItem(SYNTAX_KEY,JSON.stringify(state));saveFailed=false;}catch{saveFailed=true;}if(page)page.querySelector('[data-sx-storage]').hidden=!saveFailed;}
export function syntaxContext(){return {termIds:task().terms,errorName:result?.errorName,busy};}
function stopWorker(){worker?.terminate();worker=null;ready=false;}
function call(message,timeout){return new Promise(resolve=>{
 if(!worker){try{worker=new Worker(new URL('./syntax-worker.js',import.meta.url),{type:'module'});}catch{return resolve({type:'error'});}worker.onmessage=({data})=>{if(pending?.id===data.id){clearTimeout(pending.timer);const done=pending.resolve;pending=null;done(data);}};worker.onerror=event=>{event.preventDefault();if(pending){clearTimeout(pending.timer);const done=pending.resolve;pending=null;done({type:'error'});}stopWorker();};}
 const id=++seq;pending={id,resolve,timer:setTimeout(()=>{pending=null;stopWorker();resolve({type:'timeout'});},timeout)};
 try{worker.postMessage({...message,id});}catch{clearTimeout(pending.timer);pending=null;stopWorker();resolve({type:'error'});}
});}
async function check(){
 if(busy)return;const code=page.querySelector('#syntax-editor').value;state.drafts[task().id]=code;save();
 busy=true;cancelled=false;result=null;paintOutcome();animate('eyes');const id=task().id;
 let boot={type:'ready'};
 if(!ready){quote('Загружаю Python. Приём документов продолжается.');boot=await call({type:'boot'},90000);ready=boot.type==='ready';}
 let reply;
 if(ready){quote('Сверяю каждую строку.');reply=await call({type:'check',code,task:task()},6000);}
 if(cancelled)result={status:'limit',text:'Проверка остановлена вами. Worker завершён.'};
 else if(boot.type!=='ready')result={status:'unavailable',text:'Python не загрузился. Обновите страницу при локальном запуске и повторите проверку.'};
 else if(reply.type==='result')result=reply.result;
 else if(reply.type==='timeout')result={status:'limit',text:'Проверка остановлена через 6 секунд. Worker завершён; интерфейс остаётся доступен.'};
 else result={status:'internal',text:'Проверка не удалась. Попробуйте ещё раз.'};
 busy=false;
 if(state.current!==id)return;
 recordSyntaxResult(state,id,result);save();if(active){paintOutcome();paintStats();react();}
}
function quote(text){if(page)page.querySelector('[data-sx-quote]').textContent=text;}
function animate(kind){if(!page)return;clearTimeout(motionTimer);page.dataset.reaction=kind;motionTimer=setTimeout(()=>{if(page)delete page.dataset.reaction;},700);}
function react(){
 let text='Протокол составлен. Исправляйте.',motion='pencil';
 if(result.status==='ok'){text=syntaxStats(state).solved===48?'Проверка окончена. Временно свободны':result.style?.length?'Закон соблюдён. К оформлению имеются замечания':'Нарушений не обнаружено. Подозрительно';motion='accepted';}
 else if(result.kind==='indent'||result.kind==='tabs'){text='Блок должен находиться на своём месте';motion='antennae';}
 else if(result.kind==='colon')text='Двоеточие отсутствует. Объяснительную не принимаю';
 else if(result.kind==='bracket'){text='Открыли. Закрыть забыли';motion='arms';}
 else if(currentResult().attempts>=3)text='Я располагаю временем. Продолжайте';
 quote(text);animate(motion);
}
function givenHTML(t){
 const py=v=>v===null?'None':v===true?'True':v===false?'False':Array.isArray(v)?`[${v.map(py).join(', ')}]`:typeof v==='string'?JSON.stringify(v):String(v);
 if(t.cases[0].probe)return `<p class="sx-data-note">Проверка сама вызовет вашу функцию. Примеры вызовов:</p><pre class="sx-given">${t.cases.map(c=>`${esc(c.probe.name)}(${esc(c.probe.args.map(py).join(', '))})`).join('\n')}</pre>`;
 const names=[...new Set(t.cases.flatMap(c=>Object.keys(c.given)))];
 if(!names.length)return '<p class="sx-data-note">Начальные данные не нужны.</p>';
 return `<p class="sx-data-note">Данные предоставляет проверка. Не нужно переписывать их в редактор; значения меняются между прогонами.</p><pre class="sx-given">${names.map(n=>`${esc(n)} = ${esc(py(t.cases[0].given[n]))}`).join('\n')}</pre>`;
}
function statsHTML(){const s=syntaxStats(state);return `<span><b>${s.solved}</b> / 48 принято</span><span>${s.independent} самостоятельно</span><span>${s.withHints} с подсказками</span><span>Написание ${s.modes.write}/24 · Исправление ${s.modes.repair}/24</span><span>Уровни: ${[1,2,3].map(l=>`${l} — ${s.levels[l]}/16`).join(' · ')}</span>`;}
function paintStats(){page.querySelector('.sx-stats').innerHTML=statsHTML();for(const b of page.querySelectorAll('[data-sx-pick]'))b.dataset.solved=String(state.results[b.dataset.sxPick]?.solved===true);}
function selection(){return `<div class="sx-modes" role="group" aria-label="Режим инспекции">${Object.entries(syntaxModes).map(([k,v])=>`<button data-sx-mode="${k}" aria-pressed="${state.mode===k}">${v}</button>`).join('')}</div><div class="sx-levels" role="group" aria-label="Уровень сложности">${Object.entries(syntaxLevels).map(([k,v])=>`<button data-sx-level="${k}" aria-pressed="${state.level===Number(k)}">${k}. ${v}</button>`).join('')}</div><div class="sx-pagination" aria-label="Задания уровня">${syntaxTasks.filter(t=>t.mode===state.mode&&t.level===state.level).map((t,i)=>`<button data-sx-pick="${t.id}" data-solved="${state.results[t.id]?.solved===true}" aria-current="${state.current===t.id?'step':'false'}" aria-label="Задание ${i+1}: ${esc(t.title)}">${i+1}</button>`).join('')}</div>`;}
function paintTask(){const reset=page.querySelector('[data-sx-action="confirm-reset"]');if(reset){reset.dataset.sxAction='reset';reset.textContent='Сбросить';}const t=task();page.querySelector('.sx-selection').innerHTML=selection();page.querySelector('.sx-task').innerHTML=`<p class="sx-eyebrow">${syntaxModes[t.mode]} · УРОВЕНЬ ${t.level} · ${esc(t.id)}</p><h2>${esc(t.title)}</h2><p>${esc(t.statement)}</p>${givenHTML(t)}<details class="sx-requirements"><summary>Что требуется в коде</summary><ul>${t.rules.map(r=>`<li>${esc(r.label)}</li>`).join('')}</ul></details><div class="sx-task-buttons"><button data-sx-action="hint">Подсказка ${Math.min(currentResult().hints+1,3)} / 3</button><button data-action="glossary-help">Справочник</button></div><div class="sx-hints">${hintsHTML()}</div>`;
 page.querySelector('#syntax-editor').value=draft();page.querySelector('.sx-whitespace').hidden=true;paintLines();paintOutcome();paintStats();quote('Пишите самостоятельно. Подсказывать некому');animate('turn');}
function hintsHTML(){return task().hints.slice(0,currentResult().hints).map((h,i)=>`<p><b>${i+1}. ${esc(h.title)}</b><br>${esc(h.text)}</p>`).join('');}
function paintLines(){const editor=page.querySelector('#syntax-editor');page.querySelector('.sx-lines').textContent=Array.from({length:Math.max(10,editor.value.split('\n').length)},(_,i)=>i+1).join('\n');page.querySelector('.sx-lines').scrollTop=editor.scrollTop;const view=page.querySelector('.sx-whitespace');if(!view.hidden)view.textContent=editor.value.replace(/ /g,'·').replace(/\t/g,'→\t');}
const labels={syntax:'Синтаксическая ошибка',runtime:'Ошибка выполнения',wrong:'Синтаксис допустим. Результат не соответствует заданию',structure:'Синтаксис допустим. Проверьте требования к конструкции',ok:'Синтаксических нарушений не обнаружено',limit:'Защитная остановка',unsupported:'За пределами практикума',unavailable:'Python недоступен',internal:'Проверку нужно повторить'};
function paintOutcome(){if(!page)return;const r=result;
 const outcome=page.querySelector('.sx-outcome');outcome.dataset.status=r?.status??'idle';
 outcome.innerHTML=busy?'<p role="status">Идёт проверка Python…</p>':!r?'<p class="sx-muted">Проверка начнётся после нажатия «Проверить». Готовые исправления не показываются.</p>':`<h3>${esc(labels[r.status]??'Результат проверки')}</h3><p>${esc(r.text)}</p>${r.original?`<pre class="sx-error">${esc(r.original)}</pre><p class="sx-muted">${r.line?`Строка ${r.line}`:''}${r.column?`, позиция ${r.column}`:''}. Указатель Python может находиться после исходной причины ошибки.</p>`:''}${r.style?.length?`<details class="sx-style"><summary>Необязательные замечания по стилю · зачёт получен</summary>${r.style.map(s=>`<p>Строка ${s.line}: ${esc(s.text)}</p>`).join('')}</details>`:''}${r.cases?.length?`<details class="sx-cases"><summary>Прогоны: ${r.cases.filter(c=>c.ok).length} / ${task().cases.length} успешных</summary>${r.cases.map(c=>`<div><b>${c.ok?'✓':'×'} Прогон ${c.number}</b><p>Ожидалось: <code>${esc(c.expected.join(' / ')||'без вывода')}</code></p><p>Получено: <code>${esc(c.actual.join(' / ')||'без вывода')}</code></p>${'returned'in c?`<p>Возврат: ${esc(c.returned)} · нужен ${esc(c.expectedReturn)}</p>`:''}</div>`).join('')}</details>`:''}${r.stdout?.length?`<details><summary>Вывод программы</summary><pre class="sx-output">${esc(r.stdout.join('\n'))}</pre></details>`:''}`;
 page.querySelector('[data-sx-action="check"]').disabled=busy;page.querySelector('[data-sx-action="check"]').textContent=busy?'Проверяю…':'Проверить';
 page.querySelector('[data-sx-action="cancel"]').hidden=!busy;
 page.querySelector('[data-sx-action="whitespace"]').hidden=!r||busy;
 page.querySelector('#syntax-editor').readOnly=busy;
 page.querySelector('[data-sx-attempts]').textContent=`Попыток: ${currentResult().attempts} · Подсказок: ${currentResult().hints}`;
 for(const b of page.querySelectorAll('[data-sx-mode],[data-sx-level],[data-sx-pick],[data-sx-action="reset"],[data-sx-action="confirm-reset"]'))b.disabled=busy;
}
function pick(id){if(busy||!syntaxTask(id))return;state.current=id;state.mode=task().mode;state.level=task().level;result=null;save();paintTask();}
export function openSyntax(){
 if(active)return;options.onOpen?.();active=true;focusBefore=document.activeElement;scrollBefore=window.scrollY;
 page=document.createElement('main');page.id='syntax-page';page.className='syntax-practicum';page.tabIndex=-1;page.setAttribute('aria-labelledby','syntax-title');
 page.innerHTML=`<header class="sx-header"><div><p class="sx-eyebrow">ИНСПЕКЦИЯ СИНТАКСИЧЕСКОГО НАДЗОРА · 09</p><h1 id="syntax-title">Синтаксис.<br> <em>Инспектор Скобкин не спит</em></h1><p>Каждая скобка на учёте. Каждый отступ под наблюдением.</p></div><div class="sx-inspector">${skobkinPortrait()}<p data-sx-quote></p></div><button class="sx-exit" data-sx-action="close" aria-label="Вернуться к учебному разделу">×</button></header><div class="sx-stats" aria-label="Статистика инспекции">${statsHTML()}</div><div class="sx-selection"></div><p class="sx-storage" data-sx-storage hidden>Хранилище недоступно: черновик сохранится только в открытой вкладке.</p><div class="sx-workspace"><section class="sx-task" aria-label="Условие задания"></section><div class="sx-working"><section class="sx-editor-panel"><div class="sx-editor-heading"><span>РУЧНАЯ ЗАПИСЬ · PYTHON 3</span><span data-sx-attempts></span></div><div class="sx-code-wrap"><pre class="sx-lines" aria-hidden="true"></pre><textarea id="syntax-editor" aria-label="Код для инспекции" aria-describedby="sx-editor-help" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" wrap="off"></textarea></div><div class="sx-toolbar"><button data-sx-action="check">Проверить</button><button data-sx-action="reset">Сбросить</button><button data-sx-action="cancel" hidden>Остановить проверку</button><button data-sx-action="whitespace" hidden>Показать пробелы и табуляцию</button></div><p id="sx-editor-help">Tab — 4 пробела · Shift+Tab — убрать отступ · Esc, затем Tab — выйти из поля · ⌘/Ctrl+Enter — проверить</p></section><pre class="sx-whitespace" aria-label="Пробелы и табуляция" hidden></pre><section class="sx-outcome" aria-label="Протокол проверки" aria-live="polite"></section></div></div><footer class="sx-footer">Исправлять за вас никто не будет. Но ошибку мы обязательно найдём.</footer>`;
 document.querySelector('#main').hidden=true;document.querySelector('.app-content').append(page);document.body.classList.add('syntax-page-open');
 const crumb=document.querySelector('.breadcrumb strong');crumb.dataset.syntaxPrevious=crumb.textContent;crumb.textContent='Синтаксис';document.querySelector('.skip-link').setAttribute('href','#syntax-page');
 document.querySelector('[data-action="syntax-page"]')?.setAttribute('aria-current','page');document.querySelector('.current-topic .topic-button')?.removeAttribute('aria-current');
 page.addEventListener('click',event=>{const b=event.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.sxPick)pick(b.dataset.sxPick);
  else if(b.dataset.sxMode)pick(syntaxTasks.find(t=>t.mode===b.dataset.sxMode&&t.level===state.level).id);
  else if(b.dataset.sxLevel)pick(syntaxTasks.find(t=>t.mode===state.mode&&t.level===Number(b.dataset.sxLevel)).id);
  else if(b.dataset.sxAction==='check')check();
  else if(b.dataset.sxAction==='cancel'){cancelled=true;const p=pending;if(p){clearTimeout(p.timer);pending=null;stopWorker();p.resolve({type:'timeout'});} }
  else if(b.dataset.sxAction==='reset'){b.dataset.sxAction='confirm-reset';b.textContent='Вернуть исходный текст?';}
  else if(b.dataset.sxAction==='confirm-reset'){delete state.drafts[task().id];result=null;save();b.dataset.sxAction='reset';b.textContent='Сбросить';paintTask();}
  else if(b.dataset.sxAction==='hint'){const old=currentResult();state.results[task().id]={...old,hints:Math.min(3,old.hints+1)};save();page.querySelector('.sx-hints').innerHTML=hintsHTML();b.textContent=`Подсказка ${Math.min(3,old.hints+2)} / 3`;paintOutcome();}
  else if(b.dataset.sxAction==='whitespace'){const view=page.querySelector('.sx-whitespace');view.hidden=!view.hidden;b.textContent=view.hidden?'Показать пробелы и табуляцию':'Скрыть пробелы и табуляцию';paintLines();}
  else if(b.dataset.sxAction==='close')closeSyntax();
 });
 const editor=page.querySelector('#syntax-editor');editor.addEventListener('input',()=>{state.drafts[task().id]=editor.value;save();result=null;paintLines();paintOutcome();});editor.addEventListener('scroll',paintLines);
 editor.addEventListener('keydown',onKey);editor.addEventListener('blur',()=>{escapeArmed=false;});paintTask();quote('Инспекция приступила к работе. Скобки предъявить');window.scrollTo(0,0);page.focus({preventScroll:true});
}
function replaceEditor(editor,start,end,text,select){
 editor.setSelectionRange(start,end);
 if(!document.execCommand?.('insertText',false,text))editor.setRangeText(text,start,end,'end');
 if(select)editor.setSelectionRange(start,start+text.length);
}
let escapeArmed=false;
function onKey(e){
 const editor=e.currentTarget;if(e.key==='Escape'){escapeArmed=true;return;}
 if(e.key==='Enter'&&(e.metaKey||e.ctrlKey)){e.preventDefault();check();return;}
 if(e.key!=='Tab'){if(e.key!=='Shift')escapeArmed=false;return;}
 if(escapeArmed){escapeArmed=false;return;}if(busy)return;e.preventDefault();
 const a=editor.selectionStart,b=editor.selectionEnd,text=editor.value;const start=text.lastIndexOf('\n',a-1)+1;
 if(!e.shiftKey&&!text.slice(a,b).includes('\n')){replaceEditor(editor,a,b,'    ',false);}
 else {const endAt=text.indexOf('\n',b> a&&text[b-1]==='\n'?b-1:b),end=endAt<0?text.length:endAt;const lines=text.slice(start,end).split('\n');const changed=lines.map(l=>e.shiftKey?l.replace(/^( {1,4}|\t)/,''):'    '+l).join('\n');replaceEditor(editor,start,end,changed,true);}
 editor.dispatchEvent(new Event('input',{bubbles:true}));
}
export function closeSyntax({focus=true}={}){
 if(!active)return;active=false;page?.remove();page=null;document.body.classList.remove('syntax-page-open');document.querySelector('#main').hidden=false;
 const crumb=document.querySelector('.breadcrumb strong');if(crumb?.dataset.syntaxPrevious){crumb.textContent=crumb.dataset.syntaxPrevious;delete crumb.dataset.syntaxPrevious;}
 document.querySelector('.skip-link')?.setAttribute('href','#main');document.querySelector('[data-action="syntax-page"]')?.removeAttribute('aria-current');document.querySelector('.current-topic .topic-button')?.setAttribute('aria-current','page');
 window.scrollTo(0,scrollBefore);if(focus&&focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
}
document.addEventListener('click',e=>{if(active&&['module','lesson','home','current-module','glossary-return'].includes(e.target.closest('[data-action]')?.dataset.action))closeSyntax({focus:false});},true);
