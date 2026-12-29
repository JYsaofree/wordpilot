// From the checkout root, run node tests/starter-replay.mjs. All fetches are local fixtures.
import assert from 'node:assert/strict'
import { resolveObjectURL } from 'node:buffer'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { clearReplay, setStarterClips, silence, speak } from '../sound.js'

const read = name => readFile(new URL('../data/' + name, import.meta.url))
const voice = JSON.parse(await read('voice-us.json'))
const pack = await read(voice.pack)
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const keys = Object.keys(voice.clips).filter(id => id.startsWith('w:') && voice.clips['s:' + id.slice(2)])
  .slice(0, 24).map(id => id.slice(2))
assert.equal(keys.length, 24)
const [a, b] = keys
const clips = {}
for (const key of keys) {
  for (const id of ['w:' + key, 's:' + key]) {
    const [start, end] = voice.clips[id]
    assert.ok(end - start <= 32768)
    clips[id] = [voice.pack, start, end, pack.length, sha(pack.subarray(start, end))]
  }
}
setStarterClips({us: clips})

const requests = []
let disconnected = false, hold = false, pending, played
const connection = {saveData: false}
Object.defineProperty(navigator, 'connection', {configurable: true, value: connection})
globalThis.window = {speechSynthesis: {getVoices: () => []}}
globalThis.Audio = class {
  constructor(url) { this.blob = resolveObjectURL(url) }
  async play() {
    played = sha(new Uint8Array(await this.blob.arrayBuffer()))
    this.onplaying()
  }
  pause() {}
}
globalThis.fetch = async (path, {headers, priority, signal}) => {
  requests.push(priority)
  if (disconnected) throw Error('Offline')
  assert.equal(path, './data/' + voice.pack)
  const [, start, end] = /^bytes=(\d+)-(\d+)$/.exec(headers.Range)
  if (hold && priority === 'low') {
    pending = signal
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), {once: true}))
  }
  const data = pack.subarray(+start, +end + 1)
  return new Response(data, {status: 206, headers: {'Content-Length': String(data.length)}})
}
async function hear(key, phrase = false) {
  const id = (phrase ? 's:' : 'w:') + key
  played = undefined
  await speak(key, voice.clips[id][2], {accent: 'us', voice: 'offline'}, () => {}, {phrase})
  assert.equal(played, clips[id][4], 'Could not replay ' + id)
  if (!phrase && !hold && !connection.saveData) await wait(50)
}
function reset() {
  silence()
  clearReplay()
  requests.length = 0
  disconnected = connection.saveData = hold = false
}

// Complete every speculative request. Unplayed sentences should consume no replay slots.
for (const key of keys) await hear(key)
assert.deepEqual(requests, keys.flatMap(() => ['high', 'low']))
disconnected = connection.saveData = true
requests.length = 0
for (const key of keys) await hear(key)
assert.deepEqual(requests, [])

// Revealing the same card stops playback. Its sentence can still be played and promoted.
reset()
await hear(a)
silence()
await hear(a)
await hear(a, true)
await hear(b)
await hear(a, true)
assert.deepEqual(requests, ['high', 'low', 'high', 'low'])

// Switching cards discards an unused sentence. A deliberate tap fetches it at high priority.
reset()
await hear(a)
await hear(b)
await hear(a, true)
assert.deepEqual(requests, ['high', 'low', 'high', 'low', 'high'])
reset()
await hear(a)
clearReplay()
await hear(a, true)
assert.deepEqual(requests, ['high', 'low', 'high'])

// The next card cancels an in-flight prefetch. Save-Data prevents a replacement.
reset()
hold = true
await hear(a)
assert.equal(pending.aborted, false)
connection.saveData = true
await hear(b)
assert.equal(pending.aborted, true)
await hear(b, true)
assert.deepEqual(requests, ['high', 'low', 'high', 'high'])
reset()
console.log('PASS 24 offline replays, sentence promotion, invalidation, abort and Save-Data')
