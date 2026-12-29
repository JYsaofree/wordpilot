// Local calendar and persisted session regression for Recall-Sync.
import assert from 'node:assert/strict'
import { initial, record, day, addStudyTime, validate } from '../engine.js'

const dict = { apple: {}, pear: {} }
for (const zone of ['Asia/Shanghai', 'America/New_York', 'Europe/Paris']) {
  process.env.TZ = zone
  for (const date of ['2026-03-08', '2026-11-01', '2026-03-29', '2026-10-25', '2028-02-29', '2027-12-31']) {
    const s = initial()
    const now = Date.parse(date + 'T00:30')
    const midnight = Date.parse(day(1, now) + 'T00:00')
    record(s, 'apple', 2, now)
    assert.equal(s.cards.apple.due, midnight)
    record(s, 'apple', 2, midnight - 1)
    assert.equal(s.cards.apple.due, midnight)
    record(s, 'pear', 'skip', now)
    addStudyTime(s, midnight - 3000, midnight + 2000)
    s.session = { mode: 'review', items: [{ k: 'apple', type: 'spell' }], results: [], index: 0 }
    record(s, 'apple', 0, midnight)
    record(s, 'apple', 2, s.cards.apple.due)
    const tomorrow = day(1, now)
    assert.deepEqual(s.cards.apple.dueTest, { date: tomorrow, correct: false, hint: false })
    assert.equal(s.days[date].skips, 1)
    assert.equal(s.days[date].seconds, 3)
    assert.equal(s.days[tomorrow].seconds, 2)
    assert.equal(s.days[tomorrow].review, 2)
    s.session = null
    assert.deepEqual(validate(JSON.parse(JSON.stringify(s)), dict), s)
  }
}
console.log('PASS local midnight, DST, leap day, early drills, skips, first answers and JSON reload')
