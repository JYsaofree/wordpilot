import assert from 'node:assert/strict';
import fs from 'node:fs';
const lexicon = JSON.parse(fs.readFileSync('gold-lexicon.json', 'utf8'));
const words = Object.values(lexicon);
assert.equal(words.length, 233);
for (const word of words) {
  assert.ok(Array.isArray(word.tags) && word.tags.length > 0, `${word.word} tags`);
  assert.ok(word.difficulty, `${word.word} difficulty`);
  assert.ok(word.sourceQuality, `${word.word} sourceQuality`);
  assert.ok(word.review && typeof word.review === 'object', `${word.word} review metadata`);
  assert.ok(Array.isArray(word.synonyms), `${word.word} synonyms field`);
  assert.ok(Array.isArray(word.antonyms), `${word.word} antonyms field`);
  assert.ok(Array.isArray(word.wordFamily) && word.wordFamily.length > 0, `${word.word} wordFamily`);
}
console.log('metadata-fields ok');
