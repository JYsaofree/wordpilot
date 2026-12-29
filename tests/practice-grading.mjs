// Offline grading regressions. Use real session item types and fixed local dates.
import assert from 'node:assert/strict'
import { day, dueList, initial, mastered, nextCard, record, schedule, validate } from '../engine.js'

const start = new Date(2028, 4, 8, 10).getTime()
const minute = 60000
const key = 'focus'
const dict = { focus: { ex: ['Focus on it.'] }, other: {} }
function answer(s, mode, type, grade, time, hint = false) {
  const item = { k: key, type }
  if (hint) item.hint = true
  if (['meaning','choose','listen'].includes(type)) item.choices = [key,'other']
  s.session = { mode, index: 0, results: [], items: [item] }
  record(s, key, grade, time)
  return item
}

// Correct extra practice contributes to answers, not to clearing a weak word.
for (const first of [0, 1]) {
  const s = initial()
  answer(s, 'learn', 'card', first, start)
  const prior = { ...s.cards.focus }
  for (const [mode, type, hint] of [
    ['retry', 'spell'], ['retry', 'blank', true], ['random', 'meaning'],
    ['stage', 'choose'], ['stars', 'card'], ['listen', 'listen'],
  ]) {
    answer(s, mode, type, 2, prior.due - 1, hint)
    assert.deepEqual(s.cards.focus, prior, mode + ' must retain pending weak-word evidence')
  }
  assert.deepEqual(s.days[day(0,start)], { new: 1, review: 0, answers: 7, correct: 6, seconds: 0 })
  assert.deepEqual(dueList(s, prior.due), [key])
  const item = answer(s, 'review', 'spell', 2, prior.due)
  assert.equal(item.dueTest, true)
  assert.equal(s.cards.focus.error, false)
  assert.equal(s.cards.focus.lastGrade, 2)
  assert.equal(s.days[day(0,start)].review, 1)
  assert.deepEqual(dueList(s, prior.due), [])
}

// An extra miss can bring review closer, never push a pending deadline later.
{
  const s = initial()
  answer(s, 'learn', 'card', 1, start)
  answer(s, 'spell', 'spell', 0, start + minute)
  const deadline = start + 11 * minute
  assert.equal(s.cards.focus.due, deadline)
  answer(s, 'retry', 'blank', 0, deadline - 1)
  assert.equal(s.cards.focus.due, deadline)
  assert.equal(s.cards.focus.misses, 2)
  answer(s, 'review', 'spell', 0, deadline)
  assert.equal(s.cards.focus.due, deadline + 10 * minute)
  assert.equal(s.days[day(0,start)].review, 1)
}

// The answer is correct, but a hint is partial recall for scheduling.
// The button preview and persisted deadline must agree.
for (const [mode, type] of [['learn','card'], ['spell','spell'], ['blank','blank']]) {
  const s = initial()
  const preview = nextCard(undefined, 2, start, { k:key, type, hint:true })
  answer(s, mode, type, 2, start, true)
  assert.equal(s.cards.focus.due, schedule(null, 1, start).due)
  assert.equal(s.cards.focus.due, preview.due)
  assert.equal(s.cards.focus.lastGrade, 1)
  assert.equal(s.cards.focus.error, false)
  assert.equal(s.days[day(0,start)].correct, 1)
}

// An assisted first review remains assisted after a later independent success.
for (const type of ['spell','blank']) {
  const s = initial()
  answer(s, 'learn', 'card', 0, start)
  const due = s.cards.focus.due
  answer(s, 'review', type, 2, due, true)
  const firstTest = { date: day(0,due), hint: true, correct: true }
  assert.deepEqual(s.cards.focus.dueTest, firstTest)
  assert.equal(s.cards.focus.error, true)
  assert.equal(s.cards.focus.lastGrade, 1)
  assert.equal(s.cards.focus.due, due + 30 * minute)
  const restored = validate(JSON.parse(JSON.stringify(s)), dict)
  assert.deepEqual(restored, s)
  answer(restored, 'review', type, 2, restored.cards.focus.due)
  assert.deepEqual(restored.cards.focus.dueTest, firstTest)
  assert.equal(restored.cards.focus.error, false)
  assert.equal(restored.cards.focus.lastGrade, 2)
  assert.deepEqual(restored.days[day(0,due)], { new:1, review:2, answers:3, correct:2, seconds:0 })
}

// A series of assisted passes alone cannot reach mastery.
{
  const s = initial()
  answer(s, 'learn', 'card', 2, start)
  for (let i = 0; i < 5; i++) {
    const old = s.cards.focus
    answer(s, 'review', 'spell', 2, old.due, true)
    assert.equal(s.cards.focus.interval, schedule(old, 1, old.due).interval)
    assert.equal(mastered(s.cards.focus), false)
  }
}

// Legacy cards have no timestamp or last grade. Keep them valid and honor skip.
{
  const s = initial()
  record(s,key,0,start)
  assert.equal(s.cards.focus.lastGrade, undefined)
  const legacy = { ...s.cards.focus }
  answer(s,'retry','spell',2,start + 1000)
  assert.deepEqual(s.cards.focus, legacy)
  answer(s,'errors','card','skip',start + 2000,true)
  const skipped = { ...s.cards.focus }
  assert.equal(skipped.skipped, true)
  assert.equal(skipped.error, false)
  answer(s,'stars','card',2,start + 3000,true)
  assert.deepEqual(s.cards.focus, skipped)
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s)), dict),s)
}

console.log('Early practice, pending deadlines, assisted recall, first review and legacy cards OK')
