// Actual app event handlers with an isolated document and playback spy.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const root=process.cwd()+'/'
const engine=await import(root+'engine.js')
const app=readFileSync(root+'app.js','utf8')
const dict=JSON.parse(readFileSync(root+'data/words.json'))
const uk=Object.fromEntries(readFileSync(root+'data/uk.tsv','utf8').trim().split('\n').map(row=>row.split('\t')))
function section(a,b){const i=app.indexOf(a),j=app.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return app.slice(i,j)}
const now=new Date(2028,4,29,12).getTime(), DAY=86400000
let clock=now
const actualNow=Date.now
Date.now=()=>clock
const noop=()=>'',stub={focus:noop,scrollIntoView:noop,append:noop,querySelector:()=>null,querySelectorAll:()=>[],setSelectionRange:noop,insertAdjacentHTML:noop,dataset:{}}
const el={...stub,value:'',innerHTML:''}
const events={},document={querySelector:()=>null,body:{classList:{toggle:noop}},addEventListener:(k,fn)=>events[k]=fn}
const vm={
 ...engine,Date,dict,uk,scrollY:0,main:{...stub,querySelector:()=>stub},modal:{...stub,open:false,querySelector:()=>stub},$:(q)=>q==='#spelling'?el:q==='#query'||q==='#results'?el:stub,
 window:{scrollTo:noop},document,navigator:{onLine:false},voiceChoice:noop,accents:{gb:'英',us:'美'},allowFirstEdit:()=>true,
 starter:null,headwords:Object.keys(dict),historyIndex:null,answer:null,report:null,failed:false,page:'home',
 lastActive:clock,lastTick:clock,resumePage:'home',replacingBackup:false,replacing:false,reduceMotion:{matches:true},
 YajiBuddy:{draw:noop,voice:noop},YajiField:{},cloud:{},name:String,star:k=>'<button data-act="star '+k+'"></button>',esc:String,fmt:String,icon:noop,ib:(a,i,t)=>'<button data-act="'+a+'">'+t+'</button>',bar:noop,
 btn:(a,b)=>'<button data-act="'+a+'">'+b+'</button>',notify:noop,upcoming:noop,plan:()=>20,fresh:()=>[],weakWords:()=>[],when:String,
 nextStep:()=>['go home','x'],countDue:()=>engine.dueList(vm.s,clock).length,short:k=>dict[k].zh.split('\n')[0],
 day:(offset=0,d=clock)=>engine.day(offset,d),shuffle:arr=>arr.slice(),keys:()=>Object.keys(vm.s.custom),studied:()=>Object.keys(vm.s.cards),
 word:k=>dict[k],s:engine.initial(),cardAccent:noop,setCardAccent:noop,focusReadingStart:noop,refreshCard:noop,persist:noop,tick:noop,
 silence:noop,speak:(key,text,opts,cb,more)=>vm.played.push([key,text,more.quiz,!!vm.answer]),played:[],slowLine:false,
 show:(title,body)=>{vm.modal.open=true;vm.modal.innerHTML=body},go:to=>{vm.page=to;vm.modal.open=false;vm.historyIndex=null;vm.answer=to==='study'?vm.s.session.feedback||null:null;if(to==='study')vm.readyQuestion()},
 tide:{glide:noop,land:noop,turn:noop,swapDialog:(fn)=>fn(),closeDialog:()=>vm.modal.open=false},draftTimer:null,
 clearTimeout:noop,setTimeout:noop,selected:'all',limit:40,filter:''
}
runInNewContext([
 section('function list(b,','function star('),
 section('const listeningNotes','function cardCaption('),
 section('function senses(','function refreshCard('),
 section('function advance(','function nextStep('),
 section('function reviewItems()', 'let monthOffset'),
 section('function play(k,','async function clearAudio()'),
 section('let actionId =','let pointerReveal'),
 section("document.addEventListener('input', (e) =>","function tick()"),
].join('\n'),vm)
function seed(keys=['achieve']){
 clock=now
 vm.s=engine.initial();vm.s.book='custom';vm.s.autoplay=true;vm.s.notes.achieve='Typed note showing “achieve”'
 for(const k of keys) {
  vm.s.cards[k]={first:'2028-05-01',last:'2028-05-13',ease:2.65,streak:4,interval:16,misses:0,error:false,skipped:false,due:now-DAY/2,gradedAt:now-16*DAY,lastGrade:2}
  vm.s.custom[k]={w:k,zh:dict[k].zh}
 }
 vm.go('home');vm.played=[];vm.report=null;el.value=''
}
function reload(){vm.s=engine.validate(JSON.parse(JSON.stringify(vm.s)),dict);vm.go('home');vm.act('daily')}
const replace=()=>{vm.act('go practice');vm.act('start review');assert.ok(vm.modal.open);vm.act('replace review')}
function type(value){el.value=value;events.input({target:{id:'spelling',value,matches:()=>false}})}
function submit(label,fill=true){
 const k=vm.current().k
 if(fill)type(k)
 events.submit({target:{id:'test'},preventDefault:noop})
 const c=vm.s.cards[k]
 vm.act('advance')
 const html=vm.finish()
 assert.equal(vm.s.days[engine.day(0,clock)].answers>=1,true,label)
 if(label==='old draft'){
   assert.equal(c.dueTest,undefined)
   assert.equal(c.weekCheck,undefined)
   assert.equal(c.due,now-DAY/2)
   assert.equal(engine.mastered(c),false)
   assert.ok(html.includes('草稿续答')&&!html.includes('到期独立答对'))
 }else if(label==='clean'){
   assert.equal(c.dueTest.hint,false)
   assert.equal(c.weekCheck.result,'pass')
   assert.equal(engine.mastered(c),true)
   assert.equal(c.interval,43)
   assert.ok(html.includes('到期独立答对'))
 }else{
   assert.equal(c.dueTest.hint,true,label)
   assert.notEqual(c.weekCheck?.result,'pass',label)
   assert.equal(engine.mastered(c),false,label)
   assert.equal(c.interval,7,label)
   assert.ok(html.includes('提示后认识或答对')&&!html.includes('到期独立答对'))
 }
 console.log('PASS',label,c.interval)
}
try {
 seed(['achieve','focus'])
 vm.act('start stage')
 assert.ok(!vm.current().choices.includes('focus'))
 vm.act('choice 0');vm.act('advance')
 submit('clean')
 seed();vm.act('daily');vm.act('clue',{});replace();submit('clue then replace')
 seed();vm.act('daily');vm.act('clue',{});reload();submit('clue then normal reload')
 for(const [age,legacy] of [[14*DAY,false],[0,true],[30*60000,false],[0,false],[29*60000,false]]){
   seed();clock=now-age;vm.act('start spell');type('achieve')
   assert.equal(vm.current().draftAt,clock)
   if(legacy)delete vm.current().draftAt
   clock=now;reload()
   assert.match(vm.front(vm.current()),/value="achieve"/)
   submit(legacy||age>=30*60000?'old draft':'clean',false)
 }
 seed();vm.act('start reverse');vm.act('reveal');vm.act('conceal');replace();submit('revealed reverse then replaced')
 seed();vm.act('start listen');replace();submit('unanswered listen then replacement')
 seed();vm.act('start listen');vm.act('choice 0');vm.act('advance');vm.act('start review');submit('immediate review after listen')
 seed();vm.act('daily');vm.act('search');assert.match(el.innerHTML,/detail achieve/)
 vm.act('detail achieve');assert.match(vm.modal.innerHTML,/Typed note showing/)
 vm.act('sound us achieve');vm.act('close');submit('active search, lookup and play')
 seed();vm.act('daily');events.keydown({key:'p',target:{matches:()=>false,closest:()=>false}})
 assert.equal(vm.played.length,0)
 vm.act('wordDirectory');assert.doesNotMatch(vm.modal.innerHTML,/achieve/);vm.act('close');submit('clean')
 // Looking at the next word in an English flashcard group reveals its spelling.
 // Returning to the current card or refreshing must not erase that exposure.
 for(const peek of [false,true]){
   seed(['achieve','focus'])
   vm.s.cards.achieve.due=clock+DAY
   vm.act('start recall')
   if(peek){
     vm.act('browse 1')
     assert.match(vm.main.innerHTML,/>focus</)
     vm.act('peekMeaning')
     vm.act('returnStudy')
   } else vm.act('wordDirectory')
   if(vm.modal.open)vm.act('close')
   reload();replace()
   assert.equal(vm.current().k,'focus')
   submit(peek?'preview, return and replace':'clean')
 }
 for(const lookup of [false,true]){
   seed();vm.act('start reverse')
   if(lookup){vm.act('search');vm.act('detail achieve');vm.act('close')}
   reload();replace();submit(lookup?'reverse lookup before reveal':'clean')
 }
 // A search hit is not a request for help. Hide the answer and personal
 // note in the list, but leave the detail button and unrelated words usable.
 for(const [list,query] of [['all','达到，实现，取得'],['all','achie'],['notes',''],['custom','']]){
   seed();vm.act('daily');vm.list(list,query)
   assert.match(el.innerHTML,/detail achieve"/)
   assert.doesNotMatch(el.innerHTML,/(?:remove|star) achieve"/)
   assert.match(el.innerHTML,/听音提示/)
   const text=el.innerHTML.replace(/<[^>]*>/g,' ')
   assert.doesNotMatch(text,/\bachieve\b/i)
   if(query==='achie')assert.match(text,/achievement/i)
   vm.act('close');submit('clean')
 }
 // Old stage backups may already have shown a later answer. Preserve
 // the completed prefix and the feedback. Freshly replaced options are safe.
 for(const phase of ['unseen','feedback','past']){
   seed(['achieve','improve'])
   const first={k:'achieve',type:'choose',choices:['achieve','improve','focus','explore']}
   const session=vm.s.session={mode:'stage',book:'custom',index:0,results:[],
     items:[first,{k:'improve',type:'spell'}]}
   if(phase==='feedback')session.feedback={grade:2,given:'',wasReview:true}
   if(phase==='past'){session.index=1;session.results=[2]}
   reload()
   if(phase==='unseen'){
     assert.ok(!vm.current().choices.includes('improve'))
     vm.act('choice 0')
   } else assert.deepEqual(vm.s.session.items[0],first)
   if(phase!=='past')vm.act('advance')
   assert.equal(vm.current().k,'improve')
   const before=JSON.stringify(vm.s)
   vm.act('browse -1');vm.list('all','achieve')
   assert.match(el.innerHTML,/>achieve</)
   vm.act('close');vm.act('returnStudy')
   assert.equal(JSON.stringify(vm.s),before)
   submit(phase==='unseen'?'clean':'old stage '+phase)
 }
 // If an earlier target itself is the derivative, preserve the real
 // question. A learner who saw it cannot claim a blind spelling pass.
 for (const past of [false, true]) {
   seed(['achievement','achieve'])
   vm.s.session={mode:'stage',book:'custom',index:past?1:0,results:past?[2]:[],items:[
     {k:'achievement',type:'choose',choices:['achievement','focus','explore','improve']},
     {k:'achieve',type:'spell'}]}
   reload()
   assert.equal(vm.s.session.items[1].assisted,true)
   if(!past){vm.act('choice 0');vm.act('advance')}
   submit('derivative visible, past='+past)
 }
 seed();vm.act('daily');type('ach')
 const original=structuredClone(vm.s)
 for(const bad of [{draftAt:-1},{draftAt:1.5},{draftAt:'now'},{draftAt:Infinity},{carried:1},{assisted:'yes'},{opened:3}]){
   const s=structuredClone(original)
   Object.assign(s.session.items[0],bad)
   assert.throws(()=>engine.validate(s,dict))
 }
 console.log('PASS malformed optional fields rejected')
} finally {Date.now=actualNow}
