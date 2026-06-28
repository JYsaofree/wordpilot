import { exampleKey } from './text-normalize.js';
import { isHighQualityExample, isTemplateExample } from './example-service.js';
export function auditWordRecord(word){
  const issues = [];
  const examples = [];
  for(const m of word.meanings || []) examples.push({ kind:'meaning', pos:m.partOfSpeech, ...m.example });
  for(const u of word.usageExamples || []) examples.push({ kind:'usage', label:u.label, en:u.en, zh:u.zh });
  const seen = new Map();
  for(const ex of examples){
    const key = exampleKey(ex);
    if(!key) issues.push({ level:'error', type:'empty-example', example:ex });
    if(key && seen.has(key)) issues.push({ level:'error', type:'duplicate-example', first:seen.get(key), second:ex });
    if(key) seen.set(key, ex);
    if(isTemplateExample(ex)) issues.push({ level:'warn', type:'template-example', example:ex });
    if(!isHighQualityExample(ex, word.word)) issues.push({ level:'warn', type:'weak-example', example:ex });
  }
  if(!word.phonetic) issues.push({ level:'warn', type:'missing-phonetic' });
  if(!word.meanings?.length) issues.push({ level:'error', type:'missing-meaning' });
  return { word:word.word, ok:!issues.some(i=>i.level==='error'), issues };
}
export function auditLexicon(records){
  const reports = records.map(auditWordRecord);
  const errors = reports.flatMap(r => r.issues.filter(i=>i.level==='error').map(i=>({ word:r.word, ...i })));
  const warnings = reports.flatMap(r => r.issues.filter(i=>i.level==='warn').map(i=>({ word:r.word, ...i })));
  return { total:records.length, ok:errors.length===0, errors, warnings, reports };
}
export function summarizeAudit(audit){
  return {
    total:audit.total,
    errorCount:audit.errors.length,
    warningCount:audit.warnings.length,
    duplicateCount:audit.errors.filter(i=>i.type==='duplicate-example').length,
    templateCount:audit.warnings.filter(i=>i.type==='template-example').length
  };
}
