import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {runInNewContext} from 'node:vm'

const app = readFileSync('app.js', 'utf8')
const buddy = readFileSync('buddy.js', 'utf8')
function section(code, from, to) {
  const start = code.indexOf(from)
  const end = code.indexOf(to, start)
  assert.ok(start >= 0 && end > start, from)
  return code.slice(start, end)
}

function card(row, clickType = 'touch') {
  const events = {}
  const actions = []
  const hints = []
  const controls = {
    querySelector: () => hints[0],
    querySelectorAll: () => row?.map(box => ({getBoundingClientRect: () => box})) || [],
    append(hint) { hints.push(hint) },
  }
  const item = {}
  const context = {
    document: {
      addEventListener(type, callback) { events[type] = callback },
      createElement() { return {setAttribute() {}, remove() { hints.splice(hints.indexOf(this), 1) }} },
    },
    setTimeout() {},
    current: () => item, historyIndex: null, s: {session: {}}, answer: null,
    main: {contains: () => true, querySelector: () => null}, modal: {},
    focusReadingStart() {}, $() {}, tide: {burst() {}, animate() {}},
    act(action) {
      actions.push(action)
      context.answer = action === 'reveal' ? {} : null
    },
  }
  runInNewContext(section(app, 'function repeatsPointer(', 'function recallRound(') +
    section(app, 'let pointerReveal', "document.addEventListener('input'"), context)
  function tap(act, x, down, up, detail = 1, y = 784, input = 'touch') {
    const grade = act.startsWith('grade')
    const left = act === 'grade 2' ? 260 : 130
    const button = {
      parentElement: controls,
      dataset: {act}, classList: {contains: name => grade && name === 'grade'},
      querySelector: selector => grade && selector === 'small' ? controls : null,
      hasAttribute: name => name === 'data-act',
      closest(selector) {
        return selector === 'button' || (grade && selector === 'button.grade') ? this : null
      },
      getBoundingClientRect: () => row?.[Number(act.at(-1))] || ({left, right: left + 120, top: 750, bottom: 810}),
    }
    const event = {target: button, clientX: x, clientY: y, detail, pointerId: down,
      isPrimary: true, pointerType: input, preventDefault() {}}
    if (detail) events.pointerdown({...event, timeStamp: down})
    if (clickType === 'legacy') { delete event.pointerType; delete event.pointerId }
    if (clickType === 'mouse') Object.assign(event, {pointerType: 'mouse', pointerId: 1})
    events.click({...event, timeStamp: up})
  }
  return {actions, tap, hints}
}

test('quick taps on the newly revealed rating explain that no rating was recorded', () => {
  const {tap, actions, hints} = card()
  tap('reveal', 195, 0, 40)
  tap('grade 1', 195, 119, 122)
  tap('grade 1', 195, 190, 210)
  assert.deepEqual(hints.map(hint => hint.textContent), ['再点'])
  assert.deepEqual(actions, ['reveal'])
  tap('grade 1', 195, 500, 520)
  assert.deepEqual(actions, ['reveal', 'grade 1'])
})

test('touching the replacement rating during reveal cannot grade on a late lift', () => {
  for (const drift of [0, 22, 23, 36]) {
    const {tap, actions} = card()
    tap('reveal', 195, 0, 40)
    tap('grade 1', 195 + drift, 160, 410)
    assert.deepEqual(actions, ['reveal'])
    tap('grade 1', 195, 760, 800)
    assert.deepEqual(actions, ['reveal', 'grade 1'])
  }
})

test('changing ratings and keyboard activation remain immediate', () => {
  const {tap, actions} = card()
  tap('reveal', 195, 0, 40)
  tap('grade 2', 320, 110, 160)
  tap('reveal', 320, 240, 310, 2)
  assert.deepEqual(actions, ['reveal', 'grade 2'])
  tap('reveal', 320, 320, 330)
  tap('grade 1', 195, 330, 330, 0)
  assert.deepEqual(actions, ['reveal', 'grade 2', 'reveal', 'grade 1'])
})

test('mobile and desktop drag frames preserve the pickup point and stay on screen', () => {
  for (const width of [390, 1440]) {
    const drag = runInNewContext(section(buddy, 'function dragFrame(', 'function drag(p)') +
      '\ndragFrame', {
        innerWidth: width, innerHeight: 844, document: {documentElement: {clientWidth: width}},
        cap: (v, lo, hi) => Math.min(hi, Math.max(lo, v)),
      })
    const press = {px: 160, py: 320, side: .26, high: .36}
    const frame = drag(press)
    assert.equal(frame.x + frame.w * press.side, press.px)
    assert.equal(frame.y + frame.h * press.high, press.py)
    const edge = drag({...press, px: -20, py: 900})
    assert.equal(edge.x, 0)
    assert.equal(edge.y + edge.h, 844)
  }
})


test('a real mouse press after a touch keeps the mouse rating threshold', () => {
  const {tap, actions} = card(undefined, 'mouse')
  tap('reveal', 195, 0, 40)
  tap('grade 1', 218, 150, 185, 1, 784, 'mouse')
  assert.deepEqual(actions, ['reveal', 'grade 1'])
})

test('23px reach from rating gutters or lower reveal edge cannot silently grade', () => {
  for (const [left, right] of [[115.25, 204.71875], [139.515625, 250.453125]]) {
    const width = right - left
    const row = [-1, 0, 1].map(i => ({
      left: left + i * (width + 5), right: right + i * (width + 5), top:429, bottom:485,
    }))
    for (const clickType of ['touch', 'legacy', 'mouse']) for (const lift of [180,510]) {
      for (const [x,y,dx,dy] of [[left-2,466,23,0],[right+2,466,-23,0],[left+32,488,23,-8]]) {
        const {tap,actions}=card(row,clickType)
        tap('reveal',x,0,40,1,y)
        tap('grade 1',x+dx,140,lift,1,y+dy)
        assert.deepEqual(actions,['reveal'])
        tap('grade 1',x+dx,825,860,1,y+dy)
        assert.deepEqual(actions,['reveal','grade 1'])
      }
      const {tap,actions}=card(row,clickType)
      tap('reveal',right-9,0,40,1,466)
      tap('grade 2',right+14,140,lift,1,466)
      assert.deepEqual(actions,['reveal','grade 2'])
    }
  }
})

// Keyboard and touch use the same tools toggle. Exercise the actual branches
// without opening a session or importing a user's saved state.
test('compact study tools dismiss before leaving, and restore keyboard focus',()=>{
  const action=section(app,"    case 'readingTools': {","\n    case ")
  const dismiss=section(app,"  if (e.key === 'Escape' && page === 'study'","  if (e.target.matches('input,select,textarea,summary,a'))")
  let shown=true, focused='', exits=0, layouts=0
  const attributes={'aria-expanded':'false'}
  const button={
    setAttribute(k,v){attributes[k]=v},getAttribute:k=>attributes[k],
    getClientRects:()=>shown?[{}]:[],focus(){focused='toggle'}
  }
  const context={
    button, event:{detail:0}, $:()=>({focus(){focused='brand'}}),
    tide:{animate(){}},fitExampleJump(){layouts++},
    e:{key:'Escape',preventDefault(){}},page:'study',s:{session:{}},
    main:{querySelector:()=>attributes['aria-expanded']==='true'?button:null},
    historyIndex:null,resumePage:'home',go(){exits++},
  }
  const open=()=>runInNewContext("switch('readingTools'){"+action+"}",context)
  const escape=()=>runInNewContext("(()=>{"+dismiss+"})()",context)
  open()
  assert.equal(focused,'brand')
  assert.equal(attributes['aria-label'],'收起学习工具')
  escape()
  assert.equal(focused,'toggle')
  assert.equal(attributes['aria-expanded'],'false')
  assert.equal(layouts,2)
  context.e.repeat=true
  escape()
  assert.equal(exits,0)
  context.e.repeat=false
  escape()
  assert.equal(exits,1)
  context.event.detail=1
  open()
  assert.equal(focused,'toggle')
  shown=false
  escape()
  assert.equal(exits,2)
})

test('a long meaning exposes the shortcut and a widening card restores keyboard focus',()=>{
  const code=section(app,'function fitExampleJump()', 'function readyQuestion(')
  let active='jump',bottom=510
  const audio={focus(){active='audio'}}
  const paper={scrollTop:0,getBoundingClientRect:()=>({bottom:420})}
  const response={scrollTop:0}
  const meter={getBoundingClientRect:()=>({bottom:bottom-paper.scrollTop-response.scrollTop})}
  const jump={isConnected:true,hidden:false,focus(){active='jump'},
    parentElement:{querySelector:q=>q==='.sentenceMeter'?meter:audio},
    closest:q=>q==='.paper'?paper:response}
  const fit=runInNewContext(code+'\nfitExampleJump',{main:{querySelector:()=>jump},document:{activeElement:jump}})
  fit()
  assert.equal(jump.hidden,false)
  paper.scrollTop=44
  response.scrollTop=72
  fit()
  assert.equal(jump.hidden,false)
  assert.equal(active,'jump')
  bottom=403
  fit()
  assert.equal(jump.hidden,true)
  assert.equal(active,'audio')
})

test('sentence playback clears stale word status and brings the clipped meter into view',()=>{
  const code=section(app,"  const card = example?.closest?.('.wordSide')","  let heard = 0, since = null")
  for(const [bottom,auto,expected] of [[495,false,1],[398,false,0],[495,true,0]]){
    let scrolls=0
    const label={textContent:'已播完'}, row={dataset:{playback:'ended'}}
    const paper={getBoundingClientRect:()=>({bottom:420})}
    const card={classList:{contains:()=>true},querySelector:q=>({'.wordStatus':label,'.pron':row,'.paper':paper})[q]}
    const meter={getBoundingClientRect:()=>({bottom}),scrollIntoView(opts){if(opts.block==='nearest')scrolls++}}
    const example={closest:selector=>selector==='.wordSide'?card:null,querySelector:()=>meter}
    runInNewContext(code,{listener:null,example,echoRun:{automatic:auto}})
    assert.equal(label.textContent,'')
    assert.equal(row.dataset.playback,'idle')
    assert.equal(scrolls,expected)
  }
})
