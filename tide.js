// Pointer feedback lives outside the current view so a fast click can outlive its button.
export function installTide({main, modal, routes, go, reduced, browse}) {
  let rail, lens, buttons, selected = -1, gesture, pressed, frame, lastFrame
  let x, target, speed = 0, lastClick, scrollFrame, scrollEnd
  let preview = -1
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const labels = Object.keys(routes)
  const near = v => clamp(Math.floor(v), 0, labels.length - 1)
  const animate = (el, frames, duration, delay = 0) => {
    if (reduced.matches || !el?.animate) return
    return el.animate(frames, { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.78,.24,1)' })
  }
  function light(i) {
    if (i === preview) return
    buttons[preview]?.classList.remove('preview')
    preview = i
    buttons[i]?.classList.add('preview')
  }
  // Front and trailing edge travel separately. The text underneath stays put:
  // clip the second ink colour with the same Bézier path as the water.
  let dock, pocket, pool, rim, streak, trailing, cell = 0, depth = 0
  let folded = false, lastY = 0, travel = 0, wheelTime = 0, shortTouch
  const compactNames = labels.map(key => routes[key][0])
  const digits = n => Math.round(n*100)/100
  function measure() {
    const rect = getComputedStyle(buttons[0])
    cell = parseFloat(rect.width)
    depth = parseFloat(rect.height)
    if (cell && depth && x != null) paint()
  }
  function mount() {
    dock = document.createElement('div')
    dock.className = 'flowDock'
    rail.before(dock)
    dock.append(rail)
    rail.id = 'yaji-routes'
    pocket = document.createElement('button')
    pocket.type = 'button'
    pocket.className = 'flowPocket'
    pocket.setAttribute('aria-controls',rail.id)
    pocket.setAttribute('aria-expanded','true')
    pocket.inert = true
    pocket.addEventListener('click', e => {
      e.stopPropagation()
      fold(false)
      if (!e.detail) buttons[selected]?.focus({preventScroll:true})
    })
    dock.append(pocket)
    lens.innerHTML = '<span class="flowWater"></span><svg class="flowRim" aria-hidden="true"><path/><path/></svg>'
    pool = lens.querySelector('.flowWater')
    ;[rim,streak] = lens.querySelectorAll('path')
    buttons.forEach((button,i) => {
      const copy = document.createElement('span')
      copy.className = 'flowInk'
      const text = button.querySelector('span')
      button.setAttribute('aria-label',routes[labels[i]][0])
      button.dataset.short = copy.dataset.short = compactNames[i]
      copy.append(button.querySelector('svg').cloneNode(true),text.cloneNode(true))
      pool.append(copy)
    })
    // Observe a cell, never the collapsing outer shell. This also catches
    // desktop zoom and a dock reappearing after the phone's study screen.
    if (window.ResizeObserver) new ResizeObserver(measure).observe(buttons[0])
    else window.addEventListener('resize',measure)
    measure()
  }
  // Pulse both ink layers together while the clipping boundary travels.
  const crests = new WeakMap()
  function crest(next) {
    for (const point of [buttons[next],pool.children[next]]) {
      const art=point?.querySelector('svg')
      if (!art) continue
      crests.get(art)?.cancel()
      const motion = animate(art,[
        {scale:1,translate:'0 0'},
        {scale:'.84 .76',translate:'0 2px',offset:.17},
        {scale:'1.17 1.23',translate:'0 -4px',rotate:'-8deg',offset:.47},
        {scale:'1.06 .93',translate:'0 1px',rotate:'5deg',offset:.78},
        {scale:1,translate:'0 0',rotate:'0deg'}
      ],460,35)
      if (motion) crests.set(art,motion)
    }
  }
  function paint() {
    if (!cell || !depth) return
    const pos = clamp(x,0,labels.length-1)
    const lag = reduced.matches ? 0 : clamp(trailing-pos,-1.30,1.30)
    const bend = Math.min(1,Math.abs(lag)*1.65)
    const pull = Math.min(1,Math.abs(speed)/7)
    const last = (labels.length-1)*cell
    const a = Math.max(0, (pos + Math.min(0,lag)*.78)*cell - 2.2*pull)
    const b = Math.min(last+cell, (1+pos+Math.max(0,lag)*.78)*cell + 2.2*pull)
    const r = Math.min(depth/2-1, (b-a)/2-1)
    const h = depth-1, mid = depth/2, side = .552285*r
    const left = a+r, right = b-r, waist = (left+right)/2+lag*cell*.095
    const neck = Math.min(20,depth*.34)*bend
    const hw = (right-left)*.23
    const path = [
      'M',left,1,
      'C',left+hw,1,waist-hw,1+neck,waist,1+neck,
      'S',right-hw,1,right,1,
      'C',right+side,1,b,mid-side,b,mid,
      'S',right+side,h,right,h,
      'C',right-hw,h,waist+hw,h-neck,waist,h-neck,
      'S',left+hw,h,left,h,
      'C',left-side,h,a,mid+side,a,mid,
      'S',left-side,1,left,1,'Z',
    ].map(n=>typeof n==='number'?digits(n):n).join(' ')
    const offset = digits(pos*cell)
    lens.style.transform = 'translate3d('+offset+'px,0,0)'
    lens.style.setProperty('--anchor',-offset+'px')
    lens.style.setProperty('--glint',digits((a+b)*.5 + clamp(speed/10,-1,1)*cell*.32)+'px')
    lens.style.setProperty('--wake-size',digits((b-a)*.67)+'px')
    pool.style.clipPath = 'path("'+path+'")'
    rim.setAttribute('d',path)
    const glow = digits(clamp(right - 7 + Math.min(0,speed),left,right))
    streak.setAttribute('d','M'+digits(Math.max(left,glow-.23*cell))+' 2.4 Q'+glow+' 1.4 '+digits(right)+' 2.4')
    streak.style.opacity = 1-bend
    // Solid pill fallback for browsers without path clipping.
    lens.style.setProperty('--pull',digits(1+Math.abs(lag)*.39))
  }
  function step(t) {
    let dt = clamp((t-(lastFrame ?? t-12))/1000, .001, .14)
    lastFrame = t
    const pulling = gesture?.kind === 'nav' && gesture.drag
    const w = pulling ? 62 : 14.4
    while (dt > 0) {
      const h = Math.min(.004,dt)
      speed += ((target-x)*w*w - speed*w*(pulling?1.9:1.55))*h
      x += speed*h
      trailing += (x-trailing)*(1-Math.exp(-h*(pulling?26:10.5)))
      dt -= h
    }
    if (Math.abs(x-target)+Math.abs(speed)+Math.abs(trailing-target)<.007 || reduced.matches) {
      frame=lastFrame=undefined
      trailing=x=target
      speed=0
    } else frame=requestAnimationFrame(step)
    paint()
  }
  function aim(value,immediate=false) {
    if (!rail) return
    if (!immediate && !frame && x===value && target===value) return
    if (!immediate && !reduced.matches && target!==value && Number.isInteger(value) && !gesture?.drag)
      crest(value)
    target = clamp(value,0,labels.length-1)
    if (immediate || x===undefined || reduced.matches) {
      cancelAnimationFrame(frame)
      frame=lastFrame=undefined
      trailing=x=target
      speed=0
      paint()
    } else if (!frame) frame=requestAnimationFrame(step)
  }
  // Fold only on intentional vertical travel. Scrolling a dialog, typing or
  // scrubbing a tab must never move the controls beneath the pointer.
  function fold(next) {
    if (!dock || next===folded) return
    if (next && (selected<0 || gesture || departure || modal.open ||
      document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))) return
    const focused=next?rail.contains(document.activeElement):document.activeElement===pocket
    const keyboard=focused && document.activeElement.matches(':focus-visible')
    folded=next
    travel=0
    dock.classList.toggle('isPocket',next)
    if (!reduced.matches) animate(pocket.querySelector('svg'),[
      {rotate:next?'-110deg':'0deg',scale:.55},{rotate:'10deg',scale:1.24},{rotate:'0deg',scale:1}
    ],440,next?115:0)
    document.body.classList.toggle('navFolded',next)
    rail.inert=next
    pocket.inert=!next
    pocket.setAttribute('aria-expanded',String(!next))
    if (next) clearLight()
    if (keyboard) (next?pocket:buttons[selected])?.focus({preventScroll:true})
  }
  function intent(delta,top=false) {
    if (!dock || modal.open || selected<0 || gesture || departure) return
    if (top) {
      travel=0
      fold(false)
      return
    }
    if (!delta) return
    if (Math.sign(delta)!==Math.sign(travel)) travel=0
    travel+=delta
    if (travel>34) fold(true)
    if (travel< -14) fold(false)
  }
  function compactPage() {
    return document.documentElement.scrollHeight <= innerHeight+2
  }
  // Large monitors sometimes fit a whole page. Respect a wheel/swipe there
  // too, without padding the document with pretend content.
  document.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey || Math.abs(e.deltaX)>=Math.abs(e.deltaY) ||
        !compactPage() || e.target.closest?.('dialog,input,textarea,select')) return
    if(e.timeStamp-wheelTime>320) travel=0
    wheelTime=e.timeStamp
    intent(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1))
  },{passive:true})
  document.addEventListener('touchstart',e=>{
    shortTouch=e.touches.length===1 && !modal.open && selected>=0 &&
      !e.target.closest?.('dialog,input,textarea,select,.flowDock,.currentBook') ? e.touches[0] : null
  },{passive:true})
  document.addEventListener('touchend',e=>{
    if(!shortTouch || e.touches.length || !e.changedTouches.length) return
    const end=e.changedTouches[0]
    const dy=shortTouch.clientY-end.clientY
    if (Math.abs(dy)>Math.max(38,Math.abs(end.clientX-shortTouch.clientX)*1.4) && compactPage()) intent(dy)
    shortTouch=null
  },{passive:true})
  document.addEventListener('touchcancel',()=>{shortTouch=null},{passive:true})
  // Mobile URL bars and browser overlays can resize the viewport mid-scroll.
  // Keep the current mode unless the user rotates or widens the window.
  let lastWidth = innerWidth
  window.addEventListener('resize',()=>{
    if (lastWidth === innerWidth) return
    lastWidth = innerWidth
    lastY = Math.max(0,scrollY)
    travel = 0
    fold(false)
  },{passive:true})
  function reset() {
    rail.classList.remove('held')
    light(-1)
    aim(Math.max(selected, 0))
  }
  function select(route) {
    if (!rail) {
      rail = document.querySelector('nav')
      buttons = [...rail.querySelectorAll('button')]
      lens = rail.querySelector('.dropLens')
      mount()
      rail.addEventListener('pointerleave', () => {
        if (!gesture) rail.classList.remove('hovering')
      })
      rail.addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
        const i = buttons.indexOf(e.target)
        if (i < 0) return
        const dest = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[e.key]
        if (dest === undefined) return
        e.preventDefault()
        const index = (dest + buttons.length) % buttons.length
        go(labels[index], {focusNavigation:true})
        buttons[index].focus({ preventScroll:true })
      })
    }
    const old = selected
    selected = labels.indexOf(route)
    if (old !== selected) {
      fold(false)
      lastY = travel = 0
      if (selected >= 0) {
        const title = '展开导航，当前为' + routes[route][0]
        pocket.replaceChildren(buttons[selected].querySelector('svg').cloneNode(true))
        pocket.setAttribute('aria-label',title)
        pocket.title=title
      }
      if (!cell && selected >= 0) measure()
    }
    rail.classList.toggle('atRest', selected < 0)
    buttons.forEach((button, i) => {
      button.classList.toggle('current', i === selected)
      if (selected === i) button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    if (gesture?.kind !== 'nav') {
      light(-1)
      aim(Math.max(pendingTab >= 0 ? pendingTab : selected, 0), old < 0 || selected < 0)
    }
  }
  function burst(e, button) {
    if (reduced.matches || !document.body.animate) return
    const host = modal.open ? modal : document.body
    const rect = host === modal ? modal.getBoundingClientRect() : null
    const bloom = document.createElement('span')
    bloom.className = 'touchBloom'
    bloom.setAttribute('aria-hidden','true')
    host.querySelector('.touchBloom')?.remove()
    const grade = button?.classList.contains('grade')
    if (grade) bloom.classList.add('score', 's' + button.dataset.act.split(' ')[1])
    bloom.style.left = (e.clientX - (rect?.left || 0) + (rect ? modal.scrollLeft : 0)) + 'px'
    bloom.style.top = (e.clientY - (rect?.top || 0) + (rect ? modal.scrollTop : 0)) + 'px'
    if (rect) bloom.style.position = 'absolute'
    bloom.innerHTML = '<i></i><i></i><i></i>'
    host.append(bloom)
    const fx = bloom.animate([{opacity:.93},{opacity:1,offset:.23},{opacity:0}], {duration:475})
    fx.onfinish = fx.oncancel = () => bloom.remove()
  }
  function unpress() {
    pressed?.classList.remove('fingerDown')
    pressed = null
  }
  // Native vertical scrolling, text selection, form controls and system edge navigation win.
  function down(e) {
    if (!e.isPrimary) return cancel()
    if (e.pointerType === 'touch' && (e.clientX < 20 || e.clientX > innerWidth - 20)) return
    if (e.button !== 0 || e.ctrlKey || e.altKey || e.metaKey || !rail) return
    if (gesture) cancel()
    const recentSwipe = lastClick?.book === true && performance.now() - lastClick.at < 500
    lastClick = null
    const el = e.target
    if (!(el instanceof Element) || el.closest('.flowPocket,input,textarea,select,option,code,a,button:disabled')) return
    // Read the unpressed target before inserting the ripple or changing any
    // styles, so a dock press doesn't force a second style/layout pass.
    const first = !modal.open && rail.contains(el) ? buttons[0].getBoundingClientRect() : null
    pressed = el.closest('button:enabled,summary')
    if (pressed) {
      // Ratings show their color only after the click passes the reveal guard.
      if (!rail.contains(pressed) && !pressed.matches('.companion,.grade,[data-act=greet]')) burst(e, pressed)
      pressed.classList.add('fingerDown')
    }
    if (modal.open) return
    let kind
    let rect
    if (first) {
      kind = 'nav'
      rect = { left:first.left, top:first.top, width:first.width * buttons.length, height:first.height }
    } else if (main.contains(el) && !el.closest('details,form,.heat,.graph,.calendar,.example,.note,.versions,[contenteditable]')) {
      if (e.clientX < 22 || e.clientX > innerWidth - 22) return
      if (pressed?.closest('.currentBook')) kind = 'book'
      else if (selected >= 0) kind = 'page'
      else if (!pressed && el.closest('.lesson .wordFace, .lesson .section, .lesson:not([data-view=live]) .paper')) kind = 'browse'
      else if (el.closest('.wordSide .paper') && (!pressed || pressed.matches('.companion,.recallHints button')) &&
        main.querySelector('[data-act=reveal],[data-act=conceal]'))
        kind = 'card'
    }
    if (!kind) return
    gesture = {kind, rect, recentSwipe, id:e.pointerId, start:e.clientX, top:e.clientY, index:selected, dx:0,
      since:performance.now(), capture:pressed || el, original:el, node:kind==='browse'?main.querySelector('.flash'):kind==='card'?el.closest('.flash'):main}
    if (kind === 'nav') {
      const index = near((e.clientX - rect.left) / rect.width * labels.length)
      gesture.index = index
      rail.classList.add('held')
      rail.classList.remove('hovering')
      light(index)
      aim(index)
      capture()
    }
  }
  function capture() {
    const g = gesture
    // Moving implicit touch capture from a child to its button fires
    // lostpointercapture on the child and would cancel the drag.
    if (g.original.hasPointerCapture(g.id)) return
    try { g.capture.setPointerCapture(g.id) } catch {}
  }
  function onRail(g, e) {
    const r = g.rect
    return e.clientX >= r.left-8 && e.clientX <= r.left+r.width+8 &&
      e.clientY >= r.top-16 && e.clientY <= r.top+r.height+16
  }
  const hint = document.createElement('div')
  hint.className = 'swipeHint'
  hint.setAttribute('aria-hidden','true')
  document.body.append(hint)
  function follow(g, dx) {
    const forward = dx < 0
    const index = selected + (forward ? 1 : -1)
    const peer = g.kind === 'browse' && main.querySelector('[data-act="browse ' + (forward ? 1 : -1) + '"]:enabled')
    const next = g.kind === 'browse' ? peer?.getAttribute('aria-label') : g.kind === 'card' ? (g.node.classList.contains('revealed') ? '收起答案' : '查看答案') : routes[labels[index]]?.[0]
    g.index = next ? index : selected
    const distance = Math.sign(dx) * Math.min(75, Math.pow(Math.abs(dx), .88)) * (next ? 1 : .24)
    if (!reduced.matches) {
      g.node.style.translate = distance + 'px 0'
      if (g.kind === 'card') g.node.style.rotate = distance * .038 + 'deg'
    }
    if (g.kind === 'page' && next) {
      const ratio = clamp(-dx / Math.min(innerWidth * .42, 180), -1, 1)
      aim(selected + ratio)
      light(Math.round(selected + ratio))
    } else if (g.kind === 'page') reset()
    // Keep the paper moving with each sample. Only the change in direction
    // requires a new hint, avoiding repeated text layout while dragging.
    if (g.forward !== forward) {
      g.forward = forward
      hint.classList.toggle('on', !!next)
      hint.classList.toggle('left', !forward)
      hint.textContent = next ? (forward ? next + '  ‹' : '›  ' + next) : ''
    }
  }
  function move(e) {
    const g = gesture
    if (!g || g.id !== e.pointerId) return
    const dx = e.clientX - g.start
    const dy = e.clientY - g.top
    g.dx = dx
    if (g.kind === 'book') {
      if (Math.hypot(dx,dy)>10) g.drag=true
      if (g.drag || !g.capture.contains(document.elementFromPoint(e.clientX, e.clientY))) unpress()
      return
    }
    if (g.kind === 'nav') {
      const pos = (e.clientX - g.rect.left) / g.rect.width * buttons.length
      const valid = onRail(g,e)
      if (!valid) { unpress(); reset(); return }
      if (g.drag || Math.abs(dx) > 5) {
        g.drag = true
        unpress()
        if (!rail.classList.contains('held')) rail.classList.add('held')
        g.index = near(pos)
        aim(pos-.5)
        light(g.index)
      }
      return
    }
    if (!g.drag && Math.hypot(dx, dy) < 10) return
    unpress()
    if (!g.drag) {
      if (Math.abs(dx) < Math.abs(dy)*1.35 || window.getSelection()?.type === 'Range') return cancel()
      g.drag = true
      capture()
      document.body.classList.add('tracking')
    }
    follow(g, dx)
  }
  function finish(e) {
    const g = gesture
    // Touch uses implicit pointer capture even after leaving the button.
    const leftBook = g?.kind === 'book' && e &&
      (!pressed || !g.capture.contains(document.elementFromPoint(e.clientX, e.clientY)))
    unpress()
    if (!g || e && g.id !== e.pointerId) return
    gesture = null
    document.body.classList.remove('tracking')
    hint.classList.remove('on')
    const navDrag = g.kind === 'nav'
    // Chromium can suppress the compatibility click immediately after a
    // horizontal swipe. Handle only the next short tap on the book itself.
    const tapAfterSwipe = g.kind === 'book' && g.recentSwipe && e?.pointerType === 'touch' &&
      !g.drag && !leftBook && performance.now() - g.since < 400 &&
      g.capture.matches('.bookTitle,.cover') && Math.hypot(e.clientX-g.start,e.clientY-g.top) <= 10
    if (e && (navDrag || g.drag || leftBook || tapAfterSwipe))
      lastClick = {book:g.kind === 'book' && g.drag,x:e.clientX,y:e.clientY,at:performance.now()}
    if (tapAfterSwipe) g.capture.click()
    if (navDrag) {
      const inside = e && onRail(g,e)
      const idx = inside ? near((e.clientX - g.rect.left) / g.rect.width * buttons.length) : selected
      rail.classList.remove('held')
      light(-1)
      // The highlighted tab is still the old one during exit. Tapping it
      // again must supersede the pending route. Repeated taps on the
      // destination keep the original animation deadline.
      if (inside && idx === pendingTab) aim(idx)
      else if (inside && (idx !== selected || departure)) go(labels[idx])
      else {
        if (inside && !g.drag && !reduced.matches) crest(idx)
        aim(Math.max(idx,0))
        if (inside) window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
      }
      return
    }
    if (!g.drag || g.kind==='book') return
    const dx = e ? e.clientX - g.start : 0
    const far = Math.abs(dx) >= Math.min(96, Math.max(52, innerWidth * .17))
    const flick = Math.abs(dx) >= 35 && performance.now() - g.since < 220
    const valid = e && g.original.isConnected && !modal.open && (far || flick)
    const shift = g.node.style.translate
    const turn = g.node.style.rotate
    g.node.style.translate = g.node.style.rotate = ''
    if (g.kind === 'browse') {
      const step = dx < 0 ? 1 : -1
      if (valid && main.querySelector('[data-act="browse ' + step + '"]:enabled')) browse(step)
      else animate(g.node,[{translate:shift},{translate:'none'}],205)
      return
    }
    if (valid && g.kind === 'card') {
      // Never derive a score from a drag.
      main.querySelector('[data-act=reveal],[data-act=conceal]')?.click()
    } else if (valid && labels[selected + (dx < 0 ? 1 : -1)]) {
      go(labels[selected + (dx < 0 ? 1 : -1)])
    } else animate(g.node, [{translate:shift, rotate:turn||'none'}, {translate:'none',rotate:'none'}],240)
    if (!valid || g.kind === 'page' && pendingTab < 0) reset()
  }
  function cancel() { finish(null) }
  document.addEventListener('pointerdown', down, {passive:true})
  document.addEventListener('pointermove', move, {passive:true})
  document.addEventListener('pointerup', finish, true)
  for (const type of ['pointercancel','lostpointercapture']) {
    document.addEventListener(type, e => {
      if (gesture?.id === e.pointerId || !gesture) cancel()
    }, true)
  }
  // Browsers may also synthesize a click on the element under a completed drag.
  document.addEventListener('click', e => {
    if (!e.detail) {
      const button = e.target.closest?.('button:enabled,summary')
      if (button && !dock?.contains(button)) {
        const box = button.getBoundingClientRect()
        burst({clientX:box.left+box.width/2,clientY:box.top+box.height/2},button)
      }
      return
    }
    if (!lastClick || performance.now() - lastClick.at > 600) return
    if (Math.hypot(e.clientX-lastClick.x, e.clientY-lastClick.y) < 16) {
      e.preventDefault()
      e.stopImmediatePropagation()
      lastClick = null
    }
  },true)
  window.addEventListener('blur', cancel)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancel()
      if (departure) finishNavigation()
    }
  })
  window.addEventListener('resize', () => { if (gesture) cancel() })
  reduced.addEventListener('change', () => {
    cancel()
    if (rail) reset()
    if (reduced.matches) {
      clearLight()
      finishNavigation()
      finishDialogChange()
      for (const dialog of closingDialogs.keys()) closeDialog(dialog)
      for (const a of document.getAnimations()) a.cancel()
    }
  })

  // One shared light, sampled once per paint. Native panning and pinch remain enabled.
  const surfaces = '.drill,.shortcut,.personal,.shelf,.choice,.planChoices label,.panel:not(.flash),.voiceTry,.leafRow,.todayGrid.hero,.wordSide .wordFace,.recallHints button,.pron button,.primary:not(.grade),.cardModes button,.wordPager,.listenLine,.totals button,.search,.fd-cardFace'
  const litSurfaces = new Set()
  let lightFrame, latestPoint, mousePoint, touchActive=false
  const clearLight = () => {
    cancelAnimationFrame(lightFrame)
    lightFrame = latestPoint = mousePoint = undefined
    rail?.classList.remove('hovering')
    for (const surface of litSurfaces) surface.classList.remove('glowing')
    litSurfaces.clear()
  }
  function glow() {
    const point=latestPoint
    lightFrame=latestPoint=undefined
    if (!point || reduced.matches || document.hidden || !rail) return
    const {x:px,y:py,touch}=point
    const nav = rail.getBoundingClientRect()
    const over = !folded && !modal.open && nav.width && px>=nav.left && px<=nav.right && py>=nav.top && py<=nav.bottom
    // Collect geometry before mutating classes or properties. Filter out inactive screens.
    const hits = new Map()
    const reach = touch ? 113 : 145
    if (!over) {
      // A long catalogue can have hundreds of rows. Only measure the
      // surfaces under the pointer and their immediate neighbours.
      const visible = new Set()
      const hit = document.elementFromPoint(px,py)
      const root = modal.open ? modal : document.body
      for (let el=hit?.closest(surfaces); el && root.contains(el); el=el.parentElement?.closest(surfaces)) {
        visible.add(el)
        for (const adj of [el.previousElementSibling,el.nextElementSibling]) {
          if (adj?.matches(surfaces)) visible.add(adj)
        }
      }
      if (!visible.size && hit && root.contains(hit)) {
        const group=hit.closest('.quick,.drills,.books,.planChoices,.choices,.pron')
        if (group) for (const el of group.children) {
          if (el.matches(surfaces)) visible.add(el)
          if (visible.size===6) break
        }
      }
      for (const el of visible) {
        const r=el.getBoundingClientRect()
        if (!r.width || !r.height || r.bottom<0 || r.top>innerHeight || r.left>px+reach || r.right<px-reach) continue
        const dx=Math.max(r.left-px,0,px-r.right)
        const dy=Math.max(r.top-py,0,py-r.bottom)
        const distance=Math.hypot(dx,dy)
        if (distance>=reach) continue
        hits.set(el,[px-r.left, py-r.top, (1-distance/reach)**1.3, r.width])
      }
    }
    rail.classList.toggle('hovering',!!over)
    if (over) {
      rail.style.setProperty('--hoverX',(px-nav.left)+'px')
      rail.style.setProperty('--hoverY',(py-nav.top)+'px')
      rail.style.setProperty('--glow-pos',clamp((px-nav.left)/nav.width*100,0,100)+'%')
    }
    for (const el of litSurfaces) if(!hits.has(el)){
      el.classList.remove('glowing')
      litSurfaces.delete(el)
    }
    for (const [el,[x,y,a,w]] of hits) {
      el.style.setProperty('--light-x', x.toFixed(1)+'px')
      el.style.setProperty('--light-y', y.toFixed(1)+'px')
      el.style.setProperty('--light-strength', a.toFixed(3))
      el.style.setProperty('--hotspot',(y-(touch?21:0)).toFixed(1)+'px')
      el.style.setProperty('--ratio',clamp(x/w,0,1).toFixed(3))
      if (!litSurfaces.has(el)) {el.classList.add('glowing');litSurfaces.add(el)}
    }
  }
  function sample(p,touch) {
    if (reduced.matches || !rail || document.hidden) return
    latestPoint={x:p.clientX, y:p.clientY, touch}
    mousePoint=touch?null:latestPoint
    if (!lightFrame) lightFrame=requestAnimationFrame(glow)
  }
  function onPointer(p) {
    if (!p.isPrimary || p.pointerType==='touch' && touchActive) return
    sample(p,p.pointerType!=='mouse')
  }
  function onTouch(e) {
    touchActive=e.touches.length>0
    if (e.touches.length===1) sample(e.touches[0],true)
    else clearLight()
  }
  for(const type of ['pointerdown','pointermove'])document.addEventListener(type,onPointer,{passive:true})
  // Browsers hand vertical scroll to the compositor and send pointercancel; observe
  // the continuing contact passively until the real touchend without trapping it.
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])
    document.addEventListener(type,onTouch,{passive:true,capture:true})
  for(const type of ['pointerup','pointercancel'])document.addEventListener(type,e=>{
    if(e.pointerType!=='mouse' && !touchActive) clearLight()
  },{passive:true})
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget && !touchActive)clearLight()})
  window.addEventListener('blur',()=>{touchActive=false;clearLight()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden){touchActive=false;clearLight()}})
  document.addEventListener('scroll',()=>{
    if (mousePoint && !lightFrame) {latestPoint=mousePoint;lightFrame=requestAnimationFrame(glow)}
  },{passive:true,capture:true})

  function scroll() {
    scrollFrame = undefined
    const body = document.body
    const max = document.documentElement.scrollHeight - innerHeight
    const y = clamp(scrollY,0,Math.max(max,0))
    if (max > 2) intent(max <= 35 && y >= max-1 && y > lastY ? 36 : y-lastY, y <= Math.min(3,max/4))
    lastY=y
    body.classList.toggle('scrolled',y>7)
    rail?.style.setProperty('--read', max>0 ? clamp(scrollY/max,0,1) : 0)
    body.classList.add('moving')
    clearTimeout(scrollEnd)
    scrollEnd = setTimeout(() => body.classList.remove('moving'), 390)
  }
  window.addEventListener('scroll',() => {
    if (!scrollFrame) scrollFrame=requestAnimationFrame(scroll)
  },{passive:true})

  function afterExit(animation, maxWait, done) {
    let finished = false
    function complete() {
      if (finished) return
      finished = true
      clearTimeout(timer)
      done()
    }
    const timer = setTimeout(complete, maxWait)
    animation.finished.then(complete, complete)
  }
  const closingDialogs = new Map()
  const preparedDialogs = new WeakSet()
  const nativeDialogExit = CSS.supports('overlay', 'auto')
  function prepareDialog(dialog) {
    clearLight()
    const animation = closingDialogs.get(dialog)
    closingDialogs.delete(dialog)
    animation?.cancel()
    dialog.inert = false
    delete dialog.dataset.closing
    dialog.classList.toggle('dialogFallback', !nativeDialogExit)
    if (preparedDialogs.has(dialog)) return
    preparedDialogs.add(dialog)
    dialog.addEventListener('cancel', event => {
      if (nativeDialogExit || reduced.matches || event.defaultPrevented || dialog.querySelector('[data-act=close]')?.disabled) return
      event.preventDefault()
      closeDialog(dialog)
    })
  }
  function openDialog(dialog) {
    dialog.showModal()
    if (!nativeDialogExit) animate(dialog, [
      {opacity:0,transform:'translateY(26px) scale(.948)'}, {opacity:1,transform:'none'}
    ],220)
  }
  function closeDialog(dialog) {
    if (!dialog.open) return
    clearLight()
    if (nativeDialogExit || reduced.matches) {
      prepareDialog(dialog)
      dialog.close()
      return
    }
    if (closingDialogs.has(dialog)) return
    dialog.inert = true
    dialog.dataset.closing = 'true'
    const style = getComputedStyle(dialog)
    const first = {opacity:style.opacity, transform:style.transform}
    const animation = dialog.animate([
      first, {opacity:0, transform:'translateY(26px) scale(.948)'}
    ], {duration:135,fill:'forwards',easing:'ease-in'})
    closingDialogs.set(dialog, animation)
    afterExit(animation, 144, () => {
      if (closingDialogs.get(dialog) !== animation) return
      closingDialogs.delete(dialog)
      dialog.inert = false
      if (dialog.isConnected) dialog.close()
      animation.cancel()
      delete dialog.dataset.closing
    })
  }
  let entrance, departure, renderNext, dialogChange, dialogNext, pendingTab = -1
  function finishDialogChange(discard = false) {
    const render = dialogNext
    dialogNext = undefined
    const animation = dialogChange
    dialogChange = undefined
    animation?.cancel()
    modal.inert = false
    delete modal.dataset.transition
    if (!discard && modal.open) render?.()
  }
  let dialogDirection = 1
  function dialogIn(dialog) {
    animate(dialog, [
      {opacity:.39, translate:(dialogDirection * 24)+'px 0'},
      {opacity:1, translate:'none'}
    ],190)
    dialogDirection = 1
  }
  function swapDialog(render, dir=1) {
    dialogDirection = dir
    clearLight()
    finishDialogChange(true)
    if (reduced.matches || !modal.open) return render()
    dialogNext = render
    modal.inert = true
    modal.dataset.transition = 'exit'
    const animation = modal.animate([{opacity:1,translate:'none'},{opacity:.36,translate:(-dir*9)+'px 0'}], {duration:50,fill:'forwards',easing:'cubic-bezier(.25,0,.75,.4)'})
    dialogChange = animation
    afterExit(animation, 52, () => {
      if (dialogChange === animation) finishDialogChange()
    })
  }
  modal.addEventListener('close', () => finishDialogChange(true))
  modal.addEventListener('cancel', () => finishDialogChange(true))
  function finishNavigation() {
    const render = renderNext
    renderNext = undefined
    pendingTab = -1
    const animation = departure
    departure = undefined
    animation?.cancel()
    main.inert = false
    delete main.dataset.transition
    render?.()
  }
  function navigate(from, to, render) {
    // Keyboard and synthesized navigation clicks can also repeat a destination.
    if (departure && pendingTab >= 0 && pendingTab === labels.indexOf(to)) {
      renderNext = render
      return
    }
    fold(false)
    if (from !== to && from in routes && to in routes) aim(labels.indexOf(to))
    const immediate = reduced.matches || !from || from === to || document.hidden
    // Read the current pose only if it will be used by the next animation.
    const style = departure || (!immediate && entrance?.playState==='running') ? getComputedStyle(main) : null
    const first = style ? {opacity:style.opacity, transform:style.transform} : {opacity:1, transform:'none'}
    const interrupted = !!departure
    departure?.cancel()
    departure = undefined
    renderNext = render
    entrance?.cancel()
    clearLight()
    if (immediate) {
      finishNavigation()
      if (interrupted && from === to) entrance = animate(main,[first,{opacity:1,transform:'none'}],150)
      return
    }
    if (to==='study' && dock) animate(dock,[
      {opacity:1,translate:'0 0',scale:1},{opacity:0,translate:'0 55px',scale:.8}
    ],160)
    pendingTab = labels.indexOf(to)
    main.inert = true
    main.dataset.transition = 'exit'
    const tabs = from in routes && to in routes
    const direction = Math.sign(labels.indexOf(to) - labels.indexOf(from))
    const exiting = from === 'study' || from === 'finish'
    const offset = tabs ? 'translateX(' + -direction * 9 + 'px)' :
      exiting ? 'translateY(7px)' : 'translateY(-7px)'
    const animation = main.animate([
      first, {opacity:.58, transform:offset}
    ], {duration:45, fill:'forwards', easing:'ease-out'})
    departure = animation
    // Wait for a paint opportunity and the short exit in parallel. A slow
    // frame may already have consumed the entire exit duration.
    let painted = false
    let exited = false
    const commit = () => {
      if (departure === animation) finishNavigation()
    }
    requestAnimationFrame(() => setTimeout(() => {
      painted = true
      if (exited) commit()
    }, 0))
    afterExit(animation, 46, () => {
      exited = true
      if (painted || document.hidden || reduced.matches) commit()
    })
  }
  function enter(from, to, garden) {
    clearLight()
    entrance?.cancel()
    document.body.classList.toggle('scrolled',scrollY>7)
    lastY = travel = 0
    rail.style.setProperty('--read',0)
    if (reduced.matches || !from) return
    // Carry the illustration across, keeping the new card's hit areas stationary.
    const buddy = garden && main.querySelector('.companion .yj-live')
    if (buddy && garden.bottom > 0 && garden.top < innerHeight) {
      const end = buddy.getBoundingClientRect()
      const dx = garden.left + garden.width / 2 - end.left - end.width / 2
      const dy = garden.top + garden.height / 2 - end.top - end.height / 2
      animate(buddy, [
        { translate: dx + 'px ' + dy + 'px', scale: Math.min(1.6, garden.height / end.height), opacity: .5 },
        { translate: 'none', scale: 1, opacity: 1 }
      ], 360)
    }
    if (from === to) {
      if (to === 'study') {
        animate(main.querySelector('.trail .here')?.previousElementSibling, [
          { scale: '.55' }, { scale: '1.6', offset: .45 }, { scale: '1' }
        ], 360)
      }
      return
    }
    const tabs = from in routes && to in routes
    const direction = Math.sign(labels.indexOf(to) - labels.indexOf(from))
    // The study controls are usable from the first frame. Only the companion moves.
    const offset = tabs ? 'translateX(' + direction * 13 + 'px)' :
      to === 'study' ? 'none' : 'translateY(-8px)'
    entrance = animate(main,[{ opacity:.65, transform:offset },{opacity:1,transform:'none'}],202)
    // Work only on the artwork; all targets stay fixed while a screen settles.
    const art = main.querySelectorAll('.drill .fd-tool, .shelf .cover, .journal .week, .finish .totals')
    let order=0
    for (const el of art) {
      animate(el,[{translate:'0 9px',opacity:.52},{translate:'none',opacity:1}],264,order*22)
      if (++order===6) break
    }
    main.dataset.transition = 'enter'
    const animation = entrance
    animation.finished.finally(() => {
      if (entrance === animation && main.dataset.transition === 'enter') delete main.dataset.transition
    }).catch(() => {})
  }
  function glide() {
    if (reduced.matches || document.hidden) return null
    const title = main.querySelector('.wordFace h1')
    return {text:title?.textContent, long:title?.classList.contains('longWord')}
  }
  function land(previous,dir) {
    if (!previous || reduced.matches) return
    clearLight()
    const title = main.querySelector('.wordFace h1')
    // Both runs start on the same frame as the state change. No input timers.
    if (title && previous.text && previous.text !== title.textContent) {
      const ghost = document.createElement('span')
      ghost.className = 'oldHeadword'
      ghost.textContent = previous.text
      ghost.setAttribute('aria-hidden','true')
      ghost.setAttribute('lang','en')
      const face=title.parentElement
      const x=title.offsetLeft, y=title.offsetTop
      ghost.style.cssText='top:'+y+'px;left:'+x+'px;width:'+title.offsetWidth+'px;font-size:'+getComputedStyle(title).fontSize
      face.append(ghost)
      const exit = animate(ghost,[{opacity:.65,translate:'0 0'}, {opacity:0,translate:(-dir*58)+'px 0'}],125)
      if (exit) exit.onfinish = exit.oncancel = () => ghost.remove()
      else ghost.remove()
    }
    animate(title,[{translate:dir*58+'px 0',opacity:0},{translate:'none',opacity:1}],316,34)
    animate(main.querySelector('.response'),[
      {translate:dir*40+'px 0',opacity:.18},{translate:'none',opacity:1}
    ],308)
  }
  function turn(revealed) {
    animate(main.querySelector('.response'), [
      {opacity:.18, transform:'perspective(1000px) rotateY(' + (revealed ? -17 : 17) + 'deg) translateX(' + (revealed ? 28 : -28) + 'px)'},
      {opacity:1, transform:'none'}
    ],260)
  }
  return {sample,clearLight,fold,select, navigate, swapDialog, prepareDialog, openDialog, closeDialog, enter, animate, cancel, burst, turn, glide, land, dialogIn}
}
