import { createRecognitionQuestion, createReverseQuestion, createSpellingQuestion, createDictationQuestion, createClozeQuestion, createUsageQuestion, gradeQuestion } from './question-factory.js';
import { weightedSample } from '../shared/random.js';
export const TRAINING_MODES = ['recognition','reverse','spelling','dictation','cloze','usage-choice'];
export class TrainingSession {
  constructor({ words = [], mode = 'recognition', size = 10 } = {}){
    this.words = words;
    this.mode = mode;
    this.size = size;
    this.index = 0;
    this.questions = this.buildQuestions();
    this.results = [];
    this.startedAt = Date.now();
  }
  buildQuestions(){
    const selected = weightedSample(this.words, w => 1 + Number(w.lapses || 0) + (w.repetitions ? 0 : 2), Math.min(this.size, this.words.length));
    return selected.map(word => makeQuestion(this.mode, word, this.words));
  }
  current(){ return this.questions[this.index] || null; }
  answer(value){
    const question = this.current();
    if(!question) return null;
    const result = { question, ...gradeQuestion(question, value), at:new Date().toISOString(), elapsed:Date.now()-this.startedAt };
    this.results.push(result);
    this.index += 1;
    return result;
  }
  done(){ return this.index >= this.questions.length; }
  summary(){
    const correct = this.results.filter(r=>r.correct).length;
    return { mode:this.mode, total:this.results.length, correct, accuracy:this.results.length ? Math.round(correct/this.results.length*100) : 0, results:this.results };
  }
}
export function makeQuestion(mode, word, pool){
  if(mode === 'reverse') return createReverseQuestion(word, pool);
  if(mode === 'spelling') return createSpellingQuestion(word);
  if(mode === 'dictation') return createDictationQuestion(word);
  if(mode === 'cloze') return createClozeQuestion(word);
  if(mode === 'usage-choice') return createUsageQuestion(word, pool);
  return createRecognitionQuestion(word, pool);
}
export function recommendedModes(word){
  const modes = ['recognition'];
  if(word.phonetic) modes.push('dictation');
  if(word.meanings?.some(m=>m.example?.en)) modes.push('cloze');
  if(word.repetitions >= 2) modes.push('reverse','spelling');
  if(word.usageExamples?.length) modes.push('usage-choice');
  return [...new Set(modes)];
}
