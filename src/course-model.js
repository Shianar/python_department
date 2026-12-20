// Additive save schema: the original module 03 fields and storage key are retained.
import { defaults as conditionDefaults, sanitizeProgress as conditionSanitize, progressCount as conditionCount, recordAnswer as conditionAnswer } from './model.js';
import { variableLessons, variableLessonById, variableExercises, practiceTasks, variableInputs, defaultInputs } from './variables-model.js';

import { comparisonLessons, comparisonLessonById, comparisonExercises, comparisonTasks, comparisonInputs, comparisonDefaults } from './comparisons-model.js';
import {logicLessons,logicLessonById,logicExercises,logicTasks,logicInputs,logicDefaults} from './logic-model.js';
import {loopLessons,loopLessonById,loopExercises,loopTasks,loopInputs,loopDefaults} from './loops-model.js';
import {listLessons,listLessonById,listExercises,listTasks,listInputs,listDefaults} from './lists-model.js';

import {functionLessons,functionLessonById,functionExercises,functionTasks,functionInputs,functionDefaults} from './functions-model.js';

export function functionProgressDefaults() {
  return {lesson:'fn-purpose',mode:'learn',completed:[],results:{},positions:{predict:0,error:0},inputs:Object.fromEntries(functionLessons.map(l=>[l.id,functionDefaults(l.id)]))};
}

export function listProgressDefaults() {
  return {lesson:'list-intro',mode:'learn',completed:[],results:{},positions:{predict:0,error:0},inputs:Object.fromEntries(listLessons.map(l=>[l.id,listDefaults(l.id)]))};
}

export function loopProgressDefaults() {
  return {lesson:'loop-intro',mode:'learn',completed:[],results:{},positions:{predict:0,error:0},inputs:Object.fromEntries(loopLessons.map(l=>[l.id,loopDefaults(l.id)]))};
}

export function logicProgressDefaults() {
  return {lesson:'l-intro',mode:'learn',completed:[],results:{},positions:{predict:0,error:0},inputs:Object.fromEntries(logicLessons.map(l=>[l.id,logicDefaults(l.id)]))};
}

export function comparisonProgressDefaults() {
  return {lesson:'c-intro',mode:'learn',completed:[],results:{},positions:{predict:0,error:0},inputs:Object.fromEntries(comparisonLessons.map(l=>[l.id,comparisonDefaults(l.id)]))};
}
export function variableDefaults() {
  return { lesson:'v-concept', mode:'learn', completed:[], results:{}, positions:{predict:0,error:0}, inputs:Object.fromEntries(variableLessons.map(l => [l.id,defaultInputs(l.id)])) };
}
export function courseDefaults() { return {...conditionDefaults(),module:1,variables:variableDefaults(),comparisons:comparisonProgressDefaults(),logic:logicProgressDefaults(),loops:loopProgressDefaults(),lists:listProgressDefaults(),functions:functionProgressDefaults()}; }
export function sanitizeCourse(data) {
  const base = conditionSanitize(data);
  if (!data || data.version !== 1) return courseDefaults();
  base.module = [1,2,4,5,6,7].includes(data.module) ? data.module : 3;
  const source = data.variables, vars = variableDefaults();
  if (source && typeof source === 'object') {
    vars.lesson = variableLessonById(source.lesson).id;
    if (['learn','experiment','predict','error','write'].includes(source.mode)) vars.mode = source.mode;
    vars.completed = variableLessons.filter(l => Array.isArray(source.completed) && source.completed.includes(l.id)).map(l => l.id);
    for (const e of [...variableExercises,...practiceTasks]) {
      const r = source.results?.[e.id];
      if (r && Number.isSafeInteger(r.attempts) && r.attempts >= 1) vars.results[e.id] = {attempts:r.attempts,solved:r.solved === true};
    }
    for (const mode of ['predict','error']) {
      const p = source.positions?.[mode];
      if (Number.isInteger(p) && p >= 0 && p < variableExercises.filter(e => e.mode === mode).length) vars.positions[mode] = p;
    }
    for (const l of variableLessons) vars.inputs[l.id] = variableInputs(l.id,source.inputs?.[l.id]);
  }
  base.variables = vars;
  const sourceComparisons=data.comparisons, comparisons=comparisonProgressDefaults();
  if(sourceComparisons && typeof sourceComparisons==='object') {
    comparisons.lesson=comparisonLessonById(sourceComparisons.lesson).id;
    if(['learn','experiment','predict','error','write'].includes(sourceComparisons.mode))comparisons.mode=sourceComparisons.mode;
    comparisons.completed=comparisonLessons.filter(l=>Array.isArray(sourceComparisons.completed)&&sourceComparisons.completed.includes(l.id)).map(l=>l.id);
    for(const e of [...comparisonExercises,...comparisonTasks]) {
      const r=sourceComparisons.results?.[e.id];
      if(r&&Number.isSafeInteger(r.attempts)&&r.attempts>=1)comparisons.results[e.id]={attempts:r.attempts,solved:r.solved===true};
    }
    for(const mode of ['predict','error']) {
      const position=sourceComparisons.positions?.[mode];
      if(Number.isInteger(position)&&position>=0&&position<comparisonExercises.filter(e=>e.mode===mode).length)comparisons.positions[mode]=position;
    }
    for(const l of comparisonLessons)comparisons.inputs[l.id]=comparisonInputs(l.id,sourceComparisons.inputs?.[l.id]);
  }
  base.comparisons=comparisons;
  const sourceLogic=data.logic, logical=logicProgressDefaults();
  if(sourceLogic&&typeof sourceLogic==='object') {
    logical.lesson=logicLessonById(sourceLogic.lesson).id;
    if(['learn','experiment','predict','error','write'].includes(sourceLogic.mode))logical.mode=sourceLogic.mode;
    logical.completed=logicLessons.filter(l=>Array.isArray(sourceLogic.completed)&&sourceLogic.completed.includes(l.id)).map(l=>l.id);
    for(const e of [...logicExercises,...logicTasks]) {
      const r=sourceLogic.results?.[e.id];
      if(r&&Number.isSafeInteger(r.attempts)&&r.attempts>=1)logical.results[e.id]={attempts:r.attempts,solved:r.solved===true};
    }
    for(const mode of ['predict','error']) {
      const n=sourceLogic.positions?.[mode];
      if(Number.isInteger(n)&&n>=0&&n<logicExercises.filter(e=>e.mode===mode).length)logical.positions[mode]=n;
    }
    for(const l of logicLessons)logical.inputs[l.id]=logicInputs(l.id,sourceLogic.inputs?.[l.id]);
  }
  base.logic=logical;
  const sourceLoops=data.loops, loops=loopProgressDefaults();
  if(sourceLoops&&typeof sourceLoops==='object') {
    loops.lesson=loopLessonById(sourceLoops.lesson).id;
    if(['learn','experiment','predict','error','write'].includes(sourceLoops.mode))loops.mode=sourceLoops.mode;
    loops.completed=loopLessons.filter(l=>Array.isArray(sourceLoops.completed)&&sourceLoops.completed.includes(l.id)).map(l=>l.id);
    for(const e of [...loopExercises,...loopTasks]) {
      const r=sourceLoops.results?.[e.id];
      if(r&&Number.isSafeInteger(r.attempts)&&r.attempts>=1)loops.results[e.id]={attempts:r.attempts,solved:r.solved===true};
    }
    for(const mode of ['predict','error']) {
      const n=sourceLoops.positions?.[mode];
      if(Number.isInteger(n)&&n>=0&&n<loopExercises.filter(e=>e.mode===mode).length)loops.positions[mode]=n;
    }
    for(const l of loopLessons)loops.inputs[l.id]=loopInputs(l.id,sourceLoops.inputs?.[l.id]);
  }
  base.loops=loops;
  const sourceLists=data.lists, lists=listProgressDefaults();
  if(sourceLists&&typeof sourceLists==='object') {
    lists.lesson=listLessonById(sourceLists.lesson).id;
    if(['learn','experiment','predict','error','write'].includes(sourceLists.mode))lists.mode=sourceLists.mode;
    lists.completed=listLessons.filter(l=>Array.isArray(sourceLists.completed)&&sourceLists.completed.includes(l.id)).map(l=>l.id);
    for(const e of [...listExercises,...listTasks]) {
      const r=sourceLists.results?.[e.id];
      if(r&&Number.isSafeInteger(r.attempts)&&r.attempts>=1)lists.results[e.id]={attempts:r.attempts,solved:r.solved===true};
    }
    for(const mode of ['predict','error']) {
      const n=sourceLists.positions?.[mode];
      if(Number.isInteger(n)&&n>=0&&n<listExercises.filter(e=>e.mode===mode).length)lists.positions[mode]=n;
    }
    for(const l of listLessons)lists.inputs[l.id]=listInputs(l.id,sourceLists.inputs?.[l.id]);
  }
  base.lists=lists;
  const sourceFunctions=data.functions, functions=functionProgressDefaults();
  if(sourceFunctions&&typeof sourceFunctions==='object') {
    functions.lesson=functionLessonById(sourceFunctions.lesson).id;
    if(['learn','experiment','predict','error','write'].includes(sourceFunctions.mode))functions.mode=sourceFunctions.mode;
    functions.completed=functionLessons.filter(l=>Array.isArray(sourceFunctions.completed)&&sourceFunctions.completed.includes(l.id)).map(l=>l.id);
    for(const e of [...functionExercises,...functionTasks]) {
      const r=sourceFunctions.results?.[e.id];
      if(r&&Number.isSafeInteger(r.attempts)&&r.attempts>=1)functions.results[e.id]={attempts:r.attempts,solved:r.solved===true};
    }
    for(const mode of ['predict','error']) {
      const n=sourceFunctions.positions?.[mode];
      if(Number.isInteger(n)&&n>=0&&n<functionExercises.filter(e=>e.mode===mode).length)functions.positions[mode]=n;
    }
    for(const l of functionLessons)functions.inputs[l.id]=functionInputs(l.id,sourceFunctions.inputs?.[l.id]);
  }
  base.functions=functions;
  return base;
}
export const activeProgress = progress => progress.module === 1 ? progress.variables : progress.module === 2 ? progress.comparisons : progress.module === 4 ? progress.logic : progress.module === 5 ? progress.loops : progress.module === 6 ? progress.lists : progress.module === 7 ? progress.functions : progress;
export function courseTotalProgress(progress) {
 const modules=Array.from({length:7},(_,i)=>courseProgressCount({...progress,module:i+1}));
 const done=modules.reduce((sum,m)=>sum+m.done,0),total=modules.reduce((sum,m)=>sum+m.total,0);
 return {done,total,percent:Math.round(done/total*100)};
}
export function courseProgressCount(progress) {
  if(progress.module===7) {
    const p=progress.functions,solved=[...functionExercises,...functionTasks].filter(e=>p.results[e.id]?.solved).length;
    const done=p.completed.length+solved,total=functionLessons.length+functionExercises.length+functionTasks.length;
    return {solved,done,total,percent:Math.round(done/total*100)};
  }
  if(progress.module===6) {
    const p=progress.lists,solved=[...listExercises,...listTasks].filter(e=>p.results[e.id]?.solved).length;
    const done=p.completed.length+solved,total=listLessons.length+listExercises.length+listTasks.length;
    return {solved,done,total,percent:Math.round(done/total*100)};
  }
  if(progress.module===5) {
    const p=progress.loops,solved=[...loopExercises,...loopTasks].filter(e=>p.results[e.id]?.solved).length;
    const done=p.completed.length+solved,total=loopLessons.length+loopExercises.length+loopTasks.length;
    return {solved,done,total,percent:Math.round(done/total*100)};
  }
  if(progress.module===4) {
    const p=progress.logic,solved=[...logicExercises,...logicTasks].filter(e=>p.results[e.id]?.solved).length;
    const done=p.completed.length+solved,total=logicLessons.length+logicExercises.length+logicTasks.length;
    return {solved,done,total,percent:Math.round(done/total*100)};
  }
  if(progress.module===2) {
    const p=progress.comparisons,solved=[...comparisonExercises,...comparisonTasks].filter(e=>p.results[e.id]?.solved).length;
    const done=p.completed.length+solved,total=comparisonLessons.length+comparisonExercises.length+comparisonTasks.length;
    return {solved,done,total,percent:Math.round(done/total*100)};
  }
  if (progress.module !== 1) return conditionCount(progress);
  const p = progress.variables, solved = [...variableExercises,...practiceTasks].filter(e => p.results[e.id]?.solved).length;
  const done = p.completed.length + solved, total = variableLessons.length + variableExercises.length + practiceTasks.length;
  return {solved,done,total,percent:Math.round(done/total*100)};
}
export function recordCourseAnswer(progress,id,correct) {
  if(progress.module===7) {
    if(![...functionExercises,...functionTasks].some(e=>e.id===id))return progress;
    const old=progress.functions.results[id]??{attempts:0,solved:false};
    return {...progress,functions:{...progress.functions,results:{...progress.functions.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved||correct}}}};
  }
  if(progress.module===6) {
    if(![...listExercises,...listTasks].some(e=>e.id===id))return progress;
    const old=progress.lists.results[id]??{attempts:0,solved:false};
    return {...progress,lists:{...progress.lists,results:{...progress.lists.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved||correct}}}};
  }
  if(progress.module===5) {
    if(![...loopExercises,...loopTasks].some(e=>e.id===id))return progress;
    const old=progress.loops.results[id]??{attempts:0,solved:false};
    return {...progress,loops:{...progress.loops,results:{...progress.loops.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved||correct}}}};
  }
  if(progress.module===4) {
    if(![...logicExercises,...logicTasks].some(e=>e.id===id))return progress;
    const old=progress.logic.results[id]??{attempts:0,solved:false};
    return {...progress,logic:{...progress.logic,results:{...progress.logic.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved||correct}}}};
  }
  if(progress.module===2) {
    if(![...comparisonExercises,...comparisonTasks].some(e=>e.id===id))return progress;
    const old=progress.comparisons.results[id]??{attempts:0,solved:false};
    return {...progress,comparisons:{...progress.comparisons,results:{...progress.comparisons.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved||correct}}}};
  }
  if (progress.module !== 1) return conditionAnswer(progress,id,correct);
  if (![...variableExercises,...practiceTasks].some(e => e.id === id)) return progress;
  const old = progress.variables.results[id] ?? {attempts:0,solved:false};
  return {...progress,variables:{...progress.variables,results:{...progress.variables.results,[id]:{attempts:Math.min(Number.MAX_SAFE_INTEGER,old.attempts+1),solved:old.solved || correct}}}};
}
