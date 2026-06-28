import { normalizeWord } from '../domain/word-model.js';
import { shuffle, sample } from '../shared/random.js';
export function createRecognitionQuestion(word, pool){
  const correct = primaryZh(word);
  const distractors = sample(pool.filter(w => w.id !== word.id).map(primaryZh).filter(Boolean), 3);
  return { mode:'recognition', prompt:word.word, answer:correct, options:shuffle([correct, ...distractors]), wordId:word.id };
}
export function createReverseQuestion(word, pool){
  const correct = word.word;
  const distractors = sample(pool.filter(w => w.id !== word.id).map(w=>w.word), 3);
  return { mode:'reverse', prompt:primaryZh(word), answer:correct, options:shuffle([correct, ...distractors]), wordId:word.id };
}
export function createSpellingQuestion(word){
  return { mode:'spelling', prompt:primaryZh(word), answer:word.word, wordId:word.id, input:true };
}
export function createDictationQuestion(word){
  return { mode:'dictation', prompt:'听音写词', answer:word.word, wordId:word.id, input:true, speak:word.word };
}
export function createClozeQuestion(word){
  const example = firstExample(word);
  const pattern = new RegExp(`\\b${escapeRegex(word.word)}(s|ed|ing)?\\b`, 'i');
  const prompt = example.en.replace(pattern, '_____');
  return { mode:'cloze', prompt, translation:example.zh, answer:word.word, wordId:word.id, input:true };
}
export function createUsageQuestion(word, pool){
  const usage = word.usageExamples?.[0] || firstExample(word);
  const correct = word.word;
  const distractors = sample(pool.filter(w=>w.id!==word.id).map(w=>w.word), 3);
  return { mode:'usage-choice', prompt:usage.en.replace(new RegExp(`\\b${escapeRegex(word.word)}\\b`, 'i'), '_____'), answer:correct, options:shuffle([correct, ...distractors]), wordId:word.id };
}
export function gradeQuestion(question, userAnswer){
  const expected = normalizeAnswer(question.answer);
  const actual = normalizeAnswer(userAnswer);
  return { correct: expected === actual, expected:question.answer, actual:userAnswer };
}
export function primaryZh(word){ return word.meanings?.[0]?.zh || '释义待补全'; }
export function firstExample(word){ return word.meanings?.find(m=>m.example?.en)?.example || word.examples?.[0] || { en:`A sentence can help you remember ${word.word}.`, zh:'句子可以帮助记忆。' }; }
function normalizeAnswer(value){ return normalizeWord(String(value || '')).replace(/-/g,''); }
function escapeRegex(value){ return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
