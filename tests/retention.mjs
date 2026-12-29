// Exercises the learning engine directly. Synthetic time and progress only.
import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, record, nextCard, day, dueList, validate, schedule } from '../engine.js'
import * as engine from '../engine.js'
import { createBridge, newReplica } from '../cloud/sync.mjs'

const hour = 3600000, minute = 60000
const t0 = new Date(2028, 4, 4, 12).getTime()
const dict = { focus: {}, option: {} }
function answer(s, type, grade, now, hint=false, mode='review') {
  const item = { k:'focus', type, hint }
  if (type === 'choose') item.choices = ['focus','option']
  s.session = { mode, items:[item], index:0, results:[] }
  const preview = nextCard(s.cards.focus, grade, now, item, mode)
  record(s, 'focus', grade, now)
  const card = s.cards.focus
  assert.equal(preview.due, card.due)
  assert.equal(preview.interval, card.interval)
  s.session = null
  return card
}
function spaced() {
  const s = initial()
  answer(s,'card',2,t0,false,'learn')
  answer(s,'blank',2,s.cards.focus.due)
  answer(s,'spell',2,s.cards.focus.due)
  assert.ok(s.cards.focus.interval >= 7)
  return s
}

test('due multiple choice, self-rating and retry cannot replace recall', () => {
  for (const [mode,type] of [['stage','choose'],['recall','card'],['reverse','back'],['retry','blank']]) {
    const s = initial()
    const due = answer(s,'card',2,t0,false,'learn').due
    for(let i=0;i<3;i++) {
      const c = answer(s,type,2,due+i*minute,false,mode)
      assert.equal(c.due,due)
      assert.equal(c.interval,1)
      assert.equal(c.dueTest,undefined)
    }
    assert.deepEqual(dueList(s,due+3*minute),['focus'])
    const date = day(0,due)
    assert.equal(s.days[date].correct,3)
    assert.equal(s.days[date].review,0)
    answer(s,'spell',2,due+4*minute)
    assert.equal(s.cards.focus.interval,1)
    assert.equal(s.cards.focus.dueTest.hint,true)
    assert.equal(s.days[date].review,1)
    assert.equal(answer(s,'spell',2,s.cards.focus.due).interval,6)
  }
})

test('a few seconds across midnight do not earn six days', () => {
  const s = initial()
  const near = new Date(2028, 4, 4, 23,59,59).getTime()
  const due = answer(s,'card',2,near,false,'learn').due
  assert.equal(due-near,1000)
  const tested = answer(s,'spell',2,due)
  assert.equal(tested.interval,1)
  assert.equal(tested.streak,1)
  assert.equal(day(0,tested.due),day(1,due))
  assert.equal(answer(s,'blank',2,tested.due).interval,6)
})

test('repeated misses earn a shorter bridge before wider gaps', () => {
  const s = initial()
  answer(s,'card',0,t0,false,'learn')
  answer(s,'blank',0,t0+minute,false,'retry')
  answer(s,'spell',2,s.cards.focus.due)
  assert.equal(s.cards.focus.interval,1)
  const c = answer(s,'blank',2,s.cards.focus.due)
  assert.ok(c.interval>=2 && c.interval<=3)
  assert.ok(answer(s,'spell',2,c.due).interval>c.interval)
  const normal = schedule(schedule(null,2,t0),2,t0+24*hour)
  assert.equal(normal.interval,6)
})

test('large backlog balances relative lateness, learning steps and oldest cards', () => {
  const s = initial()
  s.batch=5
  for(let i=0;i<20;i++) s.cards['stable'+i]={due:t0-4*24*hour+i,interval:90}
  s.cards.fresh={due:t0-2*24*hour,interval:1}
  s.cards.step={due:t0-2*minute,interval:0,lastGrade:0}
  s.cards.future={due:t0+1,interval:0}
  s.cards.skip={due:null,interval:0,skipped:true}
  const old=structuredClone(s)
  const q = dueList(s,t0)
  assert.ok(q.indexOf('step')<5 && q.indexOf('fresh')<5)
  assert.ok(q.indexOf('stable0')<5 && q.indexOf('stable1')<5)
  assert.equal(q.length,22)
  assert.equal(new Set(q).size,22)
  assert.deepEqual(q,dueList(s,t0))
  assert.deepEqual(s,old)
  s.batch=30
  assert.deepEqual(dueList(s,t0),Object.keys(s.cards).slice(0,22))
})

test('a week check captures the first result, including hints, across formats and sync', () => {
  for(const [grade,hint,result] of [[2,false,'pass'],[0,false,'miss'],[2,true,'hint'],[0,true,'hint']]) {
    const s=spaced()
    const now=s.cards.focus.due
    const c=answer(s,'blank',grade,now,hint)
    const expected={date:day(0,now),result}
    assert.deepEqual(c.weekCheck,expected)
    if(grade===0) answer(s,'spell',2,c.due)
    assert.deepEqual(s.cards.focus.weekCheck,expected)
    const copy = validate(JSON.parse(JSON.stringify(s)),dict)
    assert.deepEqual(copy,s)
    const bridge = createBridge(engine,dict)
    const outbox = bridge.stage({...newReplica('fake'),ready:true},copy)
    const rows=outbox.pending.flat()
    assert.deepEqual(bridge.restore(rows).cards.focus,copy.cards.focus)
    assert.equal(rows.filter(r=>r.kind==='card').length,1)
  }
})

test('a recent drill, a clock anomaly or a missing old timestamp cannot certify seven days', () => {
  for (const hours of [0,1,167.99,168,169]) {
    const s=spaced()
    const due=s.cards.focus.due
    const extra=answer(s,'choose',2,due-hours*hour,false,'stage')
    assert.equal(extra.due,due)
    assert.equal(extra.weekCheck,undefined)
    const c=answer(s,'spell',2,due)
    assert.equal(!!c.weekCheck,hours>=168)
  }
  for(const timestamp of ['missing','ahead','short']) {
    const s=spaced(), old=s.cards.focus
    if(timestamp==='missing') delete old.gradedAt
    else old.gradedAt=old.due+(timestamp==='ahead'?hour:-167*hour)
    assert.equal(answer(s,'spell',2,old.due).weekCheck,undefined)
  }
})

test('bad optional metadata cannot replace usable progress', () => {
  for(const extra of [{weekCheck:{date:'2027-02-29',result:'pass'}},
      {weekCheck:{date:'2027-02-24',result:'guess'}},{drillAt:-1},{drillAt:'yesterday'}]) {
    const s=spaced()
    Object.assign(s.cards.focus,extra)
    assert.throws(()=>validate(s,dict))
  }
  assert.ok(validate(spaced(),dict))
})

test('reopening a manually known word cannot count the skip as seven-day evidence',()=>{
  const s=spaced()
  const c=answer(s,'card','skip',s.cards.focus.due,false,'recall')
  const now=c.gradedAt+9*24*hour
  c.skipped=false
  c.due=now
  assert.equal(answer(s,'spell',2,now).weekCheck,undefined)
})

test('hinted, missed and later earned checks each replace, not add to, the same card',()=>{
  const s=spaced()
  let now=s.cards.focus.due
  const passed=answer(s,'spell',2,now)
  assert.equal(engine.mastered(passed),true)
  now=passed.due
  const miss=answer(s,'blank',0,now)
  assert.equal(engine.mastered(miss),false)
  assert.deepEqual(miss.weekCheck,{date:day(0,now),result:'miss'})
  const repaired=answer(s,'spell',2,miss.due)
  assert.deepEqual(repaired.weekCheck,miss.weekCheck)
  for(let i=0;i<6 && s.cards.focus.interval<10;i++) answer(s,'spell',2,s.cards.focus.due)
  const assisted=answer(s,'blank',2,s.cards.focus.due,true)
  assert.equal(assisted.weekCheck.result,'hint')
  assert.equal(engine.mastered(assisted),false)
})

test('all legal batch sizes match an independent ranking across ties and a 7,341-card backlog',()=>{
  let seed=7123
  const next=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n)
  for (const batch of [5,10,20,30]) {
    for (const n of [0,1,batch-1,batch,batch+1,50,99,100,101,212,7341]) {
      const s=initial()
      s.batch=batch
      const cases=[0,0,1,2,6,21,90,365]
      for(let i=0;i<n;i++) {
        const interval=cases[next(cases.length)]
        s.cards['w'+i]={interval, lastGrade:next(3), due:t0+(2-next(32))*hour,skipped:i%17===16}
      }
      const expected = Object.keys(s.cards).filter(k=>!s.cards[k].skipped && s.cards[k].due<=t0)
        .sort((a,b)=>s.cards[a].due-s.cards[b].due)
      const q=dueList(s,t0)
      assert.equal(q.length,expected.length)
      assert.deepEqual(new Set(q),new Set(expected))
      if(expected.length<=batch) { assert.deepEqual(q,expected); continue }
      const reserved = Math.ceil(batch/3)
      const weight=k=>{
        const c=s.cards[k]
        if(!c.interval) return 1+(t0-c.due)/minute/(c.lastGrade===1 ? 30 : 10)
        return (t0-c.due)/hour/24/c.interval
      }
      const high=expected.slice(reserved).sort((a,b)=>weight(b)-weight(a)).slice(0,batch-reserved)
      assert.deepEqual(new Set(q.slice(0,batch)),new Set([...expected.slice(0,reserved),...high]))
    }
  }
})

test('extra retries count every attempt but lower ease just once before the deadline', () => {
  const s=initial()
  const first=answer(s,'card',0,t0,false,'learn')
  for (let i=1;i<=5;i++){
    const c=answer(s,'spell',0,t0+i*minute,false,'retry')
    assert.equal(c.ease,first.ease)
    assert.equal(c.due,first.due)
    assert.equal(c.misses,i+1)
  }
  assert.equal(s.days[day(0,t0)].answers,6)
  const one=answer(s,'spell',2,first.due)
  const bridge=answer(s,'spell',2,one.due)
  assert.ok(bridge.interval<6 && bridge.interval>=2)
  assert.equal(bridge.repeatedMiss,undefined)
  const later=answer(s,'spell',0,bridge.due)
  assert.ok(later.ease<bridge.ease)
  const next=answer(s,'spell',2,later.due)
  assert.equal(answer(s,'spell',2,next.due).interval,6)
})

test('equal midnight cohorts keep their order and a long break protects the oldest words',()=>{
  for(const size of [5,10,20,30]) {
    const s=initial()
    s.batch=size
    for(let i=0;i<3*size;i++)s.cards['w'+i]={due:t0-9*hour,interval:365-i}
    assert.deepEqual(dueList(s,t0),Object.keys(s.cards))
    for(let i=0;i<2*size;i++)s.cards['w'+i].due=t0-10*24*hour+i
    for(let i=2*size;i<3*size;i++)s.cards['w'+i].interval=0
    const group=dueList(s,t0).slice(0,size)
    const count=size-Math.ceil(size/5)
    for(let i=0;i<count;i++)assert.ok(group.includes('w'+i))
    assert.equal(group.filter(k=>s.cards[k].interval===0).length,size-count)
  }
})

test('carry-over and assistance survive sync and a fresh isolated attempt still works',()=>{
  for(const [gap,assisted] of [[-1,false],[0,true],[1799999,true],[1800000,false]]) {
    const s=spaced(), c=s.cards.focus
    c.drillAt=c.due-gap
    const result=answer(s,'spell',2,c.due)
    assert.equal(result.dueTest.hint,assisted)
    assert.equal(result.weekCheck,undefined)
    assert.equal(result.interval,assisted?7:43)
  }
  const s=spaced(), c=s.cards.focus
  s.session={mode:'spell',items:[{k:'focus',type:'spell',draftAt:c.due-1,assisted:true}],index:0,results:[],draft:'fo'}
  const bridge=createBridge(engine,dict)
  const rows=bridge.stage({...newReplica('fake'),ready:true},s).pending.flat()
  const restored=bridge.restore(rows)
  assert.deepEqual(restored.session,s.session)
  const item=restored.session.items[0]
  record(restored,'focus',2,c.due)
  assert.equal(item.carried,true)
  assert.equal(restored.cards.focus.due,c.due)
  assert.deepEqual(restored.cards.focus.dueTest,c.dueTest)
  assert.equal(restored.days[day(0,c.due)].review,0)
  assert.equal(answer(restored,'spell',2,c.due+30*minute).dueTest.hint,false)
})

test('later failures during a minute step still count but do not stack the ease penalty',()=>{
  const s=initial()
  const old=answer(s,'card',0,t0,false,'learn')
  let next=old.due
  for(let i=2;i<=8;i++){
    const c=answer(s,'spell',0,next)
    assert.equal(c.misses,i)
    assert.equal(c.ease,old.ease)
    assert.equal(c.due,next+10*minute)
    next=c.due
  }
  const first=answer(s,'spell',2,next)
  const recent=answer(s,'spell',2,first.due)
  assert.ok(recent.interval<=3)
  assert.equal(recent.repeatedMiss,undefined)
  const isolated=answer(s,'spell',0,recent.due)
  assert.ok(isolated.ease<recent.ease)
})
