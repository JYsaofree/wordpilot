import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_VERSION, SCHEMA_VERSION } from '../../src/app/version.js';
import { createBackupPayload } from '../../src/backup/backup-service.js';
import { WordPilotRepository } from '../../src/storage/repository.js';
import { MemoryAdapter } from '../../src/storage/idb-adapter.js';

const payload = createBackupPayload({ words: [], settings: {}, progress: {} });
assert.equal(payload.version, APP_VERSION);
assert.equal(payload.schemaVersion, SCHEMA_VERSION);
assert.equal(payload.app, 'WordPilot');

const repo = new WordPilotRepository(new MemoryAdapter());
const backup = await repo.exportBackup();
assert.equal(backup.version, APP_VERSION);
assert.equal(backup.schemaVersion, SCHEMA_VERSION);
assert.equal(backup.app, 'WordPilot');

const staleTargets = [
  'README.md',
  'docs/ARCHITECTURE.md',
  'docs/GITHUB_PAGES.md',
  'docs/PWA_RELEASE_CHECKLIST.md',
  'docs/V37_PERSONAL_POLISH.md'
];
for (const file of staleTargets) {
  const text = fs.readFileSync(path.resolve(file), 'utf8');
  assert(!/v3[1-6]\b|V3[1-6]\b|36\.0\.0|35\.0\.0|version:25/.test(text), `${file} contains stale version text`);
}

console.log('personal polish ok');
