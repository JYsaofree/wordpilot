// Run with Node's ES module default enabled. These dates are local on purpose.
import assert from 'node:assert/strict'
import {
  day,
  initial,
  record,
  addStudyTime,
  schedule,
  dueList,
  newWords,
  adjustBatch,
  spellingDiff,
  validate,
  streak,
  exampleMatch,
} from '../engine.js'

assert.equal(exampleMatch('The museum closes at 5 P.M. on Sundays.', 'p.m.')[0], 'P.M.')
assert.equal(exampleMatch('We need a quiet room, i.e. one away from traffic.', 'i.e.')[0], 'i.e.')
assert.equal(exampleMatch('The pyramid was built around 2500 B.C.', 'b.c.')[0], 'B.C.')
assert.equal(exampleMatch('The poem was read aloud.', 'read').index, 13)
assert.equal(exampleMatch('Open the compressed file first.', 'press'), null)
assert.equal(exampleMatch('The puma lives here.', 'p.m.'), null)
assert.equal(exampleMatch('中read “read”', 'read').index, 7)
assert.equal(exampleMatch('Read this.', 'read').index, 0)
const time = new Date(2026, 1, 28, 23, 59, 59).getTime()
const tomorrow = time + 1000
const timer = initial()
assert.equal(addStudyTime(timer, time - 3200, tomorrow + 4100), tomorrow + 3800)
assert.equal(timer.days['2026-02-28'].seconds, 5)
assert.equal(timer.days['2026-03-01'].seconds, 3)
const state = initial()
record(state, 'focus', 2, time)
assert.equal(state.cards.focus.due, tomorrow)
record(state, 'focus', 2, tomorrow)
assert.equal(state.cards.focus.interval, 6)
const due = state.cards.focus.due
record(state, 'focus', 2, tomorrow + 1234)
assert.equal(state.cards.focus.due, due)
assert.equal(state.days['2026-03-01'].review, 1)
record(state, 'focus', 0, due)
assert.equal(state.cards.focus.due, due + 600000)
assert.equal(state.cards.focus.misses, 1)
record(state, 'focus', 1, due + 1)
assert.equal(state.cards.focus.due, due + 600000)
assert.equal(state.cards.focus.error, true)
record(state, 'focus', 2, due + 600000)
assert.equal(state.cards.focus.interval, 1)
assert.equal(state.cards.focus.error, false)
record(state, 'improve', 1, time)
assert.equal(state.cards.improve.due, time + 1800000)
record(state, 'known', 'skip', time)
assert.equal(state.cards.known.skipped, true)
assert.equal(state.days['2026-02-28'].new, 2)
assert.equal(state.days['2026-02-28'].skips, 1)
assert.deepEqual(dueList(state, new Date(2027, 0, 1).getTime()), ['improve', 'focus'])
assert.deepEqual(newWords(state, ['known', 'focus', 'achieve'], {}), ['achieve'])
state.order = 'exam'
state.book = 'cet6'
const sample = {
  test: { b: ['cet6', 'core', 'cet4'] },
  ability: { b: ['cet6', 'cet4'] },
  elastic: { b: ['cet6'] },
  comply: { b: ['cet6'], ex: [], en: [] },
}
assert.deepEqual(newWords(state, Object.keys(sample), sample), [
  'comply',
  'elastic',
  'ability',
  'test',
])
state.order = 'example'
assert.deepEqual(newWords(state, ['a', 'b', 'c'], { b: { ex: [] } }), ['b', 'a', 'c'])
state.session = {
  mode: 'learn',
  items: [{ k: 'a' }, { k: 'b' }, { k: 'c' }],
  index: 1,
  results: [2],
}
state.goal = 3
adjustBatch(state, time)
assert.equal(state.session.items.length, 2)
state.goal = 1
adjustBatch(state, time)
assert.equal(state.session, null)
const days = {
  [day(-1)]: { new: 0, answers: 1, review: 1 },
  [day(-2)]: { new: 1, answers: 1, review: 0 },
}
assert.equal(streak(days), 2)
days[day()] = { new: 0, answers: 0, review: 0, skips: 2 }
assert.equal(streak(days), 2)
days[day()].answers = 1
assert.equal(streak(days), 3)
let card
for (let i = 0; i < 18; i++) {
  card = schedule(card, 2, card?.due ?? time)
  assert.ok(card.interval <= 365)
}
assert.equal(card.interval, 365)
const uncertain = schedule(card, 1, card.due)
assert.equal(uncertain.interval, 7)
assert.ok(schedule(uncertain, 2, uncertain.due).interval > uncertain.interval)
const spring = new Date(2026, 2, 8, 0, 0).getTime()
assert.equal(day(0, schedule(null, 2, spring).due), '2026-03-09')
const autumn = new Date(2026, 10, 1, 0, 0).getTime()
assert.equal(day(0, schedule(null, 2, autumn).due), '2026-11-02')
for (const [given, target] of [
  ['sucess', 'success'],
  ['achive', 'achieve'],
  ['teh', 'the'],
  ['cars', 'car'],
  ['', 'over'],
  ['nAme', 'name'],
]) {
  const diff = spellingDiff(given, target)
  assert.equal(diff.map((p) => p[0]).join(''), given.toLowerCase())
  assert.equal(diff.map((p) => p[1]).join(''), target)
}
const legacy = initial()
delete legacy.notes
delete legacy.order
delete legacy.autoplay
record(legacy, 'reservior', 0, time)
record(legacy, 'reservoir', 2, time)
legacy.stars = ['reservior', 'reservoir']
legacy.session = {
  mode: 'blank',
  index: 0,
  items: [{ k: 'reservior', type: 'blank' }],
  results: [],
  draft: 'res',
}
const migrated = validate(legacy, { reservoir: {} })
assert.deepEqual(migrated.session.items, [{ k: 'reservoir', type: 'spell' }])
assert.equal(migrated.session.draft, 'res')
assert.deepEqual(migrated.stars, ['reservoir'])
assert.equal(migrated.cards.reservoir.misses, 1)
assert.equal(migrated.cards.reservoir.due, tomorrow)
assert.equal(migrated.order, 'book')
assert.deepEqual(migrated.notes, {})
for (const notes of [{ missing: 'note' }, { reservoir: 'x'.repeat(401) }, { reservoir: 1 }]) {
  assert.throws(() => validate({ ...migrated, notes }, { reservoir: {} }))
}

console.log(
  'Calendar, learning steps, long absence, skip, target, spelling and migration OK',
  process.env.TZ,
)

// A correction is extra practice. Only the first due attempt counts per day.
const study = initial()
const trial = (mode, grade, at, hint = false) => {
  const item = { k: 'focus', type: 'spell', hint }
  study.session = { mode, items: [item], results: [], index: 0 }
  record(study, item.k, grade, at)
  return item
}
trial('learn', 0, time)
trial('retry', 2, time + 30000)
assert.equal(study.cards.focus.due, time + 600000)
assert.equal(study.cards.focus.dueTest, undefined)
trial('review', 0, time + 600000, true)
trial('review', 2, time + 1200000)
assert.deepEqual(study.cards.focus.dueTest, { date: '2026-03-01', correct: false, hint: true })
// Advance local calendar days. A fixed number of hours can cross midnight after DST starts.
const laterReview = new Date(time)
laterReview.setDate(laterReview.getDate() + 400)
trial('review', 2, laterReview.getTime())
assert.deepEqual(study.cards.focus.dueTest, {
  date: day(400, time), correct: true, hint: false,
})
