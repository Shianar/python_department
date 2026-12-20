import { glossaryEntries, glossaryCategories, entryById, searchGlossary, contextTerms } from './glossary-model.js';
import { snoskinPortrait } from './glossary-art.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const quotes = {
  welcome:'Все необходимые сведения находятся в архиве. Некоторые даже в правильных папках',
  search:'Сверяю с картотекой', found:'Документ обнаружен. Ознакомьтесь',
  absent:'В картотеке отсутствует. Это ещё не означает, что термина не существует',
  details:'Подробности имеются. Я предупреждал',
  context:'Объяснение предоставлю. Решение составите самостоятельно',
  none:'Отсутствие значения тоже требует документального оформления'
};
let options = {}, root, dialog, page, previousFocus, previousScroll = 0, mode = null;
let query = '', category = '', selected = null, recommended = [], history = [], sources = {};
let context = {}, motionTimer, underlying;
export function configureGlossary(callbacks) { options = callbacks; }
export const glossaryPageOpen = () => mode === 'page';
export const glossaryOpen = () => mode !== null;

function animate(kind) {
  root.classList.remove(...['card','glasses','drawer','stamp','look','close'].map(x => `g-motion-${x}`));
  clearTimeout(motionTimer);
  // Animation is only triggered on deliberate actions, never on every input event.
  void root.offsetWidth;
  root.classList.add(`g-motion-${kind}`);
  motionTimer = setTimeout(() => root?.classList.remove(`g-motion-${kind}`), 650);
}
function quote(key) { root.querySelector('[data-g-quote]').textContent = quotes[key]; }
function createRoot() {
  if (root) return;
  root = document.createElement('section');
  root.className = 'glossary';
  root.innerHTML = `<header class="g-heading"><div class="g-title"><p class="g-eyebrow">СПРАВОЧНОЕ БЮРО <span>ДЕЛО № 008</span></p><h1 id="glossary-title">Архивариус<br> <em>Сноскин.</em></h1><p class="g-subtitle">Архив терминов, операторов<br class="g-wide-break"> и прочих обстоятельств</p></div><div class="g-archivist">${snoskinPortrait()}<p data-g-quote>${quotes.welcome}</p></div><button class="g-close" data-g-action="close" aria-label="Закрыть справочное бюро">×</button></header>
  <div class="g-intro"><span>Не знать допустимо. Не уточнить — нарушение регламента.</span><span>${glossaryEntries.length} карточек · ${glossaryCategories.length} шкафов</span></div>
  <div class="g-tools"><form class="g-search" role="search"><label for="glossary-search">Что уточним?</label><div><span aria-hidden="true">⌕</span><input id="glossary-search" type="search" autocomplete="off" placeholder="Термин, символ или сообщение Python"><button type="button" data-g-action="clear" aria-label="Очистить поиск">×</button></div></form><label class="g-filter">Шкаф картотеки<select id="glossary-category"><option value="">Все категории</option>${glossaryCategories.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></label></div>
  <div class="g-context" hidden><p>К текущему заданию <span>Только объяснения, без готового решения</span></p><div data-g-context></div></div>
  <div class="g-catalog"><section class="g-index" aria-label="Найденные статьи"><p class="g-count" role="status" aria-live="polite"></p><ul class="g-results"></ul></section><article class="g-article" aria-label="Словарная статья"></article></div>
  <footer class="g-footer"><span>БЮРО ОТКРЫТО ДЛЯ ВСЕХ СЕМИ ОТДЕЛОВ</span><span>Сведения проверены. Решение — за вами.</span></footer>`;
  root.addEventListener('click', onClick);
  root.querySelector('.g-search').addEventListener('submit', event => { event.preventDefault(); quote('search'); animate(searchGlossary(query,category).length ? 'card' : 'look'); updateResults(true); });
  root.querySelector('#glossary-search').addEventListener('input', event => { query = event.target.value; updateResults(true); });
  root.querySelector('#glossary-category').addEventListener('change', event => { category = event.target.value; animate('drawer'); updateResults(true); });
  dialog = document.createElement('dialog');
  dialog.id = 'glossary-dialog'; dialog.setAttribute('aria-labelledby','glossary-title');
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeGlossary(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeGlossary(); });
  document.body.append(dialog);
  fetch(new URL('../glossary-sources.json', import.meta.url)).then(r => r.ok ? r.json() : {}).then(data => {
    sources = Object.fromEntries(Object.entries(data).filter(([, url]) => { try { const u = new URL(url); return u.protocol === 'https:'; } catch { return false; } }));
    if (mode) renderArticle();
  }).catch(() => { /* external source links are optional; the articles are fully local */ });
}
function markPage(open) {
  document.body.classList.toggle('glossary-page-open', open);
  const crumb = document.querySelector('.breadcrumb strong');
  if (crumb) {
    if (open) { crumb.dataset.courseTitle=crumb.textContent; crumb.textContent='Справочное бюро'; }
    else if (crumb.dataset.courseTitle) { crumb.textContent=crumb.dataset.courseTitle; delete crumb.dataset.courseTitle; }
  }
  document.querySelector('.skip-link')?.setAttribute('href',open ? '#glossary-page' : document.querySelector('#syntax-page') ? '#syntax-page' : '#main');
  document.querySelector('[data-action="glossary-page"]')?.setAttribute('aria-current', open ? 'page' : 'false');
  const original = document.querySelector('.current-topic .topic-button');
  if (original) open || document.querySelector('#syntax-page') ? original.removeAttribute('aria-current') : original.setAttribute('aria-current','page');
  const syntaxLink=document.querySelector('[data-action="syntax-page"]');
  if(document.querySelector('#syntax-page')) open ? syntaxLink?.removeAttribute('aria-current') : syntaxLink?.setAttribute('aria-current','page');
}
export function openGlossary(kind = 'context') {
  createRoot();
  if (mode) closeGlossary({focus:false});
  options.onOpen?.();
  previousFocus = document.activeElement;
  previousScroll = window.scrollY;
  context = options.getContext?.() ?? {};
  recommended = kind === 'context' ? contextTerms(context) : [];
  query = ''; category = ''; selected = null; history = [];
  mode = kind;
  root.querySelector('#glossary-search').value = query;
  root.querySelector('#glossary-category').value = category;
  const contextBox = root.querySelector('.g-context'); contextBox.hidden = !recommended.length;
  root.querySelector('[data-g-context]').innerHTML = recommended.map(id => `<button data-g-action="select" data-id="${id}">${esc(entryById(id).title)}</button>`).join('');
  root.querySelector('.g-close').setAttribute('aria-label',kind === 'page' ? 'Вернуться к учебному разделу' : 'Закрыть справочное бюро');
  if (kind === 'page') {
    page = document.createElement('main'); page.id = 'glossary-page'; page.tabIndex=-1; page.setAttribute('aria-labelledby','glossary-title');
    underlying=document.querySelector('#syntax-page')??document.querySelector('#main'); underlying.hidden = true;
    page.append(root); document.querySelector('.app-content').append(page); markPage(true); window.scrollTo(0,0);
  } else { dialog.append(root); dialog.showModal(); }
  updateResults(false); quote(kind === 'context' ? 'context' : 'welcome'); animate(kind === 'context' ? 'glasses' : 'drawer');
  root.querySelector('#glossary-search').focus({preventScroll:true});
}
export function closeGlossary({focus = true} = {}) {
  if (!mode) return;
  const wasPage = mode === 'page'; mode = null;
  if (dialog.open) dialog.close();
  if (wasPage) {
    root.remove(); page?.remove(); page = null;
    if (underlying?.isConnected) underlying.hidden=false;
    markPage(false); window.scrollTo(0,previousScroll);
  }
  if (focus && previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
}
function updateResults(selectFirst) {
  const results = searchGlossary(query, category);
  if (selectFirst) { selected = query.trim() ? results[0]?.id ?? null : null; history = []; }
  root.querySelector('.g-count').textContent = query.trim() || category ? `Найдено карточек: ${results.length}` : `Все карточки · ${results.length}`;
  root.querySelector('.g-results').innerHTML = results.length ? results.map(e => `<li><button data-g-action="select" data-id="${e.id}" ${selected === e.id ? 'aria-current="true"' : ''}><span>${esc(e.title)}</span><small>${esc(glossaryCategories.find(c => c.id === e.category).title)}</small><span class="g-list-arrow" aria-hidden="true">↗</span></button></li>`).join('') : '<li class="g-no-results"><span class="g-stamp">СВЕДЕНИЯ ОТСУТСТВУЮТ</span><p>Попробуйте другое название или выберите все категории.</p><button data-g-action="clear-all">Очистить поиск и фильтр</button></li>';
  if (selectFirst) quote(results.length ? selected === 'none' ? 'none' : 'found' : 'absent');
  renderArticle();
}
function renderArticle() {
  const article = root.querySelector('.g-article'), e = entryById(selected);
  if (!e) {
    article.innerHTML = `<div class="g-welcome"><span class="g-file-mark" aria-hidden="true">§</span><p class="g-eyebrow">ЗАПРОС ПРИНИМАЕТСЯ БЕЗ ЗАЯВЛЕНИЯ</p><h2>${searchGlossary(query,category).length ? 'Незнакомая конструкция?<br>Заведём ясность.' : 'В этом шкафу не нашлось.'}</h2><p>Найдите термин слева или введите сообщение Python. Здесь можно уточнить значение, посмотреть короткий пример и вернуться к своему коду.</p><div class="g-suggestions">${['isclose','indentation-error','none','pop'].map(id=>`<button data-g-action="select" data-id="${id}">${esc(entryById(id).title)}</button>`).join('')}</div><span class="g-stamp">ПОЯСНЕНИЕ ПРИЛОЖЕНО</span></div>`;
    return;
  }
  const cat = glossaryCategories.find(c => c.id === e.category);
  const lessons = e.lessons.map(l => options.lessonInfo?.(l)).filter(Boolean);
  article.innerHTML = `${history.length ? '<button class="g-back" data-g-action="back">← К предыдущей карточке</button>' : ''}<div class="g-article-heading"><p class="g-eyebrow">${esc(cat.title)}</p><span class="g-card-number">КАРТОЧКА ${String(glossaryEntries.indexOf(e)+1).padStart(3,'0')}</span></div><h2 tabindex="-1">${esc(e.title)}</h2><section><h3>01 <span>Кратко</span></h3><p class="g-definition">${esc(e.summary)}</p></section>
  ${e.example ? `<section><h3>02 <span>${e.incorrectExample ? 'Разберём сообщение' : 'Пример'}</span></h3>${e.errorMessage ? `<p class="g-error-message"><code>${esc(e.errorMessage)}</code></p>` : ''}${e.incorrectExample ? `<p class="g-code-label g-incorrect-label">Неверно · отдельный учебный пример</p><pre class="g-code g-incorrect"><code>${esc(e.incorrectExample)}</code></pre><p class="g-code-label">Верно</p>` : ''}<pre class="g-code"><code>${esc(e.example)}</code></pre>${e.id === 'input' ? '<p class="g-example-note">Для этого примера введите <code>27</code>. Сам ввод не является выводом программы.</p>' : ''}<div class="g-output"><span>Ожидаемый вывод</span><pre>${esc(e.expectedOutput)}</pre></div></section>` : ''}
  <details class="g-details"><summary>03 <span>Подробнее</span><span class="g-expand" aria-hidden="true">+</span></summary><div>${e.details.map(p=>`<p>${esc(p)}</p>`).join('')}${sources[e.sourceKey] ? `<a class="g-source" href="${esc(sources[e.sourceKey])}" target="_blank" rel="noopener noreferrer">Документация Python ↗ <small>откроется во внешней вкладке</small></a>` : ''}</div></details>
  <section class="g-related"><h3>СМ. ТАКЖЕ</h3><div>${e.relatedIds.map(id=>`<button data-g-action="related" data-id="${id}">${esc(entryById(id).title)} <span aria-hidden="true">↗</span></button>`).join('')}</div></section>
  ${lessons.length ? `<section class="g-lessons"><h3>В учебнике</h3>${context.busy ? '<p>Переход к уроку доступен после завершения проверки кода.</p>' : lessons.map(l=>`<button data-g-action="lesson" data-module="${l.moduleId}" data-lesson="${esc(l.lessonId)}"><span>${String(l.moduleId).padStart(2,'0')} / ${esc(l.title)}</span><span aria-hidden="true">→</span></button>`).join('')}<p>К исходному заданию можно вернуться кнопкой в верхней панели.</p></section>` : ''}`;
  article.querySelector('.g-details')?.addEventListener('toggle', event => { if (event.target.open) { quote('details'); animate('glasses'); } else { quote(e.id === 'none' ? 'none' : 'found'); animate('close'); } });
}
function choose(id, related = false, focus = false) {
  if (!entryById(id)) return;
  if (related && selected) history.push(selected);
  else if (!related) history = [];
  selected = id; updateResults(false); quote(id === 'none' ? 'none' : 'found'); animate('stamp');
  if (focus) root.querySelector('.g-article h2')?.focus({preventScroll:true});
  if (window.innerWidth < 760) root.querySelector('.g-article').scrollIntoView({block:'start',behavior:'instant'});
  else root.querySelector('.g-article').scrollTop = 0;
}
function onClick(event) {
  const button = event.target.closest('[data-g-action]');
  if (!button) return;
  const action = button.dataset.gAction;
  if (action === 'close') { animate('close'); closeGlossary(); }
  else if (action === 'select' || action === 'related') choose(button.dataset.id,action === 'related',event.detail === 0);
  else if (action === 'back') { selected = history.pop(); updateResults(false); quote('found'); animate('card'); }
  else if (action === 'clear' || action === 'clear-all') {
    query = ''; root.querySelector('#glossary-search').value = '';
    if (action === 'clear-all') { category = ''; root.querySelector('#glossary-category').value = ''; }
    updateResults(true); quote('welcome'); root.querySelector('#glossary-search').focus();
  } else if (action === 'lesson') {
    const lesson = {moduleId:Number(button.dataset.module),lessonId:button.dataset.lesson};
    if (context.busy || !options.lessonInfo?.(lesson)) return;
    closeGlossary({focus:false}); options.openLesson?.(lesson);
  }
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mode === 'page') { event.preventDefault(); closeGlossary(); }
});
// Normal course navigation leaves the bureau; the underlying exercise is still intact.
document.addEventListener('click', event => {
  if (mode !== 'page') return;
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (['module','lesson','home','current-module','glossary-return','syntax-page'].includes(action)) closeGlossary({focus:false});
}, true);
