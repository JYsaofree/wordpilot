export function createProgress(input = {}){
  return {
    queueIds: Array.isArray(input.queueIds) ? input.queueIds : [],
    currentId: input.currentId || null,
    queueStage: input.queueStage || 'normal',
    learnedBlockIds: Array.isArray(input.learnedBlockIds) ? input.learnedBlockIds : [],
    sprint: input.sprint || null,
    undoStack: [],
    trainingHistory: Array.isArray(input.trainingHistory) ? input.trainingHistory : [],
    dailyStats: input.dailyStats || {}
  };
}
export function createSprintState({ ids = [], groupSize = 20 } = {}){
  const groups = [];
  for(let i=0;i<ids.length;i+=groupSize) groups.push(ids.slice(i,i+groupSize));
  return {
    active: true,
    targetIds: ids,
    groups,
    groupIndex: 0,
    stage: 'group-learn',
    queueIds: groups[0] ? [...groups[0]] : [],
    groupWrongIds: [],
    wrongIds: [],
    doneIds: [],
    startedAt: new Date().toISOString()
  };
}
export function progressForStorage(progress){
  const copy = { ...progress };
  copy.undoStack = [];
  return copy;
}
export function trainingAttempt({ mode, wordId, correct, answer, expected, timeMs = 0 }){
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    mode,
    wordId,
    correct: !!correct,
    answer,
    expected,
    timeMs,
    at: new Date().toISOString()
  };
}
