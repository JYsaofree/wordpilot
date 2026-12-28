// Run with node tests/flow.mjs from a checkout. No live account or network.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createYajiAuth } from '../cloud/auth.mjs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'
import { speak, silence, clearReplay, setStarterClips } from '../sound.js'

const file = path => readFile(new URL('../' + path, import.meta.url))
const html = await file('index.html').then(b => b.toString())
const app = await file('app.js').then(b => b.toString())
const worker = await file('sw.js').then(b => b.toString())
const version = worker.match(/'app-v([\w-]+)'/)[1]
const startup = (await file('startup.js')).toString()
const ref = startup.match(/verifiedAsset\('([^']*starter.json[^']*)'/)[1]
assert.ok(html.includes('src="./appearance.js?v=' + version + '"'))
const appearance = (await file('appearance.js')).toString()
function preloads(controller) {
  const links = []
  runInNewContext(appearance, {
    location: { protocol: 'https:' },
    navigator: { serviceWorker: { controller } },
    matchMedia: () => ({ matches: false }),
    document: {
      createElement: () => ({}),
      head: { append: link => links.push(link) },
      documentElement: { dataset: {} },
      querySelector: () => ({}),
    },
  })
  return links.map(link => {
    assert.equal(link.rel, 'preload')
    assert.equal(link.as, 'fetch')
    assert.equal(link.crossOrigin, 'anonymous')
    return link.href
  })
}
assert.deepEqual(preloads(null), [ref])
assert.deepEqual(preloads({}), ['./data/words.json?v=34yaji1', './data/uk.tsv?v=34yaji1'])
assert.ok(!html.includes('data/starter.json'))
assert.ok(worker.includes("'data/starter.json'"))
for (const key of ['words.json', 'uk.tsv']) {
  assert.ok(!html.includes(key))
  assert.ok(startup.includes('./data/' + key + '?v=34yaji1'))
  assert.ok(worker.includes("'data/" + key + "'"))
}
assert.ok(!html.includes('.bin'))
for (const asset of ['app.js', 'style.css'])
  assert.ok(html.includes(asset+'?v='+version))
for (const asset of ['sound.js', 'tide.js', 'cloud/auth.mjs', 'cloud/panel.mjs', 'sw.js'])
  assert.ok(app.includes(asset+'?v='+version))
assert.ok(worker.includes("prefix + 'audio-v1'"))

const names = new Map([['yaji.name.reader-a','SS']])
globalThis.localStorage = { getItem: k => names.get(k), setItem: (k,v) => names.set(k,v) }
let session = { user: { id:'reader-a' } }, error, rpc = 0, reads = 0
const auth = await createYajiAuth(() => ({ auth: {
  async getSession() { reads++; return {data:{session},error} }
}}), async url => {
  rpc++
  assert.ok(url.endsWith('/rpc/yaji_my_name'))
  return {ok:true, json:async () => 'ss'}
})
const cached = {preferCachedName:true}
assert.deepEqual(await auth.identity(cached), {id:'reader-a', handle:'SS'})
assert.equal(reads,1)
assert.equal(rpc,0)
session = { user:{ id:'reader-b' } }
assert.deepEqual(await auth.identity(cached), {id:'reader-b', handle:'ss'})
assert.equal(rpc,1)
names.set('yaji.name.reader-b','invalid display handle')
await auth.identity(cached)
assert.equal(rpc,2)
await auth.identity()
assert.equal(rpc,3)
session = { user:{ id:'reader-a',is_anonymous:true } }
assert.equal(await auth.identity(cached),null)
session = null
assert.equal(await auth.identity(cached),null)
error = Error('session expired')
await assert.rejects(() => auth.identity(cached),/session expired/)
assert.equal(reads,7)
assert.equal(rpc,3)

let packs = 0, plays = 0
const starts = []
globalThis.window = {speechSynthesis:{getVoices:()=>[]}}
globalThis.fetch = async path => {
  assert.ok(path.startsWith('./data/'))
  if (path.endsWith('.bin')) packs++
  return new Response(await file(path))
}
globalThis.Audio = class {
  constructor() { this.paused=true; this.duration=2; this.currentTime=0 }
  async play() { plays++; this.paused=false; this.onplaying() }
  pause() { this.paused=true; this.onpause?.() }
}
const words = JSON.parse(await file('data/words.json'))
const play = (accent='us',phrase=true) => speak('achieve',phrase?words.achieve.ex[0]:'achieve',
  {accent,voice:'auto'},(state,source)=>{ if (state==='playing') starts.push(source) },{phrase})
for (const accent of ['us','gb']) {
  for (const phrase of [false,true]) {
    await play(accent,phrase)
    await play(accent,phrase)
  }
}
assert.deepEqual([plays,packs],[8,4])
silence()
clearReplay()
await play()
assert.equal(packs,5)
assert.deepEqual(starts,Array(9).fill('自然语音'))
silence()

const voice = JSON.parse(await file('data/voice-us.json'))
const studioClip = voice.studio.clips['w:achieve']
const [start, end] = studioClip || voice.clips['w:achieve']
const pack = studioClip ? studioClip[2] : voice.pack
const full = await file('data/' + pack)
const clip = full.subarray(start, end)
const hash = createHash('sha256').update(clip).digest('hex')
const range = 'bytes=' + start + '-' + (end - 1)
setStarterClips({ us: { 'w:achieve': [pack, start, end, full.length, hash] } })
for (const status of ['partial', 'unsupported', 'damaged']) {
  clearReplay()
  const requests = []
  const count = starts.length
  globalThis.fetch = async (path, options) => {
    assert.equal(path, './data/' + pack)
    requests.push(options.headers.Range)
    if (!options.headers.Range || status === 'unsupported') return new Response(full)
    return new Response(status === 'partial' ? clip : new Uint8Array(clip.length), { status: 206 })
  }
  await play('us', false)
  assert.equal(starts.length, count + 1)
  assert.equal(starts.at(-1), '自然语音')
  assert.deepEqual(requests, status === 'damaged' ? [range, undefined] : [range])
  silence()
}
const [from, to] = voice.clips['s:achieve']
assert.equal(voice.pack, pack)
const sentence = full.subarray(from, to)
const sentenceHash = createHash('sha256').update(sentence).digest('hex')
const sentenceRange = 'bytes=' + from + '-' + (to - 1)
setStarterClips({us: {
  'w:achieve': [pack, start, end, full.length, hash],
  's:achieve': [pack, from, to, full.length, sentenceHash],
}})
for (const scenario of ['success', 'ignored', 'broken', 'interrupted', 'saveData']) {
  clearReplay()
  Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: scenario === 'saveData' } })
  const calls = []
  let speculative
  globalThis.fetch = async (path, options) => {
    calls.push([options.headers.Range, options.priority])
    const data = options.headers.Range === range ? clip : sentence
    if (options.priority === 'low') {
      speculative = options.signal
      if (scenario === 'ignored') return new Response(full)
      if (scenario === 'interrupted')
        return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason)))
    }
    const corrupt = scenario === 'broken' && options.priority === 'low'
    return new Response(corrupt ? new Uint8Array(data.length) : data,
      { status: 206, headers: { 'Content-Length': String(data.length) } })
  }
  const count = plays
  await play('us', false)
  if (scenario === 'interrupted') silence()
  await new Promise(resolve => setTimeout(resolve, 50))
  const expected = [[range, 'high']]
  if (scenario !== 'saveData') expected.push([sentenceRange, 'low'])
  assert.deepEqual(calls, expected)
  if (scenario === 'interrupted' || scenario === 'ignored') assert.ok(speculative.aborted)
  assert.equal(plays, count + 1)
  await play('us', true)
  if (scenario !== 'success') expected.push([sentenceRange, 'high'])
  assert.deepEqual(calls, expected)
  assert.equal(plays, count + 2)
  silence()
}
console.log('Flow shell, identity, replay and sentence range checks passed')
