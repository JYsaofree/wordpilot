const BAD_PATTERNS = [
  [/\ba\s+(automatic|algorithmic|exclusive|adaptive|organic|extreme|intangible)\b/i, 'unnatural article before vowel sound'],
  [/的的/, 'duplicated Chinese particle'],
  [/The (article|context|research example|sentence) (uses|helps|explains)/i, 'template-like example'],
  [/Students should notice|Managers must consider|Researchers measured/i, 'template-like generated content']
];

export function exampleKey(example = {}) {
  return String(example.en || example.sentence || example || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function auditWordRecord(record = {}) {
  const issues = [];
  if (!record.word) issues.push({ severity: 'error', code: 'missing_word', message: 'word is required' });
  if (!record.phonetic) issues.push({ severity: 'warning', code: 'missing_phonetic', message: 'phonetic is recommended' });
  if (!Array.isArray(record.meanings) || !record.meanings.length) issues.push({ severity: 'error', code: 'missing_meanings', message: 'at least one meaning is required' });
  if (!Array.isArray(record.tags) || !record.tags.length) issues.push({ severity: 'warning', code: 'missing_tags', message: 'learning tags are recommended' });
  if (!record.difficulty || record.difficulty === 'unrated') issues.push({ severity: 'warning', code: 'missing_difficulty', message: 'difficulty is recommended' });
  if (!record.sourceQuality) issues.push({ severity: 'warning', code: 'missing_source_quality', message: 'source quality marker is recommended' });
  if (!record.review || typeof record.review !== 'object') issues.push({ severity: 'warning', code: 'missing_review_metadata', message: 'review metadata is recommended' });
  if (!Array.isArray(record.wordFamily) || !record.wordFamily.length) issues.push({ severity: 'warning', code: 'missing_word_family', message: 'word family is recommended when available' });
  if (!Array.isArray(record.synonyms)) issues.push({ severity: 'warning', code: 'missing_synonyms_field', message: 'synonyms field should exist even when pending review' });
  if (!Array.isArray(record.antonyms)) issues.push({ severity: 'warning', code: 'missing_antonyms_field', message: 'antonyms field should exist even when pending review' });
  const seenExamples = new Set();
  for (const [index, meaning] of (record.meanings || []).entries()) {
    if (!meaning.partOfSpeech || meaning.partOfSpeech === 'unknown') issues.push({ severity: 'warning', code: 'weak_pos', message: `meaning ${index + 1} has weak part of speech` });
    if (!meaning.zh) issues.push({ severity: 'error', code: 'missing_zh', message: `meaning ${index + 1} missing Chinese meaning` });
    if (!meaning.example?.en || !meaning.example?.zh) issues.push({ severity: 'error', code: 'missing_example', message: `meaning ${index + 1} missing bilingual example` });
    const key = exampleKey(meaning.example);
    if (key && seenExamples.has(key)) issues.push({ severity: 'error', code: 'duplicate_example', message: `meaning ${index + 1} repeats another example` });
    if (key) seenExamples.add(key);
    checkTextQuality(meaning.example?.en, issues, `meaning ${index + 1} example`);
    checkTextQuality(meaning.example?.zh, issues, `meaning ${index + 1} translation`);
  }
  for (const usage of record.usageExamples || []) {
    const key = exampleKey(usage);
    if (key && seenExamples.has(key)) issues.push({ severity: 'error', code: 'duplicate_usage_example', message: `usage example repeats a meaning example: ${usage.label || 'usage'}` });
    if (key) seenExamples.add(key);
    checkTextQuality(usage.en, issues, `usage ${usage.label || ''}`.trim());
    checkTextQuality(usage.zh, issues, `usage translation ${usage.label || ''}`.trim());
  }
  return { ok: !issues.some(issue => issue.severity === 'error'), issues, score: scoreAudit(issues) };
}

function checkTextQuality(text = '', issues, where) {
  for (const [pattern, message] of BAD_PATTERNS) {
    if (pattern.test(String(text))) issues.push({ severity: 'error', code: 'bad_text_quality', message: `${where}: ${message}` });
  }
}

function scoreAudit(issues) {
  return Math.max(0, 100 - issues.reduce((sum, issue) => sum + (issue.severity === 'error' ? 25 : 8), 0));
}

export function auditLexicon(words = []) {
  const entries = words.map(word => ({ word: word.word, ...auditWordRecord(word) }));
  return {
    total: entries.length,
    ok: entries.filter(item => item.ok).length,
    blocked: entries.filter(item => !item.ok).length,
    averageScore: entries.length ? Math.round(entries.reduce((sum, item) => sum + item.score, 0) / entries.length) : 0,
    issues: entries.flatMap(item => item.issues.map(issue => ({ word: item.word, ...issue })))
  };
}
