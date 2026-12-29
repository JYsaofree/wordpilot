// Verify the actual UI selection function against the unchanged learning engine.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { newWords, initial, books } from '../engine.js'
const dict = JSON.parse(readFileSync('data/words.json'))
const ui = readFileSync('app.js','utf8')
const s = initial()
const select = runInNewContext(ui.slice(ui.indexOf('function learningBatch('),ui.indexOf('function start(mode'))+';learningBatch', {dict, s, starter:null, newWords})
let tests = 0
for (const id of Object.keys(books)) {
  s.book = id
  const keys = id === 'custom' ? ['hello world','add','my book'] : Object.keys(dict).filter(k=>dict[k].b.includes(id))
  for (const order of ['book','example','exam']) {
    s.order = order
    for (const step of [0,1,2,9]) {
      s.cards = Object.fromEntries(keys.filter((_,i)=>step && !(i%step)).map(k=>[k,{}]))
      const expected = newWords(s,keys,dict)
      for (const size of [0,1,5,10,30,50]) {
        assert.deepEqual([...select(keys,size)],expected.slice(0,size))
        tests++
      }
    }
  }
}
s.book='cet4'; s.order='book'; s.cards={}
const all = Object.keys(dict).filter(k=>dict[k].b.includes(s.book))
let seen=0
function* counted(){for(const k of all){seen++; yield k}}
assert.deepEqual([...select(counted(),10)],all.slice(0,10))
assert.equal(seen,10)
console.log('PASS',tests,'deterministic batch comparisons; first CET4 batch touched', seen,'of',all.length)

const { dueList } = await import('../engine.js')
const now = Date.now()
const summary = runInNewContext(
  ui.slice(ui.indexOf('function countDue('),ui.indexOf('function when('))+';({countDue,upcoming})',
  {s, btn:(_,label)=>label, icon:()=>'', when:value=>String(value), Date:{now:()=>now}})
let comparisons=0
for (const size of [0,1,10,1000,7341]) {
  for (const epoch of [-30000,0,30000]) {
    for (const skip of [1,3,7]) {
      s.cards = Object.fromEntries(Object.keys(dict).slice(0,size).map((k,i)=>[k,{
        skipped: i%skip===0, due:now+epoch+((i*79)%97-48)*100
      }]))
      const first = Object.values(s.cards).filter(c=>!c.skipped).sort((a,b)=>a.due-b.due)[0]
      const expected = first ? first.due<=now ? '现在可以复习' : '下次复习 · '+first.due : ''
      assert.equal(summary.countDue(now), dueList(s,now).length)
      assert.equal(summary.upcoming(),expected)
      comparisons++
    }
  }
}
s.cards = {achieve:{due:now}}
assert.equal(summary.countDue(now),1)
assert.equal(summary.countDue(now-1),0)
console.log('PASS',comparisons,'due counts and nearest deadlines through 7341 cards, plus exact boundary')
