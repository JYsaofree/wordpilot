import assert from 'node:assert/strict';
import { createAdminState, updateEntry, exportRevisedLexicon, renderAdminHtml } from '../../apps/admin-studio/src/index.mjs';

const state = createAdminState([{ word: 'alpha', phonetic: '/a/', meanings: [{ partOfSpeech: 'noun', zh: '阿尔法', example: { en: 'Alpha begins the list.', zh: '阿尔法位于列表开头。' } }], usageExamples: [], collocations: [], synonyms: [], antonyms: [], wordFamily: ['alpha'], tags: ['test'], difficulty: 'A1', sourceQuality: 'test', review: {} }]);
const updated = updateEntry(state, 'alpha', { tags: ['test', 'edited'], difficulty: 'B1' });
assert.deepEqual(updated.tags, ['test', 'edited']);
assert.equal(exportRevisedLexicon(state).alpha.difficulty, 'B1');
const html = renderAdminHtml(state);
assert.match(html, /Edit \/ Local Revision/);
assert.match(html, /Download revised lexicon/);
console.log('admin-edit ok');
