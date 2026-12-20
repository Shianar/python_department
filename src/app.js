import { lessons as conditionLessons, lessonById as conditionLessonById, codeFor, simulate, exercises as conditionExercises, STORAGE_KEY, validAge } from './model.js';
import { courseDefaults as defaults, sanitizeCourse as sanitizeProgress, activeProgress, recordCourseAnswer as recordAnswer, courseProgressCount as progressCount, courseTotalProgress } from './course-model.js';
import { variableLessons, variableLessonById, variableExercises, variableCode, simulateVariables, inputErrors, practiceTasks } from './variables-model.js';
import { variableScene, variableControls, variableResult, identifierStatus, variableReference } from './variables-ui.js';
import {comparisonLessons,comparisonLessonById,comparisonExercises,comparisonCode,simulateComparisons,comparisonInputErrors,comparisonInputs,comparisonDefaults,comparisonPresets,comparisonTasks} from './comparisons-model.js';
import {comparisonScene,comparisonControls,comparisonResult,comparisonReference} from './comparisons-ui.js';
import {logicLessons,logicLessonById,logicExercises,logicCode,simulateLogic,logicInputErrors,logicInputs,logicDefaults,logicTasks} from './logic-model.js';
import {logicScene,logicControls,logicResult,logicReference} from './logic-ui.js';
import {loopLessons,loopLessonById,loopExercises,loopTasks,loopInputs,loopDefaults,loopInputErrors,loopCode,simulateLoops,stopLoopTrace} from './loops-model.js';
import {loopScene,loopControls,loopResult,loopReference} from './loops-ui.js';
import {listLessons,listLessonById,listExercises,listTasks,listInputs,listDefaults,listInputErrors,listCode,simulateLists,listDatasets} from './lists-model.js';
import {listScene,listControls,listResult,listReference,listSlicePresets} from './lists-ui.js';
import {functionLessons,functionLessonById,functionExercises,functionTasks,functionInputs,functionDefaults,functionInputErrors,functionCode,simulateFunctions} from './functions-model.js';
import {functionScene,functionControls,functionResult,functionReference} from './functions-ui.js';
import { icon, characters, portrait } from './art.js';
import { writeLabel, writeCounter, writeNote, writeTheory, writePanelHTML, mountWrite, leaveWrite, writeContext, captureWriteSession, restoreWriteSession } from './write-ui.js';

import { configureGlossary, openGlossary, closeGlossary, glossaryPageOpen } from './glossary-ui.js';
import { configureSyntax, openSyntax, closeSyntax, syntaxPageOpen, syntaxContext } from './syntax-ui.js';

const $ = selector => document.querySelector(selector);
const executionControlsCache = new WeakMap();
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let storageUnavailable = false;
let progress;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  try { progress = sanitizeProgress(JSON.parse(raw)); }
  catch { progress = defaults(); }
}
catch { progress = defaults(); storageUnavailable = true; }
const isVariables = () => progress.module === 1;
const isComparisons = () => progress.module === 2;
const isLogic = () => progress.module === 4;
const isLoops = () => progress.module === 5;
const isLists = () => progress.module === 6;
const isFunctions = () => progress.module === 7;
const hasFields = () => progress.module !== 3;
const moduleMetadata = {
  7:{title:'Функции',eyebrow:'ФУНКЦИИ. КОНСТРУКТОРСКОЕ БЮРО',heading:'Принял задачу —<br> сдал результат.',subtitle:'Любая операция по регламенту. Результат выдаётся по готовности.',stamp:'ВЫПОЛНЕНО<br>ПО РЕЦЕПТУ'},
  1:{title:'Переменные',eyebrow:'ПЕРЕМЕННЫЕ. ОТДЕЛ УЧЁТА',heading:'Всё должно<br> быть учтено.',subtitle:'Каждому значению своё имя. Каждому имени своя ответственность.',stamp:'ВСЁ<br>НА УЧЁТЕ'},
  2:{title:'Сравнения',eyebrow:'СРАВНЕНИЯ. КОМИССИЯ ПО СВЕРКЕ',heading:'Всё под<br> контролем.',subtitle:'Числа, строки, факты. Комиссия установит отношение.',stamp:'СВЕРЕНО<br>ЛИЧНО'},
  6:{title:'Списки',eyebrow:'СПИСКИ. ТЕАТРАЛЬНЫЙ ГАРДЕРОБ',heading:'Каждому номерку<br> своя ячейка.',subtitle:'Всё учтено, пронумеровано и расположено строго по порядку. Начиная с нуля.',stamp:'ОПИСЬ<br>СОСТАВЛЕНА'},
  5:{title:'Циклы',eyebrow:'ЦИКЛЫ. ЗАВОДСКОЙ ЦЕХ',heading:'Работаем, пока<br> не закончится.',subtitle:'Повторение — основа производства. Главное, вовремя остановиться.',stamp:'ОБХОД<br>ЗАВЕРШЁН'},
  4:{title:'Логические операторы',eyebrow:'ЛОГИЧЕСКИЕ ОПЕРАТОРЫ',heading:'Включаем<br> здравый смысл.',subtitle:'Три робота. Три подхода к истине. Ни одного единогласного решения.',stamp:'ЛОГИКА<br>УЧТЕНА'},
  3:{title:'Условные конструкции',eyebrow:'ПРИЁМ ГРАЖДАН ПО УСЛОВИЯМ',heading:'Условия есть.<br> Разберёмся.',subtitle:'Python принимает решения. Три серьёзных человека объясняют, как именно.',stamp:'УСЛОВНО<br>ОДОБРЕНО'},
};
const metadata = () => moduleMetadata[progress.module];
const active = () => activeProgress(progress);
const moduleLessons = () => isVariables() ? variableLessons : isComparisons() ? comparisonLessons : isLogic() ? logicLessons : isLoops() ? loopLessons : isFunctions() ? functionLessons : isLists() ? listLessons : conditionLessons;
const moduleExercises = () => isVariables() ? variableExercises : isComparisons() ? comparisonExercises : isLogic() ? logicExercises : isLoops() ? loopExercises : isFunctions() ? functionExercises : isLists() ? listExercises : conditionExercises;
const lessonById = id => isVariables() ? variableLessonById(id) : isComparisons() ? comparisonLessonById(id) : isLogic() ? logicLessonById(id) : isLoops() ? loopLessonById(id) : isFunctions() ? functionLessonById(id) : isLists() ? listLessonById(id) : conditionLessonById(id);
let ageDraft = String(progress.age);
let trace = [];
let cursor = -1;
let running = false;
let timer;
let generation = 0;
let choice = null;
let feedback = null;
let corrected = false;
let mobileNav = false;
let futureTopic = '';
let glossaryReturn = null;
const conditionReference = "<dt>Присваивание и сравнение</dt><dd><code>age = 17</code> связывает имя со значением. <code>age == 17</code> сравнивает и возвращает <code>True</code> или <code>False</code>.</dd><dt>Порядок проверки</dt><dd>В цепочке if/elif/else выбирается первая истинная ветка. Условия следующих веток не вычисляются. Несколько самостоятельных if — несколько независимых проверок.</dd><dt>elif и else</dt><dd><code>elif</code> не является самостоятельной конструкцией: ему нужен предшествующий if в той же цепочке. У <code>else</code> нет условия. В цепочке может быть сколько угодно elif и не более одного завершающего else.</dd><dt>Отступы — синтаксис</dt><dd>Вложенный блок имеет больший отступ; строки одного блока — одинаковый. Принято использовать четыре пробела. Не смешивайте табуляцию и пробелы.</dd><dt>None, False, 0 и пустая строка</dt><dd>Это разные значения: отсутствие значения (<code>NoneType</code>), логическое значение (<code>bool</code>), целое число (<code>int</code>) и строка (<code>str</code>). Все они falsy: в условии считаются ложными. Но <code>False == 0</code> даёт True, а <code>None == False</code> и <code>\"\" == False</code> — False. Отсутствие значения проверяйте через <code>value is None</code>, а не через <code>if not value</code>.</dd><dt>Truthy и falsy</dt><dd>Также ложны числовые нули и пустые коллекции: <code>[]</code>, <code>{}</code>, <code>()</code>, <code>set()</code>. Непустые строки, включая <code>\"False\"</code> и <code>\"0\"</code>, истинны. Это правила встроенных типов; пользовательские классы могут определять свою истинность.</dd><dt>Два вида ошибок</dt><dd>Синтаксическая ошибка мешает запустить программу. Логическая ошибка допускает выполнение, но даёт результат, не соответствующий замыслу.</dd><dt>Как проходить модуль</dt><dd>Запустите каждый из шести уроков до конца, затем решите пять заданий на предсказание и три на ошибки. Просмотр урока засчитывается после полного выполнения. 100% — это 6 уроков и 8 верных ответов.</dd>";
const modeLabels = { learn: 'Разобраться', experiment: 'Эксперимент', predict: 'Предскажи результат', error: 'Найди ошибку' };
// «Напиши сам» — пилот в модуле 05: код пишется вручную и проверяется настоящим Python.
// Модули с вкладкой «Напиши сам» и их пакеты в write-packs.js
const writeKey = () => ({ 1: 'variables', 2: 'comparisons', 3: 'conditions', 4: 'logic', 5: 'loops', 6: 'lists', 7: 'functions' })[progress.module];
const modes = () => writeKey() ? { ...modeLabels, write: writeLabel } : modeLabels;
const isWrite = () => !!writeKey() && active().mode === 'write';

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); storageUnavailable = false; }
  catch { storageUnavailable = true; }
  updateProgress();
  const notice = $('#storage-warning');
  if (notice) notice.hidden = !storageUnavailable;
}
function cancel() {
  generation++;
  clearTimeout(timer);
  running = false;
}
function clearExecution() { cancel(); trace = []; cursor = -1; }
function group() { return moduleExercises().filter(e => e.mode === active().mode); }
function exercise() { return group()[active().positions[active().mode] ?? 0]; }
function isQuiz() { return active().mode === 'predict' || active().mode === 'error'; }
function context() {
  const e = exercise();
  if (hasFields()) {
    const id = isQuiz() && e?.lesson ? (e.scenario ?? e.lesson) : active().lesson;
    return { id, inputs: isQuiz() && e?.inputs ? e.inputs : active().inputs[id] };
  }
  return isQuiz() && e?.lesson ? { id: e.lesson, age: e.age, hasPass: e.hasPass ?? false } : { id: active().lesson, age: progress.age, hasPass: progress.hasPass };
}
function done() { return trace.length > 0 && cursor === trace.length - 1; }
function applySettings() {
  document.body.classList.toggle('reduced-motion', progress.settings.reducedMotion);
  document.body.classList.toggle('large-code', progress.settings.largeCode);
}
function updateProgress() {
  const stats = progressCount(progress);
  document.querySelectorAll('[data-progress-percent]').forEach(el => { el.textContent = `${stats.percent}%`; });
  document.querySelectorAll('[data-progress-bar]').forEach(el => { el.style.width = `${stats.percent}%`; });
  document.querySelectorAll('[data-progress-count]').forEach(el => { el.textContent = `${stats.done} из ${stats.total} пунктов пройдено`; });
  document.querySelectorAll('[data-lesson-status]').forEach(el=>{el.textContent=active().completed.includes(active().lesson)?' · ПРОЙДЕН':' · В РАБОТЕ';});
  document.querySelectorAll('[data-course-count]').forEach(el=>{const all=courseTotalProgress(progress);el.textContent=`Весь курс: ${all.done} из ${all.total} · ${all.percent}%`;});
  if ($('#function-practice-score')) $('#function-practice-score').textContent=`${functionTasks.filter(t=>active().results[t.id]?.solved).length} из 18 заказов принято`;
  if ($('#list-practice-score')) $('#list-practice-score').textContent=`${listTasks.filter(t=>active().results[t.id]?.solved).length} из 15 дел принято`;
  if ($('#loop-practice-score')) $('#loop-practice-score').textContent=`${loopTasks.filter(t=>active().results[t.id]?.solved).length} из 15 дел принято`;
  if ($('#logic-practice-score')) $('#logic-practice-score').textContent=`${logicTasks.filter(t=>active().results[t.id]?.solved).length} из 12 дел принято`;
  if ($('#comparison-practice-score')) $('#comparison-practice-score').textContent=`${comparisonTasks.filter(t=>active().results[t.id]?.solved).length} из 5 дел принято`;
  if ($('#practice-score')) $('#practice-score').textContent=`${practiceTasks.filter(t=>active().results[t.id]?.solved).length} из 3 дел принято`;
  moduleLessons().forEach(l => {
    const badge = document.querySelector(`[data-completed="${l.id}"]`);
    if (badge) badge.innerHTML = active().completed.includes(l.id) ? icon('check', 13) : '·';
  });
}

function syntax(line) {
  const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:if|elif|else|True|False|None|print|type|int|float|str|bool|input|isinstance|is|and|or|not|import|isclose|def|return|for|in|range|while|break|continue|enumerate|len|append|extend|insert|pop|remove|copy|del|pass)\b|\b\d+\b|>=|<=|==|!=|=|>|<)/g;
  let html = '', last = 0;
  for (const match of line.matchAll(re)) {
    html += escape(line.slice(last, match.index));
    const token = match[0];
    const type = /^["']/.test(token) ? 'string' : /^\d/.test(token) ? 'number' : /^(print|type|int|float|str|bool|input|isinstance|isclose|range|enumerate|len|append|extend|insert|pop|remove|copy)$/.test(token) ? 'function' : /^(if|elif|else|True|False|None|is|and|or|not|import|def|return|for|in|while|break|continue|del|pass)$/.test(token) ? 'keyword' : 'operator';
    html += `<span class="syn-${type}">${escape(token)}</span>`;
    last = match.index + token.length;
  }
  return html + escape(line.slice(last));
}
function codeHTML() {
  const c = context();
  const e = exercise();
  const code = active().mode === 'error' ? (corrected ? e.fixed : e.code) : isVariables() ? variableCode(c.id,c.inputs) : isComparisons() ? comparisonCode(c.id,c.inputs) : isLogic() ? logicCode(c.id,c.inputs) : isLoops() ? loopCode(c.id,c.inputs) : isFunctions() ? functionCode(c.id,c.inputs) : isLists() ? listCode(c.id,c.inputs) : codeFor(c.id, c.age, c.hasPass);
  const current = trace[cursor];
  const executed = new Set(trace.slice(0, cursor + 1).map(s => s.line));
  const outputLines = new Set(trace.slice(0, cursor + 1).filter(s => 'output' in s).map(s => s.line));
  return `<div class="code-top"><span><i class="file-dot"></i>${active().mode === 'error' ? 'проверка.py' : isVariables() ? 'ведомость.py' : isComparisons() ? 'сверка.py' : isLogic() ? 'логическая_комиссия.py' : isLoops() ? 'производственный_план.py' : isFunctions() ? 'технологическая_инструкция.py' : isLists() ? 'гардеробная_опись.py' : 'пропускной_режим.py'}</span><span class="code-language">PYTHON 3</span></div>
    <pre class="code-lines" aria-label="Учебный код Python"><code>${code.split('\n').map((line, index) => {
      const num = index + 1;
      return `<span data-line="${num}" class="code-line ${current?.line === num ? 'current' : ''} ${outputLines.has(num) ? 'executed' : ''} ${done() && line && !executed.has(num) ? 'skipped' : ''}" ${current?.line === num ? 'aria-current="step"' : ''}><span class="line-number" aria-hidden="true">${current?.line === num ? '›' : num}</span><span>${syntax(line) || ' '}</span></span>`;
    }).join('')}</code></pre>
    <div class="code-bottom"><span><i class="status-dot"></i> ${active().mode === 'error' ? corrected ? 'Исправленный вариант' : 'Найдите причину' : current ? `Строка ${current.line}` : 'Готов к проверке'}</span><span>UTF-8 <span class="code-separator">/</span> Отступ: 4 пробела</span></div>`;
}

function sceneHTML() {
  if (isFunctions()) return functionScene({trace,cursor,lesson:context().id,input:context().inputs,feedback,mode:active().mode});
  if (isLists()) return listScene({trace,cursor,lesson:context().id,input:context().inputs,feedback,mode:active().mode});
  if (isLoops()) return loopScene({trace,cursor,lesson:context().id,input:context().inputs,feedback,mode:active().mode});
  if (isLogic()) return logicScene({trace,cursor,lesson:context().id,input:context().inputs,feedback,mode:active().mode});
  if (isComparisons()) return comparisonScene({trace,cursor,lesson:context().id,input:context().inputs,feedback,mode:active().mode});
  if (isVariables()) return variableScene({trace,cursor,lesson:context().id,feedback,mode:active().mode});
  const seen = trace.slice(0, cursor + 1);
  const c = context();
  const nested = c.id === 'nested';
  const unhappy = active().mode === 'error' && feedback === false;
  return `<div class="scene-top"><span class="eyebrow"><span class="live-dot"></span> Отдел принятия решений</span><span class="scene-caption">${nested ? 'ELIF помогает с внутренним if' : 'Дело рассматривается строго по порядку'}</span></div>
    <div class="characters">${characters.map((character, index) => {
      const last = seen.filter(s => s.actor === character.id).at(-1);
      const state = unhappy ? 'unhappy' : last?.state ?? 'waiting';
      const statuses = { waiting: done() ? 'Не проверялся' : 'Ожидает дело', checking: 'Проверяет условие', success: 'Решение принято', rejected: 'Условие ложно', unhappy: 'В деле ошибка' };
      let speech = character.quote;
      if (last?.state === 'checking') speech = `«${last.expression}»… Проверим по документам.`;
      else if (last?.state === 'rejected') speech = character.id === 'if' ? 'Не соответствует. Передаю дело дальше.' : 'И здесь отказ. Передайте начальнику.';
      else if (last?.state === 'success') speech = character.id === 'else' ? 'Остальные отказались. Разберёмся.' : 'Условие истинно. Ветка одобрена.';
      else if (done()) speech = 'Дело до меня не дошло. Таков порядок.';
      if (unhappy) speech = 'В документах несоответствие. Вернитесь к коду.';
      return `<article class="character ${state}" data-character="${character.id}"><div class="speech">${escape(speech)}</div><div class="portrait-wrap"><span class="cabinet">КАБ. 0${index + 1}</span>${portrait(character)}<span class="decision-stamp" aria-hidden="true">${state === 'success' ? 'ОДОБРЕНО' : state === 'rejected' ? 'ОТКАЗ' : state === 'checking' ? 'НА ПРОВЕРКЕ' : ''}</span></div><div class="character-label"><span class="character-number">0${index + 1}</span><div><h3>${character.name}</h3><p>${nested && character.id === 'elif' ? 'Сегодня: внутренний if' : character.position}</p></div><span class="character-state" title="${statuses[state]}" aria-label="${statuses[state]}"></span></div><span class="sr-only">${statuses[state]}</span></article>`;
    }).join('')}</div>`;
}

function finalExplanation() {
  const c = context();
  const checks = trace.filter(s => Object.hasOwn(s, 'result')).map(s => `${s.expression} → ${s.result ? 'True' : 'False'}`).join('; ');
  if (c.id === 'chain') return `Проверки: ${checks}. ${c.age >= 18 ? 'Выбран if; условие elif не вычислялось, else пропущен.' : c.age >= 16 ? 'Выбран elif; else пропущен.' : 'Оба условия ложны, поэтому выбран else.'}`;
  if (c.id === 'indent') return `Проверки: ${checks}. Последний print() находится вне блока if и выполняется всегда.`;
  if (c.id === 'nested') return `Проверки: ${checks}. ${c.age < 18 ? 'Внешнее условие ложно, поэтому внутренний if не вычислялся.' : 'После входа во внешний if проверен внутренний if; выбран его соответствующий блок.'}`;
  return `Проверки: ${checks}. ${c.id === 'multiple' ? 'После выбора одной ветки остальные условия цепочки не вычисляются.' : c.age < 18 && c.id === 'if' ? 'Блок if пропущен, других команд в примере нет.' : 'Выполнен только соответствующий условию блок.'}`;
}
function executionHTML() {
  if (isFunctions()) return functionResult({trace,cursor});
  if (isLists()) return listResult({trace,cursor});
  if (isLoops()) return loopResult({trace,cursor});
  if (isLogic()) return logicResult({trace,cursor});
  if (isComparisons()) return comparisonResult({trace,cursor});
  if (isVariables()) return variableResult({trace,cursor,mode:active().mode});
  const current = trace[cursor];
  const outputs = trace.slice(0, cursor + 1).filter(s => 'output' in s).map(s => s.output);
  return `<div class="result-top"><span>${icon('code', 16)} Вывод программы</span><span class="simulation-tag">УЧЕБНАЯ СИМУЛЯЦИЯ</span></div>
    <div class="terminal ${outputs.length ? 'has-output' : ''}" aria-label="Вывод программы">${outputs.length ? outputs.map(o => `<div><span aria-hidden="true">› </span>${escape(o)}</div>`).join('') : `<span class="terminal-empty">${done() ? 'Программа завершилась без вывода.' : cursor >= 0 ? 'Пока ничего не выведено…' : active().mode === 'predict' && feedback === null ? 'Сначала выберите и проверьте свой ответ.' : 'Запустите код — здесь появится результат.'}</span>`}</div>
    <div class="execution-explanation" role="status" aria-live="polite">${current ? `${icon(done() ? 'check' : 'arrow', 18)}<p><strong>${done() ? 'Рассмотрение завершено. ' : `Шаг ${cursor + 1} из ${trace.length}. `}</strong>${escape(current.message)}${done() ? ` ${escape(finalExplanation())}` : ''}</p>` : `${icon('bulb', 18)}<p>${active().mode === 'predict' ? 'Предскажите вывод, затем запустите симуляцию и проследите за проверками.' : active().mode === 'learn' ? 'Нажимайте «По шагам», чтобы читать каждую проверку. «Запустить» покажет весь процесс.' : 'Меняйте входные данные, запускайте программу и следите за порядком проверок.'}</p>`}</div>`;
}

function controlHTML() {
  if (isFunctions()) return functionControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  if (isLists()) return listControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  if (isLoops()) return loopControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  if (isLogic()) return logicControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  if (isComparisons()) return comparisonControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  if (isVariables()) return variableControls({lesson:active().lesson,input:active().inputs[active().lesson],buttons:buttonsHTML(),results:active().results});
  const invalid = !validAge(ageDraft);
  const c = context();
  return `<div class="input-panel"><div class="section-heading"><span class="eyebrow">Входящие документы</span><span class="small-tag">int</span></div>
    <div class="variable-label"><label for="age-input">Возраст заявителя <code>age</code></label><input id="age-input" type="number" inputmode="numeric" min="0" max="120" step="1" value="${escape(ageDraft)}" aria-describedby="age-hint" ${invalid ? 'aria-invalid="true"' : ''}></div>
    <input id="age-range" class="age-range" type="range" min="0" max="120" step="1" value="${progress.age}" aria-label="Возраст заявителя: ползунок"><div class="range-labels"><span>0 лет</span><span>60</span><span>120 лет</span></div>
    <p id="age-hint" class="input-hint ${invalid ? 'invalid' : ''}">${invalid ? 'Введите целое число от 0 до 120.' : 'Измените возраст. Проверьте границы 16 и 18 лет.'}</p>
    ${c.id === 'nested' ? `<label class="toggle-label"><input id="has-pass" type="checkbox" ${progress.hasPass ? 'checked' : ''}><span>Есть пропуск <code>has_pass</code></span></label>` : ''}
    <div id="execution-buttons">${buttonsHTML()}</div></div>`;
}
function fieldsInvalid() {
  const c=context();
  return isFunctions()?Object.keys(functionInputErrors(c.id,c.inputs)).length>0:isLists()?Object.keys(listInputErrors(c.id,c.inputs)).length>0:isLoops()?Object.keys(loopInputErrors(c.id,c.inputs)).length>0:isLogic()?Object.keys(logicInputErrors(c.id,c.inputs)).length>0:isComparisons()?Object.keys(comparisonInputErrors(c.id,c.inputs)).length>0:isVariables()?Object.keys(inputErrors(c.id,c.inputs)).length>0:!validAge(ageDraft);
}
function buttonsHTML() {
  const invalid = fieldsInvalid();
  const blocked = invalid || (active().mode === 'predict' && feedback === null);
  return `<div class="run-controls ${isLoops()?'loop-run-controls':''}"><button class="button primary" data-action="run" ${blocked || running ? 'disabled' : ''}>${icon('play', 17)}${running ? 'Идёт проверка…' : 'Запустить'}</button><button class="button step-button" data-action="step" ${blocked || running ? 'disabled' : ''}>${icon('step', 17)}По шагам</button></div><div class="secondary-controls"><button class="text-button" data-action="reset-run">${icon('reset', 15)} Сбросить</button>${isQuiz() || hasFields() ? '' : `<button class="text-button" data-action="next-example">Следующий пример ${icon('arrow', 15)}</button>`}${isLoops()?`<button class="text-button loop-stop-button" data-action="stop-loop" ${cursor<0||done()?'disabled':''}>Остановить выполнение</button>`:''}${running ? '<button class="text-button" data-action="pause">Пауза</button>' : ''}</div>`;
}

function quizHTML() {
  const e = exercise();
  const items = group();
  const n = active().positions[active().mode];
  const result = active().results[e.id];
  return `<div class="quiz-panel"><div class="section-heading"><span class="eyebrow">Дело № ${String(n + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>${result?.solved ? `<span class="solved-tag">${icon('check', 13)} Решено</span>` : ''}</div>
    <h3>${e.title}</h3><p class="quiz-question">${e.question}</p><button class="glossary-help-button glossary-task-help" data-action="glossary-help" aria-label="Справка к заданию">Справка</button>
    <fieldset class="choices"><legend class="sr-only">Выберите ответ</legend>${e.options.map((option, i) => `<label class="choice ${choice === i ? 'selected' : ''} ${feedback !== null && i === e.answer ? 'correct-choice' : ''} ${feedback === false && choice === i ? 'wrong-choice' : ''}"><input type="radio" name="answer" value="${i}" ${choice === i ? 'checked' : ''} ${feedback !== null ? 'disabled' : ''}><span class="option-letter">${String.fromCharCode(65 + i)}</span><span>${escape(option)}</span></label>`).join('')}</fieldset>
    ${feedback === null ? `<button class="button primary check-answer" data-action="check-answer" ${choice === null ? 'disabled' : ''}>Проверить ответ ${icon('arrow', 17)}</button>` : `<div class="answer-feedback ${feedback ? 'right' : 'wrong'}" role="status"><strong>${feedback ? 'Верно. Документы в порядке.' : 'Есть несоответствие. Разберёмся.'}</strong><p>${escape(e.explanation)}</p></div><div class="feedback-actions"><button class="text-button" data-action="retry">${icon('reset', 15)} Повторить</button>${active().mode === 'error' ? `<button class="text-button" data-action="toggle-fix">${corrected ? 'Исходный код' : 'Показать исправление'} ${icon('code', 15)}</button>` : ''}</div>`}
    ${active().mode === 'predict' && feedback !== null ? `<div id="execution-buttons">${buttonsHTML()}</div>` : ''}
    <div class="quiz-pagination"><button class="icon-button" data-action="prev-exercise" aria-label="Предыдущее упражнение" ${n === 0 ? 'disabled' : ''}>←</button><div>${items.map((item, i) => `<button data-action="pick-exercise" data-value="${i}" class="exercise-dot ${i === n ? 'active' : ''} ${active().results[item.id]?.solved ? 'solved' : ''}" aria-label="Упражнение ${i + 1}${active().results[item.id]?.solved ? ', решено' : ''}" ${i === n ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div><button class="icon-button" data-action="next-exercise" aria-label="Следующее упражнение" ${n === items.length - 1 ? 'disabled' : ''}>→</button></div></div>`;
}

function sidebarHTML() {
  const topics = ['Переменные','Сравнения','Условные конструкции','Логические операторы','Циклы','Списки','Функции'];
  return `<aside class="sidebar ${mobileNav?'mobile-open':''}" aria-label="Учебные темы"><a href="#" class="brand" data-action="home" aria-label="Главная: отдел суровых объяснений"><span class="brand-mark">{<span>п</span>}</span><span>PYTHON<span class="brand-sub">ОТДЕЛ ОБЪЯСНЕНИЙ</span></span></a><div class="sidebar-section-title">УЧЕБНОЕ ДЕЛО <span>№ 001</span></div><nav aria-label="Программа курса"><ol class="topic-list">${topics.map((name,i)=>{
    const available = i<=6, selected=progress.module===i+1;
    return `<li class="${selected?'current-topic':''}"><button class="topic-button" data-action="${available?'module':'future'}" data-value="${available?i+1:escape(name)}" ${selected?'aria-current="page"':''}><span class="topic-number">0${i+1}</span><span>${name}</span>${available?`<span class="topic-open">${selected?'−':'+'}</span>`:'<span class="soon">скоро</span>'}</button>${selected?`<ol class="lesson-list">${moduleLessons().map((l,index)=>`<li><button data-action="lesson" data-value="${l.id}" class="${active().lesson===l.id&&!isWrite()&&(!isQuiz()||isComparisons()||isLogic()||isLoops()||isLists()||isFunctions())?'selected':''}"><span data-completed="${l.id}">${active().completed.includes(l.id)?icon('check',13):'·'}</span><span class="lesson-nav-title">${hasFields()?`${index+1}. `:''}${l.title}</span></button></li>`).join('')}</ol>`:''}</li>`;
  }).join('')}<li><button class="topic-button" data-action="glossary-page"><span class="topic-number">08</span><span>Справочное бюро</span><span class="topic-open">↗</span></button></li><li><button class="topic-button" data-action="syntax-page"><span class="topic-number">09</span><span>Синтаксис</span><span class="topic-open">↗</span></button></li></ol></nav><div class="sidebar-bottom"><div class="progress-heading"><span>Прогресс модуля ${String(progress.module).padStart(2,'0')}</span><strong data-progress-percent></strong></div><div class="progress-track"><div data-progress-bar></div></div><p data-progress-count></p><p class="course-total" data-course-count></p><button class="reference-link" data-action="help">${icon('book',18)} Памятка модуля ${icon('arrow',16)}</button><div class="local-note">${icon('shield',15)} Прогресс хранится на устройстве</div></div></aside>`;
}

function render() {
  const reopenSyntax = syntaxPageOpen();
  closeSyntax({focus:false});
  const reopenGlossary = glossaryPageOpen();
  closeGlossary({focus:false});
  applySettings();
  document.body.classList.toggle('variables-module',isVariables());
  document.body.classList.toggle('comparison-module',isComparisons());
  document.body.classList.toggle('logic-module',isLogic());
  document.body.classList.toggle('loops-module',isLoops());
  document.body.classList.toggle('lists-module',isLists());
  document.body.classList.toggle('functions-module',isFunctions());
  const l = lessonById(active().lesson);
  const stats = progressCount(progress);
  $('#app').innerHTML = `${sidebarHTML()}<div class="app-content"><header class="topbar"><div class="breadcrumb"><button class="icon-button mobile-menu" data-action="menu" aria-label="Открыть меню">${icon('menu')}</button><span>Курс Python</span><span class="crumb-slash">/</span><strong>${metadata().title}</strong></div><div class="top-actions">${glossaryReturn ? '<button class="glossary-return-button" data-action="glossary-return">← К исходному заданию</button>' : ''}<button class="glossary-help-button" data-action="glossary-help">Справка</button><span class="edition">ПРОТОТИП <span>01</span></span><button class="icon-button" data-action="settings" aria-label="Настройки">${icon('settings')}</button></div></header>
    <main id="main" tabindex="-1"><div class="page-heading"><div><p class="eyebrow"><span class="red-rule"></span> МОДУЛЬ ${String(progress.module).padStart(2,'0')} <span class="eyebrow-divider">/</span> ${metadata().eyebrow}</p><h1>${metadata().heading}</h1><p class="page-description">${isQuiz() ? 'Сначала ваше решение. Затем — служебное разбирательство.' : metadata().subtitle}</p></div><div class="module-stamp" aria-label="${metadata().title}, Python 3"><span>ОТДЕЛ PYTHON 3</span><strong>${metadata().stamp}</strong><span>ОСНОВАНИЕ: ЗДРАВЫЙ СМЫСЛ</span></div></div>
    <div id="storage-warning" class="notice warning" ${storageUnavailable ? '' : 'hidden'}>Браузер ограничил локальное хранилище. В этой сессии можно учиться, но сохранение после закрытия не гарантируется.</div>
    <div class="notice future-notice" ${futureTopic ? '' : 'hidden'}><span><strong>${escape(futureTopic)}</strong> — будущий модуль. Доступны модули 01 «Переменные», 02 «Сравнения», 03 «Условные конструкции», 04 «Логические операторы», 05 «Циклы», 06 «Списки» и 07 «Функции».</span><button class="icon-button" data-action="close-future" aria-label="Закрыть уведомление">${icon('close', 16)}</button></div>
    <div class="mode-tabs ${writeKey() ? 'mode-tabs-5' : ''}" role="tablist" aria-label="Режим обучения">${Object.entries(modes()).map(([mode, label], i) => `<button role="tab" id="tab-${mode}" aria-selected="${mode === active().mode}" aria-controls="learning-panel" tabindex="${mode === active().mode ? '0' : '-1'}" class="${mode === active().mode ? 'active' : ''}" data-action="mode" data-value="${mode}"><span class="mode-index">0${i + 1}</span>${label}${mode === active().mode ? '<span class="tab-active-dot"></span>' : ''}</button>`).join('')}</div>
    <section id="learning-panel" role="tabpanel" aria-labelledby="tab-${active().mode}"><div class="lesson-heading"><h2>${isWrite() ? writeLabel : isQuiz() ? modeLabels[active().mode] : l.label}</h2><span>${isWrite() ? `<span data-write-counter>${writeCounter(writeKey())}</span>` : isQuiz() ? `${moduleExercises().filter(e=>active().results[e.id]?.solved).length} из ${moduleExercises().length} упражнений решено` : `Урок ${moduleLessons().findIndex(item => item.id === l.id) + 1} из ${moduleLessons().length}`}${!isQuiz()&&!isWrite()?' <b data-lesson-status></b>':''}</span></div>
    ${isWrite() ? writePanelHTML(writeKey()) : `${isFunctions()&&!isQuiz()&&l.subtitle?`<p class="function-lesson-subtitle">${escape(l.subtitle)}</p>`:''}<section class="scene" aria-label="Интерактивная сцена с сотрудниками отдела" id="scene">${sceneHTML()}</section>
    <div class="workspace"><div class="code-and-result"><section class="code-panel" aria-label="Код примера" id="code-panel">${codeHTML()}</section><section class="result-panel" aria-label="Результат выполнения" id="result-panel" ${active().mode === 'error' ? 'hidden' : ''}>${executionHTML()}</section>${active().mode === 'error' ? '<p class="syntax-note">Код здесь намеренно содержит ошибку. Исправленный вариант доступен после ответа. Произвольный код не выполняется.</p>' : ''}</div><div id="control-panel">${isQuiz() ? quizHTML() : controlHTML()}</div></div>`}
    <aside class="lesson-note">${icon('bulb', 22)}<div><span class="eyebrow">В служебную записку</span><p>${isWrite() ? escape(writeNote) : isQuiz() ? 'Ошибиться в упражнении можно. Сохранится число попыток, а решённое упражнение останется решённым. Любое дело можно рассмотреть повторно.' : escape(l.note)}</p></div><span class="note-number">§ ${isQuiz() ? String(progress.module).padStart(2,'0') : String(moduleLessons().findIndex(item => item.id === l.id) + 1).padStart(2, '0')}</span></aside>
    <details class="theory"><summary>${isWrite() ? 'Как проверяется решение' : 'Как читать эту сцену'} ${icon('book', 16)}</summary><div>${isWrite()?writeTheory(writeKey()):isFunctions()?'<p><strong>stdout, return и области имён учитываются отдельно.</strong> Сначала def создаёт чертёж. При вызове аргументы связываются с параметрами, появляется локальная область. Курьер показывает значение вызова. Печать — отдельный канал, а возврат None не является ошибкой. После возврата управление продолжается на вызывающей строке.</p>':isLists()?'<p><strong>Опись, объект и результат — разные сведения.</strong> Номерки показывают позиции, карточки — значения. Длина и последний индекс не совпадают. Сравните колонки «До», «Сейчас» и «Результат операции». None — результат некоторых методов, а у инструкции del возвращаемого значения нет. Картотека показывает общие ссылки и поверхностные копии.</p>':isLoops()?'<p><strong>Читайте каждый проход.</strong> Жёлтая строка — текущее действие. Конвейер показывает элемент, таблица — связи имён. У каждого уровня собственные итерации и причина выхода. Приёмка показывает else именно этого цикла. Лимит и ручная остановка не являются штатным завершением Python и не запускают else.</p>':isLogic()?'<p><strong>Дерево показывает группировку и выполнение.</strong> Жёлтый узел вычисляется сейчас, зелёный уже вернул значение с точным типом, серый пропущен. Счётчик check() учитывает только вызовы. Приоритет не отменяет чтение слева направо. В таблицах выберите строку, чтобы проверить соответствующее выражение.</p>':isComparisons()?'<p><strong>Схема показывает вычисления.</strong> Числовая прямая сопоставляет величины; строки разобраны по кодовым точкам Unicode. Журнал показывает проверки по порядку и явно отмечает пропущенные выражения. Средний операнд цепочки имеет счётчик вычислений. False — результат, TypeError — остановка выполнения.</p>':isVariables()?'<p><strong>Реестр — схема связей.</strong> После каждого шага таблица показывает имена, литералы значений, типы и условные ссылки. NAME регистрирует имя, VALUE меняет запись, TYPE проверяет тип. Скомканная карточка не означает уничтожение объекта.</p>':'<p><strong>Код — главный документ.</strong> Персонажи показывают порядок проверок. Их должности не являются понятиями Python. В уроке о вложенности заместитель показывает второй <code>if</code>, а начальник — выбранный <code>else</code>.</p>'}${isWrite()?'':`<p>Жёлтая строка выполняется сейчас, зелёная строка уже вывела результат. После завершения пропущенные строки приглушены. Статус «не проверялся» означает, что эта ветка не участвовала в выборе.</p><p>Это точная симуляция заданных сценариев, а не интерпретатор Python. Поле кода доступно для чтения; изменяются только предусмотренные входные данные.</p>`}</div></details>
    </section><footer class="footer"><span>ОТДЕЛ СУРОВЫХ ОБЪЯСНЕНИЙ <span class="footer-dot">·</span> PYTHON 3</span><span>Без регистрации. По существу.</span></footer></main></div>
    <dialog id="settings-dialog" aria-labelledby="settings-title"><div class="dialog-heading"><p class="eyebrow">ВНУТРЕННИЙ РЕГЛАМЕНТ</p><button class="icon-button" data-action="close-dialog" aria-label="Закрыть настройки">${icon('close')}</button></div><h2 id="settings-title">Настройки отдела</h2><label class="setting"><span><strong>Сократить анимации</strong><small>Меньше движений, быстрее выполнение</small></span><input type="checkbox" id="reduced-motion" ${progress.settings.reducedMotion ? 'checked' : ''}></label><label class="setting"><span><strong>Крупный код</strong><small>Увеличить моноширинный шрифт</small></span><input type="checkbox" id="large-code" ${progress.settings.largeCode ? 'checked' : ''}></label><p class="dialog-note">Уроки, результаты, выбранный режим и настройки сохраняются в этом браузере. Интернет и учётная запись не нужны.</p><div class="reset-zone"><button class="button danger" data-action="ask-reset">Сбросить весь прогресс</button><div id="reset-confirmation" hidden><p>Будут удалены результаты всех упражнений, отметки уроков и настройки. Отменить это действие нельзя.</p><button class="button danger" data-action="confirm-reset">Да, начать заново</button><button class="text-button" data-action="cancel-reset">Отмена</button></div></div></dialog>
    <dialog id="help-dialog" aria-labelledby="help-title"><div class="dialog-heading"><p class="eyebrow">СПРАВОЧНЫЙ ЛИСТ № ${String(progress.module).padStart(2,'0')}</p><button class="icon-button" data-action="close-dialog" aria-label="Закрыть справочник">${icon('close')}</button></div><h2 id="help-title">Без двусмысленностей</h2><dl class="reference">${isVariables()?variableReference:isComparisons()?comparisonReference:isLogic()?logicReference:isLoops()?loopReference:isFunctions()?functionReference:isLists()?listReference:conditionReference}</dl></dialog>`;
  updateProgress();
  if (isWrite()) mountWrite(writeKey());
  if (reopenSyntax) openSyntax();
  if (reopenGlossary) openGlossary('page');
}

function updateExecution() {
  $('#scene').innerHTML = sceneHTML();
  if(isLoops()){const belt=$('.conveyor-parts'),part=$('.part-current');if(belt&&part)belt.scrollLeft+=part.getBoundingClientRect().left-belt.getBoundingClientRect().left-(belt.clientWidth-part.clientWidth)/2;}
  if(isLists()){const shelf=$('.shelf-cells'),cell=$('.selected-cell,.added-cell,.changed-cell');if(shelf&&cell)shelf.scrollLeft+=cell.getBoundingClientRect().left-shelf.getBoundingClientRect().left-(shelf.clientWidth-cell.clientWidth)/2;}
  $('#code-panel').innerHTML = codeHTML();
  $('#result-panel').innerHTML = executionHTML();
  const controls=$('#execution-buttons');
  if(controls){const html=buttonsHTML();if(executionControlsCache.get(controls)!==html){controls.innerHTML=html;executionControlsCache.set(controls,html);}}
  updateProgress();
}
function finishLesson() {
  if (!done() || isQuiz()) return;
  const last=trace[cursor];
  if (isLoops()) {
    if(last.practice)progress=recordAnswer(progress,last.practice.id,last.practice.correct);
    if(last.termination==='stopped'||last.error&&!last.practice||last.termination==='limit'&&active().lesson!=='loop-infinite'&&!last.practice){save();return;}
  } else if (last.error && !isComparisons() && !isLists() && !isFunctions()) return;
  if (hasFields() && !isLoops() && last.practice) progress=recordAnswer(progress,last.practice.id,last.practice.correct);
  const practiceDone = isFunctions() ? active().lesson!=='fn-practice'||functionTasks.every(t=>active().results[t.id]?.solved) : isLists() ? active().lesson!=='list-practice'||listTasks.every(t=>active().results[t.id]?.solved) : isLoops() ? active().lesson!=='loop-practice'||loopTasks.every(t=>active().results[t.id]?.solved) : isLogic() ? active().lesson!=='l-practice'||logicTasks.every(t=>active().results[t.id]?.solved) : isComparisons() ? active().lesson!=='c-practice'||comparisonTasks.every(t=>active().results[t.id]?.solved) : !isVariables()||active().lesson!=='v-practice'||practiceTasks.every(t=>active().results[t.id]?.solved);
  if (practiceDone && !active().completed.includes(active().lesson)) active().completed.push(active().lesson);
  save();
}

function prepareTrace() {
  const c = context();
  trace = isVariables() ? simulateVariables(c.id,c.inputs).trace : isComparisons() ? simulateComparisons(c.id,c.inputs).trace : isLogic() ? simulateLogic(c.id,c.inputs).trace : isLoops() ? simulateLoops(c.id,c.inputs).trace : isFunctions() ? simulateFunctions(c.id,c.inputs).trace : isLists() ? simulateLists(c.id,c.inputs).trace : simulate(c.id, c.age, c.hasPass).trace;
  cursor = -1;
}
function step() {
  if (running || (!isQuiz() && fieldsInvalid()) || (active().mode === 'predict' && feedback === null) || active().mode === 'error') return;
  if (!trace.length || done()) prepareTrace();
  cursor++;
  finishLesson();
  updateExecution();
  $('[data-action="step"]')?.focus({ preventScroll: true });
}
function run() {
  if (running || (!isQuiz() && fieldsInvalid()) || (active().mode === 'predict' && feedback === null) || active().mode === 'error') return;
  cancel();
  if (!trace.length || done()) prepareTrace();
  running = true;
  const currentGeneration = generation;
  const tick = () => {
    if (currentGeneration !== generation) return;
    cursor++;
    if (done()) { running = false; finishLesson(); }
    updateExecution();
    if (running) timer = setTimeout(tick, progress.settings.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 90 : 850);
  };
  tick();
}
function setAge(value, source) {
  ageDraft = value;
  clearExecution();
  const valid = validAge(value);
  if (valid) { progress.age = Number(value); save(); }
  const number = $('#age-input');
  const range = $('#age-range');
  if (source !== 'number') number.value = value;
  if (valid) range.value = value;
  number.setAttribute('aria-invalid', String(!valid));
  $('#age-hint').textContent = valid ? 'Измените возраст и запустите код снова.' : 'Введите целое число от 0 до 120.';
  $('#age-hint').classList.toggle('invalid', !valid);
  updateExecution();
}
function goMode(mode) {
  if (!Object.hasOwn(modes(), mode)) return;
  if (isWrite()) leaveWrite();
  clearExecution(); choice = null; feedback = null; corrected = false;
  active().mode = mode;
  if ((isComparisons()||isLogic()||isLoops()||isLists()||isFunctions()) && ['predict','error'].includes(mode)) {
    const index=group().findIndex(e=>e.lesson===active().lesson);
    active().positions[mode]=Math.max(0,index);
  }
  ageDraft = String(progress.age);
  save(); render();
  $(`#tab-${mode}`).focus({ preventScroll: true });
}
function pickExercise(n) {
  if (!Number.isInteger(n) || n < 0 || n >= group().length) return;
  clearExecution(); choice = null; feedback = null; corrected = false;
  active().positions[active().mode] = n;
  if(isComparisons()||isLogic()||isLoops()||isLists()||isFunctions())active().lesson=group()[n].lesson;
  save(); render();
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  const value = button.dataset.value;
  if (button.tagName === 'A') event.preventDefault();
  if (action === 'glossary-page') { mobileNav=false; $('.sidebar')?.classList.remove('mobile-open'); openGlossary('page'); }
  else if (action === 'syntax-page') { closeGlossary({focus:false}); mobileNav=false; $('.sidebar')?.classList.remove('mobile-open'); openSyntax(); }
  else if (action === 'glossary-help') openGlossary('context');
  else if (action === 'glossary-return') returnFromGlossaryLesson();
  else if (action === 'mode') goMode(value);
  else if (action === 'lesson') {
    clearExecution(); choice = null; feedback = null; corrected = false; mobileNav = false;
    active().lesson = lessonById(value).id; active().mode = 'learn';
    if (!hasFields()) { progress.age = lessonById(value).defaultAge; ageDraft = String(progress.age); }
    save(); render();
  } else if (action === 'module') {
    if (![1,2,3,4,5,6,7].includes(Number(value))) return;
    clearExecution(); choice=null; feedback=null; corrected=false; mobileNav=false; futureTopic='';
    progress.module=Number(value); ageDraft=String(progress.age); save(); render();
  } else if (action === 'function-reset-values') {
    changeFunctionFields(functionDefaults(active().lesson),true);
  } else if (action === 'list-reset-values') {
    changeListFields(listDefaults(active().lesson),true);
  } else if (action === 'list-pick-index') {
    if(['list-index','list-negative','list-change'].includes(active().lesson))changeListFields({index:value},true);
  } else if (action === 'list-slice-preset') {
    const preset=listSlicePresets[Number(value)];if(preset)changeListFields(preset,true);
  } else if (action === 'list-count') {
    const old=active().inputs[active().lesson],count=Math.max(0,Math.min(8,Number(old.count)+Number(value)));
    changeListFields({count:String(count),dataset:old.dataset==='empty'&&count?'wardrobe':old.dataset},true);
  } else if (action === 'loop-reset-values') {
    changeLoopFields(loopDefaults(active().lesson),true);
  } else if (action === 'stop-loop') {
    if(isLoops()&&cursor>=0&&!done()){cancel();trace=stopLoopTrace(trace,cursor);cursor=trace.length-1;updateExecution();}
  } else if (action === 'logic-row') {
    changeLogicFields({op:button.dataset.op,a:button.dataset.a==='true',b:button.dataset.b==='true'},true);
  } else if (action === 'logic-reset-values') {
    changeLogicFields(logicDefaults(active().lesson),true);
  } else if (action === 'comparison-preset') {
    const preset=comparisonPresets[active().lesson]?.[Number(value)];
    if(preset)changeComparisonFields(preset.values,true);
  } else if (action === 'comparison-reset-values') {
    changeComparisonFields(comparisonDefaults(active().lesson),true);
  } else if (action === 'variable-preset') {
    changeVariableField(button.dataset.field,value,true);
  } else if (action === 'run') run();
  else if (action === 'step') step();
  else if (action === 'pause') { cancel(); updateExecution(); }
  else if (action === 'reset-run') { clearExecution(); updateExecution(); }
  else if (action === 'next-example') {
    const examples = [17, 18, 15, 16, 0, 65];
    setAge(String(examples[(examples.indexOf(progress.age) + 1) % examples.length]), 'next');
  } else if (action === 'future') { futureTopic = value; mobileNav = false; render(); }
  else if (action === 'close-future') { futureTopic = ''; render(); }
  else if (action === 'current-module' || action === 'home') { mobileNav = false; goMode('learn'); }
  else if (action === 'menu') { mobileNav = !mobileNav; render(); }
  else if (action === 'settings') $('#settings-dialog').showModal();
  else if (action === 'help') $('#help-dialog').showModal();
  else if (action === 'close-dialog') button.closest('dialog').close();
  else if (action === 'ask-reset') $('#reset-confirmation').hidden = false;
  else if (action === 'cancel-reset') $('#reset-confirmation').hidden = true;
  else if (action === 'confirm-reset') {
    clearExecution(); progress = defaults(); ageDraft = '17'; choice = null; feedback = null; corrected = false; futureTopic = '';
    save(); render();
  } else if (action === 'check-answer' && choice !== null && feedback === null) {
    const e = exercise();
    feedback = choice === e.answer;
    progress = recordAnswer(progress, e.id, feedback);
    save(); render();
    $('.answer-feedback')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else if (action === 'retry') { clearExecution(); choice = null; feedback = null; corrected = false; render(); }
  else if (action === 'toggle-fix') { corrected = !corrected; $('#code-panel').innerHTML = codeHTML(); button.innerHTML = `${corrected ? 'Исходный код' : 'Показать исправление'} ${icon('code', 15)}`; }
  else if (action === 'prev-exercise') pickExercise(active().positions[active().mode] - 1);
  else if (action === 'next-exercise') pickExercise(active().positions[active().mode] + 1);
  else if (action === 'pick-exercise') pickExercise(Number(value));
});
document.addEventListener('input', event => {
  if(event.target.matches('input[data-function-field]:not([type=checkbox])')){changeFunctionFields({[event.target.dataset.functionField]:event.target.value});return;}
  if(event.target.matches('input[data-list-field]:not([type=checkbox])')){changeListFields({[event.target.dataset.listField]:event.target.value});return;}
  if(event.target.matches('input[data-loop-field]:not([type=checkbox])')){changeLoopFields({[event.target.dataset.loopField]:event.target.value});return;}
  if(event.target.matches('input[data-l-field]:not([type=checkbox])')) {changeLogicFields({[event.target.dataset.lField]:event.target.value});return;}
  if(event.target.matches('input[data-c-field]:not([type=checkbox])')) { changeComparisonFields({[event.target.dataset.cField]:event.target.value});return; }
  if (event.target.matches('input[data-v-field]:not([type=checkbox])')) { changeVariableField(event.target.dataset.vField,event.target.value); return; }
  if (event.target.id === 'age-input') setAge(event.target.value, 'number');
  else if (event.target.id === 'age-range') setAge(event.target.value, 'range');
});
document.addEventListener('change', event => {
  const target = event.target;
  if(target.matches('select[data-function-field],input[type=checkbox][data-function-field]')){changeFunctionFields({[target.dataset.functionField]:target.type==='checkbox'?target.checked:target.value},true);return;}
  if(target.matches('select[data-list-field],input[type=checkbox][data-list-field]')){changeListFields({[target.dataset.listField]:target.type==='checkbox'?target.checked:target.value},true);return;}
  if(target.matches('select[data-loop-field],input[type=checkbox][data-loop-field]')){changeLoopFields({[target.dataset.loopField]:target.type==='checkbox'?target.checked:target.value},true);return;}
  if(target.matches('select[data-l-field],input[type=checkbox][data-l-field]')) {changeLogicFields({[target.dataset.lField]:target.type==='checkbox'?target.checked:target.value},true);return;}
  if(target.matches('select[data-c-field],input[type=checkbox][data-c-field]')) {changeComparisonFields({[target.dataset.cField]:target.type==='checkbox'?target.checked:target.value},true);return;}
  if (target.matches('select[data-v-field], input[type=checkbox][data-v-field]')) { changeVariableField(target.dataset.vField,target.type==='checkbox'?target.checked:target.value,target.dataset.vField==='task'); return; }
  if (target.name === 'answer') {
    choice = Number(target.value);
    $('#control-panel').innerHTML = quizHTML();
    $(`input[name="answer"][value="${choice}"]`)?.focus();
  } else if (target.id === 'has-pass') {
    progress.hasPass = target.checked; clearExecution(); save(); updateExecution();
  } else if (target.id === 'reduced-motion' || target.id === 'large-code') {
    progress.settings[target.id === 'reduced-motion' ? 'reducedMotion' : 'largeCode'] = target.checked;
    applySettings(); save();
  }
});
document.addEventListener('keydown', event => {
  const tab = event.target.closest('[role="tab"]');
  if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    event.preventDefault();
    const list = Object.keys(modes());
    const index = list.indexOf(active().mode);
    goMode(list[event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length], true);
  }
});
function changeVariableField(key,value,rebuild=false) {
  if (!isVariables() || isQuiz()) return;
  const id=active().lesson;
  if (!variableLessonById(id).controls.some(f=>f.key===key)) return;
  active().inputs[id][key]=value;
  clearExecution(); save();
  if (rebuild) $('#control-panel').innerHTML=controlHTML();
  const errors=inputErrors(id,active().inputs[id]);
  for (const field of variableLessonById(id).controls) {
    const hint=document.getElementById(`hint-${field.key}`),input=document.getElementById(`v-${field.key}`);
    if (hint) hint.textContent=errors[field.key]??'';
    if (input) input.setAttribute('aria-invalid',String(!!errors[field.key]));
  }
  if ($('#identifier-status')) $('#identifier-status').innerHTML=identifierStatus(active().inputs[id]);
  if ($('#variable-error-summary')) $('#variable-error-summary').textContent=Object.keys(errors).length?'Исправьте входные данные перед запуском.':'';
  updateExecution();
}
function changeComparisonFields(values,rebuild=false) {
  if(!isComparisons()||isQuiz())return;
  const focusedId=document.activeElement?.id;
  const id=active().lesson;
  active().inputs[id]=comparisonInputs(id,{...active().inputs[id],...values});
  clearExecution();save();
  if(rebuild){$('#control-panel').innerHTML=controlHTML();if(focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});}
  const errors=comparisonInputErrors(id,active().inputs[id]);
  for(const field of comparisonLessonById(id).controls) {
    const hint=document.getElementById(`cmp-hint-${field.key}`),input=document.getElementById(`cmp-${field.key}`);
    if(hint)hint.textContent=errors[field.key]??'';
    if(input)input.setAttribute('aria-invalid',String(!!errors[field.key]));
  }
  if($('#comparison-error-summary'))$('#comparison-error-summary').textContent=Object.keys(errors).length?'Нужно проверить заполнение полей.':'';
  updateExecution();
}
function changeLogicFields(values,rebuild=false) {
  if(!isLogic()||isQuiz())return;
  const focusedId=document.activeElement?.id,id=active().lesson;
  if(values.task&&values.task!==active().inputs[id].task)values={...values,answer:'',partLeft:'',partOp:'',partRight:''};
  active().inputs[id]=logicInputs(id,{...active().inputs[id],...values});
  clearExecution();save();
  if(rebuild){$('#control-panel').innerHTML=controlHTML();if(focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});}
  const errors=logicInputErrors(id,active().inputs[id]);
  for(const field of logicLessonById(id).controls) {
    const hint=document.getElementById(`logic-hint-${field.key}`),input=document.getElementById(`logic-${field.key}`);
    if(hint)hint.textContent=errors[field.key]??'';
    if(input)input.setAttribute('aria-invalid',String(!!errors[field.key]));
  }
  if($('#logic-error-summary'))$('#logic-error-summary').textContent=Object.keys(errors).length?'Нужно заполнить поля перед запуском.':'';
  updateExecution();
}
function changeLoopFields(values,rebuild=false) {
  if(!isLoops()||isQuiz())return;
  const focusedId=document.activeElement?.id,id=active().lesson;
  if(values.task&&values.task!==active().inputs[id].task)values={...values,answer:''};
  active().inputs[id]=loopInputs(id,{...active().inputs[id],...values});
  clearExecution();save();
  if(rebuild)$('#control-panel').innerHTML=controlHTML();
  const errors=loopInputErrors(id,active().inputs[id]);
  for(const field of loopLessonById(id).controls){
    const hint=document.getElementById(`loop-hint-${field.key}`),input=document.getElementById(`loop-${field.key}`);
    if(hint)hint.textContent=errors[field.key]??'';
    if(input)input.setAttribute('aria-invalid',String(!!errors[field.key]));
  }
  if($('#loop-error-summary'))$('#loop-error-summary').textContent=Object.keys(errors).length?'Проверьте заполнение полей.':'';
  updateExecution();
  if(rebuild&&focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});
}
function changeListFields(values,rebuild=false) {
  if(!isLists()||isQuiz())return;
  const focusedId=document.activeElement?.id,id=active().lesson,old=active().inputs[id];
  if(values.task&&values.task!==old.task)values={...values,answer:''};
  if(values.dataset&&values.dataset!==old.dataset)values={...values,count:String(listDatasets[values.dataset]?.length??3)};
  if(values.method&&values.method!==old.method){
    if(values.method==='extend')values={...values,valueType:'list'};
    if(values.method==='insert')values={...values,valueType:'str',value:'Шарф'};
    if(values.method==='remove')values={...values,dataset:'duplicates',count:'3',valueType:'str',value:'Шляпа'};
  }
  if(values.valueType&&values.valueType!==old.valueType&&!('value'in values))values={...values,value:values.valueType==='bool'?'True':values.valueType==='int'?'15':id==='list-remove'?'Шляпа':'Зонт'};
  active().inputs[id]=listInputs(id,{...old,...values});clearExecution();save();
  if(rebuild)$('#control-panel').innerHTML=controlHTML();
  const errors=listInputErrors(id,active().inputs[id]);
  for(const f of listLessonById(id).controls){const hint=document.getElementById(`list-hint-${f.key}`),input=document.getElementById(`list-${f.key}`);if(hint)hint.textContent=errors[f.key]??'';if(input)input.setAttribute('aria-invalid',String(!!errors[f.key]));}
  if($('#list-error-summary'))$('#list-error-summary').textContent=Object.keys(errors).length?'Проверьте заполнение полей.':'';
  updateExecution();if(rebuild&&focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});
}
function changeFunctionFields(values,rebuild=false) {
 if(!isFunctions()||isQuiz())return;
 const focusedId=document.activeElement?.id,id=active().lesson,old=active().inputs[id];
 if(values.task&&values.task!==old.task)values={...values,answer:'',head:'',body:'',invoke:''};
 if(id==='fn-print-return'&&values.variant==='both'&&old.variant!=='both')values={...values,a:'2',b:'3'};
 active().inputs[id]=functionInputs(id,{...old,...values});clearExecution();save();
 if(rebuild)$('#control-panel').innerHTML=controlHTML();
 const errors=functionInputErrors(id,active().inputs[id]);
 for(const f of functionLessonById(id).controls){const hint=document.getElementById(`fn-hint-${f.key}`),input=document.getElementById(`fn-${f.key}`);if(hint)hint.textContent=errors[f.key]??'';if(input)input.setAttribute('aria-invalid',String(!!errors[f.key]));}
 if($('#function-error-summary'))$('#function-error-summary').textContent=Object.keys(errors).length?'Заполните поля и выберите варианты.':'';
 updateExecution();if(rebuild&&focusedId)document.getElementById(focusedId)?.focus({preventScroll:true});
}
const glossaryLessons = {1:variableLessons,2:comparisonLessons,3:conditionLessons,4:logicLessons,5:loopLessons,6:listLessons,7:functionLessons};
function glossaryLessonInfo({moduleId,lessonId}) {
  const lesson = glossaryLessons[moduleId]?.find(l => l.id === lessonId);
  return lesson ? {moduleId,lessonId,title:lesson.title} : null;
}
function openGlossaryLesson(link) {
  if (!glossaryLessonInfo(link) || (syntaxPageOpen() ? syntaxContext().busy : isWrite() && writeContext().busy)) return;
  if (!glossaryReturn) glossaryReturn = {
    syntax:syntaxPageOpen(),module:progress.module,lesson:active().lesson,mode:active().mode,positions:{...active().positions},
    age:progress.age,hasPass:progress.hasPass,ageDraft,trace,cursor,choice,feedback,corrected,
    write:isWrite() ? captureWriteSession() : null,scroll:window.scrollY
  };
  closeSyntax({focus:false});
  clearExecution(); choice=null; feedback=null; corrected=false; mobileNav=false;
  progress.module=link.moduleId; active().lesson=link.lessonId; active().mode='learn';
  if (!hasFields()) { progress.age=lessonById(link.lessonId).defaultAge; ageDraft=String(progress.age); }
  save(); render(); window.scrollTo(0,0); $('#main').focus({preventScroll:true});
}
function returnFromGlossaryLesson() {
  if (!glossaryReturn) return;
  const previous=glossaryReturn; glossaryReturn=null; clearExecution();
  progress.module=previous.module;
  Object.assign(active(),{lesson:previous.lesson,mode:previous.mode,positions:previous.positions});
  progress.age=previous.age; progress.hasPass=previous.hasPass; ageDraft=previous.ageDraft;
  trace=previous.trace; cursor=previous.cursor; choice=previous.choice; feedback=previous.feedback; corrected=previous.corrected;
  if (previous.write) restoreWriteSession(previous.write);
  save(); render();
  if (previous.syntax) openSyntax();
  window.scrollTo(0,previous.scroll); ($('#syntax-editor') ?? $('#write-editor') ?? $('#main')).focus({preventScroll:true});
}
configureGlossary({
  getContext:() => syntaxPageOpen() ? syntaxContext() : isWrite() ? writeContext() : {lessonId:context().id},
  lessonInfo:glossaryLessonInfo, openLesson:openGlossaryLesson,
  onOpen:() => { if (running) { cancel(); updateExecution(); } }
});

configureSyntax({onOpen:()=>{if(running){cancel();updateExecution();}}});
window.addEventListener('pagehide', cancel);
render();
