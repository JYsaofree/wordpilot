import { createWordRecord } from '../domain/word-model.js';
import { cleanPhonetic, normalizeLookupKey, cleanText } from './text-normalize.js';
import { posKey, inferPosFromWord } from './pos.js';
import { ensureDistinctMeaningExamples, ensureDistinctUsageExamples, normalizeExample } from './example-service.js';
export function normalizeMeaning(raw = {}, word = ''){
  const pos = posKey(raw.partOfSpeech || raw.pos || raw.partOfSpeechText) || inferPosFromWord(word);
  return {
    partOfSpeech: pos,
    zh: cleanText(raw.zh || raw.chinese || raw.definition_zh || '常见义待补全'),
    definition: cleanText(raw.definition || ''),
    example: normalizeExample(raw.example, word)
  };
}
export function normalizeLexiconRecord(raw = {}, gold = null){
  const source = gold || raw;
  const word = normalizeLookupKey(source.word || raw.word || raw.text || '');
  const meanings = ensureDistinctMeaningExamples(word, (source.meanings || raw.meanings || []).map(m => normalizeMeaning(m, word)));
  const collocations = source.collocations || raw.collocations || [];
  const usageExamples = ensureDistinctUsageExamples(word, source.usageExamples || raw.usageExamples || [], meanings, collocations);
  return createWordRecord({
    ...raw,
    word,
    phonetic: cleanPhonetic(source.phonetic || raw.phonetic || ''),
    meanings,
    examples: source.examples || meanings.map(m => m.example),
    usageExamples,
    collocations,
    synonyms: source.synonyms || raw.synonyms || [],
    sourceQuality: gold ? 'gold' : (raw.sourceQuality || 'fallback')
  });
}
export function mergeGoldIntoRecord(record, gold){
  return normalizeLexiconRecord({ ...record, sourceQuality: record.sourceQuality }, gold);
}
