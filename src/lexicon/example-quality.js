export function normalizeExampleKey(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function collectGoldExampleKeys(entry) {
  const keys = [];
  for (const meaning of entry?.meanings || []) {
    const key = normalizeExampleKey(meaning?.example?.en || '');
    if (key) keys.push(key);
  }
  for (const usage of entry?.usageExamples || []) {
    const key = normalizeExampleKey(usage?.en || '');
    if (key) keys.push(key);
  }
  return keys;
}

export function collectGoldTexts(entry) {
  const out = [];
  for (const meaning of entry?.meanings || []) {
    out.push({ type: 'meaning-en', text: meaning?.example?.en || '' });
    out.push({ type: 'meaning-zh', text: meaning?.example?.zh || '' });
    out.push({ type: 'meaning-zh-label', text: meaning?.zh || '' });
  }
  for (const usage of entry?.usageExamples || []) {
    out.push({ type: 'usage-en', text: usage?.en || '' });
    out.push({ type: 'usage-zh', text: usage?.zh || '' });
  }
  return out;
}

export function findDuplicateGoldExamples(lexicon) {
  const duplicates = [];
  for (const [word, entry] of Object.entries(lexicon || {})) {
    const keys = collectGoldExampleKeys(entry);
    if (new Set(keys).size !== keys.length) duplicates.push(word);
  }
  return duplicates;
}

export function hasTemplateExample(text = '') {
  return /the article explains why|students should notice|the context helps readers|should be checked in a complete sentence|the adjective .* usually comes before|the report gives|researchers measured the|can change the direction of the whole project|use .* in a research context|research example helps learners|the article uses|managers must consider how to|writers use|the author uses/i.test(text);
}

export function hasGrammarSmell(text = '') {
  const value = String(text || '');
  return /\ba\s+(algorithmic|automatic|exclusive|adaptive|aggressive|attributable|inadequate|inappropriate|organic|individual|intangible|extreme|impending|inconvenient|uncontrollable)\b/i.test(value);
}

export function hasChineseQualitySmell(text = '') {
  return /的的|测量了|通过语境|研究示例|上下文帮助|单词.*应该|核心形容词义/.test(String(text || ''));
}

export function findTemplateExamples(lexicon) {
  const problems = [];
  for (const [word, entry] of Object.entries(lexicon || {})) {
    const texts = collectGoldTexts(entry).map(x => x.text);
    if (texts.some(hasTemplateExample)) problems.push(word);
  }
  return problems;
}

export function auditGoldLexicon(lexicon) {
  const problems = [];
  for (const [word, entry] of Object.entries(lexicon || {})) {
    const examples = collectGoldExampleKeys(entry);
    if (new Set(examples).size !== examples.length) {
      problems.push({ word, type: 'duplicate-example', detail: 'English examples repeat inside one word entry' });
    }
    for (const { type, text } of collectGoldTexts(entry)) {
      if (!String(text || '').trim()) problems.push({ word, type: 'empty-field', detail: type });
      if (hasTemplateExample(text)) problems.push({ word, type: 'template-example', detail: text });
      if (hasGrammarSmell(text)) problems.push({ word, type: 'article-error', detail: text });
      if (hasChineseQualitySmell(text)) problems.push({ word, type: 'chinese-quality', detail: text });
    }
    const englishExamples = [
      ...(entry.meanings || []).map(m => m?.example?.en || ''),
      ...(entry.usageExamples || []).map(u => u?.en || ''),
    ];
    const normalizedWord = String(word || '').toLowerCase();
    for (const text of englishExamples) {
      if (normalizedWord && !String(text || '').toLowerCase().includes(normalizedWord)) {
        problems.push({ word, type: 'missing-target-word', detail: text });
      }
    }
    if ((entry.usageExamples || []).length < 2) {
      problems.push({ word, type: 'too-few-usage-examples', detail: `${(entry.usageExamples || []).length}` });
    }
  }
  return problems;
}
