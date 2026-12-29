import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import * as engine from '../engine.js'

const source = readFileSync('app.js', 'utf8')
const part = (a, b) => source.slice(source.indexOf(a), source.indexOf(b, source.indexOf(a)))
const now = new Date(2028, 4, 8, 10).getTime()
const dict = {
  focus: { w: 'focus', ex: ['I can focus.'] },
  aim: { w: 'aim', ex: ['We aim high.'] },
  test: { w: 'test' },
}
function flow() {
  const s = engine.initial()
  const noop = () => ''
  const ui = {
    ...engine, s, word: k => dict[k], short: noop, esc: String, day: () => engine.day(0, now),
    shuffle: items => items.slice().reverse(), countDue: () => engine.dueList(s, now).length,
    plan: () => 1, fresh: () => ['new'], allowFirstEdit: () => true, persist: noop, resume: noop,
    replacingBackup: false, modal: { open: false }, starter: null, YajiBuddy: { draw: noop },
    icon: noop, upcoming: noop, bar: noop,
  }
  runInNewContext([
    part('const btn =', 'const ib ='), part('function sentence(', 'function exampleText('),
    part('function clozeLeak(', 'function learningBatch('), part('function begin(', 'function resume('),
    part('function nextStep(', 'let monthOffset'), part('let actionId =', 'let pointerReveal'),
  ].join('\n'), ui)
  ui.complete = (...results) => {
    const a = s.session
    assert.equal(a.items.length, results.length)
    for (const result of results) {
      engine.record(s, a.items[a.index].k, result, now)
      a.results.push(result)
      a.index++
    }
    ui.report = a
    s.session = null
    const before = structuredClone(s)
    const html = ui.finish()
    assert.deepEqual(s, before)
    return html
  }
  return ui
}

test('a single repeated miss leaves another try optional, even without a safe cloze', () => {
  const ui = flow(), { s } = ui
  ui.begin('learn', [{ k: 'test', type: 'card' }])
  assert.match(ui.complete(0), /class="primary" data-act="retry"/)
  const due = s.cards.test.due
  for (let i = 0; i < 2; i++) {
    ui.act('retry')
    assert.equal(s.session.items[0].type, 'spell')
    const html = ui.complete(0)
    assert.match(html, /class="primary" data-act="start learn"/)
    assert.match(html, /class="link" data-act="retry"/)
    assert.match(html, /data-act="go home"/)
  }
  ui.plan = () => 0
  assert.match(ui.finish(), /class="primary" data-act="go stats"/)
  ui.countDue = () => 1
  assert.match(ui.finish(), /class="primary" data-act="start review"/)
  ui.act('retry')
  assert.doesNotMatch(ui.complete(2), /data-act="retry"/)
  assert.equal(s.cards.test.due, due)
  assert.equal(s.cards.test.error, true)
  assert.deepEqual(s.days[ui.day()], { new: 1, answers: 4, correct: 1, review: 0, seconds: 0 })
})

test('start on a different word when possible and alternate usable prompts', () => {
  const ui = flow(), { s } = ui
  ui.begin('stage', [{ k: 'focus', type: 'spell' }, { k: 'test', type: 'spell' }, { k: 'aim', type: 'blank' }])
  ui.complete(1, 2, 0)
  ui.act('retry')
  const prompts = () => Array.from(s.session.items, item => item.k + '/' + item.type)
  assert.deepEqual(prompts(), ['focus/blank', 'aim/spell'])
  const html = ui.complete(0, 0)
  assert.match(html, /class="primary" data-act="start learn"/)
  assert.match(html, /class="link" data-act="retry"/)
  ui.act('retry')
  assert.deepEqual(prompts(), ['focus/spell', 'aim/blank'])
  ui.complete(2, 0)
  ui.act('retry')
  assert.deepEqual(prompts(), ['aim/spell'])
})
