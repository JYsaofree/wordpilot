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
  let dock, pocket, pool, rim, streak, trailing, tailSpeed = 0, cell = 0, depth = 0
  let folded = false, lastY = 0, travel = 0, wheelTime = 0, shortTouch
  // The visible phone label is short. aria-label and the desktop ink keep
  // the full route name, including when minimum font sizes are enforced.
  const brief = {home:'今日',library:'词库',practice:'练习',stats:'统计'}
  const compactNames = labels.map(key => brief[key] || routes[key][0])
  const digits = n => Math.round(n*100)/100
  // Collapse about the current tab, including after a zoom or a rotation.
  // Derive the offset in local CSS pixels, never from a transformed DOMRect.
  function berth() {
    if (!cell || !depth || selected < 0) return
    const squeeze = clamp((depth - 5) / cell, .32, .88)
    rail.style.setProperty('--seal-scale', digits(squeeze))
    rail.style.setProperty('--seal-offset', digits((6 + (selected + .5) * cell) * digits(squeeze)) + 'px')
  }
  function measure() {
    const rect = getComputedStyle(buttons[0])
    cell = parseFloat(rect.width)
    depth = parseFloat(rect.height)
    berth()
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
      if (!folded || gesture || modal.open || departure) return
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
      button.dataset.tiny = copy.dataset.tiny = compactNames[i].slice(-2)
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
  // Give an actual landing its own highlight, even when the lens followed
  // the finger all the way to the destination. Never move the text layer.
  let arrival
  function landTab(index) {
    if (reduced.matches || index < 0) return
    crest(index)
    arrival?.cancel()
    arrival = animate(streak, [
      {strokeWidth:'1px',opacity:.35},
      {strokeWidth:'3.5px',opacity:1,offset:.32},
      {strokeWidth:'2px',opacity:.58}
    ],360)
  }
  function paint() {
    if (!cell || !depth) return
    const pos = clamp(x,0,labels.length-1)
    // The footprint has a broad leading cap and a smaller trailing cap.
    // Saturate long throws smoothly, so a reversal cannot flip the whole lens.
    const lag = reduced.matches ? 0 : 1.36*Math.tanh((trailing-pos)/1.23)
    const bend = Math.min(1,Math.abs(lag)*1.95)
    const reach = clamp(speed/7,-1,1)
    const a = Math.max(0, (pos + Math.min(0,lag) + .08*Math.min(0,reach))*cell)
    const b = Math.min(labels.length*cell, (1+pos + Math.max(0,lag) + .08*Math.max(0,reach))*cell)
    const mid = depth/2
    const radius = Math.min(mid-1,(b-a)/2-1)
    const l = radius*(1-.19*clamp(-lag*2,0,1))
    const r = radius*(1-.19*clamp(lag*2,0,1))
    const left = a+l, right = b-r
    const waist = (left+right)/2+lag*(right-left)*.095
    const neck = Math.min(radius*.77,depth*.36)*bend
    const lw = (waist-left)*.47, rw = (right-waist)*.47
    const path = [
      'M',left,mid-l,
      'C',left+lw,mid-l,waist-lw,mid-radius+neck,waist,mid-radius+neck,
      'C',waist+rw,mid-radius+neck,right-rw,mid-r,right,mid-r,
      'C',right+.5523*r,mid-r,b,mid-.5523*r,b,mid,
      'S',right+.5523*r,mid+r,right,mid+r,
      'C',right-rw,mid+r,waist+rw,mid+radius-neck,waist,mid+radius-neck,
      'C',waist-lw,mid+radius-neck,left+lw,mid+l,left,mid+l,
      'C',left-.5523*l,mid+l,a,mid+.5523*l,a,mid,
      'S',left-.5523*l,mid-l,left,mid-l,'Z',
    ].map(n=>typeof n==='number'?digits(n):n).join(' ')
    const offset = digits(pos*cell)
    lens.style.transform = 'translate3d('+offset+'px,0,0)'
    lens.style.setProperty('--anchor',-offset+'px')
    lens.style.setProperty('--glint',digits((pos+.5+.26*reach-.075*lag)*cell)+'px')
    lens.style.setProperty('--wake-size',digits((b-a)*.56)+'px')
    lens.style.setProperty('--surge',digits(bend))
    pool.style.clipPath = 'path("'+path+'")'
    rim.setAttribute('d',path)
    // Keep both reflections tangent to the meniscus, even at full extension.
    const shine = [
      'M',left-.89*l,mid-.35*l,'Q',left-.69*l,mid-l+1.8,left+.04*l,mid-l+1.8,
      'M',right+.12*r,mid+r-1.9,'Q',right+.67*r,mid+r-2,right+.88*r,mid+.34*r
    ].map(n=>typeof n==='number'?digits(n):n).join(' ')
    streak.setAttribute('d',shine)
    streak.style.opacity = .58+.38*bend
    lens.style.setProperty('--pull',digits(1+Math.abs(lag)*.39))
  }
  function step(t) {
    let dt = clamp((t-(lastFrame ?? t-12))/1000, .001, .14)
    lastFrame = t
    // Only the wake has inertia under a finger. Take the most recent pointer
    // sample once per frame, including when dragging from the folded button.
    const pulling = gesture?.drag && (gesture.kind==='nav' || gesture.kind==='pocket') &&
      rail.classList.contains('held')
    if (pulling) {
      x = target
      speed = 0
    }
    const wake = pulling ? 36 : 16.5
    while (dt > 0) {
      const h = Math.min(.004,dt)
      if (!pulling) {
        speed += ((target-x)*16*16 - speed*24)*h
        x += speed*h
      }
      tailSpeed += ((x-trailing)*wake*wake - tailSpeed*wake*(pulling?1.9:1.46))*h
      trailing += tailSpeed*h
      dt -= h
    }
    if (Math.abs(x-target)+Math.abs(speed)+Math.abs(trailing-target)+Math.abs(tailSpeed)<.012 || reduced.matches) {
      frame=lastFrame=undefined
      trailing=x=target
      speed=tailSpeed=0
    } else frame=requestAnimationFrame(step)
    paint()
  }
  function aim(value,immediate=false) {
    if (!rail) return
    if (!immediate && !frame && x===value && target===value) return
    // Keep the current position and wake on a fast retarget. Check momentum
    // away from the new tab so a quick double tap responds on the next frame.
    if ((value-x)*speed<=0 && target!==value) speed = 0
    if (!immediate && !reduced.matches && target!==value && Number.isInteger(value) && !gesture?.drag)
      crest(value)
    target = clamp(value,0,labels.length-1)
    if (immediate || x===undefined || reduced.matches) {
      cancelAnimationFrame(frame)
      frame=lastFrame=undefined
      trailing=x=target
      speed=tailSpeed=0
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
    if (!reduced.matches && next) animate(pocket.querySelector('svg'),[
      {rotate:'-22deg',scale:.76},{rotate:'6deg',scale:1.13},{rotate:'0deg',scale:1}
    ],370,145)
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
  const ownedDrag = '.greet,.companion,[data-act="greet"],[data-buddy-drag],[data-no-swipe]'
  document.addEventListener('touchstart',e=>{
    shortTouch=e.touches.length===1 && !modal.open && selected>=0 &&
      !e.target.closest?.('dialog,input,textarea,select,.flowDock,.currentBook,'+ownedDrag) ? e.touches[0] : null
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
    // A mobile toolbar changing only the height should not abort an
    // in-flight horizontal choice. Rotation still invalidates every hit box.
    if (gesture && (lastWidth !== innerWidth || !['nav','pocket'].includes(gesture.kind))) cancel()
    if (lastWidth === innerWidth) return
    lastWidth = innerWidth
    lastY = Math.max(0,scrollY)
    travel = 0
    fold(false)
  },{passive:true})
  function reset() {
    rail.classList.remove('held')
    light(-1)
    aim(Math.max(pendingTab>=0 ? pendingTab : selected, 0))
  }
  // Re-activate the current page without rebuilding its list, search state
  // or reading controls. A scrub that comes back to its starting tab is idle.
  function backToTop() {
    if (selected<0 || departure || modal.open) return
    landTab(selected)
    if (window.scrollY > 0 || lastY > 0)
      window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
  }
  let returnable = false
  function describeReturn(y, force=false) {
    if (!dock) return
    const next = selected >= 0 && y > 34
    if (!force && next === returnable) return
    returnable = next
    dock.classList.toggle('canReturn',next)
    if (selected < 0) return
    const description = next ? '再次激活可回到顶部。按 Esc 收起导航' : '按 Esc 收起导航'
    buttons[selected].setAttribute('aria-description',description)
    pocket.setAttribute('aria-description',next
      ? '按住预览，向右滑到其他页面切换，滑到当前页回到顶部'
      : '按住预览，向右滑到其他页面切换')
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
      rail.addEventListener('click', e => {
        // A click-only activation (including assistive technology) can
        // arrive on a child. Preserve search, selection and scroll context.
        if (e.defaultPrevented || folded || gesture || departure || modal.open ||
            selected < 0 || !buttons[selected].contains(e.target)) return
        e.preventDefault()
        e.stopPropagation()
        backToTop()
      })
      rail.setAttribute('aria-keyshortcuts','Escape')
      rail.addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
            folded || gesture || modal.open || selected < 0) return
        const i = buttons.indexOf(e.target)
        if (i < 0) return
        if (e.key === 'Escape' && document.activeElement === e.target && !departure) {
          fold(true)
          if (folded) {
            e.preventDefault()
            if (document.activeElement !== pocket) pocket.focus({preventScroll:true})
          }
          return
        }
        const dest = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:buttons.length-1}[e.key]
        if (dest === undefined) return
        e.preventDefault()
        const index = (dest + buttons.length) % buttons.length
        if (index !== i || index !== selected || departure) go(labels[index], {focusNavigation:true})
        buttons[index].focus({ preventScroll:true })
      })
    }
    const old = selected
    selected = labels.indexOf(route)
    if (old !== selected) {
      fold(false)
      lastY = travel = 0
      buttons[old]?.removeAttribute('aria-description')
      describeReturn(0,true)
      if (selected >= 0) {
        const title = '展开导航，当前为' + routes[route][0]
        pocket.replaceChildren(buttons[selected].querySelector('svg').cloneNode(true))
        pocket.setAttribute('aria-label',title)
        pocket.title=title + '。按住预览，向右滑动切换'
      }
      if (!cell && selected >= 0) measure()
      else berth()
    }
    rail.classList.toggle('atRest', selected < 0)
    buttons.forEach((button, i) => {
      button.classList.toggle('current', i === selected)
      pool.children?.[i]?.classList.toggle('returnSlot', i === selected)
      if (selected === i) button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    // Theme and sync refreshes can reselect this page mid-scrub.
    if (!isNavigationGesture(gesture)) {
      light(-1)
      aim(Math.max(pendingTab >= 0 ? pendingTab : selected, 0), old < 0 || selected < 0)
    }
  }
  let activeBloom
  function clearBloom(host) {
    if (!activeBloom || (host && activeBloom.host !== host)) return
    const { fx, bloom } = activeBloom
    activeBloom = undefined
    fx.onfinish = fx.oncancel = null
    fx.cancel()
    bloom.remove()
  }
  function burst(e, button) {
    if (reduced.matches || !document.body.animate) return
    const host = modal.open ? modal : document.body
    const rect = host === modal ? modal.getBoundingClientRect() : null
    const bloom = document.createElement('span')
    bloom.className = 'touchBloom'
    bloom.setAttribute('aria-hidden','true')
    clearBloom()
    const grade = button?.classList.contains('grade')
    if (grade) bloom.classList.add('score', 's' + button.dataset.act.split(' ')[1])
    bloom.style.left = (e.clientX - (rect?.left || 0) + (rect ? modal.scrollLeft : 0)) + 'px'
    bloom.style.top = (e.clientY - (rect?.top || 0) + (rect ? modal.scrollTop : 0)) + 'px'
    if (rect) bloom.style.position = 'absolute'
    bloom.innerHTML = '<i></i><i></i><i></i>'
    host.append(bloom)
    const fx = bloom.animate([{opacity:.93},{opacity:1,offset:.23},{opacity:0}], {duration:475})
    activeBloom = { host, bloom, fx }
    fx.onfinish = fx.oncancel = () => {
      if (activeBloom?.fx === fx) activeBloom = undefined
      bloom.remove()
    }
  }
  // A quick press on the incoming page must stay over the same target through
  // pointerup. Freeze the page only, never its buttons, timer or native scroll.
  let heldEntry, releaseX = 0
  function unpress() {
    if (heldEntry) {
      if (heldEntry === entrance && heldEntry.playState === 'paused') heldEntry.play()
      heldEntry = undefined
    }
    pressed?.classList.remove('fingerDown')
    pressed = null
  }
  let cancelledPointerId
  function isNavigationGesture(g) {
    return g && (g.kind === 'nav' || g.kind === 'pocket' || (g.kind === 'page' && g.drag))
  }
  // Native vertical scrolling, text selection, form controls and system edge navigation win.
  function down(e) {
    if (!e.isPrimary) return cancel()
    if (e.pointerType === 'touch' && (e.clientX < 20 || e.clientX > innerWidth - 20)) {
      lastClick = null
      return
    }
    if (e.button !== 0 || e.ctrlKey || e.altKey || e.metaKey || !rail) return
    if (gesture) cancel()
    if (e.pointerId === cancelledPointerId) cancelledPointerId = undefined
    const recentSwipe = lastClick?.book === true && performance.now() - lastClick.at < 500
    lastClick = null
    const el = e.target
    if (!(el instanceof Element) || el.closest(ownedDrag)) return
    if (folded && !modal.open && !departure && el.closest('.flowPocket') === pocket) {
      // Keep capture on the button while the inert rail previews a route.
      const box = dock.getBoundingClientRect()
      const width = parseFloat(getComputedStyle(rail).width)
      if (!cell || !width) return
      gesture = {kind:'pocket', original:el, capture:pocket, id:e.pointerId,
        start:e.clientX, top:e.clientY, rect:{left:box.left+(width-cell*buttons.length)/2,
          width:cell*buttons.length, top:box.bottom-depth-6, height:depth+6}}
      try { pocket.setPointerCapture(e.pointerId) } catch {}
      // A stationary hold exposes the choices before a direction is chosen.
      // Keep the rail inert and capture on the pocket until release.
      const g = gesture
      g.timer = setTimeout(() => {
        if (gesture !== g || g.abandoned || g.drag || !folded || modal.open || departure ||
            document.hidden || document.querySelector('dialog[open]')) return
        g.peek = true
        dock.classList.add('scrubbing')
      },260)
      return
    }
    if (el.closest('.flowPocket,input,textarea,select,option,code,a,button:disabled')) return
    // Read the unpressed target before inserting the ripple or changing any
    // styles, so a dock press doesn't force a second style/layout pass.
    const first = !modal.open && rail.contains(el) ? buttons[0].getBoundingClientRect() : null
    pressed = el.closest('button:enabled,summary')
    if (pressed) {
      if (!modal.open && tabEntry && entrance?.playState === 'running' && main.contains(pressed)) {
        heldEntry = entrance
        heldEntry.pause()
      }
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
      else if (el.closest('.wordSide .paper') && (!pressed || pressed.matches('.companion,.recallHints button,.flipCloud button')) &&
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
  function railDrag(g, e) {
    return g.drag || Math.abs(e.clientX - g.start) > 5
  }
  function verticalPan(g,e) {
    if (g.horizontal || e.pointerType !== 'touch') return false
    const dx = Math.abs(e.clientX - g.start)
    const dy = Math.abs(e.clientY - g.top)
    if (dx >= 12 && dx > dy*1.25) g.horizontal = true
    return dy >= 10 && dy >= dx
  }
  function onRail(g, e) {
    const r = g.rect
    // A finger that has already pulled horizontally may finish over
    // the last few pixels of the safe inset. A new press cannot start here.
    const edge = e.pointerType === 'touch' && (g.drag || g.horizontal) ? 20 : 8
    // The desktop rail has a 6px gutter above and below its buttons.
    const vertical = e.pointerType === 'mouse' && g.kind === 'nav' ? 6 : 16
    return e.clientX >= r.left-edge && e.clientX <= r.left+r.width+edge &&
      e.clientY >= r.top-vertical && e.clientY < r.top+r.height+vertical
  }
  // Sliding back to the press point cancels a pocket drag. Keep the rest
  // of the first cell available, including on a 320px phone.
  function pocketTarget(g,e) {
    return e.clientX-g.start > 5 && onRail(g,e)
  }
  const hint = document.createElement('div')
  hint.className = 'swipeHint'
  hint.setAttribute('aria-hidden','true')
  document.body.append(hint)
  const swipeThreshold = () => Math.min(96, Math.max(52, innerWidth * .17))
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
    if (next && !reduced.matches) hint.style.setProperty('--pull', Math.min(1, Math.abs(dx) / swipeThreshold()))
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
    if (g.kind === 'pocket') {
      if (!g.drag) {
        if (Math.hypot(dx,dy)<10) return
        clearTimeout(g.timer)
        if (dx<10 || dx<=Math.abs(dy)*1.25) {
          g.abandoned=true
          dock.classList.remove('scrubbing')
          return
        }
        if (g.abandoned) return
        g.drag=true
      }
      if (!pocketTarget(g,e)) {
        dock.classList.remove('scrubbing')
        if (rail.classList.contains('held')) reset()
        return
      }
      if (!rail.classList.contains('held')) {
        dock.classList.add('scrubbing')
        rail.classList.add('held')
      }
      const pos=(e.clientX-g.rect.left)/cell
      aim(pos-.5)
      light(near(pos))
      return
    }
    if (g.kind === 'book') {
      if (Math.hypot(dx,dy)>10) g.drag=true
      if (g.drag || !g.capture.contains(document.elementFromPoint(e.clientX, e.clientY))) unpress()
      return
    }
    if (g.kind === 'nav') {
      const pos = (e.clientX - g.rect.left) / g.rect.width * buttons.length
      const valid = onRail(g,e)
      // Native pan-y usually sends pointercancel. A short swipe can instead
      // finish inside the same thumb-sized target, including on WebKit.
      if (verticalPan(g,e)) g.abandoned=true
      if (!valid || g.abandoned && Math.hypot(dx,dy)>=10) { unpress(); reset(); return }
      if (railDrag(g,e)) {
        g.drag = true
        unpress()
        if (!rail.classList.contains('held')) rail.classList.add('held')
        g.index = near(pos)
        aim(pos-.5)
        light(g.index)
      } else if (!rail.classList.contains('held')) {
        // The pointer can return vertically without starting a horizontal drag.
        rail.classList.add('held')
        pressed = g.capture.closest('button:enabled')
        pressed?.classList.add('fingerDown')
        aim(g.index)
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
    // Cancelling a preview does not cancel the browser click on the captured
    // button. Use the eventual release point, even if the pointer kept moving.
    if (e && e.pointerId === cancelledPointerId) {
      cancelledPointerId = undefined
      lastClick = {x:e.clientX,y:e.clientY,at:performance.now(),navId:e.pointerId}
      return
    }
    // Touch uses implicit pointer capture even after leaving the button.
    const leftBook = g?.kind === 'book' && e &&
      (!pressed || !g.capture.contains(document.elementFromPoint(e.clientX, e.clientY)))
    unpress()
    if (!g || e && g.id !== e.pointerId) return
    gesture = null
    document.body.classList.remove('tracking')
    hint.classList.remove('on')
    if (g.kind === 'pocket') {
      clearTimeout(g.timer)
      dock.classList.remove('scrubbing')
      // A busy main thread can coalesce the entire final slide into up.
      // A vertical or previously abandoned touch must remain a cancellation.
      if (e && !g.drag && !g.abandoned) {
        const dx = e.clientX-g.start
        g.drag = dx >= 10 && dx > Math.abs(e.clientY-g.top)*1.25
      }
      const stayed = e && !g.drag && !g.abandoned && Math.hypot(e.clientX-g.start,e.clientY-g.top)<10
      if (e && (g.peek || !stayed || !pocket.contains(document.elementFromPoint(e.clientX,e.clientY)))) {
        lastClick={x:e.clientX,y:e.clientY,at:performance.now(),navId:e.pointerId}
      }
      if (g.peek && stayed && folded && !modal.open && !departure) {
        fold(false)
        return
      }
      if (!g.drag || !e || !folded || modal.open || !pocketTarget(g,e)) { reset(); return }
      const idx=near((e.clientX-g.rect.left)/cell)
      rail.classList.remove('held')
      light(-1)
      fold(false)
      if (idx!==selected) {
        go(labels[idx])
        landTab(idx)
      } else {
        aim(idx)
        if (returnable) backToTop()
        else landTab(idx)
      }
      return
    }
    const navDrag = g.kind === 'nav'
    // Chromium can suppress the compatibility click immediately after a
    // horizontal swipe. Handle only the next short tap on the book itself.
    const tapAfterSwipe = g.kind === 'book' && g.recentSwipe && e?.pointerType === 'touch' &&
      !g.drag && !leftBook && performance.now() - g.since < 400 &&
      g.capture.matches('.bookTitle,.cover') && Math.hypot(e.clientX-g.start,e.clientY-g.top) <= 10
    if (e && (navDrag || g.drag || leftBook || tapAfterSwipe))
      lastClick = {book:g.kind === 'book' && g.drag,x:e.clientX,y:e.clientY,at:performance.now(),
        navId:navDrag ? e.pointerId : undefined}
    if (tapAfterSwipe) g.capture.click()
    if (navDrag) {
      const inside = e && !g.abandoned && !verticalPan(g,e) && !modal.open && !folded && onRail(g,e)
      // Keep a tap on its previewed tab even if it drifts across the divider.
      const idx = !inside ? selected : !railDrag(g,e) ? g.index :
        near((e.clientX - g.rect.left) / g.rect.width * buttons.length)
      rail.classList.remove('held')
      light(-1)
      // The highlighted tab is still the old one during exit. Tapping it
      // again must supersede the pending route. Repeated taps on the
      // destination keep the original animation deadline.
      if (!inside && pendingTab>=0) aim(pendingTab)
      else if (inside && idx === pendingTab) aim(idx)
      else if (inside && (idx !== selected || departure)) go(labels[idx])
      else {
        aim(Math.max(idx,0))
        if (inside && !railDrag(g,e)) backToTop()
      }
      if (inside && railDrag(g,e)) landTab(idx)
      return
    }
    if (!g.drag || g.kind==='book') return
    const dx = e ? e.clientX - g.start : 0
    const far = Math.abs(dx) >= swipeThreshold()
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
      // go() starts the exit synchronously. Transfer the actual last painted
      // displacement to it before dropping the drag state, even on a flick.
      releaseX = parseFloat(shift) || 0
      try { go(labels[selected + (dx < 0 ? 1 : -1)]) }
      finally { releaseX = 0 }
    } else animate(g.node, [{translate:shift, rotate:turn||'none'}, {translate:'none',rotate:'none'}],240)
    if (!valid || g.kind === 'page' && pendingTab < 0) reset()
  }
  function cancel() {
    if (isNavigationGesture(gesture)) cancelledPointerId = gesture.id
    finish(null)
  }
  document.addEventListener('keydown',e=>{
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || !isNavigationGesture(gesture)) return
    const restoreFocus = gesture.kind === 'nav' && rail.contains(document.activeElement)
    cancel()
    if (restoreFocus) buttons[selected]?.focus({preventScroll:true})
  })
  document.addEventListener('pointerdown', down, {passive:true})
  document.addEventListener('pointermove', move, {passive:true})
  document.addEventListener('pointerup', finish, true)
  for (const type of ['pointercancel','lostpointercapture']) {
    document.addEventListener(type, e => {
      if (gesture?.id === e.pointerId || !gesture) cancel()
      if (type === 'pointercancel' && e.pointerId === cancelledPointerId) cancelledPointerId = undefined
    }, true)
  }
  // Browsers may also synthesize a click on the element under a completed drag.
  document.addEventListener('click', e => {
    // Some engines dispatch the click to the captured START button,
    // with its coordinates, even after release on the fourth tab. Consume
    // that click once. A fresh down clears the guard. Keyboard clicks have
    // detail 0 and no matching physical pointer.
    const fromDock = lastClick?.navId != null && performance.now()-lastClick.at <= 600 &&
      (e.detail || (e.pointerType && e.pointerId === lastClick.navId)) &&
      e.target && (rail?.contains(e.target) || pocket?.contains(e.target))
    if (fromDock) {
      e.preventDefault()
      e.stopImmediatePropagation()
      lastClick = null
      return
    }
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
    describeReturn(y)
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
  // Chromium stops hit testing a closed top-layer dialog before the fade.
  // Keep its footprint over the page, without holding focus or delaying close.
  function shieldExit(event) {
    if (event.newState !== 'closed' || reduced.matches) return
    const dialog = event.currentTarget
    const {left, top, width, height} = dialog.getBoundingClientRect()
    const shield = document.createElement('div')
    shield.setAttribute('aria-hidden', 'true')
    Object.assign(shield.style, {
      position:'fixed', zIndex:2147483647, left:left+'px', top:top+'px',
      width:width+'px', height:(height+12)+'px', touchAction:'none',
    })
    const contacts = new Set()
    let faded = false
    function removeIfIdle() {
      if (faded && !contacts.size) shield.remove()
    }
    function finishFade() {
      faded = true
      removeIfIdle()
    }
    shield.addEventListener('pointerdown', e => {
      contacts.add(e.pointerId)
      shield.setPointerCapture(e.pointerId)
    })
    shield.addEventListener('lostpointercapture', e => {
      contacts.delete(e.pointerId)
      // The compatibility click can follow pointerup in the same frame.
      requestAnimationFrame(removeIfIdle)
    })
    document.body.append(shield)
    requestAnimationFrame(() => {
      const fade = dialog.getAnimations().find(a => a.transitionProperty === 'opacity')
      if (dialog.open || !fade) return finishFade()
      afterExit(fade, 220, finishFade)
    })
  }
  function prepareDialog(dialog) {
    clearBloom(dialog)
    if (gesture?.kind === 'pocket') cancel()
    clearLight()
    const animation = closingDialogs.get(dialog)
    closingDialogs.delete(dialog)
    animation?.cancel()
    dialog.inert = false
    delete dialog.dataset.closing
    dialog.classList.toggle('dialogFallback', !nativeDialogExit)
    if (preparedDialogs.has(dialog)) return
    preparedDialogs.add(dialog)
    if (nativeDialogExit) dialog.addEventListener('beforetoggle', shieldExit)
    dialog.addEventListener('cancel', event => {
      if (nativeDialogExit || reduced.matches || event.defaultPrevented || dialog.querySelector('[data-act=close]')?.disabled) return
      event.preventDefault()
      closeDialog(dialog)
    })
  }
  function openDialog(dialog) {
    dialog.showModal()
    if (!nativeDialogExit) animate(dialog, [
      {transform:'translateY(16px) scale(.982)'}, {transform:'none'}
    ],220)
  }
  function closeDialog(dialog) {
    if (!dialog.open) return
    if (dialog === modal) finishDialogChange(true)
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
    if (!dialogChange) return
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
      {translate:(dialogDirection * 24)+'px 0'},
      {translate:'none'}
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
    const animation = modal.animate([{translate:'none'},{translate:(-dir*9)+'px 0'}], {duration:50,fill:'forwards',easing:'cubic-bezier(.25,0,.75,.4)'})
    dialogChange = animation
    afterExit(animation, 52, () => {
      if (dialogChange === animation) finishDialogChange()
    })
  }
  modal.addEventListener('close', () => {
    // close is queued. A reopened dialog owns its transition.
    if (!modal.open) {
      clearBloom(modal)
      clearLight()
      finishDialogChange(true)
    }
  })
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
  // Signed page travel in CSS pixels. Two or three tabs feel further apart
  // without moving a full viewport or requiring a snapshot of either view.
  function distance(from, to) {
    const delta = labels.indexOf(to) - labels.indexOf(from)
    return Math.sign(delta)*digits(clamp(innerWidth*.071,22,53)*(1+.16*(Math.abs(delta)-1)))
  }
  let tabEntry = false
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
    if (releaseX && !immediate) {
      const shift = 'translateX(' + releaseX + 'px)'
      first.transform = first.transform === 'none' ? shift : shift + ' ' + first.transform
    }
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
    const exiting = from === 'study' || from === 'finish'
    // Continue outward from a released swipe, never back through zero.
    const offset = tabs ? 'translateX(' + digits(releaseX - distance(from,to)*.55) + 'px) scaleX(.986)' :
      exiting ? 'translateY(7px)' : 'translateY(-7px)'
    const animation = main.animate([
      first, {opacity:tabs ? .81 : .58, transform:offset}
    ], {duration:45, fill:'forwards', easing:'ease-out'})
    departure = animation
    // A delayed frame must not add a second frame and timer to the
    // exit. The animation and its fallback race, and only the latest wins.
    afterExit(animation, 46, () => {
      if (departure === animation) finishNavigation()
    })
  }
  function enter(from, to, garden, top = scrollY) {
    clearLight()
    entrance?.cancel()
    document.body.classList.toggle('scrolled',top>7)
    // A restored reading position is the baseline, not a downward swipe.
    lastY = Math.max(0,top)
    describeReturn(lastY)
    travel = 0
    rail.style.setProperty('--read',0)
    tabEntry = false
    if (reduced.matches || !from || document.hidden) return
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
    tabEntry = tabs
    if (tabs) {
      const dx = distance(from,to)
      // Damped settle opposite to the indicator. Only the new live view
      // participates. All content is legible before the first frame.
      entrance = main.animate([
        {opacity:.91, transform:'translateX('+dx+'px) scaleX(.98)', easing:'cubic-bezier(.16,.62,.34,1)'},
        {opacity:1, transform:'translateX('+digits(-dx*.058)+'px) scaleX(1)', offset:.65, easing:'ease-in-out'},
        {opacity:1, transform:'none'}
      ], {duration:335 + Math.abs(dx),fill:'backwards'})
      // A short secondary motion runs on illustrations, not text or controls.
      const art = main.querySelectorAll('.drill .fd-tool, .shelf .cover, .wordFolders svg, .overview .badge, .firstPage .yj-live')
      const side = Math.sign(dx)
      for (let i=0; i<Math.min(8,art.length); i++) {
        const el = art[i]
        animate(el,[
          {translate:side*12+'px 5px', rotate:side*8+'deg'},
          {translate:-side*2+'px -2px', rotate:-side*3+'deg',offset:.68},
          {translate:'none',rotate:'none'}
        ],352,i*19)
      }
    } else {
      // Keep study controls usable immediately.
      const offset = to === 'study' ? 'none' : 'translateY(-8px)'
      entrance = animate(main,[{opacity:.65,transform:offset},{opacity:1,transform:'none'}],202)
      const art = main.querySelectorAll('.drill .fd-tool, .shelf .cover, .journal .week, .finish .totals')
      let order=0
      for (const el of art) {
        animate(el,[{translate:'0 9px',opacity:.52},{translate:'none',opacity:1}],264,order*22)
        if (++order===6) break
      }
    }
    main.dataset.transition = 'enter'
    const animation = entrance
    animation.finished.finally(() => {
      if (entrance === animation && main.dataset.transition === 'enter') delete main.dataset.transition
    }).catch(() => {})
  }
  function glide() {
    if (reduced.matches || document.hidden) return null
    return {text:main.querySelector('.wordFace h1')?.textContent}
  }
  let skyDrift
  function land(previous,dir) {
    if (!previous || reduced.matches || document.hidden) return
    clearLight()
    // Read the new word at full contrast from frame one. Keep the landscape
    // in motion, with its own CSS contrast for long titles at every width.
    skyDrift?.cancel()
    const title = main.querySelector('.wordFace h1')
    if (title && previous.text && previous.text !== title.textContent) {
      skyDrift = animate(main.querySelector('.readingSky'),[
        {translate:dir*24+'px 0'}, {translate:'none'}
      ],230)
    }
    animate(main.querySelector('.response'),[
      {translate:dir*18+'px 0',opacity:.54},{translate:'none',opacity:1}
    ],180)
  }
  function turn(revealed) {
    animate(main.querySelector('.response'), [
      {opacity:.78, transform:'perspective(1000px) rotateY(' + (revealed ? -11 : 11) + 'deg) translateX(' + (revealed ? 16 : -16) + 'px)'},
      {opacity:1, transform:'none'}
    ],178)
  }
  return {sample,clearLight,fold,select, navigate, swapDialog, prepareDialog, openDialog, closeDialog, enter, animate, cancel, burst, turn, glide, land, dialogIn}
}
