import { isDue, isMastered, isNew, todayISO } from '../domain/word-model.js';
import { dueWeight } from './sm2.js';
export function buildNormalQueue(words, settings = {}, date = todayISO()){
  const size = Number(settings.sessionSize || 40);
  const due = words.filter(w => isDue(w, date)).sort((a,b) => dueWeight(b,date) - dueWeight(a,date));
  const fresh = words.filter(w => isNew(w) && !due.includes(w)).sort((a,b) => a.word.localeCompare(b.word));
  const weak = words.filter(w => Number(w.lapses || 0) > 0 && !due.includes(w) && !fresh.includes(w));
  return [...due, ...weak, ...fresh].slice(0, size).map(w => w.id);
}
export function buildTailReviewQueue(words, learnedIds = [], size = 40){
  if(learnedIds.length >= size) return learnedIds.slice(-size);
  return learnedIds.slice();
}
export function buildSprintTarget(words, target = 'all'){
  let list = [...words];
  if(target === 'new') list = list.filter(isNew);
  if(target === 'due') list = list.filter(isDue);
  if(target === 'unmastered') list = list.filter(w => !isMastered(w));
  return list.sort((a,b) => (a.box||0)-(b.box||0) || (b.lapses||0)-(a.lapses||0)).map(w => w.id);
}
export function insertAfter(queue, id, offset = 3){
  const cleaned = queue.filter(x => x !== id);
  const index = Math.min(cleaned.length, Math.max(0, offset));
  cleaned.splice(index, 0, id);
  return cleaned;
}
export function uniqueQueue(ids){ return [...new Set(ids.filter(Boolean))]; }
