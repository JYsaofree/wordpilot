import assert from 'node:assert/strict'
import { cpSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { listeningDistractor } from '../engine.js'

const site = 'dist/yaji'
rmSync('dist', { recursive: true, force: true })
cpSync('pages', 'dist', { recursive: true })
for (const file of [
  'index.html', 'manifest.webmanifest', 'style.css', 'app.js', 'engine.js',
  'sound.js', 'storage.js', 'sw.js', 'cloud', 'assets', 'data', 'licenses', 'SOURCES.md',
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
for (const path of ['panel.mjs', 'profile.mjs', 'auth.mjs', 'sync.mjs', 'rpc.mjs', 'project.mjs', 'vendor/supabase.js']) {
  assert(shell[1].includes(`'cloud/${path}'`), 'Missing offline module: ' + path)
}
assert(read('cloud/vendor/LICENSE-Supabase.txt').includes('MIT License'))
assert.match(read('cloud/project.mjs'), /publishableKey\s*=\s*['"]sb_publishable_/)
const words = JSON.parse(read('data/words.json'))
const audio = JSON.parse(read('data/audio.json'))
const uk = Object.fromEntries(read('data/uk.tsv').trim().split('\n').map((row) => row.split('\t')))
assert(!listeningDistractor('sew', 'sow', words, uk))
assert(listeningDistractor('sew', 'achieve', words, uk))
assert.deepEqual(Object.keys(words).sort(), Object.keys(audio).sort())
const sizes = new Map()
const clips = new Map()
for (const [key, entry] of Object.entries(audio)) {
  for (const [pack, start, end] of [entry.us, entry.gb]) {
    assert.equal(start, sizes.get(pack) ?? 0, pack)
    assert(end > start, pack)
    sizes.set(pack, end)
    if (!clips.has(pack)) clips.set(pack, [])
    clips.get(pack).push({ key, start, end })
  }
}
// Match identical MP3 slices even when a spelling has no transcription.
const recordings = new Map()
for (const [pack, size] of sizes) {
  const data = readFileSync(join(site, 'data', pack + '.bin'))
  assert.equal(data.length, size, pack)
  for (const { key, start, end } of clips.get(pack)) {
    const clip = data.toString('base64', start, end)
    if (!recordings.has(clip)) recordings.set(clip, new Set())
    for (const other of recordings.get(clip)) {
      assert(!listeningDistractor(key, other, words, uk), `Identical audio: ${key}, ${other}`)
    }
    recordings.get(clip).add(key)
  }
}
console.log('Pages ready:', site, Object.keys(words).length, 'words,', sizes.size, 'audio packs')
