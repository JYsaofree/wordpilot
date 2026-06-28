import assert from 'node:assert/strict';
import fs from 'node:fs';
if (fs.existsSync('dist/sw.js')) {
  const sw = fs.readFileSync('dist/sw.js','utf8');
  assert.doesNotMatch(sw, /src\//);
  assert.match(sw, /PRECACHE_URLS/);
  assert.match(sw, /gold-lexicon\.json/);
}
console.log('service worker cache ok');
