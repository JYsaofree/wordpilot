// Run with node --test tests/slow-sentence.mjs. The fake transport holds a
// real speak() download until the learner has finished using the controls.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import * as sound from '../sound.js'

const app = await readFile(new URL('../app.js', import.meta.url), 'utf8')
const controls = app.slice(app.indexOf('let slowLine = false'), app.indexOf('let pointerReveal'))
const noop = () => {}
globalThis.window = { speechSynthesis: { getVoices: () => [] } }
globalThis.requestAnimationFrame = () => 1
globalThis.cancelAnimationFrame = noop

for (const steps of [['line'], ['rate'], ['rate', 'line', 'rate', 'rate'], ['rate', 'stop']]) {
  test('Loading a sentence then tapping ' + steps.join(', '), async () => {
    sound.silence()
    sound.clearReplay()
    const key = 'read'
    const requests = [], players = [], tasks = []
    const gate = Promise.withResolvers(), requested = Promise.withResolvers()
    globalThis.fetch = async (path, { signal }) => {
      if (path.startsWith('./data/voice-us.json')) return Response.json({
        pack: 'test.bin', bytes: 3, clips: { 's:read': [0, 3, 'I read.'] },
      })
      assert.equal(path, './data/test.bin')
      requests.push(signal)
      requested.resolve()
      await gate.promise
      signal.throwIfAborted()
      return new Response('abc')
    }
    globalThis.Audio = class {
      async play() { this.paused = false; players.push(this); this.onplaying() }
      pause() { this.paused = true; this.onpause?.() }
    }
    const progress = { isConnected: true, value: 0, hasAttribute: () => true }
    const ui = { '.listenLine span': {}, '.lineStatus': {}, progress }
    const example = { dataset: {}, querySelector: selector => ui[selector] }
    const button = { closest: () => example }
    const rate = {}
    const context = {
      ...sound, speak: (...args) => tasks.push(sound.speak(...args)),
      s: { accent: 'us', voice: 'offline' }, accents: { us: '美' }, word: () => ({ ex: ['I read.'] }),
      dict: { read: {} }, starter: null, window, modal: {open:false}, main: {}, page:'study',
      historyIndex: null, answer: {}, YajiBuddy: {voice: noop},
      document: { body: {classList: {toggle: noop}}, querySelectorAll: () => [rate] },
    }
    runInNewContext(controls, context)
    const tap = action => context.act(action + ' ' + key, button)
    tap('line')
    await requested.promise
    assert.equal(example.dataset.playback, 'loading')
    for (const step of steps) tap(step)
    gate.resolve()
    await Promise.all(tasks)
    try {
      assert.equal(requests.length, 1, 'Second tap must not restart the transfer')
      assert.equal(requests[0].aborted, steps.includes('stop'))
      if (steps.includes('stop')) {
        assert.equal(players.length, 0)
        assert.equal(example.dataset.playback, 'idle')
      } else {
        assert.equal(players.length, 1)
        assert.equal(players[0].playbackRate, steps.includes('rate') ? 0.8 : 1)
        assert.equal(example.dataset.playback, 'playing')
        tap('line')
        assert.equal(example.dataset.playback, 'paused')
        tap('rate')
        assert.equal(example.dataset.playback, 'paused')
        assert.equal(players[0].playbackRate, steps.includes('rate') ? 1 : 0.8)
        tap('line')
        assert.equal(example.dataset.playback, 'playing')
        assert.equal(requests.length, 1)
      }
    } finally {
      sound.silence()
    }
  })
}
