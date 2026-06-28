import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createWordRecord, validateWordRecord, validateSyncEnvelope } from '../packages/core/src/index.mjs';
import { createJsonCollection } from '../packages/storage/src/index.mjs';
import { createSyncEnvelope, createSyncService, createDeviceRegistry } from '../services/sync-api/src/index.mjs';
import { createContentRepository, createRelease } from '../services/content-api/src/index.mjs';
import { createWorkerQueue, createJob, DEFAULT_HANDLERS } from '../services/worker/src/index.mjs';
import { createAdminState, renderAdminHtml, prepareRelease } from '../apps/admin-studio/src/index.mjs';

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'wordpilot-v31-'));
const repo = createJsonCollection(path.join(tmp, 'sync-records.json'));
const word = createWordRecord({
  word: 'interface',
  phonetic: '/ˈɪntərfeɪs/',
  meanings: [{ partOfSpeech: 'noun', zh: '界面；接口', example: { en: 'The interface helps users finish the task quickly.', zh: '这个界面帮助用户快速完成任务。' } }],
  usageExamples: [{ label: 'user interface', en: 'A clear user interface reduces mistakes.', zh: '清晰的用户界面可以减少错误。' }]
});
assert.equal(validateWordRecord(word).ok, true);

const sync = createSyncService({ repository: repo, devices: createDeviceRegistry() });
const envelope = createSyncEnvelope({ userId: 'u1', deviceId: 'phone', records: [{ ...word, version: 1 }] });
assert.equal(validateSyncEnvelope(envelope).ok, true);
const pushed = await sync.push(envelope);
assert.deepEqual(pushed.accepted, [word.id]);
assert.equal((await sync.pull({ userId: 'u1' })).records.length, 1);
assert.equal((await sync.devices('u1')).length, 1);

const contentRepo = createContentRepository();
const release = createRelease({ id: 'v31-seed', words: [word], notes: 'complete platform test' });
assert.equal(release.status, 'ready');
await contentRepo.publish(release);
assert.equal((await contentRepo.latest()).id, 'v31-seed');

const queue = createWorkerQueue(DEFAULT_HANDLERS);
queue.enqueue(createJob('lexicon.audit', { words: [word] }));
queue.enqueue(createJob('release.prepare', { id: 'worker-release', words: [word] }));
const drained = await queue.drain();
assert.equal(drained.length, 2);
assert.equal(drained.every(job => job.status === 'done'), true);

const adminState = createAdminState([word]);
assert.equal(prepareRelease(adminState, 'admin-v31').status, 'ready');
assert.match(renderAdminHtml(adminState), /WordPilot Admin Studio/);
console.log('complete platform ok');
