import { parseWordInput } from './import-pipeline.js';
import { normalizeLexiconRecord } from '../lexicon/normalizer.js';
import { normalizeLookupKey } from '../lexicon/text-normalize.js';

export async function importWordsIntoState(state, text){
  const requested = parseWordInput(text);
  const existing = new Set(state.words.map(w => normalizeLookupKey(w.word)));
  const added = [];
  const skipped = [];
  for(const word of requested){
    if(existing.has(word)){ skipped.push(word); continue; }
    const record = state.gold?.normalize(word) || normalizeLexiconRecord({ word });
    state.words.push(record);
    existing.add(word);
    added.push(record);
  }
  return { requested, added, skipped };
}

export function repairWordsWithGold(state){
  if(!state.gold) return { changed:0 };
  let changed = 0;
  state.words = state.words.map(word => {
    const gold = state.gold.get(word.word);
    if(!gold) return normalizeLexiconRecord(word);
    changed += 1;
    return state.gold.normalize(word.word, word);
  });
  return { changed };
}
