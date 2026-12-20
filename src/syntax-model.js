import {syntaxTasks} from './syntax-tasks.js';
export {syntaxTasks};
export const SYNTAX_KEY='python-department:syntax:v1';
export const syntaxModes={write:'Напиши сам',repair:'Найди и исправь'};
export const syntaxLevels={1:'Первичный осмотр',2:'Углублённая проверка',3:'Особо опасный синтаксис'};
export const syntaxTask=id=>syntaxTasks.find(t=>t.id===id);
export function syntaxDefaults(){return {version:1,current:'sx-write-01',mode:'write',level:1,drafts:{},results:{}};}
export function sanitizeSyntax(raw){
 const state=syntaxDefaults();if(!raw||raw.version!==1)return state;
 if(syntaxTask(raw.current)){state.current=raw.current;state.mode=syntaxTask(raw.current).mode;state.level=syntaxTask(raw.current).level;}
 for(const task of syntaxTasks){
  const draft=raw.drafts?.[task.id];if(typeof draft==='string'&&draft.length<=20000)state.drafts[task.id]=draft;
  const r=raw.results?.[task.id];if(!r||typeof r!=='object')continue;
  state.results[task.id]={attempts:Number.isSafeInteger(r.attempts)&&r.attempts>=0?r.attempts:0,hints:Number.isInteger(r.hints)?Math.max(0,Math.min(3,r.hints)):0,solved:r.solved===true,independent:r.independent===true&&r.solved===true,withHints:r.withHints===true&&r.solved===true};
 }
 return state;
}
export function recordSyntaxResult(state,id,result){
 if(!syntaxTask(id)||['unavailable','internal'].includes(result.status))return state;
 const old=state.results[id]??{attempts:0,hints:0,solved:false,independent:false,withHints:false};
 state.results[id]={...old,attempts:old.attempts+1,solved:old.solved||result.status==='ok',independent:old.independent||(result.status==='ok'&&old.hints===0),withHints:old.withHints||(result.status==='ok'&&old.hints>0)};
 return state;
}
export function syntaxStats(state){
 const count=list=>list.filter(t=>state.results[t.id]?.solved).length;
 return {solved:count(syntaxTasks),total:48,independent:syntaxTasks.filter(t=>state.results[t.id]?.independent).length,withHints:syntaxTasks.filter(t=>state.results[t.id]?.solved&&!state.results[t.id]?.independent).length,modes:Object.fromEntries(Object.keys(syntaxModes).map(m=>[m,count(syntaxTasks.filter(t=>t.mode===m))])),levels:Object.fromEntries([1,2,3].map(l=>[l,count(syntaxTasks.filter(t=>t.level===l))]))};
}
export function validateSyntaxTasks(){
 const ids=new Set();const errors=[];
 for(const t of syntaxTasks){if(ids.has(t.id))errors.push(t.id);ids.add(t.id);if(!t.statement||!t.cases.length||t.hints.length!==3||!t.rules.length||!syntaxModes[t.mode]||!syntaxLevels[t.level]||(t.mode==='write'&&t.starter!=='')||(t.mode==='repair'&&!t.starter))errors.push(t.id);}
 return errors;
}
