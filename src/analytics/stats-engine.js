import { isDue, isMastered, isNew, todayISO } from '../domain/word-model.js';
export function computeOverview(words, date = todayISO()){
  return {
    total: words.length,
    due: words.filter(w => isDue(w, date)).length,
    fresh: words.filter(isNew).length,
    mastered: words.filter(isMastered).length,
    weak: words.filter(w => Number(w.lapses || 0) > 0).length,
    gold: words.filter(w => String(w.sourceQuality || '').startsWith('gold')).length
  };
}
export function masteryDistribution(words){
  const buckets = [0,1,2,3,4,5,6].map(box => ({ box, count:0 }));
  for(const word of words){
    const box = Math.max(0, Math.min(6, Number(word.box || 0)));
    buckets[box].count += 1;
  }
  return buckets;
}
export function posDistribution(words){
  const map = new Map();
  for(const word of words){
    for(const meaning of word.meanings || []){
      const pos = meaning.partOfSpeech || 'unknown';
      map.set(pos, (map.get(pos) || 0) + 1);
    }
  }
  return [...map.entries()].map(([pos,count]) => ({ pos, count })).sort((a,b)=>b.count-a.count);
}
export function weakWordReport(words, limit = 20){
  return [...words]
    .map(w => ({ word:w.word, id:w.id, lapses:w.lapses || 0, box:w.box || 0, repetitions:w.repetitions || 0, score:weakScore(w) }))
    .filter(w => w.score > 0)
    .sort((a,b)=>b.score-a.score)
    .slice(0, limit);
}
export function weakScore(word){ return Number(word.lapses || 0) * 3 + Math.max(0, 4 - Number(word.box || 0)) + (word.repetitions ? 0 : 2); }
export function trainingAccuracy(history = []){
  const total = history.length;
  const correct = history.filter(h => h.correct).length;
  return { total, correct, accuracy:total ? Math.round(correct/total*100) : 0 };
}
