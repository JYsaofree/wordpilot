import assert from 'node:assert/strict';
import { normalizeExampleKey, findDuplicateGoldExamples, findTemplateExamples } from '../src/lexicon/example-quality.js';

assert.equal(normalizeExampleKey('The rules dictate how data is stored.'), 'the rules dictate how data is stored');
assert.deepEqual(findDuplicateGoldExamples({ word:{ meanings:[{example:{en:'A test.'}}], usageExamples:[{en:'A test.'}] } }), ['word']);
assert.deepEqual(findTemplateExamples({ word:{ meanings:[{example:{en:'The article explains why word matters.'}}] } }), ['word']);
console.log('example-quality tests passed');
