export const WORDPILOT_SCHEMA_VERSION = 37;

export function assertObject(value, name = 'value') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${name} must be an object`);
  return value;
}

export function assertString(value, name = 'value') {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${name} must be a non-empty string`);
  return value.trim();
}

export function validateWordRecord(record = {}) {
  const issues = [];
  if (!record.word || typeof record.word !== 'string') issues.push({ code: 'word_required', path: 'word', message: 'word is required' });
  if (!record.id || typeof record.id !== 'string') issues.push({ code: 'id_required', path: 'id', message: 'id is required' });
  if (!Array.isArray(record.meanings) || record.meanings.length === 0) issues.push({ code: 'meanings_required', path: 'meanings', message: 'at least one meaning is required' });
  for (const [index, meaning] of (record.meanings || []).entries()) {
    if (!meaning.partOfSpeech) issues.push({ code: 'pos_required', path: `meanings.${index}.partOfSpeech`, message: 'part of speech is required' });
    if (!meaning.zh) issues.push({ code: 'zh_required', path: `meanings.${index}.zh`, message: 'Chinese meaning is required' });
    if (!meaning.example?.en) issues.push({ code: 'example_en_required', path: `meanings.${index}.example.en`, message: 'English example is required' });
    if (!meaning.example?.zh) issues.push({ code: 'example_zh_required', path: `meanings.${index}.example.zh`, message: 'Chinese example translation is required' });
  }
  return { ok: issues.length === 0, issues };
}

export function validateTrainingEvent(event = {}) {
  const issues = [];
  if (!event.wordId) issues.push({ code: 'word_id_required', path: 'wordId', message: 'wordId is required' });
  if (!event.type) issues.push({ code: 'type_required', path: 'type', message: 'training type is required' });
  if (typeof event.correct !== 'boolean') issues.push({ code: 'correct_required', path: 'correct', message: 'correct must be boolean' });
  return { ok: issues.length === 0, issues };
}

export function validateSyncEnvelope(envelope = {}) {
  const issues = [];
  if (envelope.kind !== 'wordpilot-sync-envelope') issues.push({ code: 'kind_invalid', path: 'kind', message: 'sync envelope kind mismatch' });
  if (!envelope.deviceId) issues.push({ code: 'device_required', path: 'deviceId', message: 'deviceId is required' });
  if (!Array.isArray(envelope.records)) issues.push({ code: 'records_array_required', path: 'records', message: 'records must be an array' });
  return { ok: issues.length === 0, issues };
}

export function toProblemDetails({ title = 'Validation failed', status = 400, issues = [] } = {}) {
  return { type: 'https://wordpilot.local/problems/validation', title, status, issues };
}
