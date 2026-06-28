import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtemp } from 'node:fs/promises';
import { createFileContentRepository, createRelease } from '../../services/content-api/src/index.mjs';

const dir = await mkdtemp(path.join(os.tmpdir(), 'wp-content-'));
const repo = createFileContentRepository(dir);
const words = [{ word: 'alpha', phonetic: '/a/', meanings: [{ partOfSpeech: 'noun', zh: '阿尔法', example: { en: 'Alpha begins the list.', zh: '阿尔法位于列表开头。' } }], usageExamples: [], collocations: [], synonyms: [], antonyms: [], wordFamily: ['alpha'], tags: ['test'], difficulty: 'A1', sourceQuality: 'test', review: {} }];
const release = createRelease({ id: 'r1', words });
await repo.publish(release);
assert.equal((await repo.latest()).id, 'r1');
assert.equal((await repo.artifact('r1', 'lexicon')).words.length, 1);
const repo2 = createFileContentRepository(dir);
assert.equal((await repo2.latest()).id, 'r1');
assert.ok((await repo2.get('r1')).checksums.lexicon);
console.log('content-file-repository ok');
