import { normalizeWord } from '../storage/word-store.js';

export const TRAINING_MODES = [
  { id:'choice', name:'情境选择', desc:'根据中文义和例句选择正确单词' },
  { id:'spelling', name:'拼写训练', desc:'看释义和音标，输入英文单词' },
  { id:'dictation', name:'听写训练', desc:'先听单词，再输入英文拼写' },
  { id:'cloze', name:'完形填空', desc:'从例句中挖空目标词，补回单词' }
];

export function usableWords(words=[]){
  return (words||[]).filter(w => w && w.word && (w.meanings?.length || w.examples?.length));
}

export function getPrimaryMeaning(word){
  return word?.meanings?.[0] || {partOfSpeech:'unknown', zh:'常见义', example:word?.examples?.[0]};
}

export function getPrimaryExample(word){
  const m = getPrimaryMeaning(word);
  return m.example || word?.examples?.[0] || word?.usageExamples?.[0] || {en:`A clear context helps you remember ${word.word}.`, zh:'清晰语境有助于记住这个词。'};
}

export function shuffle(list){
  const arr=[...(list||[])];
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

export function createChoiceQuestion(target, pool=[]){
  const choices = shuffle([target, ...shuffle(pool.filter(w=>w.id!==target.id && normalizeWord(w.word)!==normalizeWord(target.word))).slice(0,3)]);
  const meaning=getPrimaryMeaning(target);
  const example=getPrimaryExample(target);
  return {
    mode:'choice',
    targetId:target.id,
    answer:target.word,
    prompt:`${meaning.zh}`,
    subPrompt:example.zh || '根据中文义选择最合适的英文单词。',
    example,
    choices:choices.map(w=>w.word)
  };
}

export function createSpellingQuestion(target){
  const meaning=getPrimaryMeaning(target);
  const example=getPrimaryExample(target);
  return {
    mode:'spelling',
    targetId:target.id,
    answer:target.word,
    prompt:`${meaning.zh}`,
    subPrompt:`${target.phonetic || ''}`,
    example,
    choices:[]
  };
}

export function createDictationQuestion(target){
  const meaning=getPrimaryMeaning(target);
  return {
    mode:'dictation',
    targetId:target.id,
    answer:target.word,
    prompt:'听音写词',
    subPrompt:`${target.phonetic || ''} · ${meaning.zh}`,
    example:getPrimaryExample(target),
    choices:[]
  };
}

export function createClozeQuestion(target){
  const example=getPrimaryExample(target);
  const word=target.word;
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`, 'ig');
  const cloze = example.en && re.test(example.en) ? example.en.replace(re, '______') : `______ : ${example.en || 'Complete the sentence with the target word.'}`;
  return {
    mode:'cloze',
    targetId:target.id,
    answer:word,
    prompt:cloze,
    subPrompt:example.zh || '根据语境补全目标词。',
    example,
    choices:[]
  };
}

export function createQuestion(mode, target, pool){
  if(mode==='spelling') return createSpellingQuestion(target);
  if(mode==='dictation') return createDictationQuestion(target);
  if(mode==='cloze') return createClozeQuestion(target);
  return createChoiceQuestion(target, pool);
}

export function scoreAnswer(question, input){
  const expected=normalizeWord(question.answer);
  const actual=normalizeWord(input);
  const correct=expected===actual;
  let closeness=0;
  if(actual && expected){
    const samePrefix=[...actual].findIndex((ch,i)=>ch!==expected[i]);
    const prefix=samePrefix<0?Math.min(actual.length,expected.length):samePrefix;
    closeness=Math.round(prefix/expected.length*100);
  }
  return { correct, expected, actual, closeness };
}

export function pickNext(words, mode='choice'){
  const pool=usableWords(words);
  if(!pool.length) return null;
  const weak=pool.filter(w=>(w.lapses||0)>0 || (w.repetitions||0)<2);
  const source=weak.length?weak:pool;
  const target=source[Math.floor(Math.random()*source.length)];
  return createQuestion(mode, target, pool);
}

export function updateTrainingStats(stats, mode, result){
  const next={total:0, correct:0, streak:0, modes:{}, ...(stats||{})};
  next.total+=1;
  next.correct+= result.correct ? 1 : 0;
  next.streak = result.correct ? (next.streak||0)+1 : 0;
  const m=next.modes[mode] || {total:0, correct:0};
  m.total+=1; m.correct+= result.correct ? 1 : 0;
  next.modes[mode]=m;
  next.updatedAt=new Date().toISOString();
  return next;
}
