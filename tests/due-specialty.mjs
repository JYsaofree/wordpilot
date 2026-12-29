// A typed answer to an already-due word should register its first test even
// when the learner opened a specific spelling, cloze or stage exercise.
import assert from 'node:assert/strict'
import { initial, record, day, dueList, validate } from '../engine.js'

const start = new Date(2028, 4, 8, 10).getTime()
const dict = { focus:{ ex:['Focus on it.'] }, other:{} }
function present(s, mode, type, grade, time, hint = false) {
  const item = { k:'focus', type, hint }
  if (type === 'choose') item.choices = ['focus','other']
  s.session = { mode, items:[item], index:0, results:[] }
  record(s,'focus',grade,time)
  return item
}
for (const [mode,type] of [['spell','spell'],['blank','blank'],['stage','spell']]) {
  for (const [grade,hint] of [[0,false],[2,false],[2,true]]) {
    const s = initial()
    present(s,'learn','card',2,start)
    const due = s.cards.focus.due
    assert.equal(present(s,mode,type,2,due - 1).dueTest,undefined)
    assert.equal(s.cards.focus.dueTest,undefined)
    assert.equal(present(s,mode,type,grade,due,hint).dueTest,true)
    const first = { date:day(0,due), correct:grade===2, hint }
    assert.deepEqual(s.cards.focus.dueTest,first)
    assert.deepEqual(dueList(s,due),[])
    assert.equal(s.days[first.date].review,1)
    if (grade===0) {
      present(s,'review','blank',2,s.cards.focus.due)
      assert.deepEqual(s.cards.focus.dueTest,first)
    }
    assert.deepEqual(validate(JSON.parse(JSON.stringify(s)),dict),s)
  }
}
for (const [mode,type] of [['errors','card'],['stage','choose'],['retry','spell']]) {
  const s = initial()
  present(s,'learn','card',0,start)
  assert.equal(present(s,mode,type,2,s.cards.focus.due).dueTest,undefined)
  assert.equal(s.cards.focus.dueTest,undefined)
}
console.log('Scheduled retrieval in spelling, cloze and stage drills keeps the actual first answer')

// A retry may be left open for ten minutes. Crossing a deadline must not
// turn this or a recognition-only drill into an independent answer.
for (const first of [0, 1]) {
  for (const [mode, type] of [['retry','blank'], ['retry','spell'], ['errors','card'],
    ['stage','choose'], ['listen','listen'], ['reverse','back']]) {
    const s = initial()
    present(s,'learn','card',first,start)
    const prior = structuredClone(s.cards.focus)
    const due = prior.due
    const date = day(0, due)
    present(s,mode,type,2,due+1)
    assert.deepEqual(s.cards.focus, prior, mode)
    assert.equal(s.days[date].correct, 1)
    assert.equal(s.days[date].review, 0)
    assert.deepEqual(dueList(s,due+1), ['focus'])
    present(s,'review','spell',2,due+2)
    assert.equal(s.cards.focus.error, false)
    assert.equal(s.cards.focus.lastGrade, 2)
    assert.deepEqual(s.cards.focus.dueTest, { date, correct:true, hint:false })
    assert.equal(s.days[date].review, 1)
    assert.equal(s.days[date].correct, 2)
  }
}
console.log('PASS delayed retry and recognition drills preserve the due test')
