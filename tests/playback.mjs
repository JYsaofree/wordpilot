// Exercise the actual recording route with controllable browser play promises.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { changeSpeechRate, speak, togglePause } from '../sound.js'

const frames = new Map()
let frameId = 0
globalThis.requestAnimationFrame = callback => {
  frames.set(++frameId, callback)
  return frameId
}
globalThis.cancelAnimationFrame = id => frames.delete(id)
globalThis.fetch = async path => {
  assert.ok(path.startsWith('./data/'))
  return new Response(await readFile(new URL('../' + path, import.meta.url)))
}
globalThis.window = { speechSynthesis: { getVoices: () => [] } }

let player
globalThis.Audio = class {
  constructor() {
    player = this
    this.duration = 2.184
    this.currentTime = 0
    this.paused = true
  }

  async play() {
    this.paused = false
    if (this.stalled) {
      this.onwaiting()
      return new Promise((resolve, reject) => { this.rejectPlay = reject })
    }
    this.onplaying()
  }

  pause() {
    this.paused = true
    queueMicrotask(() => this.onpause?.())
  }
}

const words = JSON.parse(await readFile(new URL('../data/words.json', import.meta.url)))
const states = []
const play = key => speak(key, words[key].ex[0], { accent: 'us', voice: 'auto' },
  (state, source, position) => states.push([state, position]), { phrase: true, progress() {} })

await play('decrease')
const first = player
first.currentTime = 0.91
const position = first.currentTime / first.duration
first.onwaiting()
assert.deepEqual(states.at(-1), ['buffering', position])
assert.ok(changeSpeechRate('decrease', 0.8))
await togglePause()
first.stalled = true
const interrupted = togglePause()
await togglePause()
first.rejectPlay(new DOMException('Paused during resume', 'AbortError'))
await interrupted
assert.deepEqual(states.at(-1), ['paused', position])
assert.equal(frames.size, 0)

// The rejection can also arrive after a subsequent successful resume.
const delayed = togglePause()
await togglePause()
first.stalled = false
await togglePause()
first.rejectPlay(new DOMException('Late rejection', 'AbortError'))
await delayed
assert.deepEqual(states.at(-1), ['playing', position])
assert.equal(player, first)
assert.equal(player.playbackRate, 0.8)
assert.equal(frames.size, 1)

await togglePause()
first.stalled = true
const previous = togglePause()
await play('improve')
assert.notEqual(first, player)
assert.ok(first.paused)
first.rejectPlay(new Error('Previous card'))
await previous
assert.deepEqual(states.at(-1), ['playing', 0])
assert.equal(frames.size, 1)

await togglePause()
player.stalled = true
const failed = togglePause()
player.rejectPlay(new DOMException('Decode failed', 'NotSupportedError'))
await failed
assert.deepEqual(states.at(-1), ['error', 0])
assert.equal(frames.size, 0)
await play('improve')
assert.deepEqual(states.at(-1), ['playing', 0])
console.log('Interrupted resumes, cross-card rejection, current failure and retry OK')
