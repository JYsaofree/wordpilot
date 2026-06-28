import { createSprintState } from '../domain/session-model.js';
import { insertAfter, uniqueQueue } from './queue-builder.js';
export function startSprint(ids, groupSize = 20){ return createSprintState({ ids: uniqueQueue(ids), groupSize }); }
export function gradeSprint(state, id, quality){
  const next = structuredClone ? structuredClone(state) : JSON.parse(JSON.stringify(state));
  next.queueIds = (next.queueIds || []).filter(x => x !== id);
  if(!next.doneIds.includes(id)) next.doneIds.push(id);
  if(Number(quality) < 4){
    if(next.stage === 'group-learn' && !next.groupWrongIds.includes(id)) next.groupWrongIds.push(id);
    if(!next.wrongIds.includes(id)) next.wrongIds.push(id);
    next.queueIds = insertAfter(next.queueIds, id, 3);
  }
  return next.queueIds.length ? next : advanceSprint(next);
}
export function advanceSprint(state){
  const next = structuredClone ? structuredClone(state) : JSON.parse(JSON.stringify(state));
  if(next.stage === 'group-learn' && next.groupWrongIds.length){
    next.stage = 'group-review';
    next.queueIds = uniqueQueue(next.groupWrongIds);
    next.groupWrongIds = [];
    return next;
  }
  if(next.stage === 'group-review' || next.stage === 'group-learn'){
    next.groupIndex += 1;
    if(next.groupIndex < next.groups.length){
      next.stage = 'group-learn';
      next.queueIds = [...next.groups[next.groupIndex]];
      next.groupWrongIds = [];
      return next;
    }
    if(next.wrongIds.length){
      next.stage = 'final-review';
      next.queueIds = uniqueQueue(next.wrongIds);
      next.wrongIds = [];
      return next;
    }
    next.active = false;
    next.finishedAt = new Date().toISOString();
    return next;
  }
  if(next.stage === 'final-review'){
    next.active = false;
    next.finishedAt = new Date().toISOString();
  }
  return next;
}
export function sprintProgress(state){
  return {
    active: !!state?.active,
    done: state?.doneIds?.length || 0,
    total: state?.targetIds?.length || 0,
    group: (state?.groupIndex || 0) + 1,
    groupTotal: state?.groups?.length || 0,
    stage: state?.stage || 'none',
    remaining: state?.queueIds?.length || 0
  };
}
