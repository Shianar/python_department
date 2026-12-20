// Вкладка «Напиши сам»: код пишется вручную, проверяет настоящий Python (Pyodide в отдельном потоке).
// Движок общий для всех отделов; сотрудники, реплики и задания — в пакетах (write-packs.js).
// Прогресс и черновики каждого отдела хранятся отдельно от основного прогресса курса.
import { icon } from './art.js';
import { writePacks } from './write-packs.js';

export const writeLabel = 'Напиши сам';
const BOOT_TIMEOUT = 90000;
const RUN_TIMEOUT = 6000;
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);

let pack = writePacks.loops;
let tasks = pack.tasks;
const stores = {};
function load(p) {
  const empty = { pos: 0, solved: {}, attempts: {}, drafts: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(p.storeKey));
    if (!raw || typeof raw !== 'object') return empty;
    const ids = new Set(p.tasks.map(t => t.id));
    const pick = (obj, ok) => Object.fromEntries(Object.entries(obj && typeof obj === 'object' ? obj : {}).filter(([k, v]) => ids.has(k) && ok(v)));
    return {
      pos: Number.isInteger(raw.pos) && raw.pos >= 0 && raw.pos < p.tasks.length ? raw.pos : 0,
      solved: pick(raw.solved, v => v === true),
      attempts: pick(raw.attempts, v => Number.isSafeInteger(v) && v > 0),
      drafts: pick(raw.drafts, v => typeof v === 'string' && v.length < 20000),
    };
  } catch { return empty; }
}
let store = stores.loops = load(pack);
function save() { try { localStorage.setItem(pack.storeKey, JSON.stringify(store)); } catch { /* хранилище недоступно: работаем без сохранения */ } }

const task = () => tasks[store.pos];
const draft = () => store.drafts[task().id] ?? task().starter;
let result = null;      // последний вердикт для текущего задания
let phase = 'idle';     // idle | checking
let pythonState = 'cold'; // cold | booting | ready | unavailable
let hint = false;
let escapeArmed = false;

function usePack(key) {
  const next = writePacks[key];
  if (!next || next === pack) return;
  pack = next;
  tasks = pack.tasks;
  store = stores[key] ??= load(pack);
  result = null; phase = 'idle'; hint = false;
}

// ------------------------------------------------------------ Python worker
let worker = null;
let seq = 0;
const pending = new Map();
let bootPromise = null;

function dropWorker() {
  worker?.terminate();
  worker = null;
  bootPromise = null;
  if (pythonState !== 'unavailable') pythonState = 'cold';
}
function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL('./write-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    const p = pending.get(data.id);
    if (!p) return;
    pending.delete(data.id);
    clearTimeout(p.timer);
    p.resolve(data);
  };
  worker.onerror = event => {
    event.preventDefault?.();
    for (const [, p] of pending) { clearTimeout(p.timer); p.resolve({ type: 'error', message: event.message || 'Поток Python не запустился' }); }
    pending.clear();
    dropWorker();
  };
  return worker;
}
function call(message, timeout) {
  return new Promise(resolve => {
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); dropWorker(); resolve({ type: 'timeout' }); }, timeout);
    pending.set(id, { resolve, timer });
    try { getWorker().postMessage({ ...message, id }); }
    catch (error) { clearTimeout(timer); pending.delete(id); resolve({ type: 'error', message: String(error) }); }
  });
}
function boot() {
  if (location.protocol === 'file:') { pythonState = 'unavailable'; return Promise.resolve(false); }
  if (pythonState === 'ready') return Promise.resolve(true);
  if (!bootPromise) {
    pythonState = 'booting';
    paintStatus();
    bootPromise = call({ type: 'boot' }, BOOT_TIMEOUT).then(reply => {
      pythonState = reply.type === 'ready' ? 'ready' : 'unavailable';
      if (pythonState !== 'ready') bootPromise = null;
      paintStatus();
      return pythonState === 'ready';
    });
  }
  return bootPromise;
}

async function runCheck() {
  if (phase === 'checking') return;
  const editor = $('#write-editor');
  if (!editor) return;
  const code = editor.value;
  const current = task();
  phase = 'checking';
  result = null;
  const booting = boot();
  paint();
  const ok = await booting;
  let verdict;
  if (!ok) {
    verdict = { status: 'unavailable', kind: 'unavailable', text: location.protocol === 'file:' ? 'Откройте приложение по веб-ссылке или через «Запустить.command», а не напрямую как файл.' : 'Python не загрузился. Обновите страницу и проверьте доступность файлов приложения. Для локальной версии используйте «Запустить.command».', stdout: [], style: [] };
  } else {
    const reply = await call({ type: 'check', code, task: { expected: current.expected ?? [], cases: current.cases, requires: current.requires ?? [], names: current.names ?? [], functions: current.functions ?? [], ops: current.ops ?? [], beyond: pack.beyond ?? [], diagnose: current.diagnose ?? [], runtime: current.runtime ?? {} } }, RUN_TIMEOUT);
    if (reply.type === 'result') verdict = reply.result;
    else if (reply.type === 'timeout') verdict = { status: 'limit', kind: 'hard_timeout', text: `Программа работала дольше ${RUN_TIMEOUT / 1000} секунд и была остановлена: похоже, она не заканчивается — например, цикл без выхода или вычисление невероятного размера.`, stdout: [], style: [] };
    else verdict = { status: 'internal', kind: 'internal', text: 'Проверка не удалась. Попробуйте ещё раз.', original: reply.message, stdout: [], style: [] };
  }
  if (task().id !== current.id) { phase = 'idle'; return; }
  if (!['unavailable', 'internal', 'empty_code'].includes(verdict.status)) {
    store.attempts[current.id] = (store.attempts[current.id] ?? 0) + 1;
    if (verdict.status === 'ok') store.solved[current.id] = true;
    save();
  }
  result = verdict;
  phase = 'idle';
  paint();
  const counter = $('[data-write-counter]');
  if (counter) counter.textContent = writeCounter();
}

// ------------------------------------------------------------------ scene
// Несколько прогонов одной программы: по строке на каждое подставленное значение.
function caseCards() {
  const t = task();
  const r = result;
  const ran = r && ['ok', 'wrong', 'runtime', 'limit', 'structure'].includes(r.status) ? (r.cases ?? []) : [];
  const ghost = list => list.length ? list.map(v => `<span class="write-card ghost" title="${esc(v)}">${esc(v)}</span>`).join('') : '<span class="write-card ghost write-card-nothing">ничего</span>';
  const show = v => typeof v === 'string' ? `"${v}"` : v === true ? 'True' : v === false ? 'False' : Array.isArray(v) ? `[${v.map(show).join(', ')}]` : v;
  const label = values => Object.entries(values).map(([k, v]) => `${k} = ${show(v)}`).join(', ');
  const rows = t.cases.map((c, i) => {
    const row = ran[i];
    let body;
    if (!row) body = r && ran.length && i >= ran.length ? `<span class="write-cards-empty">Не проверялось: проверка остановилась раньше.</span>` : ghost(c.expected);
    else {
      const shown = row.actual.length ? row.actual.map((v, j) => `<span class="write-card ${v === c.expected[j] ? 'match' : 'miss'}" title="${esc(v)}">${esc(v) || '&nbsp;'}</span>`).join('') : `<span class="write-card ${c.expected.length ? 'miss' : 'match'} write-card-nothing">ничего</span>`;
      body = shown + (row.ok ? '' : r.status === 'runtime' ? '<span class="write-card stop">ОШИБКА</span>' : r.status === 'limit' ? `<span class="write-card stop">… ${pack.limitCard(r.kind)}</span>` : `<span class="write-case-need">нужно:</span>${ghost(c.expected)}`);
    }
    if (r?.status === 'ok' && i === t.cases.length - 1) body += `<span class="write-card day-off">${pack.successCard}</span>`;
    return `<div class="write-row write-case-row ${row ? (row.ok ? 'case-ok' : 'case-fail') : ''}"><span class="write-row-label">${esc(label(c.values))}</span><div class="write-cards">${body}</div></div>`;
  }).join('');
  const caption = !r || phase === 'checking' ? `<p class="write-case-caption">${phase === 'checking' ? 'Идёт проверка…' : `Проверка запустит код ${t.cases.length} раза, подставляя в первые строки разные значения. Серые карточки — что должно получиться.`}</p>` : r.status === 'syntax' ? '<p class="write-case-caption">Код не запускался: Python не принял его.</p>' : '';
  return caption + rows;
}

function cards() {
  const t = task();
  const r = result;
  if (t.cases) return caseCards();
  const expected = t.expected.map(v => `<span class="write-card ghost" title="${esc(v)}">${esc(v)}</span>`).join('');
  let actual;
  if (!r || !['ok', 'wrong', 'structure', 'runtime', 'limit'].includes(r.status)) {
    actual = `<span class="write-cards-empty">${phase === 'checking' ? 'Идёт проверка…' : r?.status === 'syntax' ? 'Код не запускался: Python не принял его.' : 'Здесь появится то, что выведет ваш код.'}</span>`;
  } else {
    const shown = r.status === 'limit' ? r.stdout.slice(0, 12) : r.stdout;
    actual = shown.map((v, i) => `<span class="write-card ${v === t.expected[i] ? 'match' : 'miss'} ${r.status === 'limit' && r.kind === 'same_day' && i > 0 ? 'repeat' : ''}" title="${esc(v)}">${esc(v) || '&nbsp;'}</span>`).join('');
    if (!shown.length) actual += '<span class="write-cards-empty">Вывода нет.</span>';
    if (r.status === 'limit') actual += `<span class="write-card stop">… ${pack.limitCard(r.kind)}</span>`;
    else if (r.status === 'runtime') actual += '<span class="write-card stop">ОШИБКА</span>';
    else if (r.status === 'ok') actual += `<span class="write-card day-off">${pack.successCard}</span>`;
    else if (r.truncated) actual += '<span class="write-card stop">…</span>';
  }
  return `<div class="write-row"><span class="write-row-label">${pack.planLabel}</span><div class="write-cards">${expected}</div></div>
    <div class="write-row"><span class="write-row-label">Ваш код вывел</span><div class="write-cards">${actual}</div></div>`;
}

function bindingsHTML() {
  if (!pack.showBindings) return '';
  const r = result;
  const rows = r && ['ok', 'wrong', 'structure', 'runtime'].includes(r.status) ? (r.bindings ?? []) : null;
  const body = !rows ? `<tr><td colspan="3" class="empty-registry">${phase === 'checking' ? 'Идёт проверка…' : r?.status === 'syntax' ? 'Код не запускался — в картотеку ничего не внесено.' : 'После проверки здесь появятся имена, которые создал ваш код.'}</td></tr>`
    : rows.length ? rows.map(b => `<tr><th scope="row"><code>${esc(b.name)}</code></th><td><code>${esc(b.value)}</code></td><td><span class="type-badge">${esc(b.type)}</span></td></tr>`).join('')
    : '<tr><td colspan="3" class="empty-registry">Код не создал ни одного имени.</td></tr>';
  return `<div class="write-row write-bindings-row"><span class="write-row-label">Картотека${r?.status === 'runtime' ? ' до остановки' : ''}</span><div class="binding-table-wrap"><table class="binding-table write-bindings" aria-label="Имена после выполнения вашего кода"><thead><tr><th scope="col">Имя</th><th scope="col">Значение</th><th scope="col">Тип</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
}

function protocol() {
  const r = result;
  const s = r?.status;
  const rows = [
    ['Python принял код', !r ? '' : s === 'syntax' ? 'fail' : ['unavailable', 'internal', 'empty_code'].includes(s) ? '' : 'pass'],
    ['Программа завершилась сама', !r || ['syntax', 'unavailable', 'internal', 'empty_code'].includes(s) ? '' : s === 'runtime' || s === 'limit' ? 'fail' : 'pass'],
    ['Вывод совпал с планом', !r || !['ok', 'wrong', 'structure'].includes(s) ? '' : s === 'wrong' ? 'fail' : 'pass'],
    [pack.constructionLabel, !r || !['ok', 'structure'].includes(s) ? '' : s === 'structure' ? 'fail' : 'pass'],
  ];
  return `<ol class="write-protocol">${rows.map(([label, state], i) => `<li class="${state}"><span class="write-step">${state === 'pass' ? icon('check', 12) : state === 'fail' ? '×' : i + 1}</span>${label}</li>`).join('')}</ol>`;
}

function boardNote() {
  const r = result;
  if (!r || phase === 'checking') return '';
  if (r.status === 'ok') return `<p class="write-board-note ok">${esc(task().success)} ${r.style?.length ? 'Замечания по оформлению — под редактором; на зачёт они не влияют.' : ''}</p>`;
  const where = r.line && ['syntax', 'runtime'].includes(r.status) ? `Строка ${r.line}. ` : '';
  return `<p class="write-board-note fail">${esc(where + r.text)}</p>${r.scope ? `<p class="write-board-note scope">${esc(r.scope)}</p>` : ''}`;
}

function sceneHTML() {
  const r = result;
  const verdict = phase === 'checking' ? ['НА ПРОВЕРКЕ', 'checking'] : !r ? ['ОЖИДАЕТ КОД', ''] : r.status === 'ok' ? ['ПРИНЯТО', 'ok'] : r.status === 'limit' ? ['ОСТАНОВЛЕНО', 'fail'] : ['НЕ ПРИНЯТО', 'fail'];
  const ctx = { task: task(), result: r, phase, pythonState, lines: ($('#write-editor')?.value ?? draft()).split('\n') };
  return `<div class="scene-top"><span class="eyebrow"><span class="live-dot"></span> ${pack.sceneTitle}</span><span class="scene-caption">Код пишете вы. Проверяет настоящий Python</span></div>${pack.sceneDecor}
    <div class="characters ${pack.charactersClass}">${pack.characters.map((c, i) => pack.character(c, i, pack.staff(c.id, ctx))).join('')}</div>
    <section class="write-board" aria-label="${pack.boardTitle}"><div class="write-board-heading"><span class="eyebrow">${pack.boardTitle} · задание ${String(store.pos + 1).padStart(2, '0')}</span><span class="write-verdict ${verdict[1]}">${verdict[0]}</span></div>${cards()}${bindingsHTML()}${protocol()}${boardNote()}</section>`;
}

// ---------------------------------------------------------- workspace parts
function gutterHTML(code) {
  const count = Math.max(code.split('\n').length, 8);
  const bad = result && ['syntax', 'runtime'].includes(result.status) ? result.line : null;
  return Array.from({ length: count }, (_, i) => `<span class="${i + 1 === bad ? 'bad-line' : ''}">${i + 1}</span>`).join('\n');
}
function statusText() {
  if (pythonState === 'booting') return 'Python загружается…';
  if (pythonState === 'ready') return 'Python 3.14 готов';
  if (pythonState === 'unavailable') return 'Python недоступен';
  return 'Python загрузится при проверке';
}
function codeHTML() {
  const code = draft();
  return `<div class="code-top"><span><i class="file-dot"></i>${pack.fileName(String(store.pos + 1).padStart(2, '0'))}</span><span class="code-language">PYTHON 3.14</span></div>
    <div class="write-editor"><pre class="write-gutter" aria-hidden="true">${gutterHTML(code)}</pre><textarea id="write-editor" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" wrap="off" aria-label="Ваш код на Python" aria-describedby="write-editor-help" placeholder="# Пишите код здесь">${esc(code)}</textarea></div>
    <div class="write-toolbar"><button class="button primary" data-action="write-check" ${phase === 'checking' ? 'disabled' : ''}>${icon('play', 17)}${phase === 'checking' ? 'Проверяю…' : 'Проверить'}</button><button class="text-button" data-action="write-reset">${icon('reset', 15)} Начать заново</button></div>
    <div class="code-bottom"><span id="write-editor-help"><i class="status-dot"></i><span data-write-status>${statusText()}</span> <span class="code-separator">/</span> Tab — 4 пробела · ⌘/Ctrl + Enter — проверить · Esc, затем Tab — выйти из поля</span></div>`;
}
function resultHTML() {
  const r = result;
  const titles = { ok: 'Решение принято.', syntax: `Python не принял код${r?.line ? ` · строка ${r.line}` : ''}.`, runtime: `Ошибка при выполнении${r?.line ? ` · строка ${r.line}` : ''}.`, limit: 'Остановлено по лимиту.', wrong: 'Вывод не совпадает с заданием.', structure: 'Нужна другая конструкция.', empty_code: 'Кода пока нет.', unavailable: 'Python недоступен.', internal: 'Проверка не удалась.' };
  const out = r?.stdout ?? [];
  const terminal = phase === 'checking' ? '<span class="terminal-empty">Код выполняется…</span>' : out.length ? out.map(o => `<div><span aria-hidden="true">› </span>${esc(o) || '&nbsp;'}</div>`).join('') + (r.truncated ? '<div class="terminal-empty">…вывод обрезан</div>' : '') : `<span class="terminal-empty">${r ? (r.status === 'syntax' ? 'Код не запускался.' : 'Программа ничего не вывела.') : 'Нажмите «Проверить» — здесь появится вывод вашей программы.'}</span>`;
  const style = r?.status === 'ok' && r.style?.length ? `<div class="write-style"><strong>Замечания по оформлению — на зачёт не влияют</strong><ul>${r.style.map(n => `<li>Строка ${n.line}: ${esc(n.text)}</li>`).join('')}</ul></div>` : '';
  const original = r?.original && ['syntax', 'runtime'].includes(r.status) ? `<p class="write-original">Python говорит: <code>${esc(r.original)}</code></p>` : '';
  const body = r ? `${icon(r.status === 'ok' ? 'check' : 'arrow', 18)}<div><p><strong>${titles[r.status] ?? ''}</strong> ${esc(r.status === 'ok' ? (r.style?.length ? 'Python и комиссия довольны.' : 'Без замечаний — даже по оформлению.') : r.text)}</p>${r.scope ? `<p class="write-scope">${esc(r.scope)}</p>` : ''}${original}${style}</div>` : `${icon('bulb', 18)}<p>Проверка идёт по порядку: Python должен принять код, программа — завершиться, вывод — совпасть с планом, а в коде — найтись нужная конструкция.</p>`;
  return `<div class="result-top"><span>${icon('code', 16)} Вывод программы</span><span class="simulation-tag write-real-tag">НАСТОЯЩИЙ PYTHON</span></div>
    <div class="terminal ${out.length ? 'has-output' : ''}" aria-label="Вывод программы">${terminal}</div>
    <div class="execution-explanation write-explanation ${r ? 'write-' + r.status : ''}" role="status" aria-live="polite">${body}</div>`;
}
function taskHTML() {
  const t = task();
  const solved = store.solved[t.id];
  const attempts = store.attempts[t.id] ?? 0;
  return `<div class="input-panel write-task"><div class="section-heading"><span class="eyebrow">Задание № ${String(store.pos + 1).padStart(2, '0')} / ${String(tasks.length).padStart(2, '0')}</span>${solved ? `<span class="solved-tag">${icon('check', 13)} Решено</span>` : attempts ? `<span class="small-tag">Попыток: ${attempts}</span>` : '<span class="small-tag">Своими руками</span>'}</div>
    <h3>${esc(t.title)}</h3><p class="write-statement">${esc(t.statement)}</p>${pack.scope ? `<p class="write-scope-hint"><b>Проще:</b> ${esc(pack.scope)}</p>` : ''}<button class="glossary-help-button glossary-task-help" data-action="glossary-help" aria-label="Справка к заданию">Справка</button>
    ${hint ? `<p class="write-hint">${icon('bulb', 15)} ${esc(t.hint)}</p>` : `<button class="text-button" data-action="write-hint">${icon('bulb', 15)} Подсказка без готового ответа</button>`}
    <div class="quiz-pagination"><button class="icon-button" data-action="write-prev" aria-label="Предыдущее задание" ${store.pos === 0 ? 'disabled' : ''}>←</button><div>${tasks.map((item, i) => `<button data-action="write-pick" data-value="${i}" class="exercise-dot ${i === store.pos ? 'active' : ''} ${store.solved[item.id] ? 'solved' : ''}" aria-label="Задание ${i + 1}${store.solved[item.id] ? ', решено' : ''}" ${i === store.pos ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div><button class="icon-button" data-action="write-next" aria-label="Следующее задание" ${store.pos === tasks.length - 1 ? 'disabled' : ''}>→</button></div></div>`;
}

// ---------------------------------------------------------------- exports
export function writeCounter(key) {
  if (key) usePack(key);
  return `${tasks.filter(t => store.solved[t.id]).length} из ${tasks.length} заданий решено`;
}
export const writeNote = 'Здесь код никто не подсказывает: ни готовых вариантов, ни автоотступов. Проверяет настоящий Python 3.14, который работает прямо в браузере. Код, который Python принимает, никогда не отклоняется за оформление: замечания по стилю появляются только после зачёта.';
export const writeTheory = key => (writePacks[key] ?? pack).theory;
export function writePanelHTML(key) {
  if (key) usePack(key);
  return `<section class="scene write-scene ${pack.sceneClass}" aria-label="Реакция сотрудников на ваш код" id="scene">${sceneHTML()}</section>
    <div class="workspace write-workspace"><div class="code-and-result"><section class="code-panel write-code-panel" aria-label="Редактор кода" id="code-panel">${codeHTML()}</section><section class="result-panel" aria-label="Результат проверки" id="result-panel">${resultHTML()}</section></div><div id="control-panel">${taskHTML()}</div></div>`;
}
export function mountWrite(key) {
  if (key) usePack(key);
  const editor = $('#write-editor');
  if (!editor) return;
  editor.addEventListener('input', onInput);
  editor.addEventListener('keydown', onKey);
  editor.addEventListener('scroll', () => { const g = $('.write-gutter'); if (g) g.scrollTop = editor.scrollTop; });
  editor.addEventListener('blur', () => { escapeArmed = false; });
  setTimeout(() => boot(), 400);
}
export function leaveWrite() { result = null; phase = 'idle'; hint = false; }

// ------------------------------------------------------------------ paint
function paintStatus() {
  const el = $('[data-write-status]');
  if (el) el.textContent = statusText();
}
function paint() {
  const scene = $('#scene.write-scene');
  if (!scene) return;
  scene.innerHTML = sceneHTML();
  $('#result-panel').innerHTML = resultHTML();
  const button = $('[data-action="write-check"]');
  if (button) { button.disabled = phase === 'checking'; button.innerHTML = `${icon('play', 17)}${phase === 'checking' ? 'Проверяю…' : 'Проверить'}`; }
  const editor = $('#write-editor');
  const gutter = $('.write-gutter');
  if (editor && gutter) { gutter.innerHTML = gutterHTML(editor.value); gutter.scrollTop = editor.scrollTop; }
  $('#control-panel').innerHTML = taskHTML();
  paintStatus();
}
function rebuild() {
  const panel = $('#code-panel');
  if (panel) panel.innerHTML = codeHTML();
  paint();
  mountWrite();
}
function pick(n) {
  if (!Number.isInteger(n) || n < 0 || n >= tasks.length || n === store.pos) return;
  store.pos = n; result = null; hint = false; phase = 'idle';
  save(); rebuild();
}

// ------------------------------------------------------------------ editor
function onInput(event) {
  const editor = event.target;
  store.drafts[task().id] = editor.value;
  save();
  const gutter = $('.write-gutter');
  if (gutter) { gutter.innerHTML = gutterHTML(editor.value); gutter.scrollTop = editor.scrollTop; }
}
function replaceSelection(editor, start, end, text, selStart, selEnd) {
  editor.focus();
  editor.setSelectionRange(start, end);
  const viaCommand = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
  if (!viaCommand) {
    editor.setRangeText(text, start, end, 'end');
    editor.dispatchEvent(new Event('input', { bubbles: true }));
  }
  editor.setSelectionRange(selStart, selEnd);
}
function onKey(event) {
  const editor = event.target;
  if (event.key === 'Escape') { escapeArmed = true; return; }
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); runCheck(); return; }
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) { if (event.key !== 'Shift') escapeArmed = false; return; }
  if (escapeArmed) { escapeArmed = false; return; } // Esc, затем Tab — обычный переход фокуса
  event.preventDefault();
  const value = editor.value;
  const { selectionStart: s, selectionEnd: e } = editor;
  const lineStart = value.lastIndexOf('\n', s - 1) + 1;
  const multi = value.slice(s, e).includes('\n');
  if (!event.shiftKey && !multi) { replaceSelection(editor, s, e, '    ', s + 4, s + 4); return; }
  const blockEnd = value.indexOf('\n', e - (e > s && value[e - 1] === '\n' ? 1 : 0));
  const end = blockEnd === -1 ? value.length : blockEnd;
  const lines = value.slice(lineStart, end).split('\n');
  let firstShift = 0;
  const changed = lines.map((line, i) => {
    if (!event.shiftKey) { if (i === 0) firstShift = 4; return '    ' + line; }
    const cut = line.match(/^ {1,4}|^\t/)?.[0].length ?? 0;
    if (i === 0) firstShift = -cut;
    return line.slice(cut);
  }).join('\n');
  const delta = changed.length - (end - lineStart);
  const newStart = multi ? lineStart : Math.max(lineStart, s + firstShift);
  const newEnd = multi ? lineStart + changed.length : Math.max(lineStart, e + firstShift);
  if (delta === 0) return;
  replaceSelection(editor, lineStart, end, changed, newStart, newEnd);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action^="write-"]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === 'write-check') runCheck();
  else if (action === 'write-hint') { hint = true; $('#control-panel').innerHTML = taskHTML(); }
  else if (action === 'write-reset') {
    delete store.drafts[task().id]; result = null; save(); rebuild();
    $('#write-editor')?.focus();
  }
  else if (action === 'write-prev') pick(store.pos - 1);
  else if (action === 'write-next') pick(store.pos + 1);
  else if (action === 'write-pick') pick(Number(button.dataset.value));
});

// Read-only context for the bureau; no learner source is inspected or rewritten.
export function writeContext() {
  const errorName = result?.original?.match(/\b(?:IndentationError|TabError|SyntaxError|UnboundLocalError|NameError|TypeError|ValueError|IndexError|ZeroDivisionError|AttributeError)\b/)?.[0];
  return {taskId:task().id,errorName,busy:phase === 'checking'};
}
export function captureWriteSession() { return {pack,tasks,store,result,hint}; }
export function restoreWriteSession(session) { ({pack,tasks,store,result,hint} = session); phase='idle'; }
