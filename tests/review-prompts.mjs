import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { dueList, exampleMatch, initial, record, validate } from '../engine.js'

const ui = readFileSync('app.js', 'utf8')
const dict = JSON.parse(readFileSync('data/words.json'))
const s = initial()
let now = new Date(2027, 2, 12, 15).getTime()
let selection
const start = runInNewContext([
  ui.slice(ui.indexOf('function sentence('), ui.indexOf('function exampleText(')),
  ui.slice(ui.indexOf('function clozeLeak('), ui.indexOf('function begin(')), 'start',
].join('\n'), {
  dict, s, exampleMatch, word: k => dict[k], keys: () => ['achieve'],
  shuffle: a => a, weakWords: () => ['achieve'], dueList: () => dueList(s, now),
  begin: (mode, items) => { selection = JSON.parse(JSON.stringify(items)) },
})
record(s, 'achieve', 2, now)
for (const type of ['blank', 'spell', 'blank', 'spell', 'blank']) {
  now = s.cards.achieve.due
  start('spell')
  assert.equal(selection[0].type, 'spell')
  start('blank')
  assert.equal(selection[0].type, 'blank')
  start('retry')
  assert.equal(selection[0].type, 'blank')
  start('review')
  assert.deepEqual(selection, [{ k: 'achieve', type }])
  s.session = { mode: 'review', items: selection, index: 0, results: [] }
  record(s, 'achieve', 2, now)
  assert.equal(selection[0].dueTest, true)
  s.session = null
  assert.deepEqual(validate(structuredClone(s), dict), s)
}
record(s, 'atom', 2, now)
record(s, 'improve', 0, now)
record(s, 'test', 'skip', now)
now = s.cards.achieve.due
start('review')
assert.deepEqual(selection.map(item => item.k), dueList(s, now))
assert.equal(selection.find(item => item.k === 'atom').type, 'spell')
assert.equal(selection.find(item => item.k === 'achieve').type, 'spell')
assert.ok(!selection.some(item => item.k === 'test'))
console.log('PASS five spaced reviews, mixed queue order, explicit drills and skipped cards')
