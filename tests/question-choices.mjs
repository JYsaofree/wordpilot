// Offline. Run with node tests/question-choices.mjs from a checkout.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { initial, listeningDistractor } from '../engine.js'

const dict = JSON.parse(readFileSync('data/words.json'))
const uk = Object.fromEntries(readFileSync('data/uk.tsv', 'utf8').trim().split('\n').map(row => row.split('\t')))
const headwords = Object.keys(dict)
const app = readFileSync('app.js', 'utf8')
const block = (start, end) => app.slice(app.indexOf(start), app.indexOf(end, app.indexOf(start)))
const s = initial()
const word = k => dict[k] || s.custom[k]
const short = k => word(k).zh.split('\n')[0].slice(0, 48)
const context = {
  dict, uk, s, listeningDistractor, word, short,
  // Present the hard cases first and take the whole dictionary as fallback.
  shuffle: list => list, keys: () => headwords, page: 'home', go: () => {}, persist: () => {},
}
const { canDistract, answerChoices, needsNewChoices, needsDictionary, start, resume } = runInNewContext([
  block('function senses(', 'function retrieval('),
  block('function start(mode', 'function begin('),
  block('function resume()', 'function current()'),
  block('function needsDictionary(', 'let actionId ='),
  '({ canDistract, answerChoices, needsNewChoices, needsDictionary, start, resume })',
].join('\n'), context)

const byDefinition = new Map(), byMeaning = new Map()
function add(map, sense, key) {
  if (!map.has(sense)) map.set(sense, [])
  map.get(sense).push(key)
}
let checked = 0
for (const k of headwords) {
  const { en, zh } = dict[k]
  if (en) add(byDefinition, en.join('\n'), k)
  const line = zh.split('\n')[0]
  if (line.length <= 48 && !/[()（）]/.test(line)) {
    for (const t of line.replace(/^[a-z]+\.\s*/i, '').split(/[,，、；;]/))
      if (/^[\u4e00-\u9fff]+$/.test(t)) add(byMeaning, t, k)
  }
  for (const type of ['choose', 'meaning', 'listen', ...(en ? ['definition'] : [])]) {
    const choices = answerChoices(k, type, headwords)
    assert.equal(choices.length, 4, k)
    assert.ok(choices.includes(k))
    assert.equal(new Set(choices.map(short)).size, 4, k)
    assert.equal(needsNewChoices({ k, type, choices }), false)
    checked++
  }
}
// Before this change, the two translation modes required distinct short
// labels and no explicit synonym link, but allowed these shared senses.
function audit(map) {
  const pairs = new Set()
  for (const keys of map.values()) {
    for (let i = 1; i < keys.length; i++) {
      const k = keys[i]
      for (const other of keys.slice(0, i)) {
        if (short(k) === short(other) || dict[k].syn?.includes(other) || dict[other].syn?.includes(k)) continue
        for (const type of ['choose', 'meaning']) {
          assert.equal(canDistract(k, other, type), false, [k,other,type].join('/'))
          assert.equal(canDistract(other, k, type), false, [other,k,type].join('/'))
        }
        pairs.add(k + '/' + other)
      }
    }
  }
  return pairs.size
}
const identical = audit(byDefinition), shared = audit(byMeaning)
assert.ok(identical > 0 && shared > 0)
for (const [k, other] of [['theme', 'topic'], ['smart', 'clever'], ['world', 'cosmos']]) {
  for (const type of ['choose', 'meaning', 'definition']) {
    assert.ok(!answerChoices(k, type, [k, other]).includes(other))
  }
}
for (const [a,b] of [['here','hear'], ['knight','night'], ['flour','flower'], ['draw','drawer']]) {
  assert.ok(!answerChoices(a, 'listen', [a,b]).includes(b))
}
assert.ok(answerChoices('theme','listen',['theme','topic']).includes('topic'))
assert.ok(canDistract('apple', 'teacher', 'meaning'))
s.custom = {
  firstword: { w: 'firstword', zh: '车' },
  nextword: { w: 'nextword', zh: '火车' },
  lastword: { w: 'lastword', zh: 'n. 车（名词）；交通工具' },
}
assert.equal(canDistract('firstword','nextword','meaning'), true)
assert.equal(canDistract('firstword','lastword','meaning'), false)
assert.equal(answerChoices('firstword', 'meaning', Object.keys(s.custom)).length, 4)

// An unfinished backup must wait for the full dictionary only if a
// replacement is needed. Completed and already revealed choices stay put.
const stale = () => ({ k: 'theme', type: 'meaning', choices: ['topic', 'theme', 'apple', 'teacher'] })
const session = s.session = { items: [stale(), stale(), stale()], index: 1, feedback: { grade: 2 } }
assert.equal(needsDictionary('resume'), true)
resume()
assert.deepEqual(session.items[0], stale())
assert.deepEqual(session.items[1], stale())
assert.ok(!session.items[2].choices.includes('topic'))
assert.equal(session.items[2].choices.length, 4)
assert.equal(needsDictionary('daily'), false)
const previous = JSON.stringify(session.items)
resume()
assert.equal(JSON.stringify(session.items), previous)
console.log('PASS', checked, 'choice sets,', identical, 'identical English definitions and', shared, 'shared Chinese sense pairs excluded')

// The second word of this small custom book would also be picked immediately
// by the full-dictionary fallback, so both sources must respect the exclusion.
s.session = null
s.book = 'custom'
const pair = ['achieve', 'improve']
s.cards = { achieve: { skipped: false }, improve: { skipped: false } }
context.keys = context.studied = () => pair
context.begin = (mode, items) => { s.session = { mode, items, index: 0, results: [] } }
start('stage')
const [choice, spelling] = s.session.items
assert.equal(choice.type, 'choose')
assert.equal(spelling.type, 'spell')
assert.equal(spelling.k, 'improve')
assert.ok(choice.choices.includes('achieve'))
assert.equal(new Set(choice.choices).size, 4)
assert.ok(!choice.choices.includes(spelling.k))
assert.equal(needsDictionary('resume'), false)

// Only repair unanswered choices. The starter must fetch the dictionary
// before replacing a stale distractor, once, without disturbing feedback.
const exposed = () => ({ k: 'achieve', type: 'choose', choices: ['achieve', 'improve', 'focus', 'explore'] })
assert.equal(needsNewChoices(exposed()), false)
s.session = { mode: 'stage', items: [exposed(), exposed(), exposed(), spelling],
  results: [2], index: 1, feedback: { grade: 2 } }
assert.equal(needsDictionary('daily'), true)
assert.equal(needsDictionary('resume'), true)
resume()
const repaired = s.session.items
assert.deepEqual(repaired[0], exposed())
assert.deepEqual(repaired[1], exposed())
assert.equal(new Set(repaired[2].choices).size, 4)
assert.ok(!repaired[2].choices.includes(spelling.k))
assert.equal(needsDictionary('resume'), false)
const snapshot = JSON.stringify(s.session)
resume()
assert.equal(JSON.stringify(s.session), snapshot)
console.log('PASS stage tests withhold spelling answers in the book, fallback pool and resumed choices')

// A choice such as "achievement" still spells the whole answer "achieve".
// Challenge both fresh draws and restored options with this ordering.
s.session = null
const trio = ['improve', 'achieve', 'achievement']
s.cards.achievement = { skipped: false }
context.studied = context.keys = () => trio
start('stage')
const first = s.session.items[0]
assert.equal(first.k, 'improve')
assert.equal(s.session.items[1].k, 'achieve')
assert.equal(new Set(first.choices).size, 4)
assert.ok(!first.choices.some(k => k.includes('achieve')), 'visible derivative leak')
first.choices = ['improve','achievement','focus','explore']
assert.equal(needsDictionary('resume'), true)
resume()
assert.ok(!first.choices.some(k => k.includes('achieve')))
assert.equal(needsDictionary('resume'), false)
assert.ok(!s.session.items[1].assisted)
console.log('PASS derived distractor excluded from fresh and restored questions')
