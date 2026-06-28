import { createWordRecord, normalizeWord } from '../domain/word-model.js';
export const MIGRATIONS = [
  { version:1, run:data => ({ ...data, words:(data.words || []).map(createWordRecord) }) },
  { version:2, run:data => ({ ...data, words:dedupeWords(data.words || []) }) },
  { version:3, run:data => ({ ...data, progress:{ ...(data.progress || {}), undoStack:[] } }) }
];
export function dedupeWords(words){
  const seen = new Set();
  const out = [];
  for(const word of words){
    const key = normalizeWord(word.word);
    if(!key || seen.has(key)) continue;
    seen.add(key);
    out.push(word);
  }
  return out;
}
export function migrateBackup(input = {}){
  let data = { ...input, version:Number(input.version || 0) };
  for(const migration of MIGRATIONS){
    if(data.version < migration.version){
      data = migration.run(data);
      data.version = migration.version;
    }
  }
  return data;
}
