export function createWordRecord(input = {}){
  const now = input.createdAt || new Date().toISOString();
  return {
    id: input.id || cryptoId(),
    word: normalizeWord(input.word || input.text || ''),
    phonetic: input.phonetic || '',
    meanings: Array.isArray(input.meanings) ? input.meanings : [],
    examples: Array.isArray(input.examples) ? input.examples : [],
    usageExamples: Array.isArray(input.usageExamples) ? input.usageExamples : [],
    collocations: Array.isArray(input.collocations) ? input.collocations : [],
    synonyms: Array.isArray(input.synonyms) ? input.synonyms : [],
    sourceQuality: input.sourceQuality || 'fallback',
    due: input.due || todayISO(),
    interval: Number(input.interval || 0),
    ease: Number(input.ease || 2.35),
    repetitions: Number(input.repetitions || 0),
    lapses: Number(input.lapses || 0),
    box: Number(input.box || 0),
    history: Array.isArray(input.history) ? input.history : [],
    createdAt: now,
    updatedAt: input.updatedAt || now,
    tags: Array.isArray(input.tags) ? input.tags : []
  };
}
export function normalizeWord(raw = ''){
  return String(raw).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z\-']/g,'').replace(/^[-']+|[-']+$/g,'').trim();
}
export function todayISO(date = new Date()){
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString().slice(0,10);
}
export function addDays(dateISO, days){
  const d = dateISO ? new Date(dateISO + 'T00:00:00') : new Date();
  d.setDate(d.getDate() + Number(days || 0));
  return todayISO(d);
}
export function cryptoId(){
  if(globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,10)}`;
}
export function cloneWord(word){ return JSON.parse(JSON.stringify(word)); }
export function isDue(word, date = todayISO()){ return !word?.due || word.due <= date; }
export function isNew(word){ return Number(word?.repetitions || 0) === 0; }
export function isMastered(word){ return Number(word?.repetitions || 0) >= 4 && Number(word?.box || 0) >= 4 && !isDue(word); }
export function primaryMeaning(word){ return word?.meanings?.[0] || null; }
export function wordQualityScore(word){
  let score = 0;
  if(word?.phonetic) score += 15;
  if(word?.meanings?.length) score += 20;
  if(word?.meanings?.every(m => m.partOfSpeech && m.zh)) score += 15;
  if(word?.meanings?.every(m => m.example?.en && m.example?.zh)) score += 25;
  if(word?.usageExamples?.length) score += 15;
  if(word?.collocations?.length) score += 5;
  if(word?.synonyms?.length) score += 5;
  return Math.min(100, score);
}
