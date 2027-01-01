import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const source=readFileSync(new URL('../exam.js',import.meta.url),'utf8')
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)))
const start=Function('root','paint','save','confirm','toast','window',`
  const theme='light',safe=()=>true,pane={clientHeight:610},events=new AbortController()
  let view='sprint',fromSprint=true,importToken=0
  const sprintPage=()=>view='sprint',closePanel=()=>view='exit'
  ${part('  const words','  const root=')}
  const s=record()
  ${part('  const courseLevels=','  function switchPaper(')}
  ${part('  function back(){','  function download(')}
  ${part('  function action(key,',"  dialog.addEventListener('submit'")}
  ${part("  window.addEventListener('beforeunload'","  window.addEventListener('pagehide'")}
  return {s,valid,action,courseBatchRows,coursePending,get view(){return view}}
`)
function setup(){
  const nodes=new Map(),calls={confirm:false,save:true,writes:0}
  function el(q){
    if(!nodes.has(q))nodes.set(q,{value:'',focus(){},scrollIntoView(){},setSelectionRange(...args){this.selection=args}})
    return nodes.get(q)
  }
  const api=start({querySelector:el},html=>{calls.html=html;nodes.clear()},
    ()=>{calls.writes++;return calls.save},message=>{calls.question=message;return calls.confirm},
    message=>calls.toast=message,{addEventListener(type,fn){calls[type]=fn}})
  const paste=text=>{
    el('#courseBatchText').value=text
    el('#courseBatchForm').oninput()
  }
  return {api,s:api.s,click:api.action,el,paste,calls}
}
const known={source:1,prompt:'Result?',answer:'Known',level:'known'}

test('two columns, explicit separator and literal punctuation; conflicts never pick an answer by order',()=>{
  const {s,api}=setup()
  s.courseCards=[known]
  const text="What's this: A, B; C? || 'Yes, it is!'\r\n\rX\tB\nX || B\nY || 1\ny || 2\nResult?\tKnown\nResult? || Other"
  const {rows,add}=api.courseBatchRows(text,1)
  assert.deepEqual(add.map(c=>[c.prompt,c.answer]),[["What's this: A, B; C?","'Yes, it is!'"],['X','B']])
  assert.deepEqual(rows.filter(r=>r.skip).map(r=>r.i),[3,6])
  assert.deepEqual(rows.filter(r=>r.fix).map(r=>r.i),[4,5,7])
  assert.equal(api.courseBatchRows('Result? || Other',2).add.length,1)
  assert.deepEqual(s.courseCards,[known])
})

test('empty notebook, source choice, escaped preview, explicit consent, correction and normal recall',()=>{
  const {s,api,click,el,paste,calls}=setup()
  s.courseDraft={index:-1,source:2,prompt:'草稿',answer:''}
  s.sprintCourses=[0]
  const before=structuredClone(s)
  click('course')
  assert.match(calls.html,/data-x="courseBatch"/)
  click('courseBatch')
  assert.equal(el('#courseBatchSource').value,'2')
  el('#courseBatchSource').value='1'
  paste('<b>?\t<&>\n\nmissing\nA || B\nA || B')
  assert.match(el('.courseBatchRows').innerHTML,/&lt;b&gt;/)
  assert.doesNotMatch(el('.courseBatchRows').innerHTML,/<b>|<&>/)
  click('courseBatchLine:2')
  assert.deepEqual(el('#courseBatchText').selection,[10,17])
  click('courseBatchSave')
  assert.match(calls.question,/2 题.*线上测试 1/)
  assert.deepEqual(s,before)
  assert.equal(calls.writes,0)
  calls.confirm=true
  click('courseBatchSave')
  assert.equal(calls.writes,1)
  assert.equal(el('#courseBatchText').value,'missing')
  assert.equal(el('[data-x="courseBatchSave"]').disabled,true)
  paste('missing || fixed')
  click('courseBatchSave')
  assert.equal(api.view,'courseList')
  assert.match(calls.html,/data-x="courseBatch"/)
  assert.deepEqual(api.coursePending().map(c=>[c.prompt,c.source,c.level]),[['<b>?',1,'new'],['A',1,'new'],['missing',1,'new']])
  assert.deepEqual({...s,courseCards:undefined},{...before,courseCards:undefined})
  assert.equal(api.valid(JSON.parse(JSON.stringify(s))),true)
  click('courseStart')
  assert.doesNotMatch(calls.html,/&lt;&amp;&gt;/)
  click('courseReveal')
  click('courseKnown')
  assert.equal(s.courseCards[0].level,'known')
})

test('bad columns, empty fields and excessive lengths stay editable without truncation',()=>{
  const {api}=setup()
  const bad=['A, B','A: B','A\tB\tC','A || B || C','A\t',' || B','A'.repeat(601)+' || B','A\t'+'B'.repeat(901)]
  const {add,rows}=api.courseBatchRows(bad.concat('A'.repeat(600)+'\t'+'B'.repeat(900)).join('\n'),0)
  assert.deepEqual(rows.filter(r=>r.fix).map(r=>r.line),bad)
  assert.equal(add.length,1)
})

test('one failed snapshot keeps the original cards and complete text; overflow stays visible',()=>{
  const {s,api,click,el,paste,calls}=setup()
  s.courseCards=Array.from({length:99},(_,i)=>({...known,prompt:'Q'+i}))
  const before=structuredClone(s)
  click('course')
  click('courseBatch')
  const text='Q0\tChanged\nNew || yes\nExtra || pending'
  paste(text)
  calls.confirm=true
  calls.save=false
  click('courseBatchSave')
  assert.deepEqual(s,before)
  assert.equal(el('#courseBatchText').value,text)
  calls.save=true
  click('courseBatchSave')
  assert.equal(s.courseCards.length,100)
  assert.deepEqual(s.courseCards.slice(0,99),before.courseCards)
  assert.equal(el('#courseBatchText').value,'Q0\tChanged\nExtra || pending')
  assert.equal(api.valid(s),true)
  s.courseCards.pop()
  s.courseDraft={index:-1,source:1,prompt:'Draft',answer:''}
  assert.equal(api.courseBatchRows('A || B',1).add.length,0)
})

test('back, sprint, exit and unload guard the paste buffer without editing the single draft',()=>{
  const {api,click,paste,calls,el,s}=setup()
  s.courseDraft={index:-1,source:0,prompt:'Keep',answer:'My answer'}
  click('course')
  click('courseBatch')
  paste('Unfinished')
  for(const key of ['back','sprint','exit']){
    click(key)
    assert.equal(api.view,'courseBatch')
    assert.equal(el('#courseBatchText').value,'Unfinished')
  }
  let blocked=0
  calls.beforeunload({preventDefault(){blocked++}})
  calls.confirm=true
  click('back')
  assert.equal(el('#coursePrompt').value,'Keep')
  calls.beforeunload({preventDefault(){blocked++}})
  assert.equal(blocked,1)
  click('courseBatch')
  paste('Pending')
  click('sprint')
  assert.equal(api.view,'sprint')
  assert.equal(calls.writes,0)
})

test('a staged prompt reserves its key only for the matching source, even while editing',()=>{
  const {s,api}=setup()
  for(const index of [-1,0]){
    s.courseDraft={index,source:1,prompt:'  Ｒesult? ',answer:'in progress'}
    const preview=api.courseBatchRows('result? || Conflicting',1)
    assert.equal(preview.add.length,0)
    assert.match(preview.rows[0].fix,/草稿/)
    assert.equal(api.courseBatchRows('result? || Other',2).add.length,1)
  }
})
