import assert from 'node:assert/strict';
import { normalizeLexiconRecord } from '../src/lexicon/normalizer.js';
const rec = normalizeLexiconRecord({ word:'dictate', meanings:[
  { partOfSpeech:'verb', zh:'规定', example:{ en:'The rules dictate how data is stored.', zh:'这些规则规定数据如何存储。' } },
  { partOfSpeech:'noun', zh:'命令', example:{ en:'The rules dictate how data is stored.', zh:'这些规则规定数据如何存储。' } }
], collocations:['dictate policy','dictate the outcome'] });
const keys = rec.meanings.map(m => m.example.en);
assert.equal(new Set(keys).size, keys.length);
console.log('lexicon-normalizer.test ok');
