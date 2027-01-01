import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import * as engine from '../engine.js'

const ui = readFileSync('app.js','utf8')
const dict = JSON.parse(readFileSync('data/words.json'))
const src=(begin,end)=>{
  const i=ui.indexOf(begin), j=ui.indexOf(end,i+1)
  assert.ok(i>=0 && j>i,begin)
  return ui.slice(i,j)
}
const k='achieve'
let now = new Date('2028-05-08T10:00:00').getTime()
const start = now
const noop=()=>{}
const original=Date.now
Date.now=()=>now
try {
const context = {
  ...engine, Date, dict, s: engine.initial(), word:word=>dict[word], starter:null, $:()=>null,
  icon:()=>'', btn:(a,b)=>'<button data-act="'+a+'">'+b+'</button>',
  nextStep:()=>['dummy','dummy'],short:()=>'',bar:()=>'', upcoming:()=>'', esc:String, countDue:()=>0,
  plan:()=>0, fresh:()=>[], historyIndex:null, main:{querySelector:noop},modal:{open:false},answer:null,
  page:'study', go:p=>{context.page=p}, tick:noop, window:{scrollTo:noop}, YajiBuddy:{draw:()=>''}, YajiField:{voyage:''},
  silence:noop, persist:noop, refreshCard:noop, replacingBackup:false, expectedAnswer:item=>item.k,
  report:null, tide:{ animate:noop }, setCardAccent:noop, cardAccent:noop, exampleText:()=>'', render:noop,
  day:(offset=0,time=now)=>engine.day(offset,time),
}
runInNewContext([
  src('function current()', 'function viewedItem()'),
  src('function weakWords()', '// Summary views'),
  src('function gradeButtons(', 'function expectedAnswer('),
  src('function feedbackText(', 'function companion('),
  src('function reveal(grade,', 'function refreshCard('),
  src('function advance(', 'function nextStep('),
  src('function reviewItems()', 'let monthOffset'),
  src('let actionId =', 'let pointerReveal'),
].join('\n'),context)
const begin=(mode,type)=>{
  context.page='study' // a previous group may have navigated to the summary
  context.s.session={index:0,items:[{k,type}],mode,results:[]}
  context.answer=null
  context.report=null
}
const reload=()=>{
  context.s=engine.validate(JSON.parse(JSON.stringify(context.s)),dict)
  context.answer=context.s.session.feedback
}
for (const hint of ['clue','context']){
  context.s=engine.initial()
  begin('learn','card')
  const prompt={getBoundingClientRect:()=>({top:0})}
  const response={querySelector:selector=>selector==='.thinking'?prompt:null,insertAdjacentHTML:noop}
  context.act(hint,{closest:()=>response, setAttribute:noop})
  reload()
  context.act('reveal')
  const preview=context.gradeButtons(k)
  assert.ok(preview.includes('data-act="grade 2"') && preview.endsWith('<span>30 分钟后</span></small></button></div>'))
  context.act('grade 2')
  assert.equal(context.reviewItems().length,0)
  assert.ok(context.finish().includes('提示后认识 <em>1 / 1'))
  assert.equal(context.s.cards[k].due,now+1800000)
  assert.equal(context.s.days[engine.day(0,now)].correct,1)
  assert.deepEqual(Array.from(context.weakWords()), [k])
  console.log('PASS',hint,'grading preview, preserved hint across reload, scheduling, score, no added retry')
}
context.s=engine.initial()
begin('learn','card')
context.act('reveal')
context.act('grade 0')
assert.equal(context.reviewItems().length,1)
const before={...context.s.cards[k]}
begin('retry','blank')
context.reveal(2,k)
context.act('advance')
assert.deepEqual(context.s.cards[k],before)
assert.equal(context.reviewItems().length,0)
assert.deepEqual(Array.from(context.weakWords()),[k])
console.log('PASS immediate retry preserved weak evidence and deadline, no added retry')
now=before.due
begin('review','blank')
context.act('clue',{})
reload()
context.reveal(2,k)
reload()
context.act('advance')
assert.equal(context.reviewItems().length,0)
const date=engine.day(0,now)
const first={date,correct:true,hint:true}
assert.deepEqual(context.s.cards[k].dueTest,first)
assert.equal(context.s.cards[k].due,now+1800000)
assert.equal(context.s.days[date].answers,3)
assert.equal(context.s.days[date].review,1)
assert.equal(context.s.days[date].correct,2)
assert.deepEqual(Array.from(context.weakWords()),[k])
console.log('PASS due hint across reload and feedback reload, no duplicate scores or added retry')
now=context.s.cards[k].due
begin('review','blank')
context.reveal(2,k)
context.act('advance')
assert.equal(context.reviewItems().length,0)
assert.deepEqual(context.s.cards[k].dueTest,first)
assert.equal(context.s.cards[k].interval,1)
assert.equal(context.s.cards[k].error,false)
assert.equal(context.s.days[date].answers,4)
assert.equal(context.s.days[date].review,2)
assert.equal(context.s.days[date].correct,3)
assert.deepEqual(Array.from(context.weakWords()),[])
console.log('PASS independent due cleared the weak word and preserved the first attempt, no added retry')
// For a missed card, even a retry submitted late cannot postpone review.
context.s=engine.initial()
begin('learn','card')
context.act('reveal')
context.act('grade 0')
now=context.s.cards[k].due+1
begin('errors','card')
context.act('reveal')
assert.ok(context.gradeButtons(k).endsWith('<span>仍需复习</span></small></button></div>'))
context.act('grade 2')
begin('retry','blank')
context.reveal(2,k)
assert.ok(context.feedbackText(context.current()).includes('仍需复习'))
context.act('advance')
assert.deepEqual(Array.from(context.weakWords()),[k])
assert.equal(context.s.days[engine.day(0,now)].review,0)
console.log('PASS overdue weak card labels, retry and self-ratings agree with the queue')
} finally { Date.now=original }
