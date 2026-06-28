import assert from 'node:assert/strict';
import { computeOverview, bucketByPartOfSpeech, retentionBands } from '../src/analytics/analytics-engine.js';
const words=[{word:'a',repetitions:0,box:0,qualityScore:100,meanings:[{partOfSpeech:'noun'}]},{word:'b',repetitions:5,box:5,qualityScore:80,meanings:[{partOfSpeech:'verb'}],lapses:2}];
const o=computeOverview(words,{queueIds:['a']});
assert.equal(o.total,2);
assert.equal(o.mastered,1);
assert.equal(bucketByPartOfSpeech(words).length,2);
assert.equal(retentionBands(words).reduce((s,x)=>s+x.count,0),2);
console.log('analytics-engine.test passed');
