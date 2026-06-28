import { addDays, todayISO, cloneWord } from '../domain/word-model.js';
export function gradeWordSM2(word, quality, date = todayISO()){
  const q = Number(quality);
  const next = cloneWord(word);
  const oldEase = Number(next.ease || 2.35);
  if(q < 3){
    next.repetitions = 0;
    next.interval = 1;
    next.lapses = Number(next.lapses || 0) + 1;
    next.box = Math.max(0, Number(next.box || 0) - 1);
    next.ease = Math.max(1.3, oldEase - 0.2);
  }else{
    next.repetitions = Number(next.repetitions || 0) + 1;
    if(next.repetitions === 1) next.interval = 1;
    else if(next.repetitions === 2) next.interval = 3;
    else next.interval = Math.max(1, Math.round(Number(next.interval || 1) * oldEase));
    next.ease = Math.max(1.3, oldEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    next.box = Math.min(6, Number(next.box || 0) + (q >= 4 ? 1 : 0));
  }
  if(q === 5) next.interval = Math.max(next.interval, Math.round(next.interval * 1.25));
  next.due = addDays(date, next.interval);
  next.updatedAt = new Date().toISOString();
  next.history = [...(next.history || []), { date, quality:q, interval:next.interval, ease:next.ease }].slice(-100);
  return next;
}
export function previewSchedule(word){
  return [1,3,4,5].map(q => ({ quality:q, result: gradeWordSM2(word, q) }));
}
export function dueWeight(word, date = todayISO()){
  if(!word?.due) return 1000;
  const diff = Math.floor((new Date(date) - new Date(word.due)) / 86400000);
  return diff >= 0 ? 100 + diff : diff;
}
