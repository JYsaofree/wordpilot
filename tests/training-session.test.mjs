import assert from 'node:assert/strict';
import { TrainingSession } from '../src/training/session-engine.js';
const words = ['create','candidate','dictate','filter'].map((word, i) => ({ id:String(i), word, meanings:[{ zh:`释义${i}`, example:{ en:`A sentence can include ${word} naturally.`, zh:'中文。' } }], usageExamples:[] }));
const session = new TrainingSession({ words, mode:'reverse', size:2 });
assert.ok(session.current());
const q = session.current();
session.answer(q.answer);
assert.equal(session.results[0].correct, true);
console.log('training-session.test ok');
