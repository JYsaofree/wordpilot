// Test the app's actual reporting, plan preview, and list filters without a browser.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import * as engine from '../engine.js'

const app=readFileSync('app.js','utf8')
const slice=(a,b)=>{
  const i=app.indexOf(a), j=app.indexOf(b,i)
  assert.ok(i>=0 && j>i, a)
  return app.slice(i,j)
}
const now=new Date(2028,2,12,15).getTime()
const date=engine.day(0,now)
class Clock extends Date {
  constructor(...args){super(...(args.length ? args : [now]))}
  static now(){return now}
}
function fixture() {
  const s=engine.initial(), html={innerHTML:''}, output={textContent:''}
  const form={
    elements:{goal:{value:'20',validity:{valid:true}},batch:{value:'5'}},
    addEventListener(type,cb){this.cb=cb},
    querySelector(){return output},
  }
  const empty=()=>'', vm={
    ...engine, s, Date:Clock, day:(n=0,d=now)=>engine.day(n,d), percent:(a,b)=>Math.round(100*a/b),
    name:String,esc:String,fmt:String,short:String, word:k=>({w:k}), ib:empty, star:empty,
    icon:empty, btn:(a,b)=>'<button data-act="'+a+'">'+b+'</button>',bar:empty,readingBuddy:empty,
    errors:()=>[], keys:()=>[], studied:()=>[],countDue:()=>engine.dueList(s,now).length,
    trendGraph:empty, forecast:empty, monthGrid:empty, fresh:()=>Array(40),
    $(sel){return sel==='#quickPlan'?form:html}, filter:'', limit:40,selected:'strong',
    searchWords:keys=>keys, emptyList:()=>'', show:empty, output, form,
  }
  runInNewContext(slice('function cardGroup(', 'function star(')+
    slice('function stats()', 'let pendingVoices'),vm)
  vm.listKeys=kind=>{
    vm.selected=kind
    vm.results()
    return Array.from(html.innerHTML.matchAll(/data-act="detail (.*?)"/g),m=>m[1])
  }
  return vm
}
function card() {
  const s=engine.initial()
  const at=new Date(2028,1,1,9).getTime()
  const submit=(type,when)=>{
    s.session={mode:type==='card'?'learn':'review',items:[{k:'a',type}],index:0,results:[]}
    engine.record(s,'a',2,when)
  }
  submit('card',at)
  submit('blank',s.cards.a.due)
  submit('spell',s.cards.a.due)
  submit('blank',now)
  return s.cards.a
}

test('the denominator includes hinted first attempts, with no invented old history',()=>{
  const ui=fixture()
  for(let i=0;i<10;i++){
    const c=card()
    c.dueTest.hint=i!==0
    delete c.weekCheck
    ui.s.cards['w'+i]=c
  }
  const report=ui.stats()
  assert.match(report,/无提示答对 1 \/ 10 词 · 用过提示 9 词/)
  assert.ok(!report.includes('独立答对 1 / 1 词'))
  assert.ok(!report.includes('近 28 天 · 隔周首答'))
  assert.equal(ui.listKeys('dueToday').length,10)
  assert.equal(ui.listKeys('strong').length,0)
  assert.equal(ui.listKeys('growing').length,10)
})

test('latest long-delay checks use a local 28-day window, including across DST',()=>{
  const ui=fixture()
  const c=card()
  assert.equal(c.weekCheck.result,'pass')
  const prior=engine.day(-27,now)
  const sample=(result,offset)=>({...c,weekCheck:{date:engine.day(offset,now),result}})
  ui.s.cards={known:c, hinted:sample('hint',-1), missed:sample('miss',-27),
    old:sample('miss',-28), future:sample('hint',1), skipped:{...c, skipped:true,due:null,weekCheck:undefined}}
  const before=structuredClone(ui.s)
  const report=ui.stats()
  assert.match(report,/无提示答对 1 \/ 3 词 · 用过提示 1 词/)
  assert.ok(report.includes('回顾 2 词'))
  assert.deepEqual(ui.listKeys('gapMiss'),['hinted','missed'])
  assert.deepEqual(ui.listKeys('strong'),['known'])
  assert.deepEqual(ui.listKeys('marked'),['skipped'])
  assert.equal(ui.s.cards.missed.weekCheck.date,prior)
  assert.deepEqual(ui.s,before)
})

test('skipping every card does not turn into a 100% memory score',()=>{
  const ui=fixture()
  const s=ui.s
  engine.record(s,'known','skip',now)
  const report=ui.stats()
  assert.ok(!/NaN|Infinity/.test(report))
  assert.ok(report.includes('手动标熟 1 词'))
  assert.match(report,/--known:0%;--learning:0%;--total:0%/)
  assert.deepEqual(ui.listKeys('marked'),['known'])
  assert.deepEqual(ui.listKeys('strong'),[])
})

test('plan distinguishes due now and tomorrow, without modifying existing goals',()=>{
  const ui=fixture()
  const tomorrow=new Date(engine.day(1,now)+'T00:00').getTime()
  const later=new Date(engine.day(2,now)+'T00:00').getTime()
  ui.s.cards={a:{due:now},b:{due:tomorrow},c:{due:later-1},d:{due:later},e:{due:null,skipped:true}}
  ui.s.days[date]={new:4}
  const before=structuredClone(ui.s)
  ui.quickPlan()
  assert.equal(ui.output.textContent,'先复习 1 词。新词还剩 16 个，约 4 组。明天另有 2 词到期。')
  ui.form.elements.goal.value='6'
  ui.form.cb()
  assert.ok(ui.output.textContent.includes('新词还剩 2 个，约 1 组'))
  assert.deepEqual(ui.s,before)
})

test('a mixed test reports selection and free recall separately',()=>{
  const ui=fixture()
  Object.assign(ui,{
    report:{mode:'stage',items:[{k:'a',type:'choose'}, {k:'b',type:'spell'}],results:[2,2]},
    nextStep:()=>['go home','回到首页'], upcoming:()=>'',YajiBuddy:{draw:()=>''},
    short:String,
  })
  runInNewContext(slice('function reviewItems()', 'let monthOffset'),ui)
  const html=ui.finish()
  assert.ok(html.includes('选择答对 <em>1 / 1'))
  assert.ok(html.includes('独立答对 <em>1 / 1'))
  assert.ok(!html.includes('独立答对 <em>2 / 2'))
})

test('pace is advice only, ignores inactive days and practice streaks, trims outliers',()=>{
  const ui=fixture()
  for (let i=1;i<=14;i++)ui.s.days[engine.day(-i,now)]={new:0,review:0,answers:500,skips:100}
  const enter=(i,n)=>ui.s.days[engine.day(-i,now)].review=n
  for(const [i,n] of [[1,21],[2,19],[3,19],[12,999]]) enter(i,n)
  assert.equal(ui.recentPace(ui.s.days,now),undefined)
  enter(14,20)
  assert.equal(ui.recentPace(ui.s.days,now),20)
  enter(5,18)
  assert.equal(ui.recentPace(ui.s.days,now),19)
  ui.s.days[date]={new:0,review:19}
  ui.s.cards.abc={due:now-1}
  const original=structuredClone(ui.s)
  ui.quickPlan()
  assert.match(ui.output.textContent,/先只复习/)
  assert.deepEqual(ui.s,original)
  delete ui.s.cards.abc
  ui.quickPlan()
  assert.match(ui.output.textContent,/新词可以明天再学/)
  ui.s.days[date].review=7
  ui.quickPlan()
  assert.match(ui.output.textContent,/先学 5 个新词/)
  ui.form.elements.goal.value='5'
  ui.form.cb()
  assert.doesNotMatch(ui.output.textContent,/节奏|明天再学|只复习/)
})
