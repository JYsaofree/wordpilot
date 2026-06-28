export const SCHEMA_VERSION = 37;

export function nowISO(clock = new Date()) {
  return clock instanceof Date ? clock.toISOString() : new Date(clock).toISOString();
}

export function stableId(prefix, value) {
  return `${prefix}_${String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'item'}`;
}

export function createReviewState(input = {}) {
  return {
    due: input.due || new Date().toISOString().slice(0, 10),
    stability: Number(input.stability || 0),
    difficulty: Number(input.difficulty || 5),
    interval: Number(input.interval || 0),
    repetitions: Number(input.repetitions || 0),
    lapses: Number(input.lapses || 0),
    lastGrade: input.lastGrade ?? null,
    weakness: {
      meaning: Number(input.weakness?.meaning || 0),
      spelling: Number(input.weakness?.spelling || 0),
      listening: Number(input.weakness?.listening || 0),
      usage: Number(input.weakness?.usage || 0),
      collocation: Number(input.weakness?.collocation || 0)
    }
  };
}

export function normalizeExample(example = {}) {
  return {
    en: String(example.en || example.sentence || '').trim(),
    zh: String(example.zh || example.translation || '').trim()
  };
}

export function createMeaning(input = {}) {
  const partOfSpeech = String(input.partOfSpeech || input.pos || 'unknown').trim().toLowerCase();
  const zh = String(input.zh || input.chinese || '').trim();
  const definition = String(input.definition || '').trim();
  return { partOfSpeech, zh, definition, example: normalizeExample(input.example || {}) };
}

export function createWordRecord(input = {}) {
  const word = String(input.word || '').trim().toLowerCase();
  if (!word) throw new Error('word is required');
  const createdAt = input.createdAt || nowISO(input.now);
  const updatedAt = input.updatedAt || nowISO(input.now);
  return {
    id: input.id || stableId('word', word),
    word,
    phonetic: String(input.phonetic || '').trim(),
    meanings: Array.isArray(input.meanings) ? input.meanings.map(createMeaning) : [],
    usageExamples: Array.isArray(input.usageExamples) ? input.usageExamples.map(x => ({ label: String(x.label || 'usage').trim(), ...normalizeExample(x) })) : [],
    collocations: Array.isArray(input.collocations) ? input.collocations.map(String) : [],
    synonyms: Array.isArray(input.synonyms) ? input.synonyms.map(String) : [],
    antonyms: Array.isArray(input.antonyms) ? input.antonyms.map(String) : [],
    wordFamily: Array.isArray(input.wordFamily) ? input.wordFamily.map(String) : [],
    tags: Array.isArray(input.tags) ? input.tags.map(String) : [],
    difficulty: input.difficulty || 'unrated',
    sourceQuality: input.sourceQuality || 'user',
    review: createReviewState(input.review || {}),
    createdAt,
    updatedAt,
    schemaVersion: SCHEMA_VERSION
  };
}

export function createTrainingEvent(input = {}) {
  if (!input.wordId) throw new Error('wordId is required');
  const correct = Boolean(input.correct);
  return {
    id: input.id || `event_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    wordId: input.wordId,
    type: input.type || 'meaning_choice',
    correct,
    answer: input.answer ?? null,
    expected: input.expected ?? null,
    latencyMs: Number(input.latencyMs || 0),
    createdAt: input.createdAt || nowISO()
  };
}

export function summarizeWeakness(events = []) {
  const result = { meaning: 0, spelling: 0, listening: 0, usage: 0, collocation: 0 };
  for (const event of events) {
    if (event.correct) continue;
    const key = event.type?.includes('spell') ? 'spelling'
      : event.type?.includes('listen') || event.type?.includes('dictation') ? 'listening'
      : event.type?.includes('usage') || event.type?.includes('cloze') ? 'usage'
      : event.type?.includes('collocation') ? 'collocation'
      : 'meaning';
    result[key] += 1;
  }
  return result;
}

export function createReleaseManifest(input = {}) {
  return {
    id: input.id || `release_${Date.now()}`,
    version: Number(input.version || 1),
    schemaVersion: SCHEMA_VERSION,
    wordCount: Number(input.wordCount || 0),
    createdAt: input.createdAt || nowISO(),
    notes: input.notes || ''
  };
}

export * from './schema/index.mjs';
