import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { createJsonCollection } from '../../packages/storage/src/index.mjs';
import { createSyncEnvelope, createSyncService, createPersistentDeviceRegistry, createPersistentConflictStore, createServer } from '../../services/sync-api/src/index.mjs';

const dir = await fsTmpDir();
const service = createSyncService({
  repository: createJsonCollection(path.join(dir, 'records.json')),
  devices: createPersistentDeviceRegistry(path.join(dir, 'devices.json')),
  conflicts: createPersistentConflictStore(path.join(dir, 'conflicts.json'))
});
await service.push(createSyncEnvelope({ userId: 'u1', deviceId: 'd1', records: [{ id: 'w1', userId: 'u1', value: 1, version: 1, updatedAt: '2026-01-01T00:00:00.000Z' }] }));
await service.push(createSyncEnvelope({ userId: 'u1', deviceId: 'd2', records: [{ id: 'w1', userId: 'u1', value: 2, version: 1, updatedAt: '2026-01-01T00:00:00.000Z' }] }));
assert.equal((await service.devices('u1')).length, 2);
assert.equal((await service.conflicts('u1')).length, 1);

const reloaded = createSyncService({
  repository: createJsonCollection(path.join(dir, 'records.json')),
  devices: createPersistentDeviceRegistry(path.join(dir, 'devices.json')),
  conflicts: createPersistentConflictStore(path.join(dir, 'conflicts.json'))
});
assert.equal((await reloaded.devices('u1')).length, 2);
assert.equal((await reloaded.conflicts('u1')).length, 1);

const server = createServer(reloaded, { tokenUsers: { tokenA: 'u1' } });
await new Promise(resolve => server.listen(0, resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const ok = await fetch(`${base}/sync/pull?userId=u1`, { headers: { authorization: 'Bearer tokenA' } });
assert.equal(ok.status, 200);
const forbidden = await fetch(`${base}/sync/pull?userId=u2`, { headers: { authorization: 'Bearer tokenA' } });
assert.equal(forbidden.status, 403);
server.close();
console.log('sync-persistence-auth ok');

async function fsTmpDir() {
  const { mkdtemp } = await import('node:fs/promises');
  return mkdtemp(path.join(os.tmpdir(), 'wp-sync-'));
}
