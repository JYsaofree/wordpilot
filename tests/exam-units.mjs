import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const source=readFileSync(new URL('../exam.js',import.meta.url),'utf8')
const model=Function('theme',source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
  '\nreturn {words,lines,pages,lessons,core,byId,record,valid,guide,paper,paperItems,paperSections,paperSection,conceptAt,concepts,translationChecks,match,esc,passages,itemByNumber,supplement,conceptHistory,conceptStatus}')('light')
const {words,lines,pages,lessons,core,byId,record,valid}=model
const block=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))

test('successive paper navigation allows distinct targets after 190 ms without relaxing answer and submit protection',()=>{
  const clicks=[]
  let handler,now=1000
  const dialog={addEventListener(type,fn){assert.equal(type,'click');handler=fn}}
  Function('dialog','host','performance','action','let lastTap=null;'+
    block("  dialog.addEventListener('click'","  dialog.addEventListener('keydown'"))(
      dialog,{dataset:{}},{now:()=>now},key=>clicks.push(key))
  function tap(key,elapsed,offset=0){
    now+=elapsed
    const button={dataset:{x:key},isConnected:true,closest:()=>null}
    handler({detail:1,clientX:234+offset,clientY:474,pointerType:'touch',stopPropagation(){},
      target:{closest:()=>button}})
  }
  tap('paperJump:11',1000)
  tap('paperJump:12',233)
  assert.deepEqual(clicks,['paperJump:11','paperJump:12'])
  tap('paperJump:13',189)
  assert.equal(clicks.length,2)
  tap('paperJump:13',190)
  assert.equal(clicks.length,2)
  tap('paperJump:13',251)
  assert.equal(clicks.at(-1),'paperJump:13')
  tap('readingClose',500)
  tap('paperChoice:B',79,10)
  assert.deepEqual(clicks.slice(-2),['readingClose','paperChoice:B'])
  tap('readingClose',500)
  tap('paperSubmit',79,10)
  assert.equal(clicks.at(-1),'readingClose')
  for(const key of ['paperChoice:A','paperSubmit','paperReset']){
    tap(key,500)
    const count=clicks.length
    tap(key,233)
    assert.equal(clicks.length,count,key)
  }
})

test('home resumes the whole paper first and keeps saved drafts reachable after submission',()=>{
  const s=record()
  const {paperSections,paperSection,itemByNumber}=model
  const attempt=(key,overrides)=>({ids:paperSections.find(section=>section.key===key).ids,
    i:0,started:1,submitted:0,answers:{},...overrides})
  const links=Function('s','paperSections','paperSection','itemByNumber','btn','ic','pick',
    block('  const answeredPaper=', '  function sprintProgress(')+'\nreturn paperResumeLinks')(
      s,paperSections,paperSection,itemByNumber,(action,text)=>action+' '+text,()=>'',(action,icon,title,status)=>action+' '+title+' '+status)
  const render=()=>Object.values(links()).join('')
  assert.equal(render(),'')
  s.paper=attempt('211',{started:6,answers:{211:'draft'}})
  const full=attempt('all',{i:30})
  s.paperSessions={all:full,41:attempt('41',{started:5,answers:{41:'original draft'}})}
  assert.match(render(),/^paperStart:all <span><b>继续整卷<\/b> <small>第 31 题<\/small>/)
  assert.match(render(),/其他未交答卷 · 2 份/)
  assert.match(render(),/paperStart:211 续答加练 · 噪声调查 · 中译英 已有草稿/)
  assert.match(render(),/paperStart:41 续答模拟卷 · 中译英 已有草稿/)
  full.submitted=7
  assert.match(render(),/^paperStart:211/)
  s.paperSessions.all={ids:[31],i:0,started:8,submitted:0,answers:{},original:full}
  assert.match(render(),/^paperStart:all <span><b>继续整卷订正<\/b> <small>第 31 题<\/small>/)
  s.paperSessions.all.submitted=9
  s.paper.submitted=10
  assert.match(render(),/^paperStart:41 续答模拟卷 · 中译英$/)
  s.paperSessions[206]=attempt('206',{ids:[207,210],started:11,original:attempt('206',{submitted:4})})
  assert.match(render(),/^paperStart:206 续答加练 · 阅读 F 订正/)
  s.paper=attempt('201')
  delete s.paperSessions[41]
  assert.match(render(),/^paperStart:201/)
  assert.match(render(),/paperStart:206 续答加练 · 阅读 F 订正 第 2 题 · 已答 0 \/ 2/)
  s.paper=null
  s.paperSessions[206].submitted=12
  assert.equal(render(),'')
  s.paper={ids:[21,31],i:1,started:13,submitted:0,answers:{21:'A'}}
  assert.match(render(),/^paperStart:legacy 续答 · 旧答卷$/)
})

test('home points to the blank F summary or its first unchecked criterion without losing a retry',()=>{
  const s=record()
  const full={ids:model.paperSections[0].ids,i:30,started:1,submitted:3,answers:{}}
  s.paper={ids:[31],i:0,started:4,submitted:0,answers:{31:'B'},original:full}
  const retry=structuredClone(s.paper)
  const zeros={0:0,1:0,2:0,3:0,4:0}
  s.paperSessions={213:{ids:[213],i:0,started:2,submitted:3,answers:{213:' '},selfGrades:zeros}}
  let reset=false,focused,scrolled
  const input={focus(){focused=true},closest(){return {scrollIntoView(){scrolled=true}}}}
  const ui=Function('s','save','confirm','paperQuestion','root',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const answeredPaper=', '  function updateClock(')+
    '\nreturn {paperResumeLinks,summaryFollowUp}')(
      s,()=>{},()=>reset,()=>{},{querySelector(selector){assert.match(selector,/data-criterion="1"/);return input}})
  const before=structuredClone(s)
  assert.match(ui.paperResumeLinks().primary,/继续整卷订正.*补写总结/s)
  ui.summaryFollowUp()
  assert.deepEqual(s,before)
  reset=true
  ui.summaryFollowUp()
  assert.deepEqual(s.paperSessions.all,retry)
  assert.equal(s.paper.submitted,0)
  assert.equal(s.paper.selfGrades,undefined)
  s.paper.answers[213]='Filled in'
  s.paper.submitted=s.paper.started
  s.paper.selfGrades={0:0,2:1}
  assert.match(ui.paperResumeLinks().primary,/总结自评 · 2 \/ 5/)
  ui.summaryFollowUp()
  assert.ok(focused&&scrolled)
  s.paper.selfGrades=zeros
  assert.doesNotMatch(ui.paperResumeLinks().primary,/自评|补写/)
  assert.deepEqual(s.paperSessions.all,retry)
})

test('exam content covers each unit and keeps the existing card identifiers',()=>{
  assert.equal(words.length,194)
  assert.equal(lines.length,80)
  assert.equal(pages.length,46)
  assert.equal(core.length,19)
  assert.deepEqual(lessons.map(x=>x.unit),Array.from({length:20},(_,i)=>i+1))
  for(const lesson of lessons){
    assert.ok(words.some(x=>x.unit===lesson.unit))
    assert.ok(lines.some(x=>x.unit===lesson.unit))
    assert.ok(pages.some(x=>x.unit===lesson.unit))
    assert.match(lesson.focus,/^【自拟】/)
    assert.match(lesson.contrast,/^【自拟】/)
    assert.ok(lesson.questions.length>=4&&lesson.questions.length<=5)
    for(const question of lesson.questions){
      assert.match(question.prompt,/^【自拟】/)
      assert.match(question.why,/^【自拟】/)
      assert.equal(question.options.length,question===lesson.questions.at(-1)?4:3)
      assert.equal(new Set(question.options).size,question.options.length)
      assert.ok(question.options.every(x=>typeof x==='string'&&x.trim()))
      assert.ok(Number.isInteger(question.correct)&&question.correct>=0&&question.correct<question.options.length)
    }
  }
})

test('old exam records and new concept answers survive a JSON round trip',()=>{
  const old=record()
  delete old.concepts
  delete old.lessonRun
  assert.ok(valid(old))
  for(const lesson of lessons){
    const state=record()
    state.lessonRun={unit:lesson.unit,indices:lesson.questions.map((q,i)=>i),i:0,choices:[]}
    assert.ok(valid(state))
    for(const [index,question] of lesson.questions.entries()){
      const key='u'+lesson.unit+'q'+index
      state.concepts[key]={firstChoice:question.correct,choice:question.correct,n:1}
      state.lessonRun.choices.push(question.correct)
      assert.ok(valid(JSON.parse(JSON.stringify(state))),key+' answered')
      state.lessonRun.i++
      assert.ok(valid(JSON.parse(JSON.stringify(state))),key+' advanced')
    }
  }
})

test('exam imports reject invalid and inconsistent concept state',()=>{
  const reject=change=>{
    const state=record()
    change(state)
    assert.equal(valid(state),false)
  }
  for(const concepts of [[],42,{'u01q0':{choice:0,firstChoice:0,n:1}},
    {'u21q0':{choice:0,firstChoice:0,n:1}}, {'u1q999':{choice:0,firstChoice:0,n:1}},
    {'u1q0':{choice:3,firstChoice:0,n:1}}, {'u1q0':{choice:0,firstChoice:-1,n:1}},
    {'u1q0':{choice:0,firstChoice:0,n:0}}])reject(s=>s.concepts=concepts)
  for(const run of [{unit:21,indices:[0],i:0,choices:[]},
    {unit:1,indices:[0,0],i:0,choices:[]}, {unit:1,indices:[0],i:2,choices:[]},
    {unit:1,indices:[0],i:0,choices:[0]}, {unit:1,indices:[0],i:0,choices:[0,1]}]){
    reject(s=>s.lessonRun=run)
  }
})

test('card continuation pools remain within their selected unit',()=>{
  const state=record()
  state.run={ids:['w001'],pool:['w001','w002'],unit:1,grades:[],i:0,dir:'zh',draft:'draft',revealed:false}
  assert.ok(valid(state))
  state.run.pool=['w002']
  assert.equal(valid(state),false)
  state.run.pool=['w001','w028']
  assert.equal(valid(state),false)
  state.run.unit=0
  assert.ok(valid(state))
  state.run.pool=['l001']
  assert.equal(valid(state),false)
  delete state.run.pool
  delete state.run.unit
  assert.ok(valid(state))
})

test('answering a concept preserves its first choice and ignores duplicate submissions',()=>{
  const state=record()
  const question=lessons[0].questions[0]
  state.lessonRun={unit:1,indices:[0],i:0,choices:[]}
  let writes=0,renders=0
  const answer=Function('s','conceptAt','conceptHistory','view','save','conceptQuiz',
    block('  function answerConcept(', '  function scopePage(')+'\nreturn answerConcept')(
      state,model.conceptAt,model.conceptHistory,'concept',()=>writes++,()=>renders++)
  const wrong=(question.correct+1)%3
  answer(wrong)
  answer(question.correct)
  assert.deepEqual(state.lessonRun.choices,[wrong])
  assert.equal(state.concepts.u1q0.n,1)
  state.lessonRun.choices=[]
  answer(question.correct)
  assert.equal(state.concepts.u1q0.firstChoice,wrong)
  assert.equal(state.concepts.u1q0.choice,question.correct)
  assert.equal(state.concepts.u1q0.n,2)
  assert.equal(writes,2)
  assert.equal(renders,2)
  assert.ok(valid(state))
  const status=()=>model.conceptStatus(state.concepts.u1q0,question.correct)
  assert.equal(status(),'已订正，待复测')
  for(const [choice,label] of [[wrong,'反复答错'],[question.correct,'已订正，待复测'],[question.correct,'已连续答对两次']]){
    state.lessonRun.choices=[]
    answer(choice)
    assert.equal(status(),label)
    assert.ok(valid(JSON.parse(JSON.stringify(state))))
  }
  assert.equal(state.concepts.u1q0.firstChoice,wrong)
  assert.equal(state.concepts.u1q0.misses,2)
  state.concepts.u1q0.streak=3
  assert.equal(valid(state),false)
  const old={firstChoice:wrong,choice:question.correct,n:3}
  assert.deepEqual(model.conceptHistory(old,question.correct),{misses:1,streak:1})
})

test('mixed English practice and retries resolve answers to their original unit keys',()=>{
  const s=record()
  const advanced=model.concepts.filter(item=>item.advanced)
  assert.equal(advanced.length,20)
  s.lessonRun={unit:0,kind:'advanced',indices:advanced.map(item=>item.key),i:0,choices:[]}
  s.guidePage=128
  for(const {key,question} of advanced){
    const choice=(question.correct+1)%4
    s.concepts[key]={firstChoice:choice,choice,n:1}
    s.lessonRun.choices.push(choice)
    assert.ok(valid(JSON.parse(JSON.stringify(s))))
    s.lessonRun.i++
  }
  assert.ok(valid(s))
  const mixed={unit:0,kind:'mistakes',indices:['u1q0','u20q1'],i:0,choices:[]}
  assert.ok(valid({...s,lessonRun:mixed}))
  assert.equal(valid({...s,lessonRun:{...mixed,kind:'advanced'}}),false)
  assert.equal(valid({...s,lessonRun:{...mixed,indices:['u1q0','u1q0']}}),false)
  assert.equal(valid({...s,lessonRun:{...mixed,indices:['u21q1']}}),false)
  for(const guidePage of [0,129,1.5,'3'])assert.equal(valid({...s,guidePage}),false)
})

test('sprint progress uses completed work across active and saved sections, including a zero score',()=>{
  const s=record()
  const {sprintConcepts,sprintProgress,conceptBank}=Function('s','theme',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const answeredPaper=', '  function sprintPage(')+
    '\nreturn {sprintConcepts,sprintProgress,conceptBank}')(s,'light')
  assert.deepEqual(sprintProgress().done,[false,false,false,false,false])
  assert.deepEqual(sprintConcepts.map(key=>conceptBank.get(key).unit),[1,13,14,15,17])
  s.sprintCourses=[0,1,2]
  s.lessonRun={unit:0,kind:'sprint',indices:sprintConcepts,i:0,choices:[]}
  assert.ok(valid(s))
  assert.equal(valid({...s,sprintCourses:[0,0]}),false)
  assert.equal(valid({...s,sprintCourses:[3]}),false)
  assert.equal(valid({...s,lessonRun:{...s.lessonRun,indices:['u2q0']}}),false)
  for(const key of sprintConcepts){
    const correct=conceptBank.get(key).question.correct
    const choice=key==='u13q1'?(correct+1)%3:correct
    s.concepts[key]={firstChoice:choice,choice,n:1}
    s.lessonRun.choices.push(choice)
    s.lessonRun.i++
  }
  assert.equal(sprintProgress().wrong,1)
  const reading={ids:[206,207,208,209,210],i:0,started:1,submitted:2,answers:{206:'C',207:'A',208:'D',209:'B'}}
  s.paper={ids:[210],i:0,started:3,submitted:0,answers:{210:'B'},original:reading}
  const summary={ids:[213],i:0,started:2,submitted:3,answers:{213:' '},selfGrades:{0:0,1:0,2:0,3:0,4:0}}
  s.paperSessions={213:summary,211:{ids:[211],i:0,started:1,submitted:2,answers:{211:'Translation'}}}
  s.checked=['l002']
  s.originalDrafts={l002:{en:'Wrong direction',zh:' '}}
  assert.deepEqual(sprintProgress().done,[true,true,false,false,false])
  assert.equal(sprintProgress().grades,0,'old self-grades on a blank submission are ignored')
  s.paper.submitted=4
  summary.answers[213]='A summary.'
  s.originalDrafts.l002.zh='一份译文'
  assert.deepEqual(sprintProgress().done,[true,true,true,true,true])
  assert.equal(sprintProgress().grades,5)
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
})

test('sprint retries keep the first F paper and the original numbers of skipped questions',()=>{
  const s=record()
  const {sprintProgress,retryPaper,paperNumber}=Function('s','save','paperQuestion',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const answeredPaper=', '  function updateClock(')+
    '\nreturn {sprintProgress,retryPaper,paperNumber}')(s,()=>{},()=>{})
  const ids=[206,207,208,209,210]
  const correct=id=>model.itemByNumber[id].answer
  const first={ids,i:4,started:1,submitted:2,answers:{206:correct(206),208:correct(208),209:correct(209)}}
  const draft={ids:[213],i:0,started:5,submitted:0,answers:{213:'My draft'}}
  s.paper=structuredClone(draft)
  s.paperSessions={206:structuredClone(first)}
  assert.deepEqual(sprintProgress().missing,[207,210])
  retryPaper(s.paperSessions[206])
  assert.deepEqual(s.paper.ids,[207,210])
  assert.deepEqual(s.paperSessions[213],draft)
  s.paper.answers[207]=correct(207)
  s.paper.submitted=Date.now()
  retryPaper(s.paper)
  assert.deepEqual(s.paper.ids,[210])
  assert.equal(paperNumber(s.paper,210),5)
  assert.deepEqual(sprintProgress().missing,[210])
  assert.equal(sprintProgress().read,4)
  s.paper.answers[210]=correct(210)
  assert.equal(sprintProgress().done[2],false)
  s.paper.submitted=Date.now()
  assert.equal(sprintProgress().done[2],true)
  assert.deepEqual(s.paper.original,first)
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
})

test('exam quick recall covers every unit without marking any question answered',()=>{
  const s=record()
  const before=structuredClone(s)
  let html
  const show=Function('s','paint',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  function recallPage(', '  function unitPage(')+
    'let view,recallFrom;return recallPage')(s,markup=>{html=markup})
  show()
  assert.equal((html.match(/<details /g)||[]).length,20)
  for(const lesson of lessons)assert.ok(html.includes('data-x="recallUnit:'+lesson.unit+'"'))
  assert.match(html,/Background → Problem → Method → Result → Conclusion/)
  assert.match(html,/Establishing a territory → Reviewing previous related research → Establishing a niche → Occupying the niche/)
  assert.deepEqual(s,before)
})

test('paper A separates missing writing from objective retries and warns before revealing shared answers',()=>{
  const s=record()
  let html='',prompt='',accept=false
  const ui=Function('s','paint','save','root','confirm',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const letter=', '  function guideHome(')+
    'let view="paperItem";return {paperSheet,paperAction,paperWarning}')(
      s,markup=>{html=markup},()=>{},{querySelector:()=>null},message=>{prompt=message;return accept})
  const ids=model.paperSections[0].ids
  const answers=Object.fromEntries(model.paper.questions.map(q=>[q.id,q.answer]))
  const full={ids,i:40,started:1,submitted:0,answers}
  s.paperSessions={all:full}
  s.paper={ids:[43],i:0,started:2,submitted:0,answers:{}}
  const before=structuredClone(s)
  ui.paperAction('paperSubmit')
  assert.match(prompt,/还有 1 题未作答.*整卷还没交/)
  assert.match(prompt,/^A 卷分项 · 英文总结/)
  assert.deepEqual(s,before)
  accept=true
  ui.paperAction('paperSubmit')
  assert.match(html,/提前看到整卷答案/)
  assert.match(html,/A 卷分项 ·<\/span> <span>英文总结<\/span><span> · 已交卷/)
  assert.doesNotMatch(html,/Students modeled/)
  assert.deepEqual(full,before.paperSessions.all)
  assert.equal(ui.paperWarning({ids:[213]}),'')
  assert.ok(ui.paperWarning({ids:[31,32,33,34,35]}))
  s.paper={ids:[31,32,33,34,35],i:2,started:2,submitted:0,answers:{}}
  ui.paperSheet()
  assert.match(html,/A 卷分项 ·<\/span> <span>阅读 C<\/span><span> · 答题卡/)
  ui.paperAction('paperSubmit')
  assert.match(prompt,/^A 卷分项 · 阅读 C/)
  assert.match(html,/A 卷分项 ·<\/span> <span>阅读 C<\/span><span> · 已交卷/)
  assert.deepEqual(full,before.paperSessions.all)
  s.paper=full
  s.paperSessions={}
  full.answers[42]='  '
  ui.paperAction('paperSubmit')
  assert.match(prompt,/还有 3 题未作答/)
  assert.match(prompt,/^模拟卷 A · 整卷/)
  assert.match(html,/模拟卷 A ·<\/span> <span>整卷<\/span><span> · 已交卷/)
  assert.doesNotMatch(prompt,/整卷还没交/)
  assert.match(html,/客观题答对 40 \/ 40/)
  assert.match(html,/主观题漏答 3 题（第 41、42、43 题）/)
  assert.match(html,/paperStart:41[^>]*>补练第 41 题 · 中译英/)
  s.paperSessions[41]={ids:[41],i:0,started:2,submitted:0,answers:{41:'Existing draft'}}
  s.paperSessions[43]={ids:[43],i:0,started:2,submitted:3,answers:{43:'Already submitted'}}
  ui.paperSheet()
  assert.match(html,/paperStart:41[^>]*>续写第 41 题 · 中译英/)
  assert.match(html,/paperStart:43[^>]*>查看第 43 题 · 英文总结/)
  assert.doesNotMatch(html,/paperStart:retry/)
  assert.equal(ui.paperWarning({ids:[43]}),'')
  delete full.answers[29]
  full.answers[42]='译文'
  ui.paperSheet()
  assert.match(html.replace(/<[^>]+>/g,''),/客观题答错 0 题 · 漏答 1 题（第 29 题）/)
  assert.match(html,/主观题漏答 2 题（第 41、43 题）/)
  assert.match(html,/重做客观错漏 1 题/)
  full.answers[41]='draft'
  full.answers[43]='summary'
  ui.paperSheet()
  assert.match(html,/主观题已答 3 题/)
})

function largeDraftStore(){
  const primary='case:exam'
  const old=record()
  old.originalDrafts=Object.fromEntries(pages.slice(0,20).map(p=>[p.id,{en:'a'.repeat(2000),zh:'译'.repeat(2000)}]))
  old.lastOriginal=pages[0].id
  old.paper={ids:[213],i:0,started:1,submitted:0,answers:{213:'preceding draft'}}
  const data=new Map([[primary,JSON.stringify(old)]])
  const writes=[]
  const storage={
    getItem:key=>data.get(key)??null,
    setItem(key,value){writes.push([key,value]);data.set(key,value)},
    removeItem:key=>data.delete(key),
  }
  const env={crypto:{randomUUID:()=>String(writes.length)}}
  const bind=Function('storageKey','localStorage','globalThis','record','valid','draftDirections','draftModes','pages','itemByNumber','paperSection','capture','paperSections',
    block('  function setTranslationDraft(', '  const root=')+
    `let s=record(),raw=null,writable=true,notice='',view='home';
    let onInput
    const safe=()=>true,endWrite=message=>{writable=false;notice=message},
      toast=message=>{notice=message},host={dataset:{}},dialog={open:true,addEventListener(type,fn){if(type==='input')onInput=fn}},
      home=()=>{},confirm=()=>true,$=selector=>selector==='article'?{prepend(){}}:null,document={createElement:()=>({
        click(){},remove(){},setAttribute(){}
      })},root={append(){}},URL={createObjectURL:blob=>{capture(blob);return 'blob:exam'}},setTimeout=()=>{},
      displayedPaper=()=>s.paper,paperQuestion=()=>{view='paperItem'},paperSheet=()=>{view='paperSheet'},
      answeredPaper=(run,id)=>!!run.answers[id]?.trim(),summaryDraftStatus=()=>null,paperWarning=()=>'';`+
    block('  const draftKey=', '  function warn(')+
    block('  try{\n    raw=localStorage', '  function stopAudio(')+
    block('  function download(', '  function action(')+
    block('  const wordCount=', '\n')+'\n'+
    block('  function paperScope(', '  function guideHome(')+
    block("  dialog.addEventListener('input'", "  dialog.addEventListener('change'")+
    `return {read:()=>s,notice:()=>notice,edit(draft){assertDraft(draft);save(draft)},save,download,restore,paperAction,
      inputPaper(value){view='paperItem';onInput({target:{id:'paperDraft',value}})}};`+
    'function assertDraft(draft){if(!replayDraft(s,draft))throw Error("invalid test edit")}')
  const modes={first:{key:'originalDrafts'},retry:{key:'retryDrafts'},verify:{key:'verifyDrafts'}}
  const open=(capture=()=>{})=>bind(primary,storage,env,record,valid,{en:'中译英',zh:'英译中'},modes,pages,model.itemByNumber,model.paperSection,capture,model.paperSections)
  const paper=text=>({kind:'paper',id:213,text})
  return {primary,old,data,writes,storage,env,open,paper}
}

test('concept review shows the selected option and correct answer before the original prompt',()=>{
  const review=Function('units','esc','lessonText','ic','btn',
    block('  const letter=', '\n')+'\n'+block('  function conceptReview(', '  function conceptQuiz(')+'return conceptReview')(
    ['', '总论'],model.esc,model.esc,()=>'',(key,label)=>'<button data-x="'+key+'">'+label+'</button>')
  const item={unit:1,question:{prompt:'原题',options:['一次文献 & 一次文献','一次文献、二次文献'],correct:1,why:'同刊不等于同层'}}
  const result=review(item,0,{indices:[0,1],choices:[0,1]})
  assert.match(result,/你选 A · <strong>正确 B<\/strong>/)
  assert.match(result,/正确答案 B · 一次文献、二次文献/)
  assert.match(result,/你的答案 A · 一次文献 &amp; 一次文献/)
  assert.match(result,/data-x="conceptUnit:1">看 U1 · 总论要点/)
  assert.match(result,/data-x="conceptRetryGroup">重做本组错题/)
  assert.ok(result.indexOf('同刊不等于同层')<result.indexOf('原题'))
  const recheck=review(item,0,{indices:[0],choices:[1]})
  assert.match(recheck,/<details class="" open>/)
  assert.match(recheck,/你选对了 B · 一次文献、二次文献/)
  assert.doesNotMatch(recheck,/你的答案|待订正|conceptUnit|conceptRetryGroup/)
})

test('returning from concept notes reuses the result, opened items and current link',()=>{
  const previous=new Set(['returned']),classes=new Set(),state={lessonRun:{unit:0}}
  const article={classList:{add:name=>classes.add(name)},querySelector:()=>({
    classList:{remove:name=>previous.delete(name)}
  })}
  let focused=false,scrolled=false,restored,header=0
  const link={
    classList:{add:name=>previous.add(name)},
    focus:options=>{assert.deepEqual(options,{preventScroll:true});focused=true},
    getBoundingClientRect:()=>({top:200,bottom:250}),
    scrollIntoView:()=>{scrolled=true}
  }
  const pane={scrollTop:513,replaceChildren:node=>{restored=node},
    getBoundingClientRect:()=>({top:54,bottom:844})}
  const route=Function('s','pane','$','shell',`
    let conceptReturn,view='concept',activeUnit=0
    function unitPage(unit){view='unit';activeUnit=unit;pane.scrollTop=0}
    ${block('  function openConceptUnit(', '  function conceptReview(')}
    return {openConceptUnit,returnToConcept,get view(){return view},get activeUnit(){return activeUnit}}
  `)(state,pane,()=>article,()=>header++)
  route.openConceptUnit(13,link)
  assert.equal(previous.size,0)
  assert.equal(route.view,'unit')
  assert.equal(route.activeUnit,13)
  route.returnToConcept()
  assert.equal(route.view,'concept')
  assert.equal(route.activeUnit,0)
  assert.equal(pane.scrollTop,513)
  assert.equal(restored,article)
  assert.ok(classes.has('noEntry'))
  assert.ok(previous.has('returned'))
  assert.ok(focused)
  assert.equal(scrolled,false)
  assert.equal(header,1)
})

test('import identifies a submitted mock and an older draft even with the same number of papers',()=>{
  const summarize=Function('paperSection','paperSections',
    block('  const wordCount=', '\n')+'\n'+block('  const answeredPaper=', '\n')+'\n'+block('  function paperScope(', '  function paperAction(')+
    block('  function importPapers(', '  async function restore(')+'return importPapers')(model.paperSection,model.paperSections)
  const mock={ids:model.paperSections[0].ids,started:1700000000000,submitted:0,answers:{43:'draft '.repeat(84)}}
  assert.match(summarize({paper:mock})[0],/模拟卷 A · 整卷\n未交卷 · 已答 1\/43 · 总结 84 词\n开卷于 .*2023/)
  const submitted={...mock,submitted:mock.started+7200000,answers:{43:'final '.repeat(91)}}
  const result=summarize({paper:{ids:[213],started:mock.started,submitted:0,answers:{}},paperSessions:{all:submitted}})
  assert.match(result[0],/模拟卷 A · 整卷\n已交卷 · 已答 1\/43 · 总结 91 词\n交卷于 .*2023/)
  assert.match(result[1],/视频实验 · 英文总结\n未交卷 · 已答 0\/1 · 总结 0 词/)
  assert.doesNotMatch(result.join('\n'),/draft|final/)
})

test('large stores keep each input recoverable without rewriting the base snapshot',async()=>{
  const {primary,old,data,writes,storage,env,open,paper}=largeDraftStore()
  const first=open()
  first.edit(paper('initial replacement'))
  assert.equal(writes.at(-1)[0],primary)
  assert.equal(open().read().paper.answers[213],'initial replacement')
  const stale=open()
  first.edit(paper('complete replacement'))
  assert.notEqual(writes.at(-1)[0],primary)
  assert.ok(writes.at(-1)[1].length<100)
  assert.equal(open().read().paper.answers[213],'complete replacement')
  stale.edit(paper('attempted overwrite'))
  assert.match(stale.notice(),/另一页/)
  const second=open()
  const translation=text=>({kind:'translation',mode:'verify',id:old.lastOriginal,dir:'zh',text})
  second.edit(translation('另一份复测'))
  assert.equal(data.size,1)
  second.edit(translation('最终复测'))
  const reopened=open()
  assert.equal(reopened.read().verifyDrafts[old.lastOriginal].zh,'最终复测')
  assert.equal(reopened.read().paper.answers[213],'complete replacement')
  assert.deepEqual(reopened.read().originalDrafts,old.originalDrafts)
  reopened.edit(translation(''))
  assert.deepEqual(open().read().verifyDrafts,{})
  const beforeFailure=storage.setItem
  storage.setItem=()=>{throw Error('quota')}
  reopened.edit(translation('only in memory'))
  assert.match(reopened.notice(),/未能保存/)
  assert.deepEqual(open().read().verifyDrafts,{})
  storage.setItem=beforeFailure
  await open().restore(new Blob([JSON.stringify({book:'yaji-est-1',data:old})]))
  assert.equal(data.size,1)
  assert.deepEqual(JSON.parse(data.get(primary)),old)
  // A side write for an obsolete snapshot cannot replace a newly imported answer.
  const concurrent=open()
  concurrent.edit(paper('new base'))
  const obsolete=JSON.parse(data.get(primary)).revision
  const readBefore=storage.getItem
  let switchOnSide=false
  storage.getItem=key=>{
    const value=readBefore(key)
    if(switchOnSide&&key===primary+':draft:'+obsolete){
      switchOnSide=false
      data.set(primary,JSON.stringify(old))
    }
    return value
  }
  switchOnSide=true
  concurrent.edit(paper('late write'))
  assert.match(concurrent.notice(),/另一页/)
  assert.ok(!data.has(primary+':draft:'+obsolete))
  assert.equal(open().read().paper.answers[213],'preceding draft')
  storage.getItem=readBefore
  // Cleanup failure after commit leaves an ignored predecessor, not a lost input.
  const resumed=open()
  resumed.edit(paper('latest base'))
  resumed.edit(paper('latest side draft'))
  const removeBefore=storage.removeItem
  storage.removeItem=()=>{throw Error('interrupted cleanup')}
  resumed.save()
  assert.equal(open().read().paper.answers[213],'latest side draft')
  storage.removeItem=removeBefore
  const corrupt=open()
  corrupt.edit(paper('before corruption'))
  const revision=JSON.parse(data.get(primary)).revision
  data.set(primary+':draft:'+revision,'{')
  assert.match(open().notice(),/不可读/)
  data.delete(primary+':draft:'+revision)
  // Browsers without UUID support retain the original atomic whole-record writes.
  env.crypto={}
  const fallback=open()
  fallback.edit(paper('fallback one'))
  fallback.edit(paper('fallback two'))
  assert.equal(JSON.parse(data.get(primary)).v,1)
  assert.equal(open().read().paper.answers[213],'fallback two')
})

test('recovery copies validate the base and replay only compatible active text',()=>{
  const {old,paper}=largeDraftStore()
  const recover=Function('valid','itemByNumber','draftModes','pages','draftDirections',
    block('  function setTranslationDraft(', '  const root=')+
    block('  function recoverState(', '  function setReceipt(')+'return recoverState')(
    valid,model.itemByNumber,{first:{key:'originalDrafts'}},pages,{en:'中译英'})
  const data=JSON.stringify(old)
  const snapshot=JSON.stringify({v:2,revision:'base',data:old})
  const edit=draft=>({time:123,draft:JSON.stringify(draft)})
  assert.deepEqual(recover(data,{time:123,draft:null}),old)
  assert.equal(recover(data,edit(paper('unrelated'))),null)
  assert.equal(recover('{"v":2}',edit(paper('bad base'))),null)
  assert.equal(recover(snapshot,edit({...paper('wrong question'),id:43})),null)
  assert.equal(recover(snapshot,edit(paper('restored'))).paper.answers[213],'restored')
  assert.equal(recover(snapshot,edit(paper(''))).paper.answers[213],'')
  const draft={kind:'translation',mode:'first',id:old.lastOriginal,dir:'en',text:'corrected'}
  assert.equal(recover(snapshot,edit(draft)).originalDrafts[draft.id].en,'corrected')
  assert.equal(recover(snapshot,edit({...draft,text:''})).originalDrafts[draft.id]?.en,undefined)
})

test('recovery receipts follow the latest transaction and reject a competing copy',()=>{
  const transactions=[],receipts=[]
  const alert={}
  let durability='strict'
  const db={
    close(){},
    transaction(name,mode,options){
      assert.deepEqual([name,mode,options.durability],['copies','readwrite','strict'])
      const read={},writes=[]
      const tx={read,writes,durability,abort(){this.onabort?.()},objectStore(){
        return {get:()=>read,put:(data,key)=>writes.push([data,key])}
      }}
      transactions.push(tx)
      return tx
    }
  }
  const bind=Function('db','setReceipt','$',`
    let checkpoint,raw='base',draftRaw=null,writable=true
    const storageKey='guest',dialog={addEventListener(){}}
    ${block('  const receiptField=', '  function recoveryPreview(')}
    trackCopies({db})
    return text=>{draftRaw=text;checkpoint({kind:'paper',id:43})}
  `)
  const open=()=>bind(db,text=>receipts.push(text),()=>alert)
  const edit=open()
  edit(null)
  edit('second')
  const [first,second]=transactions
  assert.equal(first.writes.length,2)
  assert.equal(first.writes[1][0].last.id,43)
  assert.equal(second.writes.length,1)
  first.read.onsuccess()
  first.oncomplete()
  assert.equal(receipts.at(-1),'正在保存…')
  second.read.result=first.writes[1][0]
  second.read.onsuccess()
  second.oncomplete()
  assert.equal(receipts.at(-1),'已保存到本机')
  edit('third')
  const last=transactions.at(-1)
  last.read.result={token:'another window'}
  last.read.onsuccess()
  assert.match(receipts.at(-1),/副本未更新/)
  assert.match(alert.textContent,/恢复副本未更新/)
  durability='relaxed'
  open()('unsupported')
  assert.equal(transactions.at(-1).writes.length,0)
  assert.match(receipts.at(-1),/副本未更新/)
})

test('receipts identify the edited field and navigation transactions preserve loaded labels',()=>{
  const fields=['original-en','original-zh','paperDraft'].map(saveFor=>({dataset:{saveFor}}))
  const save=Function('root',`
    ${block('  function setReceipt(', '  function trackCopies(')}
    return draft=>setReceipt('saved',receiptField(draft))
  `)({querySelectorAll:()=>fields})
  const statuses=()=>fields.map(field=>field.textContent)
  save({kind:'translation',dir:'zh'})
  assert.deepEqual(statuses(),['','saved',''])
  save({kind:'paper',id:43})
  assert.deepEqual(statuses(),['','','saved'])
  // Navigation renders a new field before its snapshot transaction completes.
  fields[2].textContent='已载入草稿'
  save()
  assert.deepEqual(statuses(),['','','已载入草稿'])
})

test('a snapshot cannot replace an input that committed while it was serializing',()=>{
  const {open,paper}=largeDraftStore()
  const writer=open()
  writer.edit(paper('base'))
  writer.edit(paper('first small draft'))
  const stale=open()
  const state={...stale.read()}
  stale.read().toJSON=()=>{
    writer.edit(paper('newest draft from another tab'))
    return state
  }
  stale.save()
  assert.match(stale.notice(),/另一页/)
  assert.equal(open().read().paper.answers[213],'newest draft from another tab')
})

test('paper input, navigation and submission retain the latest text and persisted empty answers',()=>{
  const {primary,old,data,writes,open}=largeDraftStore()
  old.paper.ids=model.paperSections.find(section=>section.key==='all').ids
  old.paper.i=40
  old.paper.answers={}
  data.set(primary,JSON.stringify(old))
  const tab=open()
  tab.inputPaper('answer 41, first input')
  tab.inputPaper('answer 41, final input')
  assert.notEqual(writes.at(-1)[0],primary)
  tab.paperAction('paperJump','41')
  assert.deepEqual([...data.keys()],[primary])
  assert.equal(open().read().paper.i,41)
  assert.equal(open().read().paper.answers[41],'answer 41, final input')
  tab.inputPaper('answer 42, then erase')
  tab.inputPaper('')
  assert.notEqual(writes.at(-1)[0],primary)
  assert.equal(open().read().paper.answers[42],'')
  tab.paperAction('paperSubmit')
  assert.equal(JSON.parse(data.get(primary)).v,1)
  assert.deepEqual([...data.keys()],[primary])
  const submitted=open().read().paper
  assert.ok(submitted.submitted)
  assert.deepEqual(submitted.answers,{41:'answer 41, final input',42:''})
})

test('export includes the active draft in a v1 backup and restore replaces the base and side together',async()=>{
  const {primary,old,data,storage,open,paper}=largeDraftStore()
  let exported
  const tab=open(blob=>{exported=blob})
  const id=old.lastOriginal
  const translation=(mode,dir,text)=>({kind:'translation',mode,id,dir,text})
  tab.edit(paper('paper base'))
  tab.edit(paper('paper side'))
  tab.edit(translation('retry','en','English draft'))
  tab.edit(translation('retry','en','English replacement'))
  tab.edit(translation('retry','zh','中文初始'))
  tab.edit(translation('retry','zh',''))
  tab.edit(translation('verify','zh','复测初始'))
  tab.edit(translation('verify','zh','复测末稿'))
  tab.download()
  const backup=JSON.parse(await exported.text())
  assert.equal(backup.book,'yaji-est-1')
  assert.equal(backup.data.v,1)
  assert.ok(valid(backup.data))
  assert.equal(backup.data.paper.answers[213],'paper side')
  assert.deepEqual(backup.data.originalDrafts,old.originalDrafts)
  assert.deepEqual(backup.data.retryDrafts,{[id]:{en:'English replacement'}})
  assert.deepEqual(backup.data.verifyDrafts,{[id]:{zh:'复测末稿'}})

  const stale=open()
  tab.edit(translation('verify','zh','保存较晚的复测'))
  const imported={...old,paper:null}
  const file=new Blob([JSON.stringify({book:'yaji-est-1',data:imported})])
  await stale.restore(file)
  assert.match(stale.notice(),/另一页/)
  assert.equal(open().read().verifyDrafts[id].zh,'保存较晚的复测')
  const restoring=open()
  const primaryBefore=data.get(primary)
  const setBefore=storage.setItem
  storage.setItem=()=>{throw Error('quota')}
  await restoring.restore(file)
  assert.match(restoring.notice(),/原进度保留/)
  assert.equal(data.get(primary),primaryBefore)
  assert.equal(open().read().verifyDrafts[id].zh,'保存较晚的复测')
  storage.setItem=setBefore
  await restoring.restore(file)
  assert.deepEqual(open().read(),imported)
  assert.deepEqual([...data.keys()],[primary])
})

test('homepage captions read v1 and v2 for the current owner without reading draft text',()=>{
  const app=readFileSync(new URL('../app.js',import.meta.url),'utf8')
  const caption=Function('examOwner','location','localStorage',
    app.slice(app.indexOf('function examKey('),app.indexOf('function examEntry('))+'return examCaption')
  let owner='guest',raw,reads=[]
  const show=caption(()=>owner,{pathname:'/review'},{getItem(key){reads.push(key);return raw}})
  const data=record()
  for(const [id,expected] of [[41,'模拟卷 A · 续练第 41 题'],[206,'阅读 F · 续练第 1 题'],
    [213,'继续阅读 F · 英文总结'],[218,'阅读 G · 续练第 5 题'],[320,'单选诊断 · 续练第 20 题']]){
    data.paper={ids:[id],i:0,started:1,submitted:0,answers:{[id]:'private answer'}}
    for(const stored of [data,{v:2,revision:'rev1',data}]){
      raw=JSON.stringify(stored)
      reads=[]
      assert.equal(show(),expected)
      assert.deepEqual(reads,['yaji-est:1:/review:guest'])
    }
  }
  data.courseDraft={source:1,index:-1,prompt:'private course prompt',answer:'private course answer'}
  raw=JSON.stringify(data)
  assert.equal(show(),'单选诊断 · 续练第 20 题')
  data.resumeCourse=true
  raw=JSON.stringify({v:2,revision:'course',data})
  reads=[]
  assert.equal(show(),'继续编辑错题')
  assert.deepEqual(reads,['yaji-est:1:/review:guest'])
  raw='{'
  assert.equal(show(),'5 分钟辨析 · U1–20 · 模拟卷')
  owner=null
  reads=[]
  assert.equal(show(),'5 分钟辨析 · U1–20 · 模拟卷')
  assert.deepEqual(reads,[])
})

test('summary guidance covers both tasks and warns without blocking short or long drafts',()=>{
  const s=record()
  let html='',prompt='',accept=false
  const ui=Function('s','paint','save','root','confirm',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const letter=', '  function guideHome(')+
    'let view="paperItem";return {paperSheet,paperAction,summaryDraftStatus}')(
      s,markup=>{html=markup},()=>{},{querySelector:()=>null},message=>{prompt=message;return accept})
  for(const id of [43,213]){
    const r=s.paper={ids:[id],i:0,started:1,submitted:0,answers:{}}
    assert.equal(ui.summaryDraftStatus(r),null)
    for(const [count,label] of [[35,'还差 45 词'],[79,'还差 1 词'],[80,'篇幅达标'],[100,'篇幅达标'],[101,'超出 1 词']]){
      r.answers[id]='word '.repeat(count)
      ui.paperSheet()
      assert.ok(html.includes(label))
      accept=false
      ui.paperAction('paperSubmit')
      assert.equal(prompt.includes('80–100'),count<80||count>100)
      assert.equal(r.submitted,0)
    }
    accept=true
    ui.paperAction('paperSubmit')
    assert.ok(r.submitted)
    assert.equal(r.answers[id],'word '.repeat(101))
  }
  assert.equal(ui.summaryDraftStatus({ids:[41],answers:{41:'A translation.'}}),null)
})

test('diagnostic uses independent questions and only exposes unit and page guidance after submission',()=>{
  const section=model.paperSections.find(({key})=>key==='diagnostic')
  const questions=section.ids.map(id=>model.itemByNumber[id])
  assert.deepEqual(questions.map(q=>q.unit),Array.from({length:20},(_,i)=>i+1))
  const stems=new Set([...model.paper.questions,...model.supplement.questions].map(q=>q.stem))
  for(const q of questions){
    assert.ok(!stems.has(q.stem))
    assert.equal(new Set(q.options).size,4)
    assert.match(q.answer,/^[A-D]$/)
    assert.ok(q.guidePages.every(page=>model.guide.pages.some(entry=>entry.page===page&&entry.unit===q.unit)))
  }
  const full={ids:model.paperSections[0].ids,i:41,started:1,submitted:0,answers:{42:'Timed draft'}}
  const s={...record(),paperSessions:{all:full},paper:{ids:section.ids,i:0,started:2,submitted:0,answers:{302:'A'}}}
  let html='',prompt=''
  const ui=Function('s','paint','save','root','confirm',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  const letter=', '  function guideHome(')+
    'let view="paperItem";return {paperQuestion,paperSheet,paperAction,retryPaper}')(
      s,markup=>{html=markup},()=>{},{querySelector:()=>null},message=>{prompt=message;return true})
  ui.paperQuestion()
  assert.match(html,/第 1 \/ 20 题/)
  assert.doesNotMatch(html,/正确答案|diagnosticGuide|diagnosticUnit/)
  ui.paperAction('paperSubmit')
  assert.match(prompt,/还有 19 题未作答/)
  assert.doesNotMatch(prompt,/整卷还没交/)
  assert.match(html,/1<small>未答/)
  assert.match(html,/2<small>错题/)
  assert.match(html,/建议复习 · 20 个单元/)
  assert.match(html,/U2 · 期刊/)
  ui.paperAction('paperJump','0')
  assert.match(html,/正确答案 B/)
  assert.match(html,/diagnosticUnit:0[^>]*>去 U1 复习/)
  assert.match(html,/diagnosticGuide:0:5[^>]*>看 P5 导读/)
  ui.retryPaper(s.paper)
  assert.equal(model.paperSection(s.paper),'diagnostic')
  assert.equal(s.paperSessions.all,full)
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
})

test('a complete but incorrect F paper offers a retry, and inspecting the original never overwrites the retry',()=>{
  const s=record()
  const ids=[206,207,208,209,210]
  const answers=Object.fromEntries(ids.map(id=>[id,model.itemByNumber[id].answer]))
  answers[207]=answers[207]==='A'?'B':'A'
  s.paper={ids,i:4,started:1,submitted:2,answers}
  let html=''
  const ui=Function('s','paint','save','root',
    source.slice(source.indexOf('  const words'),source.indexOf('  const root='))+
    block('  function conceptRecheck(', '  function startConcept(')+
    block('  const letter=', '  function guideHome(')+
    'let view="sprint",fromSprint=false;return {sprintPage,retryPaper,paperSheet,paperAction}')(
      s,markup=>{html=markup},()=>{},{querySelector:()=>null})
  ui.sprintPage()
  assert.match(html,/第 2 题答错/)
  assert.match(html,/sprintOpen:retryReading/)
  assert.doesNotMatch(html,/题漏答/)
  ui.retryPaper(s.paper)
  s.paper.answers[207]=model.itemByNumber[207].answer
  for(const submitted of [0,Date.now()]){
    s.paper.submitted=submitted
    const before=structuredClone(s)
    ui.paperSheet(s.paper.original)
    assert.match(html,/答对 4 \/ 5/)
    assert.doesNotMatch(html,/paperStart:retry/)
    ui.paperAction('paperJump','1')
    assert.ok(html.includes('首卷 '+answers[207]+' · 正确答案'))
    ui.paperAction('paperJump','3')
    ui.paperAction('paperResult')
    ui.paperAction('paperResume')
    assert.match(html,submitted?/答对 1 \/ 1/:/订正 · 课外加练/)
    assert.deepEqual(s,before)
  }
  ui.sprintPage()
  assert.doesNotMatch(html,/sprintOpen:retryReading/)
  assert.ok(valid(s))
})

test('unit card sets and wrong-answer retries retain their continuation scope',()=>{
  const state=record()
  const pool=words.filter(x=>x.unit===1)
  const start=Function('s','view','activeUnit','current','confirm','markFor','save','quiz','toast',
    'let fromList=false;\n'+block('  function start(', '  // The answer')+'\nreturn start')(
      state,'unit',1,()=>false,()=>true,x=>state.marks[x.id],()=>{},()=>{},()=>{})
  start(pool)
  assert.equal(state.run.unit,1)
  assert.equal(state.run.ids.length,10)
  assert.deepEqual(state.run.pool,pool.map(x=>x.id))
  assert.ok(valid(state))
  start([pool[0]],false,'zh',1,pool)
  assert.deepEqual(state.run.ids,[pool[0].id])
  assert.deepEqual(state.run.pool,pool.map(x=>x.id))
  const continuation=Function('s','byId',block('  function continuation(', '  function done(')+'\nreturn continuation')(state,byId)
  assert.deepEqual(continuation(),pool)
  assert.ok(valid(state))
})

test('printed page guide, translation checkboxes and paper evidence align',()=>{
  const {guide,paper,paperItems}=model
  assert.equal(lessons.flatMap(l=>l.questions).length,85)
  assert.deepEqual(guide.pages.map(p=>p.page),Array.from({length:128},(_,i)=>i+1))
  assert.equal(guide.translations.length,pages.length)
  for(const p of guide.pages)assert.ok(p.answer&&p.note&&p.question&&Array.isArray(p.terms))
  for(const t of guide.translations){
    const ref=pages[t.id-1]
    assert.equal(ref.id,'l'+String(t.id).padStart(3,'0'))
    assert.equal(ref.page,'P'+t.page)
    assert.equal(ref.round,t.round)
  }
  assert.deepEqual(paperItems.map(q=>q.id),Array.from({length:43},(_,i)=>i+1))
  assert.equal(paper.questions.filter(q=>!q.passage).length,20)
  assert.equal(paper.passages.length,4)
  for(const q of paper.questions){
    assert.ok(q.options.length===4&&/^[A-D]$/.test(q.answer)&&q.explanation)
    if(q.passage){
      const p=paper.passages.find(p=>p.id===q.passage)
      assert.ok(q.evidence.length&&q.evidence.every(e=>q.paragraphs.some(n=>p.paragraphs[n-1].includes(e))),q.id+' evidence')
    }
  }
})

test('each translation hint quotes its own exercise and spelling alternatives are card-specific',()=>{
  for(const line of lines){
    const checks=model.translationChecks[line.id]
    assert.ok(checks.length>0)
    for(const [cue,meaning] of checks)assert.ok(line.en.includes(cue)&&meaning,line.id+' '+cue)
  }
  for(const w of words){
    for(const v of w.variants)assert.ok(v.trim()&&model.match(w,v))
  }
  assert.ok(model.match(byId.w055,"master's thesis"))
  assert.equal(model.match(byId.w055,'masters thesis'),false)
  assert.equal(model.match(byId.w117,'methods'),false)
  assert.equal(model.match(byId.w141,'method'),false)
})

test('textbook drafts preserve direction, separate same-page passages and import independently of completion',()=>{
  const s=record()
  s.originalDrafts=Object.fromEntries(pages.map(x=>[x.id,{zh:'译文 '+x.id,en:'\n<draft> & '+x.id}]))
  s.lastOriginal='l046'
  const copy=JSON.parse(JSON.stringify(s))
  assert.ok(valid(copy))
  assert.deepEqual(copy,s)
  assert.deepEqual(copy.checked,[])
  assert.notEqual(copy.originalDrafts.l002.en,copy.originalDrafts.l003.en)
  for(const originalDrafts of [[],null,{l047:{}},{w001:{}},{l002:[]},{l003:{other:'X'}},
    {l003:{en:2}},{l003:{zh:'写'.repeat(2001)}}])assert.equal(valid({...s,originalDrafts}),false)
  assert.equal(valid({...s,lastOriginal:'l047'}),false)
  s.retryDrafts={l002:{en:'English retry',zh:'中文重译'}}
  s.draftIssues={l002:['scope','tone'],l003:['number']}
  const restored=JSON.parse(JSON.stringify(s))
  assert.ok(valid(restored))
  assert.equal(restored.originalDrafts.l002.zh,'译文 l002')
  assert.equal(restored.retryDrafts.l002.zh,'中文重译')
  assert.deepEqual(restored.checked,[])
  for(const retryDrafts of [null,{l047:{}},{l002:{other:'test'}},{l002:{zh:'文'.repeat(2001)}}]){
    assert.equal(valid({...restored,retryDrafts}),false)
  }
  for(const draftIssues of [null,{l001:'scope'},{l001:['scope','scope']},{l001:['constructor']},{w001:['subject']}]){
    assert.equal(valid({...restored,draftIssues}),false)
  }
  restored.verifyDrafts={l002:{en:'Independent verification',zh:'复测译稿'}}
  restored.draftIssues.l002.push('en:scope','zh:scope')
  assert.ok(valid(JSON.parse(JSON.stringify(restored))))
  for(const key of ['xx:number','en:','zh:constructor','zh:scope']){
    assert.equal(valid({...restored,draftIssues:{l002:['zh:scope',key]}}),false)
  }
  for(const verifyDrafts of [null,{l047:{}},{l002:{other:'test'}},{l002:{en:'x'.repeat(2001)}}]){
    assert.equal(valid({...restored,verifyDrafts}),false)
  }
})

test('only submitted readings mark exact evidence, keeping the same passage open',()=>{
  const {passages,itemByNumber,esc}=model
  const panel=Function('passages','esc','btn','$',block('  function readingPanel(', '  function gradeSummary(')+'\nreturn readingPanel')(
    passages,esc,()=>'',()=>({open:true,dataset:{passage:'C'}}))
  for(const q of Object.values(itemByNumber).filter(x=>x.passage&&x.options)){
    const unanswered=panel(q,false)
    assert.equal(unanswered.includes('<mark>'),false)
    assert.equal(unanswered.includes(' open>'),q.passage==='C')
    const reviewed=panel(q,true)
    for(const quote of q.evidence)assert.ok(reviewed.includes('<mark>'+esc(quote)+'</mark>'),String(q.id))
  }
})

test('paper imports preserve written answers and retry history and reject invalid state',()=>{
  const s=record()
  const full={ids:model.paperItems.map(q=>q.id),i:42,answers:{1:'B',43:'Draft'},started:100,submitted:200}
  s.paper=full
  assert.ok(valid(s))
  const retry={ids:[1],i:0,answers:{1:'A'},started:300,submitted:0,original:full}
  s.paper=retry
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
  for(const change of [{i:-1},{i:1},{ids:[]},{ids:[1,1]},{answers:{1:'E'}},{answers:{2:'A'}},
    {ids:[43],answers:{43:'x'.repeat(6001)}},{answers:{'01':'A'}},{submitted:299},{original:retry}]){
    s.paper={...retry,...change}
    assert.equal(valid(s),false)
  }
})

test('reading G uses its own started time across navigation and stops timing corrections',()=>{
  const {paperSections,paperSection}=model
  const clock={}
  const s=record()
  let now=1000
  const ui=Function('s','paperSections','paperSection','$','Date',
    block('  function timedSection(', '  const art=')+block('  function updateClock(', '  function paperGrid(')+
    'return {timedSection,updateClock}')(s,paperSections,paperSection,()=>clock,{now:()=>now})
  const run=key=>({ids:paperSections.find(section=>section.key===key).ids,i:0,started:now,submitted:0,answers:{}})
  const g=run('214')
  s.paper=g
  ui.updateClock()
  assert.equal(clock.textContent,'10:00')
  now+=2000
  const full=run('all')
  s.paper=full
  ui.updateClock()
  assert.equal(clock.textContent,'120:00')
  now+=598000
  s.paper=JSON.parse(JSON.stringify(g))
  s.paperSessions={all:full}
  assert.ok(valid(s))
  ui.updateClock()
  assert.equal(clock.textContent,'建议时间已到')
  s.paper.submitted=now
  assert.equal(ui.timedSection(s.paper),undefined)
  s.paper={...run('214'),ids:[214],original:s.paper}
  assert.ok(valid(s))
  assert.equal(ui.timedSection(s.paper),undefined)
  assert.equal(ui.timedSection(run('206')),undefined)
})

test('supplemental items are separate from the timed paper and self-grades are restricted to a submitted summary',()=>{
  const {itemByNumber,supplement,paperSections}=model
  assert.deepEqual(paperSections.filter(group=>group.extra).flatMap(group=>group.ids).sort((a,b)=>a-b),
    [...supplement.questions,...supplement.writing].map(q=>q.id).sort((a,b)=>a-b))
  assert.ok(paperSections[0].ids.every(id=>id<=43))
  assert.equal(supplement.questions.length,15)
  for(const q of supplement.questions){
    const passage=supplement.passages.find(p=>p.id===q.passage)
    assert.match(q.answer,/^[ABCD]$/)
    assert.equal(q.options.length,4)
    assert.ok(q.explanation&&q.evidence.length&&q.evidence.every((text,i)=>passage.paragraphs[q.paragraphs[i]-1].includes(text)))
  }
  const grades={0:0,1:1,2:2,3:1,4:2}
  const paper={ids:[213],answers:{213:'A summary.'},i:0,started:1,submitted:2,selfGrades:grades}
  const seed={...record(),paper}
  assert.ok(valid(JSON.parse(JSON.stringify(seed))))
  const summary=Function(block('  function gradeSummary(', '  function writingReview(')+'\nreturn gradeSummary')()
  assert.equal(summary(itemByNumber[213],paper),'自评 6 / 10 分')
  assert.equal(summary(itemByNumber[213],{selfGrades:{0:0}}),'已自评 1 / 5 项')
  for(const change of [{submitted:0},{selfGrades:[]},{selfGrades:{5:0}},{selfGrades:{0:3}},
    {selfGrades:{1:'1'}},{ids:[43],answers:{}},{ids:[1,201],answers:{},selfGrades:undefined}]){
    assert.equal(valid({...seed,paper:{...paper,...change}}),false)
  }
})

test('supplemental reading evidence, weighted translation and summary remain usable',()=>{
  const {supplement,itemByNumber}=model
  assert.deepEqual([...supplement.questions,...supplement.writing].map(q=>q.id).sort((a,b)=>a-b),Array.from({length:18},(_,i)=>201+i))
  assert.equal(supplement.questions.map(q=>q.answer).join(''),'CDACBCADBBBDACB')
  for(const q of supplement.questions)assert.equal(q.evidence.length,q.paragraphs.length)
  assert.match(itemByNumber[209].options[3],/absolute difference/)
  const translation=itemByNumber[212]
  assert.match(translation.prompt,/weighted by the number of passengers/)
  assert.match(translation.reference,/相同的权重.*乘客人数加权.*两倍.*可能更低/u)
  const summary=itemByNumber[213]
  const wordCount=Function(block('  const wordCount=', '\n')+'\nreturn wordCount')()
  const count=wordCount(summary.reference)
  assert.ok(count>=80&&count<=100)
  assert.match(summary.prompt,/equal total duration/)
  assert.deepEqual(summary.rubric.map(r=>r.levels.length),[3,3,3,3,3])
  assert.equal(summary.checklist.length,summary.rubric.length)
})

test('all sections keep their own drafts, answer keys and retry history alongside the timed paper',()=>{
  const s=record()
  let confirmReset=false
  const start=Function('s','paperSection','paperSections','itemByNumber','save','confirm','paperQuestion','paperSheet',
    block('  const paperSession=', '  function updateClock(')+'\nreturn startPaper')(
      s,model.paperSection,model.paperSections,model.itemByNumber,()=>{},()=>confirmReset,()=>{},()=>{})
  start('all')
  s.paper.i=42
  s.paper.answers[43]='Timed\nsummary'
  const full=structuredClone(s.paper)
  for(const {key,ids} of model.paperSections.slice(1)){
    start(key)
    assert.deepEqual(s.paper.ids,ids)
    assert.deepEqual(s.paper.answers,{})
    s.paper.answers[ids[0]]=model.itemByNumber[ids[0]].options?'B':'练习 '+key
    assert.ok(valid(JSON.parse(JSON.stringify(s))))
  }
  start('31')
  s.paper.submitted=Date.now()
  const first=structuredClone(s.paper)
  start('retry')
  start('all')
  assert.deepEqual(s.paper,full)
  start('31')
  assert.deepEqual(s.paper.original,first)
  start('43')
  start('43',true)
  assert.equal(s.paper.answers[43],'练习 43')
  confirmReset=true
  start('43',true)
  assert.deepEqual(s.paper.answers,{})
  assert.deepEqual(s.paperSessions.all,full)
  assert.equal(Object.keys(s.paperSessions).length,model.paperSections.length-1)
  assert.equal(s.paperSessions[213].answers[213],'练习 213')
  start('201')
  s.paper.submitted=Date.now()
  start('retry')
  assert.ok(s.paper.ids.every(id=>id>=201&&id<=205))
  assert.equal(model.paperSection(s.paper),'201')
  start('43')
  assert.ok(valid(s))
  for(const bad of [{all:first},{all:null},{all:{...full,i:43}},{43:s.paper},[]]){
    assert.equal(valid({...s,paperSessions:bad}),false)
  }
})
