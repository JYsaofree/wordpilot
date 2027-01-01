import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const source=readFileSync(new URL('../exam.js',import.meta.url),'utf8')
const part=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))
const data=part('  const words','  const root=')
const {record,valid,guide,pages,replayDraft}=Function('theme',data+'\nreturn {record,valid,guide,pages,replayDraft}')('light')
const example={source:0,prompt:'Term?',answer:'Meaning',level:'new'}

test('prior archives can omit notes, partial drafts round-trip, malformed notes fail',()=>{
  const base=record()
  assert.ok(valid(base))
  const s={...base,courseCards:[example],courseDraft:{source:2,prompt:'?',answer:'',index:-1}}
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
  for(const bad of [null,{},Array(101).fill(example),[null],[{...example,source:3}],
    [{...example,answer:' '}],[{...example,prompt:'x'.repeat(601)}],[{...example,level:'pass'}]])
    assert.equal(valid({...s,courseCards:bad}),false)
  for(const bad of [1,-2,0.5,'0'])assert.equal(valid({...s,courseDraft:{...s.courseDraft,index:bad}}),false)
})

test('recall is hidden until reveal and independent from checklist, first results and drafts',()=>{
  const s={...record(),sprintCourses:[1],originalDrafts:{l002:{zh:'译稿'}},
    courseCards:[{...example,prompt:'<b>&',answer:'one <tag>'},{...example,prompt:'B',answer:'two'}]}
  const before=JSON.stringify(s,(k,v)=>k==='courseCards'?undefined:v)
  let html='',writes=0
  const el={focus(){},scrollIntoView(){}}
  const api=Function('theme','s','paint','save','root',data+
    'let view="courseList";const pane={clientHeight:510};'+part('  const courseLevels=', '  function switchPaper(')+
    'return {courseAction,coursePending}')('light',s,h=>{html=h},()=>writes++,{querySelector:()=>el})
  const click=api.courseAction
  click('courseStart')
  assert.match(html,/&lt;b&gt;&amp;/)
  assert.doesNotMatch(html,/one|courseKnown/)
  click('courseKnown')
  assert.equal(writes,0)
  click('courseReveal')
  click('courseAgain')
  click('courseKnown')
  assert.equal(writes,1)
  assert.match(html,/第 2 \/ 2 题/)
  click('courseReveal')
  click('courseKnown')
  assert.deepEqual(api.coursePending(),[s.courseCards[0]])
  click('courseStart')
  assert.match(html,/第 1 \/ 1 题/)
  click('courseReveal')
  click('courseKnown')
  assert.equal(api.coursePending().length,0)
  assert.equal(writes,3)
  assert.equal(JSON.stringify(s,(k,v)=>k==='courseCards'?undefined:v),before)
  assert.ok(valid(s))
})

test('printed and scan references resolve for every guide and original exercise',()=>{
  assert.equal(guide.pages.length,128)
  for(const [i,p] of guide.pages.entries())assert.deepEqual([p.page,p.scan],[i+1,i+9])
  assert.equal(guide.translations.length,46)
  for(const t of guide.translations)assert.equal(pages[t.id-1].page,'P'+guide.pages[t.page-1].page)
})

test('the fast draft path only replays the matching course edit and preserves other fields',()=>{
  const s={...record(),originalDrafts:{l002:{en:'unrelated'}},courseDraft:{source:0,index:-1,prompt:'a',answer:''}}
  const change={kind:'course',id:-1,source:1,prompt:'b',answer:'second value'}
  assert.equal(replayDraft(s,change),true)
  assert.deepEqual(s.courseDraft,{source:1,index:-1,prompt:'b',answer:'second value'})
  assert.equal(valid(s),true)
  for(const invalid of [{id:0},{source:4},{answer:'x'.repeat(901)},{prompt:null}])
    assert.equal(replayDraft(s,{...change,...invalid}),false)
  assert.equal(s.originalDrafts.l002.en,'unrelated')
  assert.equal(s.courseDraft.answer,'second value')
  delete s.courseDraft
  assert.equal(replayDraft(s,change),false)
})
