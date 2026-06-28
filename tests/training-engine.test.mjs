import assert from 'node:assert/strict';
import { createChoiceQuestion, createSpellingQuestion, createClozeQuestion, scoreAnswer, updateTrainingStats } from '../src/training/training-engine.js';

const word={id:'1',word:'dictate',phonetic:'/dɪkˈteɪt/',meanings:[{partOfSpeech:'verb',zh:'规定；决定',example:{en:'Rules dictate behavior.',zh:'规则决定行为。'}}]};
const pool=[word,{id:'2',word:'create',meanings:[{zh:'创造'}]},{id:'3',word:'filter',meanings:[{zh:'过滤'}]},{id:'4',word:'yield',meanings:[{zh:'产出'}]}];
const q=createChoiceQuestion(word,pool);
assert.equal(q.answer,'dictate');
assert.ok(q.choices.includes('dictate'));
assert.equal(createSpellingQuestion(word).answer,'dictate');
assert.ok(createClozeQuestion(word).prompt.includes('______'));
assert.equal(scoreAnswer(q,'dictate').correct,true);
assert.equal(scoreAnswer(q,'dictatee').correct,false);
const stats=updateTrainingStats(null,'choice',{correct:true});
assert.equal(stats.total,1);
assert.equal(stats.correct,1);
console.log('training-engine.test passed');
