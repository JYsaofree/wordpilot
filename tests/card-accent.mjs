// Run node --test tests/card-accent.mjs. Exercise real playback controls with
// a card and a modal. No browser, recorded audio or network required.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const app = await readFile(new URL('../app.js', import.meta.url), 'utf8')
const section = (left, right) => app.slice(app.indexOf(left), app.indexOf(right, app.indexOf(left)))
const noop = () => {}
function face(key, initial) {
  const row = { dataset: {}, querySelectorAll: () => buttons }
  const buttons = ['us','gb'].map(accent => ({
    dataset: { act: 'sound ' + accent + ' ' + key }, closest: () => row, preferred: accent === initial,
    classList: { toggle: (_, selected) => { buttons.find(b => b.dataset.act.startsWith('sound ' + accent)).preferred = selected } },
  }))
  const label = {}, status = {}, bar = { value: 0 }
  const ui = { '.listenLine': { dataset: { act: 'line ' + key } }, '.listenLine span': label, '.lineStatus': status, progress: bar }
  const example = { dataset: {}, querySelector: q => ui[q] }
  return {
    row, buttons, status, example,
    querySelector: q => q === '.pron' ? row : null,
    querySelectorAll: q => q === '.example' ? [example] : [],
  }
}

for (const [initial, chosen] of [['us','gb'],['gb','us']]) {
  test('A single-card ' + chosen + ' accent carries through replay and reveal', () => {
    const played = [], key = 'read'
    const main = face(key, initial), modal = face(key, initial)
    const item = { k: key, type: 'card' }
    const s = { accent: initial, session: { items:[item], index:0 }, voice:'offline' }
    const document = {
      body: { classList:{ toggle:noop } },
      createElement: () => ({ content:{querySelector: () => ({})} }),
      addEventListener: (event, fn) => { document[event] = fn },
    }
    const mock = { dataset:{}, replaceWith:noop, append:noop, remove:noop }
    const context = {
      main, modal, s, document, window:{}, starter:null, page:'study', historyIndex:null, answer:null,
      silence:noop, YajiBuddy:{voice:noop}, dict:{read:{}}, word: () => ({w:key,ex:['I read.']}),
      accents:{us:'美',gb:'英'}, speak: (_,text,{accent}) => played.push([text,accent]),
      $: q => q === '.wordFace .pron' ? main.row : mock,
      current: () => item, viewedItem: () => item, study: () => '',
      focusReadingStart:noop, tide:{turn:noop},
    }
    runInNewContext([
      section('let slowLine = false', 'let pointerReveal'),
      section('function refreshCard(', 'function advance('),
      section("document.addEventListener('keydown', (e) =>", 'function tick()'),
    ].join('\n'), context)
    const selected = main.buttons.find(b => b.dataset.act.startsWith('sound ' + chosen))
    context.act(selected.dataset.act, selected)
    assert.equal(selected.preferred, true)
    context.act('play')
    document.keydown({key:'p', target:{matches:() => false}})
    assert.deepEqual(played, Array(3).fill([key,chosen]))
    // The card retains its pronunciation row when reveal replaces the example.
    const front = main.querySelector
    main.querySelector = q => front(q) || mock
    main.example.dataset = {}
    main.status.textContent = ''
    mock.textContent = '已播完'
    main.row.dataset.playback = 'ended'
    context.refreshCard(true)
    assert.equal(mock.textContent, '')
    assert.equal(main.row.dataset.playback, 'idle')
    assert.ok(main.status.textContent.startsWith(context.accents[chosen] + '音'))
    context.act('line ' + key, {closest:() => main.example})
    assert.deepEqual(played.at(-1), ['I read.',chosen])
    modal.open = true
    context.act('play ' + key)
    assert.deepEqual(played.at(-1), [key,initial])
    modal.open = false
    Object.assign(main,face(key, initial))
    context.act('play')
    assert.deepEqual(played.at(-1), [key,initial])
    assert.equal(s.accent,initial)
    assert.deepEqual(item, {k:key,type:'card'})
  })
}
