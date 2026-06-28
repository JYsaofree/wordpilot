import assert from 'node:assert/strict';
import { createWordRecord } from '../packages/core/src/index.mjs';
import { createAdminState, auditDashboard, filterWords, prepareRelease, renderAdminHtml } from '../apps/admin-studio/src/index.mjs';

const words = [createWordRecord({ word: 'browser', phonetic: '/ˈbraʊzər/', meanings: [{ partOfSpeech: 'noun', zh: '浏览器', example: { en: 'The browser loaded the page quickly.', zh: '浏览器很快加载了页面。' } }] })];
const state = createAdminState(words);
state.filters.query = 'brow';
assert.equal(filterWords(state).length, 1);
assert.equal(auditDashboard(words).blocked, 0);
assert.equal(prepareRelease(state, 'admin-seed').status, 'ready');
assert.match(renderAdminHtml(state), /Admin Studio/);
console.log('admin workflow ok');
