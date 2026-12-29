// Offline regression tests. All dates and practices below are fixed in local time.
import assert from 'node:assert/strict'
import {
  initial, record, addStudyTime, schedule, day, dueList, validate, mastered, newWords, streak,
} from '../engine.js'

const local = time => new Date(time).getTime()
const zones = ['Asia/Shanghai','Asia/Kathmandu','Pacific/Kiritimati','America/Los_Angeles','UTC']
function streakAt(days, ms) {
  const RealDate = globalThis.Date
  globalThis.Date = class extends RealDate {
    constructor(...args) { super(...(args.length ? args : [ms++])) }
    static now() { return ms++ }
  }
  try { return streak(days) } finally { globalThis.Date = RealDate }
}
const original = process.env.TZ
try {
  for (const zone of zones) {
    process.env.TZ = zone
    const before = local('2028-02-29T23:59:00')
    const midnight = local('2028-03-01T00:00:00')
    const s = initial()
    const grade = (mode, k, value, at, hint = false) => {
      const item = { k, type: mode === 'learn' ? 'card' : 'spell', hint }
      s.session = { mode, items: [item], results: [], index: 0 }
      record(s, k, value, at)
      return item
    }
    grade('learn','cat',2,before)
    grade('learn','dog','skip',before)
    grade('learn','fish',0,before)
    assert.equal(s.cards.cat.due, midnight)
    assert.equal(s.cards.fish.due, midnight + 9 * 60000)
    assert.equal(mastered(s.cards.dog), true)
    assert.deepEqual(newWords(s,['cat','dog','fish','owl'],{}), ['owl'])
    assert.deepEqual(dueList(s,midnight), ['cat'])
    assert.deepEqual(s.days['2028-02-29'], {new:2,review:0,correct:1,answers:2,seconds:0,skips:1})
    grade('retry','fish',2,midnight)
    assert.equal(s.cards.fish.due, midnight + 9 * 60000)
    assert.equal(s.cards.fish.dueTest, undefined)
    assert.equal(grade('review','cat',0,midnight+1000,true).dueTest, true)
    grade('review','cat',2,midnight+601000)
    assert.deepEqual(s.cards.cat.dueTest, {date:'2028-03-01',correct:false,hint:true})
    assert.deepEqual(s.days['2028-03-01'],{new:0,review:2,correct:2,answers:3,seconds:0})
    const next = s.cards.cat.due
    assert.equal(next, local('2028-03-02T00:00:00'))
    grade('review','cat',2,next)
    assert.deepEqual(s.cards.cat.dueTest, {date:'2028-03-02',correct:true,hint:false})
    assert.deepEqual(dueList(s,next), ['fish'])
    assert.equal(streakAt(s.days,next),3)
    grade('learn','owl','skip',local('2028-03-03T13:10:00'))
    assert.equal(streakAt(s.days,local('2028-03-03T13:10:00')),3)
    assert.equal(streakAt(s.days,local('2028-03-04T00:00:00')),0)
    // JSON export and reimport must retain the original local day keys and due instants.
    const copy = JSON.stringify(s)
    process.env.TZ = zone === 'UTC' ? 'Asia/Shanghai' : 'UTC'
    assert.deepEqual(validate(JSON.parse(copy), {cat:{},dog:{},fish:{},owl:{}}), s)
  }
  process.env.TZ = 'Asia/Shanghai'
  // Reading the clock separately for every date used to yield 0 at midnight.
  const visit = { new: 1, answers: 1, review: 0 }
  const days = { '2026-03-27': visit, '2026-03-26': visit }
  assert.equal(streakAt(days, local('2026-03-27T23:59:59.999')), 2)
  process.env.TZ = 'America/New_York'
  for (const [start,end,hours] of [
    ['2026-03-08','2026-03-09',23],
    ['2026-11-01','2026-11-02',25],
  ]) {
    const from = local(start + 'T00:00:00'), to = local(end + 'T00:00:00')
    assert.equal(schedule(null,2,from).due, to)
    const s = initial()
    assert.equal(addStudyTime(s,from,to+1450),to+1000)
    assert.equal(s.days[start].seconds, hours*3600)
    assert.equal(s.days[end].seconds, 1)
  }
  // Nuuk skips 23:00–23:59 on March 28, 2026. Moving by date must not
  // copy a wall-clock hour into that gap and roll the result into March 29.
  process.env.TZ = 'America/Nuuk'
  const friday = local('2026-03-27T23:30:00')
  const saturday = local('2026-03-28T00:00:00')
  const sunday = local('2026-03-29T23:30:00')
  assert.equal(day(1,friday),'2026-03-28')
  assert.equal(day(-1,sunday),'2026-03-28')
  assert.equal(schedule(null,2,friday).due, saturday)
  const s = initial()
  assert.equal(addStudyTime(s,saturday-1100,saturday+2900),saturday+2900)
  assert.equal(s.days['2026-03-27'].seconds, 2)
  assert.equal(s.days['2026-03-28'].seconds, 2)
  record(s,'cat',2,friday)
  record(s,'cat',2,saturday)
  assert.equal(streakAt(s.days,sunday),2)
} finally {
  if (original === undefined) delete process.env.TZ
  else process.env.TZ = original
}

console.log('Local-day scheduling, DST, early drills, skips, first attempts and JSON round trips OK')
