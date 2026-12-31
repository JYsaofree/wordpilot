import { buildStartup } from './startup.mjs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { cpSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { exampleMatch, listeningDistractor } from '../engine.js'

const site = 'dist/yaji'
rmSync('dist', { recursive: true, force: true })
cpSync('pages', 'dist', { recursive: true })
for (const file of [
  'index.html', 'manifest.webmanifest', 'style.css', 'appearance.js', 'tide.js', 'buddy.js', 'app.js', 'exam.js', 'engine.js',
  'startup.js', 'sound.js', 'storage.js', 'sw.js', 'cloud', 'assets', 'data', 'licenses', 'SOURCES.md',
]) {
  cpSync(file, join(site, file), { recursive: true })
}

// A missing file in the install list prevents offline activation.
const read = (path) => readFileSync(join(site, path), 'utf8')
const shell = read('sw.js').match(/const shell = \[([^\]]+)\]/)
assert(shell, 'Missing offline asset list')
for (const path of ['panel.mjs', 'profile.mjs', 'auth.mjs', 'access.mjs', 'sync.mjs', 'rpc.mjs', 'project.mjs', 'vendor/supabase.js']) {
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

// Ensure every utterance has a complete, addressable MP3 slice before install.
function verifyPack(name, bytes, ranges) {
  const buffer = readFileSync(join(site, 'data', name))
  assert.equal(buffer.length, bytes, name)
  assert(name.endsWith('-' + createHash('sha256').update(buffer).digest('hex').slice(0, 16) + '.bin'))
  let cursor = 0
  for (const [start, end] of ranges.sort(([a], [b]) => a - b)) {
    assert.equal(start, cursor, name)
    assert(end > start && end <= bytes && buffer[start] === 0xff, name)
    cursor = end
  }
  assert.equal(cursor, bytes, name)
  return buffer
}

// Identical headwords in either accent must never compete in a listening question.
const naturalWords = new Map()
function checkHeadword(id, buffer, start, end) {
  if (!id.startsWith('w:')) return
  const key = id.slice(2)
  const hash = createHash('sha256').update(buffer.subarray(start, end)).digest('hex')
  if (!naturalWords.has(hash)) naturalWords.set(hash, new Set())
  const group = naturalWords.get(hash)
  for (const other of group) {
    assert(!listeningDistractor(key, other, words, uk), `Identical natural audio: ${key}, ${other}`)
  }
  group.add(key)
}

const voiceKeys = {}
const expectedClips = new Set()
for (const [key, { ex }] of Object.entries(words)) {
  assert(ex?.[0] && /[\p{Script=Han}]/u.test(ex[1]), 'Missing bilingual example: ' + key)
  const target = ex[3] || key
  const match = exampleMatch(ex[0], target)
  assert(match && !exampleMatch(ex[0].slice(match.index + match[0].length), target), 'Ambiguous target: ' + key)
  expectedClips.add('w:' + key)
  expectedClips.add('s:' + key)
}
for (const accent of ['us', 'gb']) {
  const voice = JSON.parse(read('data/voice-' + accent + '.json'))
  const lines = JSON.parse(read('data/lines-' + accent + '.json'))
  voiceKeys[accent] = new Set([...Object.keys(voice.clips), ...Object.keys(voice.studio?.clips || {})])
  assert.deepEqual(voiceKeys[accent], expectedClips, 'Incomplete natural audio: ' + accent)
  assert.deepEqual(new Set(Object.keys(lines.clips)), new Set(Object.keys(words)))
  const original = verifyPack(voice.pack, voice.bytes, Object.values(voice.clips))
  for (const [id, [start, end, text]] of Object.entries(voice.clips)) {
    checkHeadword(id, original, start, end)
    const entry = words[id.slice(2)]
    assert.equal(text, id.startsWith('s:') ? entry.ex[0] : entry.w, id)
  }
  if (voice.studio) {
    const {packs: sizes, clips: extra} = voice.studio
    const byPack = new Map(Object.keys(sizes).map(name => [name, new Map()]))
    const seen = new Map()
    for (const [id, [start,end,pack]] of Object.entries(extra)) {
      assert.match(id, /^[ws]:/)
      assert(!Object.hasOwn(voice.clips,id) && Object.hasOwn(words,id.slice(2)),id)
      const entry = words[id.slice(2)]
      const text = id.startsWith('s:') ? entry.ex[0] : entry.w
      const key = [pack,start,end].join('/')
      if (seen.has(key)) assert.equal(seen.get(key), text)
      seen.set(key,text)
      byPack.get(pack).set(key,[start,end,id])
    }
    for (const [name, ranges] of byPack) {
      assert(name.startsWith('garden-' + accent + '-'))
      assert(ranges.size > 0 && sizes[name] <= 180000)
      const buffer = verifyPack(name,sizes[name],[...ranges.values()])
      for (const [start, end, id] of ranges.values()) checkHeadword(id, buffer, start, end)
    }
    console.log(accent,Object.keys(extra).length,'additional natural voice keys in',byPack.size,'on-demand packs')
  }
  const phrases = new Map()
  const ranges = new Map(Object.keys(lines.packs).map((name) => [name, []]))
  for (const [key, entry] of Object.entries(words)) {
    const [text] = entry.ex
    const slice = lines.clips[key]
    if (phrases.has(text)) assert.deepEqual(slice, phrases.get(text))
    else {
      phrases.set(text, slice)
      ranges.get(slice[2]).push(slice)
    }
  }
  for (const [name, slices] of ranges) verifyPack(name, lines.packs[name], slices)
  console.log(accent, phrases.size, 'unique sentences,', Object.keys(voice.clips).length, 'neural clips')
}
assert.deepEqual(voiceKeys.us, voiceKeys.gb, 'Natural voice coverage must match across both accents')
buildStartup(site, words, uk, Array.from(shell[1].matchAll(/'([^']+)'/g), match => match[1]))
for (const [, path] of shell[1].matchAll(/'([^']+)'/g)) {
  assert(statSync(join(site, path)).size > 0, path)
}
