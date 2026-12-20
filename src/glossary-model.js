import { glossaryEntries, glossaryCategories } from './glossary-data.js';

export { glossaryEntries, glossaryCategories };
export const entryById = id => glossaryEntries.find(entry => entry.id === id);
export const normalizeQuery = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const categoryById = new Map(glossaryCategories.map(c => [c.id, c.title]));
const operatorTitles = new Set(glossaryEntries.filter(e => e.category === 'operators').map(e => e.title));

export function searchGlossary(query = '', category = '', entries = glossaryEntries) {
  const q = normalizeQuery(query);
  // A whole Python message can be pasted too. Only a known exception class is used,
  // never code or a guessed solution. The original query remains visible in the UI.
  const exception = q.match(/\b(?:indentationerror|taberror|syntaxerror|unboundlocalerror|nameerror|typeerror|valueerror|indexerror|zerodivisionerror|attributeerror)\b/)?.[0];
  const terms = (exception ?? q).split(' ').filter(Boolean);
  return entries.filter(e => !category || e.category === category).map(entry => {
    const title = normalizeQuery(entry.title), aliases = entry.aliases.map(normalizeQuery);
    const keywords = normalizeQuery([entry.title, ...entry.aliases, categoryById.get(entry.category), entry.summary, ...(entry.tags ?? []), entry.category === 'errors' ? 'исключение ошибка сообщение Python' : ''].join(' '));
    if (operatorTitles.has(q) && !/^[a-z]+$/.test(q)) return { entry, score: title === q ? 100 : -1 };
    const key = exception ?? q;
    const score = !q ? 0 : title === key || aliases.includes(key) ? 100 : title.startsWith(key) ? 70 : terms.every(t => keywords.includes(t)) ? 20 : -1;
    return { entry, score };
  }).filter(x => x.score >= 0).sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, 'ru')).map(x => x.entry);
}

// Explicit editorial links. No scanning arbitrary learner code for substrings.
export const lessonTerms = {
  'v-concept':['variable','assign','reference','print'], 'v-assignment':['assign','equal','variable'], 'v-reassign':['assign','mutable','reference'], 'v-names':['variable','name-error'], 'v-types':['int','float','str','bool','none','list'], 'v-type':['type','int','str'], 'v-convert':['input','int','str','value-error'], 'v-multiple':['assign','reference'], 'v-none':['none','is','bool'], 'v-practice':['variable','type'],
  'c-intro':['equal','bool'], 'c-operators':['equal','not-equal','less','greater','less-equal','greater-equal'], 'c-numbers':['float','isclose','relative-tolerance','absolute-tolerance'], 'c-strings':['str','equal','less'], 'c-types':['type-error','int','str','equal'], 'c-chain':['less-equal','less','and'], 'c-logic':['equal','is','bool'], 'c-practice':['equal','isclose'],
  'if':['if','bool','indentation'], 'else':['else','if'], 'chain':['elif','else','if'], 'multiple':['if','elif'], 'nested':['if','indentation'], 'indent':['indentation','indentation-error','syntax-error'],
  'l-intro':['bool'], 'l-operators':['and','or','not'], 'l-tables':['bool','and','or','not'], 'l-short':['and','or','zero-division-error'], 'l-values':['bool','and','or','none'], 'l-priority':['and','or','not'], 'l-combine':['and','or','not','if'], 'l-practice':['and','or','not'],
  'loop-intro':['iteration','for','while'], 'loop-for':['for','in','iteration'], 'loop-range':['range','for'], 'loop-while':['while','bool'], 'loop-infinite':['while','break'], 'loop-control':['break','continue'], 'loop-else':['loop-else','break'], 'loop-nested':['for','iteration'], 'loop-collections':['enumerate','for','list'], 'loop-practice':['for','while','range'],
  'list-intro':['list','index','mutable'], 'list-index':['index','index-error'], 'list-negative':['index','index-error'], 'list-change':['mutable','assign','index'], 'list-add':['append','insert','extend'], 'list-remove':['pop','remove','index-error','value-error'], 'list-length':['len','index'], 'list-slice':['slice','copy'], 'list-relations':['reference','copy','is','mutable'], 'list-practice':['list','index'],
  'fn-purpose':['function','call'], 'fn-def':['def','indentation'], 'fn-call':['call','name-error'], 'fn-params':['parameter','argument'], 'fn-arguments':['argument','parameter','type-error'], 'fn-defaults':['defaults','mutable','none'], 'fn-return':['return','return-value','none'], 'fn-print-return':['print','return','none'], 'fn-scope':['scope','unbound-local-error','name-error'], 'fn-integration':['function','for','list','return'], 'fn-practice':['function','return']
};
export const taskTerms = {
  'vw-first':['assign','print'], 'vw-raise':['assign','variable'], 'vw-names':['variable','name-error'], 'vw-types':['type','int','float','str','bool'], 'vw-convert':['input','int','value-error'], 'vw-swap':['assign','reference'], 'vw-none':['none','is'],
  'cw-greater':['greater','less'], 'cw-equal':['equal','not-equal'], 'cw-case':['str','equal'], 'cw-lexi':['str','less'], 'cw-types':['int','str','type-error'], 'cw-chain':['less-equal','less'], 'cw-float':['isclose','float','import'],
  'iw-if':['if','indentation'], 'iw-else':['else','if'], 'iw-elif':['elif','else'], 'iw-tariff':['elif','less','greater-equal'], 'iw-nested':['if','indentation'], 'iw-indent':['indentation-error','indentation'], 'iw-password':['str','equal'],
  'lw-both':['and'], 'lw-weekend':['or','equal'], 'lw-not':['not'], 'lw-range':['and','less','greater-equal'], 'lw-combine':['and','not'], 'lw-priority':['and','or'], 'lw-short':['and','zero-division-error'],
  'w-days':['for','range'], 'w-roll':['for','list'], 'w-countdown':['while'], 'w-sum':['for','range','assign'], 'w-double':['while'], 'w-break':['break','for'], 'w-continue':['continue','for'],
  'lsw-index':['index','index-error'], 'lsw-negative':['index'], 'lsw-add':['append','insert'], 'lsw-pop':['pop','remove'], 'lsw-len':['len','index'], 'lsw-slice':['slice'], 'lsw-copy':['copy','reference','mutable'],
  'fw-def':['def','call'], 'fw-params':['parameter','argument'], 'fw-return':['return','return-value'], 'fw-print-return':['print','return','none'], 'fw-defaults':['defaults','parameter'], 'fw-scope':['scope','unbound-local-error','return'], 'fw-integration':['function','return','for','list']
};
export function contextTerms({taskId, lessonId, errorName, termIds} = {}) {
  const error = glossaryEntries.find(e => e.category === 'errors' && e.title === errorName)?.id;
  return [...new Set([...(error ? [error] : []), ...(termIds ?? []).filter(id=>entryById(id)), ...(taskId ? taskTerms[taskId] ?? [] : lessonTerms[lessonId] ?? [])])];
}

export function validateGlossary(entries = glossaryEntries, lessons = null) {
  const errors = [], ids = new Set(), titles = new Set();
  for (const e of entries) {
    for (const field of ['id','title','category','summary']) if (typeof e[field] !== 'string' || !e[field].trim()) errors.push(`${e.id}: пустое поле ${field}`);
    if (ids.has(e.id)) errors.push(`Повтор id: ${e.id}`);
    if (titles.has(normalizeQuery(e.title))) errors.push(`Повтор названия: ${e.title}`);
    ids.add(e.id); titles.add(normalizeQuery(e.title));
    if (!categoryById.has(e.category)) errors.push(`${e.id}: неизвестная категория`);
    for (const field of ['aliases','details','relatedIds','moduleIds','lessons']) if (!Array.isArray(e[field])) errors.push(`${e.id}: нет массива ${field}`);
    if (!e.details?.length) errors.push(`${e.id}: нет подробного объяснения`);
    if (!e.aliases?.length) errors.push(`${e.id}: нет поисковых псевдонимов`);
    if (e.example && typeof e.expectedOutput !== 'string') errors.push(`${e.id}: нет ожидаемого вывода`);
    for (const m of e.moduleIds ?? []) if (![1,2,3,4,5,6,7].includes(m)) errors.push(`${e.id}: неизвестный модуль ${m}`);
    for (const l of e.lessons ?? []) if (lessons && !lessons[l.moduleId]?.includes(l.lessonId)) errors.push(`${e.id}: неизвестный урок ${l.moduleId}/${l.lessonId}`);
  }
  for (const e of entries) for (const id of e.relatedIds ?? []) if (!ids.has(id) || id === e.id) errors.push(`${e.id}: неверная связь ${id}`);
  return errors;
}
