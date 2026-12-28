import {
  books,
  modes,
  day,
  record,
  nextCard,
  adjustBatch,
  addStudyTime,
  newWords,
  spellingDiff,
  mastered,
  dueList,
  listeningDistractor,
  shuffle,
  streak,
  validate,
  canonical,
  exampleMatch,
} from './engine.js?v=35lake1'
import * as guest from './storage.js?v=35lake1'
import * as engine from './engine.js?v=35lake1'
import { offlineIdentity } from './cloud/auth.mjs'
import { createPanel } from './cloud/panel.mjs?v=35lake1'
import { YajiBuddy, YajiField } from './buddy.js?v=35lake1'
import { installTide } from './tide.js?v=35lake1'
import { speak, silence, audioIndex, voiceIndex, localVoices, changeSpeechRate, togglePause } from './sound.js?v=35lake1'

const $ = (q) => document.querySelector(q)
const main = $('main'),
  modal = $('dialog')
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" aria-hidden="true"><use href="./assets/icons.svg#${name}"/></svg>`
const btn = (action, label, cls = '', title = '') =>
  `<button class="${cls}" data-act="${esc(action)}" ${title ? `aria-label="${title}" title="${title}"` : ''}>${label}</button>`
const ib = (a, i, t, cls = '') => btn(a, icon(i), 'icon ' + cls, t)
const fmt = (n) => n.toLocaleString('en-US')
const percent = (a, b) => (b ? Math.round((a / b) * 100) : 0)
const bar = (a, b) => `<div class="bar"><i style="width:${b ? (a * 100) / b : 0}%"></i></div>`
const nav = {
  home: ['今日学习', 'house'],
  library: ['我的词库', 'library-big'],
  practice: ['专项练习', 'dumbbell'],
  stats: ['学习统计', 'chart-no-axes-combined'],
}
const shortcuts = ['spell', 'listen', 'blank', 'errors', 'random']
const labels = {
  learn: '根据每日计划学习',
  review: '按到期时间安排',
  recall: '看单词，回忆释义',
  reverse: '看释义，回想单词',
  spell: '看中文写英文',
  listen: '听发音选单词',
  blank: '用语境记单词',
  errors: '集中复习易错词',
  random: '本书随机抽词',
  stage: '测验本书已学词汇',
  stars: '回顾已收藏的单词',
}
const accents = { us: '美', gb: '英' }
let s,
  dict,
  headwords,
  uk,
  lists,
  page = 'home',
  selected = 'all',
  limit = 40,
  filter = '',
  answer = null,
  historyIndex = null,
  report
let toastTimer,
  failed = false,
  lastActive = Date.now(),
  lastTick = Date.now(),
  lastDate = day()
let offline = '',
  downloading = false,
  resumePage = 'home'
const word = (k) => (Object.hasOwn(dict, k) ? dict[k] : s.custom[k])
const keys = (b) => (b === 'custom' ? Object.keys(s.custom) : lists[b])
const errors = () => Object.keys(s.cards).filter((k) => s.cards[k].error)
const plan = () => Math.max(0, s.goal - (s.days[day()]?.new || 0))
const fresh = () => keys(s.book).filter((k) => !Object.hasOwn(s.cards, k))
const studied = (b) => keys(b).filter((k) => Object.hasOwn(s.cards, k))
const name = (b) => books[b][0]
const short = (k) => word(k).zh.split('\n')[0].slice(0, 48)
function notify(text) {
  modal.dataset.msg = text
  $('#toast').textContent = text
  $('#toast').classList.add('show')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000)
}
// Save personal notes and spelling drafts after a short pause, and synchronously journal any
// outstanding change when leaving the document.
let draftTimer,
  refreshAfterClose = false
const canApply = () => !failed && (page === 'home' || page === 'finish')
const web = location.protocol !== 'file:'
const cloud = web
  ? createPanel({
      show,
      transition: render => tide.swapDialog(render),
      dismiss: dialog => tide.closeDialog(dialog),
      esc,
      notify,
      guest,
      engine,
      canApply,
      icon,
      safe: () => canApply() && !modal.open && !document.hidden,
      apply: (state) => {
        s = state
        refreshAfterClose = modal.open
      },
      flush: () => suspendStudy(),
      drawHome: () => {
        head()
        if (page === 'home') main.innerHTML = home()
      },
    })
  : { save: guest.save, flush: guest.flushPending, schedule() {}, boot: (_, state) => state }
// Ask only before the first real edit, not during browsing, a sync or a save retry.
// All writes keep their original synchronous journalling and persistence path.
function allowFirstEdit() {
  return !cloud.waitingForCopy || confirm(
    '要从空白账号开始吗？这台设备上还有游客进度。\n\n确定后将保存新记录，不能再整份复制游客进度。游客原件仍在本机。\n选择取消可保留复制机会，回到首页点「查看」。',
  )
}
function persist(onSaved) {
  clearTimeout(draftTimer)
  draftTimer = undefined
  if (failed) return
  cloud.save(s, (msg) => {
    failed = true
    tide.closeDialog(modal)
    main.innerHTML = `<div class="panel empty">${esc(msg)}${btn('reload', '刷新页面', 'primary')}</div>`
    $('header').innerHTML = ''
  }, onSaved)
}
function focusReadingStart(container) {
  container.tabIndex = -1
  container.focus({ preventScroll: true })
}
const displayRoot = document.documentElement
const systemNight = matchMedia('(prefers-color-scheme: dark)')
// Motion is local to this screen. It is never written into study snapshots.
const deviceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const reduceMotion = new EventTarget()
let windMode = 'system', tour
try {
  const saved=localStorage.getItem('yaji:wind')
  if (['quiet','full'].includes(saved)) windMode=saved
} catch {}
function windState() {
  const before = reduceMotion.matches
  reduceMotion.matches = windMode === 'quiet' || (windMode === 'system' && deviceMotion.matches)
  displayRoot.dataset.life = reduceMotion.matches ? 'quiet' : 'full'
  displayRoot.dataset.motionChoice = windMode
  if (before !== undefined && before !== reduceMotion.matches) reduceMotion.dispatchEvent(new Event('change'))
}
windState()
deviceMotion.addEventListener('change',windState)
function movementMenu() {
  const option = (id,text) => btn('wind '+id,text,id===windMode ? 'chosen' : '')
  const canPlay=Object.hasOwn(nav,page)
  show('动效',`<div class="motionPrefs">
    <div class="waveSample" aria-hidden="true"><i></i><b>${icon('house',21)}</b><b>${icon('library-big',21)}</b><b>${icon('dumbbell',21)}</b><b>${icon('chart-no-axes-combined',21)}</b></div>
    <div class="windOptions">${option('system','跟随系统')}${option('full','完整动效')}${option('quiet','减少动效')}</div>
    <p>${reduceMotion.matches ? '当前已减少动效。选择「完整动效」可在这台设备上开启。' : '点按或拖动底栏切换页面。向下滚动，底栏会收至左下角，上滑或轻点即可展开。'}</p>
    ${canPlay ? btn('runTour',icon('play',18)+(reduceMotion.matches?'仅本次播放演示':'播放动效演示'),'primary wide') : ''}
  </div>`,'movementPanel')
}
// WAAPI layers use the actual button as the origin. No screenshots or body clones.
function breakDay(button) {
  if (reduceMotion.matches) return
  const box=button.getBoundingClientRect()
  const ring = document.createElement('div')
  ring.className='dayRipple'
  ring.setAttribute('aria-hidden','true')
  ring.style.left=box.x+box.width/2+'px'
  ring.style.top=box.y+box.height/2+'px'
  document.body.append(ring)
  const anim = ring.animate([{transform:'scale(.01)',opacity:.8},{opacity:.44,offset:.46},{transform:'scale(1)',opacity:0}],{duration:730,easing:'cubic-bezier(.16,.7,.24,1)'})
  anim.oncancel=anim.onfinish=()=>ring.remove()
}
function petals(button) {
  if (reduceMotion.matches || !button?.isConnected) return
  const b=button.getBoundingClientRect()
  for (let i=0;i<10;i++) {
    const el=document.createElement('i')
    el.className='popLeaf'
    el.style.cssText='left:'+(b.left+b.width/2)+'px;top:'+(b.top+b.height*.4)+'px;--n:'+i
    el.setAttribute('aria-hidden','true')
    document.body.append(el)
    const a=i*2.4, x=Math.cos(a)*(40+b.width*.56),y=Math.sin(a)*34-64
    const move=(k,l)=>'translate('+x*k+'px,'+(y*k+l)+'px) rotate('+((i%2?1:-1)*k*230)+'deg) scale('+Math.min(1,k*2)+')'
    const animation=el.animate([{transform:move(.12,10),opacity:0},{transform:move(.68,0),offset:.32,opacity:1},{transform:move(1,14),offset:.7,opacity:.95},{transform:move(1.25,48),opacity:0}],{duration:720+28*i,easing:'ease-out'})
    animation.oncancel=animation.onfinish=()=>el.remove()
  }
}
function landscape(to, from) {
  if (reduceMotion.matches || to==='study' || to===from) return
  const lift=(el,y=17,delay=0)=>tide.animate(el,[
    {opacity:.43,translate:'0 '+y+'px',scale:.972},
    {opacity:1,translate:'0 -1.7px',scale:1.002,offset:.74},
    {opacity:1,translate:'none',scale:1}
  ],340,delay)
  const targets={
    home:'.sunDate,.vistaCopy h1,.workload,.workbench .kitIcon,.reader .cover,.goalRing',
    library:'.title, .personal, .shelf',
    practice:'.title,.kit,.contrastStart,.shortcut',
    stats:'.title,.overview>div,.retention,.insights>section,.calendar,.firstPage',
    finish:'.finishScene,.scoreStrip > *, .finish .primary'
  }
  if(targets[to]) [...main.querySelectorAll(targets[to])].slice(0,13).forEach((el,i)=>lift(el, 14, Math.min(150, i * 28)))
  if(to==='home') {
    const svg=main.querySelector('.vista .glider')
    tide.animate(svg,[{translate:'-150% 55%',rotate:'-22deg',scale:.4,opacity:0},{translate:'-57% -15%',rotate:'12deg',scale:.8,opacity:1,offset:.55},{translate:'-18% 8%',rotate:'10deg',scale:.96,offset:.8},{translate:'0 0',rotate:'0deg',scale:1}],930,45)
    if(!from) {
      tide.animate(document.querySelector('.flowDock'),[{opacity:0}, {opacity:1}], 260)
    }
  }
  if (from==='study' && Object.hasOwn(nav,to)) {
    tide.animate(document.querySelector('.flowDock'),[{translate:'0 58px',opacity:0,scale:.78},{translate:'0 -3px',opacity:1,scale:1.01,offset:.75},{translate:'none',scale:1}],400)
  }
  if (to==='finish') petals(main.querySelector('.yj-finish'))
}
// The tour invokes the four real routes. It never begins, rates or changes a lesson.
function playTrail() {
  tour?.abort()
  const controller=tour=new AbortController()
  const {signal}=controller
  const temporary=reduceMotion.matches, savedChoice=windMode
  if(temporary){windMode='full';windState()}
  const arrived=page
  const trail=document.createElement('button')
  trail.type='button'
  trail.className='watchTrail'
  trail.innerHTML=`<i></i><span></span>${icon('x',16)}`
  document.body.append(trail)
  const dot=document.createElement('span')
  dot.className='trailDot'
  dot.setAttribute('aria-hidden','true')
  document.body.append(dot)
  const label=trail.querySelector('span')
  const stop=()=>controller.abort()
  for(const key of ['pointerdown','keydown','wheel','touchstart','pagehide'])
    window.addEventListener(key,stop,{capture:true,passive:true,signal})
  window.addEventListener('blur',stop,{signal})
  document.addEventListener('visibilitychange',stop,{signal})
  trail.addEventListener('click',stop,{signal})
  const timers=[]
  signal.addEventListener('abort',()=>{
    for(const id of timers) clearTimeout(id)
    trail.remove()
    dot.remove()
    if(temporary){windMode=savedChoice;windState()}
    if(tour===controller)tour=undefined
  })
  function cue(ms, name, callback) {
    timers.push(setTimeout(()=>{
      if (signal.aborted || modal.open || document.hidden) return stop()
      if(name) label.textContent=name
      callback()
    },ms))
  }
  function pulse(target) {
    if(!target)return
    const b=target.getBoundingClientRect()
    dot.style.left=(b.left+b.width/2)+'px'
    dot.style.top=(b.top+b.height/2)+'px'
    tide.animate(dot,[{opacity:1,scale:.25},{opacity:.78,scale:1},{opacity:0,scale:1.7}],590)
  }
  function tab(where) {
    pulse(document.querySelector('nav button[data-act="go '+where+'"]'))
    go(where)
  }
  let traceFrame
  const cleanup=()=>{
    cancelAnimationFrame(traceFrame)
    tide.clearLight()
    if(displayRoot.dataset.demoSky){delete displayRoot.dataset.demoSky;head()}
  }
  signal.addEventListener('abort',cleanup)
  function sweep(){
    const start=performance.now()
    const a=main.querySelector('.kit'),b=main.querySelectorAll('.kit')[1]
    if(!a||!b)return
    const r=a.getBoundingClientRect(),s=b.getBoundingClientRect()
    if(r.top>=innerHeight-85) return
    dot.classList.add('guiding')
    function follow(now){
      const u=Math.min(1,(now-start)/1330)
      const x=r.left+r.width*.12+u*(s.right-s.width*.15-r.left-r.width*.12)
      const y=Math.min(innerHeight-105,r.top+r.height*(.47+Math.sin(u*6.28)*.22))
      dot.style.left=x+'px'
      dot.style.top=y+'px'
      tide.sample({clientX:x,clientY:y},false)
      if (u<1) traceFrame=requestAnimationFrame(follow)
      else{dot.classList.remove('guiding');tide.clearLight()}
    }
    traceFrame=requestAnimationFrame(follow)
  }
  label.textContent='轻点纸飞机'
  if (arrived!=='home') go('home')
  else window.scrollTo(0,0)
  cue(1020,'放飞纸飞机',()=>{const plane=main.querySelector('.courier');pulse(plane);plane?.click()})
  cue(2480,'昼夜切换',()=>{
    const button=document.querySelector('[data-act=theme]')
    pulse(button)
    const shade=themeNow()==='light'?'dark':'light'
    switchSky(button,shade,()=>{if(!signal.aborted){displayRoot.dataset.demoSky=shade;head()}})
  })
  cue(4570,'跟手光照',sweep)
  cue(6120,'跨栏切换',()=>tab('stats'))
  cue(7820,'反向切换',()=>tab('library'))
  cue(9450,'向下收起',()=>{
    const n=Math.min(315,document.documentElement.scrollHeight-innerHeight)
    if(n>40)window.scrollTo({top:n,behavior:'smooth'})
    else tide.fold(true)
  })
  cue(11100,'轻点展开',()=>{pulse(document.querySelector('.flowPocket'));tide.fold(false)})
  cue(12280,'练习入场',()=>tab('practice'))
  cue(14170,'返回'+nav[arrived][0],()=>tab(arrived))
  cue(15700,'',stop)
}


function displayMode() {
  return displayRoot.dataset.appearance === 'system' ? 'system' : s.theme
}
function selectDisplay(value) {
  if (!['light', 'dark', 'system'].includes(value)) return
  displayRoot.dataset.appearance = value
  if (value !== 'system') s.theme = value
}
function themeNow() {
  if (displayRoot.dataset.demoSky) return displayRoot.dataset.demoSky
  return displayMode() === 'system' ? (systemNight.matches ? 'dark' : 'light') : s.theme
}
let paletteTimer
function paintTheme() {
  const value = themeNow()
  if (displayRoot.dataset.theme !== value && document.body.dataset.page && !reduceMotion.matches) {
    clearTimeout(paletteTimer)
    displayRoot.classList.add('changingPalette')
    paletteTimer = setTimeout(() => displayRoot.classList.remove('changingPalette'), 250)
  }
  displayRoot.dataset.theme = value
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(displayRoot).getPropertyValue('--bg').trim()
  if (displayRoot.dataset.appearance !== displayMode()) displayRoot.dataset.appearance = displayMode()
  try {
    if (localStorage.getItem('yaji:appearance') !== displayMode())
      localStorage.setItem('yaji:appearance', displayMode())
  } catch {}
}
systemNight.addEventListener('change', () => {
  if (s && !failed && displayMode() === 'system') head()
})

YajiBuddy.attach(main, reduceMotion, modal)
const tide = installTide({ main, modal, routes: nav, go, reduced: reduceMotion, browse: browseWord })
// Make the paper follow a pointer a short way without moving the hit target.
function registerLake(){
  let surface,frame,point
  const clear=()=>{
    cancelAnimationFrame(frame)
    surface?.style.removeProperty('--lean')
    surface?.style.removeProperty('--pitch')
    surface=point=frame=undefined
  }
  function move(e){
    if (reduceMotion.matches || !e.isPrimary || modal.open) return
    const place=e.target.closest?.('.vista')
    if(!place) { if(surface)clear(); return }
    surface=place
    point=e
    if(!frame) frame=requestAnimationFrame(()=>{
      frame=undefined
      const r=surface.getBoundingClientRect()
      if(!r.width||!r.height)return
      surface.style.setProperty('--lean',((point.clientX-r.left)/r.width-.5).toFixed(3))
      surface.style.setProperty('--pitch',((point.clientY-r.top)/r.height-.5).toFixed(3))
    })
  }
  for(const key of ['pointermove','pointerdown']) main.addEventListener(key,move,{passive:true})
  main.addEventListener('pointerleave',clear)
  for(const key of ['pointerup','pointercancel']) window.addEventListener(key,e=>{if(e.pointerType!=='mouse') clear()},{passive:true})
  window.addEventListener('blur',clear)
  reduceMotion.addEventListener('change',clear)
}
registerLake()

let changingLight
// Only a drag that begins on the paper claims the pointer. The surrounding
// scenery and sentence panels still belong to the browser's scroller.
function flyPaper(){
  let drag, suppress, landing
  const end=(e,aborted=false)=>{
    if(!drag||e?.pointerId!=null&&drag.id!==e.pointerId)return
    const {control,art,id,dx,dy,active,stroke}=drag
    drag=null
    if(control.hasPointerCapture(id))control.releasePointerCapture(id)
    if (aborted || active) suppress = {control, until:performance.now()+430}
    if (!active) return
    control.classList.remove('flying')
    stroke?.remove()
    const start=art.style.transform
    art.style.removeProperty('transform')
    if(aborted||reduceMotion.matches||!art.isConnected)return
    const k=Math.min(1,Math.hypot(dx,dy)/130)
    landing=art.animate([
      {transform:start},
      {transform:'translate('+dx*.33+'px,'+(dy*.46-18*k)+'px) rotate(-9deg)',offset:.38},
      {transform:'translate('+(-dx*.046)+'px,3px) rotate(4deg)',offset:.72},
      {transform:'none'}
    ],{duration:420+k*230,easing:'cubic-bezier(.17,.6,.24,1)'})
  }
  main.addEventListener('pointerdown',e=>{
    const control=e.target.closest?.('.courier')
    if (!control || e.button !== 0 || !e.isPrimary) return
    end(null,true)
    landing?.cancel()
    suppress=null
    if (reduceMotion.matches) return
    const art=control.querySelector('.airPost')
    for(const a of art.getAnimations())a.cancel()
    const r=art.getBoundingClientRect(), scene=control.closest('.vista').getBoundingClientRect()
    drag={id:e.pointerId,control,art,x:e.clientX,y:e.clientY,r,scene,dx:0,dy:0}
    control.setPointerCapture(e.pointerId)
  })
  main.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const {r,scene,control,art}=drag
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.active){
      if(Math.hypot(dx,dy)<6)return
      drag.active=true
      control.classList.remove('fingerDown')
      control.classList.add('flying')
      const stroke=document.createElementNS('http://www.w3.org/2000/svg','svg')
      stroke.setAttribute('viewBox','0 0 '+scene.width+' '+scene.height)
      stroke.setAttribute('aria-hidden','true')
      stroke.setAttribute('class','wake')
      stroke.innerHTML='<path stroke="white" stroke-width="2.6" stroke-dasharray="5 8" stroke-linecap="round" fill="none"/>'
      drag.stroke=stroke
      control.closest('.vista').append(stroke)
    }
    drag.dx=Math.min(scene.right-r.right+1,Math.max(scene.left-r.left+4,dx))
    drag.dy=Math.min(scene.bottom-r.bottom+2,Math.max(scene.top-r.top+4,dy))
    const x=r.left-scene.left+r.width*.43,y=r.top-scene.top+r.height*.58
    const a=Math.max(-28,Math.min(32,dy*.27))
    art.style.transform='translate('+drag.dx+'px,'+drag.dy+'px) rotate('+a+'deg)'
    drag.stroke.firstChild.setAttribute('d','M'+x+' '+y+'q'+drag.dx*.35+' '+(drag.dy*.5+Math.min(80,Math.abs(dx)*.31))+' '+drag.dx+' '+drag.dy)
  },{passive:true})
  window.addEventListener('pointerup',e=>end(e),true)
  for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>end(e,true),true)
  for(const name of ['resize','scroll','blur','pagehide'])window.addEventListener(name,()=>end(null,true),{passive:true})
  reduceMotion.addEventListener('change',()=>end(null,true))
  document.addEventListener('visibilitychange',()=>end(null,true))
  document.addEventListener('click',e=>{
    if(suppress&&e.detail&&performance.now()<=suppress.until&&suppress.control.contains(e.target)){
      e.preventDefault()
      e.stopImmediatePropagation()
      suppress=null
    }
  },true)
}
flyPaper()


function switchSky(button,nextTheme,temporaryFlip) {
  const flip=temporaryFlip || (()=>{
    selectDisplay(nextTheme)
    const restoreFocus=button.matches(':focus-visible')
    head()
    if (restoreFocus) $('[data-act=theme]').focus({preventScroll:true})
    persist()
  })
  if (reduceMotion.matches || !document.startViewTransition || changingLight) {
    changingLight?.skipTransition()
    breakDay(button)
    flip()
    return
  }
  const r=button.getBoundingClientRect(), x=r.x+r.width/2,y=r.y+r.height/2
  const edge=Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y))
  const root=document.documentElement
  root.style.setProperty('--origin-x',x+'px')
  root.style.setProperty('--origin-y',y+'px')
  root.style.setProperty('--to-edge',Math.ceil(edge)+'px')
  root.classList.add('skyChange')
  let applied=false
  const commit=()=>{if(!applied){applied=true;flip()}}
  try{
    const swap=changingLight=document.startViewTransition(commit)
    swap.ready.catch(()=>{})
    swap.finished.catch(commit).finally(()=>{
      if(changingLight===swap){changingLight=null;root.classList.remove('skyChange')}
    })
  }catch {root.classList.remove('skyChange');changingLight=null;commit()}
}
reduceMotion.addEventListener('change',()=>changingLight?.skipTransition())


function head() {
  paintTheme()
  // Preserve the rail, focus and in-flight gestures during screen and sync updates.
  if (!$('header nav')) {
    $('header').innerHTML = `<div class="top wrap">
      ${btn('go home', '<span class="brandMark">' + YajiField.emblem + '</span>芽记<span class="brandType">单词</span>', 'brand', '芽记单词首页')}
      <nav aria-label="主要页面"><span class="dropLens" aria-hidden="true"></span>${Object.entries(nav)
        .map(([id, [text, i]]) => btn('go ' + id, icon(i, 20) + '<span>' + text + '</span>'))
        .join('')}</nav>
      <div class="tools">${btn('search', icon('search', 18) + '<span>搜索单词</span><kbd>/</kbd>', 'search', '搜索单词')}
      ${btn('movement','<i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>动效</span>','windSwitch','动效与演示')}${web ? cloud.badge : ''}${ib('theme', 'moon', '切换到深色模式')}${ib('settings', 'settings', '设置')}</div></div>`
  }
  tide.select(page)
  const toggle = $('[data-act=theme]')
  const dark = themeNow() === 'dark'
  if (toggle.dataset.now !== themeNow()) {
    toggle.dataset.now = themeNow()
    toggle.title = dark ? '切换到浅色模式' : '切换到深色模式'
    toggle.setAttribute('aria-label', toggle.title)
    toggle.innerHTML = icon(dark ? 'sun' : 'moon')
  }
}
function show(title, body, cls = '') {
  silence()
  $('#toast').classList.remove('show')
  if (!modal.open) tick()
  modal.className = cls
  tide.prepareDialog(modal)
  modal.innerHTML = `<div class="row modalTitle"><h2 id="title">${title}</h2>${ib('close', 'x', '关闭')}</div>${body}`
  if (!modal.open) {
    tide.openDialog(modal)
  } else {
    focusReadingStart($('#title'))
    tide.dialogIn(modal)
  }
  modal.scrollTop = 0
}
function go(to, {focusNavigation = false} = {}) {
  $('#toast').classList.remove('show')
  silence()
  tide.closeDialog(modal)
  if (failed) return
  tide.cancel()
  const from = document.body.dataset.page
  const turnFrom = from === 'study' && to === 'study' ? tide.glide() : null
  const garden = from === 'home' && to === 'study' && !reduceMotion.matches
    ? main.querySelector('.postRoute .airPost')?.getBoundingClientRect() : null
  tide.navigate(from, to, () => {
    if (failed) return
    if (page === 'study') tick()
    if (page !== 'stats') monthOffset = 0
    page = to
    historyIndex = null
    savedReading = null
    if (canApply()) cloud.schedule()
    document.body.dataset.page = page
    answer = page === 'study' ? s.session.feedback || null : null
    head()
    document.title = '芽记单词 · ' + (nav[to]?.[0] || '单词学习')
    main.innerHTML = { home, library, practice, stats, study, finish }[page]()
    window.scrollTo(0, 0)
    if (page === 'study') readyQuestion()
    else if (main.querySelector('h1')) focusReadingStart(main.querySelector('h1'))
    tide.enter(from, to, garden)
    landscape(to, from)
    if (turnFrom) tide.land(turnFrom, 1)
    if (focusNavigation) $('nav [data-act="go ' + to + '"]')?.focus({preventScroll:true})
  })
}
function shortcut(m) {
  let description = page === 'practice' && m === 'blank' ? '补全例句' : labels[m]
  if (m === 'errors') {
    const count = errors().length
    if (count) description = count + ' 个错词'
    else if (page === 'practice') description = '暂无错词'
  }
  return btn('start ' + m, `<div><b>${modes[m]}</b><small>${esc(description)}</small></div>
    <span class="kitIcon">${YajiField.tool(m)}</span>
    <span class="kitGo" aria-hidden="true">${icon('arrow-right',16)}</span>`, 'drill kit')
}
function week() {
  const offset = (new Date().getDay() + 6) % 7
  return Array.from('一二三四五六日', (label, index) => {
    const date = day(index - offset)
    const done = s.days[date]?.answers || s.days[date]?.new
    return btn(
      'day ' + date,
      `<small>${label}</small><b class="${done ? 'done' : ''}">${done ? icon('check', 17) : Number(date.slice(-2))}</b>`,
      index === offset ? 'today' : '',
      date + (done ? ' 已打卡' : ''),
    )
  }).join('')
}
function dayDetail(date) {
  const d = s.days[date]
  const future = date > day()
  const now = Date.now()
  const due = Object.values(s.cards).filter(
    (c) => !c.skipped && c.due > now && day(0, c.due) === date,
  ).length
  const content = d
    ? `<div class="dayReport"><b>新学 ${d.new} 词 · 到期复习 ${d.review} 词</b>
        <p>练习 ${d.answers} 次，认识或答对 ${d.correct} 次</p>
        <p>学习 ${Math.floor(d.seconds / 60)} 分 ${d.seconds % 60} 秒</p></div>`
    : `<p>${future ? '预计有 ' + due + ' 个单词到期复习' : '这一天没有学习记录'}</p>`
  const remaining = date === day() && due ? '<p>今天稍后还有 ' + due + ' 词到期</p>' : ''
  const action =
    page === 'stats'
      ? btn('close', '知道了', 'sub wide')
      : btn('go stats', '查看学习统计' + icon('arrow-right', 17), 'sub wide')
  show(date, content + remaining + action)
}
function weakWords() {
  return Object.keys(s.cards).filter((k) => {
    const card = s.cards[k]
    return !card.skipped && (card.error || card.lastGrade === 1)
  }).sort((a, b) => (s.cards[b].gradedAt || 0) - (s.cards[a].gradedAt || 0))
}

function upcoming() {
  const next = Object.values(s.cards).filter((c) => !c.skipped).sort((a, b) => a.due - b.due)[0]
  if (!next) return ''
  const label = next.due <= Date.now() ? '现在可以复习' : '下次复习 · ' + when(next.due)
  return btn('go stats', icon('clock-3', 16) + label + icon('chevron-right', 16), 'link')
}

function when(time) {
  const date = new Date(time)
  const label = day(0, date) === day() ? '今天' : day(0, date) === day(1) ? '明天' : day(0, date)
  return label + ' ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
}

// A short detour, deliberately independent of scheduling, scoring and the daily target.
let mail = [], letterNo = 0
function openMail() {
  const busy = new Set((s.session?.items || []).map(item => item.k))
  const pool = keys(s.book).filter(k => !busy.has(k) && word(k)?.zh)
  if (!pool.length) {
    notify(s.session ? '先学完这一组，再来收信吧' : '收进几个单词后，就能收到来信了')
    return
  }
  const dayNumber = Math.floor(Date.parse(day()) / 86400000)
  const recent = pool.filter(k => Object.hasOwn(s.cards, k))
  const source = recent.length >= 3 ? recent : pool
  // Give short, contextual examples priority in a pocket-sized reading break.
  const illustrated = source.filter(k => {
    const w = word(k)
    return w.ex && w.ex[0].length <= 95 && w.zh.length <= 48
  })
  const candidates = illustrated.length >= 3 ? illustrated : source
  const start = dayNumber % candidates.length
  const step = Math.max(1, Math.floor(candidates.length / 3))
  mail = Array.from({ length: Math.min(3, candidates.length) },
    (_, i) => candidates[(start + i * step) % candidates.length])
  letterNo = 0
  displayMail()
}
function displayMail() {
  const k = mail[letterNo]
  const entry = word(k)
  if (!entry) return tide.closeDialog(modal)
  show('湖畔来信', `<div class="fd-letter">
    <div class="fd-postmark"><span>${esc(name(s.book))}</span><span>${letterNo + 1} / ${mail.length}</span></div>
    <div class="fd-card">
      <div class="fd-cardFace">${YajiField.trail}${YajiField.seal}
        <div class="fd-topline"><span>${Object.hasOwn(s.cards, k) ? '还记得我吗？' : '送你一个词'}</span>${star(k)}</div>
        <h3 lang="en">${esc(entry.w)}</h3>${pronunciation(k)}
      </div>
      <div class="fd-letterBody" hidden>
        <strong>${esc(entry.zh)}</strong>
        ${entry.ex ? exampleText(k) : ''}
      </div>
    </div>
    <div class="fd-letterTools">${btn('openLetter','拆开看词义 ' + icon('chevron-down',16),'primary wide')}</div>
    <p class="fd-footnote">随手读一读，不计入学习进度</p></div>`, 'fd-mail')
  focusReadingStart(modal.querySelector('#title'))
}
function unfoldLetter() {
  const paper = modal.querySelector('.fd-letterBody')
  if (!paper || !paper.hidden) return
  paper.hidden = false
  modal.querySelector('.fd-letter').classList.add('is-open')
  tide.animate(paper, [{ opacity: .25, translate: '0 -9px' }, { opacity: 1, translate: 'none' }], 325)
  const tools = modal.querySelector('.fd-letterTools')
  tools.innerHTML = letterNo + 1 === mail.length
    ? btn('close', '读完啦 ' + icon('check',18), 'primary wide')
    : btn('nextLetter', '下一封 ' + icon('arrow-right',17), 'primary wide')
  focusReadingStart(paper)
  const readingSpace = Math.min(paper.offsetHeight, 126)
  const overflow = paper.getBoundingClientRect().top + readingSpace - modal.getBoundingClientRect().bottom
  if (overflow > 0) modal.scrollBy(0, overflow)
}

function readingBuddy(message) {
  return `<button type="button" class="paperBadge" data-act="greet" aria-expanded="false" aria-label="纸飞机提示">
    ${YajiBuddy.draw('folio')}<span role="status" hidden>${esc(message)}</span></button>`
}

function home() {
  const now = new Date()
  const today = s.days[day()] || {}
  const due = dueList(s).length
  const learned = studied(s.book).length
  const total = keys(s.book).length
  const remaining = Math.min(plan(), total - learned)
  const session = s.session
  let title = '今日计划完成'
  let action = '自由练习'
  let hint = '今天新学了 ' + (today.new || 0) + ' 个词'

  if (session) {
    title = `这组还剩 <span class="taskCount"><em>${session.items.length - session.index}</em> 词</span>`
    action = '继续学习'
    const bookLabel =
      session.book && session.book !== s.book && session.mode === 'learn'
        ? name(session.book) + ' · '
        : ''
    hint =
      bookLabel +
      modes[session.mode] +
      ' · 第 ' + (session.index + 1) + ' / ' + session.items.length + ' 词'
  } else if (due) {
    title = `先复习 <span class="taskCount"><em>${due}</em> 个旧词</span>`
    action = '开始复习'
    hint = '到期复习 · 本组 ' + Math.min(due, s.batch) + ' 词'
  } else if (!total) {
    title = '写下第一个词'
    action = '添加单词'
    hint = '支持批量粘贴单词和释义'
  } else if (remaining) {
    title = `今日学 <span class="taskCount"><em>${remaining}</em> 个新词</span>`
    action = '开始学习'
    hint = remaining > s.batch ? '分 ' + Math.ceil(remaining / s.batch) + ' 组学完 · 本组 ' + s.batch + ' 词' : '本组 ' + remaining + ' 词'
  } else if (learned === total) {
    title = '这本词书学完了'
    hint = '切换词书或巩固已学单词'
  }
  let bookCount = total ? fmt(total) + ' 个单词' : '待添加单词'
  if (learned) bookCount = '已学 ' + fmt(learned) + ' / ' + fmt(total) + ' 词'
  const bookmark = learned || (session && session.book === s.book && total)
    ? '<i class="bookmark" aria-hidden="true"></i>' : ''
  const weak = weakWords()
  const next = due ? '' : upcoming()
  const completed = today.new || today.answers || today.review
  const goalProgress = Math.min(100, percent(today.new || 0, s.goal))
  const date = `${now.getMonth() + 1} 月 ${now.getDate()} 日　星期${'日一二三四五六'[now.getDay()]}`
  return `${web ? '<div class="homeReminder">'+cloud.nudge()+'</div>' : ''}
  <section class="hero vista" data-due="${due}">
    <div class="alpine" aria-hidden="true">
      <span class="lakeSky"></span><span class="morningMist"></span>
      <div class="gleams">${Array.from({length:14},(_,i)=>`<i style="--x:${34+(i*23)%59}%;--y:${18+(i*31)%70}%;--t:${-(i*.47).toFixed(2)}s;--size:${4+(i*7)%9}px"></i>`).join('')}</div>
      <svg class="geese" viewBox="0 0 132 52" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
        ${[[14,16,1],[65,6,.59],[92,32,.76]].map(([x,y,z])=>`<g transform="translate(${x} ${y}) scale(${z})"><path d="M-13 0Q-4 0 0 8Q5 0 14 0"/></g>`).join('')}
      </svg>
    </div>
    <div class="vistaCopy">
      <div class="sunDate">${icon('sun',18)}${icon('moon',18)}<span>${date}</span></div>
      <h1>${title}</h1>
      <div class="workload"><span>${esc(hint)}</span>${session?.index ? bar(session.index, session.items.length) : ''}</div>
      <div class="startRow">${btn('daily', '<span>' + action + '</span>' + icon('arrow-right', 23), 'primary big')}
      ${btn('plan', icon('sliders-horizontal', 17) + '<span>计划</span>', 'editPlan', '调整计划')}</div>
    </div>
    <div class="postRoute">
      <button type="button" class="courier" data-act="greet" aria-label="让纸飞机绕湖飞行">
        <svg class="loopLine" aria-hidden="true" viewBox="0 0 400 140" fill="none">
          <path class="stitched" d="M9 111C68 56 135 151 204 80C263 19 171 12 183 61C196 117 289 86 361 24" stroke="currentColor" stroke-linecap="round" stroke-width="3.2" stroke-dasharray="7 12"/>
          <circle cx="9" cy="111" r="5" fill="currentColor"/>
        </svg>
        <span class="glider">${YajiBuddy.draw('garden')}</span>
      </button>
    </div>
    ${total ? btn('mail', YajiField.seal+'<span>今日来信</span>'+icon('chevron-right',16),'airmail','拆开今日来信') : ''}

    <div class="windfall" aria-hidden="true">${[0,1,2,3,4].map(i=>`<span style="--i:${i}"><i></i></span>`).join('')}</div>
  </section>
  ${weak.length || next ? `<div class="todayPath">
    ${weak.length ? btn('list weak', icon('sprout', 16) + '再试 ' + weak.length + ' 词' + (session || due ? '' : '<span>· ' + esc(word(weak[0]).w) + '</span>'), 'link') : ''}
    ${next}
  </div>` : ''}
  <div class="workbench"><section class="quick">
    <div class="row"><h2>快捷练习</h2>${btn('go practice', '全部练习' + icon('chevron-right', 16), 'link')}</div>
    <div class="drills">${shortcuts.filter((mode) => mode !== 'random').map(shortcut).join('')}</div>
  </section>
    <section class="reader">
      <div class="row"><h2>正在学习</h2>
      ${btn('switch', '换词书' + icon('chevron-down', 15), 'link', '切换词书')}</div>
      ${btn('list ' + s.book, `
      <span class="cover ${s.book}">${YajiField.coverArt(s.book)}${books[s.book][1]}${bookmark}</span>
      <span class="bookTitle"><b>${name(s.book)}</b><small>${bookCount}</small>
        ${bar(learned,total)}
      </span>${icon('chevron-right',17)}`,'readingNow','打开' + name(s.book))}
    </section>
  </div>
  <section class="rhythm" aria-label="本周学习">
    <div class="flowSummary">
      <span class="goalRing" style="--done:${goalProgress}%" aria-hidden="true">${icon('sprout',21)}</span>
      <div><h2>本周足迹</h2><small>今日新学 ${today.new || 0} / ${s.goal} 词${today.review ? ' · 复习 ' + today.review + ' 词' : ''}</small></div>
    </div>
    <div class="week">${week()}</div>
    ${btn('go stats', icon('chart-no-axes-combined',18) + (completed ? '连续 ' + streak(s.days) + ' 天' : '学习统计'), 'link flowStats', '查看学习统计')}
    ${completed ? `<div class="totals">
      ${today.new ? btn('start learn', '新学 ' + today.new + ' / ' + s.goal) : ''}
      ${today.review ? btn('start review', '复习 ' + today.review + ' 词') : ''}
      ${btn('go stats', today.seconds >= 60 ? Math.floor(today.seconds / 60) + ' 分钟' : '不足 1 分钟')}
    </div>` : ''}
  </section>`
}
function bookRow(b, browse = false) {
  const learned = studied(b).length
  const total = keys(b).length
  const caption = !total ? '添加或导入自己的词汇'
    : learned === total ? '已学完整本' : '还有 ' + fmt(total - learned) + ' 个新词'
  const label = `<span class="cover ${b}">${YajiField.coverArt(b)}${books[b][1]}</span>
    <span class="bookInfo"><b>${name(b)}${browse ? icon('chevron-right', 14) : ''}</b>
    <small>${browse ? caption : fmt(total) + ' 词'}${learned ? ' · 已学 ' + fmt(learned) : ''}</small>
    ${browse && learned ? bar(learned, total) : ''}</span>`
  const volume = browse ? btn('list ' + b, label, 'inline volume', '查看单词 · ' + name(b))
    : `<span class="inline">${label}</span>`
  return `<div class="row bookrow" data-volume="${esc(b)}">${volume}
    ${btn('setbook ' + b, b === s.book ? icon('check', 16) + '学习中' : '选择', b === s.book ? 'textGreen' : 'sub')}
  </div>`
}
function library() {
  const folders = [
    ['stars', 'star', '收藏', s.stars.length],
    ['errors', 'clipboard-check', '错词', errors().length],
    ['notes', 'notebook-pen', '笔记', Object.keys(s.notes).length],
  ]
  return `<div class="row title"><h1>我的词库</h1>${btn('add', icon('plus', 17) + '添加单词', 'primary')}</div>
    <div class="wordFolders" role="group" aria-label="个人词夹">
      ${folders.map(([key, symbol, label, count]) =>
        btn('list ' + key, `${icon(symbol, 19)}${label}<span class="${key === 'notes' ? 'noteCount' : ''}">${count}</span>`, 'personal')
      ).join('')}
    </div>
    <div class="books shelves">${Object.keys(books)
      .map((b) => `<section data-book="${esc(b)}" class="panel shelf${b === s.book ? ' reading' : ''}">${bookRow(b, true)}</section>`)
      .join('')}</div>
    ${btn('sources', '词库来源与许可', 'link sourceLink')}`
}
function list(b, query = '', max = 40, focusInput = true) {
  selected = b
  limit = max
  filter = query.trim().toLowerCase()
  const t =
    { weak: '错词与模糊词', strong: '已掌握', growing: '巩固中', seed: '待强化', dueToday: '今日到期首答', all: '搜索单词', stars: '我的收藏', errors: '我的错词', notes: '我的笔记' }[b] || name(b)
  show(
    t,
    `<div class="searchbar">${icon('search')}<input id="query" type="search" ${b === 'all' && !query && focusInput ? 'autofocus' : ''} autocomplete="off" spellcheck="false" placeholder="${b === 'all' ? '英文、中文、搭配或笔记' : '在此列表中搜索'}" aria-label="搜索关键词"></div>${b === 'weak' && weakWords().length ? btn('weakPractice', '换个方向再试', 'primary wide') : ''}<div id="results"></div>`,
    'long wordList',
  )
  // Keep the query and the close button together when reading long lists.
  modal.querySelector('.modalTitle').append(modal.querySelector('.searchbar'))
  $('#query').value = query
  if (b === 'all' && !query && focusInput) $('#query').focus()
  results()
}
function inflected(forms, field) {
  // Each source entry is already visited. Match a complete inflection field
  // here rather than splitting and indexing the dictionary on the first key.
  return forms?.includes(field) && forms.split('/').some((part) =>
    part.length === field.length + 1 && 'pdi3rts'.includes(part[0]) && part.endsWith(field)
  )
}
function searchWords(source, query) {
  if (!query) return source
  const exact = canonical(query)
  const inflection = /^[a-z-]+$/.test(query) ? ':' + query : null
  const matches = [[], [], [], [], []]
  const phrase = query.includes(' ') || /[一-龥]/.test(query)
  for (const k of source) {
    if (k === exact) matches[0].push(k)
    else if (inflection && inflected(dict[k]?.forms, inflection)) matches[1].push(k)
    else if (k.startsWith(query)) matches[2].push(k)
    else if (k.includes(query) || word(k).zh.includes(query)) matches[3].push(k)
    else if (s.notes[k]?.toLowerCase().includes(query)) matches[4].push(k)
    else if (phrase) {
      const w = word(k)
      if (
        w.phrase?.some((p) => p.includes(query)) ||
        w.usage?.[0].toLowerCase().includes(query) ||
        w.pair?.[2].includes(query)
      )
        matches[4].push(k)
    }
  }
  for (const group of matches) group.sort((a, b) => a.length - b.length)
  return matches.flat()
}
function emptyList() {
  if (filter) {
    const global = selected === 'all'
    return `<div class="empty searchMiss"><h2>${global ? '没找到这个词' : '当前列表没有匹配的词'}</h2>
      ${global ? '<small>试试更短的拼写、中文释义或搭配。</small>' : btn('searchAll', icon('search', 17) + '搜索全部词库', 'sub')}
      ${btn('clearQuery', '清除搜索', global ? 'sub' : 'link')}</div>`
  }
  const text = {
    stars: ['还没有收藏', '学习或查词时点亮星标，方便以后集中回顾。'],
    errors: ['暂时没有错词', '答错的单词会在这里等你复习。'],
    notes: ['记下自己的联想', '在单词详情或查看答案后，展开「记笔记」就能写下记忆提示。'],
    custom: ['收录你的第一个词', '可以一次粘贴多行英文单词和释义。'],
  }[selected]
  if (!text) return '<p class="empty">当前没有符合条件的单词</p>'
  return `<div class="empty">${readingBuddy(({ stars:'遇到喜欢的词就点星星', errors:'想试一题吗？', notes:'想起了什么？记下来吧', custom:'先收一个喜欢的词吧' })[selected])}
    <h2>${text[0]}</h2><small>${text[1]}</small>
    ${selected === 'custom' ? btn('add', '添加单词', 'primary') : btn(['stars', 'notes'].includes(selected) ? 'search' : 'go practice', ['stars', 'notes'].includes(selected) ? '搜索单词' : '专项练习', 'sub')}</div>`
}

function cardGroup(k) {
  const card = s.cards[k]
  return mastered(card) ? 'strong' : card.interval > 0 ? 'growing' : 'seed'
}
function dueToday() {
  const date = day()
  return Object.keys(s.cards).filter((k) => s.cards[k].dueTest?.date === date)
}
function results() {
  const source =
    ['strong', 'growing', 'seed'].includes(selected) ? Object.keys(s.cards).filter((k) => cardGroup(k) === selected)
    : selected === 'dueToday' ? dueToday()
    : selected === 'weak' ? weakWords()
    :
    selected === 'all'
      ? headwords.concat(keys('custom').filter((k) => !Object.hasOwn(dict, k)))
      : selected === 'stars'
        ? s.stars
        : selected === 'errors'
          ? errors()
          : selected === 'notes'
            ? Object.keys(s.notes).reverse()
            : keys(selected)
  const matches = searchWords(source, filter)
  if (!matches.length) {
    $('#results').innerHTML = emptyList()
    return
  }
  $('#results').innerHTML =
    `<small>共 ${matches.length} 词</small>` +
    matches
      .slice(0, limit)
      .map(
        (
          k,
        ) => `<div class="row result">${btn('detail ' + k, `<div>${esc(word(k).w)}<small>${esc(selected === 'notes' ? s.notes[k].slice(0, 70) : short(k))}</small></div>`)}
    ${ib('play ' + k, 'volume-2', '播放发音')}${star(k)}${selected === 'custom' ? ib('remove ' + k, 'trash-2', Object.hasOwn(dict, k) ? '移出单词本' : '删除自建词') : ''}</div>`,
      )
      .join('') +
    (matches.length > limit ? btn('more', '加载更多', 'sub wide') : '')
}
function star(k) {
  return ib(
    'star ' + k,
    'star',
    s.stars.includes(k) ? '取消收藏' : '收藏',
    s.stars.includes(k) ? 'gold' : '',
  )
}
// Show the isolated reading on the button. Keep usage notes on the answer side.
const listeningNotes = new Map([
  ['decrease', {gb:'/ˈdiːkriːs/', us:'/ˈdiːkriːs/', note:'单读是名词“减少量”，重音在前。例句中作动词“减轻”，重音移到后面。'}],
  ['project', {gb:'/ˈprɒdʒekt/', us:'/ˈprɑːdʒekt/', note:'这里指一项计划，重音在前。作动词表示“投射”时，重音在后。'}],
  ['coordinate', {gb:'/kəʊˈɔːdɪnɪt/', us:'/koʊˈɔːrdənət/', note:'这里读名词“坐标”。作动词表示“协调”时，词尾改读 /neɪt/。'}],
  ['produce', {gb:'/ˈprɒdʒuːs/', us:'/ˈproʊduːs/', note:'名词 PRO·duce 重读前面。例句中表示“产生”，读作动词 pro·DUCE，重读后面。'}],
  ['desert', {gb:'/ˈdezət/', us:'/ˈdɛzɚt/', note:'例句中是“沙漠”，读作 DES·ert。动词“遗弃”读作 de·SERT。'}],
  ['effective', {gb:'/ɪˈfektɪv/', us:'/ɪˈfɛktɪv/', note:'重读中间的音节，读作 ef·FEC·tive。'}],
])
function listeningHint(k) {
  if (!Object.hasOwn(dict, k)) return ''
  const reading = listeningNotes.get(k)
  return reading ? `<p class="listeningHint"><b>读音</b>　${esc(reading.note)}</p>` : ''
}
function pronunciation(k) {
  const w = word(k)
  return `<div class="pron">${['gb', 'us'].map((l) => btn('sound ' + l + ' ' + k, accents[l] + ' ' + esc((Object.hasOwn(dict,k) && listeningNotes.get(k)?.[l]) || (l === 'gb' ? uk[k] : w.us) || '') + icon('volume-2', 17), l === s.accent ? 'preferred' : '')).join('')}</div>
    <div class="wordStatus" role="status"></div>`
}
function sentence(k) {
  const example = word(k).ex
  const target = example[3] || k
  const match = exampleMatch(example[0], target)
  const before = example[0].slice(0, match.index)
  const after = example[0].slice(match.index + match[0].length)
  return { before, after, original: match[0], target, offset: match.index }
}
function exampleText(k, hint = false) {
  const [, chinese, credit] = word(k).ex
  const { before, original, after } = sentence(k)
  const via = credit.includes('Attribution:') ? ' · ManyThings' : ''
  const conversion = credit.includes('tatoeba.org') ? ' · 简体转换' : ''
  return `<div class="example">
    <div class="proseLabel">例句</div>
    <span lang="en">${esc(before)}<strong class="plain">${esc(original)}</strong>${esc(after)}</span>
    <div class="listenRow">
      ${btn('line ' + k, icon('volume-2', 18) + '<span>听整句</span>', 'listenLine')}
      ${btn('rate ' + k, slowLine ? '0.8×' : '1.0×', 'rate', '切换整句语速')}
      ${btn('stop', '停止', 'stop')}
      ${hint ? '' : '<button data-act="translate" class="translate" aria-expanded="false">' + icon('languages', 16) + '译文</button>'}
    </div>
    <progress aria-label="整句播放进度" max="1" value="0"></progress>
    <div class="lineStatus" role="status">${accents[s.accent]}音 · 整句跟读</div>
    ${hint ? '' : `<small class="translation" hidden>${esc(chinese)}</small>`}
    <details><summary>例句署名</summary>${esc(credit)}${via}${conversion}</details>
  </div>`
}
function setTranslation(button, expanded) {
  const text = button.closest('.example').querySelector('.translation')
  text.hidden = !expanded
  button.innerHTML = icon('languages', 16) + (expanded ? '收起' : '译文')
  button.setAttribute('aria-expanded', String(expanded))
  return text
}
function wordLinks(keys) {
  return keys?.map((k) => btn('related ' + k, esc(word(k).w), 'wordLink')).join(' ')
}
function noteEditor(k) {
  const note = s.notes[k] || ''
  return `<details class="note">
    <summary>${icon('notebook-pen', 16)}<span>${esc(note || '记笔记')}</span><b>我的笔记</b>${icon('chevron-down', 16)}</summary>
    <textarea data-note="${esc(k)}" maxlength="400" aria-label="我的笔记" placeholder="记下易错拼写、联想或自己的例句">${esc(note)}</textarea>
    <small>${cloud.signedIn ? '自动保存并同步' : '自动保存到本机'} · 清空即可删除</small>
  </details>`
}
function updateNote(input) {
  const k = input.dataset.note
  const firstEdit = input.value.trim() && cloud.waitingForCopy
  if (firstEdit && !allowFirstEdit()) {
    input.value = s.notes[k] || ''
    return
  }
  if (input.value.trim()) s.notes[k] = input.value
  else delete s.notes[k]
  // A detail dialog can show the same word as the card underneath.
  for (const field of document.querySelectorAll('textarea[data-note]')) {
    if (field.dataset.note !== k) continue
    if (field !== input) field.value = input.value
    field.closest('.note').querySelector('span').textContent = s.notes[k] || '记笔记'
  }
  // Commit an accepted first note immediately so the next keystroke
  // cannot ask the same question during the usual debounce interval.
  if (firstEdit) return persist()
  clearTimeout(draftTimer)
  draftTimer = setTimeout(persist, 400)
}

function info(k) {
  const w = word(k)
  const forms = {
    p: '过去式',
    d: '过去分词',
    i: '现在分词',
    3: '第三人称单数',
    r: '比较级',
    t: '最高级',
    s: '复数',
    0: '原形',
  }
  const changes = (w.forms || '')
    .split('/')
    .map((x) => x.split(':'))
    .filter(([t, v]) => forms[t] && v)
    .map(([t, v]) => `<span>${forms[t]} <b lang="en">${esc(v)}</b></span>`)
    .join('')
  const collocations = [...new Set([w.pair?.[2], ...(w.phrase || [])])].filter(
    (text) => text && text.split(' · ')[0] !== w.usage?.[0],
  )
  const more = [
    [
      '英英释义',
      w.en &&
        `<div class="gloss" lang="en"><b>${esc(w.en[0])}</b> ${esc(w.en[1])}<small lang="zh-CN">这里展示的是其中一种用法。</small></div>`,
    ],
    ['词形', changes && `<div class="wordForms">${changes}</div>`],
    ['派生关联', wordLinks(w.related)],
    ['近义', wordLinks(w.syn)],
    ['反义', wordLinks(w.ant)],
  ].filter(([, value]) => value)
  const detailTitle = more.map(([title]) => title).join(' · ')
  return `<div class="detail">
    <div class="meaning">${esc(w.zh).replace(/(\s|^)([a-z]{1,6}\.)\s+/g, '$1<span class="part">$2</span> ')}</div>
    ${w.ex ? exampleText(k) : ''}
    ${listeningHint(k)}
    ${w.usage || w.pair || collocations.length || w.hint ? '<details class="usageFold"><summary>用法与助记</summary>' : ''}
    ${w.usage ? `<div class="usage"><strong>${esc(w.usage[0])}</strong><br>${esc(w.usage[1])}</div>` : ''}
    ${w.pair ? `<p><b>辨析</b>${wordLinks([w.pair[0]])} ${esc(w.pair[1])}</p>` : ''}
    ${collocations.length ? `<p><b>搭配</b>${collocations.map(esc).join('　')}</p>` : ''}
    ${w.hint ? `<p><b>助记</b>${esc(w.hint)}</p>` : ''}
    ${w.usage || w.pair || collocations.length || w.hint ? '</details>' : ''}
    ${noteEditor(k)}
    ${
      more.length
        ? `<details class="details" ${page === 'study' && current().type !== 'definition' ? '' : 'open'}>
      <summary>${detailTitle}</summary>
      <div>${more.map(([title, content]) => `<div class="termRow"><small>${title}</small>${content}</div>`).join('')}
        ${w.syn || w.ant ? '<small>近反义词对应部分义项，点按可查看释义。</small>' : ''}
      </div></details>`
        : ''
    }
  </div>`
}
let listScroll = 0, listQuery = ''
let detailFromList = false
let detailKey = null
let detailTrail = []
function detail(k) {
  detailKey = k
  const c = s.cards[k]
  show(
    '单词详情',
    `<div class="row wordTitle"><h1 lang="en">${esc(word(k).w)}</h1>${star(k)}</div>${pronunciation(k)}${info(k)}
    <div class="row section wordActions"><small>${!c ? '未学' : c.skipped ? '已标熟词' : '下次复习 ' + new Date(c.due).toLocaleString('zh-CN')}</small>
    ${c?.skipped ? btn('restore ' + k, '重新学习', 'sub') : ''}
    ${!Object.hasOwn(s.custom, k) ? btn('collect ' + k, '加入自定义本', 'sub') : ''}</div>
    ${!detailTrail.length && !detailFromList ? btn('close', '返回练习', 'link wide') : ''}`,
    'wordDialog',
  )
  if (detailTrail.length || detailFromList) {
    const back = detailTrail.length ? 'backWord' : 'backList'
    const label = detailTrail.length ? '返回 ' + esc(word(detailTrail.at(-1)).w) : '返回列表'
    modal.querySelector('.modalTitle').insertAdjacentHTML('afterbegin',
      btn(back, icon('arrow-left', 18) + '返回', 'link returnWord', label))
  }
}
function cardCaption(mode) {
  if (mode === 'review') {
    const due = dueList(s).length
    return due ? fmt(due) + ' 词到期' : '暂无到期词'
  }
  if (mode === 'stars') return s.stars.length ? '已收藏 ' + fmt(s.stars.length) + ' 词' : '点亮星标后可练习'
  if (mode === 'stage') {
    const count = studied(s.book).filter(k => !s.cards[k].skipped).length
    return count ? '本书可测 ' + fmt(count) + ' 词' : '学过本书后可测验'
  }
  return labels[mode]
}

function practice() {
  return `<div class="row title"><h1>专项练习</h1>${btn('switch', name(s.book) + icon('chevron-down', 16), 'sub')}</div>
    ${s.session ? btn('resume', '继续上次的' + modes[s.session.mode] + icon('arrow-right'), 'sub wide') : ''}
    <div class="section row"><h2>巩固与测验</h2>${btn('plan', s.batch + ' 词 / 组 ' + icon('settings-2', 17), 'link')}</div>
    <div class="drills">${shortcuts.map(shortcut).join('')}</div>
    <div class="two challenges">
      ${btn('start contrast', `<span class="compareSample" lang="en">affect <i>/</i> effect</span><div>易混辨析<small>${keys('mix').length / 2} 组搭配二选一</small></div>${icon('arrow-right', 19)}`, 'panel contrastStart')}
      ${btn('start definition', `<span class="compareSample" lang="en">English <i>→</i> EN</span><div>英英释义<small>读英文解释，选单词</small></div>${icon('arrow-right', 19)}`, 'panel contrastStart')}
    </div>
    <h2 class="section">单词卡片</h2><div class="books cardModes">${[
      ['learn', 'sprout'],
      ['review', 'repeat'],
      ['recall', 'book-open'],
      ['reverse', 'languages'],
      ['stars', 'star'],
      ['stage', 'clipboard-check'],
    ]
      .map(([m, i], j) =>
        btn(
          'start ' + m,
          `<span class="badge tone${j % 3}">${icon(i, 23)}</span><div>${modes[m]}<small>${cardCaption(m)}</small></div>${icon('chevron-right', 18)}`,
          'panel shortcut',
        ),
      )
      .join('')}</div>`
}

function answerChoices(key, type, book) {
  const target = word(key)
  const options = [key]
  const meanings = new Set([short(key)])
  function collect(candidates) {
    for (const k of shuffle(candidates)) {
      if (options.length === 4) break
      if (meanings.has(short(k))) continue
      const candidate = word(k)
      if (target.syn?.includes(k) || candidate.syn?.includes(key)) continue
      if (
        type === 'definition' &&
        (candidate.en?.[0] !== target.en[0] ||
          candidate.en[1] === target.en[1] ||
          target.en[1].toLowerCase().includes(k))
      )
        continue
      if (type === 'listen' && !listeningDistractor(key, k, dict, uk)) continue
      options.push(k)
      meanings.add(short(k))
    }
  }
  collect(book)
  if (options.length < 4) collect(Object.keys(dict))
  return shuffle(options)
}

function retrieval(k, prior) {
  const ex = word(k).ex
  if (ex && prior !== 'blank') {
    const { before, after, target } = sentence(k)
    const rest = before + ' ' + after
    if (![k, target].some((v) => exampleMatch(rest, v))) return { k, type: 'blank' }
  }
  return { k, type: 'spell' }
}

function start(mode, replace = false) {
  if (s.session && !replace) {
    show(
      '有一组尚未完成',
      `<p>${modes[s.session.mode]} · 已完成 ${s.session.index} / ${s.session.items.length}。已作答的记录会保留。</p>${btn('resume', '继续原来的练习', 'primary wide')}${btn('replace ' + mode, '另开一组 · ' + modes[mode], 'sub wide')}`,
    )
    return
  }
  const book = keys(s.book)
  let pool = book,
    size = s.batch
  if (mode === 'learn') {
    size = Math.min(plan(), size)
    pool = newWords(s, book, dict)
  }
  if (mode === 'review') pool = dueList(s)
  if (mode === 'retry') pool = weakWords()
  if (mode === 'errors')
    pool = shuffle(errors()).sort((a, b) => s.cards[b].misses - s.cards[a].misses)
  if (mode === 'contrast') {
    const used = new Set()
    pool = shuffle(keys('mix')).filter((k) => {
      if (used.has(k)) return false
      used.add(dict[k].pair[0])
      return true
    })
  }
  if (mode === 'stars') pool = shuffle(s.stars)
  if (mode === 'stage') pool = studied(s.book).filter((k) => !s.cards[k].skipped)
  if (mode === 'definition') pool = pool.filter((k) => word(k).en)
  if (mode === 'listen') pool = pool.filter((k) => Object.hasOwn(dict, k))
  if (
    ['recall', 'reverse', 'stage', 'listen', 'spell', 'random', 'blank', 'definition'].includes(
      mode,
    )
  )
    pool = shuffle(pool.filter((k) => !s.cards[k]?.skipped))
  if (mode === 'blank') {
    // Filtering a random permutation gives the same uniform sample. Stop
    // checking sentences as soon as one batch of eligible words is ready.
    const eligible = []
    for (const k of pool) {
      if (retrieval(k).type === 'blank') eligible.push(k)
      if (eligible.length === size) break
    }
    pool = eligible
  }
  if (!pool.length || !size) {
    const msg = {
      learn: !size ? '今天的新词计划已完成，可以自由练习。' : '这本词书没有未学单词。',
      review: '目前没有到期单词。可在学习统计中查看未来安排。',
      stage: '先学习本书的单词，再进行阶段测验。',
      blank: '本书没有可用的双语例句。',
      definition: '本书暂无可练习的英英释义，请切换词书。',
      listen: '听音练习需要词库中有内置语音的单词。',
      stars: '在单词旁点亮星标，加入收藏。',
      errors: '暂时没有待强化的错词。',
    }
    notify(msg[mode] || '请先添加单词或切换词书。')
    return
  }
  const types = {
    spell: 'spell',
    listen: 'listen',
    blank: 'blank',
    reverse: 'back',
    random: 'meaning',
    stage: 'choose',
    contrast: 'contrast',
    definition: 'definition',
  }
  const items = pool.slice(0, size).map((k, i) => {
    if (mode === 'retry' || mode === 'review') return retrieval(k)
    const type = mode === 'stage' && i % 2 ? 'spell' : types[mode] || 'card'
    const item = { k, type }
    if (type === 'contrast') item.choices = shuffle([k, word(k).pair[0]])
    if (['listen', 'choose', 'meaning', 'definition'].includes(type))
      item.choices = answerChoices(k, type, book)
    return item
  })
  begin(mode, items)
}
function begin(mode, items) {
  if (!allowFirstEdit()) return
  s.session = { mode, items, index: 0, results: [], book: s.book }
  persist()
  resume()
}
function resume() {
  // Older backups can contain ambiguous choices. Preserve all graded items.
  const { items, index, feedback, book } = s.session
  let repaired = false
  for (const item of items.slice(feedback ? index + 1 : index)) {
    if (item.type === 'blank' && retrieval(item.k).type === 'spell') {
      item.type = 'spell'
      repaired = true
    }
    if (item.type !== 'listen') continue
    if (item.choices.some((k) => k !== item.k && !listeningDistractor(item.k, k, dict, uk))) {
      item.choices = answerChoices(item.k, 'listen', keys(book || s.book))
      repaired = true
    }
  }
  if (repaired) persist()
  if (page === 'home' || page === 'practice' || page === 'stats') resumePage = page
  lastTick = lastActive = Date.now()
  go('study')
}
function current() {
  return s.session.items[s.session.index]
}
function viewedItem() {
  return s.session.items[historyIndex ?? s.session.index]
}
// Corrections are a second attempt, not an answer to sync. Keep the
// live editor (including successful checks) only while reviewing this item.
const pendingCorrections = new WeakMap()
// Keep the real question in place. Looking around is local view state only.
// No preview of unsolved review, choice, cloze, listening or spelling tasks.
let savedReading = null
let previewDefinition = false
function lastBrowsable(a) {
  return ['learn','recall'].includes(a.mode) && a.items.every(item => item.type === 'card')
    ? a.items.length - 1 : a.index
}
function wordDirectory() {
  if (page !== 'study' || !s.session) return
  const a = s.session, last = lastBrowsable(a), view = historyIndex ?? a.index
  const marks = {0:'不认识', 1:'模糊', 2:'认识', skip:'熟词'}
  const rows = a.items.slice(0,last+1).map(({k, type},i) => {
    const here = i === a.index
    const covered = (i > a.index && i !== view) || (here && !answer && type !== 'card')
    const label = covered ? (here ? '当前题目' : '第 ' + (i + 1) + ' 词') : esc(word(k).w)
    return `<button data-act="jumpWord ${i}" class="leafRow ${here?'leafHere':''}" ${i===view?'aria-current="step"':''}>
      <small>${String(i+1).padStart(2,'0')}</small><b lang="${covered?'zh':'en'}">${label}</b>
      <span>${here ? '正在学' : i > a.index ? i===view?'正在预览':'预览' : marks[a.results[i]] || '已学'}</span>${icon('chevron-right',16)}</button>`
  })
  show('本组单词', `<div class="indexMeta"><span>已完成 ${a.index} / ${a.items.length}</span>${historyIndex!==null ? btn('jumpWord '+a.index,'回到当前词','link') : ''}</div>
    <div class="indexScroll">
      <p class="indexTip">${last>a.index ? '预览不计分，学习进度停在第 '+(a.index+1)+' 词。' : '可以回看已答的词，原来的评分会保留。'}</p>
      <div class="leafList">${rows.join('')}</div>
    </div>`,'indexDialog')
  const row = modal.querySelector('[aria-current=step]')
  row?.focus({preventScroll:true})
  row?.scrollIntoView({block:'nearest'})
}
function browseWord(step) {
  const a = s.session
  if (page !== 'study' || !a || main.inert || !Number.isInteger(step) || !step) return
  const index = (historyIndex ?? a.index) + step
  if (index < 0 || index > lastBrowsable(a)) return
  const left = tide.glide()
  if (historyIndex === null) {
    const response = main.querySelector('.response')
    savedReading = {
      scroll:response.scrollTop, paperScroll:main.querySelector('.paper').scrollTop, pageY:scrollY,
      details:[...response.querySelectorAll('details')].map(n=>n.open),
      context:!answer && response.querySelector('.example'),
      translation:!response.querySelector('.translation')?.hidden && !!response.querySelector('.translation'),
      editor: document.querySelector('#spelling')?.selectionStart,
    }
  }
  silence()
  tick()
  previewDefinition = false
  if (historyIndex === null && answer) {
    const panel = main.querySelector('.feedback.correction')
    if (panel) pendingCorrections.set(answer, panel)
  }
  historyIndex = index === a.index ? null : index
  main.innerHTML = study()
  if (historyIndex === null) {
    const panel = pendingCorrections.get(answer)
    if (panel) {
      main.querySelector('.feedback.correction')?.replaceWith(panel)
      pendingCorrections.delete(answer)
    }
    const saved = savedReading
    savedReading = null
    const response = main.querySelector('.response')
    if (saved?.context && !response.querySelector('.example')) {
      const control = response.querySelector('[data-act=context]')
      if (control) {
        response.append(saved.context)
        control.setAttribute('aria-expanded','true')
        control.innerHTML = icon('book-open',16) + '收起语境'
      }
    }
    if (saved) {
      response.querySelectorAll('details').forEach((el,i)=>el.open=!!saved.details[i])
      const translate = response.querySelector('.translate')
      if (saved.translation && translate) setTranslation(translate, true)
    }
    readyQuestion(true)
    if (saved) {
      if (saved.editor != null) $('#spelling')?.setSelectionRange(saved.editor,saved.editor)
      response.scrollTop = saved.scroll
      main.querySelector('.paper').scrollTop = saved.paperScroll
      window.scrollTo(0, saved.pageY)
    }
  } else {
    focusReadingStart($('.flash'))
    window.scrollTo(0,0)
  }
  tide.land(left, Math.sign(step))
}
function spellingPrompt(k) {
  return word(k).zh.replaceAll(new RegExp('\\b' + k.replaceAll('.', '\\.') + '\\b', 'gi'), '______')
}
// Check just the question being shown. Plain prefix/suffix comparisons avoid
// constructing thousands of regular expressions on startup or at review time.
function alternativeAnswers(k, cloze, prompt) {
  if (!cloze) {
    const same = headwords.filter((key) => key !== k && dict[key].zh === prompt)
    for (const key of keys('custom')) {
      if (key === k || Object.hasOwn(dict, key)) continue
      if (s.custom[key].zh === prompt || (prompt.includes('______') && spellingPrompt(key) === prompt))
        same.push(key)
    }
    return same
  }
  const { offset, target } = cloze
  const text = word(k).ex[0]
  const before = text.slice(0, offset), after = text.slice(offset + target.length)
  const same = []
  for (const key of headwords) {
    const ex = dict[key].ex
    if (!ex) continue
    const other = ex[3] || key
    if (other === target || ex[0].length !== offset + other.length + after.length) continue
    if (ex[0].startsWith(before) && ex[0].endsWith(after) &&
        ex[0].slice(offset, offset + other.length).toLowerCase() === other)
      same.push(other)
  }
  return same
}
// Distinguish only genuinely ambiguous prompts. Prefer one final or inner
// letter, saving the initial for the optional, separately tracked hint.
function distinguish(target, others) {
  let peers = others.filter((other) => other.length === target.length)
  const parts = [target.length + (/^[a-z]+$/.test(target) ? ' 个字母' : ' 个字符')]
  const last = target.length - 1
  let initial = false
  const positions = [last, ...Array.from({length: Math.max(0, last - 1)}, (_, i) => i + 1), 0]
  for (const pos of positions) {
    if (!peers.length || parts.length >= target.length) break
    const left = peers.filter((other) => other[pos] === target[pos])
    if (left.length === peers.length) continue
    const where = pos === last && /[a-z]/.test(target[pos]) ? '末字母' : '第 ' + (pos + 1) + ' 位'
    parts.push(where + ' ' + esc(target[pos]))
    initial ||= pos === 0
    peers = left
  }
  return { text: parts.join(' · '), initial: initial || parts.length >= target.length }
}
function front(item) {
  const { k, type, choices } = item,
    w = word(k)
  const heading = `<h1 lang="en">${esc(w.w)}</h1>${pronunciation(k)}`
  if (type === 'back') return `<div class="question"><h2>${esc(w.zh)}</h2></div>`
  if (choices) {
    const content =
      type === 'definition'
        ? `<small>根据英文释义选择单词</small><h2 class="definitionPrompt" lang="en"><em>${esc(w.en[0])}</em> ${esc(w.en[1])}</h2>`
        : type === 'contrast'
          ? `<small>选出符合搭配和释义的一项</small><h2 class="pairPrompt" lang="en">${esc(w.pair[2].replace(k, '______'))}</h2><p>${esc(short(k))}</p>`
          : type === 'listen'
            ? btn('play', icon('volume-2', 42), 'speaker', '播放发音') + '<div role="status" class="wordStatus"></div>'
            : type === 'choose'
              ? `<h2>${esc(short(k))}</h2>`
              : heading
    return `<div class="question">${content}</div><div class="choices">${choices.map((v, i) => btn('choice ' + i, `<kbd>${i + 1}</kbd> ${esc(type === 'meaning' ? short(v) : word(v).w)}`, 'choice')).join('')}</div>`
  }
  const cloze = type === 'blank' ? sentence(k) : null
  const meaning = cloze ? null : spellingPrompt(k)
  const others = alternativeAnswers(k, cloze, meaning)
  const note = others.length ? distinguish(cloze?.target || k, others) : null
  const prompt = cloze
    ? `<h2 lang="en">${esc(cloze.before)}<span class="plain">______</span>${esc(cloze.after)}</h2>
       ${note ? `<div class="questionContext">${esc(w.ex[1])}</div>` : ''}
       <small>还原原句 · ${note?.text || cloze.target.length + ' 个字符'}${w.ex[3] ? ' · 注意词形变化' : ''}</small>`
    : `<h2>${esc(meaning)}</h2>${note ? `<small>${note.text}</small>` : ''}`
  return `<div class="question" id="questionPrompt">${prompt}</div>
    <form id="test" class="inline"><input id="spelling" aria-describedby="questionPrompt" value="${esc(s.session.draft || '')}" enterkeyhint="done" autocorrect="off" maxlength="80" placeholder="输入英文单词" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="拼写答案" required>
    <button class="primary">提交</button></form>
    <div class="clues">${note?.initial ? '' : btn('clue', item.hint ? '首字母 · ' + esc(expectedAnswer(item)[0]) : '提示首字母', 'link')}
    ${btn('unknown', '想不起来，查看答案', 'link')}</div>`
}
function gradeButtons(k) {
  return `<div class="actions">${['不认识', '模糊', '认识']
    .map((v, i) => {
      const old = s.cards[k]
      const now = Date.now()
      const next = nextCard(old, i, now)
      const early = old && next.due === old.due && old.due > now
      const delay = Math.ceil((next.due - now) / 60000)
      return btn(
        'grade ' + i,
        `<span><kbd>${i + 1}</kbd>${v}</span><small>${next.skipped ? '保持熟词' : early ? '保持原计划' : next.interval ? next.interval + ' 天后' : delay + ' 分钟后'}</small>`,
        'grade grade' + i,
      )
    })
    .join('')}</div>`
}
function expectedAnswer(item) {
  return item.type === 'blank' ? sentence(item.k).target : item.k
}
function feedbackText(item) {
  if (answer?.grade === undefined) return ''
  if (answer.grade === 2) {
    const next = s.cards[item.k].due
    return `<div role="status" class="feedback ok">${icon('check', 18)} ${item.hint ? '提示后答对' : '回答正确'}${next ? ' · ' + when(next) + ' 再见' : ''}</div>`
  }
  if (!['spell', 'blank'].includes(item.type)) {
    return `<div role="status" class="feedback bad">再记一次${answer.given ? ' · 你选了 ' + esc(answer.given) : ''}</div>`
  }
  const expected = expectedAnswer(item)
  const parts = spellingDiff(answer.given, expected)
  const render = (side) =>
    parts
      .map((pair) => {
        const ch = esc(pair[side] || '·')
        return pair[0] === pair[1] ? ch : `<mark>${ch}</mark>`
      })
      .join('')
  return `<div class="feedback correction bad" role="status">
    <b>${answer.given ? '第 ' + (parts.findIndex(([a, b]) => a !== b) + 1) + ' 个字母处再看看' : '现在试着拼一次'}</b>
    ${answer.given ? `<div>你的拼写 <code>${render(0)}</code></div>` : ''}
    <div>正确拼写 <code>${render(1)}</code></div>
    <form id="retype"><input enterkeyhint="done" autocorrect="off" maxlength="80" placeholder="再拼一次" aria-label="再拼一次" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <button class="sub">核对</button></form><small id="retypeStatus" role="status">纠错练习不重复计分</small>
  </div>`
}

function companion(item) {
  const last = s.session.results.at(-1)
  const mood = last === 2 ? 'grow' : last === 0 || last === 1 ? 'again' : 'think'
  const tag = word(item.k).zh.match(/^[a-z]+\./i)?.[0]
  return `<div class="thinking ${mood}">
    <b>它是什么意思？</b>
    <div class="recallHints">
      ${tag ? btn('clue', item.hint ? '词性 · ' + esc(tag) : '看看词性', 'link') : ''}
      ${word(item.k).ex ? '<button class="link" data-act="context" aria-expanded="false">' + icon('book-open', 16) + '看看语境</button>' : ''}
    </div>
    <button class="companion" data-act="play" aria-label="听单词发音" title="听单词发音">
      ${YajiBuddy.draw('word')}
      <i class="yj-tone" aria-hidden="true">${icon('volume-2',14)}</i>
    </button>
    ${!s.session.index && !Object.keys(s.cards).length ? '<small class="gestureTip" aria-hidden="true">' + icon('arrow-left',14) + ' 滑词头换词 · 滑这里翻面 ' + icon('arrow-right',14) + '</small>' : ''}
  </div>`
}

function study() {
  const a = s.session,
    item = viewedItem(),
    k = item.k
  const browsing = historyIndex !== null
  const index = historyIndex ?? a.index
  const preview = index > a.index
  const shown = browsing || answer
  const recall = ['card', 'back'].includes(item.type)
  const visible = shown || item.type === 'card'
  const gradeLabel = {0:'不认识', 1:'模糊', 2:'认识', skip:'熟词'}[a.results[index]]
  const tag = preview ? '预览 · 不计分' : browsing ? '已学 · ' + gradeLabel
    : (answer?.wasReview ?? Object.hasOwn(s.cards, k)) ? '复习' : '新词'
  const previous = a.results.map((grade) => grade === 2 ? 'known' : grade === 'skip' ? 'skip' : 'again')
  const progress = a.items.length <= 30 ? `<div class="trail" aria-hidden="true">${a.items.map((_, i) => `<i class="${previous[i] || (i === a.index ? 'here' : '')}"></i>`).join('')}</div>` : ''
  const controls = browsing
    ? `<div class="actions">${btn('returnStudy', '回到第 ' + (a.index + 1) + ' 词 ' + icon('arrow-right'), 'primary wide')}</div>`
    : answer
    ? answer.grade === undefined ? gradeButtons(k) : `<div class="actions">${btn('advance', a.index + 1 === a.items.length ? '查看结果' : '下一词 ' + icon('arrow-right'), 'primary wide')}</div>`
    : recall ? `<div class="actions">${btn('reveal', '查看答案 <kbd>空格</kbd>', 'primary wide')}</div>` : ''
  return `<div class="session lesson" data-view="${preview?'preview':browsing?'past':'live'}">
    <div class="row section">${btn('go ' + resumePage, icon('arrow-left', 18) + '稍后继续', 'link')}<b>${preview?'预览':browsing?'回看':modes[a.mode]}</b><span class="wordPager">
      <button data-act="browse -1" aria-label="上一词" title="上一词" ${index === 0 ? 'disabled' : ''}>${icon('arrow-left',18)}</button>
      <button data-act="wordDirectory" class="browseAll" title="本组单词" aria-label="本组单词，第 ${index+1} 词，共 ${a.items.length} 词" aria-haspopup="dialog"><span aria-live="polite">${index + 1} / ${a.items.length}</span>${icon('chevron-down',14)}</button>
      <button data-act="browse 1" aria-label="下一词" title="下一词" ${index >= lastBrowsable(a) ? 'disabled' : ''}>${icon('arrow-right',18)}</button>
    </span></div>${bar(a.index, a.items.length)}
    <section class="panel flash ${shown ? 'revealed' : 'questionSide'} ${visible ? 'wordSide' : 'exercise'}">
      <div class="paper" tabindex="0" aria-label="单词卡">
        <div class="wordFace">${visible ? '<div class="inkScene" aria-hidden="true"></div>' : ''}
          <div class="row"><span class="tag">${icon('sprout', 16)} ${tag}</span>
          ${!shown && recall ? btn('grade skip', '熟词跳过', 'link skipWord') : browsing ? '' : progress}
          ${visible ? star(k) : ''}</div>
          ${visible ? `<h1 lang="en" class="${word(k).w.length > 11 ? 'longWord' : ''}">${esc(word(k).w)}</h1>${pronunciation(k)}` : ''}
          ${!browsing && answer && recall ? btn('conceal', '收起答案', 'link conceal') : ''}
        </div>
        <div class="response">${preview && !previewDefinition ? `<div class="previewPrompt">${icon('book-open',23)}<p>先想想它的意思</p>${btn('peekMeaning','查看释义','sub')}<small>学习进度保留在第 ${a.index+1} 词</small></div>` : browsing ? info(k) : answer ? feedbackText(item) + info(k) : item.type === 'card' ? companion(item) : front(item)}</div>
      </div>
      ${controls}
    </section>
    <div class="keyHelp">
      ${!browsing && answer && answer.grade === undefined ? '<span><kbd>1 / 2 / 3</kbd>评分</span>' : ''}
      ${!browsing && !answer && item.choices ? `<span><kbd>1–${item.choices.length}</kbd>选择</span>` : ''}
      ${
        !browsing && !answer && ['blank', 'spell'].includes(item.type)
          ? '<span><kbd>Enter</kbd>提交</span>'
          : (shown || ['card', 'listen', 'meaning'].includes(item.type)
              ? '<span><kbd>P</kbd>发音</span>'
              : '') + '<span><kbd>F</kbd>收藏</span>'
      }
      ${!browsing && recall ? '<span><kbd>空格</kbd>翻面</span>' : ''}
      ${lastBrowsable(a) ? '<span><kbd>← / →</kbd>换词</span>' : ''}<span><kbd>Esc</kbd>${browsing?'返回':'暂停'}</span>
    </div></div>`
}
function readyQuestion(returning = false) {
  const { index } = s.session
  if (!returning && !answer && index && !reduceMotion.matches) {
    $('.session > .bar i').animate(
      [
        { transform: 'scaleX(' + (index - 1) / index + ')' },
        { transform: 'scaleX(1)' },
      ],
      { duration: 300, easing: 'ease-out' },
    )
  }
  const input = $('#spelling')
  if (input) {
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
  } else focusReadingStart($('.flash'))
  if (!returning && !answer && (current().type === 'listen' || (s.autoplay && current().type === 'card')))
    play(current().k)
}
function reveal(grade, given = '') {
  if (answer || historyIndex !== null) return
  const k = current().k
  silence()
  answer = { grade, given, wasReview: Object.hasOwn(s.cards, k) }
  delete s.session.draft
  s.session.feedback = answer
  if (grade !== undefined) record(s, k, grade)
  persist()
  refreshCard(true)
  if (s.autoplay && current().type !== 'card') play(k)
  window.scrollTo(0, 0)
}
function refreshCard(revealed) {
  if (current().type === 'card') {
    const previous = $('.wordFace')
    const content = document.createElement('template')
    content.innerHTML = study()
    const face = content.content.querySelector('.wordFace')
    face.querySelector('h1').replaceWith(previous.querySelector('h1'))
    face.querySelector('.pron').replaceWith(previous.querySelector('.pron'))
    main.replaceChildren(content.content)
  } else main.innerHTML = study()
  focusReadingStart($('.flash'))
  tide.turn(revealed)
}
function advance(grade) {
  if (historyIndex !== null) return
  const picked = main.querySelector('[data-act="grade ' + grade + '"] small')?.textContent
  const a = s.session,
    { k } = current()
  tick()
  if (answer?.grade === undefined) record(s, k, grade)
  delete a.feedback
  a.results.push(grade)
  a.index++
  if (a.index === a.items.length) {
    report = a
    s.session = null
    persist()
    go('finish')
  } else {
    persist()
    go('study')
    if (picked && [0, 1, 2].includes(grade)) {
      const feedback = document.createElement('span')
      feedback.className = 'gradeReceipt receipt' + grade
      feedback.textContent = picked
      feedback.setAttribute('role', 'status')
      main.querySelector('.lesson .section').append(feedback)
      setTimeout(() => feedback.remove(), 1280)
    }
  }
}
function nextStep(mode, retryCount) {
  if (retryCount) return ['retry', '回练这 ' + retryCount + ' 词']
  const due = dueList(s).length
  if (due) return ['start review', '继续复习 ' + Math.min(s.batch, due) + ' 词']
  if (mode === 'learn' || mode === 'review' || mode === 'retry') {
    const remain = Math.min(fresh().length, plan(), s.batch)
    if (remain) return ['start learn', '再学 ' + remain + ' 词']
    return ['go stats', '查看学习统计']
  }
  if (mode === 'errors' && errors().length === 0) return ['go practice', '选择其他练习']
  return ['start ' + mode, '再练一组']
}
function reviewItems() {
  return report.items.filter((_, i) => [0, 1].includes(report.results[i]))
}
function finish() {
  const { mode, items, results } = report
  const wrong = results.filter((x) => x === 0).length
  const good = results.filter((x) => x === 2).length
  const skips = results.filter((x) => x === 'skip').length
  const unclear = items.length - good - skips - wrong
  const retry = reviewItems()
  const [action, label] = nextStep(mode, retry.length)
  const learned = s.days[day()]?.new || 0
  const goalMet = learned >= s.goal
  const first = mode === 'learn'
  const selfRated = (item) => ['card', 'back'].includes(item.type)
  const summary = (title, matches) => {
    const indices = items.map((_, i) => i).filter((i) => results[i] !== 'skip' && matches(items[i]))
    if (!indices.length) return ''
    const count = indices.filter((i) => results[i] === 2).length
    return `<b>${title} <em>${count} / ${indices.length}</em></b>`
  }
  const headlines = [
    summary(first ? '初次认识' : '自评认识', (i) => selfRated(i) && !i.hint),
    summary(mode === 'retry' ? '当场回练' : '独立答对', (i) => !selfRated(i) && !i.hint && !i.dueTest),
    summary('到期独立答对', (i) => i.dueTest && !i.hint),
    summary('提示后认识或答对', (i) => i.hint),
  ].join('')
  const strip = [
    ['known', items.every(selfRated) ? '认识' : '通过', good],
    ['unclear', '模糊', unclear],
    ['wrong', '错词', wrong],
    ['skipped', '跳过', skips],
  ]
  return `<section class="session panel finish ${goalMet ? 'celebrate' : ''}">
    <div class="finishScene">
      <button class="trophy yj-finish" type="button" data-act="greet" aria-label="再放飞一次纸飞机" aria-expanded="false">
        ${YajiBuddy.draw('finish')}<span role="status" hidden>飞得更远了！</span>
      </button>
      <div>
        <h1>${first ? (goalMet ? '今日目标达成' : '这组学完了') : modes[mode] + '完成'}</h1>
        <div class="headlines">${headlines || '本组全部标为熟词'}</div>
      </div>
    </div>
    <p>${retry.length ? '还有 ' + retry.length + ' 个词需要再试' : '连续学习 ' + streak(s.days) + ' 天'}${mode === 'retry' ? ' · 提前答对保留原复习时间' : ''}</p>
    <div class="inline">${btn('go home', '回到首页', 'sub')}${btn(action, label + icon('arrow-right', 18), 'primary')}</div>
    ${results.length <= 30 ? `<div class="resultTrail" aria-hidden="true">${results.map((grade) => `<i class="result-${grade}"></i>`).join('')}</div>` : ''}
    <div class="scoreStrip">${strip.filter(([, , value]) => value > 0).map(([style, name, value]) => `<div class="${style}"><b>${value}</b><small>${name}</small></div>`).join('')}</div>
    <div class="row"><b>${goalMet ? '今日新词目标已达成' : '今日新学'}</b><span>${learned} / ${s.goal} 词</span></div>
    ${bar(Math.min(s.goal, learned), s.goal)}
    ${upcoming()}
    ${retry.length ? `<details class="reviewList"><summary>展开本组薄弱词与释义</summary>${retry.map((i) =>
      btn('related ' + i.k, `<span lang="en">${esc(word(i.k).w)}</span><small>${esc(short(i.k))}</small>${icon('chevron-right', 16)}`),
    ).join('')}</details>` : ''}
  </section>`
}
let monthOffset = 0
let trend = 'answers'

function monthGrid() {
  const now = new Date()
  const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const today = day()
  let active = 0
  const cells = Array.from({ length }, (_, i) => {
    const date = day(i, first)
    const d = s.days[date]
    const count = d?.answers || d?.new || 0
    if (count) active++
    const shade = !count ? 0 : count < 10 ? 1 : count < 30 ? 2 : 3
    const selected = date === today ? ' currentDay' : ''
    return btn(
      'day ' + date,
      i + 1,
      (date > today ? 'future' : 'heat' + shade) + selected,
      date + (date > today ? ' 查看到期复习' : ' · ' + count + ' 次'),
    )
  }).join('')
  return `<div class="row"><h2>学习日历</h2>
    <div class="monthNav">${ib('month -1', 'arrow-left', '上个月')}
    ${btn('month 0', first.getFullYear() + ' 年 ' + (first.getMonth() + 1) + ' 月', '', '返回本月')}
    ${ib('month 1', 'arrow-right', '下个月')}</div></div>
    <div class="heat">${Array.from('一二三四五六日', (label) => '<small>' + label + '</small>').join('')}${'<i></i>'.repeat(offset)}${cells}</div>
    <div class="row"><small>当月打卡 ${active} 天</small><small class="scale">少 <i></i><i class="heat1"></i><i class="heat2"></i><i class="heat3"></i> 多</small></div>`
}

function graph(dates, values, unit, ceiling = Math.max(1, ...values)) {
  return `<div class="graph">${dates
    .map((date, i) => {
      const value = values[i]
      const label = value === null ? '—' : value + unit
      const stamp = date === day() ? '今天' : date.slice(-5).replace('-', '/')
      return btn(
        'day ' + date,
        `<b>${label}</b><i style="height:${(value / ceiling) * 93}px"></i><small>${stamp}</small>`,
        value ? '' : 'noValue',
        date + ' · ' + label,
      )
    })
    .join('')}</div>`
}

function trendGraph() {
  const dates = Array.from({ length: 7 }, (_, i) => day(i - 6))
  const data = dates.map((d) => s.days[d])
  const metrics = {
    answers: ['练习次数', (d) => d?.answers || 0],
    accuracy: ['通过占比', (d) => (d?.answers ? percent(d.correct, d.answers) : null)],
    minutes: ['时长', (d) => +(Number(d?.seconds || 0) / 60).toFixed(1)],
  }
  const values = data.map(metrics[trend][1])
  const total = values.reduce((a, b) => a + b, 0)
  const correct = data.reduce((a, d) => a + (d?.correct || 0), 0)
  const answers = data.reduce((a, d) => a + (d?.answers || 0), 0)
  const summary = {
    answers: '共练习 ' + total + ' 次',
    accuracy: answers ? '按次通过占比 ' + percent(correct, answers) + '%' : '暂无作答',
    minutes: '共学习 ' + total.toFixed(1) + ' 分钟',
  }
  return `<div class="row"><h2>近 7 天</h2><div class="trendTabs">${Object.entries(metrics)
    .map(([key, [label]]) => btn('trend ' + key, label, key === trend ? 'chosen' : ''))
    .join('')}</div></div>
    ${graph(dates, values, trend === 'accuracy' ? '%' : '', trend === 'accuracy' ? 100 : undefined)}
    <small>${summary[trend]} · 点日期查看明细</small>`
}

function forecast(cards) {
  const now = Date.now()
  const dates = Array.from({ length: 7 }, (_, i) => day(i, now))
  const counts = new Map(dates.map((date) => [date, 0]))
  let due = 0
  let nearest = Infinity
  const end = new Date(day(7, now) + 'T00:00').getTime()
  for (const card of cards) {
    if (card.skipped) continue
    if (card.due <= now) due++
    else if (card.due < end) {
      nearest = Math.min(nearest, card.due)
      const key = day(0, card.due)
      counts.set(key, counts.get(key) + 1)
    }
  }
  const hint =
    nearest === Infinity
      ? '未来一周暂无新增复习'
      : '下次到期 ' +
        new Date(nearest).toLocaleString('zh-CN', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
  return `<div class="row"><h2>未来复习</h2>${due ? btn('start review', '现在复习 ' + due + ' 词 ' + icon('arrow-right', 16), 'link textGreen') : '<small>当前全部复习完毕</small>'}</div>
    ${graph(dates, [...counts.values()], '')}
    <small>${hint} · 图中仅含尚未到期的词</small>`
}

function stats() {
  const cards = Object.values(s.cards)
  const heading = `<div class="row title"><h1>学习统计</h1>${btn('export', '备份记录 ' + icon('download', 17), 'link')}</div>`
  if (!cards.length) {
    return `${heading}<div class="firstSteps"><section class="firstPage">
      <div class="dayGoal">${icon('sprout',17)}每日目标 · ${s.goal} 个新词</div>
      ${readingBuddy(s.session ? '还记得上一张卡吗？' : '今天先记住一个词吧')}
      <h2>${s.session ? '接着上一组学习' : '从第一组单词开始'}</h2>
      <p>评完第一个词，就能看到下次复习时间。</p>
      ${btn('daily', (s.session ? '继续学习' : '开始学习') + icon('arrow-right'), 'primary big')}
    </section>
    <section class="panel calendar">${monthGrid()}</section></div>`
  }
  const today = s.days[day()] || {}
  const levels = [0, 0, 0]
  for (const c of cards) levels[mastered(c) ? 0 : c.interval > 0 ? 1 : 2]++
  const tested = dueToday()
  const independent = tested.filter((k) => !s.cards[k].dueTest.hint)
  const passed = independent.filter((k) => s.cards[k].dueTest.correct)
  const todayStats = [
    ['sprout', '今日新学', today.new || 0],
    ['repeat', '已复习', today.review || 0],
    [
      'clipboard-check',
      '今日通过率',
      today.answers ? percent(today.correct, today.answers) + '%' : '—',
    ],
    ['flame', '连续打卡', streak(s.days) + ' 天'],
  ]
  const total = cards.length
  return `${heading}
    <div class="panel overview">${todayStats.map(([symbol, t, v], i) => `<div><span class="badge tone${i}">${icon(symbol, 23)}</span><div><small>${t}</small><b>${v}</b></div></div>`).join('')}</div>
    <section class="panel retention">
      ${tested.length ? `<div class="row"><b>今天的首次复习</b>${btn('list dueToday', tested.length + ' 词' + icon('chevron-right', 16), 'link')}</div>
      <p>${independent.length ? '独立答对 ' + passed.length + ' / ' + independent.length + ' 词' : '本次均使用了提示'}${independent.length && tested.length > independent.length ? ' · 用过提示 ' + (tested.length - independent.length) + ' 词' : ''}</p>`
        : `<div class="row"><b>今日作答 ${today.answers || 0} 次</b>${dueList(s).length ? btn('daily', s.session ? '继续学习' : '开始复习', 'link') : '<small>暂无到期词</small>'}</div>`}
      <details><summary>如何统计？</summary><small>每个到期词只看今天第一次作答。</small>
      <small>今日通过 ${today.correct || 0} / ${today.answers || 0} 次，含自评认识与回练答对，跳过和当场订正除外。</small></details>
    </section>
    <div class="two insights">
    <section class="panel memory"><div class="row"><h2>记忆掌握程度</h2>${errors().length ? btn('start errors', '错词强化' + icon('arrow-right', 16), 'link textGreen') : ''}</div>
    <div class="balance">
    <div class="donut" style="--known:${(100 * levels[0]) / total}%;--learning:${(100 * (levels[0] + levels[1])) / total}%;--total:${cards.length ? 100 : 0}%"><div><b>${fmt(cards.length)}</b><small>已学词汇</small></div></div>
    <div class="legend">${['已掌握', '巩固中', '待强化'].map((label, i) => `<button data-act="list ${['strong','growing','seed'][i]}"><i></i>${label}<b>${fmt(levels[i])}</b></button>`).join('')}</div>
    </div><details><summary>掌握程度怎么算？</summary><small>跳过的熟词和复习间隔达到 21 天的词计为已掌握。需要当天再练的词计入待强化。</small></details></section>
    <section class="panel calendar">${monthGrid()}</section>
    <section class="panel trends">${trendGraph()}</section>
    <section class="panel futureReviews">${forecast(cards)}</section>
    <section class="panel bookTotals"><h2>各词库进度</h2>${Object.keys(books)
      .map((b) => {
        const n = studied(b).length
        const size = keys(b).length
        return btn(
          'list ' + b,
          `<span>${name(b)}</span>${bar(n, size)}<small>${n} / ${size}</small>${icon('chevron-right', 14)}`,
          'compact',
        )
      })
      .join('')}</section></div>
    <small>同一个词在不同词书里共享学习进度。</small>`
}
function quickPlan() {
  const group = (name, values, selected) => `<div class="planChoices">${values.map(n =>
    `<label><input type="radio" name="${name}" value="${n}" ${selected === n ? 'checked' : ''}><span>${n}</span></label>`
  ).join('')}</div>`
  show('调整计划', `<form id="quickPlan">
    <div class="row"><label for="dailyTarget">每天学多少新词</label>
      <div><input id="dailyTarget" aria-label="每日新词目标" name="goal" type="number" min="1" max="200" required value="${s.goal}"> 词</div>
    </div>
    ${group('preset', [10,20,30,50], s.goal)}
    <fieldset><legend>每组词数</legend>${group('batch', [5,10,20,30], s.batch)}</fieldset>
    <output aria-live="polite"></output>
    ${s.session ? '<small>每组词数从下一组生效。</small>' : ''}
    <button class="primary wide">保存计划</button>
    ${btn('settings', '更多学习设置' + icon('chevron-right', 15), 'link wide')}
  </form>`, 'planDialog')
  const form = $('#quickPlan')
  function preview(e) {
    const goal = form.elements.goal
    if (e?.target.name === 'preset') goal.value = form.elements.preset.value
    if (e?.target === goal) {
      for (const item of form.querySelectorAll('[name=preset]')) item.checked = item.value === goal.value
    }
    const remaining = Math.max(0, Math.min(Number(goal.value) - (s.days[day()]?.new || 0), fresh().length))
    form.querySelector('output').textContent = !goal.validity.valid ? '每日目标可以设置为 1 到 200。'
      : !remaining ? '今天没有待学的新词。'
      : '今天还需学 ' + remaining + ' 词，约 ' + Math.ceil(remaining / Number(form.elements.batch.value)) + ' 组。'
  }
  form.addEventListener('input', preview)
  preview()
}
// Keep separate tentative choices when the OS populates its voice list late.
let pendingVoices = new Map()
function settings() {
  pendingVoices = new Map()
  if (location.protocol !== 'file:') showDownloadStatus().catch(() => {})
  const option = (value, title, current) =>
    `<option value="${value}" ${value === current ? 'selected' : ''}>${title}</option>`
  show(
    '学习设置',
    `<form id="settings">
    <label>外观<select name="appearance">${option('system', '跟随系统', displayMode())}${option('light', '浅色', displayMode())}${option('dark', '深色', displayMode())}</select></label>
    <fieldset><legend>学习计划</legend>
    <label>每日新词目标<input name="goal" type="number" min="1" max="200" value="${s.goal}" required></label>
    <label>每组词数<select name="batch">${[5, 10, 20, 30].map((n) => option(n, n + ' 个', s.batch)).join('')}</select></label>
    <label>新词顺序<select name="order">${option('book', '词书顺序', s.order)}${option('exam', '进阶词优先', s.order)}${option('example', '例句优先', s.order)}${option('random', '随机抽取', s.order)}</select></label>
    <small class="orderHint" ${s.order === 'exam' ? '' : 'hidden'}>与高频核心重合的词稍后学习。六级和考研还会优先安排四级以外的词。条件相同时优先有例句和英英释义的词。</small>
    <small>各模式的新词计入每日目标，跳过的熟词除外。新词顺序和每组词数从下一组生效。</small>
    </fieldset>
    <fieldset><legend>朗读与听音</legend>
    <label>默认口音<select name="accent">${option('us', '美式', s.accent)}${option('gb', '英式', s.accent)}</select></label>
    <label>发音方式<select name="voice">${option('auto', '自动选择', s.voice)}${option('offline', '仅用内置录音', s.voice)}</select></label>
    <label class="localVoiceField">设备音色<select name="deviceVoice">${voiceOptions(s.accent)}</select></label>
    <div class="voiceTry">
      <div class="tryHeading"><strong lang="en">perfect</strong><span class="wordStatus" role="status"></span></div>
      <span lang="en">The dancer’s every move was perfect.</span>
      <div class="tryButtons">
        <button type="button" data-act="audition">${icon('volume-2',16)}试听单词</button>
        <button type="button" data-act="audition sentence">${icon('volume-2',16)}试听整句</button>
      </div>
    </div>
    <small class="audioHint"></small>
    <label>翻卡自动发音<input type="checkbox" name="autoplay" ${s.autoplay ? 'checked' : ''}></label>
    </fieldset>
    <button class="primary wide">保存设置</button></form>
    ${web ? btn('cloud', cloud.signedIn ? esc(cloud.caption) : '登录或注册', 'sub wide') : ''}
    <h2 class="section">备份与迁移</h2>
    <small>${!web ? '独立版记录保存在当前浏览器，换设备前请导出备份。' : cloud.signedIn ? '如需恢复游客备份，请先退出账号。' : '换设备前，请登录同步或导出备份。'}</small>
    <div class="two wide">${btn('export', icon('download', 17) + '导出备份', 'sub')}${cloud.signedIn ? btn('cloud', '云端快照', 'sub') : btn('import', icon('upload', 17) + '导入恢复', 'sub')}</div>
    <input id="backup" hidden type="file" accept=".json,application/json">
    <h2 class="section">离线收听</h2>
    ${web ? '<small>平时按需加载，听过的内容会尽量保存在这台设备上。下载全词库前请预留空间，建议使用无线网络。</small><small class="packSize"></small>' : ''}
    ${btn('offline', location.protocol === 'file:' ? '已内置英美语音包' : offline || '下载离线词句语音包', 'sub wide')}
    ${web ? '<div class="downloadActions">' + btn('pauseDownload', '暂停下载', 'link') + btn('removeAudio', '移除离线语音', 'link') + '</div>' : ''}
    ${btn('sources', '词库来源与许可', 'link wide')}`,
  )
  refreshDeviceVoices()
  downloadControls()
}
function sources() {
  show(
    '资料与许可',
    `<div class="detail"><p>ECDICT（MIT）考试标签，四级 ${fmt(keys('cet4').length)}，六级 ${fmt(keys('cet6').length)}，考研 ${fmt(keys('ky').length)}。另有高频核心词 ${fmt(keys('core').length)}、原创辨析 ${keys('mix').length} 词。跨书去重共 ${fmt(Object.keys(dict).length)} 词，覆盖以源库标签为准。</p>
  <p>英美音标来自 ipa-dict 与 Britfone，英音数据分别沿用 GPLv3 和 MIT，美音沿用 MIT 与 CMU 条款。基础发音由 eSpeak NG 合成，自然语音由 Kokoro-82M 合成。例句语音依据署名文本在本地生成。</p>
  <p>英英释义选自 Princeton WordNet 3.0 的部分义项，与中文例句的用法可能不同。</p>
  <p>双语例句包括芽记原创，以及来自 ManyThings 与 Tatoeba 的句对（CC BY 2.0 FR，中文转简体），来源与署名见词条。搭配、近反义词部分来自 Princeton WordNet 3.0，可能对应不同义项。</p>
  <a href="./SOURCES.md" target="_blank" rel="noopener">完整来源、署名与许可文件</a></div>`,
  )
}
// Keep unsubmitted text in this tab. Bind the owner at boot so an identity
// change in a different tab can never redirect a pending draft to that user.
let addDraft = '', draftKey = '', tabSaved = false
function readAddDraft() {
  const owner = web && cloud.signedIn ? offlineIdentity()?.id : 'guest'
  if (!owner) return
  draftKey = 'yaji:add:v1:' + location.pathname + ':' + owner
  try {
    addDraft = sessionStorage.getItem(draftKey) || ''
    tabSaved = true
  } catch {}
}
function saveAddDraft(text) {
  addDraft = text
  if (!draftKey) return
  try {
    if (text) sessionStorage.setItem(draftKey, text)
    else sessionStorage.removeItem(draftKey)
    tabSaved = true
  } catch {
    // Do not bring back stale text if the tab runs out of storage.
    try { sessionStorage.removeItem(draftKey) } catch {}
    tabSaved = false
  }
}
function draftHint(resumed) {
  if (!addDraft) return ''
  if (!tabSaved) return '已暂存，刷新页面后会丢失'
  return resumed ? '已恢复这个标签页的草稿' : '草稿保留到关闭这个标签页'
}
function add() {
  show(
    '添加到自定义单词本',
    `<form id="add" autocomplete="off">
      <small>每行一个英文单词。自建词用逗号或制表符隔开释义，重复词会合并。</small>
      <textarea aria-label="单词和释义" aria-describedby="draftHint" autocapitalize="off" spellcheck="false" placeholder="achieve&#10;serendipity,意外的美好发现" required></textarea>
      <small id="draftHint" role="status">${draftHint(true)}</small>
      <button class="primary wide">添加单词</button></form>`,
  )
  $('#add textarea').value = addDraft
}
function addWords(text) {
  const rows = text.split(/\r?\n/)
  const entries = []
  for (const [index, line] of rows.entries()) {
    if (!line.trim()) continue
    const [raw, ...rest] = line.split(/[,\t，]/)
    const w = raw.trim(),
      k = canonical(w.toLowerCase()),
      zh = rest.join('，').trim()
    const hint =
      !/^[a-z][a-z .'-]{0,79}$/.test(k) || k === 'constructor' ? '请检查英文拼写'
        : !Object.hasOwn(dict, k) && !zh ? '自建词需要中文释义'
        : zh.length > 500 ? '释义请控制在 500 字内'
        : ''
    if (hint) {
      const input = $('#add textarea')
      $('#draftHint').textContent = '第 ' + (index + 1) + ' 行 · ' + hint
      input.setAttribute('aria-invalid', 'true')
      const offset = rows.slice(0, index).join('\n').length + (index ? 1 : 0)
      input.focus()
      input.setSelectionRange(offset, offset + line.length)
      // setSelectionRange alone can leave a bad line offscreen. Measure the
      // wrapped prefix with the same font and content width, preserving undo.
      if (input.scrollHeight > input.clientHeight) {
        const prefix = input.cloneNode(false)
        prefix.setAttribute('aria-hidden', 'true')
        prefix.className = 'draftMeasure'
        prefix.style.width = input.clientWidth + 'px'
        prefix.value = text.slice(0, offset) + 'x'
        input.parentNode.append(prefix)
        input.scrollTop = prefix.scrollHeight - input.clientHeight / 2
        prefix.remove()
      }
      return
    }
    entries.push([k, { w: dict[k]?.w || w, zh: dict[k]?.zh || zh }])
  }
  if (!entries.length) return notify('请填写英文单词')
  if (!allowFirstEdit()) return
  Object.assign(s.custom, Object.fromEntries(entries))
  persist(() => {
    if (addDraft === text) saveAddDraft('')
    notify('已保存到自定义单词本')
  })
  go('library')
}
function removable(k) {
  if (!Object.hasOwn(s.custom, k)) return false
  if (Object.hasOwn(dict, k)) return true
  if (s.cards[k] || s.notes[k] || s.stars.includes(k) ||
      s.session?.items.some((item) => item.k === k || item.choices?.includes(k))) {
    notify('这个词仍有关联记录、笔记或练习，已保留')
    return false
  }
  return true
}
function removeWord(k) {
  if (!removable(k)) return
  const entry = s.custom[k]
  function remove() {
    if (s.custom[k] !== entry || !removable(k)) return
    delete s.custom[k]
    persist()
    results()
    if (page === 'library') main.innerHTML = library()
    if (page === 'stats') main.innerHTML = stats()
    if (page === 'home') main.innerHTML = home()
    modal.querySelector('.modalTitle .icon')?.focus({ preventScroll: true })
  }
  // Built-in words can always be collected again. A custom definition cannot.
  if (Object.hasOwn(dict, k)) return remove()
  const ask = document.createElement('dialog')
  ask.className = 'removeWord'
  ask.setAttribute('aria-labelledby', 'removeWordTitle')
  ask.setAttribute('aria-describedby', 'removeWarning')
  ask.innerHTML = `<h2 id="removeWordTitle">删除自建词？</h2>
    <p id="removeWarning">删除后，<strong lang="en">${esc(entry.w)}</strong> 和你填写的释义都无法恢复。</p>
    <div><button type="button" class="danger">确认删除</button><button type="button" class="sub" autofocus>保留</button></div>`
  modal.append(ask)
  tide.prepareDialog(ask)
  ask.addEventListener('close', () => {
    Promise.allSettled(ask.getAnimations().map(animation => animation.finished)).then(() => ask.remove())
  }, { once: true })
  ask.querySelector('.sub').onclick = () => tide.closeDialog(ask)
  ask.querySelector('.danger').onclick = () => {
    if (!ask.open || !modal.open) return
    tide.closeDialog(ask)
    remove()
  }
  ask.onclick = (e) => {
    if (e.target !== ask) return
    const r = ask.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tide.closeDialog(ask)
  }
  tide.openDialog(ask)
}
function exportData() {
  if (page === 'study') tick()
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
  link.download = '芽记单词-' + day() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
let backup
async function restore(file) {
  if (!file || cloud.signedIn) return
  try {
    backup = validate(JSON.parse(await file.text()), dict)
    show(
      '确认恢复',
      `<p>备份内有 ${Object.keys(backup.cards).length} 个已学词、${Object.keys(backup.notes).length} 条笔记。恢复将替换当前浏览器内的全部学习记录、词夹与设置。</p>${btn('confirm', '确认替换', 'danger wide')}${btn('close', '取消', 'sub wide')}`,
    )
  } catch {
    notify('备份格式或数据无效，未覆盖当前进度')
  }
}
// The indexes are fixed for the lifetime of this page. Cache contents can change.
let packIndex
async function buildPackIndex(scope) {
  const packs = new Map()
  for (const entry of Object.values(await audioIndex())) {
    for (const [pack, , end] of [entry.us, entry.gb]) {
      const path = new URL('./data/' + pack + '.bin', scope).href
      packs.set(path, Math.max(packs.get(path) || 0, end))
    }
  }
  for (const accent of ['us', 'gb']) {
    const voice = await voiceIndex(accent)
    const lines = await voiceIndex(accent, 'lines')
    for (const [pack, bytes] of Object.entries({ [voice.pack]: voice.bytes, ...voice.studio?.packs, ...lines.packs })) {
      packs.set(new URL('./data/' + pack, scope).href, bytes)
    }
  }
  return packs
}
async function speechPacks() {
  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration?.active || registration.scope !== new URL('./', location.href).href) return
  const cache = await caches.open('vocabulary-garden:' + registration.scope + ':audio-v1')
  const paths = new Set((await cache.keys()).map(request => request.url))
  packIndex ??= await buildPackIndex(registration.scope)
  return { cache, packs: packIndex, paths }
}
let localSpeech = false
let removingAudio = false
function downloadControls() {
  const pause = $('[data-act="pauseDownload"]')
  const remove = $('[data-act="removeAudio"]')
  if (!pause || !remove) return
  pause.hidden = !downloading
  pause.disabled = pauseDownload
  pause.textContent = pauseDownload ? '暂停中…' : '暂停下载'
  remove.hidden = downloading || !localSpeech
  remove.disabled = removingAudio
  $('[data-act="offline"]').disabled = downloading || removingAudio
}
function offlineStatus(value) {
  offline = value
  const target = $('[data-act="offline"]')
  if (target) target.textContent = value
  downloadControls()
}
function audioSize(bytes) {
  return (bytes / 1e6).toFixed(1) + ' MB'
}
async function showDownloadStatus(message) {
  if (downloading || !navigator.serviceWorker?.controller) return
  const data = await speechPacks()
  if (!data || downloading) return
  const { packs, paths } = data
  let count = 0, bytes = 0, missing = 0
  for (const [path, size] of packs) {
    bytes += size
    if (paths.has(path)) count++
    else missing += size
  }
  localSpeech = count > 0 || [...paths].some(path => new URL(path).pathname.endsWith('.bin'))
  const total = packs.size
  const hint = $('.packSize')
  if (hint) {
    hint.textContent = '共 ' + audioSize(bytes) + '，还需下载 ' + audioSize(missing)
    navigator.storage?.estimate?.().then(({ quota, usage }) => {
      if (quota - usage < missing) hint.textContent += '。可用空间可能不足，请先清理空间。'
    }).catch(() => {})
  }
  if (message) offlineStatus(message)
  else if (count === total) offlineStatus('语音包已就绪 · 检查完整性')
  else if (count) offlineStatus('继续下载 · ' + count + ' / ' + total + ' · ' + audioSize(missing))
  else offlineStatus('下载离线语音包 · ' + audioSize(bytes))
}
let pauseDownload = false
async function validAudioPack(response, path, size) {
  if (!response?.ok) return false
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength !== size) return false
  const expected = /-([a-f0-9]{16})\.bin$/.exec(path)?.[1]
  if (!expected) return true
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return Array.from(hash.subarray(0, 8), x => x.toString(16).padStart(2, '0')).join('') === expected
}
async function download() {
  if (downloading || removingAudio) return
  if (location.protocol === 'file:') return notify('离线版已包含全部内置语音')
  if (!navigator.serviceWorker?.controller) return notify('离线功能尚未就绪，请联网刷新后重试')
  pauseDownload = false
  downloading = true
  offlineStatus('正在检查语音包…')
  try {
    const data = await speechPacks()
    if (!data) {
      downloading = false
      offlineStatus('下载离线词句语音包')
      return notify('离线功能尚未就绪，请联网刷新后重试')
    }
    const { cache, packs } = data
    const queue = packs.entries()
    let completed = 0, failed = false, lastPaint = 0
    async function processNext() {
      while (!pauseDownload && !failed) {
        const next = queue.next()
        if (next.done) return
        const [path, size] = next.value
        const cached = await cache.match(path)
        if (!await validAudioPack(cached, path, size)) {
          if (cached) await cache.delete(path)
          const response = await fetch(path, { signal: AbortSignal.timeout?.(30000) })
          if (!await validAudioPack(response, path, size) || !(await cache.match(path))) {
            await cache.delete(path)
            throw Error()
          }
        }
        localSpeech = true
        completed++
        const now = performance.now()
        if (completed === 1 || now - lastPaint >= 150) {
          offlineStatus('检查与下载 ' + completed + ' / ' + packs.size)
          lastPaint = now
        }
      }
    }
    await Promise.all(Array.from({ length: 3 }, () => processNext().catch(() => { failed = true })))
    if (failed) throw Error()
    offlineStatus(completed < packs.size ? '已暂停 · 继续下载' : '语音包已就绪 · 检查完整性')
  } catch {
    offlineStatus('下载中断 · 继续下载')
  }
  downloading = false
  downloadControls()
  notify(offline)
  showDownloadStatus(offline).catch(() => {})
}
let slowLine = false

function voiceChoice(accent) {
  try {
    return localStorage.getItem('yaji:voice:' + accent)
  } catch {
    return null
  }
}

function voiceOptions(accent) {
  const voices = localVoices(accent)
  const selected = pendingVoices.get(accent) ?? voiceChoice(accent)
  const missing = selected && !voices.some(v => v.voiceURI === selected)
  return '<option value="">优先词库录音</option>' +
    (missing ? `<option value="${esc(selected)}" selected>原音色暂不可用</option>` : '') +
    voices.map((v) => `<option value="${esc(v.voiceURI)}" ${selected === v.voiceURI ? 'selected' : ''}>${esc(v.name)}</option>`).join('')
}
function refreshDeviceVoices() {
  const form = $('#settings')
  if (!form || !modal.open) return
  const local = form.querySelector('[name=deviceVoice]')
  const accent = form.elements.accent.value
  const only = form.elements.voice.value === 'offline'
  local.innerHTML = voiceOptions(accent)
  const hasVoice = !!local.value || local.options.length > 1
  local.closest('label').hidden = only || !hasVoice
  form.querySelector('.audioHint').textContent = only
    ? '内置录音支持离线下载。自建词需要设备音色。'
    : local.value
      ? '听音辨词使用词库录音。设备音色仅在本机生效。'
      : hasVoice ? '优先播放词库的自然录音，缺少时尝试设备音色。' : '默认播放词库录音。可用的设备音色会在此出现。'
}
window.speechSynthesis?.addEventListener?.('voiceschanged', refreshDeviceVoices)

function play(k, accent = s.accent, example = null, preview = false) {
  const phrase = !!example
  const host = modal.open ? modal : main
  const quiz = !modal.open && page === 'study' && historyIndex === null && !answer && current().type === 'listen'
  const label = example?.querySelector('.listenLine span')
  const progress = example?.querySelector('progress')
  const status = example?.querySelector('.lineStatus') || host.querySelector('.wordStatus')
  const target = preview ? host.querySelector(phrase ? '[data-act="audition sentence"]' : '[data-act="audition"]') :
    example || host.querySelector('.pron') || host.querySelector('.speaker')
  const text = phrase ? word(k).ex[0] : word(k).w
  const deviceVoice = preview ? $('#settings [name=deviceVoice]').value : voiceChoice(accent)
  // Frame updates change the bar only. Avoid reflowing live text or restarting the mascot.
  const paintProgress = value => {
    if (progress?.isConnected && (!progress.hasAttribute('value') || progress.value !== value)) progress.value = value
  }
  const update = (state, source, value) => {
    const active = ['loading', 'playing', 'paused'].includes(state)
    document.body.classList.toggle('listening', state === 'playing')
    YajiBuddy.voice(state === 'playing')
    if (target) target.dataset.playback = state
    if (label) {
      label.textContent = { idle: '听整句', loading: '加载中', buffering: '暂停', playing: '暂停', paused: '继续', ended: '重播', error: '重试' }[state]
      if (source === '设备本地语音' && active) progress.removeAttribute('value')
      else if (Number.isFinite(value)) paintProgress(value)
      else if (state === 'idle' || state === 'error' || state === 'loading') paintProgress(0)
    }
    const error = Object.hasOwn(dict, k) ? '请联网重试或下载离线包' : '请安装对应口音的本地英语语音'
    const name = accents[accent] + '音 · '
    const message = {
      idle: phrase ? name + '听整句' : '',
      loading: name + '正在加载…',
      buffering: name + '正在缓冲…',
      playing: name + (preview && source ? source : '播放中'),
      paused: name + '已暂停',
      ended: name + '已播完',
      error,
    }[state]
    if (status) {
      if (status.textContent !== message) status.textContent = message
    } else if (state === 'error') notify(message)
  }
  const voice = preview ? $('#settings [name=voice]').value : s.voice
  speak(k, text, { accent, voice, deviceVoice }, update, {
    phrase, quiz, builtin: Object.hasOwn(dict, k), speed: phrase && !preview && slowLine ? 0.8 : 1,
    progress: progress ? paintProgress : undefined,
  })
}

async function clearAudio() {
  if (downloading) return notify('请先暂停下载')
  const data = await speechPacks()
  if (!data) return notify('暂无离线语音')
  silence()
  // This cache belongs only to this site's voice downloads. Retired files
  // are kept across upgrades until the learner chooses to clear audio.
  for (const request of await data.cache.keys()) {
    if (new URL(request.url).pathname.endsWith('.bin')) await data.cache.delete(request)
  }
  await showDownloadStatus()
  notify('已移除离线语音，仍可联网收听')
}

function act(action, button, event, ready = false) {
  const [cmd, ...parts] = action.split(' '),
    k = parts.join(' ')
  const dialogStep = ['detail', 'backList', 'backWord', 'related', 'searchAll', 'nextLetter', 'openLetter', 'cloud', 'guestPreview', 'account']
  if (!ready && modal.open && dialogStep.includes(cmd)) {
    tide.swapDialog(() => act(action, button, event, true), ['backWord','backList','account'].includes(cmd) ? -1 : 1)
    return
  }
  switch (cmd) {
    case 'movement':
      movementMenu()
      break
    case 'wind':
      if (!['system','quiet','full'].includes(k)) return
      windMode=k
      try { localStorage.setItem('yaji:wind',windMode) } catch {}
      windState()
      movementMenu()
      modal.querySelector('[data-act="wind '+k+'"]')?.focus({preventScroll:true})
      break
    case 'runTour':
      if (!Object.hasOwn(nav,page)) return
      tide.closeDialog(modal)
      playTrail()
      break
    case 'mail':
      openMail()
      break
    case 'openLetter':
      unfoldLetter()
      break
    case 'nextLetter':
      if (modal.open && modal.classList.contains('fd-mail') && letterNo + 1 < mail.length) {
        letterNo++
        displayMail()
      }
      break
    case 'go':
      go(k)
      break
    case 'reload':
      location.reload()
      break
    case 'close':
      tide.closeDialog(modal)
      break
    case 'guestPreview':
      cloud.previewGuest()
      break
    case 'account':
    case 'cloud':
      cloud.panel()
      break
    case 'plan':
      quickPlan()
      break
    case 'settings':
      settings()
      break
    case 'theme': {
      const nextTheme = themeNow() === 'dark' ? 'light' : 'dark'
      if (s.theme !== nextTheme && !allowFirstEdit()) return
      switchSky(button,nextTheme)
      break
    }
    case 'switch':
      show('切换词书', Object.keys(books).map((b) => bookRow(b)).join(''))
      break
    case 'setbook':
      if (s.book !== k && !allowFirstEdit()) return
      s.book = k
      persist()
      go(page === 'library' ? 'home' : page)
      if (s.session) notify('已切换词书，未完成的一组仍可继续')
      break
    case 'month':
      monthOffset = k === '0' ? 0 : monthOffset + Number(k)
      $('.calendar').innerHTML = monthGrid()
      $('.calendar [data-act="month ' + k + '"]').focus({ preventScroll: true })
      break
    case 'trend':
      trend = k
      $('.trends').innerHTML = trendGraph()
      $('.trendTabs .chosen').focus({ preventScroll: true })
      break
    case 'day':
      dayDetail(k)
      break
    case 'greet':
      YajiBuddy.hello(event)
      if (button.matches('.yj-finish')) petals(button)
      break
    case 'daily':
      if (s.session) resume()
      else if (dueList(s).length) start('review')
      else if (!keys(s.book).length) add()
      else if (plan() && fresh().length) start('learn')
      else go('practice')
      break
    case 'retry':
      begin('retry', shuffle(reviewItems()).map(({ k, type }) => retrieval(k, type)))
      break
    case 'weakPractice':
      start('retry')
      break
    case 'context': {
      const item = current()
      silence()
      const response = button.closest('.response')
      const example = response.querySelector('.example')
      const prompt = response.querySelector('.thinking')
      const before = prompt.getBoundingClientRect().top
      if (example) {
        example.remove()
      } else {
        item.hint = true
        persist()
        response.insertAdjacentHTML('beforeend', exampleText(item.k, true))
      }
      button.setAttribute('aria-expanded', String(!example))
      button.innerHTML = icon('book-open', 16) + (example ? '看看语境' : '收起语境')
      const offset = before - prompt.getBoundingClientRect().top
      if (offset) tide.animate(prompt, [{ translate: '0 ' + Math.sign(offset) * 14 + 'px' }, { translate: 'none' }], 210)
      break
    }
    case 'clue':
      current().hint = true
      persist()
      button.textContent = current().type === 'card'
        ? '词性 · ' + word(current().k).zh.match(/^[a-z]+\./i)[0]
        : '首字母 · ' + expectedAnswer(current())[0]
      if ($('#spelling')) $('#spelling').focus()
      break
    case 'conceal':
      if (answer?.grade !== undefined || historyIndex !== null) break
      silence()
      delete s.session.feedback
      answer = null
      persist()
      refreshCard(false)
      readyQuestion()
      break
    case 'wordDirectory':
      wordDirectory()
      break
    case 'jumpWord': {
      const to = Number(k)
      if (!s.session || page !== 'study') break
      tide.closeDialog(modal)
      const delta = to - (historyIndex ?? s.session.index)
      if (delta) browseWord(delta)
      else main.querySelector('.browseAll')?.focus({preventScroll:true})
      // The animated fallback keeps the page inert until the dialog closes.
      if (modal.open) {
        const target = delta ? $('#spelling') || $('.flash') : $('.browseAll')
        modal.addEventListener('close', () => {
          if (!modal.open && target?.isConnected) target.focus({preventScroll:true})
        }, {once:true})
      }
      break
    }
    case 'peekMeaning':
      if (s.session && historyIndex > s.session.index) {
        previewDefinition = true
        main.querySelector('.response').innerHTML = info(viewedItem().k)
        focusReadingStart($('.flash'))
        tide.turn(true)
      }
      break
    case 'browse':
      browseWord(Number(k))
      break
    case 'returnStudy':
      browseWord(s.session.index - historyIndex)
      break
    case 'resume':
      resume()
      break
    case 'start':
      start(k)
      break
    case 'replace':
      start(k, true)
      break
    case 'reveal':
      reveal()
      break
    case 'unknown':
      reveal(0)
      break
    case 'grade':
      if (!answer && k !== 'skip') break
      advance(k === 'skip' ? 'skip' : Number(k))
      break
    case 'choice': {
      const i = current(),
        choice = i.choices[Number(k)]
      reveal(
        choice === i.k ? 2 : 0,
        choice === i.k ? '' : i.type === 'meaning' ? short(choice) : word(choice).w,
      )
      break
    }
    case 'advance':
      if (answer?.grade !== undefined) advance(answer.grade)
      break
    case 'star': {
      if (!allowFirstEdit()) return
      const focused = document.activeElement === button
      const parent = button.parentElement
      s.stars = s.stars.includes(k) ? s.stars.filter((v) => v !== k) : [...s.stars, k]
      persist()
      button.outerHTML = star(k)
      parent.querySelector('.gold')?.classList.add('justSaved')
      if (page === 'library') main.innerHTML = library()
      if (selected === 'stars' && $('#results')) results()
      if (focused) parent.querySelector('[data-act^="star "]')?.focus({ preventScroll: true })
      break
    }
    case 'search':
      list('all')
      break
    case 'list':
      list(k)
      break
    case 'related':
      if (!modal.open) {
        detailFromList = false
        detailTrail = []
      } else {
        detailTrail.push(detailKey)
      }
      detail(k)
      break
    case 'backWord':
      detail(detailTrail.pop())
      break
    case 'detail':
      listScroll = modal.scrollTop
      listQuery = $('#query').value
      detailTrail = []
      detailFromList = true
      detail(k)
      break
    case 'backList': {
      list(selected, listQuery, limit, false)
      modal.scrollTop = listScroll
      const row = [...modal.querySelectorAll('.result button:first-child')].find(button => button.dataset.act === 'detail ' + detailKey)
      row?.focus({preventScroll:true})
      break
    }
    case 'searchAll':
      list('all', $('#query').value)
      break
    case 'clearQuery':
      filter = $('#query').value = ''
      limit = 40
      modal.scrollTop = 0
      results()
      $('#query').focus()
      break
    case 'more':
      limit += 40
      results()
      break
    case 'add':
      add()
      break
    case 'collect':
      if (!allowFirstEdit()) return
      s.custom[k] = { w: word(k).w, zh: word(k).zh }
      persist()
      detail(k)
      if (page === 'library') main.innerHTML = library()
      break
    case 'remove':
      removeWord(k)
      break
    case 'restore':
      s.cards[k].skipped = false
      s.cards[k].due = Date.now()
      persist()
      detail(k)
      notify('已加入到期复习')
      break
    case 'play':
      play(k || viewedItem().k)
      break
    case 'audition':
      if (['loading', 'buffering', 'playing'].includes(button.dataset.playback)) silence()
      else play('perfect', $('#settings [name=accent]').value, k === 'sentence' ? $('#settings .voiceTry') : null, true)
      break
    case 'translate': {
      const text = setTranslation(button, button.getAttribute('aria-expanded') !== 'true')
      if (!text.hidden && button.closest('.flash')) text.scrollIntoView({block:'nearest'})
      break
    }
    case 'rate': {
      slowLine = !slowLine
      const example = button.closest('.example')
      document.querySelectorAll('.rate').forEach((el) => { el.textContent = slowLine ? '0.8×' : '1.0×' })
      if (example.dataset.playback === 'loading' ||
          (['playing', 'paused', 'buffering'].includes(example.dataset.playback) && !changeSpeechRate(k, slowLine ? 0.8 : 1)))
        play(k, example.dataset.accent || s.accent, example)
      break
    }
    case 'line': {
      const example = button.closest('.example')
      if (['playing', 'paused', 'buffering'].includes(example.dataset.playback)) togglePause()
      else play(k, example.dataset.accent || s.accent, example)
      break
    }
    case 'stop': {
      const example = button.closest('.example')
      silence()
      example.dataset.playback = 'idle'
      example.querySelector('progress').value = 0
      example.querySelector('.listenLine span').textContent = '听整句'
      example.querySelector('.lineStatus').textContent = accents[example.dataset.accent || s.accent] + '音 · 已停止'
      break
    }
    case 'pauseDownload':
      pauseDownload = true
      downloadControls()
      break
    case 'removeAudio':
      if (downloading) return notify('请先暂停下载')
      if (!window.confirm('移除本机的离线发音？学习记录会保留，之后可以重新下载。')) break
      removingAudio = true
      downloadControls()
      clearAudio().catch(() => notify('请稍后重试')).finally(() => {
        removingAudio = false
        downloadControls()
      })
      break
    case 'sound': {
      // Try a pronunciation for this card only. Never overwrite an account preference.
      const accent = parts[0]
      const key = parts.slice(1).join(' ')
      const host = modal.open ? modal : main
      silence()
      button.closest('.pron')?.querySelectorAll('button').forEach(el => el.classList.toggle('preferred', el === button))
      host.querySelectorAll('.example').forEach(el => {
        if (el.querySelector('.listenLine')?.dataset.act !== 'line ' + key) return
        el.dataset.accent = accent
        el.dataset.playback = 'idle'
        el.querySelector('progress').value = 0
        el.querySelector('.listenLine span').textContent = '听整句'
        el.querySelector('.lineStatus').textContent = accents[accent] + '音 · 听整句'
      })
      play(key, accent)
      break
    }
    case 'sources':
      sources()
      break
    case 'export':
      exportData()
      break
    case 'import':
      $('#backup').click()
      break
    case 'confirm':
      if (cloud.signedIn) return
      backup.revision = s.revision
      s = backup
      backup = null
      persist()
      go('home')
      notify('已恢复学习进度')
      break
    case 'offline':
      download()
      break
  }
}
// A reveal replaces its button under the pointer. Keep the identity of the
// particular answer, so another card (or a new reveal) can never inherit it.
let pointerReveal
function repeatsReveal(e) {
  if (!pointerReveal || pointerReveal.answer !== answer ||
      !s.session || historyIndex !== null || pointerReveal.item !== current()) return false
  const { x, y, time, type } = pointerReveal
  if (type !== e.pointerType || e.timeStamp - time >= 250) return false
  if (Math.hypot(e.clientX - x, e.clientY - y) > (type === 'touch' ? 22 : 16)) return false
  // Measure a burst between adjacent clicks, but keep the original center
  // so that moving to another rating always works, even after a stray tap.
  pointerReveal.time = e.timeStamp
  return true
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  // The return button can uncover an unanswered question, an exercise
  // submit button, a rating or Next. Consume only the same pointer burst.
  if (button && e.detail && (button.classList.contains('grade') ||
      (pointerReveal?.returning && main.contains(button) && !button.closest('.wordPager'))) && repeatsReveal(e)) {
    e.preventDefault()
    return
  }
  if (button?.hasAttribute('data-act')) {
    e.preventDefault()
    if (button.classList.contains('grade') && e.detail) tide.burst(e, button)
    pointerReveal = undefined
    act(button.dataset.act, button, e)
    const returning = button.dataset.act === 'returnStudy' || /^(browse|jumpWord) /.test(button.dataset.act)
    if (e.detail && s.session && historyIndex === null &&
        (returning || (button.dataset.act === 'reveal' && answer))) {
      pointerReveal = { item: current(), answer, returning, x: e.clientX, y: e.clientY, time: e.timeStamp, type: e.pointerType }
    }
  }
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      tide.closeDialog(modal)
  }
})
document.addEventListener('input', (e) => {
  if (e.target.matches('textarea[data-note]')) updateNote(e.target)
  if (e.target.matches('#add textarea')) {
    saveAddDraft(e.target.value)
    e.target.removeAttribute('aria-invalid')
    const status = $('#draftHint')
    if (status.textContent !== draftHint(false)) status.textContent = draftHint(false)
  }
  if (e.target.id === 'spelling') {
    s.session.draft = e.target.value
    clearTimeout(draftTimer)
    draftTimer = setTimeout(persist, 400)
  }
  if (e.target.id === 'query') {
    filter = e.target.value.trim().toLowerCase()
    modal.scrollTop = 0
    limit = 40
    results()
  }
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'backup') restore(e.target.files[0])
  if (e.target.form?.id === 'settings' && ['accent','voice','deviceVoice'].includes(e.target.name)) {
    silence()
    if (e.target.name === 'deviceVoice')
      pendingVoices.set(e.target.form.elements.accent.value, e.target.value)
    refreshDeviceVoices()
    $('#settings .wordStatus').textContent = ''
  }
  if (e.target.name === 'order') $('.orderHint').hidden = e.target.value !== 'exam'
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'quickPlan') {
    const data = new FormData(e.target)
    if ((s.goal !== Number(data.get('goal')) || s.batch !== Number(data.get('batch'))) &&
        !allowFirstEdit()) return
    s.goal = Number(data.get('goal'))
    s.batch = Number(data.get('batch'))
    adjustBatch(s)
    persist()
    go(page)
    notify('学习计划已更新')
  } else if (e.target.id === 'settings') {
    const data = new FormData(e.target)
    const changesAccount =
      (data.get('appearance') !== 'system' && s.theme !== data.get('appearance')) ||
      s.goal !== Number(data.get('goal')) || s.batch !== Number(data.get('batch')) ||
      ['accent', 'voice', 'order'].some(key => s[key] !== data.get(key)) ||
      s.autoplay !== data.has('autoplay')
    if (changesAccount && !allowFirstEdit()) return
    selectDisplay(data.get('appearance'))
    s.goal = Number(data.get('goal'))
    s.batch = Number(data.get('batch'))
    s.accent = data.get('accent')
    s.voice = data.get('voice')
    try {
      for (const [accent, uri] of pendingVoices)
        localStorage.setItem('yaji:voice:' + accent, uri)
    } catch {
      notify('设备音色偏好保存失败')
    }
    s.order = data.get('order')
    s.autoplay = data.has('autoplay')
    adjustBatch(s)
    persist()
    tide.closeDialog(modal)
    if (page === 'study' && !s.session) go('home')
    else go(page)
    notify('设置已保存')
  } else if (e.target.id === 'retype') {
    const input = e.target.querySelector('input')
    if (input.value.trim().toLowerCase() === expectedAnswer(current())) {
      e.target.hidden = true
      $('#retypeStatus').textContent = '这次拼对了！'
      $('#retypeStatus').classList.add('textGreen')
      $('.correction').classList.add('corrected')
      $('.correction b').hidden = true
      $('[data-act="advance"]').focus()
    } else {
      $('#retypeStatus').textContent = '再看看标出的字母'
      input.select()
    }
  } else if (e.target.id === 'add') addWords($('#add textarea').value)
  else if (e.target.id === 'test') {
    const v = $('#spelling').value.trim()
    const item = current()
    const target = expectedAnswer(item)
    if (v) reveal(v.toLowerCase() === target ? 2 : 0, v)
  }
})
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || modal.open || !s) return
  if (e.key === 'Escape' && page === 'study' && !main.inert && s.session)
    return historyIndex !== null ? browseWord(s.session.index-historyIndex) : go(resumePage)
  if (e.target.matches('input,select,textarea,summary,a')) return
  if (e.key === '/') {
    e.preventDefault()
    list('all')
    return
  }
  if (page !== 'study' || main.inert || !s.session) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    browseWord(e.key === 'ArrowLeft' ? -1 : 1)
    return
  }
  if (e.key === 'p' && (historyIndex !== null || answer || ['card', 'listen', 'meaning'].includes(current().type)))
    return play(viewedItem().k)
  if (e.key === 'f') return main.querySelector('[data-act^="star "]')?.click()
  if (historyIndex !== null) return
  let action
  if ([' ', 'Enter'].includes(e.key) && !e.target.closest('button'))
    action = answer ? answer.grade === undefined ? 'conceal' : 'advance' : 'reveal'
  if (/^[1-4]$/.test(e.key)) action = (answer ? 'grade ' : 'choice ') + (Number(e.key) - 1)
  if (action) {
    const control = main.querySelector('[data-act="' + action + '"]')
    if (control) {
      e.preventDefault()
      control.click()
    }
  }
})
function tick() {
  const now = Date.now()
  if (page === 'study' && historyIndex === null && !modal.open && s?.session && !failed) {
    const elapsed = Math.floor((Math.min(now, lastActive + 45000) - lastTick) / 1000)
    if (elapsed > 0) {
      lastTick = addStudyTime(s, lastTick, lastTick + elapsed * 1000)
      persist()
    }
  } else lastTick = now
  if (draftTimer !== undefined) persist()
}
for (const type of ['pointerdown', 'keydown', 'scroll']) {
  document.addEventListener(
    type,
    () => {
      if (Date.now() - lastActive > 45000) lastTick = Date.now()
      lastActive = Date.now()
    },
    { passive: true },
  )
}
window.addEventListener('blur', silence)
modal.addEventListener('close', () => {
  silence()
  if (refreshAfterClose && canApply()) {
    refreshAfterClose = false
    head()
    if (page === 'home') main.innerHTML = home()
  }
  cloud.schedule(4000)
  if (draftTimer !== undefined) persist()
  if (page === 'practice') {
    for (const mode of ['stars', 'stage', 'review']) {
      const caption = main.querySelector(`[data-act="start ${mode}"] small`)
      if (caption) caption.textContent = cardCaption(mode)
    }
  }
  const count = $('.noteCount')
  if (count) count.textContent = Object.keys(s.notes).length
  lastTick = lastActive = Date.now()
})
function suspendStudy() {
  tick()
  cloud.flush()
  silence()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspendStudy()
  else lastTick = lastActive = Date.now()
})
window.addEventListener('pagehide', suspendStudy)
async function enableOffline() {
  const sw = navigator.serviceWorker
  let controller = sw.controller
  sw.addEventListener('controllerchange', () => {
    if (controller && controller !== sw.controller) {
      const update = document.createElement('button')
      update.type = 'button'
      update.className = 'getUpdate'
      update.textContent = '新版已就绪 · 刷新'
      update.onclick = () => { suspendStudy(); location.reload() }
      document.querySelector('.getUpdate')?.remove()
      document.body.append(update)
    }
    controller = sw.controller
  })
  // An update under an older query URL can already control the new
  // shell. Installing a second worker for a query-only change can race
  // an immediate offline reload. Reuse this site's active registration.
  const own = controller && new URL(controller.scriptURL).pathname === new URL('./sw.js', location.href).pathname
  const registration = own ? await sw.ready
    : await sw.register('./sw.js?v=35lake1', { updateViaCache: 'none' })
  if (own && navigator.onLine) registration.update().catch(() => {})
  window.addEventListener('online', () => registration.update().catch(() => {}))
}
async function boot() {
  try {
    const [stored, words, ipa] = await Promise.all([
      guest.load(),
      fetch('./data/words.json?v=35lake1').then((r) => r.json()),
      fetch('./data/uk.tsv?v=35lake1').then((r) => r.text()),
    ])
    dict = words
    headwords = Object.keys(dict)
    uk = Object.fromEntries(
      ipa
        .trim()
        .split('\n')
        .map((line) => line.split('\t')),
    )
    lists = Object.fromEntries(Object.keys(books).map((b) => [b, []]))
    for (const key of headwords) {
      for (const book of dict[key].b) lists[book].push(key)
    }
    s = await cloud.boot(dict, validate(stored, dict))
    readAddDraft()
    // Keep a returning reader's saved theme. New devices start in system mode.
    if (!displayRoot.dataset.appearance && !cloud.signedIn && !s.revision && s.theme === 'light')
      selectDisplay('system')
    go('home')
    if (new URLSearchParams(location.search).get('tour') === '1' && !modal.open) {
      // This is a one-shot tour. Reload resumes the reader, never the demo.
      if(location.protocol!=='file:') try {
        const address=new URL(location.href)
        address.searchParams.delete('tour')
        history.replaceState(history.state,'',address)
      } catch {}
      // Never override a reduced-motion device by following a link.
      if (reduceMotion.matches) movementMenu()
      else playTrail()
    }
    if (cloud.signedIn) cloud.schedule(150)
    window.speechSynthesis?.getVoices()
    if (location.protocol !== 'file:' && 'serviceWorker' in navigator)
      enableOffline().catch(() => notify('暂时无法离线使用'))
    setInterval(() => {
      if (document.hidden || failed) return
      tick()
      if (
        !modal.open &&
        page === 'home' &&
        (lastDate !== day() ||
          dueList(s).length !== Number($('.hero')?.dataset.due))
      ) {
        main.innerHTML = home()
        lastDate = day()
      }
    }, 10000)
  } catch (e) {
    console.error(e)
    main.innerHTML = `<div class="empty panel"><h2>无法打开词书</h2><p>请检查网络和浏览器存储权限，再重新载入。</p>${btn('reload', '重新载入', 'primary')}</div>`
  }
}
boot()
