// Exercise the actual recording route with controllable browser play promises.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { changeSpeechRate, speak, speechTime, speechEnding, togglePause } from '../sound.js'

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
assert.equal(speechTime(),0)
first.currentTime = 0.91
assert.equal(speechTime(),first.currentTime)
first.readyState=4
assert.equal(speechEnding(),false)
first.currentTime=first.duration-.011
assert.equal(speechEnding(),true)
first.seeking=true
assert.equal(speechEnding(),false)
first.seeking=false
first.currentTime=.91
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
assert.equal(speechTime(),0)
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
assert.equal(speechTime(),undefined)
assert.equal(speechEnding(),false)
assert.equal(frames.size, 0)
await play('improve')
assert.deepEqual(states.at(-1), ['playing', 0])
console.log('Interrupted resumes, cross-card rejection, current failure and retry OK')

// Model an in-progress local media load with a late decoder notification.
// Only the isolated player uses a virtual clock.
const source=await readFile(new URL('../sound.js', import.meta.url),'utf8')
const piece=source.slice(source.indexOf('async function playClip('),source.indexOf('export function changeSpeechRate'))
assert.ok(piece.startsWith('async function playClip('))
for(const [wait, outcome] of [[true,'start'],[true,'timeout'],[false,'timeout'],[true,'denied']]){
  let resolve,reject
  const media={paused:false,play(){
    if(wait)this.onwaiting()
    return new Promise((r,j)=>{resolve=r;reject=j})
  }}
  const slot={id:1,progress() {}},timers=new Map()
  const values={
    soundId:1,activeSound:slot,localReplay:null,Audio:class {constructor(){return media}},
    setMediaSpeed(){},speechLifecycle(){},mediaFraction(){return 0},
    URL:{createObjectURL(){return 'blob:test'}},
    setTimeout(fn,ms){timers.set(fn,ms);return fn},
    clearTimeout(fn){timers.delete(fn)}
  }
  const invoke=Function(...Object.keys(values),piece+';return playClip')(...Object.values(values))
  const promise=invoke(slot, new Uint8Array(1),'test',1)
  function fire(ms){
    assert.equal(timers.size,1)
    const [[cb,duration]]=[...timers]
    assert.equal(duration,ms)
    timers.delete(cb)
    cb()
  }
  if(outcome==='denied'){
    reject(new DOMException('blocked','NotAllowedError'))
    await assert.rejects(promise,{name:'NotAllowedError'})
  }else{
    fire(3200)
    if(wait)media.onwaiting()
    if(outcome==='start'){
      assert.equal([...timers.values()][0],1600)
      resolve()
      await promise
    }else{
      if(wait)fire(1600)
      await assert.rejects(promise,/start timed out/)
    }
  }
  assert.equal(timers.size,0)
}
console.log('One waiting allowance, prompt gesture refusal and cleanup OK')
