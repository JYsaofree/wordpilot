import assert from 'node:assert/strict';
import fs from 'node:fs';

if (fs.existsSync('dist/sw.js')) {
  const sw = fs.readFileSync('dist/sw.js', 'utf8');
  assert.match(sw, /PRECACHE_URLS/);
  assert.doesNotMatch(sw, /if \(\/\//);
  assert.doesNotMatch(sw, /src\//);
}
console.log('pwa build guard ok');
