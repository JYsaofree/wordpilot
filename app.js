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
} from './engine.js?v=37tide24pages1'
import * as guest from './storage.js?v=37tide24pages1'
import * as engine from './engine.js?v=37tide24pages1'
import { fullVocabulary, starterVocabulary } from './startup.js?v=37tide24pages1'
import { hasLogin, offlineIdentity } from './cloud/auth.mjs?v=37tide24pages1'
import { createPanel } from './cloud/panel.mjs?v=37tide24pages1'
import { YajiBuddy, YajiField } from './buddy.js?v=37tide24pages1'
import { installTide } from './tide.js?v=37tide24pages1'
import { setStarterClips, prepareDictation, speak, silence, speechTime, speechEnding, clearReplay, audioIndex, voiceIndex, localVoices, changeSpeechRate, togglePause } from './sound.js?v=37tide24pages1'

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
const btn = (action, label, cls = '', title = '', tooltip = true) =>
  `<button class="${cls}" data-act="${esc(action)}" ${title ? `aria-label="${title}"` + (!tooltip || cls === 'rate' || cls === 'brand' ? '' : ` title="${title}"`) : ''}>${label}</button>`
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
  blank: '在语境中回忆单词',
  errors: '集中复习易错词',
  random: '随机抽取本书单词',
  stage: '测验本书已学词汇',
  stars: '回顾已收藏的单词',
}
const accents = { us: '美', gb: '英' }
let s,
  dict,
  starter,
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
const fresh = (cap = Infinity) => {
  const pending = []
  for (const k of keys(s.book)) {
    if (!Object.hasOwn(s.cards, k)) pending.push(k)
    if (pending.length >= cap) break
  }
  return pending
}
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
function confirmAt(button, text) {
  if (failed) return
  if (!button?.getClientRects().length) return notify(text)
  // Announce the result without putting the toast over the restored focus.
  $('#toast').textContent = text
  button.classList.add('actionSaved')
  clearTimeout(button.savedTimer)
  button.savedTimer = setTimeout(() => button.classList.remove('actionSaved'), 1500)
}
// Save personal notes and spelling drafts after a short pause, and synchronously journal any
// outstanding change when leaving the document.
let draftTimer,
  refreshAfterClose = false
const canApply = () => !failed && (page === 'home' || page === 'finish')
const web = location.protocol !== 'file:'
// A guest preview still uses network-free word indexes and the local cache.
const useAccounts = web && document.documentElement?.dataset?.accounts !== 'off'
const cloud = useAccounts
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
        if (page === 'finish' && s.session) {
          main.querySelector('.groupCheck')?.remove()
          if (modal.open && (modal.classList.contains('recallDialog') || modal.classList.contains('batchDialog'))) tide.closeDialog(modal)
        }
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
function persist(onSaved, state = s) {
  clearTimeout(draftTimer)
  draftTimer = undefined
  if (failed) return
  cloud.save(state, (msg) => {
    failed = true
    if (replacing) {
      replacing = false
      modal.inert = false
      $('#toast').classList.remove('show')
    }
    tide.closeDialog(modal)
    main.innerHTML = `<div class="panel empty">${esc(msg)}${btn('reload', '刷新页面', 'primary')}</div>`
    $('header').innerHTML = ''
  }, onSaved)
}
function focusReadingStart(container) {
  if (document.activeElement === container) return
  container.tabIndex = -1
  container.focus({ preventScroll: true })
}
const displayRoot = document.documentElement
const systemNight = matchMedia('(prefers-color-scheme: dark)')
// Motion is local to this screen. It is never written into study snapshots.
const deviceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const reduceMotion = new EventTarget()
let windMode = 'system'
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
function displayMode() {
  return displayRoot.dataset.appearance === 'system' ? 'system' : s.theme
}
function selectDisplay(value) {
  if (!['light', 'dark', 'system'].includes(value)) return
  displayRoot.dataset.appearance = value
  if (value !== 'system') s.theme = value
}
function themeNow() {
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
  if (displayRoot.dataset.theme !== value) displayRoot.dataset.theme = value
  document.querySelector('meta[name="theme-color"]').content = value === 'dark' ? '#000000' : '#f7f7ef'
  if (displayRoot.dataset.appearance !== displayMode()) displayRoot.dataset.appearance = displayMode()
  try {
    if (localStorage.getItem('yaji:appearance') !== displayMode())
      localStorage.setItem('yaji:appearance', displayMode())
  } catch {}
}
systemNight.addEventListener('change', () => {
  if (s && !failed && displayMode() === 'system') head()
})

YajiBuddy.attach(main, reduceMotion, modal, speechTime)
const tide = installTide({ main, modal, routes: nav, go, reduced: reduceMotion, browse: browseWord })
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
      ${useAccounts ? cloud.badge : ''}${ib('theme', 'moon', '切换到深色模式')}${ib('settings', 'settings', '设置')}</div></div>`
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
// Keep focus and preview callbacks with the content that requested the close.
// A queued close from a previous opening must not consume them.
const afterDialogClose = []
let dialogCleanup
function show(title, body, cls = '', action = '') {
  clearTimeout(dialogCleanup)
  unbindPlan?.()
  afterDialogClose.length = 0
  silence()
  $('#toast').classList.remove('show')
  if (!modal.open) {
    backup = null
    tick()
  }
  modal.className = cls
  tide.prepareDialog(modal)
  modal.innerHTML = `<div class="row modalTitle"><h2 id="title">${title}</h2>${ib('close', 'x', '关闭')}${action}</div>${body}`
  if (!modal.open) {
    tide.openDialog(modal)
  } else {
    focusReadingStart($('#title'))
    tide.dialogIn(modal)
  }
  modal.scrollTop = 0
}
function go(to, {focusNavigation = false, restoreView, afterRender, timeRecorded = false} = {}) {
  actionId++
  $('#toast').classList.remove('show')
  silence()
  tide.closeDialog(modal)
  if (failed) return
  tide.cancel()
  const from = document.body.dataset.page
  const turnFrom = from === 'study' && to === 'study' ? tide.glide() : null
  const garden = from === 'home' && to === 'study' && !reduceMotion.matches
    ? main.querySelector('.currentBook .yj-body')?.getBoundingClientRect() : null
  tide.navigate(from, to, () => {
    if (failed) return
    if (page === 'study' && !timeRecorded) tick()
    if (restoreView && to === 'stats') monthOffset = restoreView.month
    else if (page !== 'stats') monthOffset = 0
    page = to
    historyIndex = null
    savedReading = null
    if (canApply()) cloud.schedule()
    answer = page === 'study' ? s.session.feedback || null : null
    if (from !== page || page !== 'study') {
      document.body.dataset.page = page
      head()
      document.title = '芽记单词 · ' + (nav[to]?.[0] || '单词学习')
    }
    const reuseCard = from === 'study' && page === 'study' && timeRecorded && !restoreView &&
      current().type === 'card' && !answer && !!main.querySelector('.wordFace .fd-path')
    if (reuseCard) {
      // Flush scroll and transfer focus while the previous controls are still
      // mounted. The same focusable section survives the content replacement.
      if (scrollX || scrollY) window.scrollTo(0, 0)
      nextReadingCard()
    } else {
      main.innerHTML = { home, library, practice, stats, study, finish }[page]()
      if (page === 'stats') connectStats()
      window.scrollTo(0, restoreView?.top ?? 0)
    }
    if (page === 'study') readyQuestion()
    else if (restoreView?.focus) restoreView.focus()
    else if (main.querySelector('h1')) focusReadingStart(main.querySelector('h1'))
    tide.enter(from, to, garden, reuseCard ? 0 : undefined)
    if (turnFrom) landReading(turnFrom, 1)
    if (focusNavigation) $('nav [data-act="go ' + to + '"]')?.focus({preventScroll:true})
    afterRender?.()
  })
}
// Device-only launchers. The order is independent from study records and sync.
const pinStorage = 'yaji:quick-tools:v1'
const extraTools = {
  dictation: ['听写整句', '连听三遍，逐词订正'],
  contextRecall: ['语境拾词', '看中文，回想英文'],
  orderRound: ['连词成句', '排列单词，再听整句'],
  pairBook: ['易混词对', '对照记忆与默写'],
}
const pinChoices = ['spell','listen','blank','errors','dictation','contextRecall','orderRound','pairBook','stars','random']
const pinDefault = ['spell','listen','dictation','errors']
function readPins() {
  try {
    const a = JSON.parse(localStorage.getItem(pinStorage))
    if (Array.isArray(a) && a.length === 4 && new Set(a).size === 4 &&
        a.every(k => pinChoices.includes(k))) return a
  } catch {}
  return pinDefault.slice()
}
function changePin(list, slot, key) {
  const next = list.slice()
  const at = next.indexOf(key)
  if (at >= 0) next[at] = next[slot]
  next[slot] = key
  return next
}
let pinnedTools = readPins()
const pinLabel = key => extraTools[key]?.[0] || modes[key]
// Each tool keeps its artwork in shared viewBox coordinates for the slot preview.
const pinArt = {
  dictation: `<g transform="rotate(-6 32 32)">
    <rect x="5" y="12" width="54" height="42" rx="9" fill="#ef9375"/>
    <path d="M10 37h44M14 51l4-10h28l4 10" fill="#ffd987"/>
    <rect x="11" y="18" width="42" height="18" rx="8" fill="#fff2cb"/>
    <g class="fd-tick" fill="#649f9e"><circle cx="21" cy="27" r="5"/><circle cx="43" cy="27" r="5"/></g>
    <path d="M27 27h10M23 46h1m16 0h1" stroke-width="3"/></g>`,
  contextRecall: `<path d="M21 20h31q7 0 7 7v16q0 6-7 6h-2l1 9-13-9H21q-7 0-7-7V28q0-8 7-8" fill="#ffce72"/>
    <g class="fd-tick"><path d="M13 7h27q8 0 8 8v14q0 8-8 8H25L12 46l1-9q-8 0-8-8V15q0-8 8-8Z" fill="#8cd8b3"/>
    <path d="m18 29 7-15h2l7 15m-13-5h10" stroke-width="3.4"/></g>`,
  orderRound: `<rect x="5" y="12" width="29" height="16" rx="5" fill="#ffca69"/><rect x="39" y="12" width="20" height="16" rx="5" fill="#f49377"/>
    <g class="fd-tick"><rect x="5" y="35" width="16" height="16" rx="5" fill="#88c5ef"/><rect x="26" y="35" width="33" height="16" rx="5" fill="#85d6bc"/>
    <path d="M12 20h13m10 23h15"/></g>`,
  pairBook: `<g transform="rotate(-11 24 32)"><rect x="6" y="9" width="34" height="44" rx="5" fill="#9ad9cc"/>
    <path d="m14 34 6-15 6 15m-10-5h8" stroke-width="3"/></g>
    <g transform="rotate(9 42 36)"><rect x="26" y="12" width="31" height="44" rx="5" fill="#ffe39e"/>
    <path d="M37 43V25h6q9 4 0 9 10 5 0 9Zm0-9h6" stroke-width="3"/></g>`,
  stars: `<path d="m8 22 20-4L50 9q4-1 5 4l3 34-22 8-25-2Z" fill="#8bc7d9"/>
    <path class="fd-tick" d="m29 5 8 14 16 2-12 12 3 16-15-8-15 8 3-16L5 21l16-2Z" fill="#ffd166"/>
    <path d="m25 24 4-8" stroke="#fff0b2" stroke-width="3"/>`,
}
function pinIcon(key) {
  return pinArt[key] ? `<svg class="fd-tool" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="var(--pen)" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round">${pinArt[key]}</g></svg>` : YajiField.tool(key)
}

function homeTools() {
  return pinnedTools.map(key => {
    const info = extraTools[key]
    if (!info && key !== 'stars') return shortcut(key)
    const detail = info ? info[1] : s.stars.length ? s.stars.length + ' 个收藏词' : labels.stars
    return btn(info ? key : 'start stars', pinIcon(key) +
      '<div>' + pinLabel(key) + '<small>' + detail + '</small></div>', 'drill')
  }).join('')
}
function editHomeTools(trigger) {
  trigger.focus({preventScroll:true})
  let selected=0, draft=pinnedTools.slice()
  show('自选快捷练习', `<div class="pinEditor">
    <p class="pinExplain">先选位置，再选练习。已选项可互换。</p>
    <div class="pinTray" role="group" aria-label="首页位置">${draft.map((_,i) =>
      `<button type="button" data-slot="${i}"></button>`).join('')}</div>
    <p class="pinHint" role="status"></p>
    <div class="pinCatalog" role="group" aria-label="选择练习">${pinChoices.map(k =>
      `<button type="button" data-tool="${k}">${pinIcon(k)}<span>${pinLabel(k)}</span><b aria-hidden="true"></b></button>`).join('')}</div>
    <div class="pinFoot"><button type="button" data-reset>恢复默认</button>
      <button type="button" data-apply class="primary">保存到首页</button></div>
    </div>`, 'pinPicker')
  const ui=modal.querySelector('.pinEditor')
  const slots=ui.querySelectorAll('[data-slot]')
  function render() {
    slots.forEach((button,i) => {
      const key=draft[i]
      if (button.dataset.key !== key) {
        button.dataset.key=key
        button.innerHTML=pinIcon(key)+'<span>'+pinLabel(key)+'</span>'
        button.setAttribute('aria-label','第 '+(i+1)+' 位，'+pinLabel(key))
        if (!reduceMotion.matches) tide.animate(button.firstElementChild,
          [{transform:'scale(.74) translateY(4px)'},{transform:'scale(1.09) translateY(-2px)',offset:.62},{transform:'none'}],275)
      }
      button.setAttribute('aria-pressed',String(selected===i))
    })
    ui.querySelector('.pinHint').textContent='第 '+(selected+1)+' 位 · '+pinLabel(draft[selected])
    for (const b of ui.querySelectorAll('[data-tool]')) {
      const k=b.dataset.tool, pos=draft.indexOf(k)
      b.querySelector('b').textContent=pos<0?'':String(pos+1)
      b.setAttribute('aria-label',pinLabel(k)+(pos<0?'，放到第 '+(selected+1)+' 位':
        pos===selected?'，当前练习':'，与第 '+(pos+1)+' 位互换'))
      b.setAttribute('aria-pressed',String(pos===selected))
    }
  }
  render()
  ui.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if (!b || !ui.isConnected || modal.inert) return
    if (b.hasAttribute('data-slot')) selected=Number(b.dataset.slot)
    else if (b.hasAttribute('data-tool')) draft=changePin(draft,selected,b.dataset.tool)
    else if (b.hasAttribute('data-reset')) {draft=pinDefault.slice();selected=0}
    else if (b.hasAttribute('data-apply')) {
      let saved=true
      try { localStorage.setItem(pinStorage,JSON.stringify(draft)) } catch { saved=false }
      pinnedTools=draft.slice()
      const tiles=main.querySelector('.quick .drills')
      if (tiles) tiles.innerHTML=homeTools()
      afterDialogClose.push(()=>{
        if (modal.open || !trigger.isConnected) return
        trigger.focus({preventScroll:true})
        if (saved) confirmAt(trigger,'快捷练习已保存')
        else notify('浏览器未能保存，本次打开期间有效')
      })
      tide.closeDialog(modal)
      return
    }
    render()
  })
}


function shortcut(m) {
  let description = page === 'practice' && m === 'blank' ? '补全例句' : labels[m]
  if (m === 'errors') {
    const count = errors().length
    if (count) description = count + ' 个错词'
    else if (page === 'practice') description = '暂无错词'
  }
  return btn('start ' + m, YajiField.tool(m) + `<div>${modes[m]}<small>${description}</small></div>`, 'drill')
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
  const remaining = date === day() && due ? '<p>今天稍后还有 ' + due + ' 词到期</p>' : ''
  if (page === 'stats') {
    const summary = d
      ? `<div class="dayTotals">
          <div><small>${icon('sprout', 16)}新学</small><b>${d.new} 词</b></div>
          <div><small>${icon('repeat', 16)}到期复习</small><b>${d.review} 词</b></div>
        </div>
        <dl>
          <div><dt>练习</dt><dd>${d.answers} 次</dd></div>
          <div><dt>认识或答对</dt><dd>${d.correct} 次</dd></div>
          <div><dt>学习时长</dt><dd>${Math.floor(d.seconds / 60)} 分 ${d.seconds % 60} 秒</dd></div>
        </dl>`
      : `<p class="dayNotice">${icon(future ? 'clock-3' : 'notebook-pen')}
          ${future ? '预计有 ' + due + ' 个单词到期复习' : '这一天没有学习记录'}</p>`
    const preview = due
      ? btn('reviewPlan ' + date, '查看待复习的 ' + due + ' 词' + icon('chevron-right', 16), 'primary wide') : ''
    return show(date, summary + remaining + preview + btn('close', '知道了', 'sub wide'), 'statsDay')
  }
  const content = d
    ? `<div class="dayReport"><b>新学 ${d.new} 词 · 到期复习 ${d.review} 词</b>
        <p>练习 ${d.answers} 次，认识或答对 ${d.correct} 次</p>
        <p>学习 ${Math.floor(d.seconds / 60)} 分 ${d.seconds % 60} 秒</p></div>`
    : `<p>${future ? '预计有 ' + due + ' 个单词到期复习' : '这一天没有学习记录'}</p>`
  const action = btn('go stats', '查看学习统计' + icon('arrow-right', 17), 'sub wide')
  show(date, content + remaining + action)
}
function weakWords() {
  return Object.keys(s.cards).filter((k) => {
    const card = s.cards[k]
    return !card.skipped && (card.error || card.lastGrade === 1)
  }).sort((a, b) => (s.cards[b].gradedAt || 0) - (s.cards[a].gradedAt || 0))
}

// Summary views need a count or the nearest deadline, never a sorted queue.
// Keep the learning engine's dueList() for actual review order.
function countDue(now = Date.now()) {
  let count = 0
  for (const card of Object.values(s.cards))
    if (!card.skipped && card.due <= now) count++
  return count
}
function upcoming() {
  let next
  for (const card of Object.values(s.cards))
    if (!card.skipped && (!next || card.due < next.due)) next = card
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
    notify(s.session ? '先学完这一组，再来收信吧' : '收进几个单词后，小兔就能寄信啦')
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
  show('小兔来信', `<div class="fd-letter">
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

function greeting(message) {
  return `<button class="greet" data-act="greet" aria-label="和小兔打招呼，按住可以摸摸头" aria-expanded="false">
          <span hidden role="status">${esc(message)}</span>
        </button>`
}

function readingBuddy(message) {
  return `<div class="bookPlate budGarden yj-small">
    ${YajiBuddy.draw('garden', s.days[day()]?.new || 0, s.goal)}
    ${greeting(message)}
  </div>`
}

function home() {
  const now = new Date()
  const today = s.days[day()] || {}
  const due = countDue()
  const learned = studied(s.book).length
  const total = keys(s.book).length
  const target = plan()
  const remaining = Math.min(target, total - learned)
  const done = today.new || 0
  const fill = Math.min(1, done / s.goal)
  const session = s.session
  let title = '今日计划完成'
  let action = '自由练习'
  let hint = '今天新学了 ' + (today.new || 0) + ' 个词'
  let message = '辛苦啦，明天见'
  if (session) {
    title = `这组还剩 <span class="taskCount"><em>${session.items.length - session.index}</em> 词</span>`
    action = '继续学习'
    message = session.index ? '接着上次的进度来吧' : '从这组的第一个词开始吧'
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
    hint = due > s.batch ? '分 ' + Math.ceil(due / s.batch) + ' 组复习 · 本组 ' + s.batch + ' 词' : '到期复习 · 本组 ' + due + ' 词'
    message = '先看看还记得多少'
  } else if (!total) {
    title = '写下第一个词'
    action = '添加单词'
    hint = '支持批量粘贴单词和释义'
    message = '想把哪个词收进来？'
  } else if (remaining) {
    const lead = remaining < target ? '本书还剩' : done ? '再学' : '今日学'
    title = `${lead} <span class="taskCount"><em>${remaining}</em> 个新词</span>`
    action = '开始学习'
    hint = remaining > s.batch ? '分 ' + Math.ceil(remaining / s.batch) + ' 组学完 · 本组 ' + s.batch + ' 词' : '本组 ' + remaining + ' 词'
    message = '一起学完这组吧'
  } else if (learned === total) {
    title = '这本词书学完了'
    hint = '切换词书或巩固已学单词'
    message = '整本都学完啦！'
  }
  let bookCount = total ? fmt(total) + ' 个单词' : '待添加单词'
  if (learned) bookCount = '已学 ' + fmt(learned) + ' / ' + fmt(total) + ' 词'
  const bookmark = learned || (session && session.book === s.book && total)
    ? '<i class="bookmark" aria-hidden="true"></i>' : ''
  const weak = weakWords()
  const next = due ? '' : upcoming()
  const completed = today.new || today.answers || today.review
  const examProgress = examCaption()
  const date = `${now.getMonth() + 1} 月 ${now.getDate()} 日<span class=sprigWeek>周${'日一二三四五六'[now.getDay()]}</span>`
  return `${useAccounts ? '<div class="homeReminder">'+cloud.nudge()+'</div>' : ''}
  <section class="todayGrid hero" data-due="${due}" data-goal="${fill === 1 ? 'met' : done ? 'growing' : 'new'}" style="--homeFill:${fill}">
  ${YajiField.field}
  <div class="todayHeading row"><p class="dateline">${date}</p>
    ${sprigBadge(done, s.goal)}
    ${btn('plan', icon('sliders-horizontal', 16) + '调整计划', 'link')}
  </div>
    <div class="agenda">
      <h1>${title}</h1>
      ${done&&!session?'<span class="homeLine" aria-hidden="true"><i></i></span>':''}
      <div class="taskDetail"><span>${esc(hint)}</span>${session?.index ? bar(session.index, session.items.length) : ''}</div>
    </div>
    ${btn('daily', action + '<span class="homeForward" aria-hidden="true">' + icon('arrow-right', 22) + '</span>', 'primary big')}
    <div class="currentBook">
      <div class="bookPlate budGarden">
        ${YajiBuddy.draw('garden', done, s.goal, true)}
        ${YajiField.butterfly}
        ${total ? btn('mail', YajiField.seal + '<span>拆信</span>', 'fd-envelope', '拆开小兔来信') : ''}
        ${btn('list ' + s.book, YajiField.coverArt(s.book) + books[s.book][1] + bookmark, 'cover ' + s.book, '打开' + name(s.book))}
        ${greeting(message)}
      </div>
      <div class="bookCaption">
        ${btn('list ' + s.book, '<b>' + name(s.book) + '</b><small>' + bookCount + '</small>', 'bookTitle')}
        ${btn('switch', '换书' + icon('chevron-down', 16), 'link', '切换词书')}
      </div>
    </div>
  </section>
  ${weak.length || next ? `<div class="todayPath">
    ${weak.length ? btn('list weak', icon('sprout', 16) + '再试 ' + weak.length + ' 词' + (session || due ? '' : '<span>· ' + esc(starter?.index[weak[0]]?.w || word(weak[0]).w) + '</span>'), 'link') : ''}
    ${next}
  </div>` : ''}
  ${btn('exam','<i aria-hidden="true">'+icon('book-open',23)+'</i><span><b>科技文献 · 英语期末</b><small>'+examProgress.replace('U1–20','<span class="examRange">U1–20</span>')+'</small></span>'+icon('arrow-right',20),
      'examEntry examQuick'+(/续练|继续|接着练/.test(examProgress)?' continuing':''),'科技文献 · 英语期末 · '+examProgress,false)}
  <section class="quick">
    <div class="row"><h2>快捷练习</h2><div class="quickLinks">
      <button class="link" type="button" data-act="pinEdit" aria-label="自选快捷练习" aria-haspopup="dialog">${icon('sliders-horizontal',15)}自选</button>
      ${btn('go practice', '全部练习' + icon('chevron-right', 16), 'link')}</div></div>
    <div class="drills pinRow">${homeTools()}</div>
  </section>
  ${completed ? `<section class="journal">
    <div class="row"><h2>今日足迹</h2>${btn('go stats', '连续 ' + streak(s.days) + ' 天' + icon('chevron-right', 16), 'link')}</div>
    <div class="totals">
      ${today.new ? btn('start learn', '新学 ' + today.new + ' / ' + s.goal) : ''}
      ${today.review ? btn('start review', '复习 ' + today.review + ' 词') : ''}
      ${btn('go stats', today.seconds >= 60 ? Math.floor(today.seconds / 60) + ' 分钟' : '不足 1 分钟')}
    </div>
    <div class="week">${week()}</div>
  </section>` : ''}`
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
  return `<div class="row bookrow">${volume}
    ${btn('setbook ' + b, b === s.book ? icon('check', 16) + '学习中' : '选择', b === s.book ? 'textGreen' : 'sub')}
  </div>`
}
function examKey(owner) {
  return 'yaji-est:1:'+location.pathname+':'+owner
}
// A read-only summary. Never include a draft, answer or another user's data.
function examCaption() {
  const fallback = '5 分钟辨析 · U1–20 · 模拟卷'
  try {
    const owner = examOwner()
    if (!owner) return fallback
    const stored = JSON.parse(localStorage.getItem(examKey(owner)))
    const current = stored?.v === 2 ? stored.data : stored
    if (current?.v !== 1 || !current.marks) return fallback
    if (current.resumeCourse === true && current.courseDraft) return '继续编辑错题'
    const paper = current.paper
    if (Array.isArray(paper?.ids) && !paper.submitted && Number.isInteger(paper.i)) {
      const question = paper.ids[paper.i]
      if (Number.isInteger(question) && question >= 1 && question <= 43)
        return '模拟卷 A · 续练第 '+question+' 题'
      if (Number.isInteger(question) && question >= 201 && question <= 218) {
        if (question === 211) return '继续噪声调查 · 中译英'
        if (question === 212) return '继续候车时间 · 英译中'
        if (question === 213) return '继续阅读 F · 英文总结'
        const first = question < 206 ? 201 : question < 211 ? 206 : 214
        const passage = {201:'E',206:'F',214:'G'}[first]
        return '阅读 '+passage+' · 续练第 '+(question-first+1)+' 题'
      }
      if (Number.isInteger(question) && question >= 301 && question <= 320)
        return '单选诊断 · 续练第 '+(question-300)+' 题'
    }
    const lesson = current.lessonRun
    if (lesson?.unit===0 && Array.isArray(lesson.indices) && Number.isInteger(lesson.i) &&
        lesson.i>=0 && lesson.i<lesson.indices.length)
      return (lesson.kind==='advanced'?'英文进阶':lesson.kind==='sprint'?'冲刺辨析':lesson.recheck?'订正后复测':'跨单元错题')+' · 续练第 '+(lesson.i+1)+' 题'
    if (Array.isArray(lesson?.indices) && Number.isInteger(lesson.i) && lesson.i >= 0 &&
      lesson.i < lesson.indices.length && Number.isInteger(lesson.unit) && lesson.unit >= 1 && lesson.unit <= 20)
      return 'U'+lesson.unit+' 辨析 · 续练第 '+(lesson.i+1)+' 题'
    const ids = Object.keys(current.marks)
    const words = ids.filter(id => /^w[0-9]{3}$/.test(id)).length
    const lines = ids.filter(id => /^s[0-9]{3}$/.test(id)).length
    const run = current.run
    const resume = Array.isArray(run?.ids) && run.ids.length <= 10 &&
      Number.isInteger(run.i) && run.i >= 0 && run.i < run.ids.length
    if (words>194 || lines>80 || (!resume && !words && !lines)) return fallback
    return (resume ? '接着练第 '+(run.i+1)+' 题 · ' : '')+words+'/194 词 · '+lines+'/80 句'
  } catch { return fallback }
}
function examEntry() {
  return btn('exam', '<i>EST</i><span><b>英语期末</b><small>'+examCaption()+'</small></span>'+icon('chevron-right',18),'examEntry','打开英语期末词本')
}
function examOwner() {
  return web && cloud.signedIn ? offlineIdentity()?.id : 'guest'
}
// One writable exam panel per path and account in browsers with Web Locks.
// Opaque file origins may deny the API. Keep the raw-value check in exam.js.
async function claimExam(key) {
  try {
    if (!navigator.locks?.request) return {release() {}}
    return await new Promise((resolve,reject) => {
      navigator.locks.request('write:'+key,{ifAvailable:true},lock=>{
        if (!lock) { resolve(null); return }
        return new Promise(release=>resolve({release}))
      }).catch(reject)
    })
  } catch { return {release() {}} }
}
async function enterExam(id, button) {
  if (document.getElementById('exam-host')) return
  const owner = examOwner()
  if (!owner) return notify('请等账号载入后再试')
  silence()
  const host=document.createElement('div')
  host.id='exam-host'
  let claim,expired=false
  const release=()=>{
    expired=true
    window.removeEventListener('pagehide',release)
    claim?.release()
  }
  button?.setAttribute('aria-busy','true')
  window.addEventListener('pagehide',release,{once:true})
  try {
    const exam = await import('./exam.js?v=37tide24pages1')
    if (expired || actionId!==id || failed || examOwner()!==owner || (button&&!button.isConnected)) return release()
    claim=await claimExam(examKey(owner))
    if (expired || actionId!==id || failed || examOwner()!==owner || (button&&!button.isConnected)) return release()
    if (!claim) {
      release()
      return notify('另一页正在使用英语期末，请先退出那一页的期末词本')
    }
    document.body.append(host)
    exam.openExam({host,theme:themeNow(),storageKey:examKey(owner),motion:reduceMotion,
      resume:button?.matches('.examQuick')??false,
      stillOwner:()=>!expired&&owner===examOwner(),
      exit:()=>{
        release()
        const progress=examCaption()
        for(const caption of document.querySelectorAll('.examEntry small')){
          if(caption.textContent!==progress)caption.textContent=progress
        }
        const link=main.querySelector('.examQuick')
        if(link) {
          link.classList.toggle('continuing',/续练|继续|接着练/.test(progress))
          const label='科技文献 · 英语期末 · '+link.querySelector('small').textContent
          link.setAttribute('aria-label',label)
        }
        if(button?.isConnected)button.focus({preventScroll:true})
      }})
  } catch {
    release()
    host.remove()
    if(id===actionId)notify('暂时没能打开期末词本，请联网后重试')
  } finally {
    button?.removeAttribute('aria-busy')
  }
}

// Only chosen dictionary keys may enter the add-word draft.
function passageIndex(book) {
  const index = new Map()
  for (const [key, entry] of Object.entries(book)) {
    for (const field of (entry.forms || '').split('/')) {
      if (!/^[pdi3rts]:[a-z]/i.test(field)) continue
      const surface = field.slice(2).toLowerCase()
      if (!index.has(surface)) index.set(surface,new Set())
      index.get(surface).add(key)
    }
  }
  return index
}
const passageTokens = /[\p{L}\p{M}\d_]+(?:['-][\p{L}\p{M}\d_]+)*/gu
function scanPassage(raw, book, index, cards, custom, blocked) {
  const clean = raw.normalize('NFKC').replace(/[’‘ʼ]/g,"'").replace(/[‐‑]/g,'-')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')
    .replace(/(?:https?:\/\/|www\.)\S+|(^|[^\w.+-])[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'$1 […] ')
  const found=new Map(), outside=new Map()
  let hidden=0
  for (const match of clean.matchAll(passageTokens)) {
    const token = match[0]
    if (!/^[a-z][a-z'-]*$/i.test(token) || token.length > 80) continue
    let form=token.toLowerCase()
    if (!Object.hasOwn(book,form) && !Object.hasOwn(custom,form)) form=form.replace(/'s$/,'')
    const direct=canonical(form)
    const exact=Object.hasOwn(book,direct) || Object.hasOwn(custom,direct)
    const choices=new Set(exact ? [direct] : [])
    for (const k of index.get(form) || []) choices.add(k)
    if (blocked(form,form) || (/['-]/.test(form) && form.split(/['-]/).some(part=>blocked(part))) ||
        [...choices].some(k=>blocked(k,(book[k] || custom[k]).zh))) {hidden++;continue}
    if (!choices.size || (choices.size>1 && !exact)) {
      if (!outside.has(form)) outside.set(form,{key:form,count:0,hits:[],multi:choices.size>1})
      outside.get(form).hits.push(match.index)
      outside.get(form).count++
      continue
    }
    const key=exact ? direct : choices.values().next().value
    if (!found.has(key)) found.set(key,{key,forms:new Set(),count:0,hits:[],learned:Object.hasOwn(cards,key),saved:Object.hasOwn(custom,key),others:new Set()})
    const row=found.get(key)
    row.hits.push(match.index)
    row.count++
    if (form!==key) row.forms.add(form)
    for (const other of choices) if(other!==key)row.others.add(other)
  }
  return {clean,rows:[...found.values()].sort((a,b)=>b.count-a.count),outside:[...outside.values()].sort((a,b)=>b.count-a.count),hidden}
}
// Use the same offsets as the scanner, without copying whole sentences per hit.
// A long unpunctuated paragraph only contributes a short window around the word.
function passageQuote(clean, at, key, shown, blocked) {
  const start = clean.slice(Math.max(0,at-120),at)
  const end = clean.slice(at,at+200)
  const head = start.replace(/^[\s\S]*[.!?。？！\n]/,'')
  const tail = end.split(/[.!?。？！\n]/,1)[0]
  const left = head === start && at>start.length ? '…'+head.replace(/^\S*/,'') : head
  const right = tail === end && at+end.length<clean.length ? tail.replace(/[\p{L}\p{M}\d_'-]+$/u,'')+'…' :
    tail+(end[tail.length]||'').trim()
  const quote = left+right
  const forms = new Set(answerForms(key))
  let output='', cursor=0
  const activeWord = right.match(passageTokens)?.[0] || ''
  if (blocked(key,quote)) return null
  for (const m of quote.matchAll(passageTokens)) {
    const token=m[0].toLowerCase(), root=token.replace(/'s$/,'')
    const choices=[token,root,canonical(root),...(passageForms.get(root)||[])]
    // A short answer can adjoin non-English text, a hyphen or an apostrophe.
    if (/[^a-z]/.test(token)) for (const part of token.match(/[a-z]+/g)||[]) {
      choices.push(part,canonical(part),...(passageForms.get(part)||[]))
    }
    if (choices.some(k=>blocked(k))) return null
    const focus=m.index===left.length
    if (!focus && !choices.some(k=>forms.has(k))) continue
    output+=esc(quote.slice(cursor,m.index))
    output+=shown ? '<mark'+(focus?' class="quoteHit"':'')+'>'+esc(m[0])+'</mark>' :
      '<span class="quoteGap" aria-label="待回想的单词">＿＿＿</span>'
    cursor=m.index+m[0].length
  }
  return {sentence:output+esc(quote.slice(cursor)),activeWord}
}
let passageForms
function openPassage() {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner=s, version=addDraftVersion
  show('从文章挑词','<div class="passage">'+
    '<label for="passageText">粘贴一段英文，按出现次数挑词</label>'+
    '<textarea id="passageText" rows="6" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off" placeholder="Researchers tested a new method…"></textarea>'+
    '<label class="passageSkip"><input type="checkbox" id="passageSkip" checked>略过 the、of、and 等常用虚词</label>'+
    '<div class="passageLine"><button data-pick="sample">试一段科技英语</button><button data-pick="clear">清空</button></div>'+
    '<small>原文只在本页处理，关闭后清空。选中的词会先放进添加预览。</small>'+
    '<p class="passageStatus" role="status"></p>'+
    '<button data-pick="find" class="primary wide">提取单词 '+icon('arrow-right',17)+'</button></div>', 'passageDialog')
  const host = modal.querySelector('.passage')
  const editor = host.innerHTML
  let raw='', result, view, number=0, skip=true
  const common = new Set('a an the of to on in for and or but at by from into is are was were am be been being have has had it its this that these those as with'.split(' '))
  const chosen = new Set()
  const field=()=>host.querySelector('textarea')
  const active=()=>host.isConnected && modal.open && !modal.inert && !failed
  const owned=()=>owner===s && sameDraftOwner() && addDraftVersion===version
  const sample='Researchers tested a new method to reduce energy waste. The method improved battery performance and reduced energy costs. Further tests confirmed the results.'
  const pageSize=6
  let excerpt=null
  function showQuote(action='') {
    const {row,index,shown}=excerpt
    const k=row.key, known=view!=='outside'
    const blocked=reviewAnswerGuard()
    const part=blocked(k,known?word(k).zh:'') ? null :
      passageQuote(result.clean,row.hits[index],k,shown,blocked)
    const title=part && shown ? '<b lang="en">'+esc(part.activeWord)+'</b>'+
      (part.activeWord.toLowerCase()===k?'':' <span>→ '+esc(k)+'</span>') : ''
    const card=part ?
      '<div class="quotePaper"><p lang="en" dir="auto">'+part.sentence+'</p></div>'+
      '<div class="quoteAnswer">'+(shown ? title+
        '<small>'+(known?esc(short(k)):row.multi?'可能有多个原形，请结合原句核对。':'词库未收录，建议查证后再添加。')+'</small>' :
        '<span>想想空白处应填哪个词，留意词形。</span>')+'</div>' :
      '<p class="quoteGuard">这处原文含有本组待答词，答完再来看。</p>'
    const pager=row.count>1 ? '<div class="passageLine quotePager">'+
      '<button data-quote="prev" '+(!index?'disabled':'')+'>'+icon('arrow-left',15)+' 上一处</button>'+
      '<button data-quote="next" '+(index+1===row.count?'disabled':'')+'>下一处 '+icon('arrow-right',15)+'</button></div>' : ''
    host.innerHTML='<div class="passageLine"><button data-quote="back">'+icon('arrow-left',16)+' 返回挑词</button>'+
      '<small>原句 · 第 '+(index+1)+' / '+row.count+' 处</small></div>'+
      '<div class="quoteCard" role="status">'+card+'</div>'+
      '<div class="quoteControls">'+pager+(part?
        '<button class="primary wide" data-quote="toggle">'+(shown?'遮住单词':'揭晓原词')+'</button>':'')+
      '<small>仅本次回想，不修改学习进度</small></div>'
    modal.scrollTop=0
    const button=host.querySelector('[data-quote="'+action+'"]:enabled') ||
      host.querySelector('[data-quote=toggle]') || host.querySelector('[data-quote=back]')
    button.focus({preventScroll:true})
  }
  host.addEventListener('keydown',e=>{
    if (!excerpt || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    const cmd={Escape:'back',ArrowLeft:'prev',ArrowRight:'next'}[e.key]
    if (typeof cmd==='string') {
      e.preventDefault()
      if (!e.repeat) host.querySelector('[data-quote="'+cmd+'"]')?.click()
    }
  })
  let pageRows=[]
  function counts(){
    const next=host.querySelector('[data-pick=preview]')
    next.disabled=!chosen.size
    next.textContent=chosen.size ? '预览添加 · 已选 '+chosen.size+' 词' : '先选几个词'
    const buttons=[...host.querySelectorAll('[data-word]')].filter(b=>!b.disabled)
    const batch=host.querySelector('[data-pick=batch]')
    batch.disabled=!buttons.length
    batch.textContent=buttons.length && buttons.every(b=>chosen.has(b.dataset.word))?'取消本页':'选中本页'
  }
  function draw(){
    const {rows,outside,hidden,skipped}=result
    const fresh=rows.filter(r=>!r.learned&&!r.saved)
    const groups={fresh:['未学',fresh],all:['已匹配',rows],outside:['待核对',outside]}
    const list=groups[view][1]
    const pages=Math.max(1,Math.ceil(list.length/pageSize))
    const slice=list.slice(number*pageSize,(number+1)*pageSize)
    const tabs=Object.entries(groups).map(([key,[name,items]])=>`<button data-mode="${key}" aria-pressed="${key===view}">${name} ${items.length}</button>`).join('')
    pageRows=slice
    const body=slice.map((row,i)=>{
      const k=row.key
      const read='<button class="readQuote" data-see="'+i+'" aria-label="查看 '+esc(k)+' 的原句">原句</button>'
      if(view==='outside') return `<div class="quoteRow"><div class="pickedRow"><span><b lang="en">${esc(k)}</b><small>${row.multi?'有多个可能的原形':'词库未收录'}</small></span><small>×${row.count}</small></div>${read}</div>`
      const note=[row.saved?'已在自定义词本':row.learned?'学过':'',...row.forms,row.others.size?'可能的原形 '+[...row.others].join(' / '):''].filter(Boolean).join(' · ')
      return `<div class="quoteRow"><button class="pickedRow" data-word="${esc(k)}" aria-pressed="${chosen.has(k)}" ${row.saved?'disabled':''}>
        <i>${icon('check',15)}</i><span><b lang="en">${esc(word(k).w)}</b>${note?'<em>'+esc(note)+'</em>':''}<small>${esc(short(k))}</small></span><small>×${row.count}</small></button>${read}</div>`
    }).join('')
    host.innerHTML=`<div class="passageLine"><button data-pick="edit">${icon('arrow-left',14)} 修改原文</button>
      <button data-pick="batch" ${view==='outside'?'hidden':''}>选中本页</button></div>
      <div class="pickTabs" role="group" aria-label="筛选单词">${tabs}</div>
      <small>${view==='outside'?'这些词请结合上下文核对，可在「添加单词」中手动填写。':view==='fresh'?'尚无学习记录，且未加入自定义词本。':'可识别词典里的词形，遇到同形词优先按原词匹配。'}${skipped?' 已略过 '+skipped+' 个常用虚词。':''}${hidden?' 已跳过待答词。':''}</small>
      <div class="pickBody">${body || '<p>这里暂时没有词。</p>'}</div>
      ${pages>1?`<div class="passageLine"><button data-pick="prev" ${number?'':'disabled'}>上一页</button><small role="status">${number+1} / ${pages}</small><button data-pick="next" ${number+1<pages?'':'disabled'}>下一页</button></div>`:''}
      <div class="pickFoot">${addDraft?'<small>保留已有草稿，所选单词追加到末尾。</small>':''}<button class="primary wide" data-pick="preview"></button></div>`
    counts()
    modal.scrollTop=0
    host.querySelector('[aria-pressed=true][data-mode]')?.focus({preventScroll:true})
  }
  host.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if (!button || !active() || button.disabled) return
    if (!owned()) return notify('账号或草稿已变化，请关闭后重新打开')
    const {pick,word:key,mode,see,quote}=button.dataset
    if (see!==undefined) {
      excerpt={row:pageRows[see],see,index:0,shown:true,scroll:modal.scrollTop}
      return showQuote()
    }
    if (quote && excerpt) {
      if (quote==='back') {
        const {scroll,see}=excerpt
        excerpt=null
        draw()
        modal.scrollTop=scroll
        return host.querySelector('[data-see="'+see+'"]')?.focus({preventScroll:true})
      }
      if (quote==='toggle') excerpt.shown=!excerpt.shown
      else excerpt.index+=quote==='next'?1:-1
      return showQuote(quote)
    }
    if (pick==='sample' || pick==='clear') {
      if (pick==='sample' && field().value.trim() && field().value!==sample && !confirm('用示例替换输入框中的原文？')) return
      if (pick==='clear') {raw='';chosen.clear();result=null}
      field().value=pick==='sample'?sample:''
      host.querySelector('.passageStatus').textContent=''
      return field().focus()
    }
    if (pick==='edit') {
      result=null;pageRows=[]
      host.innerHTML=editor
      field().value=raw
      host.querySelector('#passageSkip').checked=skip
      field().focus()
      return
    }
    if (pick==='find') {
      const text=field().value
      const warn=msg=>{host.querySelector('.passageStatus').textContent=msg;field().focus()}
      if (text.length>50000) return warn('这段超过 5 万字符，请分段提取。')
      passageForms ||= passageIndex(dict)
      result=scanPassage(text,dict,passageForms,s.cards,s.custom,reviewAnswerGuard())
      if(!result.rows.length&&!result.outside.length) return warn(result.hidden?'已跳过本组待答词，请换一段英文。':'请先输入一段英文。')
      const ignore=host.querySelector('#passageSkip').checked
      if (ignore) {
        const keep=result.rows.filter(row=>!common.has(row.key))
        result.skipped=result.rows.length-keep.length
        result.rows=keep
        if (!keep.length && !result.outside.length) return warn('只有常用虚词，取消勾选后可查看。')
      }
      if (text!==raw || skip!==ignore) chosen.clear()
      skip=ignore
      raw=text
      number=0
      view=result.rows.some(r=>!r.learned&&!r.saved)?'fresh':result.rows.length?'all':'outside'
      return draw()
    }
    if(mode){view=mode;number=0;return draw()}
    if(pick==='next'||pick==='prev'){number+=pick==='next'?1:-1;return draw()}
    if(key||pick==='batch'){
      const items=key?[button]:[...host.querySelectorAll('[data-word]')].filter(b=>!b.disabled)
      const set=items.some(b=>!chosen.has(b.dataset.word))
      for (const item of items) {
        if (set) chosen.add(item.dataset.word)
        else chosen.delete(item.dataset.word)
        item.setAttribute('aria-pressed',String(set))
      }
      return counts()
    }
    if(pick==='preview' && chosen.size) {
      const covered=reviewAnswerGuard()
      const keys=[...chosen].filter(k=>Object.hasOwn(dict,k)&&!Object.hasOwn(s.custom,k)&&!covered(k,word(k).zh))
      if (!keys.length) return notify('没有可添加的词')
      if (addDraft && !confirm('把选中的 '+keys.length+' 个词追加到现有草稿？原来的内容会保留。')) return
      if (!active()||!owned()) return
      saveAddDraft(addDraft+(addDraft&&!addDraft.endsWith('\n')?'\n':'')+keys.join('\n'))
      raw='';result=null;pageRows=[]
      add()
      if (tabSaved) $('#draftHint').textContent='已放入草稿，确认添加后才会保存到词本'
    }
  })
  function erasePassage(){
    if (modal.open && host.isConnected) return
    modal.removeEventListener('close',erasePassage)
    raw='';result=null;pageRows=[];excerpt=null;chosen.clear()
  }
  modal.addEventListener('close',erasePassage)
}

// A view over the current reader's vocabulary. No grades or hints are recorded.
function shelfFacets(state, words, scope, mask, blocked, protectedKeys=new Map()) {
  const stars = new Set(state.stars)
  const selected = []
  let hidden = 0
  for (const k of scope) {
    const card = state.cards[k]
    const flags = (card ? 1 : 0) | (card?.error ? 2 : 0) |
      (stars.has(k) ? 4 : 0) | (Object.hasOwn(state.notes,k) ? 8 : 0)
    if ((flags & mask) !== mask) continue
    if (state.session && !protectedKeys.has(k)) {
      const entry = words(k)
      const text = [entry.w,entry.zh,state.notes[k]].join('\n').normalize('NFKC').toLowerCase()
        .replace(/[\u200b-\u200d\ufeff]/g,'')
      // The common prose guard exempts one- and two-letter function words.
      // Personal text can contain those exact spellings as answers.
      protectedKeys.set(k,blocked(k,text) || (text.match(/[a-z]+/g)||[]).some(token=>blocked(token)))
    }
    if (protectedKeys.get(k)) hidden++
    else selected.push({k,flags})
  }
  return {selected,hidden}
}
// The shared answer rules only expand inflections for longer headwords.
// A short pending word such as test may occur as testing in a personal note.
function shelfGuard() {
  const covered=reviewAnswerGuard()
  if (!s.session) return covered
  const {items,index,feedback}=s.session
  const inflections=new Set()
  for (const {k} of items.slice(index+(feedback?1:0))) {
    for (const f of (word(k)?.forms||'').toLowerCase().split('/')) {
      if (/^[03dipsrt]:[a-z]+$/.test(f)) inflections.add(f.slice(2))
    }
  }
  return (key,text)=>inflections.has(key) || covered(key,text)
}
function openShelfRound() {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner=s, session=s.session, index=session?.index, feedback=session?.feedback
  const blocked=shelfGuard(), protectedKeys=new Map()
  const initialBook='all', size=6
  const options={all:'全部词书',...Object.fromEntries(Object.keys(books).map(k=>[k,name(k)]))}
  const labels=['已学','错词','收藏','笔记']
  const marks=['check','clipboard-check','star','notebook-pen']
  const all=[...new Set([...headwords,...Object.keys(s.custom)])]
  let book=initialBook, mask=0, start=0, view, round=[], missed=[], pos=0, shown=false
  show('筛词自测','<div class="shelfRound"></div>','shelfDialog')
  const root=modal.querySelector('.shelfRound')
  const find=sel=>root.querySelector(sel)
  const button=(step,label,cls='sub',attrs='') =>
    '<button type="button" data-sift="'+step+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
  const active=()=>{
    if (!modal.open || modal.inert || !root.isConnected) return false
    if (!failed && s===owner && sameDraftOwner() && s.session===session &&
        session?.index===index && session?.feedback===feedback) return true
    root.textContent='学习状态已更新，请重新打开筛词自测。'
    return false
  }
  function focus(step) {
    const element=find('[data-sift="'+step+'"]')
    if (!element || element.disabled) return focusReadingStart(find('.siftStage'))
    element.focus({preventScroll:true})
    const rect=element.getBoundingClientRect(), clip=modal.getBoundingClientRect()
    if (rect.top<clip.top || rect.bottom>clip.bottom) element.scrollIntoView({block:'nearest'})
  }
  function filters(step) {
    root.innerHTML='<div class="siftStage"><div class="row siftSource">'+
      '<select aria-label="限定词书">'+Object.entries(options).map(([id,label])=>
        '<option value="'+id+'"'+(id===book?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select>'+
        button('reset',icon('refresh-cw',14)+'重置','link')+'</div>'+
      '<div class="siftToggles" role="group" aria-label="同时满足所选条件">'+
      labels.map((label,i)=>button('filter'+i,icon(marks[i],15)+label,'siftChip','aria-pressed="'+!!(mask&(1<<i))+'"')).join('')+'</div>'+
      '<div class="siftCount" role="status"></div><div class="siftMatches"></div>'+
      '<small class="siftFine">仅本次自测，不影响学习记录或复习计划。</small></div>'
    update()
    if (step) focus(step)
  }
  function update() {
    view=shelfFacets(s,word,book==='all'?all:keys(book),mask,blocked,protectedKeys)
    find('.siftCount').textContent=(mask?'同时符合':'可选')+' '+fmt(view.selected.length)+' 词'+
      (view.hidden?' · 已隐藏 '+fmt(view.hidden)+' 个待答相关词':'')
    browse()
    modal.scrollTop=0
  }
  function noMatches() {
    const hints = {
      1:'学过的词会出现在这里。',
      2:'答错的词会出现在这里。',
      4:'给单词点亮星标后，就能在这里自测。',
      8:'写下笔记后，就能在这里复习这些词。'
    }
    let hint = '减少一个条件，或换一本词书试试。'
    if (view.hidden) hint = '完成当前练习后再回来看看。'
    else if (book === 'custom' && !keys(book).length) hint = '先在词库添加或导入单词。'
    else if (book === 'all' && hints[mask]) hint = hints[mask]
    return '<div class="siftEmpty"><span>'+icon('sprout',32)+'</span>'+
      '<b>暂时没有符合的词</b><small>'+hint+'</small>'+
      (mask || book!==initialBook ? button('clear','清除筛选'+icon('arrow-right',16)) : '')+'</div>'
  }
  function browse(direction='') {
    const rows=view.selected.slice(start,start+size)
    const n=view.selected.length
    const pane=find('.siftMatches')
    pane.dataset.turn=direction
    pane.innerHTML=rows.length?
      button('study',icon('repeat',17)+'自测本页 '+rows.length+' 词','primary wide')+
      '<div class="siftList">'+rows.map(({k,flags},i)=>
        '<div>'+button('word'+i,'<b lang="en">'+esc(word(k).w)+'</b><span>'+
          marks.map((symbol,j)=>flags&(1<<j)?'<span class="siftMark m'+j+'" role="img" aria-label="'+labels[j]+'" title="'+labels[j]+'">'+icon(symbol,15)+'</span>':'').join('')+'</span>'+icon('chevron-down',15),
          'siftRow','aria-expanded="false" aria-controls="siftGloss'+i+'"')+
          '<div id="siftGloss'+i+'" class="siftGloss" hidden></div></div>').join('')+'</div>'+
      (n>size?'<div class="row siftPages">'+button('prev','上一页','link',start?'':'disabled')+
        '<small role="status">'+(start+1)+'–'+(start+rows.length)+' / '+fmt(n)+'</small>'+
        button('next','下一页','link',start+size<n?'':'disabled')+'</div>':''):
      noMatches()
  }
  function meaning(k) {
    return '<p>'+esc(word(k).zh)+'</p>'+(s.notes[k]?'<p>'+icon('notebook-pen',15)+esc(s.notes[k])+'</p>':'')
  }
  function card() {
    shown=false
    const done=pos===round.length
    const body=done?
      '<div class="siftFace">'+icon('sprout',32)+'<h3>本轮记得 '+(pos-missed.length)+' / '+pos+' 词</h3>'+
      '<small>'+(missed.length?'再看看不熟悉的词吧':'这组全都记得！')+'</small></div>'+
      (missed.length?button('retry','只练未记住的 '+missed.length+' 词','primary wide'):'')+
      (start+size<view.selected.length?button('more','看下一页','sub wide'):''):
      '<div class="siftFace"><small>看单词，想释义</small><h3 lang="en">'+
        esc(word(round[pos].k).w)+'</h3><div class="siftGloss" hidden></div></div>'+
      '<div class="siftActions">'+button('flip','揭晓释义 '+icon('chevron-down',17),'primary wide')+'</div>'
    root.innerHTML='<div class="siftStage"><div class="row">'+
      button('back',icon('arrow-left',16)+'返回筛选','link')+'<small>'+(done?'已完成':(pos+1)+' / '+round.length)+'</small></div>'+
      bar(done?pos:pos+1,round.length)+body+
      '<small class="siftFine">仅本次自测，不影响学习记录或复习计划。</small></div>'
    modal.scrollTop=0
    focus(done?(missed.length?'retry':'back'):'flip')
  }
  root.onchange=e=>{
    if (!active() || e.target!==find('select') || !Object.hasOwn(options,e.target.value)) return
    book=e.target.value
    start=0
    update()
  }
  root.onclick=e=>{
    const target=e.target.closest('[data-sift]')
    if (!target || !root.contains(target) || !active()) return
    if (e.detail>1 && ['flip','got','miss'].includes(target.dataset.sift)) return
    const step=target.dataset.sift
    if (step==='reset' || step==='clear') {
      mask=0
      book=initialBook
      start=0
      filters('reset')
    } else if (step.startsWith('filter')) {
      const flag=1<<Number(step.slice(6))
      mask^=flag
      target.setAttribute('aria-pressed',String(!!(mask&flag)))
      start=0
      update()
    } else if (step==='prev' || step==='next') {
      start+=step==='next'?size:-size
      browse(step)
      focus('word0')
    } else if (step.startsWith('word')) {
      const k=view.selected[start+Number(step.slice(4))].k
      const panel=target.nextElementSibling, expand=panel.hidden
      target.setAttribute('aria-expanded',String(expand))
      panel.hidden=!expand
      panel.innerHTML=expand?meaning(k):''
      if (expand) panel.scrollIntoView({block:'nearest'})
    } else if (step==='study' || step==='retry') {
      round=shuffle(step==='study'?view.selected.slice(start,start+size):missed)
      missed=[]
      pos=0
      card()
    } else if (step==='flip' && !shown) {
      shown=true
      const gloss=find('.siftGloss')
      gloss.innerHTML=meaning(round[pos].k)
      gloss.hidden=false
      find('.siftActions').innerHTML=button('miss','没记住')+button('got','记得','primary')
      find('.siftFace').classList.add('siftTurn')
      focusReadingStart(gloss)
      gloss.scrollIntoView({block:'nearest'})
    } else if ((step==='got'||step==='miss') && shown) {
      if (step==='miss') missed.push(round[pos])
      pos++
      card()
    } else if (step==='back'||step==='more') {
      if (step==='more') start+=size
      filters(step==='back'?'study':'word0')
    }
  }
  const invalidate=()=>active()
  window.addEventListener('storage',invalidate)
  window.addEventListener('pageshow',invalidate)
  function dismiss() {
    if (modal.open && root.isConnected) return
    modal.removeEventListener('close',dismiss)
    window.removeEventListener('storage',invalidate)
    window.removeEventListener('pageshow',invalidate)
  }
  modal.addEventListener('close',dismiss)
  filters()
}
function library() {
  const folders = [
    ['stars', 'star', '收藏', s.stars.length],
    ['errors', 'clipboard-check', '错词', errors().length],
    ['notes', 'notebook-pen', '笔记', Object.keys(s.notes).length],
  ]
  return `<div class="row title libraryTitle"><h1>我的词库</h1>${btn('add', icon('plus', 17) + '添加单词', 'link')}</div>
    <div class="wordFolders" role="group" aria-label="个人词夹">
      ${folders.map(([key, symbol, label, count]) =>
        btn('list ' + key, `${icon(symbol, 19)}${label}<span class="${key === 'notes' ? 'noteCount' : ''}">${count}</span>`, 'personal')
      ).join('')}
    </div>
    <div class="shelfDesk">
      ${btn('shelfRound', libraryValley() + `<span class="shelfCopy"><b>筛词自测</b>
        <small>按词书与词夹组合</small>
        <strong>挑选单词${icon('arrow-right',17)}</strong></span>`, 'siftEntry')}
      ${examEntry()}
      ${btn('passage','<i>'+icon('book-open',20)+'</i><span><b>从文章挑词</b><small>粘贴英文，挑出生词加入词本</small></span>'+icon('chevron-right',18),'articleEntry')}
    </div>
    <h2 class="shelfHeading">${icon('library-big',19)}词书</h2>
    <div class="books shelves">${Object.keys(books)
      .map((b) => `<section class="shelf${b === s.book ? ' reading' : ''}">${bookRow(b, true)}</section>`)
      .join('')}</div>
    ${btn('sources', '词库来源与许可', 'link sourceLink')}`
}
function list(b, query = '', max = 40, focusInput = true, position = '') {
  selected = b
  limit = max
  filter = query.trim().toLowerCase()
  const inBook = page === 'library' && Object.hasOwn(books, b)
  const t =
    { weak: '错词与模糊词', strong: '隔周答对', marked: '手动标熟', gapMiss: '隔周答错或用过提示', growing: '巩固中', seed: '待强化', dueToday: '今日到期首答', all: '搜索单词', stars: '我的收藏', errors: '我的错词', notes: '我的笔记' }[b] || name(b)
  show(
    t,
    `<div class="searchbar">${icon('search')}<input id="query" type="search" enterkeyhint="search" autocapitalize="off" ${b === 'all' && !query && focusInput ? 'autofocus' : ''} autocomplete="off" spellcheck="false" placeholder="${b === 'all' ? '单词、中文、笔记或英文短句' : '在此列表中搜索'}" aria-label="搜索关键词"></div>${b === 'weak' && weakWords().length ? btn('weakPractice', '换个方向再试', 'primary wide') : ''}<div id="results"></div>`,
    inBook ? 'long wordList bookPages' : 'long wordList',
  )
  // Keep the query and the close button together when reading long lists.
  modal.querySelector('.modalTitle').append(modal.querySelector('.searchbar'))
  const input = $('#query')
  input.value = query
  if (inBook) setupBookPages(input, focusInput)
  if (position) input.dataset.readPosition = position
  if (b === 'all' && !query && focusInput) input.focus()
  // Focus within the tap so mobile keyboards can open even on a cold visit.
  // Never display the partial first-visit dictionary as complete search results.
  if (starter) prepareSearch(input)
  else results()
}
// Only a return from a word detail restores the current book's filter.
let lastBookScope = 'all'
function setupBookPages(input, freshList) {
  if (freshList) lastBookScope = 'all'
  input.dataset.bookScope = lastBookScope
  input.placeholder = '单词、释义或笔记'
  const title = modal.querySelector('.modalTitle')
  title.querySelector('h2').insertAdjacentHTML('beforeend', libraryValley(true))
  const options = {all:'全部', fresh:'未学', studied:'已学', errors:'错词'}
  title.insertAdjacentHTML('beforeend', `<div class="bookScopes" role="radiogroup" aria-label="按学习状态筛选">
    ${Object.entries(options).map(([value,label]) =>
      `<label><input type="radio" name="bookScope" value="${value}" ${value === lastBookScope ? 'checked' : ''}><span>${label}</span></label>`
    ).join('')}
  </div>`)
  title.querySelector('.bookScopes').onchange = event => {
    if (!liveSearch(input)) return
    lastBookScope = event.target.value
    input.dataset.bookScope = lastBookScope
    limit = 40
    modal.scrollTop = 0
    results()
  }
}
function libraryValley(compact = false) {
  return `
    <span class="bookValley" aria-hidden="true">
      <svg viewBox="0 0 300 180" preserveAspectRatio="none" focusable="false">
        <g fill="var(--snow)" opacity=".8">
          <path d="M7 45q10-5 25-4 11-13 27 0 11-2 22 4-27 3-74 0M175 25q8-4 14-3 13-12 22 1l24 2q-24 3-60 0"/>
        </g>
        <g class="lakeBirds" fill="none" stroke="var(--leaves)" stroke-linecap="round" stroke-width="2">
          <path d="M131 33q6-1 9 4 2-6 8-7m7-9q4 0 6 3 2-4 6-4m-48 26q3-1 5 2 1-3 5-4"/>
        </g>
        <path fill="var(--peaks)" d="M0 90 53 53l9 6 7-2 29 20q11 2 23-7l45-29 30 21 14-8 39 29 51-36v66H0Z"/>
        <path fill="var(--snow)" d="m137 60 29-19 26 19-16-6-4 3-6-6-10 10 2-7zm-98 4 14-11 9 6 7-2 10 8-10-3-6 3-11-6z"/>
        <path fill="var(--grove)" d="M0 68Q23 64 51 77T130 90q62-24 89-15t81-14v56H0Z"/>
        <path fill="var(--leaves)" opacity=".74" d="M0 79q42-5 81 16l32 7H0Zm196 18q12-6 25-5l6-11 3 6 6-19 6 16 3-9 6 8q29-12 49-10v32H164Z"/>
        <path fill="var(--water)" d="M0 104q38-6 130-4t170-2v82H0Z"/>
        <path fill="var(--snow)" opacity=".38" d="M0 104q110-7 239 0l-126 2-15 4-16-3zM67 133l39-4 16 3-20 2z"/>
        <g fill="none" stroke="var(--snow)" stroke-width="2" stroke-linecap="round" opacity=".9">
          <path d="M57 111h19m6 0h3m68-2h30m5 0h6m23 8h10M40 125h17m69-4h18m5 0h4m-40 17h19"/>
        </g>
        <g class="lakeSail">
          <path fill="var(--grove)" opacity=".65" d="m78 123 34 1-9 3H80l11 3-4 6 13-7z"/>
          <path fill="var(--boat)" d="m72 116 43-2-10 9H81Z"/>
          <path fill="#fff9d6" d="m93 91-1 23-17 1q11-7 18-24"/>
          <path fill="#ffc475" d="m96 96 13 16-14 1z"/>
          <path stroke="#fffbe5" stroke-linecap="round" stroke-width="2" d="M64 123h11m4 1h13m10 2h15"/>
        </g>
        <path fill="var(--meadow)" d="M0 157Q46 137 98 143T197 134Q270 113 300 94v86H0Z"/>
        <path fill="var(--grove)" d="M0 166q49-25 103-14t119 0q47-12 78-32v60H0Z"/>
        <path fill="var(--leaves)" d="M256 151q-12-7-12-24 14 1 17 20-4-24 8-39 10 15-2 37 7-16 24-20-4 21-25 27l-2 21-4 1zM277 175q-6-19 21-32 3 22-21 32M29 160q-18-4-19-25 14 4 21 18-10-23 1-37 14 15 5 36 7-18 22-19-3 16-22 27z"/>
        <g fill="none" stroke="var(--leaves)" stroke-width="2" stroke-linecap="round">
          <path d="M66 172q5-19-3-31m4 23q3-11 11-14m155 18q-7-19 0-37m-1 29q-2-10-10-15M281 127q14-21 10-47"/>
        </g>
        <path fill="var(--meadow)" d="M289 105q-15-5-13-17 14 5 13 17m2-10q-1-11 10-18 4 11-10 18m-1 14q3-8 12-7-1 9-12 7M77 173q1-14 18-14-7 13-18 14"/>
        <g fill="#ffdd89">
          <circle cx="63" cy="141" r="4"/><circle cx="78" cy="150" r="3"/><circle cx="233" cy="131" r="4"/>
          <circle cx="222" cy="145" r="3"/><circle cx="108" cy="160" r="2"/><circle cx="289" cy="77" r="3"/>
        </g>
        <path fill="#fffbe4" d="M51 154q-9-6-1-8 3-8 6 0 8 2-1 8zm192 7q-9-6-1-8 3-8 6 0 8 2-1 8z"/>
      </svg>
      ${compact ? '' : YajiBuddy.draw('still')}
    </span>`
}
// One immutable input element per search dialog. Never apply a late block
// to a new search (including closing and reopening with the same text).
let searchRevision = 0
let searchTimer
function liveSearch(input) {
  return modal.open && !modal.inert && !failed && input.isConnected &&
    $('#query') === input && !!$('#results')
}
function refreshRows(input, revision, render) {
  if (!liveSearch(input) || searchRevision !== revision) return
  if (input.dataset.composing) {
    input.dataset.waiting = '1'
    return
  }
  const target = $('#results')
  // A pointer-down must survive an answer arriving before pointer-up.
  if (target.querySelector?.('button:active')) {
    setTimeout(() => refreshRows(input, revision, render), 40)
    return
  }
  const active = document.activeElement
  const action = active && target.contains?.(active) && active.dataset.act
  render()
  if (action && !active.isConnected) {
    const detail = action.replace(/^lookup /, 'detail ')
    const match = Array.from(target.querySelectorAll('button')).find(b =>
      b.dataset.act === action || b.dataset.act === detail)
    ;(match || input).focus({preventScroll:true})
  }
}

function quickResults(input) {
  const exact = canonical(filter)
  const match = !!filter && Object.hasOwn(starter.index, exact)
  const keys = match ? [exact] : []
  if (filter && /^[a-z.-]+$/.test(filter)) {
    // Match the complete list's prefix order so a focused row stays on
    // the first page when the dictionary arrives or the reader goes back.
    const prefixes = headwords.filter(k => k !== exact && k.startsWith(filter))
    prefixes.sort((a, b) => a.length - b.length)
    keys.push(...prefixes.slice(0, 6 - keys.length))
  }
  const chinese = /[一-龥]/.test(filter)
  if (chinese && starter.glosses) {
    // searchWords uses length as its tie-breaker. Keep its first six
    // definition hits in the same order when further matches arrive.
    const candidates = []
    for (let i = 0; i < headwords.length; i++) {
      if (starter.glosses[i].includes(filter)) candidates.push(i)
    }
    candidates.sort((a, b) => headwords[a].length - headwords[b].length)
    for (const i of candidates.slice(0, 6)) keys.push(headwords[i])
  }
  const rows = keys.map(k => {
    if (Object.hasOwn(dict, k)) return resultRow(k)
    const meaning = chinese && starter.glosses?.[headwords.indexOf(k)]
    const text = pendingAnswer(k)
      ? '本组待答词<small>查看会计为提示</small>'
      : esc(starter.index[k].w) + '<small>' + (meaning ? esc(meaning.slice(0, 48)) : '点按查看释义') + '</small>'
    return '<div class="row result">' + btn('lookup ' + k, '<div>' + text + '</div>') + '</div>'
  }).join('')
  const retry = input.dataset.incomplete
  const message = retry ? '完整词库暂未载入，已保留输入。'
    : keys.length ? '先看匹配的单词，完整结果载入中…'
    : filter ? '正在查找完整词库…' : '正在打开词库，可以先输入关键词。'
  $('#results').innerHTML = '<small role="status">' + message + '</small>' + rows +
    (retry ? btn('retryQuery', '重试', 'sub wide') : '')
}

// Resolve one exact word on a settled query. Prefix rows only fetch a block
// on explicit selection. Disable all speculative blocks in data-saver mode.
function startLookup(input) {
  const revision = ++searchRevision
  clearTimeout(searchTimer)
  if (!starter) return results()
  quickResults(input)
  const key = canonical(filter)
  const definitions = /[一-龥]/.test(filter) && !starter.glosses
  if (navigator.connection?.saveData || (!definitions && (!starter.index[key] || dict[key]))) return
  searchTimer = setTimeout(async () => {
    if (!starter || revision !== searchRevision || !liveSearch(input)) return
    if (input.dataset.composing) {
      // Retry on compositionend even if cancellation restores the same query.
      input.dataset.waiting = '1'
      return
    }
    try {
      if (definitions) await starter.loadGlosses()
      else await starter.loadWord(key)
    } catch { return } // full download is still available
    if (starter) refreshRows(input, revision, () => starter ? quickResults(input) : results())
  }, 95)
}

async function openLookup(k, id) {
  const input = $('#query')
  if (!input || !liveSearch(input)) return
  const revision = searchRevision
  const current = () => actionId === id && revision === searchRevision &&
    liveSearch(input) && !input.dataset.composing
  if (!Object.hasOwn(dict, k)) {
    if (!starter?.index[k]) return
    const status = $('#results [role=status]')
    if (status) status.textContent = '正在打开释义…'
    const block = starter.loadWord(k)
    try {
      // If the complete dictionary wins, do not wait for a stalled block.
      await (completing ? Promise.any([block, completing]) : block)
    } catch {
      if (current()) notify('暂时无法打开这个词，请重试')
      return
    }
  }
  if (current() && Object.hasOwn(dict, k)) act('detail ' + k)
}

async function prepareSearch(input) {
  delete input.dataset.incomplete
  startLookup(input)
  try {
    await completeVocabulary('low')
  } catch {
    if (liveSearch(input)) {
      input.dataset.incomplete = '1'
      refreshRows(input, searchRevision, () => starter ? quickResults(input) : results())
    }
    return
  }
  refreshRows(input, searchRevision, () => results())
}
function queryChanged(input) {
  const query = input.value.trim().toLowerCase()
  if (filter === query && limit === 40 && !input.dataset.waiting && !input.dataset.readPosition && !$('#results .lineRead')) return
  if ($('#results .lineRead')) silence()
  delete input.dataset.readPosition
  delete input.dataset.waiting
  filter = query
  modal.scrollTop = 0
  limit = 40
  startLookup(input)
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
// One adjacent swap or one changed, omitted or extra letter. No distance
// matrix, no global index, and never use another list to fill suggestions.
function spellingCandidates(source, query) {
  if (starter || !/^[a-z]{4,32}$/.test(query)) return []
  const covered = reviewAnswerGuard()
  if (covered(query)) return []
  const top = []
  for (const k of source) {
    const delta = k.length - query.length
    if (Math.abs(delta) > 1 || k.length < 4 || k === query || !/^[a-z]+$/.test(k)) continue
    let i = 0
    while (i < k.length && k[i] === query[i]) i++
    let count = 1, label, score
    if (delta === 1 && k.slice(i + 1) === query.slice(i)) {
      label = '补上 ' + k[i]
      score = 3
    } else if (delta === -1 && k.slice(i) === query.slice(i + 1)) {
      label = '去掉多写的 ' + query[i]
      count = 0
      score = 3
    } else if (!delta && k[i] === query[i + 1] && k[i + 1] === query[i] &&
               k.slice(i + 2) === query.slice(i + 2)) {
      label = '调换顺序'
      count = 2
      score = 5
    } else if (!delta && k.slice(i + 1) === query.slice(i + 1)) {
      label = query[i] + ' 换成 ' + k[i]
      score = 1
    } else continue
    // Prefer preserved ends. Avoid four-letter guesses with a new initial.
    if (!i && count !== 2 && Math.min(k.length,query.length) < 5) continue
    if (i) score += 2
    if (i + count < k.length) score++
    if (top.length === 3 && score <= top[2].score) continue
    if (top.some(row=>row.k===k)) continue
    const entry = word(k)
    if (entry.w.toLowerCase() !== k || covered(k,entry.zh)) continue
    top.push({k, i, count, label, score})
    top.sort((a,b)=>b.score-a.score)
    if (top.length > 3) top.pop()
  }
  return top
}
function spellingSuggestions(items, global) {
  const rows = items.map(({k,i,count,label})=>{
    const w = word(k).w
    const changed = count ? '<mark>' + esc(w.slice(i,i+count)) + '</mark>' : ''
    const head = esc(w.slice(0,i)) + changed + esc(w.slice(i+count))
    const title = '<span lang="en">' + head + '</span><span class="spellOp">' + esc(label) + '</span>'
    const body = '<div><span class="spellHead">' + title + '</span><small>' + esc(short(k)) + '</small></div>'
    return '<div class="result">' + btn('detail ' + k, body + icon('chevron-right',17)) + '</div>'
  }).join('')
  return '<section class="spellSuggestions"><h2>你想查的是？</h2><small role="status">' +
    (global ? '没找到完全匹配的词' : '仅在当前列表查找') + ' · ' + items.length + ' 个相近拼写</small>' +
    rows + '<div class="spellActions">' +
    (global ? '' : btn('searchAll', icon('search',17) + '搜索全部词库', 'sub')) +
    btn('clearQuery', '清除搜索', 'link') + '</div></section>'
}
function emptyList(source, scope) {
  if (scope && (filter || scope !== 'all')) {
    if (filter) {
      const hints = spellingCandidates(source, filter)
      if (hints.length) return spellingSuggestions(hints, false)
    }
    const heading = filter ? '当前列表没有匹配的词' :
      {fresh:'本书暂无未学词', studied:'本书暂无已学词', errors:'本书暂无错词'}[scope]
    const hint = scope !== 'all' ? '切换到「全部」，查看本书中的其他词。' : '换个拼写或中文释义试试。'
    return `<div class="empty bookMiss">
      <span aria-hidden="true">${icon('sprout',38)}${icon('search',32)}</span>
      <h3 role="status">${heading}</h3><small>${hint}</small>
      ${filter ? btn('searchAll', icon('search',17) + '搜索全部词库', 'sub') + btn('clearQuery', '清除搜索', 'link') : ''}
    </div>`
  }
  if (filter) {
    const global = selected === 'all'
    const hints = spellingCandidates(source, filter)
    if (hints.length) return spellingSuggestions(hints, global)
    return `<div class="empty searchMiss"><h2>${global ? '没找到这个词' : '当前列表没有匹配的词'}</h2>
      ${global ? '<small>试试更短的拼写、中文释义或搭配。</small>' : btn('searchAll', icon('search', 17) + '搜索全部词库', 'sub')}
      ${btn('clearQuery', '清除搜索', global ? 'sub' : 'link')}</div>`
  }
  const text = {
    stars: ['还没有收藏', '学习或查词时点亮星标，方便以后集中回顾。'],
    errors: ['暂时没有错词', '答错的单词会在这里等你复习。'],
    notes: ['记下自己的联想', '在单词详情或答案里展开「记笔记」，写下联想或例句，下次就能用它回想英文。'],
    custom: ['收录你的第一个词', '可以一次粘贴多行英文单词和释义。'],
  }[selected]
  if (!text) return '<p class="empty">当前没有符合条件的单词</p>'
  return `<div class="empty">${readingBuddy(({ stars:'遇到喜欢的词就点星星', errors:'想试一题吗？', notes:'想起了什么？记下来吧', custom:'先收一个喜欢的词吧' })[selected])}
    <h2>${text[0]}</h2><small>${text[1]}</small>
    ${selected === 'custom' ? btn('add', '添加单词', 'primary') : btn(['stars', 'notes'].includes(selected) ? 'search' : 'go practice', ['stars', 'notes'].includes(selected) ? '搜索单词' : '专项练习', 'sub')}</div>`
}

function cardGroup(k) {
  const card = s.cards[k]
  if (card.skipped) return 'marked'
  if (card.error || card.lastGrade === 1 || !card.interval) return 'seed'
  return mastered(card) ? 'strong' : 'growing'
}
function dueToday() {
  const date = day()
  return Object.keys(s.cards).filter((k) => s.cards[k].dueTest?.date === date)
}
// One latest eligible observation per word. No inferred history from the
// interval on an old card, no repeated attempts inflating the denominator.
function weekSamples(now = Date.now()) {
  const from = day(-27, now), through = day(0, now)
  return Object.keys(s.cards).filter(k => {
    const observation = s.cards[k].weekCheck
    return observation && observation.date >= from && observation.date <= through
  })
}
function weekMisses(samples = weekSamples()) {
  return samples.filter(k => s.cards[k].weekCheck.result !== 'pass')
}
// Search results can give away both the headword and a learner's own note.
// Keep ordinary browsing ungraded. Mark help only on an explicit lookup.
function pendingAnswer(k) {
  const a = s.session
  return a?.items.find((it, n) => n >= a.index + (a.feedback ? 1 : 0) &&
    it.k === k && ['spell', 'blank', 'back'].includes(it.type))
}
function resultPreview(k, query) {
  if (selected === 'notes') return s.notes[k].slice(0, 70)
  if (!query || k.includes(query)) return short(k)
  // A book search can match a later sense or a phrase outside the first line.
  const entry = word(k)
  const sense = entry.zh.split('\n').find(line => line.includes(query))
  if (!sense && s.notes[k]?.toLowerCase().includes(query)) return '匹配到笔记 · ' + short(k)
  const examples = [...(entry.phrase || []), entry.usage?.[0], entry.pair?.[2]]
  const text = sense || examples.find(line => line?.toLowerCase().includes(query))
  if (!text) return short(k)
  if (text.length <= 48) return text
  const start = text.toLowerCase().indexOf(query)
  const end = start + query.length
  const before = Array.from(text.slice(0, start))
  const after = Array.from(text.slice(end))
  return (before.length > 20 ? '…' : '') + before.slice(-20).join('') +
    text.slice(start, end) + after.slice(0, 20).join('') + (after.length > 20 ? '…' : '')
}
function resultRow(k, highlight = '') {
  const hidden = !!pendingAnswer(k)
  function marked(text) {
    const i = highlight ? text.toLowerCase().indexOf(highlight) : -1
    if (i < 0) return esc(text)
    const end = i + highlight.length
    return esc(text.slice(0,i)) + '<mark>' + esc(text.slice(i,end)) + '</mark>' + esc(text.slice(end))
  }
  const label = hidden
    ? '<div>本组待答词<small>查看或听音会计为提示</small></div>'
    : `<div>${marked(word(k).w)}<small>${marked(resultPreview(k, highlight))}</small></div>`
  // Don't offer removal or a favorite toggle for an unidentified entry.
  const remove = !hidden && selected === 'custom'
    ? ib('remove ' + k, 'trash-2', Object.hasOwn(dict, k) ? '移出单词本' : '删除自建词') : ''
  return `<div class="row result">${btn('detail ' + k, label)}
    ${ib('play ' + k, 'volume-2', hidden ? '听音提示' : '播放发音')}${hidden ? '' : star(k)}${remove}</div>`
}
// Personal rehearsal is local to one open dialog. No scheduling or hint writes.
function noteCue(k) {
  const entry = word(k)
  const plain = value => value.normalize('NFKC').replace(/[‘’ʼ]/g, "'").replace(/[‐‑‒–—−]/g,'-')
    .replace(/[\u200b-\u200d\ufeff]/g,'')
  const forms = (entry.forms || '').split('/').filter(f => /^[pdi3rts]:./.test(f)).map(f => f.slice(2))
  const alternatives = [...new Set([entry.w,k,...forms].map(w=>plain(w).trim()).filter(Boolean))]
    .sort((a,b)=>b.length-a.length)
    .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s-]+'))
  if (!alternatives.length) return ''
  const pattern = new RegExp('(^|[^a-z])(?:' + alternatives.join('|') + ')(?![a-z])', 'gi')
  const cue = plain(s.notes[k]).replace(pattern, '$1＿＿＿').trim()
  return /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(cue) ? cue : ''
}
// Rehearsal and previews must not disclose a queued answer or change scoring.
// Build once per list. Pass the canonical word key and any extra visible text.
function reviewAnswerGuard() {
  const a = s.session
  const pending = a ? a.items.slice(a.index + (a.feedback ? 1 : 0)) : []
  if (!pending.length) return () => false
  const keys = new Set(pending.map(item => item.k))
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/g,"'")
    .replace(/[\u200b-\u200d\ufeff]/g,'').replace(/[\s‐‑‒–—−-]+/g,' ')
  const forms = new Set()
  for (const item of pending) {
    const target = item.type === 'blank' ? word(item.k).ex?.[3] || item.k : item.k
    for (const form of answerForms(item.k,target)) forms.add(normalize(form))
  }
  // Index the stage spelling rules once even for large pasted articles.
  const targets = new Set(pending.filter(i=>i.type==='spell'||i.type==='blank').map(i=>i.k))
  function partial(key) {
    for (let n=5; n<key.length; n++) if (targets.has(key.slice(0,n))) return true
    return /[- ]/.test(key) && key.split(/[- ]/).some(part=>part.length>=3 && targets.has(part))
  }
  // Omit short function words in prose. Exact headwords are always covered.
  const tokens = [...forms].filter(x=>x.length>=3).map(x=>x.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&'))
  const match = tokens.length && new RegExp('(?:^|[^a-z])(?:'+tokens.join('|')+')(?![a-z])')
  return (key, text='') => keys.has(key) || forms.has(normalize(key)) || partial(key) ||
    !!(match && text && match.test(normalize(text)))
}
function coveredNote(covered, k) {
  return covered(k, s.notes[k] + '\n' + word(k).zh)
}
function noteDeck(matches, covered = reviewAnswerGuard()) {
  const cards = []
  let protectedCount = 0
  for (const k of matches) {
    // Never expose a pending answer or mark the learner's draft as assisted.
    if (pendingAnswer(k) || coveredNote(covered,k)) { protectedCount++; continue }
    const cue = noteCue(k)
    if (cue) cards.push({k,cue})
  }
  return {cards, protectedCount}
}
function noteInvite(matches, covered) {
  const {cards,protectedCount} = noteDeck(matches, covered)
  const missing = matches.length - cards.length - protectedCount
  const help = [
    protectedCount ? '已跳过 ' + protectedCount + ' 个待答词或相关笔记' : '',
    missing ? missing + ' 条缺少线索，可补写联想或例句' : '',
  ].filter(Boolean).join('。')
  return '<div class="noteInvite">' + (cards.length ?
    btn('noteRound', icon('notebook-pen',18) + '看笔记，想单词' +
      '<span>' + cards.length + ' 词</span>' + icon('arrow-right',17),'sub') : '') +
    (help ? '<small>' + help + '</small>' : '') + '</div>'
}
function openNoteRound(trigger) {
  const input = $('#query')
  if (selected !== 'notes' || !trigger?.isConnected || !input || !liveSearch(input) || input.dataset.composing) return
  const owner = s, query = input.value, count = limit, top = modal.scrollTop
  const {cards} = noteDeck(searchWords(Object.keys(s.notes).reverse(),query.trim().toLowerCase()))
  if (!cards.length) return queryChanged(input)
  tide.swapDialog(() => {
    if (owner !== s || !liveSearch(input) || !trigger.isConnected) return
    show('笔记回想','<div class="noteRound"></div>','noteRehearsal')
    const root = modal.querySelector('.noteRound')
    const live = () => root.isConnected && modal.open && !modal.inert && owner === s && !failed
    let deck = cards, index = 0, retry = [], shown = false, lastPointer
    const button = (step,label,cls='primary') =>
      '<button type="button" class="'+cls+'" data-note-step="'+step+'">'+label+'</button>'
    const back = button('back',icon('arrow-left',16)+'返回笔记','link')
    function render() {
      const done = index === deck.length
      const number = done ? index : index+1
      const entry = done ? null : word(deck[index].k)
      let sheet, actions
      if (done) {
        sheet = '<div class="noteFinish">' + icon(retry.length?'notebook-pen':'sprout',38) +
          '<h3>这轮想起了 ' + (index-retry.length) + ' 个词</h3><p>' +
          (retry.length ? '还有 ' + retry.length + ' 个词，可以单独再练。' : '这组都想起来了。') + '</p></div>'
        actions = (retry.length ? button('retry','再练 '+retry.length+' 词') : '') +
          button('all','全部再练一轮',retry.length?'sub':'primary')
      } else {
        const card = deck[index]
        sheet = shown ?
          '<h3 lang="en">'+esc(entry.w)+'</h3><p class="noteGloss">'+esc(entry.zh)+'</p><p class="noteQuote">'+esc(s.notes[card.k])+'</p>' :
          '<small>这条笔记写的是哪个英文词？</small><p class="noteCue">'+esc(card.cue)+'</p>'
        actions = shown ?
          button('again','再来<kbd>1</kbd>','sub') + button('known','记住了<kbd>2</kbd>') :
          button('show','揭晓单词<kbd>空格</kbd>')
      }
      root.innerHTML = '<div class="noteProgress">'+back+'<span>'+number+' / '+deck.length+'</span></div>' +
        '<progress aria-label="本轮已练" max="'+deck.length+'" value="'+index+'"></progress>' +
        '<section class="noteSheet" aria-live="polite" aria-atomic="true" tabindex="0">'+sheet+'</section>' +
        '<div class="noteChoices">'+actions+'</div><small>仅本轮自评，不改变复习计划</small>'
      modal.scrollTop = 0
      root.querySelector('.noteSheet').focus({preventScroll:true})
    }
    function advanceNote(step) {
      if (!live()) return
      if (step === 'back') return tide.swapDialog(() => {
        if (!live()) return
        list('notes',query,count,false)
        modal.scrollTop = top
        modal.querySelector('[data-act=noteRound]')?.focus({preventScroll:true})
      },-1)
      if (index === deck.length) {
        if (step === 'retry' && retry.length) deck = retry
        else if (step === 'all') deck = cards
        else return
        index = 0
        retry = []
      } else if (step === 'show' && !shown) shown = true
      else if (shown && (step === 'known' || step === 'again')) {
        if (step === 'again') retry.push(deck[index])
        index++
        shown = false
      } else return
      render()
    }
    root.addEventListener('click',e=>{
      const target = e.target.closest('[data-note-step]')
      if (!target || !root.contains(target)) return
      if (e.detail) {
        const prev = lastPointer
        lastPointer = {t:e.timeStamp,x:e.clientX,y:e.clientY}
        if (prev && e.timeStamp-prev.t<250 && Math.hypot(e.clientX-prev.x,e.clientY-prev.y)<22) {
          root.querySelector('.noteSheet').focus({preventScroll:true})
          return
        }
      }
      advanceNote(target.dataset.noteStep)
    })
    root.addEventListener('keydown',e=>{
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      const step = shown ? ({'1':'again','2':'known'})[e.key] :
        !e.target.closest('button') && [' ','Enter'].includes(e.key) && index < deck.length && 'show'
      if (!step) return
      e.preventDefault()
      if (!e.repeat) advanceNote(step)
    })
    render()
  })
}
// Quick sentence reading is entirely transient. Only short, completed global
// queries may use it. Never build a second answer surface during a pending quiz.
function canReadLine() {
  const session = s.session
  return selected === 'all' && !starter &&
    (!session || session.index + (session.feedback ? 1 : 0) >= session.items.length)
}
function lineReadings(raw) {
  if (!canReadLine() || !raw || raw.length > 260) return []
  const text = raw.normalize('NFKC').replace(/[’‘ʼ]/g,"'").replace(/[‐‑]/g,'-')
  if (!/^[a-zA-Z\s,.;:!?()'"…—–-]+$/.test(text) || /(?:www\.|[a-z]\.[a-z])/i.test(text)) return []
  const tokens = text.match(passageTokens)
  if (!tokens || tokens.length < 2 || tokens.length > 18) return []
  passageForms ||= passageIndex(dict)
  const readings = []
  for (const surface of tokens) {
    if (surface.length > 80) continue
    const form = surface.toLowerCase()
    const has = k => Object.hasOwn(dict,k) || Object.hasOwn(s.custom,k)
    const base = has(form) ? form : form.replace(/'s$/,'')
    const direct = canonical(base)
    // Preserve literal entries alongside their possible roots (e.g. saw / see).
    // A fresh, insertion-ordered Set also coalesces past and participle tags.
    const choices = new Set(has(direct) ? [direct] : [])
    for (const k of passageForms.get(base) || []) if (Object.hasOwn(dict,k)) choices.add(k)
    if (choices.size) readings.push({surface, choices:[...choices]})
  }
  return readings
}
function readingCard(item, index) {
  const k = item.choices[index], w = word(k)
  const personal = Object.hasOwn(s.custom,k) && s.custom[k].zh
  const variants = item.choices.length < 2 ? '' :
    '<div class="readVariants" role="group" aria-label="可能的词条"><small>可查</small>' +
    item.choices.map((v,i) => '<button data-act="readVariant ' + i +
      '" lang="en" aria-pressed="' + (i===index) + '">' + esc(word(v).w) + '</button>').join('') + '</div>'
  const change = item.surface.toLowerCase() === k ? '' :
    '<small class="readBase" lang="en">' + esc(item.surface) + ' → ' + esc(w.w) + '</small>'
  return variants + '<div class="readBody"><div class="row"><b lang="en">'+esc(w.w)+'</b>'+
    ib('play '+k,'volume-2','播放 '+esc(w.w)+' 的发音','speaker')+'</div>' + change +
    '<p dir="auto">'+esc(w.zh.split('\n').slice(0,2).join('\n'))+'</p>'+
    (personal && personal !== w.zh ? '<p class="readOwn"><small>我的释义</small> '+esc(personal)+'</p>' : '')+
    (w.ex?.[0] ? '<div class="readUsage"><span lang="en">'+esc(w.ex[0])+'</span>'+
      (w.ex[1] ? '<small>'+esc(w.ex[1])+'</small>' : '')+'</div>' : '')+
    '<div class="row"><small class="wordStatus" role="status"></small>'+
    btn('detail '+k,'查看详情'+icon('chevron-right',16),'link readMore')+'</div></div>'
}
function readingPanel(raw, position) {
  const readings = lineReadings(raw)
  if (!readings.length) return ''
  const [i,j] = (position || '0.0').split('.').map(Number)
  const n = readings[i] ? i : 0
  const variant = readings[n].choices[j] ? j : 0
  const picks = readings.map(({surface},k) => '<button lang="en" data-act="readPick '+k+
    '" aria-pressed="'+(k===n)+'">'+esc(surface)+'</button>').join('')
  return '<section class="lineRead" aria-label="逐词查"><div class="row readHead"><strong>'+
    icon('book-open',17)+'逐词查</strong><small>点词看释义</small></div>'+
    '<div class="readPicks" role="group" aria-label="按原句顺序可查的词">'+picks+'</div>'+
    '<div class="readCard" aria-live="polite" data-position="'+n+'.'+variant+'">'+
    readingCard(readings[n],variant)+'</div></section>'
}
function chooseReading(button, variant, value) {
  const input = $('#query')
  if (!input || !liveSearch(input) || input.dataset.composing || !button?.isConnected) return
  const card = $('#results .readCard')
  if (!card) return
  const readings = lineReadings(input.value)
  const i = variant ? Number(card.dataset.position.split('.')[0]) : value
  const j = variant ? value : 0
  if (!readings[i]?.choices[j] || card.dataset.position === i + '.' + j) return
  silence()
  card.dataset.position = i + '.' + j
  for (const chip of modal.querySelectorAll('.readPicks button'))
    chip.setAttribute('aria-pressed',String(chip.dataset.act === 'readPick '+i))
  card.innerHTML = readingCard(readings[i],j)
  if (variant) card.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
}
function results(more) {
  let source =
    ['strong', 'growing', 'seed', 'marked'].includes(selected) ? Object.keys(s.cards).filter((k) => cardGroup(k) === selected)
    : selected === 'dueToday' ? dueToday()
    : selected === 'gapMiss' ? weekMisses()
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
  const input = $('#query')
  const scope = input?.dataset?.bookScope
  if (scope === 'fresh') source = source.filter(k => !Object.hasOwn(s.cards, k))
  if (scope === 'studied') source = source.filter(k => Object.hasOwn(s.cards, k))
  if (scope === 'errors') source = source.filter(k => s.cards[k]?.error)
  const matches = searchWords(source, filter)
  const reading = canReadLine() && input
    ? !filter
      ? btn('readSample',icon('book-open',18) + '<span>粘贴一句英文，点词查义</span><b>试一试</b>','readSample')
      : readingPanel(input.value, input.dataset.readPosition)
    : ''
  if (!matches.length) {
    $('#results').innerHTML = reading || emptyList(source, scope)
    return
  }
  const target = $('#results')
  const append = more && more.parentNode === target &&
    target.querySelectorAll('.result').length === limit - 40
  const covered = selected === 'notes' && reviewAnswerGuard()
  const rows = matches
      .slice(append ? limit - 40 : 0, limit)
      .map(k => covered && !pendingAnswer(k) && coveredNote(covered,k)
        ? '<div class="row result"><small>涉及本组待答词，答完可查看</small></div>'
        : resultRow(k, scope ? filter : ''))
      .join('') +
    (matches.length > limit ? btn('more', '加载更多', 'sub wide') : '')
  if (append) {
    const focus = document.activeElement === more
    const last = more.previousElementSibling
    more.insertAdjacentHTML('beforebegin', rows)
    more.remove()
    if (focus) last.nextElementSibling?.querySelector('button')?.focus({preventScroll:true})
  } else {
    const count = scope
      ? (filter ? '匹配 ' : '共 ') + fmt(matches.length)
      : (reading && filter ? '整句匹配 · ' : '') + '共 ' + matches.length
    target.innerHTML = reading + `<small role="status">${count} 词</small>` +
      (covered ? noteInvite(matches, covered) : '') + rows
  }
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
function wordReadings(k, accent) {
  const isolated = Object.hasOwn(dict, k) && listeningNotes.get(k)?.[accent]
  return isolated || (accent === 'gb' ? uk[k] : word(k).us) || ''
}
function pronunciation(k, practiceResult = false) {
  const buttons = ['gb', 'us'].map(accent => {
    const reading = wordReadings(k, accent)
    const split = reading.indexOf(', ')
    const label = practiceResult && split > 0
      ? `<span>${accents[accent]} ${esc(reading.slice(0, split))}<span class="variants">${esc(reading.slice(split))}</span></span>`
      : accents[accent] + ' ' + esc(reading)
    return btn('sound ' + accent + ' ' + k, label + icon('volume-2', 17), accent === s.accent ? 'preferred' : '')
  })
  return `<div class="pron">${buttons.join('')}</div>
    <div class="wordStatus" role="status"></div>`
}
function otherReadings(k) {
  return ['gb', 'us'].map(accent => {
    const variants = wordReadings(k, accent).split(', ').slice(1)
    if (!variants.length) return ''
    const list = variants.map(value => '<span>' + esc(value) + '</span>').join(' ')
    return `<p class="otherReadings">${accents[accent]}音其他读法 ${list}</p>`
  }).join('')
}
function sentence(k) {
  const example = word(k).ex
  const target = example[3] || k
  const match = exampleMatch(example[0], target)
  const before = example[0].slice(0, match.index)
  const after = example[0].slice(match.index + match[0].length)
  return { before, after, original: match[0], target, offset: match.index }
}
function exampleText(k, hint = false, listening = '') {
  const [, chinese, credit] = word(k).ex
  const { before, original, after } = sentence(k)
  const via = credit.includes('Attribution:') ? ' · ManyThings' : ''
  const conversion = credit.includes('tatoeba.org') ? ' · 简体转换' : ''
  const transcript = `<span lang="en">${esc(before)}<strong class="plain">${esc(original)}</strong>${esc(after)}</span>`
  const source = `<details><summary>例句署名</summary>${esc(credit)}${via}${conversion}</details>`
  const ear = listening === 'blind' || listening === 'read'
  const rehearsal = !!listening && s.session?.mode !== 'stage'
  return `<div class="example${ear ? ' earPrompt' : ''}${rehearsal ? ' canEcho' : ''}">
    ${ear ? '' : '<div class="proseLabel">例句</div>' + transcript}
    <div class="listenRow">
      ${btn('line ' + k, icon('volume-2', 18) + '<span>听整句</span>', 'listenLine')}
      <button type="button" class="rate" data-act="rate ${esc(k)}" aria-expanded="false"
        aria-label="整句 ${slowLine || '1.0'} 倍速，切换并展开语速">${slowLine || '1.0'}×</button>
      ${rehearsal ? `<button type="button" class="echoToggle" data-act="echoLine" aria-pressed="false"
        aria-label="跟读三遍，每遍后留时间开口" title="跟读三遍，每遍后留时间开口">${icon('repeat',16)}<span>跟读</span></button>` : ''}
      ${btn('stop', '停止', 'stop')}
      ${ear ? ib('closeEar', 'x', '关闭听句', 'closeEar') : ''}
      ${hint ? '' : '<button data-act="translate" class="translate" aria-expanded="false">' + icon('languages', 16) + '译文</button>'}
    </div>
    <div class="linePaces" role="group" aria-label="整句语速" hidden></div>
    <div class="sentenceMeter">
      <progress aria-label="整句播放进度" max="1" value="0"></progress>
      ${rehearsal ? '<div class="echoClock" aria-hidden="true" hidden><i></i><span></span></div>' : ''}
      <div class="lineStatus" role="status">${accents[s.accent]}音 · 整句跟读</div>
    </div>
    ${hint ? '' : `<small class="translation" hidden>${esc(chinese)}</small>`}
    ${ear ? `<div id="earTranscript" ${listening === 'blind' ? 'hidden' : ''}>${transcript}${source}</div>` : source}
  </div>`
}
// Local, ungraded rehearsal AFTER the first reveal. Preserve the mounted
// question, original first answer, stored draft and review schedule.
function foldPuzzle(text, target, lemma) {
  const gap = exampleMatch(text, target)
  if (!gap) return null
  const original = gap[0], start = gap.index
  const before = text.slice(0, start), tail = text.slice(start + original.length)
  // Repeated occurrences and the uninflected headword should not give it away.
  function hideOthers(side) {
    for (const key of new Set([original, lemma])) {
      if (!key) continue
      let match
      while ((match = exampleMatch(side, key))) {
        if (!match[0] || match[0] === '…') break
        side = side.slice(0, match.index) + '…' + side.slice(match.index + match[0].length)
      }
    }
    return side
  }
  const letters = original.toLowerCase().replace(/[^a-z]/g, '')
  const playable = /^[a-z .’'-]+$/i.test(original) && new Set(letters).size > 1
  return { before:hideOthers(before), after:hideOthers(tail), original, letters, playable }
}
function foldTiles(letters) {
  const list = shuffle([...letters])
  if (list.join('') === letters && new Set(list).size > 1) list.push(list.shift())
  return list
}
function openFold(trigger) {
  if (page !== 'study' || !s.session || historyIndex !== null || !answer ||
      answer.grade !== undefined || modal.open || main.inert || !main.contains(trigger)) return
  const item = current(), k = item.k, entry = word(k)
  if (!entry.ex || !['card','back'].includes(item.type)) return
  const puzzle = foldPuzzle(entry.ex[0], entry.ex[3] || k, k)
  if (!puzzle) return
  const { before, after, original, letters, playable } = puzzle
  const accent = cardAccent() || s.accent
  const gap = '<span class="foldGap" aria-label="待补词"><i></i><i></i><i></i></span>'
  show('藏词回想', `<div class="foldPage">
    <div class="foldSky" aria-hidden="true">${readingSky(4)}${YajiField.trail}</div>
    <section class="foldWork">
      <p class="foldLead" tabindex="-1">先在心里补全这句话</p>
      <p class="foldVerse" lang="en">${esc(before)}${gap}${esc(after)}</p>
      <button class="link foldHint" type="button" aria-expanded="false" aria-controls="foldZh">${icon('languages',17)}<span>看译文</span></button>
      <p id="foldZh" hidden></p>
      <div class="foldBox" hidden>
        <div class="foldTools"><span role="status" class="foldMsg">按顺序点字母，也可用键盘</span>
          <button class="link foldUndo" type="button" aria-label="退一格">${icon('arrow-left',16)}退格</button></div>
        <div class="foldRack" role="group" aria-label="可选字母"></div>
      </div>
      <div class="foldActions">
        ${playable ? '<button class="sub foldTry" type="button">' + icon('notebook-pen',17) + '拼一拼</button>' : ''}
        <button type="button" class="primary foldRead">核对原句 ${icon('arrow-right',17)}</button>
      </div>
    </section>
    <small class="foldNote">这里不计分，回到词卡后按第一次回想评分。</small>
  </div>`, 'foldDialog')
  const root = modal.querySelector('.foldPage')
  afterDialogClose.push(() => {
    if (trigger.isConnected && !modal.open) trigger.focus({preventScroll:true})
  })
  const ui = key => root.querySelector('.fold' + key)
  const hint = ui('Hint'), zh = root.querySelector('#foldZh')
  hint.onclick = () => {
    zh.hidden = !zh.hidden
    if (!zh.hidden) zh.textContent = entry.ex[1]
    hint.setAttribute('aria-expanded', String(!zh.hidden))
    hint.querySelector('span').textContent = zh.hidden ? '看译文' : '收起译文'
  }
  const picked = []
  let pool, done = false, assisted = false
  function finishFold(correct) {
    if (!root.isConnected || done || !modal.open || modal.inert) return
    done = true
    ui('Work').innerHTML = '<p class="foldLead" tabindex="-1">' +
      (correct ? icon('check',18) + (assisted ? ' 已补全，再读一遍' : ' 拼对了，再读一遍') : '原句这样说') + '</p>' +
      exampleText(k) + '<div class="foldActions">' + btn('close', '回到词卡', 'primary wide') + '</div>'
    const example = ui('Work').querySelector('.example')
    example.dataset.accent = accent
    example.querySelector('.lineStatus').textContent = accents[accent] + '音 · 整句跟读'
    setTranslation(example.querySelector('.translate'), true)
    root.classList.add('foldSolved')
    modal.scrollTop = 0
    ui('Lead').focus({preventScroll:true})
  }
  ui('Read').onclick = () => finishFold(false)
  ui('Lead').focus({preventScroll:true})
  if (!playable) return
  const box = ui('Box'), rack = ui('Rack'), undo = ui('Undo'), msg = ui('Msg')
  const field = ui('Gap'), tryIt = ui('Try')
  const input = () => picked.map(i => pool[i]).join('')
  const slots = []
  function paint() {
    const text = input(), full = text.length === letters.length
    const first = full ? [...text].findIndex((ch,i) => letters[i] !== ch) : -1
    if (full) assisted = true
    slots.forEach((cell, i) => {
      const value = text[i] || '·'
      if (cell.textContent !== value) {
        cell.textContent = value
        cell.classList.toggle('landed', !!text[i])
      }
      cell.classList.toggle('foldMis', first === i)
    })
    field.setAttribute('aria-label', text || '待补词')
    for (let i=0; i<pool.length; i++) {
      const tile = rack.children[i]
      const state = String(picked.includes(i))
      if (tile.getAttribute('aria-disabled') !== state) tile.setAttribute('aria-disabled', state)
    }
    undo.setAttribute('aria-disabled', String(!picked.length))
    msg.textContent = full ? '第 ' + (first + 1) + ' 个字母起，再想想' :
      text ? '已拼 ' + text.length + ' / ' + letters.length : '点字母或直接用键盘拼写'
    undo.lastChild.textContent = full ? '改错' : '退格'
    undo.setAttribute('aria-label',full ? '退到第一个错误字母' : '退一格')
    if (full) undo.focus({preventScroll:true})
  }
  function pick(index) {
    if (done || index < 0 || picked.includes(index) || picked.length === letters.length) return
    picked.push(index)
    if (input() === letters) return finishFold(true)
    paint()
  }
  function removeLast() {
    if (done || !picked.length) return
    if (picked.length === letters.length)
      picked.length = [...input()].findIndex((ch,i) => letters[i] !== ch)
    else picked.pop()
    paint()
  }
  undo.onclick = removeLast
  function offer() {
    if (done || !box.hidden) return
    pool = foldTiles(letters)
    // Balance the two rows, e.g. 4 + 3 instead of 6 + 1 on a phone.
    const columns = Math.ceil(pool.length / Math.ceil(pool.length / 5))
    rack.style.maxWidth = (columns * 51 - 7) + 'px'
    field.classList.add('foldTyping')
    field.replaceChildren()
    for (const ch of original) {
      if (!/[a-z]/i.test(ch)) { field.append(ch); continue }
      const tile = document.createElement('span')
      tile.className = 'foldSlot'
      slots.push(tile)
      field.append(tile)
    }
    box.hidden = false
    tryIt.hidden = true
    ui('Lead').textContent = '补出原句里的词形'
    for (const [i,ch] of pool.entries()) {
      const tile = document.createElement('button')
      tile.type = 'button'
      tile.textContent = ch
      tile.lang = 'en'
      tile.onclick = () => pick(i)
      rack.append(tile)
    }
    paint()
    rack.firstElementChild.focus({preventScroll:true})
    if (rack.getBoundingClientRect().bottom > modal.getBoundingClientRect().bottom)
      rack.scrollIntoView({block:'nearest'})
  }
  tryIt.onclick = offer
  root.addEventListener('keydown', e => {
    if (done || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return
    if (e.key === 'Backspace' && !box.hidden) { e.preventDefault(); removeLast(); return }
    if (!/^[a-z]$/i.test(e.key)) return
    e.preventDefault()
    offer()
    const index = pool.findIndex((ch,i) => ch === e.key.toLowerCase() && !picked.includes(i))
    if (index < 0) {
      assisted = true
      msg.textContent = '没有可用的 ' + e.key.toLowerCase() + '，请换个字母'
      return
    }
    pick(index)
  })
}


function setTranslation(button, expanded) {
  const text = button.closest('.example').querySelector('.translation')
  text.hidden = !expanded
  button.innerHTML = icon('languages', 16) + (expanded ? '收起' : '译文')
  button.setAttribute('aria-expanded', String(expanded))
  return text
}
function wordLinks(keys) {
  return keys?.map((k) => btn('related ' + k, esc(starter?.index[k]?.w || word(k).w), 'wordLink')).join(' ')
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
  return wordInfo(k)
}
function wordInfo(k, rehearsal = false, practiceResult = false) {
  const w = word(k)
  // Imported hints can include another quiz answer. Keep them off an unfinished test.
  const personal = Object.hasOwn(s.custom, k) && s.custom[k].zh
  const showGloss = personal && personal !== w.zh &&
    !(s.session && s.session.index + (s.session.feedback ? 1 : 0) < s.session.items.length)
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
  const daily = rehearsal && s.session?.mode === 'learn'
  // Keep entire lines together. Free-form personal definitions stay untouched.
  const formatSense = text => esc(text).replace(/(\s|^)([a-z]{1,6}\.)\s+/g, '$1<span class="part">$2</span> ')
  const lines = w.zh.split('\n')
  let meaning = formatSense(w.zh), moreSenses = ''
  if (w.zh.length >= 60 && lines.length >= 3 && lines.every(line => /^[a-z]{1,6}\.\s/.test(line)) && !Object.hasOwn(s.custom, k)) {
    const keep = lines[0].length + lines[1].length <= 42 ? 2 : 1
    const rest = lines.slice(keep)
    meaning = formatSense(lines.slice(0, keep).join('\n')) + '<span class="senseTail">\n' + formatSense(rest.join('\n')) + '</span>'
    // A short gloss in the translation can be below the fold. Surface it
    // as a preview of the remaining senses, never reorder the dictionary.
    const preview = daily && w.ex?.[1] && rest.flatMap(line=>line.slice(line.indexOf(' ')+1).split(/[，、；]/))
      .find(term=>/^[\u4e00-\u9fff]{2,4}$/.test(term) && w.ex[1].includes(term))
    if (daily) moreSenses = `<button type="button" class="senseToggle" data-act="toggleSenses" aria-expanded="false"><span>展开其余 ${rest.length} 项释义${preview ? ' · 含「'+esc(preview)+'」' : ''}</span><span>收起补充释义</span>${icon('chevron-down',16)}</button>`
  }
  const hasUsage = w.usage || w.pair || collocations.length || w.hint
  const usage = hasUsage ? `
    ${w.usage ? `<div class="usage"><strong>${esc(w.usage[0])}</strong><br>${esc(w.usage[1])}</div>` : ''}
    ${w.pair ? `<p><b>辨析</b>${wordLinks([w.pair[0]])} ${esc(w.pair[1])}</p>` : ''}
    ${collocations.length ? `<p><b>搭配</b>${collocations.map(esc).join('　')}</p>` : ''}
    ${w.hint ? `<p><b>助记</b>${esc(w.hint)}</p>` : ''}` : ''
  const terms = more.length ? `
      <div>${more.map(([title, content]) => `<div class="termRow"><small>${title}</small>${content}</div>`).join('')}
        ${w.syn || w.ant ? '<small>近反义词对应部分义项，点按可查看释义。</small>' : ''}
      </div>` : ''
  let reference = ''
  if (daily && (usage || terms)) {
    const label = usage && terms ? '用法与词义' : usage ? '用法与助记' : '更多词义'
    reference = `<details class="details studyMore">
      <summary>${icon('book-open', 16)}${label}${icon('chevron-down', 16)}</summary>
      ${usage}${terms}</details>`
  } else if (usage) {
    reference = `<details class="usageFold"><summary>用法与助记</summary>${usage}</details>`
  }
  let dictionary = ''
  if (!daily && terms) {
    const title = more.map(([title]) => title).join(' · ')
    const expanded = page === 'study' && current().type !== 'definition' ? '' : 'open'
    dictionary = `<details class="details" ${expanded}><summary>${title}</summary>${terms}</details>`
  }
  return `<div class="detail">
    ${w.ex && daily ? '<button class="exampleJump" data-act="jumpExample" hidden>看例句' + icon('chevron-down', 15) + '</button>' : ''}
    <div class="meaning">${meaning}</div>${moreSenses}
    ${showGloss ? `<p class="personalGloss"><b>我的释义</b><span dir="auto">${esc(personal)}</span></p>` : ''}
    ${w.ex ? exampleText(k, false, rehearsal ? 'repeat' : '') : ''}
    ${listeningHint(k)}
    ${practiceResult ? otherReadings(k) : ''}
    ${reference}
    ${noteEditor(k)}
    ${dictionary}
  </div>`
}
let listScroll = 0, listQuery = '', listPosition = ''
let detailFromList = false
let detailKey = null
let detailTrail = []
// An explicit lookup of the active or queued answer during an unfinished
// test counts as help. Don't expose the initial letter or interrupt the draft.
function noteHelp(k) {
  const item = pendingAnswer(k)
  if (!item) return
  const flag = item.type === 'back' ? 'opened' : 'assisted'
  if (item[flag]) return
  item[flag] = true
  persist()
}
function detail(k) {
  noteHelp(k)
  // Keep reading positions on this dialog only, parallel to the related-word trail.
  const previous = modal.open && modal.querySelector('.wordDialog .detail')
  const views = previous?.readingTrail || []
  const returning = views.length > detailTrail.length ? views.pop() : null
  detailKey = k
  const c = s.cards[k]
  const custom = Object.hasOwn(s.custom, k)
  const headword = word(k).w
  const progress = !c ? icon('sprout', 16) + '未学' : c.skipped ? icon('check', 16) + '已标熟词'
    : icon('clock-3', 16) + '下次复习 ' + new Date(c.due).toLocaleString('zh-CN')
  show(
    '单词详情',
    `<div class="wordEntry">
      <div class="row wordTitle">
        <h1 lang="en" class="${headword.length > 10 ? 'longWord' : ''}">${esc(headword)}</h1>${star(k)}
      </div>
      <div class="wordProgress">
        <small>${progress}</small>
        ${custom ? `<small>${icon('library', 16)}已加入自定义本</small>` : ''}
      </div>
      ${pronunciation(k)}
    </div>
    ${info(k)}
    <div class="row wordActions">
      ${c?.skipped ? btn('restore ' + k, icon('refresh-cw', 18) + '重新学习', 'sub') : ''}
      ${!custom ? btn('collect ' + k, icon('plus', 18) + '加入自定义本', 'sub') : ''}
    </div>
    ${!detailTrail.length && !detailFromList ? btn('close', '返回练习', 'link wide') : ''}`,
    'wordDialog',
  )
  if (detailTrail.length || detailFromList) {
    const back = detailTrail.length ? 'backWord' : 'backList'
    const label = detailTrail.length ? '返回 ' + esc(word(detailTrail.at(-1)).w) : '返回列表'
    modal.querySelector('.modalTitle').insertAdjacentHTML('afterbegin',
      btn(back, icon('arrow-left', 18) + '返回', 'link returnWord', label))
  }
  // Let each alternate pronunciation wrap as a unit, including its slashes.
  for (const button of modal.querySelectorAll('.pron button')) {
    const label = button.firstChild
    if (!label?.data?.includes(', ')) continue
    const readings = document.createElement('span')
    const [accent, ...variants] = label.data.split(' ')
    readings.append(accent)
    for (const variant of variants) {
      const part = document.createElement('span')
      part.textContent = variant
      readings.append(' ', part)
    }
    label.replaceWith(readings)
  }
  const entry = modal.querySelector('.detail')
  entry.readingTrail = views
  const links = [...modal.querySelectorAll('.wordLink')]
  // The same word can appear in both the usage notes and the synonym list.
  entry.onclick = event => {
    const link = event.target.closest('.wordLink')
    if (!link) return
    views[detailTrail.length] = {
      scroll: modal.scrollTop,
      folds: [...entry.querySelectorAll('details')].map(el => el.open),
      translated: !!entry.querySelector('.translate[aria-expanded=true]'),
      index: links.indexOf(link),
    }
  }
  if (returning) {
    entry.querySelectorAll('details').forEach((el, i) => el.open = returning.folds[i])
    if (returning.translated) setTranslation(entry.querySelector('.translate'), true)
    modal.scrollTop = returning.scroll
    const link = links[returning.index]
    link?.focus({ preventScroll: true })
    link?.scrollIntoView({ block: 'nearest' })
  }
}
function cardCaption(mode) {
  if (mode === 'review') {
    const due = countDue()
    return due ? fmt(due) + ' 词到期' : '暂无到期词'
  }
  if (mode === 'stars') return s.stars.length ? '已收藏 ' + fmt(s.stars.length) + ' 词' : '点亮星标后可练习'
  if (mode === 'stage') {
    const count = studied(s.book).filter(k => !s.cards[k].skipped).length
    return count ? '本书可测 ' + fmt(count) + ' 词' : '学过本书后可测验'
  }
  return labels[mode]
}

// Chinese cues for each dictionary collocation. No changes to the study queue.
const pairCues = {
  adapt:'适应变化', adopt:'采用一项政策',
  later:'回头见', latter:'后半部分',
  raise:'提高价格', rise:'急剧上升',
  late:'迟到', lately:'你最近见过她吗',
  hard:'努力工作', hardly:'几乎从不',
  economic:'经济增长', economical:'一辆省油的车',
  recent:'最近的一项研究', resent:'对批评感到不满',
  personal:'个人信息', personnel:'医务人员',
  board:'董事会', broad:'广泛的范围',
  scene:'开场的一幕', scenery:'美丽的风景',
  career:'法律职业生涯', carrier:'航空公司',
  quality:'空气质量', quantity:'大量',
  accept:'接受提议', except:'除了',
  resource:'一种自然资源', source:'一项收入来源',
  lay:'摆好餐具', lie:'躺下',
  respond:'回应请求', response:'作为对……的回应',
  affect:'影响睡眠', effect:'生效',
  assume:'承担责任', consume:'消耗能量',
  eventually:'最终成功', possibly:'有可能发生',
  access:'接受教育的机会', assess:'评估风险',
  effective:'有效的治疗', efficient:'高效利用',
  facility:'研究设施', faculty:'教员',
  quiet:'保持安静', quite:'很不一样',
  moral:'道德义务', morale:'鼓舞士气',
  supply:'供水', suppose:'假设……',
  device:'移动设备', devise:'制订计划',
  domestic:'国内需求', dominant:'主导作用',
  expand:'扩大业务', extend:'延长截止期限',
  weather:'天气预报', whether:'是否',
  breath:'深吸一口气', breathe:'深呼吸',
  sight:'乍一看', site:'建筑工地',
  advice:'一条建议', advise:'建议某人做某事',
  internal:'内部事务', international:'国际贸易',
  ensure:'确保安全', insure:'给汽车投保',
  industrial:'工业生产', industrious:'一名勤奋的学生',
  cite:'引证证据', quote:'引用一段原文',
  beside:'在河边', besides:'除了英语之外还……',
  decline:'婉拒邀请', decrease:'成本下降',
  acquire:'获得知识', require:'需要关注',
  climate:'气候变化', climax:'达到高潮',
  desert:'荒岛', dessert:'吃甜点',
  preserve:'保留传统', reserve:'预订座位',
  formal:'正规教育', former:'以前的学生',
  intense:'巨大的压力', intensive:'强化训练',
  secure:'获得一份工作', security:'工作保障',
  historic:'有历史意义的事件', historical:'历史研究',
  award:'获奖', reward:'现金奖励',
  arise:'问题出现', arouse:'激起好奇心',
  classic:'典型例子', classical:'古典音乐',
  vacation:'暑假', vocation:'找到志向所在的职业',
  draft:'初稿', drift:'渐渐漂走',
  imply:'暗示同意', infer:'从证据推断',
  crash:'撞车事故', crush:'把冰弄碎',
  loose:'宽松的衣服', lose:'减重',
  admission:'大学录取', permission:'请求许可',
  principal:'校长', principle:'原则上',
  wander:'闲逛', wonder:'难怪',
  anticipate:'预见问题', expect:'期待答复',
  borrow:'从……借入', lend:'帮个忙',
  distinct:'两个不同的群体', distinctive:'独特的风格',
  statue:'一座铜像', status:'社会地位',
  cooperate:'与他人合作', coordinate:'协调各方努力',
  costume:'传统服饰', custom:'当地习俗',
  eligible:'符合领取补助的条件', illegible:'难以辨认的笔迹',
  conscience:'问心无愧', conscious:'有意识的决定',
  precede:'发生在会议之前', proceed:'继续推进项目',
  dairy:'乳制品', diary:'写日记',
  thorough:'彻底检查', through:'穿过',
  sensible:'明智的选择', sensitive:'对光敏感',
  complement:'完美的补充', compliment:'称赞',
  literal:'直译', literary:'一部文学作品',
  simulate:'模拟飞行', stimulate:'刺激增长',
  respectful:'恭敬的语气', respective:'他们各自的角色',
  stationary:'保持静止', stationery:'办公文具',
  continual:'频繁打断', continuous:'持续改进',
  invaluable:'极其宝贵的支持', valuable:'宝贵的经验',
  emigrate:'从……移居国外', immigrate:'移居到……',
  eminent:'杰出的科学家', imminent:'迫在眉睫的威胁',
  deduce:'根据事实推断', reduce:'减少浪费',
  farther:'走得更远', further:'进一步研究',
}
function pairRows(dictionary, blocked) {
  const rows = []
  for (const [key, cue] of Object.entries(pairCues)) {
    const alt = dictionary[key]?.pair?.[0]
    if (!alt || key >= alt || dictionary[alt]?.pair?.[0] !== key) continue
    const keys = [key,alt]
    if (keys.some(k => !Object.hasOwn(pairCues,k) || blocked(k,dictionary[k].pair.join(' ')) ||
        (dictionary[k].pair.join(' ').toLowerCase().match(/[a-z]+/g)||[]).some(token=>blocked(token)))) continue
    rows.push({keys,match:[key,alt,cue,pairCues[alt],dictionary[key].pair[1],
      ...keys.map(k=>dictionary[k].pair[2])].join('\n').toLowerCase()})
  }
  return rows
}
function pairLetters(k, other) {
  const letters = spellingDiff(k,other).map(([a,b]) =>
    a===b ? esc(a) : a ? '<mark>'+esc(a)+'</mark>' : '').join('')
  return '<span lang="en" class="pairWord">'+letters+'</span>'
}
function openPairBook() {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner=s, session=s.session, all=pairRows(dict,reviewAnswerGuard()), pageSize=6
  let rows=all, query='', offset=0, selectedPair=-1
  let queue=[], misses=[], cursor=0, answered=false, composing=false
  show('易混词对照本','<div class="pairBody"></div>', 'pairBook')
  const box=modal.querySelector('.pairBody')
  const get=q=>box.querySelector(q)
  const control=(cmd,label,cls='sub',disabled=false)=>
    '<button type="button" data-twin="'+cmd+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
  const home=()=>control('index',icon('arrow-left',16)+' 返回目录','link')
  function reason(k) {
    const other=dict[k].pair[0]
    if (k==='assume'||other==='assume') return 'assume 在这里是承担，consume 是消耗。'
    if (k==='desert'||other==='desert') return 'desert 在这里指荒无人烟的，dessert 是餐后甜点。'
    return dict[k].pair[1]
  }
  const active=()=>{
    if (!modal.open || modal.inert || failed || !box.isConnected) return false
    if (owner===s && s.session===session && sameDraftOwner()) return true
    silence()
    box.textContent='学习状态已更新，请重新打开对照本。'
    return false
  }
  const paint=(body,focus)=>{
    silence()
    composing=false
    box.innerHTML='<div class="pairScene">'+body+'</div>'
    modal.scrollTop=0
    if (focus) get(focus)?.focus({preventScroll:true})
    else focusReadingStart(get('.pairScene'))
  }
  function renderRows() {
    const end=Math.min(rows.length,offset+pageSize)
    const groupCount=Math.min(5,rows.length)
    get('.pairCount').textContent=rows.length ? (offset+1)+'–'+end+'/'+rows.length+' 组' : '没有匹配的词组'
    get('.pairIndex').innerHTML=(rows.length ?
      rows.slice(offset,end).map(({keys:[a,b]},i) =>
        control('row-'+(offset+i),pairLetters(a,b)+pairLetters(b,a)+icon('chevron-right',16),'pairRow')
      ).join('') :
      '<p class="pairEmpty">'+(all.length?'试试另一个英文单词或中文关键词。':'本组练习结束后，再回来看看。')+'</p>')+
      (rows.length>pageSize?'<div class="pairPager">'+control('prev','上一页','sub',!offset)+
      control('next','下一页','sub',end>=rows.length)+'</div>':'')+
      (rows.length?control('batch',icon('notebook-pen',17)+' 默写'+(rows.length>groupCount?'随机':'这')+' '+groupCount+' 组搭配','primary wide'):'')
  }
  function directory(restore=false) {
    paint('<label class="searchbar">'+icon('search')+
      '<input class="pairFind" type="search" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="搜英文或中文" aria-label="筛选易混词"></label>'+
      '<div class="row pairIntro"><small class="pairCount" role="status"></small><small>下划线标出拼写差异</small></div>'+
      '<div class="pairIndex"></div><small class="pairFine">练习不改变复习计划。'+
      (all.length<Object.keys(pairCues).length/2?'部分词组将在当前练习结束后显示。':'关闭后不保留本轮结果。')+'</small>')
    get('.pairFind').value=query
    renderRows()
    if (restore) {
      const row = get('[data-twin="row-'+(selectedPair>=0?selectedPair:offset)+'"]')
      row?.focus({preventScroll:true})
      row?.scrollIntoView({block:'nearest'})
    }
  }
  function contrast(i) {
    selectedPair=i
    const [a,b]=rows[i].keys
    const card=(k,other)=>'<section><div class="row">'+pairLetters(k,other)+
      control('hear-'+k,icon('volume-2',17)+'<span>听 '+esc(k)+'</span>','pairSound')+'</div>'+
      '<div lang="en">'+esc(dict[k].pair[2])+'</div><p>'+esc(pairCues[k])+'</p></section>'
    paint('<div class="row pairTop">'+home()+'<small>第 '+(i+1)+' / '+rows.length+' 组</small></div>'+
      '<div class="pairSplit">'+card(a,b)+card(b,a)+'</div>'+
      '<div class="pairInfo">'+esc(reason(a))+'</div><small class="wordStatus" role="status"></small>'+
      control('single','默写这两个搭配 '+icon('arrow-right',17),'primary wide')+
      (rows.length>1?'<div class="pairPager">'+control('before','上一组','link',i===0)+
        control('after','下一组','link',i===rows.length-1)+'</div>':''))
  }
  function beginRound(words) {
    queue=shuffle(words)
    cursor=0
    misses=[]
    promptPair()
  }
  function promptPair() {
    answered=false
    const k=queue[cursor]
    const clue=dict[k].pair[2].split(' ').map(part=>part===k?'<b aria-label="空格">_____</b>':esc(part)).join(' ')
    paint('<div class="row pairTop">'+home()+'<small>默写 · '+(cursor+1)+' / '+queue.length+'</small></div>'+
      '<progress max="'+queue.length+'" value="'+cursor+'"></progress>'+
      '<div class="pairQuestion"><h3>'+esc(pairCues[k])+'</h3><p lang="en">'+clue+'</p></div>'+
      '<form class="pairWrite"><input maxlength="32" placeholder="补全搭配，填一个词" aria-label="填入易混词" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="done">'+
      '<button class="primary" disabled>核对</button></form>'+control('skip','想不起来，看看答案','wide link')+
      '<small class="pairFine">按词库中的搭配核对，仅练习拼写。</small>', '.pairWrite input')
  }
  function checkPair(typed) {
    if (answered || !get('.pairWrite')) return
    const k=queue[cursor], [alt,,phrase]=dict[k].pair
    answered=true
    const ok=typed.toLowerCase()===k || (k==='farther' && typed.toLowerCase()==='further')
    if (!ok) misses.push(k)
    paint('<div class="row pairTop">'+home()+'<small>默写 · '+(cursor+1)+' / '+queue.length+'</small></div>'+
      '<progress max="'+queue.length+'" value="'+(cursor+1)+'"></progress>'+
      '<div class="pairFeedback" role="status"><strong>'+(ok?(k==='farther'&&typed.toLowerCase()==='further'?'也可以，原搭配用 farther':'写对了'):typed?'你写的是 '+esc(typed):'再记一次')+'</strong>'+
      '<h3 lang="en">'+esc(phrase)+'</h3>'+esc(pairCues[k])+'</div>'+
      (queue.slice(cursor+1).includes(alt) ? '<div class="pairInfo">完成这一对后，再对照两种用法。</div>' :
        '<div class="pairInfo">'+esc(reason(k))+'<p lang="en">'+esc(dict[alt].pair[2])+' · '+esc(pairCues[alt])+'</p></div>')+
      control('forward',cursor+1===queue.length?'看结果':'下一个','primary wide'))
  }
  function summary() {
    paint('<div class="pairSummary"><small>本轮默写</small><h3>写对 '+(queue.length-misses.length)+' / '+queue.length+' 个搭配</h3>'+
      (misses.length?misses.map(k=>'<div><b lang="en">'+esc(dict[k].pair[2])+'</b><span>'+esc(pairCues[k])+'</span></div>').join(''):'<p>这一轮的搭配都写对了。</p>')+'</div>'+
      (misses.length?control('retry','只重练这 '+misses.length+' 个','primary wide'):'')+
      control('again','整轮再来一次','sub wide')+control('index','返回目录','link wide'))
  }
  function onEdit(e) {
    if (!active() || composing || e.isComposing) return
    if (e.target.matches('.pairFind')) {
      query=e.target.value
      const term=query.trim().toLowerCase()
      rows=all.filter(row=>row.match.includes(term))
      offset=0
      selectedPair=-1
      renderRows()
    } else if (e.target.closest('.pairWrite')) {
      get('.pairWrite button').disabled=!e.target.value.trim()
    }
  }
  box.addEventListener('input',onEdit)
  box.addEventListener('compositionstart',()=>{composing=true})
  box.addEventListener('compositionend',e=>{composing=false;onEdit(e)})
  box.addEventListener('keydown',e=>{
    if ((e.key==='Enter'||e.key==='Escape') && (composing||e.isComposing||e.keyCode===229||e.repeat)) e.preventDefault()
  })
  box.addEventListener('submit',e=>{
    e.preventDefault()
    if (!active()||composing||e.target!==get('.pairWrite')) return
    const value=get('.pairWrite input').value.trim()
    if (value) checkPair(value)
  })
  box.addEventListener('click',e=>{
    const button=e.target.closest('[data-twin]')
    if (!button || button.disabled || !box.contains(button) || !active()) return
    const [cmd,arg]=button.dataset.twin.split('-')
    if (cmd==='index') directory(true)
    if (cmd==='row') contrast(Number(arg))
    if (cmd==='before'||cmd==='after') {
      const i=selectedPair+(cmd==='before'?-1:1)
      offset=Math.floor(i/pageSize)*pageSize
      contrast(i)
    }
    if (cmd==='next'||cmd==='prev') {
      offset+=cmd==='next'?pageSize:-pageSize
      selectedPair=-1
      renderRows()
      get('.pairRow')?.focus()
    }
    if (cmd==='hear') play(arg)
    if (cmd==='batch') beginRound(shuffle(rows).slice(0,5).flatMap(row=>row.keys))
    if (cmd==='single') beginRound(rows[selectedPair].keys)
    if (cmd==='skip') checkPair('')
    if (cmd==='forward' && answered) {
      if (++cursor===queue.length) summary()
      else promptPair()
    }
    if (cmd==='again') beginRound(queue)
    if (cmd==='retry') beginRound(misses)
  })
  directory()
}

// One local round. Only a sentence's identifier and our own teaching note
// are listed here; the sentence, translation and attribution stay in words.json.
const orderCues = {
  favorite: '形容词 favorite 放在 season 前，my 表明是谁最喜欢的。',
  simplify: 'like 后接动词的 -ing 形式，表示喜欢做某件事。',
  trace: 'without a trace 是固定搭配，表示不留痕迹。',
  encouraging: '这里的 news 不可数，用 some 表示一些。',
  revolve: '主语是单数，否定用 doesn’t，后面的 revolve 保持原形。',
  helicopter: '被动语态用 were rescued，by helicopter 表示交通方式。',
  boot: 'was wearing 表示过去某个时刻的穿着状态。',
  crucial: 'a 放在形容词 crucial 和名词 point 组成的短语前。',
  towards: '频率副词 always 放在实义动词 point 前。',
  credibility: 'will 后面用动词原形 erode，表示逐渐削弱。',
  wooden: '主语的中心词是单数 chair，所以用 costs。',
  drip: 'is dripping 表示动作正在发生，from 表示水滴的来源。',
  underestimate: '否定祈使句用 Don’t 加动词原形。',
  landscape: '表示某物对某人来说陌生，用 unfamiliar to。',
  trim: '过去时疑问句用 Did 开头，trim 保持原形。',
  broken: 'cannot be repaired 表示无法被修好。',
  deceptive: '这里 Looks 是名词，表示外表。can be 后接形容词。',
  please: 'difficult to please 表示难以取悦。',
  anonymous: 'want to 后接动词原形，remain 后接形容词。',
  gracious: 'be gracious to someone 表示对某人亲切。',
  opportunity: 'make good use of 表示充分利用，后面接机会。',
  sound: '最高级 most beautiful 前加 the，in the world 限定范围。',
  remind: 'remind 后先说提醒谁，再用 to 引出要做的事。',
  actual: 'be based on 表示以某事为依据，actual 修饰 events。',
  worried: 'that 后接担心的内容，might 表示可能发生。',
  ladder: '用 and 连接两个过去的动作 lost 和 fell。',
  finance: 'claim to be 表示自称是，in 引出专业领域。',
  detect: '一般疑问句把 Can 放在主语前，detect 保持原形。',
  historical: 'of 加名词短语，说明这座城市具有怎样的价值。',
  poet: 'where 引出修饰 village 的从句，was born 表示出生。',
  draw: 'Let’s 后接动词原形，to decide 说明抽签的目的。',
  afternoon: 'had intended to 表示过去原本的打算。',
  week: 'plan to 表示计划做某事，leave for 后接目的地。',
  earthquake: 'when 引出宾语从句，主语放在 will 前面。',
  passage: '用 There’s 引出单数事物，on the left 说明位置。',
  planning: 'have been planning 表示从过去持续至今的筹划。',
  month: 'How many times 询问次数，have 放到主语前。',
  animal: 'almost nothing 表示几乎什么都不，about 引出话题。',
  win: 'to win over yourself 作表语，说明胜利的具体内容。',
  desert: 'one third of 表示某事物的三分之一。',
}
function orderDeck(dictionary,blocked) {
  const pools=[[],[]]
  for (const [k,note] of Object.entries(orderCues)) {
    const ex=dictionary[k]?.ex
    if (!ex || !ex[1] || !ex[2] || !/^[a-z']+(?: [a-z']+){3,8}[.?!]$/i.test(ex[0])) continue
    const words=ex[0].slice(0,-1).split(' ')
    // Cover short words, contractions and every piece of text shown on reveal.
    const text=[...ex.slice(0,3),note,'ManyThings'].join(' ').normalize('NFKC').replace(/[‘’]/g,"'")
    if (blocked(k,text) || (text.toLowerCase().match(/[a-z]+(?:'[a-z]+)*/g)||[])
        .some(v=>blocked(v) || (v.includes("'") && v.split("'").some(x=>blocked(x))))) continue
    pools[Number(words.length>6)].push({k,words,mark:ex[0].slice(-1),zh:ex[1],note})
  }
  return pools
}
function orderTiles(words) {
  const tiles=shuffle(words)
  if (tiles.join(' ')===words.join(' ')) tiles.push(tiles.shift())
  return tiles
}
function openOrderRound(trigger) {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner=s, session=s.session, at=session?.index, feedback=session?.feedback
  const pools=orderDeck(dict,shelfGuard())
  let deck=[], errors=[], index=0, level=0, tiles=[], picked=[]
  show('连词成句','<div class="orderBoard"></div>','orderDialog')
  const box=modal.querySelector('.orderBoard')
  const get=q=>box.querySelector(q)
  const button=(cmd,label,cls='sub')=>'<button type="button" class="'+cls+'" data-order="'+cmd+'">'+label+'</button>'
  const meter=n=>'<div class="row orderMeter"><small>'+(level?'进阶':'基础')+' · 第 '+(index+1)+'/'+deck.length+' 句</small>'+
    '<span aria-hidden="true">'+deck.map((_,i)=>'<i class="'+(i<n?'filled':i===index?'now':'')+'"></i>').join('')+'</span></div>'
  afterDialogClose.push(()=>{ if(trigger?.isConnected&&!modal.open) trigger.focus({preventScroll:true}) })
  function active() {
    if (!modal.open || modal.inert || failed || !box.isConnected) return false
    if (owner===s && s.session===session && at===session?.index && feedback===session?.feedback && sameDraftOwner()) return true
    silence()
    box.textContent='学习状态已更新，请重新打开连词成句。'
    return false
  }
  function paint(markup) {
    silence()
    box.innerHTML='<div class="orderScene" tabindex="-1">'+markup+'</div>'
    modal.scrollTop=0
    get('.orderScene').focus({preventScroll:true})
  }
  function choose() {
    paint('<div class="orderLead"><span aria-hidden="true"><i>选词</i><i>组句</i><i>跟读</i></span>'+
      '<h3>把译文拼回英文原句</h3><p>依次点词，核对后看用法。</p></div>'+
      pools.map((pool,j)=>pool.length ? button('level-'+j,'<b>'+(j?'进阶':'基础')+'</b><span>'+(j?'7–9':'4–6')+' 词</span>'+
        '<small>练 '+Math.min(5,pool.length)+' 句</small>'+icon('arrow-right',17),'orderLevel'):'').join('')+
      '<small class="orderFine">'+(pools[0].length+pools[1].length<Object.keys(orderCues).length?'跳过待答词关联的例句。':'')+
      (pools.some(p=>p.length)?'关闭不保留结果，不影响复习计划。':'完成本组练习后再试。')+'</small>')
  }
  function startOrderSet(pool) {
    deck=shuffle(pool).slice(0,5)
    index=0
    errors=[]
    prompt()
  }
  function prompt() {
    const question=deck[index]
    tiles=orderTiles(question.words)
    picked=[]
    paint(meter(index)+'<h3 class="orderZh">'+esc(question.zh)+'</h3>'+
      '<div class="orderTray" role="group" aria-label="已选词，点词撤回"></div>'+
      '<div class="row orderTools"><small role="status"></small>'+button('undo',icon('arrow-left',16)+' 撤回','link')+button('reset','重排','link')+'</div>'+
      '<div class="orderBank" role="group" aria-label="点选英文单词">'+tiles.map((w,i)=>
        '<button type="button" data-order="add-'+i+'" lang="en"><small aria-hidden="true">'+(i+1)+'</small>'+esc(w)+'</button>').join('')+'</div>'+
      '<small class="orderKeys">数字键选词，退格键撤回</small>'+
      '<div class="orderActions">'+button('skip','看原句','link')+button('check','核对原句','primary')+'</div>')
    get('.orderTray').classList.toggle('orderLong',question.words.length>6)
    update()
  }
  function update(added=false) {
    const bank=[...box.querySelectorAll('.orderBank button')]
    bank.forEach((b,i)=>{b.disabled=picked.includes(i)})
    const tray=get('.orderTray')
    tray.innerHTML=(picked.length ? picked.map((i,pos)=>
      '<button type="button" data-order="remove-'+pos+'" lang="en" aria-label="撤回第 '+(pos+1)+' 个词 '+esc(tiles[i])+'">'+esc(tiles[i])+'</button>').join('') :
      '<span>点下方单词开始</span>')+'<b>'+esc(deck[index].mark)+'</b>'
    if (added) {
      tray.querySelector('button:last-of-type').classList.add('orderIn')
      // Reveal the added word without moving the bank under the pointer.
      tray.scrollTop=tray.scrollHeight
    }
    get('.orderTools small').textContent='已选 '+picked.length+'/'+tiles.length+' 词'
    get('[data-order=undo]').disabled=get('[data-order=reset]').disabled=!picked.length
    get('[data-order=check]').disabled=picked.length!==tiles.length
    get('[data-order=skip]').disabled=picked.length===tiles.length
  }
  function check(skipped) {
    const q=deck[index]
    const answer=picked.map(i=>tiles[i])
    const first=q.words.findIndex((w,j)=>answer[j]!==w)
    const match=!skipped && first<0
    if (!match) errors.push(q)
    const attempt=!skipped && !match ? '<p class="orderGiven">你的排列 · 第 '+(first+1)+' 词起不同<span lang="en">'+
      answer.map((w,j)=>j===first?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+q.mark+'</span></p>':''
    paint(meter(index+1)+'<h3 class="orderOutcome">'+(match?icon('check',19)+' 和原句一致':skipped?'读一读原句':'和原句顺序不同')+'</h3>'+
      attempt+exampleText(q.k,true)+'<p class="orderMeaning">'+esc(q.zh)+'</p>'+
      '<p class="orderNote">'+esc(q.note)+'</p>'+
      button('next',index+1===deck.length?'看结果':'下一句 '+icon('arrow-right',17),'primary wide'))
  }
  function finishOrderSet() {
    paint('<div class="orderLead"><small>这一轮和原句一致</small><h3>'+ (deck.length-errors.length)+' / '+deck.length+' 句</h3></div>'+
      (errors.length?'<ol class="orderMiss">'+errors.map(q=>'<li>'+esc(q.zh)+'</li>').join('')+'</ol>'+
        button('retry','只重练这 '+errors.length+' 句','primary wide'):'')+
      button('again','再来一组',(errors.length?'sub':'primary')+' wide')+button('menu','更换难度','link wide'))
  }
  box.addEventListener('click',e=>{
    if (!active()) { e.stopPropagation(); return }
    const b=e.target.closest('[data-order]')
    if (!b || b.disabled || !box.contains(b)) return
    const [cmd,arg]=b.dataset.order.split('-'), i=Number(arg)
    if (cmd==='level') { level=i; startOrderSet(pools[level]) }
    if (cmd==='menu') choose()
    if (cmd==='retry') startOrderSet(errors)
    if (cmd==='again') startOrderSet(pools[level])
    if (cmd==='next') {
      if (++index===deck.length) finishOrderSet()
      else prompt()
      return
    }
    if (!get('.orderBank')) return
    if (cmd==='skip'||cmd==='check') return check(cmd==='skip')
    if (!['add','remove','undo','reset'].includes(cmd)) return
    if (cmd==='add') picked.push(i)
    if (cmd==='remove') picked.splice(i,1)
    if (cmd==='undo') picked.pop()
    if (cmd==='reset') picked=[]
    update(cmd==='add')
    const next=get('.orderBank button:not(:disabled)')||get('[data-order=check]')
    if (!e.detail) next.focus()
    else get('.orderScene').focus({preventScroll:true})
  })
  box.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing || !get('.orderBank')) return
    const cmd=e.key==='Backspace'?'undo':/^[1-9]$/.test(e.key)?'add-'+(Number(e.key)-1):null
    if (!cmd) return
    e.preventDefault()
    if (!e.repeat) get('[data-order="'+cmd+'"]')?.click()
  })
  choose()
}

// Both accents have a bundled neural recording and an independent basic track.
const dictationKeys = [
  'against challenge government include international line national perfect point recent schedule security',
  'accept achieve adapt and be beautiful board business career community continue develop discover effort encourage '+
  'expect experience focus former happen hard have he improve increase influence knowledge late later law learned least '+
  'lie might opportunity part personal program provide quite raise record reduce respond response scene she site source '+
  'strength success support system that the through university whether with wonder',
].join(' ').split(' ')

function dictationPools(dictionary, blocked, cards, stars) {
  const pools=[[],[]], marked=new Set(stars), used=new Set()
  for (const k of dictationKeys) {
    const ex=dictionary[k]?.ex
    if (!ex || !ex[0] || !ex[1] || !ex[2] || used.has(ex[0])) continue
    const [text,zh,credit]=ex
    const count=text.split(' ').length
    if (count<4 || count>10) continue
    // Include credit lines, short words and the two halves of contractions.
    const all=[text,zh,credit,'ManyThings'].join(' ').normalize('NFKC').toLowerCase().replace(/[’‘ʼ]/g,"'")
    if (blocked(k,all) || (all.match(/[a-z]+(?:'[a-z]+)*/g)||[]).some(w=>
        blocked(w) || (w.includes("'") && w.split("'").some(t=>blocked(t))))) continue
    const priority=cards[k]?.error ? 2 : marked.has(k) ? 1 : 0
    used.add(text)
    pools[Number(count>6)].push({k,text,zh,credit,count,priority})
  }
  return pools
}

// One queue per open dialog and level. No exposure is written to the profile.
const dictationQueues=new WeakMap()
function dictationRound(pool,previous=[]) {
  if (!pool.length) return []
  let left=dictationQueues.get(pool)||[]
  const deck=[], last=new Set(previous.map(x=>x.k))
  const size=Math.min(3,pool.length)
  while (deck.length<size) {
    if (!left.length) {
      left=shuffle(pool).sort((a,b)=>b.priority-a.priority)
      dictationQueues.set(pool,left)
    }
    const fresh=x=>!deck.some(d=>d.k===x.k)
    let position=left.findIndex(x=>fresh(x)&&!last.has(x.k))
    if (position<0) position=left.findIndex(fresh)
    if (position<0) break
    deck.push(left.splice(position,1)[0])
  }
  return deck
}

function dictationTokens(text) {
  // Keep internal apostrophes, digits and non-English additions.
  return text.normalize('NFKC').replace(/[‘’ʼ]/g,"'").trim().split(/[\s.,!?;:，。！？、…“”"()]+/u)
    .map(t=>t.replace(/^'+|'+$/g,'')).filter(Boolean)
}
function dictationCheck(typed,text) {
  const want=dictationTokens(text)
  const got=dictationTokens(typed.slice(0,240))
  // Accept UK/US spelling pairs that sound the same.
  const equivalent=new Map([['metres','meters'],['programme','program'],['realise','realize'],
    ['civilised','civilized']])
  const key=token=>equivalent.get(token.toLowerCase())||token.toLowerCase()
  const a=want.map(key), b=got.map(key)
  // Minimum word edits including adjacent transpositions. Prefer more exact
  // matches when tied so a single omission doesn't shift the entire answer.
  const rows=[]
  for (let i=0;i<=a.length;i++) {
    const row=rows[i]=[]
    for (let j=0;j<=b.length;j++) {
      if (!i&&!j) { row[j]={cost:0,hits:0}; continue }
      function option(kind,di,dj) {
        const prev=rows[i-di][j-dj]
        const cost=prev.cost+Number(kind!=='same'), hits=prev.hits+Number(kind==='same')
        const best=row[j]
        if (!best || cost<best.cost || (cost===best.cost && hits>best.hits))
          row[j]={cost,hits,kind,di,dj}
      }
      if (i&&j&&a[i-1]===b[j-1]) option('same',1,1)
      if (i>1 && j>1 && a[i-2]===b[j-1] && a[i-1]===b[j-2]) option('swap',2,2)
      if (i&&j) option('replace',1,1)
      if (i) option('missing',1,0)
      if (j) option('extra',0,1)
    }
  }
  let i=a.length,j=b.length
  const mistakes=rows[i][j].cost, edits=[]
  while (i||j) {
    const {kind,di,dj}=rows[i][j]
    edits.push({kind,want:want.slice(i-di,i).join(' '),got:got.slice(j-dj,j).join(' ')})
    i-=di
    j-=dj
  }
  return {ok:mistakes===0&&a.length>0,mistakes,edits:edits.reverse()}
}


// Positions belong to the expected sentence. Never carry typed words into the drill.
function dictationGaps(edits) {
  const words=[], mask=new Set(), extras=[]
  for (const {kind,want} of edits) {
    if (kind==='extra') { extras.push(words.length); continue }
    for (const word of want.split(' ')) {
      if (kind!=='same') mask.add(words.length)
      words.push(word)
    }
  }
  // With no expected word to hide, listen again at the nearest boundary.
  for (const pos of extras)
    if (!mask.has(pos-1) && words.length) mask.add(Math.min(pos,words.length-1))
  if (mask.size===words.length) return [] // No context left. Use whole-sentence retry.
  const gaps=[]
  for (let i=0;i<words.length;) {
    if (!mask.has(i)) { i++; continue }
    const start=i
    while (mask.has(i)) i++
    gaps.push({start,size:i-start,want:words.slice(start,i).join(' ')})
  }
  return gaps
}

// Short, ungraded rounds. No drafts or audio preferences enter the profile.
function openDictation(trigger) {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner=s, session=s.session, at=session?.index, feedback=session?.feedback
  const pools=dictationPools(dict,shelfGuard(),s.cards,s.stars)
  const levels=['基础','进阶'], rates=[1,.75,1.25]
  let deck=[], previous=[], missed=[], index, level, retrying, first
  let drills=[], drillIndex=0, scores=[], lastGapScore=null
  let accent=s.accent, speed=0, phase, composing=false, stop, gapTimer=null, token=0, recent
  show('听写整句','<div class="dictBoard"></div>','dictationDialog')
  const board=modal.querySelector('.dictBoard')
  const get=q=>board.querySelector(q)
  const control=id=>get('[data-dict="'+id+'"]')
  const button=(id,label,cls='sub',attrs='')=>
    '<button type="button" data-dict="'+id+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
  const wave='<span class="dictWave" aria-hidden="true">'+
    [13,20,35,24,11,18,28,47,38,20,15,24,38,21,12,22,36,43,30,12,18,33,26,17,11,19,27,15,9]
      .map((h,i)=>'<i style="--h:'+h+'px;--offset:-'+i%9*87+'ms"></i>').join('')+'</span>'
  let cancelPreparation
  const events=new AbortController()
  const {signal}=events
  function active() {
    if (signal.aborted || !modal.open || modal.inert || !board.isConnected) return false
    if (!failed && s===owner && sameDraftOwner() && s.session===session &&
        session?.index===at && session?.feedback===feedback) return true
    dispose()
    board.textContent='学习状态已更新，请重新打开听写整句。'
    return false
  }
  function dispose() {
    halt()
    cancelPreparation?.()
    observer.disconnect()
    events.abort()
  }
  const observer=new MutationObserver(()=>{
    if (!board.isConnected || !modal.open || modal.inert) dispose()
  })
  observer.observe(modal,{attributes:true,attributeFilter:['open','inert'],childList:true})
  afterDialogClose.push(()=>{ if(trigger?.isConnected&&!modal.open) trigger.focus({preventScroll:true}) })
  window.addEventListener('blur',()=>halt(true),{signal})
  window.addEventListener('pagehide',()=>halt(true),{signal})
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) halt(true) },{signal})
  function halt(reset=false) {
    token++
    const cancel=stop, waiting=gapTimer!==null
    stop=null
    if (waiting) clearTimeout(gapTimer)
    gapTimer=null
    cancel?.()
    if (reset && (cancel || waiting) && get('.dictPlayer')) updatePlayer('idle')
  }
  const seriesHint='连听三遍，原速、慢速、原速，每遍之间留时间跟读'
  const passRate=pass=>pass===2 ? .75 : 1
  const speedHint=()=> '单听语速 '+rates[speed]+'×，切换为 '+rates[(speed+1)%rates.length]+'× 单听'
  let resumePass=0, paintedWave, paintedPercent
  function updatePlayer(state,pass=0,actual) {
    const status={idle:'听原句',loading:'加载中',playing:'播放中',buffering:'声音准备中',interrupted:'重听一句',gap:'轮到你读',ended:'再听一遍',error:'重试播放',gesture:'点一下继续'}
    const busy=['loading','playing','buffering','gap'].includes(state)
    const b=control('play'), series=control('series')
    // A failed pass can resume from its beginning. The main button and
    // Shift+Enter default to single play. The blocked Play button instead
    // resumes its own pass on user activation. No timer can retry it.
    resumePass=(state==='error'||state==='interrupted'||state==='gesture')?pass:0
    if (resumePass) status.interrupted='单听一句'
    if (resumePass) status.error='单听一句'
    if (resumePass && state==='gesture') status.gesture='续听第 '+pass+' 遍'
    b.dataset.audio=state
    b.setAttribute('aria-label',busy?'停止播放':status[state])
    const glyph=get('.dictPlayIcon')
    if (busy!==!!glyph.querySelector('i')) glyph.innerHTML=busy?'<i></i>':icon('play',19)
    const running=!!pass && busy
    const rate=actual??(pass?passRate(pass):rates[speed])
    series.dataset.pass=running?String(pass):''
    series.dataset.rate=running && state!=='gap'?rate+'×':''
    series.textContent=running?'停止 '+pass+'/3':resumePass?'续听 '+pass+'/3':'连听三遍'
    const seriesLabel=running?'停止连听，第 '+pass+' 遍'+(state==='gap'?'已播完':'，'+rate+'×'):
      resumePass?'从第 '+pass+' 遍重新播放，'+passRate(pass)+'×，接着听完本组':seriesHint
    series.setAttribute('aria-label',seriesLabel)
    series.setAttribute('aria-pressed',String(running))
    if (pass) {
      status.playing=(rate===1?'原速':rate<1?'慢速':'加速')+' '+rate+'×'
      status.ended='已听三遍'
    }
    get('.dictStatus').textContent=status[state]
    const note=get('.dictError')
    note.textContent=state==='gesture'?
      (resumePass?'点一下继续第 '+pass+' 遍 · '+passRate(pass)+'×':'请轻点播放按钮继续听'+accents[accent]+'音。'):state==='interrupted'?
      (resumePass?'第 '+pass+' 遍中断，点「续听」重听本遍。':'播放中断，点「重听一句」再试。'):resumePass?'第 '+pass+' 遍播放失败，点「续听」重试 '+passRate(pass)+'×。':
      state==='error'?'未能播放，请重试或检查离线包。':''
    if (state!=='gap') get('.dictCount').textContent=''
    if (state==='buffering') return
    if (state!=='playing') progress(state==='ended'?1:0)
    else if (rate!==(pass?passRate(pass):rates[speed])) {
      if (!pass && rate===1) {
        speed=0
        const single=control('speed')
        single.textContent='1×'
        single.setAttribute('aria-label',speedHint())
      }
      note.textContent='当前浏览器不支持所选语速，已用'+(rate===1?'原速':rate+'×')+'播放。'
    }
  }
  function progress(fraction) {
    if (!Number.isFinite(fraction)) return
    const wave=get('.dictWave')
    if (!wave) return
    const percent=Math.round(Math.max(0,Math.min(1,fraction))*100)
    // One position can arrive through timeupdate and a frame callback.
    if (wave===paintedWave && percent===paintedPercent) return
    paintedWave=wave
    paintedPercent=percent
    wave.style.setProperty('--played',percent+'%')
  }
  // Each pass and each silence owns a different ticket. Even a late end or
  // progress event from the same sentence cannot advance the next pass.
  function listen(pass=0, sequence=pass?{}:null) {
    halt()
    if (document.hidden || !active()) return
    const ticket=token
    const q=(phase==='gaps'||phase==='gapReview')?drills[drillIndex].q:deck[index]
    const rate=pass ? passRate(pass) : rates[speed]
    const live=()=>ticket===token && !document.hidden && active()
    let preparedOtherAccent=false
    updatePlayer('loading',pass)
    const cancel=playDictation(q.k,accent,rate,(state,actual)=>{
      if (!live()) return
      // Once the last recording starts, make the other accent available
      // before the next tap. WebKit can lose the gesture during a cold fetch.
      if (state==='playing' && !preparedOtherAccent && (!pass || pass===3)) {
        preparedOtherAccent=true
        cancelPreparation?.()
        cancelPreparation=prepareDictation(q.k,accent==='us'?'gb':'us')
      }
      if (state==='playing' || state==='buffering') return updatePlayer(state,pass,actual)
      stop=null
      token++
      if (state==='ended' && (pass===1 || pass===2)) {
        updatePlayer('gap',pass)
        betweenPasses(token,pass,q.count>6?5:3,sequence)
      } else updatePlayer(state,pass)
    },fraction=>{ if (live()) progress(fraction) },sequence)
    // Invalid clips can report an error before returning a cancel function.
    if (ticket===token) stop=cancel
  }
  function betweenPasses(ticket,pass,seconds,sequence) {
    const until=performance.now()+seconds*1000
    function tick() {
      if (ticket!==token || document.hidden || !active()) return
      const left=until-performance.now()
      if (left<=0) return listen(pass+1,sequence)
      get('.dictCount').textContent=Math.ceil(left/1000)+' 秒'
      progress(left/(seconds*1000))
      gapTimer=setTimeout(tick,left%1000||1000)
    }
    tick()
  }
  // Only move the controls between adjacent scenes. No player or typed text
  // is cached outside the open question. halt invalidates callbacks first.
  const playerSlot='<span data-player-slot></span>'
  function paint(next,markup,focus) {
    halt()
    if (next!=='review' && next!=='gapReview') {
      cancelPreparation?.()
      cancelPreparation=undefined
    }
    composing=false
    const controls=markup.includes(playerSlot)?get('.dictPlayer'):null
    phase=next
    board.innerHTML='<div class="dictScene" tabindex="-1">'+markup+'</div>'
    if (controls) {
      get('[data-player-slot]').replaceWith(controls)
      if (control('play').dataset.audio!=='idle') updatePlayer('idle')
    }
    modal.scrollTop=0
    // A new question starts on Play. An explicit retry goes straight to
    // the empty editor in this gesture, so typing needs no second tap.
    if (focus==='rewrite') {
      const editor=next==='gaps'?fields()[0]:get('textarea')
      editor.focus()
      return
    }
    const target=control(focus)||get('.dictScene')
    target.focus({preventScroll:true})
  }
  function choose() {
    paint('choose','<div class="dictIntro listenIntro">'+
      '<div class="listenEmblem" aria-hidden="true">'+wave+'<b>'+icon('volume-2',24)+'</b>'+wave+'</div>'+
      '<h3>先听，再写</h3><p>单听一句，或连听三遍，留出时间跟读。</p>'+
      '<svg class="listenLake" viewBox="0 0 360 46" aria-hidden="true" focusable="false">'+
        '<path fill="currentColor" opacity=".12" d="M0 31Q21 19 36 22T70 23Q102 14 155 32M221 31Q249 27 275 16T311 16Q328 12 360 4V33H0Z"/>'+
        '<g fill="none" stroke="currentColor" stroke-linecap="round" opacity=".52">'+
          '<path d="M4 31H125m7 0h18m61 0h82m6 0h56M41 37h44m8 0h12m146 4h26m-20-5h43"/>'+
          '<path d="M99 11q5-2 8 2q2-5 7-6m-22 8 4 1 3-3M265 6l2 2 4-2"/></g>'+
        '<g class="listenBoat"><path d="M157 21l21-18 12 18z" fill="var(--sail)"/>'+
          '<path d="M178 3l-2 18h14z" fill="var(--fold)"/>'+
          '<path fill="var(--sail)" d="M150 18l28 5 28-5-12 12h-32z"/>'+
          '<path fill="var(--fold)" d="M150 18l28 5 16 7h-32z"/>'+
          '<path fill="none" stroke="currentColor" stroke-linecap="round" opacity=".75" d="M148 33h37m5 0h12m-39 5h37m-23 4h9"/></g>'+
      '</svg>'+
      '</div>'+
      pools.map((pool,i)=>pool.length ? button('level'+i,
        '<i class="listenBars" aria-hidden="true"><i></i><i></i><i></i></i><b>'+levels[i]+'</b><span>'+
        (i?'7–10':'4–6')+' 词</span><small>练 '+Math.min(3,pool.length)+' 句</small>'+
        icon('arrow-right',16),'dictLevel'):'').join('')+
      '<small class="dictFine">'+(pools.some(p=>p.length)?
        '优先练错词和收藏词，避开待答词。听写不计入每日进度，关闭后清空。':'目前没有合适的例句，完成待答练习后再试。')+'</small>')
  }
  function beginRound(retry=false) {
    firstMarks.clear()
    deck=retry?missed:dictationRound(pools[level],previous)
    if (!deck.length) return choose()
    if (!retry) previous=deck
    retrying=retry
    index=0
    missed=[]
    drills=[]
    scores=[]
    lastGapScore=null
    prompt()
  }
  function meter() {
    return '<div class="row dictMeter"><small>'+(retrying?'错句重练':levels[level])+' · 第 '+(index+1)+' / '+deck.length+
      ' 句</small><span aria-hidden="true">'+deck.map((q,i)=>'<i class="'+(i===index?'current':i<index?
        missed.includes(q)?'miss':'hit':'')+'"></i>').join('')+'</span></div>'
  }
  function player() {
    if (['listen','review','gaps','gapReview'].includes(phase) && get('.dictPlayer'))
      return playerSlot
    return '<div class="dictPlayer">'+
      button('play','<span class="dictPlayIcon">'+icon('play',19)+'</span>'+wave+
        '<span class="dictReadout"><span class="dictStatus" role="status">听原句</span>'+
        '<span class="dictCount" aria-hidden="true"></span></span>','dictAudio','data-audio="idle"')+
      '<div class="row dictTuning">'+
      '<div role="group" aria-label="选择口音">'+['us','gb'].map(a=>button(a,accents[a]+'音','dictAccent',
        'aria-pressed="'+(a===accent)+'"')).join('')+'</div>'+
      button('speed',rates[speed]+'×','dictSpeed','aria-label="'+speedHint()+'"')+
      button('series','连听三遍','dictSeries','aria-pressed="false" aria-label="'+seriesHint+'"')+
      '</div><small class="dictError" role="alert"></small></div>'
  }
  function prompt(rewrite=false) {
    if (!rewrite) first=true
    paint('listen',meter()+player()+
      '<textarea dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" '+
        'enterkeyhint="done" rows="3" maxlength="240" placeholder="写下你听到的英文…" aria-label="写下听到的英文" aria-describedby="dictHelp"></textarea>'+
      '<small id="dictHelp">不计大小写和常见标点，保留词内撇号。</small>'+
      '<div class="dictActions">'+button('skip','看原句','link')+button('check','核对原句','primary','disabled')+'</div>'+
      '<small class="dictKeys">输入框中按回车核对，Shift + 回车重播</small>',rewrite?'rewrite':'play')
    if (!document.hidden) cancelPreparation=prepareDictation(deck[index].k,accent)
  }
  function describe(edit) {
    if (edit.kind==='missing') return '漏写了 '+edit.want
    if (edit.kind==='extra') return '多写了 '+edit.got
    if (edit.kind==='swap') return '顺序应为 '+edit.want
    return edit.got+' 应为 '+edit.want
  }
  function original(q,english=esc(q.text)) {
    const via=q.credit.includes('Attribution:')?' · ManyThings':''
    const conversion=q.credit.includes('tatoeba.org')?' · 简体转换':''
    return '<div class="dictText"><p lang="en">'+english+'</p><p>'+esc(q.zh)+'</p>'+
      '<details><summary>例句署名</summary>'+esc(q.credit)+via+conversion+'</details></div>'
  }
  // Only retain the edit type and its position. Never retain a learner's draft.
  const firstMarks = new Map()
  function rememberEdits(q,edits) {
    const kinds=new Set(), at=[]
    for (const e of edits||[]) {
      if (e.kind!=='same') kinds.add(e.kind)
      if (e.kind!=='extra') for (const word of e.want.split(' ')) at.push(e.kind)
    }
    firstMarks.set(q,{kinds:[...kinds],at})
  }
  function reviewLine(q) {
    const {kinds,at}=firstMarks.get(q)
    const types={missing:'漏词',extra:'多词',swap:'词序',replace:'用词'}
    const label=kinds.length?kinds.map(k=>types[k]).join(' · '):'看过答案'
    const sentence=q.text.split(' ').map((word,i)=>at[i] && at[i]!=='same'?
      '<mark>'+esc(word)+'</mark>':esc(word)).join(' ')
    const extra=kinds.includes('extra')?'<small>首答中多写了词，按原句再读一次。</small>':''
    return '<li><details class="listenSlip"><summary><span class="slipHead">'+
      '<span>第 '+(deck.indexOf(q)+1)+' 句</span><b>'+label+'</b></span>'+
      '<span class="slipClue">'+esc(q.zh)+'</span>'+icon('chevron-down',17)+'</summary>'+
      '<div class="slipLine"><p lang="en">'+sentence+'</p>'+extra+'</div></details></li>'
  }
  function reveal(skipped) {
    const typed=get('textarea').value.trim().slice(0,240)
    const q=deck[index]
    if (!skipped && !typed) return
    const result=skipped?null:dictationCheck(typed,q.text)
    const pass=!!result?.ok
    let drill
    if (first && !pass) {
      missed.push(q)
      rememberEdits(q,result?.edits)
      const gaps=result?dictationGaps(result.edits):[]
      if (gaps.length) {
        drill={q,gaps,extra:result.edits.some(e=>e.kind==='extra')}
        drills.push(drill)
      }
    }
    first=false

    const differences=result?.edits.filter(edit=>edit.kind!=='same')||[]
    const firstDiff=differences[0]
    const explanation=differences.length>1?
      '<details class="dictCorrections"><summary>'+esc(describe(firstDiff))+' · 共 '+result.mistakes+' 处</summary>'+
      '<ol>'+differences.map(edit=>'<li>'+esc(describe(edit))+'</li>').join('')+'</ol></details>':
      firstDiff?'<p class="dictExplain">'+esc(describe(firstDiff))+'</p>':''
    const attempt=firstDiff?'<div class="dictTyped"><small>你的听写</small><span lang="en">'+
      result.edits.map(edit=>edit.kind==='same'?esc(edit.got):
        '<mark>'+esc(edit.got || '___')+'</mark>').join(' ')+'</span></div>':''
    const headline=pass?'和原句一致':skipped?'一起读原句':'对照原句再听一遍'
    paint('review',meter()+player()+
      '<h3 class="dictOutcome" role="status">'+(pass?icon('check',18):'')+headline+'</h3>'+attempt+
      original(q)+explanation+
      (drill?'<small class="dictGapNote">本组结束后，可以单练这 '+drill.gaps.length+' 个空。</small>':'')+
      '<div class="dictActions">'+(pass?'':button('retry','再写一次','link'))+
      button('next',index+1===deck.length?'看结果':'下一句 '+icon('arrow-right',16),'primary')+'</div>')
  }
  function gapLaunch() {
    if (!drills.length) return ''
    const total=drills.reduce((sum,d)=>sum+d.gaps.length,0)
    if (lastGapScore!==null) {
      const ratio=lastGapScore+' / '+total+' 空'
      return button('gaps','<small>上轮首次补对 </small><strong>'+ratio+'</strong>'+
        '<b>再练错处'+icon('arrow-right',15)+'</b>','dictGapLaunch gapReceipt',
        'aria-label="再练错处，上轮填空首次补对 '+ratio+'"')
    }
    return button('gaps','<b>只练错处</b><small>'+drills.length+' 句 · '+total+' 空</small>'+
      icon('arrow-right',16),'dictGapLaunch sub wide')
  }
  const fields=()=>Array.from(board.querySelectorAll('.dictGapField'))
  function gapLine({q,gaps},checked) {
    // The listening deck uses one token per space. Keep commas and sentence endings.
    const words=q.text.split(' ').map(esc)
    for (let i=gaps.length-1;i>=0;i--) {
      const {start,size}=gaps[i]
      const end=words[start+size-1].match(/[,.?!]+$/)?.[0]||''
      const label='第 '+(i+1)+' 空，共 '+gaps.length+' 空，填 '+size+' 个词'
      const slot=checked?
        '<strong class="dictGapFix '+(checked[i]?'hit':'miss')+'">'+(checked[i]?'✓ ':'× ')+
          words.slice(start,start+size).join(' ')+'</strong>':
        '<input class="dictGapField" type="text" dir="ltr" lang="en" spellcheck="false" autocapitalize="off" '+
          'autocomplete="off" autocorrect="off" maxlength="240" aria-label="'+label+'" aria-describedby="dictGapHelp" '+
          'placeholder="'+size+' 词" enterkeyhint="'+(i+1===gaps.length?'done':'next')+'" data-long="'+(size>1)+'">'
      words.splice(start,size,slot+(checked?'':end))
    }
    return words.join(' ')
  }
  function gapMeter() {
    return '<div class="row dictGapMeter"><small>错处填空 · 第 '+(drillIndex+1)+' / '+drills.length+
      ' 句</small>'+button('results','返回结果','link')+'</div>'
  }
  function gapPrompt(rewrite=false) {
    const drill=drills[drillIndex]
    paint('gaps',gapMeter()+player()+
      '<small id="dictGapHelp">'+(drill.extra?'多写处会遮住相邻的词。':'')+'听原句，按提示词数填空。</small>'+
      '<p class="dictGapLine" lang="en">'+gapLine(drill)+'</p>'+
      '<div class="dictActions">'+button('gapSkip','看原句','link')+button('gapCheck','核对填空','primary','disabled')+'</div>'+
      '<small class="dictKeys">回车跳到下一空或核对，Shift + 回车重播</small>',rewrite?'rewrite':'play')
    if (!document.hidden) cancelPreparation=prepareDictation(drill.q.k,accent)
  }
  function gapReview(skipped) {
    const drill=drills[drillIndex], inputs=fields()
    if (!skipped && inputs.some(input=>!input.value.trim())) return
    const checked=drill.gaps.map(({want},i)=>!skipped && dictationCheck(inputs[i].value,want).ok)
    const hits=checked.filter(Boolean).length
    // Count the first try (including a reveal) once. A retry teaches the
    // correct answer without silently turning the first score into a hit.
    if (scores.length===drillIndex) scores.push(hits)
    // Commit first attempts only after the last sentence. An abandoned replay
    // must leave the previous complete score visible, including zero.
    if (scores.length===drills.length) lastGapScore=scores.reduce((a,b)=>a+b,0)
    const message=skipped?'对照原句':hits===checked.length?'全部补对了':'补对 '+hits+' / '+checked.length+' 空'
    paint('gapReview',gapMeter()+player()+
      '<h3 class="dictOutcome" role="status">'+message+'</h3>'+original(drill.q,skipped?undefined:gapLine(drill,checked))+
      '<div class="dictActions">'+(hits===checked.length?'':button('gapRetry','再补一次','link'))+
      button('gapNext',drillIndex+1===drills.length?'看结果':'下一句 '+icon('arrow-right',16),'primary')+'</div>')
  }
  function finishRound() {
    const score=deck.length-missed.length
    const leaves=deck.map((q,i)=>{
      const hit=!missed.includes(q)
      return '<i style="--order:'+i+'" class="'+(hit?'hit':'miss')+'" aria-label="第 '+(i+1)+' 句'+
        (hit?'答对':'待订正')+'" role="img">'+(hit?icon('check',16):String(i+1))+'</i>'
    }).join('')
    const paired=lastGapScore!==null
    const branch='<div class="listenBranch">'+leaves+'</div>'
    paint('summary','<div class="dictIntro listenHarvest'+(paired?' paired':'')+'"><div><small>整句首答正确</small><h3>'+
      score+' / '+deck.length+' 句</h3>'+(paired?branch:'')+'</div>'+(paired?gapLaunch():branch)+'</div>'+
      (missed.length?'<small class="slipPrompt">展开错句，回看原文</small><ol class="dictMiss">'+missed.map(reviewLine).join('')+'</ol>'+
      (paired?'':gapLaunch())+button('missed','只重练这 '+missed.length+' 句','primary wide'):'')+
      button('again','再来一组',(missed.length?'sub':'primary')+' wide')+
      '<div class="dictActions">'+button('menu','更换难度','link')+button('done','结束听写','link')+'</div>',paired?'gaps':undefined)
  }
  // Prevent the mouse focus change only. Cancelling pointerdown can also
  // suppress WebKit's touch click, the only activation path for these buttons.
  board.addEventListener('mousedown',e=>{
    const field=document.activeElement
    if (field && e.target.closest('[data-dict="series"],[data-dict="play"],.dictAccent') && board.contains(field) &&
        field.matches('textarea,.dictGapField')) e.preventDefault()
  },{signal})
  // A shorter question can put the backdrop under the old Next button.
  // Measure at contact so holding the second tap doesn't dismiss the dialog.
  let contact
  modal.addEventListener('pointerdown',e=>{contact=e.isPrimary===false?null:e},{signal,capture:true})
  modal.addEventListener('pointercancel',()=>{contact=null},{signal})
  function repeatedTap(e) {
    if (!e.detail || !recent || recent.phase===phase) return false
    const start=contact && contact.timeStamp>=recent.time ? contact : e
    return start.timeStamp-recent.time<(e.detail>1?500:260) &&
      Math.hypot(start.clientX-recent.x,start.clientY-recent.y)<22
  }
  modal.addEventListener('click',e=>{
    if (e.target===modal && repeatedTap(e)) {
      e.preventDefault()
      e.stopPropagation()
    }
    contact=null
  },{signal})
  board.addEventListener('click',e=>{
    const b=e.target.closest('[data-dict]')
    if (!b || b.disabled || !board.contains(b) || !active()) return
    const id=b.dataset.dict
    // Check buttons only become enabled after editing the new answer.
    // Keep guarding the other actions that can appear under a second tap.
    if (id!=='check' && id!=='gapCheck' && repeatedTap(e)) {
      e.preventDefault()
      return
    }
    recent=e.detail?{phase,time:e.timeStamp,x:e.clientX,y:e.clientY}:null
    if (id==='level0'||id==='level1') {
      level=Number(id.slice(-1))
      return beginRound()
    }
    if (id==='done') return tide.closeDialog(modal)
    if (id==='menu') {
      deck=[]; missed=[]; drills=[]; scores=[]; lastGapScore=null
      return choose()
    }
    if (id==='missed'||id==='again') return beginRound(id==='missed')
    if (id==='next') return ++index===deck.length ? finishRound() : prompt()
    if (id==='retry') return prompt(true)
    if (id==='gaps') {
      drillIndex=0
      scores=[]
      return gapPrompt()
    }
    if (id==='results') return finishRound()
    if (id==='gapRetry') return gapPrompt(true)
    if (id==='gapNext') return ++drillIndex===drills.length ? finishRound() : gapPrompt()
    if (id==='gapSkip'||id==='gapCheck') {
      if (!composing) gapReview(id==='gapSkip')
      return
    }
    if (id==='skip'||id==='check') {
      if (!composing) reveal(id==='skip')
      return
    }
    if (id==='series') return b.getAttribute('aria-pressed')==='true'?halt(true):listen(resumePass||1)
    if (id==='play') {
      if (b.dataset.audio==='gesture') return listen(resumePass)
      if (['playing','loading','buffering','gap'].includes(b.dataset.audio)) return halt(true)
      listen()
      if (!e.detail && phase==='listen') get('textarea').focus()
      if (!e.detail && phase==='gaps') {
        const inputs=fields()
        const target=inputs.find(el=>!el.value.trim())||inputs[0]
        target.focus()
      }
    } else if (id==='us'||id==='gb') {
      accent=id
      for (const a of ['us','gb']) control(a).setAttribute('aria-pressed',String(a===accent))
      listen()
    } else if (id==='speed') {
      speed=(speed+1)%rates.length
      b.textContent=rates[speed]+'×'
      b.setAttribute('aria-label',speedHint())
      if (control('play').dataset.audio==='loading' && control('series').getAttribute('aria-pressed')!=='true' &&
          stop?.setRate?.(rates[speed])) return
      listen()
    }
  },{signal})
  board.addEventListener('input',e=>{
    if (e.target.matches('textarea') && active()) control('check').disabled=!e.target.value.trim()
    if (e.target.matches('.dictGapField') && active())
      control('gapCheck').disabled=fields().some(el=>!el.value.trim())
  },{signal})
  board.addEventListener('compositionstart',()=>{composing=true},{signal})
  board.addEventListener('compositionend',()=>{composing=false},{signal})
  board.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    if (composing || e.isComposing || e.keyCode===229) {
      if (e.key==='Escape') e.preventDefault()
      return
    }
    if (e.key!=='Enter') return
    if (e.repeat) return e.preventDefault()
    if (e.target.matches('.dictGapField') && active()) {
      e.preventDefault()
      if (e.shiftKey) return listen()
      const inputs=fields(), next=inputs[inputs.indexOf(e.target)+1]||inputs.find(el=>!el.value.trim())
      if (next) next.focus()
      else gapReview(false)
      return
    }
    if (!e.target.matches('textarea') || !active()) return
    e.preventDefault()
    if (e.shiftKey) listen()
    else if (!control('check').disabled) reveal(false)
  },{signal})
  choose()
}


function contextDeck(state, dictionary, blocked, now) {
  // Skip the approaching recall window too. This practice never writes a
  // drill timestamp, changes a draft, or credits a scheduled answer.
  const reserved = new Set(), lines = new Set(), learned = []
  let expires = Infinity
  const norm = t => t.normalize('NFKC').toLowerCase().replace(/[‘’ʼ]/g,"'").replace(/[\u200b-\u200d\ufeff]/g,'')
  function cover(k) {
    const row = dictionary[k]
    if (row?.ex?.[0]) lines.add(norm(row.ex[0]))
    for (const f of answerForms(k,row?.ex?.[3] || k)) reserved.add(norm(f))
    for (const field of (row?.forms || '').toLowerCase().split('/'))
      if (/^[03dipsrt]:[a-z]+$/.test(field)) reserved.add(field.slice(2))
  }
  for (const item of state.session?.items || []) {
    cover(item.k)
    for (const key of item.choices || []) cover(key)
  }
  for (const [key,c] of Object.entries(state.cards)) {
    if (c.skipped) continue
    if (!(c.due > now + 1800000)) cover(key)
    else {
      expires = Math.min(expires, c.due - 1800000)
      learned.push(key)
    }
  }
  function pick(keys) {
    const deck = [], shown = new Set()
    for (const k of shuffle(keys)) {
      const entry = dictionary[k], ex = entry?.ex
      if (!ex?.[0] || !ex[1] || !ex[2] || lines.has(norm(ex[0]))) continue
      const [text,zh,credit] = ex, target = ex[3] || k
      if (!/^[a-z]{3,22}$/i.test(target) || text.length > 125 || zh.length > 66) continue
      const gloss = (entry.zh || '').split('\n').map(line=>line.replace(/^[^一-鿿]+/,'').trim())
        .find(line=>line && !/[a-z]/i.test(norm(line)))?.slice(0,32)
      if (!gloss || /[a-z]/.test(norm(zh))) continue
      const all = norm([text,zh,credit,'ManyThings',gloss].join(' '))
      const words = new Set([k,norm(target),...(all.match(/[a-z]+(?:['-][a-z]+)*/g) || [])])
      for (const w of words) if (/['-]/.test(w)) for (const part of w.split(/['-]/)) words.add(part)
      if (blocked(k,all) || [...words].some(w=>reserved.has(w) || blocked(w))) continue
      const family = new Set(answerForms(k,target).map(norm))
      if ([...family].some(f=>shown.has(f) || reserved.has(f) || blocked(f))) continue
      const gap = foldPuzzle(text,target,k)
      if (!gap?.playable) continue
      const cue = norm(gap.before+' '+gap.after)
      if ([...family].some(f=>f && cue.includes(f))) continue
      deck.push({k,zh,gloss,gap})
      for (const w of words) shown.add(w)
      for (const f of family) reserved.add(f)
      lines.add(norm(text))
      if (deck.length === 3) break
    }
    return deck
  }
  let deck = pick(learned)
  const demo = !deck.length
  if (demo) deck = pick(dictationKeys.filter(k=>!Object.hasOwn(state.cards,k)))
  return {deck,demo,expires}
}

function contextGrade(question, input, hint, skip) {
  const typed = input.normalize('NFKC').trim().toLowerCase()
  if (!skip && !typed) return ''
  return skip ? 'shown' : typed !== question.gap.original.toLowerCase() ? 'miss' : hint ? 'help' : 'solo'
}

function openContextRecall(trigger) {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  const owner = s, session = s.session, at = session?.index, feedback = session?.feedback
  const batch = contextDeck(s,dict,shelfGuard(),Date.now())
  let deck = batch.deck, pos = 0, hints = 0, retry = [], first = null, results = [], composing = false
  show('语境拾词','<div class="contextBoard"></div>','contextDialog')
  const root = modal.querySelector('.contextBoard')
  const find = q=>root.querySelector(q)
  afterDialogClose.push(()=>{ if(trigger?.isConnected && !modal.open) trigger.focus({preventScroll:true}) })
  function active() {
    if (!root.isConnected || !modal.open || modal.inert || failed) return false
    if (owner===s && sameDraftOwner() && session===s.session && at===session?.index &&
        feedback===session?.feedback && Date.now()<batch.expires) return true
    silence()
    root.textContent = '复习状态已变化，重新打开即可换一组。'
    return false
  }
  const btnStep = (step,label,cls='sub')=>`<button type="button" class="${cls}" data-context="${step}">${label}</button>`
  let contact, recent, focusSelector
  function focusControl(selector) {
    focusSelector=selector
    const node=find(selector)
    if (!node) return
    node.focus({preventScroll:true})
    const row=node.closest?.('.ctxEntry,.ctxContinue') || node
    row.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  function paint(html, focus) {
    silence()
    composing = false
    root.innerHTML = `<div class="ctxScene">${html}</div>`
    modal.scrollTop = 0
    focusControl(focus)
  }
  let redo=false
  function meter() {
    const steps=deck.map((_,i)=>'<i class="'+(results[i]||(i===pos?'active':''))+'"></i>').join('')
    return `<div class="ctxMeter"><b>${redo?'遮住再拼':first?'重练':batch.demo?'入门示例':'已学词'} · ${pos+1} / ${deck.length}</b><small>不计入复习</small></div><div class="ctxSteps" aria-hidden="true">${steps}</div>`
  }
  function ask(again=false) {
    redo=again
    hints = 0
    const q = deck[pos]
    paint('<div class="ctxRead" tabindex="0" role="region" aria-label="语境题目">'+meter()+`<section class="ctxPage">
      <small>回想句中表示「${esc(q.gloss)}」的词</small>
      <h3 id="ctxZh">${esc(q.zh)}</h3>
      <div id="ctxCue" role="status">按原句词形拼写，大小写不限</div></section>
      <small class="ctxFine">${redo?'再拼不改变首次成绩。':'用提示后另计。关闭即结束本轮。'}</small></div>
      <div class="ctxTools">${btnStep('hint','看留空原句')}${btnStep('skip','直接揭晓','link')}</div>
      <div class="ctxEntry"><input type="text" maxlength="48" aria-label="拼写原句中的词" aria-describedby="ctxZh ctxCue" placeholder="写下一个英文词" spellcheck="false" autocapitalize="none" autocorrect="off" autocomplete="off" enterkeyhint="done">
      ${btnStep('check','核对','primary')}</div>`, 'input')
    find('#ctxZh').scrollIntoView?.({block:'nearest',behavior:'instant'})
  }
  function hint() {
    if (hints >= 2) return
    const {before,original,after} = deck[pos].gap
    hints++
    find('#ctxCue').innerHTML = `<span lang="en">${esc(before)}<b class="ctxGap">${hints===2?esc(original[0]):''}…</b>${esc(after)}</span>`+
      (hints===2?`<small>共 ${original.length} 个字母</small>`:'')
    const button = find('[data-context=hint]')
    button.textContent = hints===1 ? '看首字母和长度' : '已用两级提示'
    button.disabled = hints===2
    focusControl('input')
    find('#ctxCue').scrollIntoView?.({block:'nearest',behavior:'instant'})
  }
  function submit(skip) {
    const q = deck[pos], typed = find('input').value.trim()
    const mark = contextGrade(q,typed,hints,skip)
    if (!mark) { focusControl('input'); return }
    if (!redo) {
      results.push(mark)
      if (mark!=='solo') retry.push(q)
    }
    const label = {solo:redo?'这次拼对了':first?'重练答对':'独立答对',help:'提示后答对',miss:'和原句不同',shown:'已看原句'}[mark]
    const correction=mark==='miss' ? '<div class="ctxCompare">'+
      spellingReview({k:q.k,type:'blank'},typed.normalize('NFKC'))+'</div>' : ''
    const again=mark==='solo'?'':btnStep('redo','遮住再拼')
    paint('<div class="ctxRead" tabindex="0" role="region" aria-label="答案与例句">'+meter()+`<section class="ctxPage ctxAnswer" data-result="${mark}"><b role="status">${label}</b>
      <h3 lang="en">${esc(q.gap.original)}</h3><p>${esc(q.zh)}</p>`+
      correction+'</section>'+exampleText(q.k,true)+'</div><div class="ctxContinue">'+again+
      btnStep('next',pos+1===deck.length?'看结果':'下一句','primary')+'</div>','[data-context=next]')
    find('.ctxCompare')?.scrollIntoView?.({block:'nearest',behavior:'instant'})
  }
  function finish() {
    const score = marks=>marks.filter(x=>x==='solo').length
    const summary = first || results
    const helped = summary.filter(x=>x==='help').length
    paint(`<div class="ctxRead"><section class="ctxPage" tabindex="-1"><small>${batch.demo?'入门示例 · ':''}首次独立答对</small>
       <h3>${score(summary)} / ${summary.length}</h3>
       <p>提示后答对 ${helped} · 待巩固 ${summary.length-score(summary)-helped}</p>
       ${first?`<b>本轮重练未用提示答对 ${score(results)} / ${results.length}</b>`:''}</section></div>`+
      (retry.length?btnStep('retry','重练错题和用过提示的词 · '+retry.length,'primary wide'):'')+
      '<button type="button" data-act="close" class="sub wide">完成</button>', '.ctxPage')
  }
  // When the scene changes under a finger, measure the next tap from
  // contact, even if its click is retargeted or the finger lifts late.
  root.addEventListener('pointerdown',e=>{
    contact=e.isPrimary===false?null:e
  },true)
  root.addEventListener('pointercancel',()=>{contact=null})
  root.addEventListener('compositionstart',()=>{ composing=true })
  root.addEventListener('compositionend',()=>{ composing=false })
  root.addEventListener('click',e=>{
    if (!active()) { e.stopPropagation(); return }
    // WebKit can report a primary touch as a mouse click with a different ID.
    const touchClick=contact?.pointerType==='touch' && e.pointerType==='mouse'
    const at=contact && (touchClick || e.pointerId==null || e.pointerId===contact.pointerId) ? contact : e
    contact=null
    const mouse=(at.pointerType || e.pointerType)==='mouse'
    // A release on the gap next to the new button also moves focus to the dialog.
    if (recent && e.detail && recent.mouse===mouse) {
      const dt=at.timeStamp-recent.time
      const distance=Math.hypot(at.clientX-recent.x,at.clientY-recent.y)
      if (dt>=0 && dt<(mouse && e.detail>1?500:260) && distance<=(mouse?16:28)) {
        recent.time=e.timeStamp
        e.preventDefault()
        e.stopPropagation()
        // Focusing an already focused button is a no-op. After a mouse
        // double-click WebKit may keep starting Shift+Tab inside it.
        if (mouse && e.detail>1 && e.target===document.activeElement) e.target.blur()
        focusControl(focusSelector)
        return
      }
    }
    recent=null
    const button = e.target.closest('[data-context]')
    if (!button || !root.contains(button) || button.disabled || composing) return
    const cmd = button.dataset.context
    if (e.detail && (cmd!=='check'||find('input')?.value.trim()))
      recent={mouse,x:at.clientX,y:at.clientY,time:e.timeStamp}
    if (cmd==='redo' && results.length===pos+1 && !find('input')) return ask(true)
    if (cmd==='hint' && find('input')) hint()
    if ((cmd==='check'||cmd==='skip') && find('input')) submit(cmd==='skip')
    if (cmd==='next' && results.length===pos+1 && !find('input')) { if (++pos===deck.length) finish(); else ask() }
    if (cmd==='retry' && pos===deck.length && retry.length) {
      first ||= results
      deck = retry
      retry = []
      results = []
      pos = 0
      ask()
    }
  })
  root.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.key!=='Enter' || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey ||
        e.isComposing || composing || e.keyCode===229) return
    if (e.repeat) { e.preventDefault(); return }
    if (e.target!==find('input')) return
    e.preventDefault()
    recent=contact=null
    if (active()) submit(false)
  })
  if (deck.length) ask()
  else paint('<p tabindex="-1">已跳过待复习和练习中的词。完成复习或学习一组新词后再来吧。</p>','p')
}


function practice() {
  // The selected reading companion keeps its own palette and ear shape.
  // The headset is drawn on the same viewBox, independently of the portrait.
  const phones = `<svg class="studioPhones" aria-hidden="true" viewBox="-136 24 272 341">
    <path d="M-96 198C-102 44 102 44 96 198" stroke="#293f43" stroke-width="24"/>
    <path d="M-96 191C-100 43 100 43 96 191" stroke="#ffbc4d" stroke-width="15"/>
    <path d="M-83 126Q-60 82-6 81" stroke="#ffec9b" stroke-width="5"/>
    ${[-1,1].map(sign=>`<g transform="scale(${sign} 1) rotate(8 95 203)">
      <rect x="80" y="163" width="32" height="75" rx="16" fill="#305453" stroke="#293f43" stroke-width="5"/>
      <rect x="93" y="169" width="32" height="61" rx="15" fill="#fab03d" stroke="#5d432b" stroke-width="4"/>
      <path d="M103 187q0-7 7-7" stroke="#fff4ba" stroke-width="6"/>
      <path d="M106 216q11 0 11-10" stroke="#de7533" stroke-width="4"/>
    </g>`).join('')}
  </svg>`
  const peaks = [5,10,7,21,32,12,8,26,44,61,37,17,10,21,9,13,28,49,23,15,6,17,9,6,14,6]
  const wave = `<span class="studioMeter">${peaks.map((size,i)=>
    '<i style="height:'+size+'%;--t:-'+(i*137%890)+'ms"></i>').join('')}</span>`
  // The stage is decorative. The rabbit and headphones share one coordinate
  // system, while the horizon can stretch independently at either breakpoint.
  const horizon = `<span class="studioHorizon" aria-hidden="true">
    <span class="studioSun"></span>
    <svg viewBox="0 0 640 160" preserveAspectRatio="none" focusable="false">
      <path fill="var(--far-hill)" d="M0 131Q80 61 177 104T327 86Q415 34 498 83T640 52V160H0Z"/>
      <path fill="var(--lake)" d="M0 146Q144 110 255 116C325 120 371 95 451 93S563 102 640 71V160H0Z"/>
      <g fill="none" stroke="var(--glow)" stroke-linecap="round" stroke-width="1.5" opacity=".45">
        <path d="M270 124h45m7 0h9m-22 5h40m-24 6h12m183-31h53m6 0h6m-68 7h44m-18 6h18"/>
      </g>
      <path fill="var(--near-hill)" d="M0 126Q58 76 156 122C230 156 267 128 336 149Q395 165 476 145C528 132 573 149 640 101V160H0Z"/>
    </svg>
    <span class="studioStars">${[12,26,43,72,87,94].map((x,i)=>'<i style="left:'+x+'%;top:'+([24,42,12,19,38,9][i])+'%;--drift:'+(-i*.43)+'s"></i>').join('')}</span>
  </span>`
  const studio = btn('dictation',`
    ${horizon}
    <span class="studioText">
      <b>听写整句</b>
      <span>每组 3 句 · 英音 / 美音</span>
      <span>连听跟读，逐词订正</span>
      <strong>开始听写${icon('arrow-right',17)}</strong>
    </span>
    <span class="studioScene" aria-hidden="true">
      <span class="studioSky"></span>
      <svg class="studioSail" viewBox="0 0 120 100" focusable="false">
        <g fill="none" stroke="#214843" stroke-linecap="round" stroke-width="2.4">
          <path d="M31 28q6-2 9 3 2-6 9-7m27-8q6-2 9 2 3-6 8-6"/>
          <path d="M60 20v49"/>
        </g>
        <path fill="#fff6cf" d="M57 24Q48 48 18 65L57 61Z"/>
        <path fill="#ffc06a" d="M64 28Q79 43 96 63L64 60Z"/>
        <path fill="#e77145" d="M60 17l-15 4 15 4Z"/>
        <path fill="#173f41" d="M15 67Q61 72 103 65L88 78H35Z"/>
        <path fill="none" stroke="#fff3c9" stroke-width="2" stroke-linecap="round"
          d="M10 80h74m6 0h12m-73 5h14m9 0h42m-54 6h31m8 0h4"/>
      </svg>
      ${wave}
      <span class="studioReader">${YajiBuddy.draw('still')}${phones}</span>
      ${wave}
    </span>`,'studioLaunch')
  const bookLabel = '<span>'+name(s.book)+'</span><span class="studioCode">'+books[s.book][1]+'</span>'
  return `<div class="row title studioTitle"><h1>专项练习</h1>
      ${btn('switch', bookLabel + icon('chevron-down', 16), 'sub', '切换词书，当前'+name(s.book))}
      ${s.session ? btn('resume', '继续' + modes[s.session.mode] + icon('arrow-right'), 'sub wide studioResume') : ''}
    </div>
    ${studio}
    ${btn('contextRecall','<span aria-hidden="true">Aa</span><span><b>语境拾词</b><small>看中文，回想英文</small></span>'+icon('chevron-right',18),'ctxLaunch')}
    <div class="section row studioHeading"><h2>巩固与测验</h2>${btn('plan', s.batch + ' 词 / 组 ' + icon('settings-2', 17), 'link')}</div>
    <div class="drills studioShortcuts">${shortcuts.map(shortcut).join('')}</div>
    <h2 class="section studioHeading">搭配与语境</h2>
    <div class="studioPair">
    ${btn('pairBook','<i aria-hidden="true"><b>a</b><b>o</b></i><span><b>易混词对照本</b><small>'+keys('mix').length/2+' 组词 · 默写搭配</small></span>'+icon('chevron-right',18),'pairLaunch')}
    ${btn('orderRound','<i aria-hidden="true"><b></b><b></b><b></b></i><span><b>连词成句</b><small>排好语序，再听原句</small></span>'+icon('chevron-right',18),'orderLaunch')}
    </div>
    <div class="two challenges studioPair">
      ${btn('start contrast', `<span class="compareSample" lang="en">affect <i>/</i> effect</span><div>易混辨析<small>${keys('mix').length / 2} 组搭配二选一</small></div>${icon('arrow-right', 19)}`, 'panel contrastStart')}
      ${btn('start definition', `<span class="compareSample" lang="en">English <i>→</i> EN</span><div>英英释义<small>读英文解释，选单词</small></div>${icon('arrow-right', 19)}`, 'panel contrastStart')}
    </div>
    <h2 class="section studioHeading">单词卡片</h2><div class="books cardModes">${[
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


// Compare individual senses, not substrings. "聪明的，精明的" overlaps
// "聪明的，漂亮的", while "火车" and "车" remain distinct.
function senses(zh) {
  return zh.replace(/^[a-z]+\.\s*/gim, '')
    .replace(/[（(][^）)\n]*[）)]/g, '')
    .split(/[,，、;；\n]/).map(text => text.trim()).filter(Boolean)
}
function canDistract(key, k, type) {
  const target = word(key)
  const candidate = word(k)
  if (target.syn?.includes(k) || candidate.syn?.includes(key)) return false
  if (type === 'listen') return listeningDistractor(key, k, dict, uk)
  if (target.en && candidate.en?.[1] === target.en[1]) return false
  if (type === 'definition' &&
      (candidate.en?.[0] !== target.en[0] || target.en[1].toLowerCase().includes(k))) return false
  const meanings = new Set(senses(type === 'choose' ? short(key) : target.zh))
  return !senses(type === 'meaning' ? short(k) : candidate.zh).some(text => meanings.has(text))
}
// In a mixed stage test, an earlier choice must not show a spelling answer.
// Apply this to the whole batch, including fallback choices from other books.
// A longer option can print an entire answer (achieve / achievement).
// For short keys like "in", keep exact matching instead of tagging "inside".
function spellsOut(option, target) {
  return option === target || (target.length >= 5 && option.startsWith(target)) ||
    (target.length >= 3 && /[- ]/.test(option) && option.split(/[- ]/).includes(target))
}
// Do not offer an alternate spelling or a recorded inflection as a free
// preview of a later answer. Ignore metadata like 1:i and short homographs.
function answerForms(k, target = k) {
  const forms = target === k ? [k] : [k, target]
  for (const key of forms.slice()) {
    const alternate = spellingVariants.get(key)
    if (alternate) forms.push(alternate)
  }
  const records = word(k)?.forms
  if (target.length >= 5 && typeof records === 'string') {
    for (const field of records.toLowerCase().split('/'))
      if (/^[03dipsrt]:[a-z]{4,}$/.test(field)) forms.push(field.slice(2))
  }
  return forms
}
function stageSpellings(items) {
  const targets = items.filter(it => it.type === 'spell' || it.type === 'blank').map(it => it.k)
  const forms = new Set(targets.flatMap(k => answerForms(k)))
  return { has: option => forms.has(option) || targets.some(target => spellsOut(option, target)) }
}
function visibleStageHint(item, choices) {
  if (!choices || item.assisted || !['spell','blank'].includes(item.type) ||
      !choices.some(stageSpellings([item]).has)) return false
  item.assisted = true
  return true
}
// Some entries share a sentence, so the first blank can print the next
// answer. Also count an exact longer word in a different visible example.
// Ignore common short words there, as well as the covered blank itself.
function exampleHints(pending, k, masked = false) {
  const text = word(k)?.ex?.[0]
  if (!text || !pending.length) return false
  const blank = masked && sentence(k)
  const shown = blank ? blank.before + ' ' + blank.after : text
  const words = new Set(shown.toLowerCase().match(/[a-z]+/g))
  let changed = false
  for (const item of pending) {
    if (item.assisted || !['spell', 'blank'].includes(item.type)) continue
    const entry = word(item.k)
    const ex = entry?.ex
    const target = item.type === 'blank' ? ex?.[3] || item.k : item.k
    // A revealed heading also shows the spelling, even if its sentence
    // uses a different form. A masked prompt has no heading yet.
    const forms = answerForms(item.k, target)
    const family = (!masked && forms.includes(k)) ||
      (target.length >= 5 && forms.some(form => words.has(form)))
    if ((item.k !== k && ex?.[0] === text) || family) {
      item.assisted = true
      changed = true
    }
  }
  return changed
}
function needsNewChoices({ k, type, choices }, reserved) {
  return ['listen', 'choose', 'meaning', 'definition'].includes(type) &&
    choices.some(other => other !== k && (reserved?.has(other) || !canDistract(k, other, type)))
}
// Draw a prefix of a uniform shuffle without copying or rearranging the book.
// Only displaced positions in the unvisited suffix need to be remembered.
function* choiceCandidates(book) {
  const moved = new Map()
  for (let i = 0; i < book.length; i++) {
    const j = i + Math.floor(Math.random() * (book.length - i))
    const key = moved.get(j) ?? book[j]
    if (j !== i) moved.set(j, moved.get(i) ?? book[i])
    moved.delete(i)
    yield key
  }
}
function answerChoices(key, type, book, reserved) {
  const options = [key]
  const meanings = new Set([short(key)])
  function collect(candidates) {
    for (const k of choiceCandidates(candidates)) {
      if (reserved?.has(k)) continue
      const label = short(k)
      if (meanings.has(label) || !canDistract(key, k, type)) continue
      options.push(k)
      if (options.length === 4) break
      meanings.add(label)
    }
  }
  collect(book)
  if (options.length < 4) collect(headwords)
  return shuffle(options)
}

// A different inflection can give away the word, e.g. "baked ... ____".
// Field 1 is metadata about the base form, not a spelling.
function clozeLeak(k, target, text) {
  const entry = word(k)
  const forms = (entry.forms || '').split('/')
    .filter(part => part && !part.startsWith('1:'))
    .map(part => part.slice(2).toLowerCase())
  const lower = text.toLowerCase()
  // A visible relative can give the answer away too, e.g. build in
  // buildings, or design in designed when the answer is designer.
  return [k, target, ...forms, ...(entry.related || [])].some(v => v && lower.includes(v) &&
    (exampleMatch(text, v) || (v.length >= 4 && lower.split(/[^a-z]+/).some(t => t.startsWith(v)))))
}

function retrieval(k, prior) {
  const ex = word(k).ex
  if (ex && prior !== 'blank') {
    const { before, after, target } = sentence(k)
    const rest = before + ' ' + after
    if (!clozeLeak(k, target, rest)) return { k, type: 'blank' }
  }
  return { k, type: 'spell' }
}

// The default order is a prefix of the unread entries. Do not allocate
// several thousand items on each tap when the learner needs just one group.
function learningBatch(book, size) {
  if (!size) return []
  if (s.order !== 'book') return newWords(s, book, starter?.index || dict).slice(0, size)
  const batch = []
  for (const k of book) {
    if (!Object.hasOwn(s.cards, k)) batch.push(k)
    if (batch.length >= size) break
  }
  return batch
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
    pool = learningBatch(book, size)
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
    // Alternate the sentence with unaided spelling on established cards.
    // Only choose when creating a new session, so drafts never switch form.
    if (mode === 'review') {
      const streak = s.cards[k].streak
      return streak >= 2 && streak % 2 === 0 ? { k, type: 'spell' } : retrieval(k)
    }
    if (mode === 'retry') return retrieval(k)
    const type = mode === 'stage' && i % 2 ? 'spell' : types[mode] || 'card'
    const item = { k, type }
    if (type === 'contrast') item.choices = shuffle([k, word(k).pair[0]])
    return item
  })
  const reserved = mode === 'stage' ? stageSpellings(items) : null
  for (const item of items) {
    if (['listen', 'choose', 'meaning', 'definition'].includes(item.type))
      item.choices = answerChoices(item.k, item.type, book, reserved)
  }
  begin(mode, items)
}
function begin(mode, items) {
  if (!allowFirstEdit()) return
  const a = s.session
  if (a) {
    const now = Date.now()
    for (let i = a.index + (a.feedback?.grade === undefined ? 0 : 1); i < a.items.length; ++i) {
      const prev = a.items[i]
      const exposed = prev.hint || prev.assisted || prev.opened ||
        (i === a.index && (a.draft || a.feedback || ['card','listen','choose','meaning','definition','contrast'].includes(prev.type)))
      if (!exposed) continue
      const c = s.cards[prev.k]
      if (c && !c.skipped) c.drillAt = Math.max(c.drillAt || 0, now)
      const replacement = items.find(it => it.k === prev.k && ['spell','blank'].includes(it.type))
      if (replacement && !c) replacement.assisted = true
    }
  }
  s.session = { mode, items, index: 0, results: [], book: s.book }
  persist()
  resume()
}
function resume() {
  // Older backups can contain ambiguous choices. Preserve all graded items.
  const { items, index, feedback, book } = s.session
  const start = feedback ? index + 1 : index
  const pending = items.slice(start)
  const reserved = s.session.mode === 'stage' ? stageSpellings(pending) : null
  // A legacy distractor was already visible if that question was answered.
  // Repair unseen options below without giving their replacements a penalty.
  const shown = reserved && items.slice(0, start).flatMap(it => it.type === 'choose' ? it.choices : [])
  let repaired = false
  // Reopening graded feedback displays the answer again. Keep the original
  // score and deadline, but date this exposure when the learner resumes.
  if (feedback?.grade !== undefined) {
    const card = s.cards[items[index].k]
    const now = Date.now()
    if (card && !card.skipped && (card.interval > 0 || card.due <= now) &&
        now > Math.max(card.gradedAt || 0, card.drillAt || 0)) {
      card.drillAt = now
      repaired = true
    }
  }
  for (const item of pending) {
    if (visibleStageHint(item, shown)) repaired = true
    // Do not switch the expected form while the learner has a draft.
    if (item.type === 'blank' && retrieval(item.k).type === 'spell') {
      if (item === items[index] && s.session.draft) {
        if (!item.assisted) item.assisted = repaired = true
      } else {
        item.type = 'spell'
        repaired = true
      }
    }
    if (needsNewChoices(item, reserved)) {
      item.choices = answerChoices(item.k, item.type, keys(book || s.book), reserved)
      repaired = true
    }
  }
  for (const [position, item] of items.slice(0, start).entries()) {
    if (s.session.results?.[position] === 'skip') continue
    if (exampleHints(pending, item.k)) repaired = true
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
      accent: cardAccent(),
      scroll:response.scrollTop, paperScroll:main.querySelector('.paper').scrollTop, pageY:scrollY,
      allSenses:!!response.querySelector('.senseToggle[aria-expanded=true]'),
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
  // Unsolved exercises have a different hierarchy and must never reuse a
  // visible headword, sound control or example from the preceding card.
  const visible = historyIndex !== null || answer || current().type === 'card'
  if (visible && main.querySelector('.flash.wordSide .wordFace .fd-path')?.isConnected)
    nextReadingCard(true)
  else main.innerHTML = study()
  // A future flashcard shows the English word even before revealing its meaning.
  if (index > a.index && !a.items[index].opened) {
    a.items[index].opened = true
    persist()
  }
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
      setCardAccent(main, current().k, saved.accent)
      if (saved.allSenses) response.querySelector('.senseToggle')?.setAttribute('aria-expanded','true')
      response.querySelectorAll('details').forEach((el,i)=>el.open=!!saved.details[i])
      const translate = response.querySelector('.translate')
      if (saved.translation && translate) setTranslation(translate, true)
    }
    readyQuestion(true, saved?.editor)
    if (saved) {
      response.scrollTop = saved.scroll
      main.querySelector('.paper').scrollTop = saved.paperScroll
      window.scrollTo(0, saved.pageY)
    }
  } else {
    focusReadingStart($('.flash'))
    window.scrollTo(0,0)
  }
  landReading(left, Math.sign(step))
}
function spellingPrompt(k, zh = word(k).zh) {
  // Keep cross-references such as "亦作 cigarette" on the answer side.
  // A word boundary alone misses answers embedded in the other spelling.
  if (Object.hasOwn(dict, k)) zh = zh
    .replace(/（(?:亦作|等于)\s*[a-z]+）/g, '（另一种拼法）')
    .replace(/（(古语|旧拼法)，(?:今常用|现多写)\s*[a-z]+）/g, '（$1）')
  return zh.replaceAll(new RegExp('\\b' + k.replaceAll('.', '\\.') + '\\b', 'gi'), '______')
}
// Both spellings can fit even when their dictionary definitions or example
// sentences differ. List actual answer forms, including inflected blanks.
const spellingVariants = new Map()
for (const [a, b] of [
  ['center', 'centre'], ['theater', 'theatre'], ['fiber', 'fibre'],
  ['liter', 'litre'], ['meter', 'metre'], ['millimeter', 'millimetre'],
  ['kilometer', 'kilometre'], ['kilometers', 'kilometres'],
  ['gray', 'grey'], ['defense', 'defence'], ['offense', 'offence'],
  ['license', 'licence'], ['tire', 'tyre'], ['jail', 'gaol'],
  ['skeptical', 'sceptical'], ['cozy', 'cosy'], ['inquire', 'enquire'],
  ['realize', 'realise'], ['analyze', 'analyse'], ['apologize', 'apologise'],
  ['paralyze', 'paralyse'], ['paralyzed', 'paralysed'],
  ['dispatch', 'despatch'], ['dispatched', 'despatched'],
  ['disk', 'disc'], ['practice', 'practise'], ['reflection', 'reflexion'],
  ['judgment', 'judgement'], ['catalog', 'catalogue'], ['dialog', 'dialogue'],
  ['labor', 'labour'], ['neighbor', 'neighbour'], ['neighborhood', 'neighbourhood'],
  ['favor', 'favour'], ['favorable', 'favourable'], ['flavor', 'flavour'],
  ['honor', 'honour'], ['honorable', 'honourable'], ['humor', 'humour'],
  ['odor', 'odour'], ['rumor', 'rumour'], ['tumor', 'tumour'],
  ['vigor', 'vigour'], ['harbor', 'harbour'], ['endeavor', 'endeavour'],
  ['aluminum', 'aluminium'], ['maneuver', 'manoeuvre'], ['jewelry', 'jewellery'],
  ['sulfur', 'sulphur'], ['aesthetic', 'esthetic'], ['specialty', 'speciality'],
  ['wagon', 'waggon'], ['marvelous', 'marvellous'], ['distil', 'distill'],
  ['ax', 'axe'], ['appal', 'appall'],
  ['cigaret', 'cigarette'], ['vitamine', 'vitamin'], ['goodby', 'goodbye'],
  ['gramme', 'gram'], ['attent', 'attentive'], ['world-wide', 'worldwide'],
]) {
  spellingVariants.set(a, b)
  spellingVariants.set(b, a)
}
// Index only the full, immutable vocabulary, on first use of each prompt type.
// A matching blank has the same length after removing its own answer.
// Keep the exact text checks and handle editable custom words separately.
let spellingLengths, blankLengths
function promptLengths(blank) {
  const groups = []
  for (const key of headwords) {
    const entry = dict[key]
    if (blank && !entry.ex) continue
    const length = blank ? entry.ex[0].length - (entry.ex[3] || key).length : entry.zh.length
    const group = groups[length] ??= []
    group.push(key)
  }
  return groups
}
function alternativeAnswers(k, cloze, prompt) {
  if (!cloze) {
    if (!starter) spellingLengths ??= promptLengths(false)
    const same = starter
      ? [...starter.peers[k].spell]
      : (spellingLengths[prompt.length] || []).filter((key) => key !== k && dict[key].zh === prompt)
    for (const key of keys('custom')) {
      if (key === k || Object.hasOwn(dict, key)) continue
      if (s.custom[key].zh === prompt || (prompt.includes('______') && spellingPrompt(key) === prompt))
        same.push(key)
    }
    return same
  }
  if (starter) return starter.peers[k].blank
  const { offset, target } = cloze
  const text = word(k).ex[0]
  const before = text.slice(0, offset), after = text.slice(offset + target.length)
  const same = []
  blankLengths ??= promptLengths(true)
  for (const key of blankLengths[offset + after.length] || []) {
    const ex = dict[key].ex
    const other = ex[3] || key
    if (other === target) continue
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
  const hideInitial = initial || parts.length >= target.length
  for (const [mark, label] of [['-', '连字符'], ['.', '英文句点']]) {
    const count = target.split(mark).length - 1
    if (count) parts.push('含 ' + count + ' 个' + label + ' ' + mark)
  }
  return { text: parts.join(' · '), initial: hideInitial }
}
function clozeContext(k, { before, after, target }, ambiguous) {
  // Very short prompts like "I like ____" need a meaning even when no
  // other dictionary example happens to use that exact wording.
  const words = (before + ' ' + after).match(/[a-z]+(?:['’-][a-z]+)*|\d+/gi)
  if (!ambiguous && words?.length > 3) return ''
  const translation = word(k).ex[1]
  // Chinese adjacent to a Latin word should still delimit its spelling.
  if (!translation || clozeLeak(k, target, translation.replace(/[^\x00-\x7f]/g, ' '))) return ''
  return `<div class="questionContext">${esc(translation)}</div>`
}
// A cue is optional. Render only before + a fixed gap + after until reveal.
// Keep the sentence intact, including the original case of the word.
function contextCue(entry, spellings) {
  if (typeof entry?.w !== 'string' || !/^[a-z]{3,30}$/i.test(entry.w) ||
      typeof entry.zh !== 'string' || !Array.isArray(entry.ex)) return null
  const [text, zh, credit, surface = entry.w] = entry.ex
  if (typeof text !== 'string' || text.length > 88 ||
      !/^[A-Z][A-Za-z'’]*(?:,? [A-Za-z'’]+){4,14}[.!?]$/.test(text) ||
      typeof zh !== 'string' || !/^[一-龥0-9，、；：《》“”「」 ,]{2,59}[。！？.!?]$/.test(zh) ||
      typeof credit !== 'string' || !credit.trim() ||
      typeof surface !== 'string' || !/^[a-z]{3,30}$/i.test(surface)) return null

  // Avoid obvious sense mismatches (e.g. run into trouble). Require a
  // multi-character gloss in the translation, allowing 的/地 to drop.
  const senses = entry.zh.replace(/^[a-z.]+\s*|[（(][^（）()\n]*[）)]/gim, '').split(/[，,、；;\n]/)
  if (!senses.some(s => {
    const gloss = s.trim().replace(/^([一-龥]{2,})[的地]$/, '$1')
    return /^[一-龥]{2,}$/.test(gloss) && zh.includes(gloss)
  })) return null

  const key = entry.w.toLowerCase()
  const target = surface.toLowerCase()
  // 1:i and similar flags describe the relationship to a lemma, not a word.
  const forms = typeof entry.forms === 'string' ? entry.forms.toLowerCase().split('/') : []
  if (target !== key && !forms.some(f => /^[3dipsrt]:/.test(f) && f.slice(2) === target)) return null
  const hit = [...text.matchAll(/[a-z'’]+/gi)].find(m => m[0].toLowerCase() === target)
  if (!hit) return null
  const before = text.slice(0, hit.index)
  const after = text.slice(hit.index + hit[0].length)
  const rest = (before + ' ' + after).toLowerCase()
  const tokens = rest.split(/[^a-z]+/)
  const joined = tokens.join('')

  // Reject repeated spellings, alternate forms, compounds, and likely
  // derivatives. A shared prefix can reject an innocent sentence too.
  const family = [key, spellings?.get?.(key), spellings?.get?.(target)]
  for (const f of forms) if (/^[03dipsrt]:[a-z]+$/.test(f)) family.push(f.slice(2))
  if (Array.isArray(entry.related)) family.push(...entry.related)
  for (const word of family) {
    if (typeof word !== 'string' || !word) continue
    const form = word.toLowerCase()
    const stem = form.length === 4 && /[ey]$/.test(form) ? form.slice(0, 3) : form.slice(0, 4)
    if (form.length < 3 ? tokens.includes(form) : joined.includes(form) || rest.includes(stem)) return null
  }
  if (tokens.some(w => w.length >= 4 && key.includes(w))) return null
  return { before, form: hit[0], after, zh }
}
// Keep the built-in Chinese senses and parts of speech on the question.
// Base forms and alternative spellings stay in the unedited answer.
function contextMeaning(entry, original) {
  if (!Array.isArray(entry?.ex) || typeof original !== 'string') return original
  const lines = original.split('\n').map(line => {
    const pos = line.match(/^(?:[a-z]{1,6}\.)+\s*/)?.[0] || ''
    const body = line.slice(pos.length)
    if (!/[a-z]/i.test(body)) return line
    const clean = body
      .replace(/[（(][^（）()]*[a-z][^（）()]*[）)]/gi, '')
      .split(/[,，、;；]/)
      .filter(sense => /[一-龥]/.test(sense) && !/[a-z]/i.test(sense))
      .join('，')
    return clean ? pos + clean : ''
  })
  return lines.filter(Boolean).join('\n') || original
}
// A collapsed clue still counts. Never reveal the first letter implicitly.
const extraLetters = new WeakSet()
const openCues = new WeakSet()
function hintSentence(cue) {
  return '<span lang="en">' + esc(cue.before) + '<span class="recallGap" aria-label="空格">' + esc(s.session.draft || '') + '</span>' + esc(cue.after) + '</span>'
}
function cueBox(item, entry, cue) {
  if (!cue) return ''
  const opened = openCues.has(item)
  const hint = cue.form.toLowerCase() === entry.w.toLowerCase() ? '例句提示' : '例句提示 · 写单词原形'
  return `<div class="recallCue">
    <button type="button" class="cueToggle" data-act="cue" aria-controls="hintSentence" aria-expanded="${opened}">
     <span>${hint}</span><small>${opened ? '收起' : item.hint ? '再看提示' : '点开算提示'}</small>
    </button>
    <div id="hintSentence" ${opened ? '' : 'hidden'}>${opened ? hintSentence(cue) : ''}</div>
  </div>`
}
function toggleCue(button) {
  if (answer || historyIndex !== null || !button.isConnected || !s.session) return
  const item = current()
  if (item.type !== 'spell') return
  const cue = contextCue(word(item.k), spellingVariants)
  if (!cue) return
  const box = button.nextElementSibling
  const opening = box.hidden
  if (opening) {
    openCues.add(item)
    const changed = !item.hint || !item.assisted
    item.hint = item.assisted = true
    if (exampleHints(s.session.items.slice(s.session.index + 1), item.k, true) || changed) persist()
    box.innerHTML = hintSentence(cue)
  } else {
    openCues.delete(item)
    box.textContent = ''
  }
  box.hidden = !opening
  button.setAttribute('aria-expanded', String(opening))
  button.querySelector('small').textContent = opening ? '收起' : '再看提示'
  if (opening) tide.animate(box,[{opacity:.25,translate:'0 -5px'},{opacity:1,translate:'none'}],190)
  const input = $('#spelling')
  if (input) {
    input.setAttribute('aria-describedby', opening ? 'questionPrompt hintSentence' : 'questionPrompt')
    input.focus({preventScroll:true})
    input.scrollIntoView({block:'nearest'})
  }
}
function front(item) {
  const { k, type, choices } = item,
    w = word(k)
  const heading = `<h1 lang="en">${esc(w.w)}</h1>${pronunciation(k)}`
  if (type === 'back') return `<div class="question"><h2>${esc(spellingPrompt(k, contextMeaning(w,w.zh)))}</h2></div>`
  if (choices) {
    const content =
      type === 'definition'
        ? `<small>根据英文释义选择单词</small><h2 class="definitionPrompt" lang="en"><em>${esc(w.en[0])}</em> ${esc(w.en[1])}</h2>`
        : type === 'contrast'
          ? `<small>选出符合搭配和释义的一项</small><h2 class="pairPrompt" lang="en">${esc(w.pair[2].replace(k, '______'))}</h2><p>${esc(short(k))}</p>`
          : type === 'listen'
            ? btn('play', icon('volume-2', 42), 'speaker', '播放发音') + '<div role="status" class="wordStatus"></div>'
            : type === 'choose'
              ? `<h2>${esc(contextMeaning(w, spellingPrompt(k, short(k))))}</h2>`
              : heading
    return `<div class="question">${content}</div><div class="choices">${choices.map((v, i) => btn('choice ' + i, `<kbd>${i + 1}</kbd> ${esc(type === 'meaning' ? contextMeaning(word(v), spellingPrompt(v, short(v))) : word(v).w)}`, 'choice')).join('')}</div>`
  }
  const cloze = type === 'blank' ? sentence(k) : null
  const meaning = cloze ? null : contextMeaning(w, spellingPrompt(k))
  const support = type === 'spell' && Object.hasOwn(dict,k) ? contextCue(w, spellingVariants) : null
  const others = alternativeAnswers(k, cloze, meaning)
  const target = cloze?.target || k
  const variant = Object.hasOwn(dict, k) && spellingVariants.get(target)
  const note = others.length || variant || /[-.]/.test(target)
    ? distinguish(target, variant ? [...others, variant] : others)
    : null
  const prompt = cloze
    ? `<h2 lang="en">${esc(cloze.before)}<span class="plain">______</span>${esc(cloze.after)}</h2>
       ${clozeContext(k, cloze, others.length > 0)}
       <small>还原原句 · ${note?.text || cloze.target.length + ' 个字符'}${w.ex[3] ? ' · 注意词形变化' : ''}</small>`
    : `<h2>${esc(meaning)}</h2>${note ? `<small>${note.text}</small>` : ''}`
  return `<div class="question" id="questionPrompt">${type==='spell' ? '<small class="spellLead">' + icon('notebook-pen',16) + ' 写出英文</small>' : ''}${prompt}</div>
    ${cueBox(item, w, support)}
    <form id="test" class="inline"><input id="spelling" aria-describedby="questionPrompt${support && openCues.has(item) ? ' hintSentence' : ''}" value="${esc(s.session.draft || '')}" enterkeyhint="done" autocorrect="off" maxlength="80" placeholder="输入英文单词" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="拼写答案" required>
    <button class="primary">提交</button></form>
    <div class="clues">${target.length === 1 || note?.initial ? '' : btn('clue', item.hint && (!item.assisted || extraLetters.has(item)) ? '首字母 · ' + esc(target[0]) : '提示首字母', 'link')}
    ${btn('unknown', '想不起来，查看答案', 'link')}</div>`
}
function gradeButtons(k, daily = false) {
  return `<div class="actions">${['不认识', '模糊', '认识']
    .map((v, i) => {
      const old = s.cards[k]
      const now = Date.now()
      const next = nextCard(old, i, now, current(), s.session.mode)
      const held = old && next.due === old.due
      const delay = Math.ceil((next.due - now) / 60000)
      const interval = next.skipped ? '保持熟词'
        : held ? (old.due > now ? '保持原计划' : '仍需复习')
        : next.interval ? next.interval + ' 天后' : delay + ' 分钟后'
      const rating = daily ? ' data-rating="' + v + '"' : ''
      return btn(
        'grade ' + i,
        `<span>${daily ? growthMark(i) : ''}<kbd>${i + 1}</kbd>${v}</span><small${rating}><span>${interval}</span></small>`,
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
    const plan = !next ? '' : next <= Date.now() ? ' · 仍需复习' : ' · ' + when(next) + ' 再见'
    return `<div role="status" class="feedback ok">${icon('check', 18)} ${item.carried ? '草稿续答正确' : item.hint ? '提示后答对' : '回答正确'}${plan}</div>`
  }
  if (!['spell', 'blank'].includes(item.type)) {
    return `<div role="status" class="feedback bad">再记一次${answer.given ? ' · 你选了 ' + esc(answer.given) : ''}</div>`
  }
  return `<div class="feedback correction bad">
    <div id="spellReview" role="status">${spellingReview(item, answer.given)}</div>
    <form id="retype"><input enterkeyhint="done" autocorrect="off" maxlength="80" placeholder="再拼一次" aria-label="再拼一次" aria-describedby="spellReview retypeStatus" autocomplete="off" autocapitalize="off" spellcheck="false" required>
    <button class="sub">核对</button></form><small id="retypeStatus" role="status">纠错练习不重复计分</small>
  </div>`
}

// Present the exact form tested, including the inflection in a sentence.
// The comparison is for the answer side only. It never determines a grade.
function spellingReview(item, given) {
  const expected = expectedAnswer(item)
  if (!given) return `<b>现在试着拼一次</b><div>正确拼写 <code lang="en">${esc(expected)}</code></div>`
  const typed = given.slice(0, 80)
  const lower = typed.toLowerCase()
  const variant = Object.hasOwn(dict, item.k) && spellingVariants.get(expected) === lower
  const pairs = spellingDiff(typed, expected)
  // Keep the first copy of a double letter in place (hapy → happy).
  for (let i = 1; i < pairs.length; i++) {
    const [a, b] = pairs[i - 1]
    const [c, d] = pairs[i]
    if ((!a || !b) && c === d && (a || b) === c) {
      pairs[i - 1] = pairs[i]
      pairs[i] = [a, b]
    }
  }

  const names = { ' ': '空格', '-': '连字符', '.': '英文句点', "'": '英文撇号', '’': '弯撇号', '‘': '左单引号' }
  const name = ch => names[ch] || ch
  const spell = text => esc([...text].map(name).join(' '))
  const cell = text => `<span>${esc(text.replaceAll(' ', '␣'))}</span>`
  const original = [...typed]
  let cursor = 0, changes = 0, first = '', columns = ''
  for (let i = 0; i < pairs.length; i++) {
    const [a, b] = pairs[i]
    const [nextA, nextB] = pairs[i + 1] || []
    const swapped = a && b && a !== b && a === nextB && b === nextA
    const from = swapped ? a + nextA : a
    const to = swapped ? b + nextB : b
    // Preserve the learner's capitalization without flagging it as an error.
    const length = [...from].length
    const raw = original.slice(cursor, cursor + length).join('')
    cursor += length
    if (from !== to) {
      changes++
      if (!first) {
        const pos = `第 ${i + 1} 位`
        first = swapped ? `第 ${i + 1}、${i + 2} 位写反了`
          : !a ? `${pos}漏写了 ${name(b)}`
          : !b ? `${pos}多写了 ${name(a)}`
          : `${pos}的 ${name(a)} 应为 ${name(b)}`
      }
    }
    const state = swapped ? ' changed swapped' : a !== b ? ' changed' : ''
    columns += `<span class="spellPair${state}">${cell(raw.toLowerCase() === from ? raw : from)}${cell(to)}</span>`
    if (swapped) i++
  }
  const ending = expected.startsWith(lower) ? expected.slice(lower.length) : ''
  const title = variant ? '这是另一种拼法，本题写 ' + expected
    : /^[a-z]{2,4}$/.test(ending) ? '词尾漏写了 ' + ending
    : changes > 4 ? '对照下排，再拼一次'
    : (first || '再试一次') + (changes > 1 ? ` · 共 ${changes} 处` : '')
  const label = variant ? '本题' : '正确'
  // Read each word in order, without interleaving the two rows or announcing gaps.
  return `<b>${esc(title)}</b>
    <span class="spellReading">你的拼写，${spell(typed)}。${label}拼写，${spell(expected)}。</span>
    <div class="spellCompare" aria-hidden="true">
      <span class="spellLabels"><span>你的</span><span>${label}</span></span>
      <span class="spellColumns" lang="en" dir="ltr">${columns}</span>
    </div>`
}

function contextButton(mode) {
  const open = mode === 'read' || mode === 'context'
  const text = mode === 'blind' ? '看原句' : mode === 'read' ? '隐藏原句' : open ? '收起语境' : '看看语境'
  return `<button class="link" data-act="context" aria-expanded="${open}"${mode === 'blind' || mode === 'read' ? ' aria-controls="earTranscript"' : ''}>${icon('book-open',16)}${text}</button>`
}
function growthMark(grade) {
  const stages = [
    '<path d="M6 15C4 9 11 6 18 5c2 8-4 14-10 12M5 19l8-8"/>',
    '<path d="M12 21v-7C11 6 16 3 22 3c0 6-3 10-10 10M12 16C6 16 2 13 2 8c6 0 10 2 10 8Z"/>',
    '<path d="M12 21v-9m0 8c-5 0-8-2-9-6 5 0 8 2 9 6Zm0-2c5 0 8-2 9-6-5 0-8 2-9 6ZM9 5a3 3 0 0 1 6 0 3 3 0 1 1-3 5 3 3 0 1 1-3-5Z"/><circle cx="12" cy="7" r="1" fill="currentColor"/>',
  ]
  return `<svg class="growthMark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${stages[grade]}</svg>`
}
function readingGrove() {
  return `<svg class="readingGrove" viewBox="0 0 170 142" aria-hidden="true" stroke="none">
    <circle cx="85" cy="78" r="59" fill="var(--fd-skybase)"/>
    <path d="M21 78a64 64 0 0 1 128 0" fill="none" stroke="var(--honey)" stroke-dasharray="1 6" stroke-linecap="round"/>
    <ellipse cx="85" cy="134" rx="71" ry="6" fill="var(--tint)" opacity=".34"/>
    <path fill="var(--fd-leaf)" d="M49 134Q16 134 7 112Q26 110 35 126Q14 101 24 82Q41 94 40 122Q41 107 57 99Z
      M117 135Q109 111 133 92Q140 105 129 124Q139 111 162 113Q151 133 117 135Z"/>
    <path fill="var(--fd-near)" d="M130 133Q129 94 154 82Q157 112 130 133M36 135Q17 135 16 121Q32 120 36 135"/>
    <path fill="none" stroke="var(--fd-stem)" stroke-width="1.5" stroke-linecap="round" d="M144 102l-15 31M41 133l-12-31M26 131l-10-31"/>
    <path fill="var(--honey)" d="M25 42q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M147 58q1 8 7 9-6 1-7 9-1-8-7-9 6-1 7-9"/>
    <g fill="#fffaf0" stroke="#e6ab51" stroke-width=".8">
      <path d="M12 95a4 4 0 1 1 8 0 4 4 0 1 1-4 7 4 4 0 1 1-4-7"/>
      <path d="M144 121a3 3 0 1 1 6 0 3 3 0 1 1-3 5 3 3 0 1 1-3-5"/>
    </g>
    <g fill="#eeac47"><circle cx="16" cy="98" r="2.6"/><circle cx="147" cy="123" r="2"/></g>
  </svg>`
}
function companion(item, daily = false) {
  const mode = studyContext.get(item)
  const last = s.session.results.at(-1)
  const mood = last === 2 ? 'grow' : last === 0 || last === 1 ? 'again' : 'think'
  const tag = word(item.k).zh.match(/^[a-z]+\./i)?.[0]
  return `<div class="thinking ${mood}">
    <b class="flipCloud"><button type="button" data-act="flipCloud" aria-label="想好了吗？点这里揭晓"><span class="flipQuestion">它是什么意思？</span><span>点我揭晓 ${icon('chevron-right',13)}</span></button></b>
    ${listenPrompt(word(item.k))}
    <div class="recallHints">
      ${tag ? btn('clue', shownParts.has(item) ? '词性 · ' + esc(tag) : (daily ? icon('notebook-pen',16) : '') + '看看词性', 'link') : ''}
      ${word(item.k).ex ? contextButton(mode) : ''}
    </div>
    ${(YajiBuddy.tucked || YajiBuddy.focus) ? ib('play', 'volume-2', '听单词', 'companion quietPlay') : `<button class="companion" data-act="play" aria-label="和小兔一起听单词" title="和小兔一起听单词">
      ${daily ? readingGrove() : ''}${YajiBuddy.draw('word')}
      <i class="yj-tone" aria-hidden="true">${icon('volume-2',14)}</i>
    </button>`}
    ${!s.session.index && !Object.keys(s.cards).length ? '<small class="gestureTip" aria-hidden="true">' + icon('arrow-left',14) + ' 滑词头换词 · 滑这里翻面 ' + icon('arrow-right',14) + '</small>' : ''}
  </div>${mode ? exampleText(item.k, true, mode) : ''}`
}

function readingSky(length) {
  return `<svg class="readingSky${length >= 9 ? ' wideTitle' : ''}" viewBox="0 0 360 156" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <g class="skyDrift">
      <g class="sunrise"><circle cx="305" cy="110" r="32" opacity=".22"/>
        <circle class="dayStar" cx="305" cy="110" r="22"/>
        <path class="nightStar" d="M308 88a22 22 0 1 0 18 32a23 23 0 0 1-18-32z"/>
      </g>
      <g fill="currentColor" class="skyPuffs"><path d="M9 86q6-8 16-5q9-17 27-4q10-5 17 5q9-1 14 4Z"/>
        <path d="M244 121q8-7 15-5q10-14 26-7q8-2 12 6q10-3 18 6Z"/>
      </g>
      <g class="birds" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" fill="none">
        <path d="M65 56q7-2 10 3q1-5 8-7M43 65q4-1 7 3q1-4 5-5M67 74q4-1 6 2q1-3 5-5"/>
      </g>
      <g class="stars" fill="currentColor"><path d="M65 52l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM39 73l1 4 4 1-4 1-1 4-4-1 4-1Z"/>
        <circle cx="87" cy="78" r="1.4"/><circle cx="51" cy="49" r="1.5"/><circle cx="328" cy="80" r="1.25"/>
      </g>
    </g>
  </svg>`
}
function listenPrompt(entry) {
  if (!entry.ex) return ''
  return `<button class="hearCue" data-act="hearCue" type="button">
    <span class="cueDisc">${icon('play',17)}</span>
    <span class="cueTitle">先听一句<small><span>猜词义 · </span>计为提示</small></span>
    <span class="cueBars" aria-hidden="true">${[7,12,19,10,23,28,15,9,17,25,13,10,16,9,5].map(h=>'<i style="height:'+h+'px"></i>').join('')}</span>
  </button>`
}
// The landscape and pager survive a turn. Motion belongs to the mounted
// nodes, never to the session. Reversals can retarget a moving sky without
// a style/layout read or a timer that might paint an earlier word.
const readingMotion = new WeakMap()
function landReading(previous, dir) {
  if (!previous || reduceMotion.matches || document.hidden) return
  // Translate inside the SVG viewport so a backward page cannot widen the scroll area.
  const sky = main.querySelector('.wordFace .skyDrift')
  if (!sky) return tide.land(previous, dir)
  tide.clearLight()
  const prior = readingMotion.get(sky)
  const phase = prior?.drift?.effect?.getComputedTiming().progress
  const rapid = phase != null && phase < .9
  const start = rapid ? (phase < .45
    ? prior.start + (prior.peak - prior.start) * phase / .45
    : prior.peak * (1 - phase) / .55) : 0
  prior?.drift?.cancel()
  prior?.counter?.cancel()
  const peak = -dir * (rapid ? 10 : 16)
  const drift = tide.animate(sky, [
    { translate: start + 'px 0' },
    { translate: peak + 'px 0', offset: .45 },
    { translate: 'none' },
  ], rapid ? 200 : 310)
  const counter = tide.animate(main.querySelector('.wordPager .browseAll span'), [
    { translate: dir * (rapid ? 4 : 8) + 'px 0' }, { translate: 'none' },
  ], rapid ? 110 : 170)
  readingMotion.set(sky, { drift, counter, start, peak })
  // Only non-interactive content slides. Text is readable immediately and
  // a second tap can reach pronunciation or the sentence in its final spot.
  const response = main.querySelector('.response')
  response.classList.add('wordArrival')
  const cue = response.querySelector('.meaning, .previewPrompt > svg, .cueBars')
  if (cue) tide.animate(cue, [
    { translate: dir * (rapid ? 6 : 14) + 'px 0' }, { translate: 'none' },
  ], rapid ? 120 : 195)
}
function readingPosition(a, index) {
  const count = a.items.length
  return {
    title: index > a.index ? '预览' : index < a.index ? '回看' : modes[a.mode],
    label: '本组单词，第 ' + (index + 1) + ' 词，共 ' + count + ' 词',
    number: (index + 1) + ' / ' + count,
    first: index === 0, last: index >= lastBrowsable(a),
  }
}
function readingTitle(mode, title) {
  const short = {
    learn:'学习', review:'复习', recall:'译中', reverse:'译英', spell:'拼写',
    listen:'听音', blank:'填空', errors:'错词', random:'随机', stage:'测验',
    stars:'收藏', contrast:'辨析', definition:'释义', retry:'回练',
  }
  if (title !== modes[mode] || !short[mode]) return title
  return `<span class="fullTitle">${title}</span><span class="shortTitle" title="${title}">${short[mode]}</span>`
}
function readingHeader(a, index) {
  const pos = readingPosition(a, index)
  const pause = '<span>稍后继续</span>'
  return `<div class="row section">${btn('go ' + resumePage, icon('arrow-left', 18) + pause, 'link')}<b>${readingTitle(a.mode, pos.title)}</b><span class="wordPager">
      <button data-act="browse -1" aria-label="上一词" title="上一词" ${pos.first ? 'disabled' : ''}>${icon('arrow-left',18)}</button>
      <button data-act="wordDirectory" class="browseAll" title="本组单词" aria-label="${pos.label}" aria-haspopup="dialog"><span aria-live="polite">${pos.number}</span>${icon('chevron-down',14)}</button>
      <button data-act="browse 1" aria-label="下一词" title="下一词" ${pos.last ? 'disabled' : ''}>${icon('arrow-right',18)}</button>
    </span>
    <button type="button" class="readingTools" aria-label="学习工具" aria-expanded="false" data-act="readingTools">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor" aria-hidden="true"><circle cx="4" cy="11" r="1.6"/><circle cx="11" cy="11" r="1.6"/><circle cx="18" cy="11" r="1.6"/></svg>
    </button></div>${bar(a.index, a.items.length)}`
}
// Build one detached fragment for the new word, both accents and response.
// All swaps finish in the same task. The live region and tap targets stay put.
function nextReadingCard(browsing = false) {
  const lesson = main.querySelector('.lesson')
  const paper = lesson.querySelector('.paper')
  const face = lesson.querySelector('.wordFace')
  const flash = lesson.querySelector('.flash')
  const a = s.session
  const pos = readingPosition(a, historyIndex ?? a.index)
  const template = document.createElement('template')
  template.innerHTML = study(false, true)
  const next = template.content
  // Read scroll offsets before writing. Both columns may scroll on desktop.
  const paperTop = paper.scrollTop, faceTop = face.scrollTop
  if (paperTop) paper.scrollTop = 0
  if (faceTop) face.scrollTop = 0
  focusReadingStart(flash)
  face.querySelector('.readingSky').classList.toggle('wideTitle', word(viewedItem().k).w.length >= 9)
  const path = face.querySelector('.fd-path')
  while (path.nextSibling) path.nextSibling.remove()
  face.append(...next.querySelector('.wordFace').childNodes)
  lesson.dataset.view = next.querySelector('.lesson').dataset.view
  flash.className = next.querySelector('.flash').className
  const top = lesson.querySelector('.section')
  top.querySelector('.gradeReceipt')?.remove()
  const title = top.querySelector('b')
  if ((title.querySelector('.fullTitle') || title).textContent !== pos.title)
    title.innerHTML = readingTitle(a.mode, pos.title)
  top.querySelector('[data-act="browse -1"]').disabled = pos.first
  top.querySelector('[data-act="browse 1"]').disabled = pos.last
  const directory = top.querySelector('.browseAll')
  directory.setAttribute('aria-label', pos.label)
  directory.querySelector('span').textContent = pos.number
  if (!browsing) lesson.querySelector('.bar i').style.width = (a.index * 100 / a.items.length) + '%'
  for (const selector of ['.response', '.actions', '.keyHelp'])
    lesson.querySelector(selector).replaceWith(next.querySelector(selector))
}
function study(keepFace = false, keepArt = keepFace) {
  const a = s.session,
    item = viewedItem(),
    k = item.k
  const browsing = historyIndex !== null
  const index = historyIndex ?? a.index
  const preview = index > a.index
  const shown = browsing || answer
  const recall = ['card', 'back'].includes(item.type)
  const daily = a.mode === 'learn' && item.type === 'card'
  const practiceResult = !browsing && answer?.grade !== undefined && !recall
  const visible = shown || item.type === 'card'
  const gradeLabel = {0:'不认识', 1:'模糊', 2:'认识', skip:'熟词'}[a.results[index]]
  const tag = preview ? '预览 · 不计分' : browsing ? '已学 · ' + gradeLabel
    : a.mode === 'retry' ? '加练'
    : (answer?.wasReview ?? Object.hasOwn(s.cards, k)) ? '复习' : '新词'
  const previous = a.results.map((grade) => grade === 2 ? 'known' : grade === 'skip' ? 'skip' : 'again')
  const progress = a.items.length <= 30 ? `<div class="trail" aria-hidden="true">${a.items.map((_, i) => `<i class="${previous[i] || (i === a.index ? 'here' : '')}"></i>`).join('')}</div>` : ''
  const controls = browsing
    ? `<div class="actions">${btn('returnStudy', '回到第 ' + (a.index + 1) + ' 词 ' + icon('arrow-right'), 'primary wide')}</div>`
    : answer
    ? answer.grade === undefined ? gradeButtons(k, daily) : `<div class="actions">${btn('advance', a.index + 1 === a.items.length ? '查看结果' : '下一词 ' + icon('arrow-right'), 'primary wide')}</div>`
    : recall ? `<div class="actions">${btn('reveal', (daily ? icon('book-open', 20) : '') + '查看答案 <kbd>空格</kbd>', 'primary wide')}</div>` : ''
  return `<div class="session lesson" data-view="${preview?'preview':browsing?'past':'live'}">
    ${keepArt ? '' : readingHeader(a, index)}
    <section class="panel flash ${shown ? 'revealed' : 'questionSide'} ${visible ? 'wordSide' : 'exercise'}${daily ? ' dailyCard' : ''}">
      <div class="paper" tabindex="0" aria-label="单词卡">
        <div class="wordFace">${visible && !keepArt ? readingSky(word(k).w.length) + YajiField.trail : ''}
          ${daily ? YajiField.boat : ''}
          <div class="row"><span class="tag">${icon('sprout', 16)} ${tag}</span>
          ${!shown && recall ? btn('grade skip', '熟词跳过', 'link skipWord') : browsing ? '' : progress}
          ${visible ? star(k) : ''}</div>
          ${visible && !keepFace ? `<h1 lang="en" class="${word(k).w.length > 11 ? 'longWord' : ''}">${esc(word(k).w)}</h1>${pronunciation(k, practiceResult)}` : ''}
          ${!browsing && answer && recall ? (word(k).ex
            ? '<div class="conceal foldPair">' + btn('conceal', '收起答案', 'link') + btn('fold', icon('sprout',16) + '藏词回想', 'foldOpen') + '</div>'
            : btn('conceal', '收起答案', 'link conceal')) : ''}
        </div>
        <div class="response">${preview && !previewDefinition ? `<div class="previewPrompt">${icon('book-open',23)}<p>先想想它的意思</p>${btn('peekMeaning','查看释义','sub')}<small>学习进度保留在第 ${a.index+1} 词</small></div>` : browsing ? info(k) : answer ? feedbackText(item) + wordInfo(k, recall && answer.grade === undefined, practiceResult) : item.type === 'card' ? companion(item, daily) : front(item)}</div>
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
// A long definition can push the entire player below the fixed grades.
// Use the rendered lines so font size and sentence length both count.
function fitExampleJump() {
  const jump = main.querySelector('.dailyCard .exampleJump')
  if (!jump?.isConnected) return
  const focused = document.activeElement === jump
  jump.hidden = true
  const meter = jump.parentElement.querySelector('.sentenceMeter')
  const paper = jump.closest('.paper')
  const response = jump.closest('.response')
  const bottom = meter.getBoundingClientRect().bottom + paper.scrollTop + response.scrollTop
  jump.hidden = bottom <= paper.getBoundingClientRect().bottom
  if (focused) {
    const target = jump.hidden ? jump.parentElement.querySelector('.listenLine') : jump
    target?.focus({preventScroll:true})
  }
}
function readyQuestion(returning = false, cursor) {
  const { index } = s.session
  if (answer && s.session.mode === 'learn') fitExampleJump()
  // A correct option can itself be a longer related word. Unlike a
  // distractor, we cannot drop it. Count it only once, when it is visible.
  if (s.session.mode === 'stage' && current().type === 'choose' && !answer) {
    let changed = false
    for (const item of s.session.items.slice(index + 1)) {
      if (visibleStageHint(item, current().choices)) changed = true
    }
    if (changed) persist()
  }
  if (!answer && current().type === 'blank' &&
      exampleHints(s.session.items.slice(index + 1), current().k, true)) persist()
  if (!index && !returning && !answer && !starter && Object.hasOwn(dict,current().k) &&
      !navigator.connection?.saveData && navigator.onLine && navigator.serviceWorker?.controller) voiceIndex(s.accent).catch(() => {})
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
    const focusInput = () => {
      if (!input.isConnected || modal.open) return
      input.focus()
      const position = cursor ?? input.value.length
      input.setSelectionRange(position, position)
    }
    // Firefox closes the outgoing dialog after its fallback exit animation.
    if (modal.open) afterDialogClose.push(focusInput)
    else focusInput()
  } else focusReadingStart($('.flash'))
  if (!returning && !answer && (current().type === 'listen' || (s.autoplay && current().type === 'card')))
    play(current().k)
}
function reveal(grade, given = '') {
  if (answer || historyIndex !== null) return
  const k = current().k
  silence()
  answer = { grade, given, wasReview: Object.hasOwn(s.cards, k) }
  if (grade === undefined && current().type === 'back') current().opened = true
  // Do not mutate old backups just because they were opened. A draft
  // with no edit time needs conservative handling only on submission.
  if (s.session.draft && current().draftAt === undefined) current().draftAt = 0
  delete s.session.draft
  s.session.feedback = answer
  if (s.session.index + 1 < s.session.items.length)
    exampleHints(s.session.items.slice(s.session.index + 1), k)
  if (grade !== undefined) record(s, k, grade)
  persist()
  refreshCard(true)
  if (current().type !== 'card') {
    if (s.autoplay) play(k)
    window.scrollTo(0, 0)
  }
}
function refreshCard(revealed) {
  const accent = cardAccent()
  let interrupted
  if (current().type === 'card') {
    const content = document.createElement('template')
    content.innerHTML = study(true)
    const next = content.content
    const incoming = next.querySelector('.response')
    incoming.className = 'response cardTurn'
    const outgoing = main.querySelector('.response.cardTurn')
    // Reversing mid-turn should start at the visible pose, even when the
    // previous animation hasn't painted its first frame yet.
    if (outgoing?.getAnimations?.().length) {
      const { opacity, transform, translate } = getComputedStyle(outgoing)
      interrupted = { opacity, transform }
      incoming.style.setProperty('--turn-lift', translate)
    }
    // Keep the card, heading, pronunciation and illustration mounted while
    // changing sides. Their layout and focus targets already match this word.
    $('.flash').className = next.querySelector('.flash').className
    $('.wordFace .wordStatus').textContent = ''
    $('.wordFace .pron').dataset.playback = 'idle'
    for (const selector of ['.wordFace .row', '.response', '.actions', '.keyHelp'])
      main.querySelector(selector).replaceWith(next.querySelector(selector))
    $('.wordFace .conceal')?.remove()
    const conceal = next.querySelector('.conceal')
    if (conceal) $('.wordFace').append(conceal)
  } else {
    main.innerHTML = study()
  }
  setCardAccent(main, current().k, accent)
  focusReadingStart($('.flash'))
  if (revealed && current().type !== 'card') {
    const feedback = main.querySelector('.feedback')
    feedback?.scrollIntoView({block:'nearest',behavior:'instant'})
    // Let the compact correction fade in without a second, sideways page turn.
    if (feedback?.classList.contains('correction') &&
        matchMedia('(max-width: 420px) and (max-height: 610px)').matches) return
  }
  if (current().type === 'card') {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0)
    for (const panel of [$('.paper'), $('.wordFace')])
      if (panel.scrollTop) panel.scrollTop = 0
  }
  if (revealed && s.session.mode === 'learn') fitExampleJump()
  if (interrupted) {
    // Ease through a shallow tilt towards the new side before settling.
    tide.animate(main.querySelector('.response'), [
      interrupted,
      { transform: 'perspective(1000px) rotateY(' + (revealed ? -3 : 3) + 'deg)', offset: .65 },
      { opacity: 1, transform: 'none' },
    ], 178)
  } else tide.turn(revealed)
}
function advance(grade) {
  if (historyIndex !== null) return
  const picked = main.querySelector('[data-act="grade ' + grade + '"] small')
  const interval = picked?.firstElementChild?.textContent
  const a = s.session,
    { k } = current()
  tick(true)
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
    go('study', {timeRecorded:true})
    if (interval && [0, 1, 2].includes(grade)) {
      const feedback = document.createElement('span')
      feedback.className = 'gradeReceipt receipt' + grade
      feedback.textContent = interval
      if (picked.dataset.rating) {
        const rating = document.createElement('strong')
        rating.textContent = picked.dataset.rating
        feedback.classList.add('dailyReceipt')
        feedback.prepend(rating)
      }
      feedback.setAttribute('role', 'status')
      main.querySelector('.lesson .section').append(feedback)
      setTimeout(() => feedback.remove(), 1280)
    }
  }
}
function nextStep(mode, retryCount) {
  if (retryCount && mode !== 'retry') return ['retry', '回练这 ' + retryCount + ' 词']
  const due = countDue()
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
// A successful retype belongs to this visit. It cannot replace a first
// answer, and a resumed session has no evidence of an earlier correction.
const correctedInGroup = new WeakSet()
const helpedInGroup = item => item.hint || item.assisted
// Opening a reverse card is part of normal grading. Only an English
// flashcard can have been opened by browsing ahead.
const previewedInGroup = item => item.type === 'card' && item.opened
function checkWords(group) {
  if (s.session) return []
  const words = new Map()
  group.items.forEach((item, index) => {
    const grade = group.results[index]
    const card = s.cards[item.k]
    if (![0, 1, 2].includes(grade) || !card || card.skipped || !word(item.k)) return
    const self = item.type === 'card' || item.type === 'back'
    const reason = grade === 0 ? (correctedInGroup.has(item) ? '已订正' : self ? '不认识' : '未答对')
      : grade === 1 ? '模糊'
      : item.carried ? '草稿续答'
      : helpedInGroup(item) ? (self ? '提示后认识' : '提示后答对')
      : previewedInGroup(item) ? '预览后认识'
      : group.mode === 'retry' && (card.error || card.lastGrade === 1) ? '回练答对' : ''
    if (!reason) return
    // A migrated group may contain the same headword more than once.
    if (!words.has(item.k) || grade < words.get(item.k).grade)
      words.set(item.k, { item, grade, reason })
  })
  return [...words.values()].sort((a, b) => a.grade - b.grade)
}
// A completed group's grades are immutable. Choose drills by key, not by
// array position, and re-check the current cards before starting a new group.
function batchWords(group) {
  if (!group || s.session) return []
  const unique = new Map()
  group.items.forEach((item,i) => {
    const k = item.k, grade = group.results[i]
    if (![0,1,2,'skip'].includes(grade) || !Object.hasOwn(s.cards,k) ||
        !(Object.hasOwn(dict,k) || Object.hasOwn(s.custom,k)) || k.trim() !== k) return
    const skipped = grade === 'skip' || s.cards[k].skipped
    const rank = skipped ? 3 : grade
    if (unique.has(k) && unique.get(k).rank <= rank) return
    const self = item.type === 'card' || item.type === 'back'
    const tag = skipped ? '跳过' : grade === 0 ? (correctedInGroup.has(item) ? '已订正' : self ? '不认识' : '未答对')
      : grade === 1 ? '模糊' : item.carried ? '续答' : helpedInGroup(item) ? '用过提示'
      : previewedInGroup(item) ? '看过答案' : self ? '认识' : group.mode === 'retry' ? '回练答对' : '答对'
    unique.set(k, { k, rank, tag, weak: rank < 2 || (rank === 2 &&
      !!(item.carried || helpedInGroup(item) || previewedInGroup(item))) })
  })
  return [...unique.values()]
}
function batchDrill(group, selected) {
  const keys = batchWords(group).filter(row=>row.rank !== 3 && selected.has(row.k)).map(row=>row.k)
  if (keys.length > 1 && keys[0] === group.items.at(-1).k) keys.push(keys.shift())
  return keys.map(k => ({ k, type:'spell' }))
}
function openBatchSheet(trigger, rank) {
  if (page !== 'finish' || !report || main.inert || modal.open || !trigger?.isConnected) return
  if (s.session) return notify('已有未完成练习，请回首页继续')
  const group = report, owner = s
  const rows = batchWords(group).sort((a,b)=>Number(b.rank===rank)-Number(a.rank===rank))
  if (!rows.length) return notify('本组单词已更新')
  const eligible = rows.filter(row=>row.rank !== 3)
  const chosen = new Set(eligible.filter(row=>row.rank === rank).map(row=>row.k))
  trigger.focus({preventScroll:true})
  show(icon('notebook-pen',21)+'本组词单', `<section class="batchSheet">
    ${eligible.length ? `<div class="batchToolbar">
      <button data-pick="weak">只选待练</button>
      <button data-pick="all">全选</button>
      <button data-pick="none">清空</button>
    </div>` : ''}
    <div class="batchList" role="group" aria-label="选择要默写的词">${rows.map(({k,tag,rank},i)=>{
      const entry = word(k)
      return `<div class="batchRow" data-mark="${rank}">
        <button type="button" class="batchPick" data-row="${i}" ${rank===3?'disabled':''}>
          <span class="batchTick" aria-hidden="true">${icon('check',15)}</span>
          <span class="batchEntry">
            <span><strong lang="en">${esc(entry.w)}</strong><small>${tag}</small></span>
            <span class="batchMeaning">${esc(entry.zh)}</span>
          </span>
        </button>
        <button class="batchHear" type="button" data-hear="${i}" aria-label="听发音 ${esc(entry.w)}">${icon('volume-2',19)}</button>
      </div>`
    }).join('')}</div>
    <div class="batchFoot">
      <div class="wordStatus" role="status"></div>
      ${eligible.length ? `<button type="button" class="primary wide" data-launch></button>
      <small>答对保留原计划，拼错会提前复习</small>` : '<small>本组都已跳过，不计入默写</small>'}
    </div></section>`,'batchDialog')
  const sheet=modal.querySelector('.batchSheet')
  const prepareList = /* portable practice */ null
  if (prepareList) {
    const keys=rows.map(row=>row.k).filter(k=>Object.hasOwn(dict,k))
    const cancel=prepareList(keys,s.accent)
    if (cancel) afterDialogClose.push(cancel)
  }
  const launch=sheet.querySelector('[data-launch]')
  const controls=sheet.querySelectorAll('[data-row]')
  const buttons=sheet.querySelectorAll('[data-pick]')
  const active=()=>modal.open && !modal.inert && sheet.isConnected && !failed &&
    page==='finish' && owner===s && report===group && !s.session
  function paint() {
    if (!launch) return
    controls.forEach((b,i)=>{
      if (!b.disabled) b.setAttribute('aria-pressed',String(chosen.has(rows[i].k)))
    })
    buttons[0].disabled=!eligible.some(row=>row.weak)
    buttons[1].disabled=chosen.size===eligible.length
    buttons[2].disabled=!chosen.size
    launch.disabled=!chosen.size
    launch.innerHTML=chosen.size ? '开始默写 · '+chosen.size+' 词'+icon('arrow-right',18) : '选词后开始默写'
  }
  paint()
  sheet.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if (!button || button.disabled) return
    if (!active()) return tide.closeDialog(modal)
    const {hear,row,pick}=button.dataset
    if (hear !== undefined) {
      if (['loading','playing','buffering'].includes(button.dataset.playback)) return silence()
      play(rows[Number(hear)].k,s.accent,null,false,button)
      return
    }
    if (button === launch) {
      const items=batchDrill(group,chosen)
      if (items.length) begin('retry',items)
      else tide.closeDialog(modal)
      return
    }
    if (pick) {
      chosen.clear()
      for (const row of eligible) if (pick==='all' || (pick==='weak' && row.weak)) chosen.add(row.k)
    } else if (row !== undefined) {
      const {k}=rows[Number(row)]
      if (!chosen.delete(k)) chosen.add(k)
    }
    paint()
  })
  afterDialogClose.push(()=>{
    if (!modal.open && page==='finish' && !s.session && trigger.isConnected) trigger.focus({preventScroll:true})
  })
}


function checkList(group) {
  const count = checkWords(group).length
  if (!count) return ''
  return `<section class="groupCheck">
    <button data-act="groupCheck" aria-controls="checkPanel" aria-expanded="false">
      <b>${icon('book-open', 18)}再想一次 · ${count} 词</b><small>遮住答案自测</small>${icon('chevron-down', 17)}
    </button>
    <div id="checkPanel" hidden>
      <div role="group" aria-label="自测方式" class="checkModes">${['想释义', '想英文', '看全部'].map((label, i) =>
        `<button data-act="groupCheck ${i}" aria-pressed="false">${label}</button>`).join('')}</div>
      <small>不计分，不改复习时间</small>
      <div class="checkRows"></div>
      ${btn('recallRound', '逐词回想' + icon('arrow-right', 16), 'recallLaunch sub')}
    </div>
  </section>`
}
function checkRow({ item, reason }, mode) {
  const entry = word(item.k)
  const english = `<b lang="en">${esc(entry.w)}</b>`
  const meaning = `<span>${esc(entry.zh)}</span>`
  const tag = `<small>${reason}</small>`
  const arrow = icon('chevron-right', 16)
  if (mode === 2)
    return btn('related ' + item.k, `<span>${english}${meaning}</span>${tag}${arrow}`, 'checkFull')
  const reverse = mode === 1
  const question = reverse ? `<span>${esc(contextMeaning(entry, spellingPrompt(item.k)))}</span>` : english
  const answer = reverse ? english : meaning
  return `<details>
    <summary>${question}${tag}${icon('chevron-down', 16)}</summary>
    ${btn('related ' + item.k, answer + '<small>详情</small>' + arrow, 'checkAnswer')}
  </details>`
}
function toggleGroupCheck(button, selection) {
  if (page !== 'finish' || main.inert || !button?.isConnected || !report) return
  const box = button.closest('.groupCheck')
  const panel = box.querySelector('#checkPanel')
  const toggle = box.querySelector('[aria-expanded]')
  const rows = box.querySelector('.checkRows')
  const words = checkWords(report)
  if (!words.length || (!selection && !panel.hidden)) {
    rows.textContent = ''
    panel.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    toggle.querySelector('small').textContent = '遮住答案自测'
    if (!words.length) notify(s.session ? '已有未完成练习，请回首页继续' : '这组单词已更新')
    return
  }
  // Replacing native details on a repeated selection would hide revealed answers.
  if (selection && !panel.hidden && button.getAttribute('aria-pressed') === 'true') return
  const preferEnglish = ['spell', 'blank', 'back'].includes(words[0].item.type)
  const mode = selection ? Number(selection) : preferEnglish ? 1 : 0
  panel.querySelectorAll('button[aria-pressed]').forEach((option, index) =>
    option.setAttribute('aria-pressed', String(index === mode)))
  rows.innerHTML = words.map(row => checkRow(row, mode)).join('')
  panel.hidden = false
  toggle.setAttribute('aria-expanded', 'true')
  toggle.querySelector('small').textContent = '收起'
  // Leave a second prompt in view when space permits.
  const first = rows.firstElementChild
  if ((first.nextElementSibling || first).getBoundingClientRect().bottom > innerHeight - 100)
    toggle.scrollIntoView({ block: 'start' })
}
// A burst can land on a replacement button. Measure adjacent clicks but
// keep the original center so moving to another rating always works.
function repeatsPointer(previous, e) {
  const { x, y, time, type } = previous
  // Mouse double-clicks can straddle slow layouts. Preserve separate clicks
  // when the platform reports the second one as a fresh press.
  const limit = type !== 'touch' && e.detail > 1 ? 500 : 250
  if (type !== e.pointerType || e.timeStamp < time || e.timeStamp - time >= limit) return false
  if (Math.hypot(e.clientX - x, e.clientY - y) > (type === 'touch' ? 22 : 16)) return false
  previous.time = e.timeStamp
  return true
}
// A short, ungraded retrieval round. Keep the queue local to this opening.
function recallRound() {
  if (page !== 'finish' || main.inert || !report || s.session || modal.open) return
  const queue = checkWords(report).map(({item}) => ({key: item.k, again: false}))
  if (!queue.length) return
  const total = queue.length
  if (queue[0].key === report.items.at(-1).k) queue.push(queue.shift())
  const missed = []
  let settled = 0
  show(YajiField.boat + '逐词回想', '<section class="recallTurn"></section>', 'recallDialog')
  const box = modal.querySelector('.recallTurn')
  let lastPointer
  function draw(revealed = false) {
    const { key, again } = queue[0]
    const entry = word(key)
    if (!entry) return tide.closeDialog(modal)
    const cue = contextCue(entry, spellingVariants)
    let label = '想英文'
    let prompt = `<p>${esc(contextMeaning(entry, spellingPrompt(key)))}</p>`
    if (cue && !again) {
      label = '补全例句'
      prompt = `<p lang="en">${esc(cue.before)}<mark>${revealed ? esc(cue.form) : '____'}</mark>${esc(cue.after)}</p>
        <div>${esc(cue.zh)}</div>`
    } else if (again && !cue) {
      label = '想释义'
      prompt = `<p lang="en">${esc(entry.w)}</p>`
    }
    const answer = `<div class="recallSolution"><strong lang="en">${esc(entry.w)}</strong><div>${esc(entry.zh)}</div></div>`
    const controls = revealed
      ? `<button class="sub" data-recall="miss">${again ? '还没想起' : '再来一次'}</button>
         <button class="primary" data-recall="got">想起来了</button>`
      : '<button class="primary" data-recall="show">核对答案</button>'
    box.innerHTML = `<div class="recallTrack"><b>${again ? '再想 · ' : ''}${label}</b>
      <small>完成 ${settled} / ${total} 词</small></div>
      ${bar(settled, total)}<div class="recallPrompt">${prompt}</div>
      ${revealed ? answer : ''}
      <div class="recallButtons">${controls}</div><small>不计分，不改复习时间</small>`
    modal.scrollTop = 0
    focusReadingStart(box)
  }
  box.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button || !modal.open || !box.isConnected) return
    // The final return button also replaces a rating and bubbles to document.
    if (event.detail && lastPointer && repeatsPointer(lastPointer, event)) {
      event.preventDefault()
      event.stopPropagation()
      focusReadingStart(box)
      return
    }
    const action = button.dataset.recall
    if (!action || !queue.length) return
    if (s.session || !word(queue[0].key)) return tide.closeDialog(modal)
    lastPointer = event.detail ? {
      x: event.clientX, y: event.clientY, time: event.timeStamp, type: event.pointerType,
    } : undefined
    if (action === 'show') return draw(true)
    const turn = queue.shift()
    if (action === 'miss' && !turn.again) {
      // Leave up to two intervening questions, with just one retry per word.
      queue.splice(2, 0, {key: turn.key, again: true})
    } else {
      settled++
      if (action === 'miss') missed.push(word(turn.key).w)
    }
    if (queue.length) return draw()
    box.innerHTML = `<h3>回想完 ${total} 个词</h3>${bar(total, total)}
      ${missed.length ? `<p>还没想起</p><p lang="en">${missed.map(esc).join(' · ')}</p>` : '<p>这一轮都想起来了</p>'}
      <small>下次复习仍按原计划</small>${btn('close', '回到本组', 'primary wide')}`
    modal.scrollTop = 0
    focusReadingStart(box)
  })
  draw()
}
// Same-session spelling is an optional drill, never a new due test.
function recapKeys(group, all = false) {
  if (group.mode !== 'learn') return []
  const buckets = [[],[],[]]
  const seen = new Set()
  group.items.forEach((it, i) => {
    const result = group.results[i], key = it.k
    if (![0,1,2].includes(result) || seen.has(key) ||
        !(Object.hasOwn(dict, key) || Object.hasOwn(s.custom, key)) ||
        !Object.hasOwn(s.cards, key) || s.cards[key].skipped || key.trim() !== key) return
    seen.add(key)
    buckets[result < 2 ? 0 : it.hint || it.assisted || it.opened ? 1 : 2].push(key)
  })
  const selected = all ? buckets.flat() : buckets.flat().slice(0,3)
  if (selected.length > 1 && selected[0] === group.items.at(-1).k) selected.push(selected.shift())
  return selected
}
function recapButton(group) {
  const total = recapKeys(group, true).length
  if (!total) return ''
  const n = Math.min(total, 3)
  const extra = total > n ? btn('recap all', '整组默写 ' + total + ' 词', 'recapAll') : ''
  return '<div class="recapPractice">' +
    '<div class="recapActions">' + btn('recap', icon('notebook-pen', 19) +
      '<span>趁热拼 ' + n + ' 词</span>', 'recapEntry') + extra + '</div>' +
    '<small>答对保留原计划，拼错会提前复习</small></div>'
}
// The twig tracks new words only. Drills and reviews keep their own counts.
// Decorative milestones round down, while the printed numerator stays exact.
function sprigArt(done, goal) {
  const amount = Math.min(1, done / goal)
  const milestones = [[31,26],[58,21],[84,22],[111,26]]
  const leaves = milestones.map(([x,y],i) => {
    const open = done * 5 >= goal * (i + 1)
    return `<g transform="translate(${x} ${y}) scale(1 ${i % 2 ? -1 : 1})">
      <g class="sprigPair${open ? ' sprigOn' : ''}" style="--step:${i}">
        <path d="M0 0 Q-6 -14 -21 -13 Q-18 2 0 0 Z"/>
        <path d="M0 0 Q-12 0 -13 12 Q-1 13 0 0 Z"/>
        <path class="sprigVein" d="M-13 -8 Q-6 -6 0 0 L-8 7"/>
      </g></g>`
  }).join('')
  const path='M4 24 Q24 29 44 24 T94 24 T141 22'
  return `<svg class="sprigArt" viewBox="0 0 160 46" aria-hidden="true" focusable="false">
    <path d="${path}" opacity=".24" stroke-width="4"/>
    ${amount ? `<path d="${path}" pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="${100 - amount * 100}" stroke-width="4" class="sprigStem"/>` : ''}
    ${leaves}
    <g transform="translate(139 21)">
      <g class="sprigFlower${amount === 1 ? ' sprigOn' : ''}" style="--step:4">
        <path d="M-6 -9 C-8 -22 8 -22 6 -9 C18 -15 23 0 11 3 C21 13 7 21 0 11 C-7 21 -21 13 -11 3 C-23 0 -18 -15 -6 -9Z"/>
        <circle cx="0" cy="0" r="6"/>
      </g>
    </g></svg>`
}
function sprigBadge(done, goal, finishPage = false) {
  const label = done >= goal ? '新词目标达成' : '今日新学'
  const number = `<b>${done > 9999 ? '9999+' : done}<span> / ${goal}</span></b>`
  return btn('sprig', (finishPage ? `<span>${label}</span>` : '') + sprigArt(done, goal) + number,
    'sprigBadge' + (finishPage ? ' sprigResult' : ''), '今日新学 ' + done + ' 词，目标 ' + goal + ' 词，查看今日进度')
}
function sprigDetail() {
  const now = Date.now(), date = day(0, now), today = s.days[date] || {}
  const done = today.new || 0, goal = s.goal
  const left = Math.max(0, goal - done)
  const room = left ? fresh().length : 0
  const due = countDue(now)
  const later = Object.values(s.cards).filter(c => !c.skipped && c.due > now && day(0,c.due) === date).length
  const gap = left ? Math.ceil((Math.floor(done * 5 / goal) + 1) * goal / 5) - done : 0
  const tip = !left ? '今天的新词目标达成，花开啦！'
    : !room ? '这本词书没有新词了，换一本或添加单词吧。'
    : room < left ? '这本词书还可新学 ' + room + ' 词，之后可换书继续。'
    : '再学 ' + gap + ' 个新词，' + (gap === left ? '花就开了。' : '点亮新叶。')
  show('今日进度', `<section class="sprigCard">
    <div>新学 <strong>${done}</strong> / ${goal} 词</div>
    ${sprigArt(done, goal)}
    <b>${tip}</b>
    <small>只按今天新学的单词点亮，换书后继续累计。</small>
    </section>
    <div class="sprigReview"><b>到期复习</b><span>已复习 ${today.review || 0} 词</span>
    <span>当前待复习 ${due} 词</span><span>今天稍后到期 ${later} 词</span></div>
    ${btn('go stats', '查看学习统计' + icon('arrow-right',17), 'sub wide')}`, 'sprigDialog')
}
function finish() {
  const { mode, items, results } = report
  const wrong = results.filter((x) => x === 0).length
  const good = results.filter((x) => x === 2).length
  const skips = results.filter((x) => x === 'skip').length
  const unclear = results.filter((x) => x === 1).length
  const retry = reviewItems()
  const optionalRetry = mode === 'retry' && retry.length > 0
  const message = optionalRetry ? '看一遍例句，等到期再试这 ' + retry.length + ' 个词'
    : skips && skips < results.length ? '已答 ' + (results.length - skips) + ' 词，跳过不计分'
    : mode === 'learn' && retry.length ? ''
    : retry.length ? '先练' + (wrong && unclear ? '错词和模糊词' : wrong ? '错词' : '模糊词')
    : '连续学习 ' + streak(s.days) + ' 天'
  const [action, label] = nextStep(mode, retry.length)
  const learned = s.days[day()]?.new || 0
  const goalMet = learned >= s.goal
  const first = mode === 'learn'
  const selfRated = (item) => ['card', 'back'].includes(item.type)
  const typed = (item) => ['spell', 'blank'].includes(item.type)
  const unaided = item => !helpedInGroup(item) && !item.carried && !previewedInGroup(item)
  const summary = (title, matches) => {
    const indices = items.map((_, i) => i).filter((i) => [0, 1, 2].includes(results[i]) && matches(items[i]))
    if (!indices.length) return ''
    const count = indices.filter((i) => results[i] === 2).length
    return `<b>${title} <em>${count} / ${indices.length}</em></b>`
  }
  const headlines = [
    summary(first ? '初次认识' : '自评认识', (i) => selfRated(i) && unaided(i)),
    summary('预览后认识', (i) => previewedInGroup(i) && !helpedInGroup(i) && !i.carried),
    summary(mode === 'retry' ? '当场回练' : '独立答对', (i) => typed(i) && unaided(i) && !i.dueTest),
    summary('选择答对', (i) => !selfRated(i) && !typed(i) && unaided(i) && !i.dueTest),
    summary('到期独立答对', (i) => i.dueTest && unaided(i)),
    summary(first && items.every(selfRated) ? '提示后认识' : '提示后认识或答对', (i) => helpedInGroup(i) && !i.carried),
    summary('草稿续答', (i) => i.carried),
  ].join('')
  const strip = [
    ['known', items.every(selfRated) ? '认识' : mode === 'retry' ? '回练答对' : '首答正确', good],
    ['unclear', '模糊', unclear],
    ['wrong', items.every(selfRated) ? '不认识' : mode === 'retry' ? '未答对' : '首答未对', wrong],
    ['skipped', '跳过', skips],
  ]
  return `<section class="session panel finish ${goalMet ? 'celebrate' : ''}" data-mode="${esc(mode)}">
    <div class="finishScene">
      <svg class="finishSky" viewBox="0 0 134 62" aria-hidden="true">
        <g class="yj-sun">
          <circle cx="41" cy="30" r="23" fill="#fff9da" opacity=".42"/>
          <circle cx="41" cy="30" r="16" fill="#ffe198"/>
          <path fill="#fffdf1" d="M9 43Q10 37 18 38C20 27 36 28 38 39Q50 37 50 44Q28 46 9 43Z"/>
          <path fill="none" stroke="#508d87" stroke-width="2" stroke-linecap="round" d="M81 26Q88 26 91 32Q93 24 102 23M110 15Q115 15 117 19Q119 14 124 14"/>
        </g>
        <g class="yj-moon" fill="var(--fd-glow)">
          <path d="M43 13A17 17 0 1 0 58 35Q37 38 43 13Z"/>
          <path d="M15 18l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM94 30l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>
          <circle cx="75" cy="17" r="1.6"/><circle cx="119" cy="24" r="1"/>
        </g>
      </svg>
      ${YajiField.voyage}
      ${YajiBuddy.tucked ? '' : `<button class="trophy yj-finish" type="button" data-act="greet" aria-label="和小兔击掌" aria-expanded="false">
        ${YajiBuddy.draw('finish')}<span role="status" hidden>击掌！</span>
      </button>`}
      <div>
        <h1>${first ? (goalMet ? '今日目标达成' : '这组学完了') : modes[mode] + '完成'}</h1>
        <div class="headlines">${headlines || '本组全部标为熟词'}</div>
      </div>
    </div>
    ${results.length <= 30 ? `<div class="resultTrail sprigTrail" aria-hidden="true">${results.map((grade, i) => `<i class="result-${grade}" style="--beat:${i}"></i>`).join('')}</div>` : ''}
    <div class="scoreStrip pickScores" role="group" aria-label="点成绩选词默写">${strip.map(([style, name, value], i) => value ?
      `<button type="button" class="${style}" data-act="pickReview ${[2,1,0,3][i]}" aria-haspopup="dialog" aria-label="${name} ${value}，查看本组词单">
        <b>${value}</b><small>${name}${icon('chevron-right',14)}</small></button>` : '').join('')}</div>
    ${message ? `<p>${message}${mode === 'retry' ? ' · 提前答对保留原复习时间' : ''}</p>` : ''}
    <div class="inline">${btn('go home', '回到首页', 'sub')}${btn(action, label + icon('arrow-right', 18), 'primary')}</div>
    ${optionalRetry ? btn('retry', '现在再练这 ' + retry.length + ' 个词', 'link') : ''}
    ${checkList(report)}
    ${recapButton(report)}
    ${sprigBadge(learned, s.goal, true)}
    ${upcoming()}
  </section>`
}
let monthOffset = 0
let trend = 'answers'

function monthGrid() {
  const { title, active, cells } = calendarMonth()
  return `<div class="row"><h2>学习日历</h2>
      <small class="monthCount">打卡 <b>${active}</b> 天</small></div>
    <div class="monthNav">${ib('month -1', 'arrow-left', '上个月')}
      <button data-act="month 0" title="返回本月" aria-label="返回本月" aria-describedby="monthTitle">
        <span id="monthTitle" role="status">${title}</span>${icon('refresh-cw', 14)}</button>
      ${ib('month 1', 'arrow-right', '下个月')}</div>
    <div class="monthWeek" aria-hidden="true">${Array.from('一二三四五六日', label => '<small>' + label + '</small>').join('')}</div>
    <div class="heat" role="group" aria-label="用方向键选日期，翻页键切月，回车查看明细">${cells}</div>
    <small class="monthKey">
      <span><i class="heat0"></i>0</span><span><i class="heat1"></i>1–9</span>
      <span><i class="heat2"></i>10–29</span><span><i class="heat3"></i>30+ 次</span>
      <span><i class="dueMark"></i>待复习</span>
    </small>`
}

function calendarMonth() {
  const now = new Date()
  const first = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1)
  const next = new Date(first.getFullYear(), first.getMonth() + 1, 1).getTime()
  const length = new Date(next - 1).getDate()
  const offset = (first.getDay() + 6) % 7
  const today = day(0, now)
  const dueDates = new Set()
  if (next > now) {
    const start = first.getTime()
    const cutoff = now.getTime()
    for (const card of Object.values(s.cards)) {
      if (!card.skipped && card.due > cutoff && card.due >= start && card.due < next)
        dueDates.add(day(0, card.due))
    }
  }
  let active = 0
  const cells = Array.from({ length }, (_, i) => {
    const date = day(i, first)
    const d = s.days[date]
    const count = d?.answers || d?.new || 0
    if (count) active++
    const shade = !count ? 0 : count < 10 ? 1 : count < 30 ? 2 : 3
    const current = date === today
    const due = dueDates.has(date)
    const activity = d?.new && !d.answers ? '新学 ' + count + ' 词' : '练习 ' + count + ' 次'
    const label = date + ' 周' + '一二三四五六日'[(offset + i) % 7] +
      (date > today ? '' : '，' + (d ? activity : '没有学习记录')) + (due ? '，有待复习的词' : '') +
      (date > today ? '，查看到期复习' : '，查看当天明细')
    return `<button class="${date > today ? 'future' : 'heat' + shade}${current ? ' currentDay' : ''}"
      data-act="day ${date}" aria-label="${label}" title="${label}" aria-haspopup="dialog"
      tabindex="${current || (monthOffset !== 0 && !i) ? 0 : -1}" ${current ? 'aria-current="date"' : ''}>
      ${i + 1}${due ? '<i class="dueMark"></i>' : ''}</button>`
  }).join('')
  return {
    title: first.getFullYear() + '年' + (first.getMonth() + 1) + '月',
    active,
    cells: '<i></i>'.repeat(offset) + cells,
  }
}

function switchMonth(panel, offset) {
  const direction = Math.sign(offset - monthOffset)
  monthOffset = offset
  const { title, active, cells } = calendarMonth()
  panel.querySelector('.monthNav span').textContent = title
  panel.querySelector('.monthCount b').textContent = active
  const grid = panel.querySelector('.heat')
  grid.innerHTML = cells
  if (!direction) return
  tide.animate(panel.querySelector('.monthNav span'), [
    { opacity: .6, translate: direction * 8 + 'px 0' },
    { opacity: 1, translate: 'none' },
  ], 180)
  tide.animate(grid, [
    { opacity: .6, translate: direction * 14 + 'px 0' },
    { opacity: 1, translate: 'none' },
  ], 260)
  tide.animate(panel.querySelector('.monthCount b'), [
    { translate:'0 3px', opacity:.6 }, { translate:'none', opacity:1 },
  ], 180, 60)
}

// Leave vertical scrolling and pinch zoom to the browser. A committed swipe
// replaces the cells, so the release must not click a date in the new month.
function connectCalendar(panel) {
  panel.addEventListener('keydown', navigateCalendar)
  const grid = panel.querySelector('.heat')
  let start
  function reset() {
    start = null
    grid.style.removeProperty('--monthPull')
    grid.classList.remove('pulling')
  }
  grid.addEventListener('touchstart', e => {
    reset()
    if (e.touches.length === 1) start = e.touches[0]
  }, { passive:true })
  grid.addEventListener('touchmove', e => {
    if (!start) return
    const dx = e.touches[0].clientX - start.clientX
    const dy = e.touches[0].clientY - start.clientY
    if (Math.abs(dy) > Math.max(8, Math.abs(dx))) return reset()
    if (Math.abs(dx) < 8 && !grid.classList.contains('pulling')) return
    grid.classList.add('pulling')
    if (!reduceMotion.matches) grid.style.setProperty('--monthPull', Math.max(-10, Math.min(10, dx / 7)) + 'px')
  }, { passive:true })
  grid.addEventListener('touchcancel', reset)
  grid.addEventListener('touchend', e => {
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.clientX
    const dy = e.changedTouches[0].clientY - start.clientY
    reset()
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (e.cancelable) e.preventDefault()
    switchMonth(panel, monthOffset - Math.sign(dx))
  }, { passive:false })
}

function calendarCursor(button) {
  const grid = button.parentElement
  grid.querySelector('[tabindex="0"]').tabIndex = -1
  button.tabIndex = 0
}

function navigateCalendar(e) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing || !e.target.matches('.heat button')) return
  const index = Number(e.target.dataset.act.slice(-2)) - 1
  const panel = e.currentTarget
  let days = panel.querySelectorAll('.heat button')
  const targets = {
    ArrowLeft: index - 1, ArrowRight: index + 1, ArrowUp: index - 7, ArrowDown: index + 7,
    Home: 0, End: days.length - 1, PageUp: index, PageDown: index,
  }
  if (!Object.hasOwn(targets, e.key)) return
  e.preventDefault()
  let target = targets[e.key]
  const previous = e.key === 'PageUp' || target < 0
  if (previous || e.key === 'PageDown' || target >= days.length) {
    // Arrow keys carry into the adjacent month. Page keys clamp at its last day.
    if (target >= days.length) target -= days.length
    switchMonth(panel, monthOffset + (previous ? -1 : 1))
    days = panel.querySelectorAll('.heat button')
    if (target < 0) target += days.length
    target = Math.min(target, days.length - 1)
  }
  calendarCursor(days[target])
  days[target].focus()
}

function graph(dates, values, unit, ceiling = Math.max(1, ...values), plan = false) {
  return `<div class="graph">${dates
    .map((date, i) => {
      const value = values[i]
      const label = value === null ? '—' : value + unit
      const stamp = date === day() ? '今天' : date.slice(-5).replace('-', '/')
      return btn(
        (plan ? 'reviewPlan ' : 'day ') + date,
        `<b>${label}</b><i style="height:${(value / ceiling) * 93}px"></i>${graphDate(date, stamp)}`,
        value ? '' : 'noValue',
        date + ' · ' + label + (plan ? ' 词将到期，查看清单' : ''),
      )
    })
    .join('')}</div>`
}

function graphDate(date, stamp) {
  const compact = stamp === '今天' ? '今' : date.slice(-2)
  return `<small class="fullDate">${stamp}</small><small class="shortDate">${compact}</small>`
}

function trendGraph(previous = false) {
  const now = Date.now()
  const titles = { answers:'次数', accuracy:'通过率', minutes:'时长' }
  const duration = sec => sec < 60 ? sec + ' 秒' :
    Math.floor(sec / 60) + ' 分' + (sec % 60 ? ' ' + sec % 60 + ' 秒' : '')
  const value = d => !d ? null : trend === 'accuracy' ?
    d.answers ? d.correct / d.answers * 100 : null : d[trend === 'answers' ? 'answers' : 'seconds']
  const full = n => n === null ? '—' : trend === 'accuracy' ? (Math.round(n * 10) / 10) + '%' :
    trend === 'minutes' ? duration(n) : fmt(n) + ' 次'
  const shortDate = date => date.slice(-5).replace('-', '/')
  // Missing days have no measurement. Sum raw seconds and attempts first.
  const weeks = [0, -7].map(offset => {
    const dates = Array.from({length:7}, (_, i) => day(offset + i - 6, now))
    const records = dates.map(date => s.days[date])
    const totals = { answers:0, correct:0, seconds:0 }
    let count = 0
    for (const d of records) if (d) {
      count++
      for (const field of Object.keys(totals)) totals[field] += d[field]
    }
    const overflow = trend === 'minutes' ? !Number.isSafeInteger(totals.seconds) : !Number.isSafeInteger(totals.answers)
    const score = count && !overflow ? value(totals) : null
    const caption = overflow ? '累计值超限' : !count ? '无记录' : trend === 'accuracy' ?
      totals.answers ? fmt(totals.correct) + ' / ' + fmt(totals.answers) + ' 次' : '暂无作答' :
      count + ' 天有记录'
    return {dates, records, count, score, caption, values:records.map(value)}
  })
  const [recent, earlier] = weeks
  function comparison() {
    const diff = recent.score - earlier.score
    if (diff === 0) return '近 7 天与前 7 天持平'
    const amount = Math.abs(diff)
    if (trend === 'accuracy') {
      const points = amount < .05 ? '不足 0.1' : String(Math.round(amount * 10) / 10)
      return '近 7 天' + (diff > 0 ? '提高' : '下降') + ' ' + points + ' 个百分点'
    }
    return '近 7 天' + (diff > 0 ? '多' : '少') + (trend === 'minutes' ? '学 ' : '练 ') + full(amount)
  }
  const selected = previous ? 1 : 0
  const shown = weeks[selected]
  const comparable = weeks.every(w => w.score !== null)
  const noHistory = weeks.every(w => !w.count)
  const max = trend === 'accuracy' ? 100 : Math.max(1, ...recent.values, ...earlier.values)
  const short = n => {
    if (n === null) return '—'
    if (trend === 'accuracy') return Math.round(n) + '%'
    if (trend === 'minutes') {
      if (n < 60) return n + '秒'
      return n < 6000 ? +(n / 60).toFixed(1) + '分' : Math.round(n / 60) + '分'
    }
    return String(n)
  }
  const header = Object.entries(titles).map(([k, label]) =>
    `<button class="${trend===k?'chosen':''}" data-act="trend ${k}" aria-pressed="${trend===k}">${label}</button>`
  ).join('')
  const choices = weeks.map(({score,dates,caption}, i) => {
    const period = i ? '前 7 天' : '近 7 天'
    const range = shortDate(dates[0]) + ' – ' + shortDate(dates[6])
    const summary = score === null ? caption : full(score) + '，' + caption
    return `<button data-act="weekView ${i}" aria-pressed="${selected===i}"
        aria-label="${period}，${range}，${summary}" title="${summary}">
      <span>${period}</span>
      ${score === null ? `<strong>${noHistory ? '—' : caption}</strong>` : `<b>${full(score)}</b>`}
      <small>${range}</small>
    </button>`
  }).join('')
  const bars = shown.dates.map((date, i) => {
    const stamp = date === recent.dates[6] ? '今天' : shortDate(date)
    const n = shown.values[i]
    const label = n === null ? shown.records[i] ? '暂无作答' : '无记录' : full(n)
    const columns = weeks.map(w => {
      const v = w.values[i]
      const when = w.dates[i]
      const text = v === null ? w.records[i] ? '暂无作答' : '无记录' : full(v)
      const weekDay = '日一二三四五六'[new Date(when + 'T12:00').getDay()]
      return `<i data-date="${when}" data-stamp="${shortDate(when)} 周${weekDay}" data-value="${text}" class="${v === null ? 'atBase missing' : v ? '' : 'atBase'}" style="height:${v ? (v/max)*100 : 0}%"></i>`
    }).join('')
    const val = !shown.records[i] ? '' : n === null ? '未答' : short(n)
    return btn('day ' + date, `<b${val.length>4?' class="narrow"':''}>${val}</b><span aria-hidden="true">${columns}</span>${graphDate(date, stamp)}`,
      shown.records[i] ? '' : 'blankDay', date + ' · ' + label + '，查看当天明细')
  }).join('')
  return `<div class="row" data-week-day="${recent.dates[6]}"><h2>周回顾</h2>
      <div class="trendTabs" role="group" aria-label="回顾指标" style="--selectedTab:${Object.keys(titles).indexOf(trend)}">${header}</div></div>
    <div class="weekSwitch" role="group" aria-label="选择要查看的时段">${choices}</div>
    ${comparable || noHistory || (trend === 'accuracy' && shown.score !== null) ? `<div class="weekReading">
      <span role="status">${comparable ? comparison() : ''}</span><small>${shown.caption}</small></div>` : ''}
    <div class="graph weekBars" role="group" aria-label="${previous ? '前' : '近'} 7 天${titles[trend]}，按日期对比，可用左右方向键" data-period="${selected}">${bars}</div>
    <div class="weekPair" role="group" aria-label="横滑对比，点按查看明细">
      <span role="status" aria-atomic="true"></span>
      ${weeks.map(w => `<button type="button"${w.count ? '' : ' data-empty'}><time></time><b></b>${icon('chevron-right',15)}</button>`).join('')}
    </div>`
}

// Keep the inspected weekday steady. Only a metric change alters bar heights.
function switchWeekGraph(panel, action, previous) {
  const graph = panel.querySelector('.weekBars')
  const column = Number(graph.dataset.column)
  const tabs = Array.from(panel.querySelectorAll('.trendTabs button'))
  const offset = tabs.findIndex(tab => tab.classList.contains('chosen')) -
    tabs.findIndex(tab => tab.dataset.act === 'trend ' + trend)
  const heights = offset && !reduceMotion.matches
    ? Array.from(graph.querySelectorAll('i'), bar => bar.getBoundingClientRect().height)
    : null
  panel.innerHTML = trendGraph(previous)
  const next = panel.querySelector('.weekBars')
  next.dataset.change = offset ? 'metric' : 'period'
  if (heights) {
    next.querySelectorAll('i').forEach((bar, i) => bar.style.setProperty('--oldHeight', heights[i] + 'px'))
    panel.querySelector('.trendTabs').style.setProperty('--tabShift', offset)
  }
  connectWeekGraph(panel, column)
  panel.querySelector('[data-act="' + action + '"]')?.focus({ preventScroll:true })
}

// Keep the comparison local to the mounted graph. Neither a transient drag
// nor the currently inspected day belongs to the learner's saved record.
function connectWeekGraph(root, initial = 6) {
  const graph = root.querySelector('.weekBars')
  if (!graph) return
  const days = Array.from(graph.querySelectorAll('button'))
  // Minimum font preferences can make even a two-digit percentage wider
  // than one column. In that case give the selected value the entire row.
  function fitValues() {
    const crowded = days.some(button => {
      const value = button.querySelector('b')
      return value.scrollWidth > Math.min(button.clientWidth, value.clientWidth)
    })
    graph.classList.toggle('singleValue', crowded)
  }
  fitValues()
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitValues).observe(graph)
  const comparison = graph.nextElementSibling
  const cards = comparison.querySelectorAll('button')
  const status = comparison.querySelector('[role=status]')
  let pointer, swallow = false
  function inspect(index) {
    if (graph.dataset.column === String(index)) return
    graph.dataset.column = index
    graph.style.setProperty('--column', index)
    days.forEach((button,i) => button.classList.toggle('inspectDay', i === index))
    const slots = days[index].querySelectorAll('i')
    const labels = []
    slots.forEach(({dataset:{date, value, stamp}}, i) => {
      const button = cards[i]
      const label = date + ' · ' + value
      button.dataset.act = 'day ' + date
      button.querySelector('time').dateTime = date
      button.querySelector('time').textContent = stamp
      button.querySelector('b').textContent = button.hasAttribute('data-empty') ? '—' : value
      button.setAttribute('aria-label', label + '，查看当天明细')
      labels.push(label)
    })
    status.textContent = labels.join('，')
  }
  inspect(initial)
  const at = e => days.indexOf(e.target.closest('button'))
  graph.addEventListener('focusin', e => {
    const i = at(e)
    if (i !== -1 && !pointer) inspect(i)
  })
  graph.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return
    const i = at(e)
    if (i < 0) return
    if (e.key === 'Escape' && pointer) {
      e.preventDefault()
      cancel()
      return
    }
    if (pointer) return
    const next = {ArrowLeft:Math.max(0,i-1), ArrowRight:Math.min(6,i+1), Home:0, End:6}
    if (!Object.hasOwn(next,e.key)) return
    e.preventDefault()
    const n = next[e.key]
    inspect(n)
    days[n].focus({preventScroll:true})
  })
  graph.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    swallow = false
    const i = at(e)
    if (i < 0) return
    pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, start:+graph.dataset.column, axis:'', i}
    inspect(i)
    // Capture on the day rather than the group so a plain tap retains
    // its native click and focus. Browsers cancel this on vertical scroll.
    try { days[i].setPointerCapture(e.pointerId) } catch {}
  })
  function move(e) {
    if (!pointer || e.pointerId !== pointer.id) return
    if (!pointer.axis) {
      const dx = Math.abs(pointer.x - e.clientX)
      const dy = Math.abs(pointer.y - e.clientY)
      if (Math.max(dx,dy) < 7) return
      pointer.axis = dx > dy ? 'x' : 'y'
      swallow = true
      if (pointer.axis === 'x') graph.classList.add('scrubbing')
    }
    if (pointer.axis !== 'x') return inspect(pointer.start)
    const r = graph.getBoundingClientRect()
    if (r.width) inspect(Math.max(0,Math.min(6,Math.floor(7*(e.clientX-r.left)/r.width))))
  }
  function cancel() {
    if (!pointer) return
    const {start,id,i} = pointer
    pointer = null
    swallow = true
    inspect(start)
    graph.classList.remove('scrubbing')
    if (days[i].hasPointerCapture?.(id)) days[i].releasePointerCapture(id)
  }
  graph.addEventListener('pointermove', move)
  graph.addEventListener('pointerup', e => {
    if (!pointer || e.pointerId !== pointer.id) return
    move(e)
    const {axis,i} = pointer
    pointer = null
    graph.classList.remove('scrubbing')
    if (!axis) inspect(i)
    if (axis === 'x' && graph.contains(document.activeElement))
      days[+graph.dataset.column].focus({preventScroll:true})
  })
  for (const type of ['pointercancel','lostpointercapture']) graph.addEventListener(type, e => {
    if (pointer?.id === e.pointerId) cancel()
  })
  graph.addEventListener('click', e => {
    if (!swallow || !e.detail) return
    e.preventDefault()
    e.stopPropagation()
    swallow = false
  },true)
}

function refreshTrendDate() {
  const panel = main.querySelector('.trends')
  if (!panel || panel.querySelector('[data-week-day]')?.dataset.weekDay === day(0, Date.now())) return
  const active = panel.contains(document.activeElement) && document.activeElement.dataset.act
  const previous = panel.querySelector('.weekBars')?.dataset.period === '1'
  panel.innerHTML = trendGraph(previous)
  connectWeekGraph(panel)
  if (active) (panel.querySelector('[data-act="' + active + '"]') || panel.querySelector('.trendTabs .chosen'))?.focus({preventScroll:true})
}

// Calendar dates are local. A deadline exactly at the cutoff belongs to
// "due", never to a future bar. Do not sort or edit the session's queue.
function reviewPlanKeys(bucket, now) {
  return Object.keys(s.cards).filter(k => {
    const c = s.cards[k]
    return !c.skipped && (bucket === 'due' ? c.due <= now : c.due > now && day(0, c.due) === bucket)
  }).sort((a, b) => s.cards[a].due - s.cards[b].due)
}

function showReviewPlan(bucket) {
  const now = Date.now(), today = day(0, now)
  const keys = reviewPlanKeys(bucket, now)
  const due = bucket === 'due'
  const year = bucket.slice(0,4) === today.slice(0,4) ? '' : bucket.slice(0,4) + ' 年 '
  const title = due ? '已到期' : bucket === today ? '今天稍后' : year + bucket.slice(5).replace('-', ' 月 ') + ' 日到期'
  const clock = t => {
    const dt = new Date(t)
    return String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0')
  }
  const size = 12
  // Even the headword can give away a queued spelling answer. Keep those
  // rows anonymous, without recording a hint or changing the saved draft.
  const covered = reviewAnswerGuard()
  const caption = due ? '含之前未复习的词' : '预计到期时间'
  const empty = due ? '目前没有到期词' : bucket === today ? '今天稍后没有新到期的词' : '这天没有待复习的词'
  show(title + ' · ' + fmt(keys.length) + ' 词',
    `<div class="planScroll" tabindex="0" role="region" aria-label="复习清单">
      <p class="planInfo">${icon('clock-3', 15)}${caption} · 截至 ${clock(now)}</p>
      <div class="planRows"></div>
    </div>
    ${keys.length > size ? `<div class="planPager">
      <button type="button" aria-label="上一页">${icon('arrow-left',16)}上页</button>
      <span role="status" aria-live="polite"></span>
      <button type="button" aria-label="下一页">下页${icon('arrow-right',16)}</button>
    </div>` : ''}`, 'reviewPlanDialog')
  const scroll = modal.querySelector('.planScroll')
  const rows = scroll.querySelector('.planRows')
  const pager = modal.querySelector('.planPager')
  let start = 0
  function draw(offset) {
    if (offset < 0 || (offset && offset >= keys.length)) return
    start = offset
    const batch = keys.slice(start, start + size)
    rows.innerHTML = batch.map((key, i) => {
      const t = s.cards[key].due, date = day(0, t)
      const label = due && date !== today
        ? (date.slice(0,4) === today.slice(0,4) ? '' : date.slice(0,4) + '<br>') + date.slice(5).replace('-', '/')
        : clock(t)
      const time = `<time datetime="${new Date(t).toISOString()}" aria-label="${date} ${clock(t)}">${label}</time>`
      if (covered(key, word(key).zh)) return `<div class="planLocked">${time}<span>本组待答词 · 答完可查看</span></div>`
      return `<button type="button" class="planItem" aria-expanded="false" aria-controls="planMeaning${i}" data-row="${i}">
        ${time}<b lang="en">${esc(word(key).w)}</b><small>释义${icon('chevron-down',14)}</small>
      </button><p class="planMeaning" id="planMeaning${i}" hidden></p>`
    }).join('') || `<p class="planEmpty">${empty}</p>`
    scroll.scrollTop = 0
    if (pager) {
      pager.firstElementChild.setAttribute('aria-disabled', String(!start))
      pager.lastElementChild.setAttribute('aria-disabled', String(start + size >= keys.length))
      pager.querySelector('span').textContent = (start + 1) + '–' + (start + batch.length) + ' / ' + keys.length
    }
  }
  rows.onclick = e => {
    const button = e.target.closest('.planItem')
    if (!button || !rows.contains(button)) return
    const meaning = button.nextElementSibling
    const open = meaning.hidden
    meaning.textContent = open ? word(keys[start + Number(button.dataset.row)]).zh : ''
    meaning.hidden = !open
    button.setAttribute('aria-expanded', String(open))
    if (open) {
      const lower = meaning.getBoundingClientRect().bottom - scroll.getBoundingClientRect().bottom
      const spare = button.getBoundingClientRect().top - scroll.getBoundingClientRect().top
      if (lower > 0 && spare > 0) scroll.scrollBy(0, Math.min(lower, spare))
    }
  }
  draw(0)
  if (pager) {
    pager.firstElementChild.onclick = () => draw(start - size)
    pager.lastElementChild.onclick = () => draw(start + size)
    const turn = e => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.isComposing ||
          !['ArrowLeft','ArrowRight'].includes(e.key)) return
      e.preventDefault()
      const arrow = e.key === 'ArrowLeft' ? pager.firstElementChild : pager.lastElementChild
      arrow.focus({ preventScroll: true })
      arrow.click()
    }
    scroll.onkeydown = pager.onkeydown = turn
  }
  afterDialogClose.push(refreshReviewPlan)
}

function refreshReviewPlan() {
  if (page !== 'stats' || modal.open) return
  const panel = main.querySelector('.futureReviews')
  const stamp = panel?.querySelector('[data-plan-day]')
  if (!stamp || (stamp.dataset.planDay === day() && Date.now() < Number(stamp.dataset.nextDue))) return
  const action = panel.contains(document.activeElement) && document.activeElement.dataset.act
  panel.innerHTML = forecast(Object.values(s.cards))
  if (action) (panel.querySelector('[data-act="' + action + '"]') || panel.querySelector('.graph button'))?.focus({preventScroll:true})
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
  // Count just the future buckets already displayed, not the overdue queue.
  // Break ties by earliest date. The list keeps the normal answer guard.
  const values = [...counts.values()]
  const total = values.reduce((sum,n) => sum+n, 0)
  const peak = Math.max(...values)
  const busiest = dates[values.indexOf(peak)]
  const stamp = busiest === dates[0] ? '今天稍后' : busiest.slice(5).replace('-', '/')
  const ties = values.filter(n => n === peak).length
  const summary = total ? `<div class="weekAhead">
    <div><small>今起 7 天将到期</small><b>${fmt(total)} 词</b><small>分布在 ${values.filter(Boolean).length} 天</small></div>
    ${btn('peakReview ' + busiest, `<small>${ties>1?'并列最多':'到期最多'} · ${stamp}</small><b>${fmt(peak)} 词</b><small>查看当天清单${icon('chevron-right',14)}</small>`, '', busiest+' 将到期 '+fmt(peak)+' 词，查看当天清单')}
  </div>` : ''
  return `<div class="row" data-plan-day="${dates[0]}" data-next-due="${nearest}"><h2>未来复习</h2>
      ${due ? btn('start review', '现在复习 ' + icon('arrow-right', 16), 'link textGreen') : '<small>暂无已到期词</small>'}
    </div>
    ${due ? btn('reviewPlan due', icon('clock-3',16) + '<b>已到期 ' + fmt(due) + ' 词</b><span>查看清单</span>' + icon('chevron-right',16), 'planDue') : ''}
    ${summary}
    ${graph(dates, values, '', undefined, true)}
    <small>只显示将到期的词，点日期看清单</small>
    <small>${hint}</small>`
}

function connectStats() {
  connectWeekGraph(main)
  const calendar = main.querySelector('.calendar')
  if (calendar) connectCalendar(calendar)
}
function stats() {
  const cards = Object.values(s.cards)
  const heading = `<div class="row title"><h1>学习统计</h1>${btn('export', '备份记录 ' + icon('download', 17), 'link')}</div>`
  if (!cards.length) {
    return `${heading}<section class="firstPage">
      ${readingBuddy(s.session ? '还记得上一张卡吗？' : '陪你从第一个词开始')}
      <h2>${s.session ? '接着上一组学习' : '从第一组单词开始'}</h2>
      <p>评完第一个词，就能看到下次复习时间。</p>
      ${btn('daily', (s.session ? '继续学习' : '开始学习') + icon('arrow-right'), 'primary big')}
    </section>${Object.keys(s.days).length ? '<section class="panel trends soloWeek">' + trendGraph() + '</section>' : ''}`
  }
  const today = s.days[day()] || {}
  const groups = { strong: 0, growing: 0, seed: 0, marked: 0 }
  for (const k of Object.keys(s.cards)) groups[cardGroup(k)]++
  const levels = [groups.strong, groups.growing, groups.seed]
  const weekly = weekSamples()
  const missed = weekMisses(weekly)
  const assisted = weekly.filter(k => s.cards[k].weekCheck.result === 'hint').length
  const tested = dueToday()
  const independent = tested.filter((k) => !s.cards[k].dueTest.hint)
  const passed = independent.filter((k) => s.cards[k].dueTest.correct)
  const due = !tested.length && countDue()
  const todayStats = [
    ['今日新学', today.new || 0],
    ['已复习', today.review || 0],
    ['练习通过率', today.answers ? percent(today.correct, today.answers) + '%' : '—'],
  ]
  const active = cards.length - groups.marked
  const total = active || 1
  return `${heading}
    <section class="statsSummary" aria-label="今日学习概览">
      <div class="statsShore">
        ${statsLake()}
        <div class="statsRun">连续打卡<div><b>${streak(s.days)}</b> 天</div></div>
      </div>
      <dl class="statsNumbers">${todayStats.map(([label, value]) =>
        `<div><dt>${label}</dt><dd>${value}</dd></div>`
      ).join('')}</dl>
    <div class="statsRecall">
      ${tested.length ? `<div class="row"><b>今天的首次复习</b>${btn('list dueToday', tested.length + ' 词' + icon('chevron-right', 16), 'link')}</div>
      <p>无提示答对 ${passed.length} / ${tested.length} 词${tested.length > independent.length ? ' · 用过提示 ' + (tested.length - independent.length) + ' 词' : ''}</p>`
        : due ? btn('daily', s.session ? '继续学习' : '开始复习', 'link') : ''}
      ${weekly.length ? `<div class="row"><b>近 28 天 · 隔周首答</b>${missed.length ? btn('list gapMiss', '回顾 ' + missed.length + ' 词' + icon('chevron-right', 16), 'link') : ''}</div>
        <p>无提示答对 ${weekly.length - missed.length} / ${weekly.length} 词${assisted ? ' · 用过提示 ' + assisted + ' 词' : ''}</p>`
        : ''}
      <details><summary>今日作答 ${today.answers || 0} 次<span>如何统计${icon('chevron-down', 15)}</span></summary>
      ${!tested.length && !due ? '<small>暂无到期词</small>' : ''}
      ${weekly.length ? '' : '<small>有间隔满 7 天的复习记录后，这里会显示隔周首答。</small>'}
      <small>今天只看每个到期词的第一次拼写或填空。用过提示也计入总数。练习中查过本词、前题例句透露答案，或刚看完词卡就跨零点再答，都会影响独立回忆统计。答对仍记入今日正确次数。跨过到期时间或保留满 30 分钟的旧草稿不计首答。回练、自评和选择题不替代这次复习。</small>
      <small>隔周首答要求原计划间隔至少 7 天，且距上次记录的作答满 168 小时。近 28 天每词只取最近一次符合条件的首答。普通浏览和站外学习没有计入。</small>
      <small>今日通过 ${today.correct || 0} / ${today.answers || 0} 次，含自评认识与回练答对，跳过和当场订正除外。</small></details>
    </div></section>
    <div class="two insights">
    <section class="panel trends">${trendGraph()}</section>
    <section class="panel calendar">${monthGrid()}</section>
    <section class="panel futureReviews">${forecast(cards)}</section>
    <section class="panel memory"><div class="row"><h2>记忆进度</h2>${errors().length ? btn('start errors', '错词强化' + icon('arrow-right', 16), 'link textGreen') : ''}</div>
    <div class="balance">
    <div class="donut" style="--known:${(100 * levels[0]) / total}%;--learning:${(100 * (levels[0] + levels[1])) / total}%;--total:${active ? 100 : 0}%"><div><b>${fmt(active)}</b><small>在学词汇</small></div></div>
    <div class="legend">${['隔周答对', '巩固中', '待强化'].map((label, i) => `<button data-act="list ${['strong','growing','seed'][i]}"><i></i>${label}<b>${fmt(levels[i])}</b>${icon('chevron-right', 15)}</button>`).join('')}</div>
    </div>
    ${groups.marked ? btn('list marked', '手动标熟 ' + groups.marked + ' 词 · 未计入上图' + icon('chevron-right', 16), 'link') : ''}
    <details><summary>如何分组？</summary><small>上次排期时隔周无提示答对，且下次间隔至少 21 天，归入「隔周答对」。错词、模糊词和短时回练词归入「待强化」，其他词仍在巩固。</small></details></section>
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

function statsLake() {
  return `<svg class="statsLake" viewBox="0 0 276 108" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" focusable="false">
    <circle cx="161" cy="35" r="27" fill="var(--lakeSun)" opacity=".18"/>
    <circle cx="161" cy="35" r="18" fill="var(--lakeSun)"/>
    <g fill="none" stroke-linecap="round" stroke-width="1.5">
      <path stroke="var(--lakeLight)" d="M83 32l22-1m-9-3h21m65 12 32-1m-15-3h8"/>
      <path stroke="var(--accent)" d="M111 18q5-2 8 3 2-6 8-6m1 11q3-1 5 2 2-4 5-4"/>
    </g>
    <path fill="var(--lakeFar)" d="M0 65Q33 61 59 44T98 37Q111 46 118 44T152 54Q180 51 203 31T231 25Q242 29 276 12V80H0Z"/>
    <path fill="var(--lakeMid)" d="M0 45Q28 37 62 48T139 65Q170 59 180 54 193 47 206 48T237 40L276 19V82H0Z"/>
    <path fill="var(--lakeLight)" opacity=".35" d="M56 59Q103 49 144 60T251 51L256 79H56Z"/>
    <path fill="none" stroke="var(--lakeLight)" stroke-linecap="round" opacity=".65"
      d="M74 38q16-9 27 2l12 6m65 2q14-7 23-14m3-2 4-3M36 45q15 0 31 6t31 8"/>
    <path fill="var(--lakeWater)" d="M0 68Q55 65 104 67T276 64V108H0Z"/>
    <g fill="none" stroke="var(--lakeLight)" stroke-linecap="round" stroke-width="1.6">
      <path d="M91 73h24m24-3h50m-42 5h26m-11 4h24m-51 2 18-1m-2 6h19m-7 6 13-1m-99-8h15m14 14h17"/>
      <path opacity=".6" d="M67 88h42m66-3h24m-56 13h10m-54-21h14"/>
    </g>
    <g fill="var(--lakePine)">
      <path d="M93 82q15 2 32-1l-5 5h-21Z"/>
      <path d="M110 81l1-25 10 22Z" fill="var(--lakeLight)"/>
      <path d="M108 62v17l-10 1Z" fill="var(--lakeSun)"/>
      <path d="M191 76q16-9 27-10t24-9l34-4v55H161q39-13 65-14-5-4-34-5 24-5 47-5Z"/>
      <path id="shoreFir" d="M0 0q-2 10-7 16l4-1-7 12 6-1q-3 6-9 11l12-2v10h3v-10l11 2q-6-6-9-11l6 1-7-12 4 1Q2 9 0 0" transform="translate(232 24)"/>
      <use href="#shoreFir" transform="translate(65 -3) scale(.64 1.24)"/>
      <use href="#shoreFir" transform="translate(79 29) scale(.58)"/>
      <use href="#shoreFir" transform="translate(-45 -24) scale(1.33)"/>
      <path d="M0 80q60 1 99 28H0Z" opacity=".62"/>
    </g>
    <g fill="none" stroke="var(--lakeLeaf)" stroke-linecap="round" stroke-width="1.5">
      <path d="M236 108q4-15 19-26m-11 25q8-8 22-11m-38 12-3-10"/>
      <path stroke-width="4" d="M244 93l-1-6m7 2 8-2m-1 11 3-5m-17 7-1-3m6 5 7 1"/>
    </g>
  </svg>`
}

// A time budget is not available. Compare actual introductions + due reviews
// on active days, excluding skipped cards, extra drills and days with no work.
function recentPace(days, now) {
  const workload = []
  for (let i = 1; i <= 14; i++) {
    const d = days[day(-i, now)]
    const n = (d?.new || 0) + (d?.review || 0)
    if (n) workload.push(n)
  }
  if (workload.length < 5) return
  workload.sort((a,b) => a-b)
  const left = Math.floor((workload.length - 1) / 2)
  return Math.floor((workload[left] + workload[Math.floor(workload.length / 2)]) / 2)
}
// An animated exit keeps the page inert through a same-page redraw.
// A queued close must leave any newer focus choice alone.
function returnToPlan(trigger) {
  if (!trigger) return
  if (!modal.open) return trigger.focus({preventScroll:true})
  const origin = page
  afterDialogClose.push(() => {
    if (!modal.open && !failed && !main.inert && page === origin &&
        trigger.isConnected && document.activeElement === document.body)
      trigger.focus({preventScroll:true})
  })
}
let unbindPlan
function suggestedTarget(pace,finished,dueNow,stock){
  if(!Number.isFinite(pace)||!stock)return 0
  // The goal covers new words for the entire day, including completed ones.
  const learned=finished?.new||0
  const budget=Math.floor(pace)-(finished?.review||0)-dueNow
  const total=Math.min(200,learned+stock,budget)
  return total>learned ? total : 0
}
function quickPlan(trigger) {
  // Let showModal remember the launcher even when a touch or .click() did not focus it.
  trigger?.focus({preventScroll:true})
  const group = (name, values, selected) => `<div class="planChoices">${values.map(n =>
    `<label><input type="radio" name="${name}" value="${n}" ${selected === n ? 'checked' : ''}><span>${n}</span></label>`
  ).join('')}</div>`
  const fromHome = !!$('.todayGrid')
  show('调整计划', `<form id="quickPlan">
    <div class="row"><label for="dailyTarget">每天学多少新词</label>
      <div><input id="dailyTarget" aria-label="每日新词目标" name="goal" type="number" min="1" max="200" required value="${s.goal}"> 词</div>
    </div>
    ${fromHome ? `<div class="homeGoalRange">
      <input id="homeGoal" type="range" min="1" max="200" value="${s.goal}" aria-label="滑动调整每日新词目标">
      <span aria-hidden="true">1</span><span aria-hidden="true">200 词</span>
    </div>` : ''}
    ${group('preset', [10,20,30,50], s.goal)}
    <fieldset><legend>每组词数</legend>${group('batch', [5,10,20,30], s.batch)}</fieldset>
    ${fromHome ? '<div class="homeGrouping"></div>' : ''}
    <output aria-live="polite"></output>
    ${fromHome && !s.session ? '<button type="button" name="pacePlan" class="pacePlan" hidden></button>' : ''}
    ${s.session ? '<small>每组词数从下一组生效。</small>' : ''}
    <button class="primary wide">保存计划</button>
    ${btn('settings', '更多学习设置' + icon('chevron-right', 15), 'link wide')}
  </form>`, 'planDialog')
  returnToPlan(trigger)
  const form = $('#quickPlan')
  const now = Date.now()
  const dueNow = countDue(now)
  const pace = recentPace(s.days, now)
  const finished = s.days[day(0, now)]
  const done = (finished?.new || 0) + (finished?.review || 0)
  // No valid daily target exceeds 200, including a paused group.
  const unseen = fresh(200)
  const suggestion = form.elements.pacePlan
  const suggestedGoal = suggestedTarget(pace,finished,dueNow,unseen.length)
  let lastPreview
  const paused = fromHome && s.session?.mode === 'learn' ? s.session.items.slice(s.session.index) : []
  const inBook = unseen.length < 200 && paused.length && s.session.book !== s.book ? new Set(unseen) : null
  const tomorrow = new Date(day(1, now) + 'T00:00').getTime()
  const nextDay = new Date(day(2, now) + 'T00:00').getTime()
  const upcomingCount = Object.values(s.cards).filter(c =>
    !c.skipped && c.due >= tomorrow && c.due < nextDay).length
  function preview(e) {
    const goal = form.elements.goal
    const range = form.elements.homeGoal
    if (e?.target.name === 'preset') goal.value = form.elements.preset.value
    if (range && e?.target === range) goal.value = range.value
    if (e?.target === goal || (range && e?.target === range)) {
      for (const item of form.querySelectorAll('[name=preset]')) item.checked = item.value === goal.value
    }
    const left = Math.max(0, Number(goal.value) - (s.days[day()]?.new || 0))
    // Lowering the daily goal can trim the current set. Changing the batch
    // affects following sets only. Shared words in a second book count once.
    const pending = paused.slice(0, left).filter(item => !Object.hasOwn(s.cards, item.k))
    const extra = inBook ? pending.filter(item => !inBook.has(item.k)).length : 0
    const remaining = Math.min(left, unseen.length + extra)
    const batch = Number(form.elements.batch.value)
    const after = Math.max(0, remaining - pending.length)
    const sets = Math.ceil(after / batch) + (pending.length ? 1 : 0)
    const planText = remaining ? '新词还剩 ' + remaining + ' 个，约 ' + sets + ' 组。'
      : left && fromHome ? '本书没有待学的新词。' : '今天没有待学的新词。'
    const load = dueNow ? (fromHome && s.session ? '当前待复习 ' : '先复习 ') + dueNow + ' 词。' : ''
    const future = upcomingCount ? '明天另有 ' + upcomingCount + ' 词到期。' : ''
    const room = Math.max(0, (pace || 0) - done - dueNow)
    let tip = ''
    if (pace && remaining && remaining - room >= batch) {
      tip = room >= batch ? '按近两周的节奏，可先学 ' + batch + ' 个新词。'
        : dueNow ? '今天复习量较大，可以先只复习。' : '已接近平时的学习量，新词可以明天再学。'
    }
    form.querySelector('output').textContent = !goal.validity.valid ? '每日目标可以设置为 1 到 200。'
      : load + planText + future + tip
    if (!range) return
    const grouping = form.querySelector('.homeGrouping')
    if(suggestion && suggestedGoal){
      const applied=Number(goal.value)===suggestedGoal
      suggestion.hidden=false
      suggestion.setAttribute('aria-pressed',String(applied))
      const label=applied ? '已选 '+suggestedGoal+' 个新词 · 保存后生效' :
        '按近两周节奏试试 · 每天 '+suggestedGoal+' 个新词'
      if(suggestion.textContent!==label)suggestion.textContent=label
    }
    if (!goal.validity.valid) {
      grouping.replaceChildren()
      lastPreview=undefined
      return
    }
    range.value = goal.value
    range.setAttribute('aria-valuetext', goal.value + ' 词')
    range.style.setProperty('--homeRange', (Number(range.value) - 1) / 199 * 100 + '%')
    const whole = Math.floor(after / batch)
    const tail = after % batch
    const groups = whole && sets > (pending.length ? 3 : 4)
      ? [whole + ' 组 × ' + batch + ' 词']
      : Array(whole).fill(batch + ' 词')
    if (pending.length) groups.unshift('本组余 ' + pending.length + ' 词')
    if (tail) groups.push((groups.length ? '末组 ' : '') + tail + ' 词')
    const unavailable = left - remaining
    const pieces = groups.map((text, i) =>
      `<span style="--part:${i}" class="${tail && i === groups.length - 1 ? 'homeTail' : ''}">${text}</span>`
    ).join('')
    const nextPreview = (!left ? '<b>今天的新词目标已达成</b>' : pieces) +
      (unavailable ? '<small>换书后还需学 ' + unavailable + ' 个新词</small>' : '')
    if(lastPreview!==nextPreview){
      grouping.innerHTML=nextPreview
      lastPreview=nextPreview
    }
  }
  // The optional recommendation only changes this form. Saving and adjusting
  // a current batch still go through the existing explicit submit action.
  function tryPace(){
    if(!suggestedGoal || s.session)return
    const goal=form.elements.goal
    goal.value=String(suggestedGoal)
    preview({target:goal})
  }
  suggestion?.addEventListener('click',tryPace)
  form.addEventListener('input', preview)
  unbindPlan = () => {
    suggestion?.removeEventListener('click',tryPace)
    form.removeEventListener('input', preview)
    unbindPlan = undefined
  }
  preview()
}
// Keep separate tentative choices when the OS populates its voice list late.
let pendingVoices = new Map()
// Preview real pages without starting a lesson or persisting a different motion preference.
function previewMotion() {
  const origin = page
  const restoreView = {
    month: monthOffset,
    top: window.scrollY,
    focus: () => returnToPlan($('header [data-act=settings]')),
  }
  const choice = windMode
  const controller = new AbortController()
  const { signal } = controller
  const timers = []
  let frame
  windMode = 'full'
  windState()
  const stop = document.createElement('button')
  stop.type = 'button'
  stop.className = 'watchTrail'
  stop.textContent = '结束演示'
  document.body.append(stop)
  stop.focus({ preventScroll:true })
  function finish() {
    if (signal.aborted) return
    controller.abort()
    timers.forEach(clearTimeout)
    cancelAnimationFrame(frame)
    tide.clearLight()
    stop.remove()
    windMode = choice
    windState()
    if (failed || modal.open || !$('#settings')) return
    go(origin, { restoreView, afterRender() {
      // Native dialog close will return focus to the settings button.
      if (modal.open || !$('#settings')) return
      tide.prepareDialog(modal)
      tide.openDialog(modal)
      modal.querySelector('[data-act=runTour]').focus()
    } })
  }
  window.addEventListener('keydown', e => {
    e.preventDefault()
    e.stopPropagation()
    finish()
  }, { capture:true, signal })
  window.addEventListener('click', e => {
    if (!e.isTrusted) return
    e.preventDefault()
    e.stopPropagation()
    finish()
  }, { capture:true, signal })
  // A captured drag must not select a page behind the preview.
  window.addEventListener('pointerdown', e => e.stopPropagation(), { capture:true, signal })
  stop.addEventListener('click', finish, { signal })
  document.addEventListener('visibilitychange', finish, { signal })
  function cue(ms, action) {
    timers.push(setTimeout(() => {
      if (modal.open || failed || document.hidden) return finish()
      action()
    }, ms))
  }
  function sweep(start) {
    const cards = main.querySelectorAll('.drill')
    if (cards.length < 2) return
    const a = cards[0].getBoundingClientRect()
    const b = cards[1].getBoundingClientRect()
    function move(now) {
      const progress = Math.min(1, (now - start) / 1300)
      tide.sample({
        clientX: a.left + a.width * .15 + progress * (b.right - a.left - a.width * .3),
        clientY: a.top + a.height * (.5 + .22 * Math.sin(progress * Math.PI * 2)),
      }, false)
      if (progress < 1) frame = requestAnimationFrame(move)
      else tide.clearLight()
    }
    frame = requestAnimationFrame(move)
  }
  go('home')
  cue(640, () => main.querySelector('.greet')?.click())
  cue(1530, () => main.querySelector('.quick .drill')?.scrollIntoView({block:'nearest',behavior:'smooth'}))
  cue(1840, () => sweep(performance.now()))
  cue(3300, () => go('stats'))
  cue(4800, () => go('library'))
  cue(6100, () => tide.fold(true))
  cue(7500, () => tide.fold(false))
  cue(8600, () => go('practice'))
  cue(11000, finish)
}
function settings() {
  pendingVoices = new Map()
  if (location.protocol !== 'file:') showDownloadStatus().catch(() => {})
  const option = (value, title, current) =>
    `<option value="${value}" ${value === current ? 'selected' : ''}>${title}</option>`
  show(
    '学习设置',
    `<form id="settings">
    <label>外观<select name="appearance">${option('system', '跟随系统', displayMode())}${option('light', '浅色', displayMode())}${option('dark', '深色', displayMode())}</select></label>
    <label>界面动效<select name="wind">${option('system', '跟随系统', windMode)}${option('full', '完整动效', windMode)}${option('quiet', '减少动效', windMode)}</select></label>
    ${Object.hasOwn(nav, page) ? '<button type="button" data-act="runTour" class="link">' + icon('play', 16) + '预览完整动效</button>' : ''}
    ${YajiBuddy.picker()}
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
    </form>
    ${useAccounts ? btn('cloud', cloud.signedIn ? esc(cloud.caption) : '登录或注册', 'sub wide') : ''}
    <h2 class="section">备份与迁移</h2>
    <small>${!useAccounts ? '独立版记录保存在当前浏览器，换设备前请导出备份。' : cloud.signedIn ? '如需恢复游客备份，请先退出账号。' : '换设备前，请登录同步或导出备份。'}</small>
    <div class="two wide">${btn('export', icon('download', 17) + '导出备份', 'sub')}${cloud.signedIn ? btn('cloud', '云端快照', 'sub') : btn('import', icon('upload', 17) + '导入恢复', 'sub')}</div>
    <small>英语期末进度需在期末词本内单独导出和导入。</small>
    <input id="backup" hidden type="file" accept=".json,application/json">
    <h2 class="section">离线收听</h2>
    ${web ? '<small>平时按需加载，听过的内容会尽量保存在这台设备上。下载全词库前请预留空间，建议使用无线网络。</small><small class="packSize"></small>' : ''}
    ${btn('offline', location.protocol === 'file:' ? '已内置英美语音包' : offline || '下载离线词句语音包', 'sub wide')}
    ${web ? '<div class="downloadActions">' + btn('pauseDownload', '暂停下载', 'link') + btn('removeAudio', '移除离线语音', 'link') + '</div>' : ''}
    ${btn('sources', '词库来源与许可', 'link wide')}`,
    'settingsDialog',
    '<button type="submit" form="settings" class="primary" aria-label="保存设置">保存</button>',
  )
  refreshDeviceVoices()
  downloadControls()
}
function sources() {
  show(
    '资料与许可',
    `<div class="detail"><p>ECDICT（MIT）考试标签，四级 ${fmt(keys('cet4').length)}，六级 ${fmt(keys('cet6').length)}，考研 ${fmt(keys('ky').length)}。另有高频核心词 ${fmt(keys('core').length)}、原创辨析 ${keys('mix').length} 词。跨书去重共 ${fmt(headwords.length)} 词，覆盖以源库标签为准。</p>
  <p>英美音标来自 ipa-dict 与 Britfone，英音数据分别沿用 GPLv3 和 MIT，美音沿用 MIT 与 CMU 条款。基础发音由 eSpeak NG 合成，自然语音由 Kokoro-82M 合成。例句语音依据署名文本在本地生成。</p>
  <p>英英释义选自 Princeton WordNet 3.0 的部分义项，与中文例句的用法可能不同。</p>
  <p>双语例句包括芽记原创，以及来自 ManyThings 与 Tatoeba 的句对（CC BY 2.0 FR，中文转简体），来源与署名见词条。搭配、近反义词部分来自 Princeton WordNet 3.0，可能对应不同义项。</p>
  <a href="./SOURCES.md" target="_blank" rel="noopener">完整来源、署名与许可文件</a></div>`,
  )
}
// Keep unsubmitted text in this tab. Bind the owner at boot so an identity
// change in a different tab can never redirect a pending draft to that user.
let addDraft = '', draftKey = '', tabSaved = false
let addDraftVersion = 0, addOwner
function sameDraftOwner() {
  return !!addOwner && addOwner === (web && cloud.signedIn ? offlineIdentity()?.id : 'guest')
}
function readAddDraft() {
  addOwner = web && cloud.signedIn ? offlineIdentity()?.id : 'guest'
  if (!addOwner) return
  draftKey = 'yaji:add:v1:' + location.pathname + ':' + addOwner
  try {
    addDraft = sessionStorage.getItem(draftKey) || ''
    tabSaved = true
  } catch {}
}
function saveAddDraft(text) {
  addDraftVersion++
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
// One plan powers both the preview and the commit. No partial writes.
function planAdditions(text, dictionary, custom, approvals = new Map(), lesson = null) {
  // Keep the prompt and distractors of each unanswered question stable.
  const queued = new Set()
  if (lesson) {
    for (const item of lesson.items.slice(lesson.index + (lesson.feedback ? 1 : 0))) {
      queued.add(item.k)
      for (const key of item.choices || []) queued.add(key)
    }
  }
  const first = new Map(), entries = [], issues = [], items = []
  let blank = 0, duplicate = 0, kept = 0, updates = 0, aliases = 0
  let offset = 0, number = 0
  for (const line of text.split('\n')) {
    const row = {number:++number, start:offset, end:offset + line.length}
    offset += line.length + 1
    if (!line.trim()) {
      if (line || offset <= text.length) blank++
      continue
    }
    const sep = line.search(/[,\t，]/)
    const w = (sep < 0 ? line : line.slice(0,sep)).trim()
    const input = sep < 0 ? '' : line.slice(sep+1).trim()
    const key = canonical(w.toLowerCase())
    row.word = w.length > 80 ? w.slice(0,80) + '…' : w
    row.key = key
    const fail = (why, fix) => {
      row.why = why
      row.fix = fix
      issues.push(row)
    }
    if (!/^[a-z][a-z .'-]{0,79}$/.test(key) || key === 'constructor') {
      fail('请检查英文拼写，最长 80 个字符')
      continue
    }
    if (key !== w.toLowerCase()) {
      row.word += ' → ' + key
      aliases++
    }
    const builtIn = Object.hasOwn(dictionary,key) && dictionary[key]
    const prior = Object.hasOwn(custom,key) && custom[key]
    if (builtIn && prior && prior.zh !== builtIn.zh) row.archived = prior.zh
    const zh = input || builtIn?.zh || prior?.zh
    if (!zh) {
      fail('请在单词后加逗号和中文释义')
      continue
    }
    if (zh.length > 500) {
      fail('请把释义缩短到 500 字以内')
      continue
    }
    row.zh = zh
    if (builtIn && input && input !== builtIn.zh) {
      row.old = builtIn.zh
      fail('词库释义不同，自填内容可另存到笔记', 'builtin')
      continue
    }
    const other = first.get(key)
    if (other) {
      if (other.zh !== zh) {
        row.old = other.zh
        fail('与第 ' + other.number + ' 行释义不同，请只保留一个版本')
      } else {
        duplicate++
        row.label = '同第 ' + other.number + ' 行'
        items.push(row)
      }
      continue
    }
    first.set(key,row)
    if (prior && !builtIn && prior.zh !== zh) {
      if (queued.has(key)) {
        fail('本组练习还在使用这个词，请答完再改释义')
        continue
      }
      row.old = prior.zh
      const grant = approvals.get(key)
      if (grant?.before !== prior.zh || grant.after !== zh) {
        fail('已有释义与输入不同', 'replace')
        continue
      }
      row.label = '待修改'
      row.fix = 'undo'
      updates++
    } else if (prior) {
      kept++
      row.label = '已有'
      items.push(row)
      continue
    } else row.label = builtIn ? '词库' : '自建'
    entries.push([key, {w: prior?.w || builtIn?.w || w, zh}])
    items.push(row)
  }
  return {entries, issues, items, blank, duplicate, kept, updates, aliases}
}

function locateAddition(input, row) {
  input.focus({preventScroll:true})
  input.setSelectionRange(row.start,row.end)
  if (input.scrollHeight > input.clientHeight) {
    const prefix = input.cloneNode(false)
    prefix.setAttribute('aria-hidden', 'true')
    prefix.className = 'draftMeasure'
    prefix.style.width = input.clientWidth + 'px'
    prefix.value = input.value.slice(0,row.start) + 'x'
    input.parentNode.append(prefix)
    input.scrollTop = prefix.scrollHeight - input.clientHeight/2
    prefix.remove()
  }
  input.scrollIntoView({block:'nearest'})
}

const addSessions = new WeakMap()
function add() {
  if (!sameDraftOwner()) return notify('账号已变化，请刷新页面')
  show(
    '添加到自定义单词本',
    `<form id="add" autocomplete="off">
      <small>每行一个英文单词。自建词后加逗号或制表符，再写释义。</small>
      <textarea aria-label="单词和释义" aria-describedby="draftHint addSummary" autocapitalize="off" spellcheck="false" placeholder="achieve&#10;serendipity,意外的美好发现" required></textarea>
      <small id="draftHint" role="status"></small>
      <section id="wordPreview" aria-label="添加预览">
        <div id="addSummary" role="status" aria-atomic="true"></div>
        <div id="addRows"></div>
      </section>
      <button class="primary wide" type="submit">添加单词</button>
    </form>`,
  )
  const form = $('#add'), input = form.querySelector('textarea'), list = $('#addRows')
  const session = {approvals:new Map(), page:0}
  addSessions.set(form, session)
  input.value = addDraft
  const pageSize = 3
  function render(resumed = false) {
    if (!form.isConnected || !sameDraftOwner()) return
    const plan = planAdditions(input.value, dict, s.custom, session.approvals, s.session)
    // An edit to either meaning invalidates permission to replace it.
    if (session.approvals.size) {
      const valid = new Set(plan.items.filter(row => row.fix === 'undo').map(row => row.key))
      for (const key of session.approvals.keys()) if (!valid.has(key)) session.approvals.delete(key)
    }
    const {entries,issues,items,blank,duplicate,kept,updates,aliases} = plan
    const all = [...issues,...items], added = entries.length - updates
    if (issues.length) input.setAttribute('aria-invalid','true')
    else input.removeAttribute('aria-invalid')
    $('#draftHint').textContent = draftHint(resumed)
    $('#addSummary').textContent = [
      issues.length && issues.length+' 行需处理', added && '新增 '+added, updates && '修改 '+updates,
      kept && '已有 '+kept, duplicate && '重复 '+duplicate, aliases && '旧拼写 '+aliases,
      blank && '空行 '+blank
    ].filter(Boolean).join(' · ')
    const submit = form.querySelector('.primary')
    submit.textContent = issues.length ? '定位第 '+issues[0].number+' 行' :
      updates ? '确认保存 · 修改 '+updates+' 个词' : added ? '添加 '+added+' 个词' :
      kept ? '已在词本中' : '添加单词'
    submit.disabled = !issues.length && !entries.length
    const pages = Math.ceil(all.length / pageSize)
    session.page = Math.max(0, Math.min(session.page, pages-1))
    const start = session.page*pageSize
    const shown = all.slice(start, start+pageSize)
    const action = (cmd, label) => '<button type="button" data-edit="'+cmd+'">'+label+'</button>'
    const labels = {builtin:'用词库释义',replace:'采用新释义',undo:'撤销修改'}
    list.innerHTML = shown.map(row => {
      const problem = row.why || row.fix
      const archived = row.archived ? '<small>保留原记录　'+esc(row.archived)+'（学习时使用词库释义）</small>' : ''
      const old = row.old ? '<small>'+(row.fix==='builtin'?'词库':'原释义')+'　'+esc(row.old)+'</small>' : ''
      const detail = row.zh ? '<small>'+(problem?'输入　':'')+esc(row.zh)+'</small>' : ''
      return '<div class="addRow'+(row.why?' addIssue':'')+'"><div><b lang="en">'+esc(row.word || '—')+
        '</b><span>'+esc(row.label || row.why)+'</span>'+old+detail+archived+'</div><div class="addTools">'+
        action('locate','第 '+row.number+' 行')+(row.fix?action(row.fix,labels[row.fix]):'')+'</div></div>'
    }).join('') + (pages > 1 ? '<div class="addPages">'+(session.page?action('prev','上一页'):'<i></i>')+
      '<small>'+(session.page+1)+' / '+pages+'</small>'+(session.page+1<pages?action('next','下一页'):'<i></i>')+'</div>' : '')
    list.onclick = e => {
      const command = e.target.closest('button')?.dataset.edit
      if (!command || !form.isConnected || !sameDraftOwner()) return
      if (command==='next'||command==='prev') {
        session.page += command==='next' ? 1 : -1
        render()
        list.querySelector('[data-edit=locate]')?.focus()
        return
      }
      const row = shown[Array.from(list.children).indexOf(e.target.closest('.addRow'))]
      if (!row) return
      if (command==='locate') return locateAddition(input,row)
      if (command==='builtin') {
        input.setRangeText(row.key,row.start,row.end,'select')
        saveAddDraft(input.value)
      } else if (command==='replace') session.approvals.set(row.key,{before:row.old,after:row.zh})
      else if (command==='undo') session.approvals.delete(row.key)
      session.page = 0
      render()
      list.querySelector('[data-edit=locate]')?.focus({preventScroll:true})
    }
  }
  session.render = render
  input.addEventListener('input', () => {
    if (!sameDraftOwner()) return
    saveAddDraft(input.value)
    session.page = 0
    render()
  })
  render(true)
}
function addWords(text) {
  const form = $('#add')
  const session = addSessions.get(form)
  if (!session || session.saving || !modal.open || modal.inert || failed || !sameDraftOwner()) return
  const {entries,issues,updates} = planAdditions(text, dict, s.custom, session.approvals, s.session)
  if (issues.length) {
    session.page = 0
    session.render()
    return locateAddition(form.querySelector('textarea'),issues[0])
  }
  if (!entries.length || !allowFirstEdit() || !sameDraftOwner()) return
  session.saving = true
  const version = addDraftVersion
  // A transaction may throw before the ordinary asynchronous error path.
  // Stage the new words and writer metadata until the write is queued.
  const candidate = {...s, custom: {...s.custom, ...Object.fromEntries(entries)}}
  try {
    persist(() => {
      if (addDraftVersion === version && addDraft === text && sameDraftOwner()) saveAddDraft('')
      notify(updates ? '已保存到自定义单词本，修改 '+updates+' 个词' : '已保存到自定义单词本')
    }, candidate)
  } catch {
    session.saving = false
    return notify('暂时无法写入，请保留草稿并重试')
  }
  if (failed) return
  Object.assign(s, candidate)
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
// Commit synchronously. Only the visible neighbours move, and the next
// keyboard target is the word itself, never another destructive action.
function refreshAfterRemoval(trigger) {
  const list = $('#results')
  const row = trigger.closest('.result')
  if (!row || !list?.contains(row)) return results()
  const original = Array.from(list.querySelectorAll('.result'))
  const index = original.indexOf(row)
  const offset = modal.scrollTop
  const height = reduceMotion.matches ? 0 : row.offsetHeight
  results()
  const rows = list.querySelectorAll('.result')
  const target = rows[index] || rows[index - 1]
  const next = target?.querySelector('button') || $('#query')
  function restoreFocus() {
    if (modal.open && next?.isConnected) next.focus({preventScroll:true})
  }
  const closing = modal.querySelector('dialog.removeWord[open]')
  if (closing) closing.addEventListener('close', restoreFocus, {once:true})
  else restoreFocus()
  if (height) {
    const delta = height + modal.scrollTop - offset
    const edge = modal.getBoundingClientRect().bottom
    const moving = []
    for (let i = index; i < rows.length; i++) {
      if (rows[i].getBoundingClientRect().top >= edge) break
      moving.push(rows[i])
    }
    for (const item of moving) {
      tide.animate(item, [{translate:'0 ' + delta + 'px', opacity:.5}, {translate:'none', opacity:1}], 195)
    }
    if (!moving.length) tide.animate(target || list, [{opacity:.5}, {opacity:1}], 180)
  }
}
function removeWord(k, trigger) {
  if (!removable(k)) return
  const entry = s.custom[k]
  function remove() {
    if (s.custom[k] !== entry || !removable(k)) return
    delete s.custom[k]
    persist()
    refreshAfterRemoval(trigger)
    notify(Object.hasOwn(dict, k) ? '已移出自定义本' : '已删除自建词')
    if (page === 'library') main.innerHTML = library()
    if (page === 'stats') {
      main.innerHTML = stats()
      connectStats()
    }
    if (page === 'home') main.innerHTML = home()
  }
  const builtIn = Object.hasOwn(dict, k)
  if (builtIn && entry.zh === dict[k].zh) return remove()
  const ask = document.createElement('dialog')
  ask.className = 'removeWord'
  ask.setAttribute('aria-labelledby', 'removeWordTitle')
  ask.setAttribute('aria-describedby', 'removeWarning')
  const label = `<strong lang="en">${esc(entry.w)}</strong>`
  const warning = builtIn
    ? `移出后，${label} 的个人释义将被删除。词典释义、笔记和学习记录会保留。`
    : `删除后，${label} 和你填写的释义都无法恢复。`
  ask.innerHTML = `<h2 id="removeWordTitle">${builtIn ? '移出单词本并删除个人释义？' : '删除自建词？'}</h2>
    <p id="removeWarning">${warning}</p>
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
let replacing = false
modal.addEventListener('cancel', event => {
  if (replacing) event.preventDefault()
})

function restoreSummary(here, file) {
  const rows = [
    ['已学词', x=>Object.keys(x.cards).length], ['收藏', x=>x.stars.length],
    ['笔记', x=>Object.keys(x.notes).length], ['自建词', x=>Object.keys(x.custom).length],
    ['练习天数', x=>Object.keys(x.days).length],
    ['本组进度', x=>x.session ? (x.session.index+1)+' / '+x.session.items.length : '无']
  ]
  const missing = Object.keys(here.cards).filter(k=>!Object.hasOwn(file.cards,k)).length
  const notes = Object.keys(here.notes).filter(k=>here.notes[k]!==file.notes[k]).length
  const custom = Object.keys(here.custom).filter(k=>here.custom[k].zh!==file.custom[k]?.zh).length
  const inFile = new Set(file.stars)
  const stars = here.stars.filter(k=>!inFile.has(k)).length
  const risks = [missing && '备份缺少 '+missing+' 个已学词的记录', notes && notes+' 条笔记会变化或消失',
    custom && custom+' 个自建词的释义会变化或消失', stars && stars+' 个词会移出收藏',
    here.session?.draft && here.session.draft!==file.session?.draft && '当前输入草稿会被替换'].filter(Boolean)
  return '<table class="backupCompare"><thead><tr><th>常规词书</th><th>本机</th><th>备份</th></tr></thead><tbody>'+
    rows.map(([label,get])=>'<tr><th scope="row">'+label+'</th><td>'+esc(get(here))+'</td><td>'+esc(get(file))+'</td></tr>').join('')+
    '</tbody></table>'+(risks.length ? '<p class="backupCaution">'+risks.join('，')+'。</p>' : '')+
    '<p>恢复会替换常规词书的学习进度、词夹和设置。英语期末单独保存，不受影响。</p>'+
    btn('export',icon('download',17)+'先导出本机记录','sub wide')+
    btn('confirm','确认替换','danger wide')+btn('close','取消','link wide')
}
function confirmRestore() {
  if (!backup || !modal.open || modal.inert || cloud.signedIn || failed) return
  const replacement = backup
  backup = null
  replacement.revision = s.revision
  // Keep the current lesson until IndexedDB commits the replacement.
  replacing = true
  modal.inert = true
  notify('正在恢复学习进度…')
  persist(() => {
    replacing = false
    modal.inert = false
    s = replacement
    go('home')
    notify('已恢复学习进度')
  }, replacement)
}

async function restore(file) {
  if (!file || cloud.signedIn) return
  // The network and file read may both outlive this settings dialog.
  const input = $('#backup')
  const id = ++actionId
  const currentImport = () => id === actionId && !cloud.signedIn && !failed &&
    modal.open && !modal.inert && input?.isConnected && $('#backup') === input
  if (!currentImport()) return
  input.value = '' // Allow retrying the same file after a network failure.
  try {
    await completeVocabulary('high')
  } catch {
    if (currentImport()) notify('词库尚未载入，请联网后再试')
    return
  }
  if (!currentImport()) return
  try {
    const source = await file.text()
    if (!currentImport()) return
    const parsed = JSON.parse(source)
    if (parsed?.book==='yaji-est-1') return notify('这是期末进度，请在「英语期末」底部导入')
    // validate() migrates old spellings in place. Compare the original text
    // before offering replacement so a conflict never discards a note silently.
    const oldNotes = { ...parsed?.notes }, oldWords = { ...parsed?.custom }
    const oldCards = { ...parsed?.cards }
    const candidate = validate(parsed, dict)
    for (const key of new Set([...Object.keys(oldNotes),...Object.keys(oldWords),...Object.keys(oldCards)])) {
      const target=canonical(key)
      if (key===target || !Object.hasOwn(dict,target)) continue
      if (Object.hasOwn(oldCards,key) && Object.hasOwn(oldCards,target)) {
        backup=null
        return notify('已停止导入。请保留原件，在副本中核对 '+key+' 和 '+target+' 的两份学习进度')
      }
      const noteLost=oldNotes[key] && oldNotes[key]!==candidate.notes[target]
      const meaningLost=oldWords[key] && oldWords[key].zh!==candidate.custom[target]?.zh
      if (noteLost || meaningLost) {
        backup=null
        return notify('已停止导入。请保留原备份，在副本中核对 '+key+' 和 '+target+' 的'+
          (noteLost && meaningLost?'笔记与释义':noteLost?'笔记':'自建释义'))
      }
    }
    backup = candidate
    show('确认恢复', restoreSummary(s, backup))
  } catch {
    if (currentImport()) notify('备份格式或数据无效，未覆盖当前进度')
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
  const prefix = 'vocabulary-garden:' + registration.scope + ':'
  const cache = await caches.open(prefix + 'audio-v1')
  const paths = new Set((await cache.keys()).map(request => request.url))
  packIndex ??= await buildPackIndex(registration.scope)
  return { cache, packs: packIndex, paths, sentences: prefix + 'sentences-v1' }
}
let localSpeech = false
let removingAudio = false
let audioClears
// A second tab may have its own copy of an already deleted recording.
if (web && window.BroadcastChannel) {
  try {
    audioClears = new BroadcastChannel('vocabulary-garden:' + new URL('./', location.href).href + ':audio-v1')
    audioClears.onmessage = ({ data }) => {
      if (data === 'cleared') {
        silence()
        clearReplay()
      }
    }
  } catch {} // Local cleanup still works in storage-restricted contexts.
}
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
  if (!localSpeech && await caches.has(data.sentences)) {
    const sentences = await caches.open(data.sentences)
    localSpeech = (await sentences.keys()).length > 0
  }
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
// Per-tab sentence speed. False retains the normal speed, including
// the original single-tap shortcut between 0.8× and normal.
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

// Keep a temporary accent on the visible card, outside account and session data.
function cardAccent() {
  return main.querySelector('.pron')?.dataset.accent
}
function setCardAccent(host, key, accent) {
  if (!accent) return
  const row = host.querySelector('.pron')
  if (!row) return
  row.dataset.accent = accent
  for (const button of row.querySelectorAll('button'))
    button.classList.toggle('preferred', button.dataset.act === 'sound ' + accent + ' ' + key)
  for (const el of host.querySelectorAll('.example')) {
    if (el.querySelector('.listenLine')?.dataset.act !== 'line ' + key) continue
    el.dataset.accent = accent
    el.dataset.playback = 'idle'
    el.querySelector('progress').value = 0
    el.querySelector('.listenLine span').textContent = '听整句'
    el.querySelector('.lineStatus').textContent = accents[accent] + '音 · 听整句'
  }
}
// Ephemeral phrase playback for dictation. Never use the learner's
// draft as speech input, display a headword, or count a lesson hint.
function playDictation(k, accent, rate, onStatus, onProgress, sequence) {
  const owner = s
  const visible = () => modal.open && !modal.inert && !document.hidden &&
    !failed && s === owner && sameDraftOwner()
  if (!visible() || !Object.hasOwn(dict, k) || !dict[k].ex?.[0] ||
      !['us','gb'].includes(accent) || ![0.75,1,1.25].includes(rate)) {
    onStatus('error')
    return () => {}
  }
  let live = true, actual = rate
  const observer = new MutationObserver(() => { if (!visible()) stop() })
  // Close during the exit animation, before the native close event.
  observer.observe(modal, {attributes:true, attributeFilter:['open','inert']})
  // Only file/network media has a continuous progress clock. Speech
  // synthesis can go from start to end without any intermediate events.
  let clockTimer=null, advancedAt=0, highWater=-1, stalled=false, rewindUntil=0, atTail=false
  function clearClock() {
    if (clockTimer!==null) clearTimeout(clockTimer)
    clockTimer=null
  }
  function checkClock() {
    clockTimer=null
    if (!live) return
    if (!visible()) return stop()
    const late=performance.now()-advancedAt
    // Never advance on a clock estimate. A native end may already be
    // queued when the watchdog runs. Give it a single bounded turn at
    // the media boundary, without extending a stall in the middle.
    const deadline=atTail?Math.max(8000,rewindUntil-advancedAt):6000
    if (late>=deadline) {
      const remaining=10000-late
      if (atTail && remaining>0 && speechEnding()) {
        clockTimer=setTimeout(checkClock,Math.max(1,remaining))
        return
      }
      return interrupted()
    }
    if (late>=650 && !stalled) {
      stalled=true
      onStatus('buffering',actual)
    }
    if (live) clockTimer=setTimeout(checkClock,Math.max(1,(stalled?deadline:650)-late))
  }
  function interrupted() {
    if (!live) return
    stop()
    if (visible()) onStatus('interrupted',actual)
  }
  function moved(fraction) {
    if (!live) return
    if (!Number.isFinite(fraction)) return
    // WebKit may jump from the tail back to the start within one pass.
    // Rebase once, so jitter or a loop cannot keep a stuck pass alive.
    if (!rewindUntil && highWater>=.8 && fraction<.2) {
      // One discontinuity just before the timer fires can precede the
      // native end or an actual restart. It never gets a full new pass.
      rewindUntil=Math.min(performance.now()+1500,advancedAt+10000)
      highWater=fraction
    }
    if (fraction>highWater) {
      highWater=fraction
      // Rewinding alone is not progress. Keep the previous deadline until
      // media time advances, even if the 650 ms check has already fired.
      atTail=fraction>=.8
      advancedAt=performance.now()
      if (stalled) {
        stalled=false
        clearClock()
        clockTimer=setTimeout(checkClock,650)
        onStatus('playing',actual)
      }
    }
    if (live) onProgress(fraction)
  }
  function stop() {
    if (!live) return
    live = false
    clearClock()
    observer.disconnect()
    silence()
  }
  function report(state,source) {
    if (!live) return
    if (state === 'playing') {
      if (!visible()) return stop()
      if (onProgress && source && source!=='设备本地语音' && clockTimer===null) {
        advancedAt=performance.now()
        clockTimer=setTimeout(checkClock,650)
      }
      if (!stalled) onStatus('playing', actual)
    } else if (state === 'paused') {
      // An operating system interruption must not skip ahead to a new pass.
      interrupted()
    } else if (state === 'idle' || state === 'ended' || state === 'error') {
      live = false
      clearClock()
      observer.disconnect()
      // The global blur handler calls silence() before the dialog listener.
      // Its idle event is a cancellation, never a failed recording.
      if (visible()) onStatus(state==='error' && source==='NotAllowedError'?'gesture':state)
    }
  }
  speak(k, dict[k].ex[0], {accent, voice:s.voice, deviceVoice:voiceChoice(accent)}, report, {
    phrase:true, speed:rate, sequence, onRateFallback:value=>{ actual = value },
    progress:onProgress && moved,
  }).catch(() => report('error'))
  stop.setRate = value => {
    if (!live || !visible() || ![.75,1,1.25].includes(value)) return false
    // changeSpeechRate can report a fallback synchronously.
    actual = value
    return changeSpeechRate(k, value)
  }
  return stop
}

function play(k, accent = modal.open ? s.accent : cardAccent() || s.accent, example = null, preview = false, origin = null) {
  if (echoRun && echoRun.example !== example) endEcho(echoRun, true)
  if (!preview && modal.open) noteHelp(k)
  const phrase = !!example
  const listener = example?.classList?.contains('earPrompt') ? current() : null
  const host = modal.open ? modal : main
  const quiz = !modal.open && page === 'study' && historyIndex === null && !answer && current().type === 'listen'
  const label = example?.querySelector('.listenLine span')
  const progress = example?.querySelector('progress')
  const rehearsal = example?.querySelector('.echoToggle')
  const card = example?.closest?.('.wordSide')
  if (card) {
    card.querySelector('.wordStatus').textContent = ''
    card.querySelector('.pron').dataset.playback = 'idle'
    if (card.classList.contains('revealed') && !echoRun?.automatic) {
      const meter = example.querySelector('.sentenceMeter')
      if (meter.getBoundingClientRect().bottom > card.querySelector('.paper').getBoundingClientRect().bottom)
        meter.scrollIntoView({block:'nearest', inline:'nearest'})
    }
  }
  let heard = 0, since = null
  if (example) delete example.dataset.restartPace
  const status = example?.querySelector('.lineStatus') || host.querySelector('.wordStatus')
  const target = preview ? host.querySelector(phrase ? '[data-act="audition sentence"]' : '[data-act="audition"]') :
    origin || example || host.querySelector('.pron') || host.querySelector('.speaker')
  const text = phrase ? word(k).ex[0] : word(k).w
  const deviceVoice = preview ? $('#settings [name=deviceVoice]').value : voiceChoice(accent)
  // Frame updates change the bar only. Avoid reflowing live text or restarting the mascot.
  const paintProgress = value => {
    if (progress?.isConnected && (!progress.hasAttribute('value') || progress.value !== value)) progress.value = value
  }
  const update = (state, source, value) => {
    if (state === 'playing' && listener && example.isConnected) markContext(listener)
    if (rehearsal) {
      const now = performance.now()
      if (since !== null) heard += now - since
      since = state === 'playing' ? now : null
    }
    const active = ['loading', 'playing', 'paused'].includes(state)
    document.body.classList.toggle('listening', state === 'playing')
    YajiBuddy.voice(state === 'playing')
    if (target) target.dataset.playback = state
    if (label) {
      label.textContent = { idle: '听整句', loading: '加载中，可停止', buffering: '暂停', playing: '暂停', paused: '继续', ended: '重播', error: '重试' }[state]
      if ((rehearsal || card) && state === 'loading') label.textContent = '加载中'
      if (source === '设备本地语音' && active) progress.removeAttribute('value')
      else if (Number.isFinite(value)) paintProgress(value)
      else if (state === 'idle' || state === 'error' || state === 'loading') paintProgress(0)
    }
    const unavailable = Object.hasOwn(dict, k) ? '请联网重试或下载离线包' : '请安装对应口音的本地英语语音'
    const permissionHint = quiz ? '点一下播放' : '再点一次播放'
    const name = accents[accent] + '音 · '
    const message = {
      idle: phrase ? name + '听整句' : '',
      loading: name + '正在加载…',
      buffering: name + '正在缓冲…',
      playing: name + (preview && source ? source : '播放中'),
      paused: source === 'NotAllowedError' ? '再点一次继续' : name + '已暂停',
      ended: name + '已播完',
      error: source === 'NotAllowedError' ? permissionHint : unavailable,
    }[state]
    if (echoRun?.example === example && rehearsal) {
      if (state === 'ended') return echoGap(echoRun, heard)
      if (state === 'playing') echoRun.automatic = false
      // A browser may need a new gesture for the next clip. Keep the
      // pending round, and wait for one deliberate tap before retrying.
      if (state === 'error' && echoRun.automatic) {
        echoRun.automatic = false
        label.textContent = '继续'
        status.textContent = '点继续，听第 ' + echoRun.round + ' 遍'
        return
      }
      if (state === 'error' || (state === 'idle' && !echoRun.restarting)) endEcho(echoRun)
    }
    if (status) {
      if (status.textContent !== message) status.textContent = message
    } else if (state === 'error') notify(message)
  }
  const voice = preview ? $('#settings [name=voice]').value : s.voice
  speak(k, text, { accent, voice, deviceVoice }, update, {
    phrase, quiz, builtin: Object.hasOwn(dict, k), speed: phrase && !preview ? slowLine || 1 : 1,
    onRateFallback: phrase && !preview ? setSentenceRate : undefined,
    progress: progress ? paintProgress : undefined,
  })
}

function setSentenceRate(rate) {
  slowLine = rate === 1 ? false : rate
  const label = (slowLine || '1.0') + '×'
  document.querySelectorAll('.rate').forEach(el => {
    el.textContent = label
    el.setAttribute?.('aria-label','整句 ' + label.slice(0,-1) + ' 倍速，切换并展开语速')
    for (const option of el.closest?.('.example')?.querySelectorAll?.('.linePaces [data-rate]') || [])
      option.setAttribute('aria-pressed', String(Number(option.dataset.rate) === rate))
  })
}

function chooseSentenceRate(k, button, quick) {
  const example = button.closest('.example')
  const rate = quick ? (slowLine ? 1 : 0.8) : Number(button.dataset.rate)
  const rates = [0.75, 0.8, 1, 1.25]
  if (!rates.includes(rate)) return
  const changed = rate !== (slowLine || 1)
  setSentenceRate(rate)
  const group = example.querySelector('.linePaces')
  if (group) {
    const opener = example.querySelector('.rate')
    const expand = quick && group.hidden
    opener.setAttribute('aria-expanded', String(expand))
    group.hidden = !expand
    if (!quick) opener.focus({preventScroll:true})
    group.innerHTML = expand ? rates.map(value =>
      `<button type="button" data-rate="${value}" data-act="pace ${esc(k)}" aria-pressed="${value === rate}">${value}×</button>`
    ).join('') : ''
    if (expand) group.scrollIntoView({block:'nearest'})
  }
  if (!changed || !['loading','playing','paused','buffering'].includes(example.dataset.playback)) return
  if (changeSpeechRate(k, rate)) return
  // A device voice cannot be retimed in place. A speed tap while paused
  // must remain silent, even during a three-pass shadowing exercise.
  if (example.dataset.playback === 'paused') {
    example.dataset.restartPace = '1'
    example.querySelector('.lineStatus').textContent = '已暂停 · 继续时按新语速重播'
    return
  }
  restartSentence(k, example)
}

function restartSentence(k, example) {
  const run = echoRun
  if (run) run.restarting = true
  try { play(k, example.dataset.accent || s.accent, example) }
  finally { if (run) run.restarting = false }
}

// One optional, card-local exercise. During each quiet turn the original
// media meter stays at its real position. A separate clock measures only
// the learner's time. No recording, speech recognition or grading.
let echoRun
function endEcho(run, reset = false) {
  if (!run || run !== echoRun) return
  echoRun = null
  const { example, toggle } = run
  clearTimeout(run.timer)
  run.events.abort()
  run.observer.disconnect()
  toggle.setAttribute('aria-pressed', 'false')
  toggle.querySelector('span').textContent = '跟读'
  toggle.title = '跟读三遍，每遍后留时间开口'
  delete example.dataset.echo
  example.querySelector('.echoClock').hidden = true
  if (reset) {
    example.dataset.playback = 'idle'
    example.querySelector('progress').value = 0
    example.querySelector('.listenLine span').textContent = '听整句'
    example.querySelector('.lineStatus').textContent = accents[run.accent] + '音 · 已停止'
  }
}
function echoVisible(run) {
  return run === echoRun && run.example.isConnected && !modal.open && !main.inert &&
    !document.hidden && page === 'study' && historyIndex === null &&
    s.session && run.item === current() && run.accent === (run.example.dataset.accent || s.accent)
}
function toggleEcho(toggle) {
  const example = toggle.closest('.canEcho')
  if (!example || !example.isConnected || !main.contains(example) || main.inert || modal.open ||
      document.hidden || page !== 'study' || historyIndex !== null || !s.session || s.session.mode === 'stage') return
  const item = current()
  if (!['card','back'].includes(item.type) || answer?.grade !== undefined ||
      example.querySelector('.listenLine').dataset.act !== 'line ' + item.k) return
  if (echoRun?.example === example) {
    // Switching off repeats during a recording lets the current pass finish.
    endEcho(echoRun, !!example.dataset.echo || example.dataset.playback === 'error')
    return
  }
  if (echoRun) endEcho(echoRun, true)
  const accent = example.dataset.accent || s.accent
  const run = echoRun = { example, toggle, accent, item, round:1, events:new AbortController() }
  // In the speaking gap there is no active media for silence() to cancel.
  // Release the timer even on a brief dialog visit or a paused card change.
  const cancel = () => endEcho(run, true)
  const { signal } = run.events
  window.addEventListener('blur', cancel, { signal })
  window.addEventListener('pagehide', cancel, { signal })
  document.addEventListener('visibilitychange', cancel, { signal })
  run.observer = new MutationObserver(() => {
    if (!echoVisible(run)) cancel()
  })
  run.observer.observe(main, { childList:true, subtree:true })
  run.observer.observe(modal, { attributes:true, attributeFilter:['open'] })
  toggle.setAttribute('aria-pressed', 'true')
  toggle.querySelector('span').textContent = '1/3'
  toggle.title = '取消跟读'
  // Joining a sentence in progress keeps its current player, speed and pause.
  if (!['loading','playing','buffering','paused'].includes(example.dataset.playback))
    play(item.k, accent, example)
}
function echoGap(run, spoken) {
  if (!echoVisible(run)) return endEcho(run, true)
  const { example } = run
  // Use the time actually heard, excluding stalls and pauses. Round up for
  // a short breath before speaking, including on short or slow recordings.
  run.remaining = Math.min(30000, Math.max(3000, Math.ceil((spoken * 1.15 + 500) / 1000) * 1000))
  const clock = example.querySelector('.echoClock')
  clock.style.setProperty('--echo-time', run.remaining + 'ms')
  clock.hidden = false
  echoTimer(run, false)
}
function echoTimer(run, pause) {
  if (!echoVisible(run)) return endEcho(run, true)
  const { example, toggle, item, accent } = run
  const status = example.querySelector('.lineStatus')
  const label = example.querySelector('.listenLine span')
  const clock = example.querySelector('.echoClock')
  clearTimeout(run.timer)
  example.dataset.echo = pause ? 'held' : 'turn'
  label.textContent = pause ? '继续' : '暂停'
  status.textContent = pause ? '跟读已暂停' : '轮到你读 · ' + run.round + '/3'
  if (pause) {
    run.remaining = Math.max(0, run.until - performance.now())
    return
  }
  run.until = performance.now() + run.remaining
  const counter = clock.querySelector('span')
  function tickEcho() {
    if (!echoVisible(run)) return endEcho(run, true)
    const left = run.until - performance.now()
    if (left > 0) {
      counter.textContent = Math.ceil(left / 1000) + ' 秒'
      run.timer = setTimeout(tickEcho, left % 1000 || 1000)
      return
    }
    if (run.round === 3) {
      endEcho(run)
      label.textContent = '重播'
      status.textContent = accents[accent] + '音 · 已听完 3 遍'
      return
    }
    clock.hidden = true
    delete example.dataset.echo
    toggle.querySelector('span').textContent = ++run.round + '/3'
    run.automatic = true
    play(item.k, accent, example)
  }
  tickEcho()
}

async function clearAudio() {
  if (downloading) return notify('请先暂停下载')
  const data = await speechPacks()
  if (!data) return notify('暂无离线语音')
  silence()
  clearReplay()
  // This cache belongs only to this site's voice downloads. Retired files
  // are kept across upgrades until the learner chooses to clear audio.
  for (const request of await data.cache.keys()) {
    if (new URL(request.url).pathname.endsWith('.bin')) await data.cache.delete(request)
  }
  // Deleting thousands of files yields between keys. A tap during that
  // time may have refilled memory from a file that was still on disk.
  silence()
  await clearReplay()
  await caches.delete(data.sentences)
  audioClears?.postMessage('cleared')
  await showDownloadStatus()
  notify('已移除离线语音，仍可联网收听')
}

// Never draw a partial search, sample a smaller pool or replace a saved
// question. Only a verified batch can run ahead of the complete dictionary.
function needsDictionary(cmd, mode) {
  if (['mail', 'searchAll', 'list', 'add', 'related', 'weakPractice', 'reviewPlan', 'passage', 'pairBook', 'orderRound', 'dictation', 'contextRecall', 'shelfRound'].includes(cmd))
    return true
  if (cmd === 'recap' || cmd === 'pickReview') return report?.items.some(item => !Object.hasOwn(dict, item.k))
  if (cmd === 'retry') return reviewItems().some(item => !Object.hasOwn(dict, item.k))
  if (cmd === 'resume' || (cmd === 'daily' && s.session)) {
    const { items, index, feedback } = s.session
    const start = feedback ? index + 1 : index
    const reserved = s.session.mode === 'stage' ? stageSpellings(items.slice(start)) : null
    return items.some((item, i) => item.type === 'listen' || !Object.hasOwn(dict, item.k) ||
      item.choices?.some(k => !Object.hasOwn(dict, k)) ||
      (i >= start && needsNewChoices(item, reserved)))
  }
  if (cmd === 'daily') {
    const due = dueList(s)
    if (due.length) return s.book === 'custom' || due.slice(0, s.batch).some(k => !Object.hasOwn(dict, k))
    if (!keys(s.book).length) return true
    mode = 'learn'
  } else if ((cmd === 'start' && s.session) || (cmd !== 'start' && cmd !== 'replace')) return false
  if (mode !== 'learn' || s.book === 'custom' || s.order === 'random') return true
  return learningBatch(keys(s.book), Math.min(plan(), s.batch)).some(k => !Object.hasOwn(dict, k))
}

let actionId = 0
// Local visual state is separate from the durable evidence of using a hint.
const shownParts = new WeakSet()
const studyContext = new WeakMap()
// Opening a player is not an exposure. Charge a hint once on playback
// or when the transcript is actually opened, including after a failed load.
const contextUsed = new WeakSet()
function markContext(item) {
  if (!item || contextUsed.has(item) || page !== 'study' || answer ||
      historyIndex !== null || !s.session || current() !== item) return
  contextUsed.add(item)
  const changed = !item.hint
  item.hint = true
  const exposed = s.session.index + 1 < s.session.items.length &&
    exampleHints(s.session.items.slice(s.session.index + 1), item.k)
  if (exposed || changed) persist()
}
function act(action, button, event, ready = false) {
  const [cmd, ...parts] = action.split(' '),
    k = parts.join(' ')
  const id = ++actionId
  if (cmd === 'exam') return enterExam(id, button)
  if (cmd === 'lookup') return openLookup(k, id)
  if (starter && needsDictionary(cmd, k)) {
    const origin = page
    const dialog = modal.open
    const currentAction = () => id === actionId && origin === page && dialog === modal.open &&
      (!button || button.isConnected) && !failed
    notify('正在载入完整词库…')
    completeVocabulary('high').then(() => {
      if (!currentAction()) return
      $('#toast').classList.remove('show')
      act(action, button, event, ready)
    }, () => {
      if (currentAction()) notify('词库尚未载入，请联网后再试')
    })
    return
  }
  const dialogStep = ['detail', 'backList', 'backWord', 'related', 'searchAll', 'nextLetter', 'openLetter', 'cloud', 'guestPreview', 'account']
  if (!ready && modal.open && dialogStep.includes(cmd)) {
    tide.swapDialog(() => act(action, button, event, true), ['backWord','backList','account'].includes(cmd) ? -1 : 1)
    return
  }
  switch (cmd) {
    case 'pinEdit':
      editHomeTools(button)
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
    case 'readingTools': {
      const opening = button.getAttribute('aria-expanded') !== 'true'
      button.setAttribute('aria-expanded', String(opening))
      button.setAttribute('aria-label', opening ? '收起学习工具' : '学习工具')
      if (opening) {
        tide.animate($('header .top'), [{opacity:0, translate:'0 -6px'}, {opacity:1, translate:'none'}], 170)
        if (event?.detail === 0) $('header .brand').focus({preventScroll:true})
      }
      fitExampleJump()
      break
    }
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
    case 'sprig':
      sprigDetail()
      break
    case 'plan':
      quickPlan(button)
      break
    case 'settings':
      settings()
      break
    case 'runTour':
      afterDialogClose.push(previewMotion)
      tide.closeDialog(modal)
      break
    case 'theme': {
      const nextTheme = themeNow() === 'dark' ? 'light' : 'dark'
      if (s.theme !== nextTheme && !allowFirstEdit()) return
      selectDisplay(nextTheme)
      const restoreFocus = button.matches(':focus-visible')
      head()
      if (restoreFocus) $('[data-act=theme]').focus({ preventScroll: true })
      persist()
      break
    }
    case 'switch':
      show('切换词书', examEntry() + Object.keys(books).map((b) => bookRow(b)).join(''), 'bookPicker')
      break
    case 'setbook': {
      if (s.book !== k && !allowFirstEdit()) return
      s.book = k
      persist()
      const destination = page === 'library' ? 'home' : page
      go(destination, {restoreView: {focus() {
        const picker = main.querySelector('[data-act=switch]')
        returnToPlan(picker)
        confirmAt(picker, '已切换到' + name(s.book) + (s.session ? '，未完成的一组仍可继续' : ''))
      }}})
      break
    }
    case 'month':
      switchMonth(button.closest('.calendar'), k === '0' ? 0 : monthOffset + Number(k))
      button.focus({ preventScroll: true })
      break
    case 'trend':
    case 'weekView': {
      const panel = $('.trends')
      if (page !== 'stats' || !panel) break
      if (button?.getAttribute('aria-pressed') === 'true') break
      const previous = cmd === 'weekView' ? k === '1' : panel.querySelector('.weekBars')?.dataset.period === '1'
      if (cmd === 'trend') trend = k
      switchWeekGraph(panel, action, previous)
      break
    }
    case 'peakReview':
    case 'reviewPlan':
      if (page === 'stats') showReviewPlan(k)
      break
    case 'day':
      if (button?.closest('.calendar')) {
        calendarCursor(button)
        button.parentElement.querySelector('[aria-description]')?.removeAttribute('aria-description')
        button.setAttribute('aria-description', '上次查看的日期')
      }
      dayDetail(k)
      break
    case 'greet':
      YajiBuddy.hello(event)
      break
    case 'daily':
      if (s.session) resume()
      else if (countDue()) start('review')
      else if (!keys(s.book).length) add()
      else if (plan() && keys(s.book).some(k => !Object.hasOwn(s.cards, k))) start('learn')
      else go('practice')
      break
    case 'pickReview':
      openBatchSheet(button,Number(k))
      break
    case 'groupCheck':
      toggleGroupCheck(button, k)
      break
    case 'recallRound':
      recallRound()
      break
    case 'recap': {
      if (page !== 'finish' || !report || main.inert) break
      if (s.session) { notify('已有未完成练习，请回首页继续'); break }
      const keys = recapKeys(report, k === 'all')
      if (keys.length) begin('retry', keys.map(k => ({ k, type:'spell' })))
      break
    }
    case 'retry': {
      if (s.session) { notify('已有未完成练习，请回首页继续'); break }
      const items = shuffle(reviewItems())
      // Avoid asking for the word whose answer was just on screen.
      if (items.length > 1 && items[0].k === report.items.at(-1).k) items.push(items.shift())
      begin('retry', items.map(({ k, type }) => retrieval(k, type)))
      break
    }
    case 'weakPractice':
      start('retry')
      break
    case 'cue':
      toggleCue(button)
      break
    case 'hearCue': {
      if (page !== 'study' || answer || historyIndex !== null || !button.isConnected) break
      const response = button.closest('.response')
      const control = response.querySelector('[data-act=context]')
      if (!control || response.querySelector('.example')) break
      // Start within the initiating user gesture, using the existing player.
      act('context blind', control)
      const example = response.querySelector('.example')
      if (!example) break
      play(current().k, example.dataset.accent || s.accent, example)
      example.querySelector('.listenLine').focus({preventScroll:true})
      // On short screens the paper scrolls instead of the response column.
      example.querySelector('.listenRow').scrollIntoView({block:'nearest', inline:'nearest'})
      break
    }
    case 'context': {
      const item = current()
      const response = button.closest('.response')
      const example = response.querySelector('.example')
      const text = example?.querySelector('#earTranscript')
      if (text) {
        // Captions must never restart a slow, paused or playing sentence.
        text.hidden = !text.hidden
        studyContext.set(item, text.hidden ? 'blind' : 'read')
        button.setAttribute('aria-expanded', String(!text.hidden))
        button.innerHTML = icon('book-open', 16) + (text.hidden ? '看原句' : '隐藏原句')
        if (!text.hidden) {
          markContext(item)
          tide.animate(text,[{opacity:.45,translate:'0 5px'},{opacity:1,translate:'none'}],155)
          const panel = response.scrollHeight > response.clientHeight ? response : response.closest('.paper')
          const box = panel.getBoundingClientRect()
          const sentence = text.querySelector('span').getBoundingClientRect()
          // Keep the toggle reachable while bringing the sentence into view.
          const canScroll = Math.max(0, button.getBoundingClientRect().top - box.top - 4)
          const overflow = Math.max(0, sentence.bottom + 10 - box.bottom)
          panel.scrollTop += Math.min(overflow, canScroll)
        } else {
          example.querySelector('.listenRow').scrollIntoView({block:'nearest', inline:'nearest'})
        }
        break
      }
      silence()
      const prompt = response.querySelector('.thinking')
      const before = prompt.getBoundingClientRect().top
      const blind = k === 'blind'
      if (example) {
        studyContext.delete(item)
        example.remove()
      } else {
        studyContext.set(item, blind ? 'blind' : 'context')
        if (!blind) markContext(item)
        response.insertAdjacentHTML('beforeend', exampleText(item.k, true, studyContext.get(item)))
        setCardAccent(main, item.k, cardAccent())
      }
      button.setAttribute('aria-expanded', String(!example && !blind))
      if (blind) button.setAttribute('aria-controls', 'earTranscript')
      button.innerHTML = icon('book-open', 16) + (example ? '看看语境' : blind ? '看原句' : '收起语境')
      const offset = before - prompt.getBoundingClientRect().top
      if (offset) tide.animate(prompt, [{ translate: '0 ' + Math.sign(offset) * 14 + 'px' }, { translate: 'none' }], 210)
      break
    }
    case 'closeEar': {
      if (page !== 'study' || answer || historyIndex !== null || !button.isConnected) break
      const response = button.closest('.response')
      const example = response?.querySelector('.earPrompt')
      if (!example) break
      silence()
      studyContext.delete(current())
      example.remove()
      response.querySelector('[data-act=context]').outerHTML = contextButton()
      response.scrollTop = 0
      const cue = response.querySelector('.hearCue')
      cue.focus({preventScroll:true})
      cue.scrollIntoView({block:'nearest', inline:'nearest'})
      break
    }
    case 'clue':
      if (current().type === 'card') shownParts.add(current())
      if (current().type === 'spell') extraLetters.add(current())
      current().hint = true
      persist()
      button.textContent = current().type === 'card'
        ? '词性 · ' + word(current().k).zh.match(/^[a-z]+\./i)[0]
        : '首字母 · ' + expectedAnswer(current())[0]
      if ($('#spelling')) $('#spelling').focus()
      break
    case 'fold':
      openFold(button)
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
        afterDialogClose.push(() => {
          if (!modal.open && target?.isConnected) target.focus({preventScroll:true})
        })
      }
      break
    }
    case 'peekMeaning':
      if (s.session && historyIndex > s.session.index) {
        previewDefinition = true
        main.querySelector('.response').innerHTML = info(viewedItem().k)
        setCardAccent(main, viewedItem().k, cardAccent())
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
    case 'flipCloud':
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
        choice === i.k ? '' : i.type === 'meaning' ? contextMeaning(word(choice), spellingPrompt(choice, short(choice))) : word(choice).w,
      )
      break
    }
    case 'advance':
      if (answer?.grade !== undefined) advance(answer.grade)
      break
    case 'star': {
      if (!allowFirstEdit()) return
      const focused = document.activeElement === button
      s.stars = s.stars.includes(k) ? s.stars.filter((v) => v !== k) : [...s.stars, k]
      persist()
      if (selected === 'stars' && $('#results')) {
        refreshAfterRemoval(button)
        notify('已取消收藏')
      } else {
        button.insertAdjacentHTML('afterend', star(k))
        const replacement = button.nextElementSibling
        button.remove()
        replacement.classList.add(s.stars.includes(k) ? 'justSaved' : 'justUnsaved')
        if (focused) replacement.focus({ preventScroll: true })
      }
      if (page === 'library') main.innerHTML = library()
      break
    }
    case 'search':
      list('all')
      break
    case 'retryQuery': {
      const input = $('#query')
      if (!input) break
      input.focus()
      if (starter) prepareSearch(input)
      else results()
      break
    }
    case 'noteRound':
      openNoteRound(button)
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
    case 'readSample': {
      const input = $('#query')
      if (!input || !liveSearch(input) || input.dataset.composing || input.value.trim() || !canReadLine()) break
      input.value = 'We tested new methods.'
      queryChanged(input)
      $('#results .readPicks button')?.focus({preventScroll:true})
      break
    }
    case 'readPick':
    case 'readVariant':
      chooseReading(button, cmd === 'readVariant', Number(k))
      break
    case 'detail':
      listPosition = button?.classList?.contains?.('readMore') ? $('#results .readCard')?.dataset.position : ''
      listScroll = modal.scrollTop
      listQuery = $('#query').value
      detailTrail = []
      detailFromList = true
      detail(k)
      break
    case 'backList': {
      list(selected, listQuery, limit, false, listPosition)
      modal.scrollTop = listScroll
      const row = [...modal.querySelectorAll('.result button:first-child')].find(button => button.dataset.act === 'detail ' + detailKey)
      ;((listPosition && $('#results .readMore')) || row)?.focus({preventScroll:true})
      break
    }
    case 'shelfRound':
      openShelfRound()
      break
    case 'searchAll':
      list('all', $('#query').value)
      break
    case 'clearQuery':
      delete $('#query').dataset.readPosition
      filter = $('#query').value = ''
      limit = 40
      modal.scrollTop = 0
      startLookup($('#query'))
      $('#query').focus()
      break
    case 'more':
      limit += 40
      results(button)
      break
    case 'contextRecall':
      openContextRecall(button)
      break
    case 'dictation':
      openDictation(button)
      break
    case 'orderRound':
      openOrderRound(button)
      break
    case 'pairBook':
      openPairBook()
      break
    case 'passage':
      openPassage()
      break
    case 'add':
      add()
      break
    case 'collect':
      if (!allowFirstEdit()) return
      if (Object.hasOwn(s.custom, k)) return detail(k)
      s.custom[k] = { w: word(k).w, zh: word(k).zh }
      persist()
      detail(k)
      if (page === 'library') main.innerHTML = library()
      break
    case 'remove':
      removeWord(k, button)
      break
    case 'restore':
      s.cards[k].skipped = false
      s.cards[k].due = Date.now()
      // Relearning starts on the detail page, with the answer in view.
      s.cards[k].drillAt = s.cards[k].due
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
    case 'toggleSenses': {
      const open = button.getAttribute('aria-expanded') !== 'true'
      button.setAttribute('aria-expanded', String(open))
      fitExampleJump()
      const target = open ? button.previousElementSibling : button
      target.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'})
      break
    }
    case 'jumpExample': {
      const example = button.closest('.detail').querySelector('.example')
      example.querySelector('.listenLine').focus({preventScroll:true})
      example.scrollIntoView({
        block:'start', inline:'nearest', behavior:reduceMotion.matches ? 'instant' : 'smooth',
      })
      break
    }
    case 'translate': {
      const text = setTranslation(button, button.getAttribute('aria-expanded') !== 'true')
      if (!text.hidden && button.closest('.flash')) text.scrollIntoView({block:'nearest'})
      break
    }
    case 'echoLine':
      toggleEcho(button)
      break
    case 'rate':
    case 'pace':
      chooseSentenceRate(k, button, cmd === 'rate')
      break
    case 'line': {
      const example = button.closest('.example')
      if (example.dataset.echo && echoRun?.example === example) {
        echoTimer(echoRun, example.dataset.echo === 'turn')
        break
      }
      if (example.dataset.playback === 'loading') break
      if (example.dataset.playback === 'paused' && example.dataset.restartPace) {
        restartSentence(k, example)
        break
      }
      if (['playing', 'paused', 'buffering'].includes(example.dataset.playback)) togglePause()
      else play(k, example.dataset.accent || s.accent, example)
      break
    }
    case 'stop': {
      const example = button.closest('.example')
      if (echoRun?.example === example) endEcho(echoRun)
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
      const accent = parts[0]
      const key = parts.slice(1).join(' ')
      const host = modal.open ? modal : main
      if (echoRun) endEcho(echoRun)
      silence()
      setCardAccent(host, key, accent)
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
      confirmRestore()
      break
    case 'offline':
      download()
      break
  }
}
// Bind the short guard to the exact resulting question.
let pointerReveal, ratingTouch
// Match contact to click even on browsers that send a plain MouseEvent.
document.addEventListener('pointerdown', e => {
  ratingTouch = e.isPrimary && e.pointerType === 'touch'
    ? {id:e.pointerId, time:e.timeStamp, button:e.target.closest?.('button'), x:e.clientX, y:e.clientY} : null
}, true)
document.addEventListener('pointercancel', e => {
  if (ratingTouch?.id === e.pointerId) ratingTouch = null
}, true)

function repeatsReveal(e, type, contact) {
  if (!pointerReveal || pointerReveal.answer !== answer ||
      !s.session || historyIndex !== null || pointerReveal.item !== current()) return false
  if (pointerReveal.type === 'touch' && type === 'touch') {
    const {time, x, y} = pointerReveal
    const start = contact?.time ?? e.timeStamp
    const grade = e.target.closest('button.grade')
    if (grade && start >= time && start - time < 260) {
      const covers = button => {
        const box = button.getBoundingClientRect()
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
      }
      // A reveal can also land in a future gutter or below all three keys.
      // Never extend the guard into a different rating.
      const nearby = Math.hypot(e.clientX - x, e.clientY - y) <= 26
      if (!covers(grade)) {
        if (!nearby) return false
        const row = grade.parentElement?.querySelectorAll?.('button.grade') || []
        if (Array.from(row).some(covers)) return false
      }
      pointerReveal.time = e.timeStamp
      return true
    }
  }
  return repeatsPointer(pointerReveal, e.pointerType === type ? e :
    {pointerType:type, clientX:e.clientX, clientY:e.clientY, detail:e.detail, timeStamp:e.timeStamp})
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  // WebKit can follow a touch with a mouse click carrying a new pointerId.
  // A physical mouse press clears ratingTouch on pointerdown.
  const compatibleClick = !e.pointerType || e.pointerType === 'mouse' ||
    (e.pointerType === 'touch' && ratingTouch?.id === e.pointerId)
  const touch = e.detail && compatibleClick ? ratingTouch : null
  ratingTouch = null
  // Touch adjustment can move a tap on blank paper onto the speaker.
  if (touch && button?.classList.contains('companion') && button.querySelector('.yj-tone') &&
      !button.contains(document.elementFromPoint(touch.x, touch.y))) {
    e.preventDefault()
    return
  }
  const contact = touch?.button === button ? touch : null
  const pointerType = contact ? 'touch' : e.pointerType
  // The return button can uncover an unanswered question, an exercise
  // submit button, a rating or Next. Consume only the same pointer burst.
  if (!button && e.detail && pointerReveal?.replaced && e.target.closest('.flash') &&
      !e.target.closest('input,textarea,a,summary,[contenteditable]') &&
      document.getSelection()?.isCollapsed && repeatsReveal(e, pointerType, contact)) {
    main.querySelector('#spelling')?.focus({preventScroll:true})
    return
  }
  // Allow a fresh tap, but not the tail of a double tap on the rating.
  const nextReveal = pointerType === 'touch' && e.detail === 1 && pointerReveal?.graded &&
    button?.dataset.act === 'reveal'
  if (button && e.detail && !nextReveal && (button.classList.contains('grade') ||
      (pointerReveal?.replaced && main.contains(button) && !button.closest('.wordPager'))) && repeatsReveal(e, pointerType, contact)) {
    e.preventDefault()
    // A swallowed pointer click may already have focused a rating. Space
    // must still turn the card rather than activate that rating.
    const field = main.querySelector('#spelling')
    if (field) field.focus({preventScroll:true})
    else focusReadingStart($('.flash'))
    const interval = button.classList.contains('grade') && button.querySelector('small')
    if (interval) {
      interval.querySelector('.gradeHint')?.remove()
      const hint = document.createElement('span')
      hint.className = 'gradeHint'
      hint.setAttribute('role', 'status')
      interval.append(hint)
      hint.textContent = '再点'
      tide.animate(hint, [{ opacity: 0, scale: .9 }, { opacity: 1, scale: 1 }], 180)
      setTimeout(() => hint.remove(), 1800)
    }
    return
  }
  if (button?.form?.id === 'test' && button.type === 'submit' && e.detail && !answer &&
      button.form.requestSubmit && page === 'study' && historyIndex === null) {
    // Preserve constraint validation. Arm only on accepted pointer submissions.
    e.preventDefault()
    const item = current()
    button.form.requestSubmit(button)
    if (s.session && current() === item && answer)
      pointerReveal = {item, answer, replaced:true, x:e.clientX, y:e.clientY, time:e.timeStamp, type:pointerType}
    return
  }
  if (button?.hasAttribute('data-act')) {
    e.preventDefault()
    if (button.classList.contains('grade') && e.detail) tide.burst(e, button)
    pointerReveal = undefined
    act(button.dataset.act, button, e)
    const replaced = /^(returnStudy|browse|jumpWord|conceal|flipCloud|grade|advance|choice|unknown)( |$)/.test(button.dataset.act)
      || !!button.closest('.foldDialog')
    if (e.detail && s.session && historyIndex === null &&
        (replaced || (['reveal','flipCloud'].includes(button.dataset.act) && answer))) {
      pointerReveal = {
        item: current(), answer, replaced, graded: button.classList.contains('grade'),
        x: e.clientX, y: e.clientY, time: e.timeStamp, type: pointerType,
      }
    }
  }
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      // The backdrop can disappear between taps, exposing a live grade.
      if (e.detail && page === 'study' && s.session && historyIndex === null)
        pointerReveal = { item:current(), answer, replaced:true, x:e.clientX, y:e.clientY, time:e.timeStamp, type:pointerType }
      tide.closeDialog(modal)
    }
  }
})
document.addEventListener('input', (e) => {
  if (e.target.matches('textarea[data-note]')) updateNote(e.target)
  if (e.target.id === 'spelling') {
    // Keep the first edit time, even when correcting or clearing a draft.
    if (current().draftAt === undefined && (s.session.draft || e.target.value))
      current().draftAt = s.session.draft ? 0 : Date.now()
    s.session.draft = e.target.value
    // Echo only the learner's own input. Never ship the answer into a hint.
    const gap = e.target.form?.parentElement?.querySelector('.recallGap')
    if (gap) gap.textContent = e.target.value
    clearTimeout(draftTimer)
    draftTimer = setTimeout(persist, 400)
  }
  if (e.target.id === 'query' && !e.isComposing && !e.target.dataset.composing)
    queryChanged(e.target)
})
document.addEventListener('compositionstart', (e) => {
  if (e.target.id === 'query') e.target.dataset.composing = '1'
})
document.addEventListener('compositionend', (e) => {
  const input = e.target
  if (input.id !== 'query' || !modal.open || input !== $('#query')) return
  delete input.dataset.composing
  queryChanged(input)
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
    // The redraw replaces the launcher. Skip the usual page-heading focus.
    go(page, {restoreView:{
      top: window.scrollY,
      focus: () => returnToPlan(main.querySelector('[data-act=plan]')),
    }})
    notify('学习计划已更新')
  } else if (e.target.id === 'settings') {
    const data = new FormData(e.target)
    const changesAccount =
      (data.get('appearance') !== 'system' && s.theme !== data.get('appearance')) ||
      s.goal !== Number(data.get('goal')) || s.batch !== Number(data.get('batch')) ||
      ['accent', 'voice', 'order'].some(key => s[key] !== data.get(key)) ||
      s.autoplay !== data.has('autoplay')
    if (changesAccount && !allowFirstEdit()) return
    const mode = data.get('wind')
    if (['system','full','quiet'].includes(mode) && mode !== windMode) {
      windMode = mode
      try {localStorage.setItem('yaji:wind',mode)} catch {}
      windState()
    }
    YajiBuddy.choose(data.get('partner'))
    selectDisplay(data.get('appearance'))
    s.goal = Number(data.get('goal'))
    s.batch = Number(data.get('batch'))
    s.accent = data.get('accent')
    s.voice = data.get('voice')
    let voiceSaveFailed = false
    try {
      for (const [accent, uri] of pendingVoices)
        localStorage.setItem('yaji:voice:' + accent, uri)
    } catch {
      voiceSaveFailed = true
    }
    s.order = data.get('order')
    s.autoplay = data.has('autoplay')
    adjustBatch(s)
    persist()
    tide.closeDialog(modal)
    if (page === 'study' && !s.session) go('home')
    else {
      if (page === 'study') {
        head()
        go(page)
      } else {
        const trigger = $('header [data-act=settings]')
        go(page, {restoreView: {
          top: window.scrollY,
          month: monthOffset,
          focus: () => returnToPlan(trigger),
        }})
      }
    }
    if (voiceSaveFailed) notify('设备音色偏好保存失败')
    else confirmAt($('header [data-act=settings]'), '设置已保存')
  } else if (e.target.id === 'retype') {
    const input = e.target.querySelector('input')
    if (input.value.trim().toLowerCase() === expectedAnswer(current())) {
      correctedInGroup.add(current())
      e.target.hidden = true
      $('#retypeStatus').textContent = '这次拼对了！'
      $('#retypeStatus').classList.add('textGreen')
      $('.correction').classList.add('corrected')
      $('.correction b').hidden = true
      $('[data-act="advance"]').focus()
    } else {
      const retry = input.value.trim()
      if (retry) $('#spellReview').innerHTML = spellingReview(current(), retry)
      $('#retypeStatus').textContent = '再看看正确拼写'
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
  // Escape belongs to the IME. Native search inputs may also clear the
  // committed prefix or cancel the dialog unless we suppress that action.
  if (e.key === 'Escape' && modal.open && e.target.id === 'query' &&
      (e.isComposing || e.target.dataset.composing || e.keyCode === 229)) {
    e.preventDefault()
    return
  }
  if (e.defaultPrevented || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || !s) return
  if (modal.open) {
    // Some WebKit builds deliver Escape to the search input but send
    // neither search nor dialog cancel. Leave composition in the input.
    if (!modal.inert && !e.shiftKey && ['ArrowLeft','ArrowRight'].includes(e.key) &&
        e.target.dataset?.act?.startsWith('readPick ')) {
      e.preventDefault()
      const next = e.key === 'ArrowLeft' ? e.target.previousElementSibling : e.target.nextElementSibling
      if (next) { next.focus(); next.click() }
      return
    }
    if (e.target.id === 'query' && e.key === 'Escape' && !modal.inert &&
        !e.shiftKey &&
        modal.contains(e.target) && !modal.querySelector('[data-act=close]')?.disabled) {
      e.preventDefault()
      if (e.target.value) {
        e.target.value = ''
        queryChanged(e.target)
      } else tide.closeDialog(modal)
      return
    }
    if (e.target.id === 'query' && !modal.inert &&
        !e.target.dataset.composing && !e.shiftKey && e.keyCode !== 229 &&
        (e.key === 'Enter' || e.key === 'ArrowDown') && filter) {
      const first = $('#results .result button') || $('#results .readMore')
      if (!first) return
      e.preventDefault()
      if (e.key === 'Enter') first.click()
      else first.focus()
    }
    return
  }
  if (e.key === 'Escape' && page === 'study' && !main.inert && s.session) {
    const tools = main.querySelector('.readingTools[aria-expanded=true]')
    // A hidden toggle after rotating to desktop must not swallow Escape.
    if (tools?.getClientRects().length) {
      e.preventDefault()
      if (e.repeat) return
      tools.setAttribute('aria-expanded','false')
      tools.setAttribute('aria-label','学习工具')
      tools.focus({preventScroll:true})
      fitExampleJump()
      return
    }
    if (e.repeat) return
    return historyIndex !== null ? browseWord(s.session.index-historyIndex) : go(resumePage)
  }
  if (e.target.matches('input,select,textarea,summary,a')) return
  if (e.key === '/') {
    e.preventDefault()
    act('search', null, e)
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
// advance persists the updated time and score together, in the same task.
function tick(bundleWithScore = false) {
  const now = Date.now()
  if (page === 'study' && historyIndex === null && !modal.open && s?.session && !failed) {
    const elapsed = Math.floor((Math.min(now, lastActive + 45000) - lastTick) / 1000)
    if (elapsed > 0) {
      lastTick = addStudyTime(s, lastTick, lastTick + elapsed * 1000)
      if (!bundleWithScore) persist()
    }
  } else lastTick = now
  if (!bundleWithScore && draftTimer !== undefined) persist()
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
// Mobile keyboards can resize just the visual viewport after focus has settled.
// Scroll the card's own reading area, keeping both the comparison and status
// in view when they fit. On very short screens the input takes priority.
function revealSpellingInput() {
  const focus = document.activeElement
  if (modal.open || !focus?.matches?.('.flash, #spelling, #retype input, #retype button')) return
  const input = focus.matches('input') ? focus : main.querySelector('#retype:not([hidden]) input')
  if (!input) return
  const paper = input.closest('.paper')
  if (!paper) return
  const response = input.closest('.response')
  const area = response && response.scrollHeight > response.clientHeight ? response : paper
  const bounds = area.getBoundingClientRect()
  const view = window.visualViewport
  const top = Math.max(bounds.top, view?.offsetTop ?? 0) + 4
  const bottom = Math.min(bounds.bottom, view ? view.offsetTop + view.height : innerHeight) - 4
  if (bottom <= top) return
  const feedback = input.closest('.correction')?.getBoundingClientRect()
  // Restore the word and pronunciation when the keyboard closes.
  if (feedback && bounds.top >= top - 4 && feedback.bottom + area.scrollTop <= bottom) {
    area.scrollTop = 0
    return
  }
  const target = feedback && feedback.height <= bottom - top ? feedback : input.getBoundingClientRect()
  if (target.bottom > bottom) area.scrollTop += target.bottom - bottom
  else if (target.top < top) area.scrollTop += target.top - top
}
window.addEventListener('resize', fitExampleJump)
window.addEventListener('resize', revealSpellingInput)
window.visualViewport?.addEventListener('resize', revealSpellingInput)
document.addEventListener('focusin', revealSpellingInput)
window.addEventListener('blur', silence)
modal.addEventListener('close', () => {
  if (modal.open) return
  listQuery = listPosition = filter = ''
  backup = null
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
  unbindPlan?.()
  clearTimeout(dialogCleanup)
  // Stop listeners and audio immediately, but leave the whole surface intact
  // for the 220 ms native exit. The tour reopens the unsaved settings form.
  if (!afterDialogClose.includes(previewMotion)) {
    const title = modal.firstElementChild
    dialogCleanup = setTimeout(() => {
      if (!modal.open && modal.firstElementChild === title) modal.innerHTML = ''
    }, 250)
  }
  for (const callback of afterDialogClose.splice(0)) callback()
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
    : await sw.register('./sw.js?v=37tide24pages1', { updateViaCache: 'none' })
  if (registration.installing) {
    const installing = registration.installing
    installing.addEventListener('statechange', () => {
      if (installing.state === 'redundant' && !registration.active && navigator.onLine)
        notify('离线资源暂未就绪，请联网刷新重试')
    })
  }
  if (own && navigator.onLine) registration.update().catch(() => {})
  window.addEventListener('online', () => registration.update().catch(() => {}))
}
let completing, retryOffline
function completeVocabulary(priority) {
  if (!starter && dict) return Promise.resolve()
  if (!completing) {
    completing = fullVocabulary(priority).then(({ words, ipa }) => {
      dict = words
      uk = ipa
      starter = null
      // A later successful lookup can also recover an interrupted install
      // while the browser stays online, with no new online event.
      retryOffline?.()
    }).finally(() => { completing = null })
  }
  return completing
}

async function boot() {
  try {
    const fast = web && !navigator.serviceWorker?.controller
    const account = fast && useAccounts && hasLogin()
    const [stored] = await Promise.all([guest.load(), fast || completeVocabulary('high')])
    if (fast) starter = await starterVocabulary(stored, canonical, account).catch(() => null)
    // A login or logout in another tab invalidates the selected fast path.
    if (starter && account === (useAccounts && hasLogin())) {
      dict = starter.words
      uk = starter.ipa
      setStarterClips(starter.clips)
    } else await completeVocabulary('high')
    const catalog = starter?.index || dict
    headwords = Object.keys(catalog)
    lists = Object.fromEntries(Object.keys(books).map((b) => [b, []]))
    for (const key of headwords) {
      for (const book of catalog[key].b) lists[book].push(key)
    }
    const validation = account ? catalog : dict
    s = await cloud.boot(validation, validate(stored, validation))
    readAddDraft()
    // Keep a returning reader's saved theme. New devices start in system mode.
    if (!displayRoot.dataset.appearance && !cloud.signedIn && !s.revision && s.theme === 'light')
      selectDisplay('system')
    go('home')
    if (cloud.signedIn) cloud.schedule(150)
    window.speechSynthesis?.getVoices()
    if (web) {
      // Allow the first tap and foreground recording to start first. Share
      // this fetch with interactive requests and retry after a disconnection.
      const prepare = async (retry = true) => {
        try {
          await completeVocabulary('low')
          // An earlier interactive download may have failed. Refresh only
          // the still-open search that is showing the retry message.
          const input = $('#query')
          if (input?.dataset.incomplete && liveSearch(input)) {
            delete input.dataset.incomplete
            refreshRows(input, searchRevision, results)
          }
          if ('serviceWorker' in navigator) await enableOffline()
        } catch {
          if (retry && navigator.onLine) {
            setTimeout(() => prepare(false), 1500)
            return
          }
          notify('完整词库或离线资源暂未就绪，联网后重试')
          const recover = () => {
            window.removeEventListener('online', recover)
            retryOffline = null
            prepare()
          }
          if (starter) retryOffline = recover
          window.addEventListener('online', recover, { once: true })
        }
      }
      if (starter) setTimeout(prepare, 850)
      else prepare()
    }
    setInterval(() => {
      if (document.hidden || failed) return
      tick()
      if (page === 'stats') refreshReviewPlan()
      if (page === 'stats' && !modal.open) refreshTrendDate()
      if (
        !modal.open &&
        page === 'home' &&
        (lastDate !== day() ||
          countDue() !== Number($('.hero')?.dataset.due))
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
function readerGesture(act){
  const [key,value]=(act||'').split(' ')
  if(key==='grade')return ['again','think','win'][Number(value)]||'leaf'
  if(/^(delete|remove|removeAudio|clearQuery|unknown)$/.test(key))return 'erase'
  if(/^(close|returnStudy|backWord|backList|stop|guestPreview)$/.test(key))return 'bye'
  if(/^(play|line|pace|cue|hearCue|sound|echoLine|dictation|audition)$/.test(key))return 'listen'
  if(/^(star|collect|add|save|note|confirm|export|restore)$/.test(key))return 'leaf'
  if(/^(reveal|conceal|flipCloud|browse|jumpWord|detail|search|nextLetter|month|translate)$/.test(key))return 'read'
  if(/^(daily|resume|start|go|advance|switch|resumeStudy)$/.test(key))return 'hop'
  return 'nod'
}

// Non-blocking feedback prioritizes the clicked control. Dialog feedback is rendered
// inside the top layer. No event here dispatches an action or delays a navigation.
function installReaderFeedback(motion){
  let lastPress
  function ping(el,kind,pt){
    if(!el||motion.matches||!el.isConnected||!el.animate)return
    const layer=el.closest('dialog[open]')||document.body
    const ring=document.createElement('span')
    ring.setAttribute('aria-hidden','true')
    ring.className='erSignal '+kind
    const rect=pt?null:el.getBoundingClientRect()
    const px=pt?pt.x:rect.left+rect.width/2,py=pt?pt.y:rect.top+rect.height/2
    ring.style.left=px+'px';ring.style.top=py+'px'
    layer.append(ring)
    const fade=ring.animate([{opacity:0,transform:'scale(.25)'},{opacity:.85,offset:.22},{opacity:0,transform:kind==='erase'?'translateY(8px) scale(.5)':'scale(1.25)'}],
      {duration:kind==='holding'?610:340,easing:'ease-out'})
    const remove=()=>ring.remove()
    fade.onfinish=fade.oncancel=remove
    setTimeout(remove,700)
  }
  function reset(){if(lastPress)clearTimeout(lastPress.timer);lastPress=null}
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||e.button!==0||motion.matches)return
    reset()
    const el=e.target.closest('button,summary,a,label,[role=button]')
    if(!el||el.disabled||el.closest('.yj-layer,.greet,.flowDock'))return
    const p=lastPress={x:e.clientX,y:e.clientY,id:e.pointerId}
    p.timer=setTimeout(()=>{if(lastPress===p)ping(el,'holding',p)},385)
  },{capture:true,passive:true})
  document.addEventListener('pointermove',e=>{
    if(lastPress&&lastPress.id===e.pointerId&&Math.hypot(e.clientX-lastPress.x,e.clientY-lastPress.y)>7)reset()
  },{passive:true})
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,reset,true)
  window.addEventListener('blur',reset)
  document.addEventListener('click',e=>{
    const b=e.target.closest('button,summary,[role=button],label')
    if(!b||b.disabled||motion.matches||b.closest('.yj-layer,.greet,.flowDock'))return
    const kind=readerGesture(b.dataset.act)
    if(kind==='erase'||kind==='bye'||kind==='leaf'||e.detail===0||b.matches('summary,[data-context],label')){
      ping(b,kind,e.detail?{x:e.clientX,y:e.clientY}:null)
    }
  },true)
}

installReaderFeedback(reduceMotion)
boot()
