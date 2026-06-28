import assert from 'node:assert/strict';
import { APP_VERSION } from '../../src/app/version.js';
import { SCHEMA_VERSION } from '../../packages/core/src/index.mjs';
import { WORDPILOT_SCHEMA_VERSION } from '../../packages/core/src/schema/index.mjs';
import { SYNC_API_VERSION } from '../../services/sync-api/src/index.mjs';
import { CONTENT_API_VERSION } from '../../services/content-api/src/index.mjs';
import pkg from '../../package.json' with { type: 'json' };

assert.equal(pkg.version, '37.0.0');
assert.equal(APP_VERSION, '37.0.0');
assert.equal(SCHEMA_VERSION, 37);
assert.equal(WORDPILOT_SCHEMA_VERSION, 37);
assert.equal(SYNC_API_VERSION, 37);
assert.equal(CONTENT_API_VERSION, 37);
console.log('version-consistency ok');
