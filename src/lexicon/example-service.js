import { exampleKey, cleanText, sentenceContainsWord } from './text-normalize.js';
import { posKey } from './pos.js';
import { exampleFromPattern } from './example-bank.js';
export function normalizeExample(input = {}, word = ''){
  const en = cleanText(input?.en || input?.sentence || '');
  const zh = cleanText(input?.zh || input?.translation || '');
  return { en, zh };
}
export function isTemplateExample(example = {}){
  const en = cleanText(example.en || '');
  return /The word .* should be checked|A complete sentence makes|The context helps readers|appears in a clear reading context|Students should notice/i.test(en);
}
export function isHighQualityExample(example = {}, word = ''){
  const en = cleanText(example.en || '');
  const zh = cleanText(example.zh || '');
  if(en.length < 28 || zh.length < 4) return false;
  if(isTemplateExample(example)) return false;
  if(word && !sentenceContainsWord(en, word)) return false;
  return true;
}
export function dedupeExamples(items = [], { exclude = [] } = {}){
  const seen = new Set(exclude.map(exampleKey).filter(Boolean));
  const out = [];
  for(const item of items){
    const key = exampleKey(item);
    if(!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}
export function ensureDistinctMeaningExamples(word, meanings = []){
  const used = new Set();
  return meanings.map((meaning, index) => {
    let example = normalizeExample(meaning.example, word);
    const key = exampleKey(example);
    if(!isHighQualityExample(example, word) || used.has(key)){
      example = exampleFromPattern(word, posKey(meaning.partOfSpeech), index + 1);
    }
    used.add(exampleKey(example));
    return { ...meaning, example };
  });
}
export function ensureDistinctUsageExamples(word, usageExamples = [], meanings = [], collocations = []){
  const meaningExamples = meanings.map(m => m.example);
  const cleanUsage = usageExamples
    .map(x => ({ label: cleanText(x.label || '核心用法'), ...normalizeExample(x, word) }))
    .filter(x => isHighQualityExample(x, word));
  const out = dedupeExamples(cleanUsage, { exclude: meaningExamples });
  const used = new Set([...meaningExamples, ...out].map(exampleKey).filter(Boolean));
  for(const label of collocations.slice(0, 4)){
    if(out.length >= Math.max(1, Math.min(4, collocations.length))) break;
    const example = usageExampleFromCollocation(word, label, out.length);
    const key = exampleKey(example);
    if(!used.has(key)){
      used.add(key);
      out.push({ label, ...example });
    }
  }
  return out;
}
export function usageExampleFromCollocation(word, label, index = 0){
  const lower = String(label || '').toLowerCase();
  if(lower.includes('against')) return { en:`The policy warns that institutions must not ${word} against any applicant.`, zh:`该政策警告各机构不得歧视任何申请人。` };
  if(lower.includes('between')) return { en:`Experts can ${word} between reliable evidence and weak claims.`, zh:`专家能够区分可靠证据和薄弱说法。` };
  if(lower.includes('policy')) return { en:`Reliable data can ${word} policy when public safety is at risk.`, zh:`当公共安全面临风险时，可靠数据能够决定政策方向。` };
  if(lower.includes('outcome')) return { en:`A single error can ${word} the outcome of a close competition.`, zh:`一次错误就可能决定一场胶着比赛的结果。` };
  if(lower.includes('as conditions')) return { en:`The crew will change the route as conditions ${word}.`, zh:`工作人员将根据情况需要改变路线。` };
  const pos = index % 2 ? 'verb' : 'noun';
  return exampleFromPattern(word, pos, index + 2);
}
