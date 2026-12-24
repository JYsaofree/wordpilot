import assert from 'node:assert/strict'
import { cpSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'

const site = 'dist/yaji'
rmSync('dist', { recursive: true, force: true })
cpSync('pages', 'dist', { recursive: true })
for (const file of [
  'index.html', 'manifest.webmanifest', 'style.css', 'app.js', 'engine.js',
  'sound.js', 'storage.js', 'sw.js', 'assets', 'data', 'licenses', 'SOURCES.md',
]) {
  cpSync(file, join(site, file), { recursive: true })
}

// A missing file in the install list prevents offline activation.
const read = (path) => readFileSync(join(site, path), 'utf8')
const shell = read('sw.js').match(/const shell = \[([^\]]+)\]/)
assert(shell, 'Missing offline asset list')
for (const [, path] of shell[1].matchAll(/'([^']+)'/g)) {
  assert(statSync(join(site, path)).size > 0, path)
}
const words = JSON.parse(read('data/words.json'))
const audio = JSON.parse(read('data/audio.json'))
assert.deepEqual(Object.keys(words).sort(), Object.keys(audio).sort())
const sizes = new Map()
for (const entry of Object.values(audio)) {
  for (const [pack, start, end] of [entry.us, entry.gb]) {
    assert.equal(start, sizes.get(pack) ?? 0, pack)
    assert(end > start, pack)
    sizes.set(pack, end)
  }
}
for (const [pack, size] of sizes) {
  assert.equal(statSync(join(site, 'data', pack + '.bin')).size, size, pack)
}
console.log('Pages ready:', site, Object.keys(words).length, 'words,', sizes.size, 'audio packs')
