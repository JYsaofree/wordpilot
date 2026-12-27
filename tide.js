// Pointer feedback lives outside the current view so a fast click can outlive its button.
export function installTide({main, modal, routes, go, reduced}) {
  let rail, lens, buttons, selected = -1, gesture, pressed, frame, lastFrame
  let x, target, speed = 0, wide = 1, lastClick, scrollFrame, scrollEnd
  let preview = -1, stretchSpeed = 0, rebound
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
  // A damped spring in tab widths. Scale stretches the leading edge on launch and
  // compresses the lens on landing. A second press redirects the same spring.
  function paint() {
    const lifted = rail.classList.contains('held') && !reduced.matches
    const stretch = reduced.matches ? 1 : wide
    const direction = reduced.matches ? 0 : clamp(speed / 9, -1, 1)
    const lead = lifted ? direction * (stretch - 1) * .35 : 0
    lens.style.transform = 'translate3d(' + (clamp(x + lead, 0, labels.length - 1) * 100) + '%,0,0) scale(' +
      stretch * (lifted ? 1.015 : 1) + ',1)'
    lens.style.setProperty('--glint', (50 + direction * 36) + '%')
    lens.style.setProperty('--bend', direction * 9 + 'px')
  }
  function step(t) {
    let dt = Math.min(.046, (t - (lastFrame ?? t - 16)) / 1000)
    lastFrame = t
    const held = rail.classList.contains('held')
    const frequency = held ? 49 : 21
    while (dt > 0) {
      const h = Math.min(.005, dt)
      speed += ((target - x) * frequency * frequency - speed * frequency * (held ? 1.7 : 1.43)) * h
      x += speed * h
      // A separate shape spring lets the rim compress once when motion stops.
      const spread = clamp(Math.abs(speed) * .018, 0, .18)
      stretchSpeed += ((1 + spread - wide) * 2200 - stretchSpeed * 38) * h
      wide += stretchSpeed * h
      dt -= h
    }
    if (Math.abs(x-target) + Math.abs(speed) + Math.abs(wide-1) + Math.abs(stretchSpeed) < .006 || reduced.matches) {
      frame = lastFrame = undefined
      x = target
      speed = stretchSpeed = 0
      wide = 1
    } else frame = requestAnimationFrame(step)
    paint()
  }
  function aim(value, immediate = false) {
    if (!rail) return
    target = clamp(value, 0, labels.length-1)
    if (immediate || x === undefined || reduced.matches) {
      cancelAnimationFrame(frame)
      frame = lastFrame = undefined
      x = target
      wide = 1
      speed = stretchSpeed = 0
      paint()
    } else if (!frame) frame = requestAnimationFrame(step)
  }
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
      rail.addEventListener('pointerleave', () => {
        if (!gesture) rail.classList.remove('hovering')
      })
      rail.addEventListener('keydown', (e) => {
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
    rail.classList.toggle('atRest', selected < 0)
    buttons.forEach((button, i) => {
      button.classList.toggle('current', i === selected)
      if (selected === i) button.setAttribute('aria-current','page')
      else button.removeAttribute('aria-current')
    })
    if (gesture?.kind !== 'nav') {
      light(-1)
      aim(Math.max(selected, 0), old < 0 || selected < 0)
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
    lastClick = null
    const el = e.target
    if (!(el instanceof Element) || el.closest('input,textarea,select,option,code,a,button:disabled')) return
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
      else if (el.closest('.wordSide .paper') && (!pressed || pressed.matches('.companion')) &&
        main.querySelector('[data-act=reveal],[data-act=conceal]'))
        kind = 'card'
    }
    if (!kind) return
    gesture = {kind, rect, id:e.pointerId, start:e.clientX, top:e.clientY, index:selected, dx:0,
      since:performance.now(), capture:pressed || el, original:el, node:kind==='card'?el.closest('.flash'):main}
    if (kind === 'nav') {
      rebound?.cancel()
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
    const next = g.kind === 'card' ? (g.node.classList.contains('revealed') ? '收起答案' : '查看答案') : routes[labels[index]]?.[0]
    g.index = next ? index : selected
    const distance = Math.sign(dx) * Math.min(75, Math.pow(Math.abs(dx), .88)) * (next ? 1 : .28)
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
      if (!g.capture.contains(document.elementFromPoint(e.clientX, e.clientY))) unpress()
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
    if (e && (navDrag || g.drag || leftBook))
      lastClick = {id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()}
    if (navDrag) {
      const inside = e && onRail(g,e)
      const idx = inside ? near((e.clientX - g.rect.left) / g.rect.width * buttons.length) : selected
      rail.classList.remove('held')
      light(-1)
      // A quick tap can finish before the spring's first frame. Use the
      // independent scale property so the lens keeps moving toward the tab.
      if (inside && !g.drag) {
        rebound = animate(lens, [
          { scale: '.98 1' }, { scale: '1.01 1', offset: .42 }, { scale: '1' }
        ], 220)
      }
      // The highlighted tab is still the old one during exit. Tapping it
      // again must supersede the pending route. Repeated taps on the
      // destination keep the original animation deadline.
      if (inside && idx === pendingTab) aim(idx)
      else if (inside && (idx !== selected || departure)) go(labels[idx])
      else {
        aim(Math.max(idx,0))
        if (inside) window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
      }
      return
    }
    if (!g.drag) return
    const dx = e ? e.clientX - g.start : 0
    const far = Math.abs(dx) >= Math.min(96, Math.max(52, innerWidth * .17))
    const flick = Math.abs(dx) >= 35 && performance.now() - g.since < 220
    const valid = e && g.original.isConnected && !modal.open && (far || flick)
    const shift = g.node.style.translate
    const turn = g.node.style.rotate
    g.node.style.translate = g.node.style.rotate = ''
    if (valid && g.kind === 'card') {
      // Never derive a score from a drag.
      main.querySelector('[data-act=reveal],[data-act=conceal]')?.click()
    } else if (valid && labels[selected + (dx < 0 ? 1 : -1)]) {
      go(labels[selected + (dx < 0 ? 1 : -1)])
    } else animate(g.node, [{translate:shift, rotate:turn||'none'}, {translate:'none',rotate:'none'}],240)
    if (!valid || g.kind === 'page') reset()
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
      if (button) {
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
    if (document.hidden) cancel()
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

  // One light source follows a mouse or contact point across nearby controls.
  const lightSelector = '.drill,.shortcut,.personal,.shelf,.choice,.planChoices label,.panel:not(.flash),.voiceTry'
  const litSurfaces = new Set()
  let lightFrame, latestPoint
  function clearLight() {
    cancelAnimationFrame(lightFrame)
    lightFrame = latestPoint = undefined
    rail?.classList.remove('hovering')
    for (const surface of litSurfaces) surface.classList.remove('glowing')
    litSurfaces.clear()
  }
  function glow() {
    const point = latestPoint
    lightFrame = latestPoint = undefined
    if (!point || reduced.matches || !rail) return
    const {clientX:px, clientY:py} = point
    for (const surface of litSurfaces) surface.classList.remove('glowing')
    litSurfaces.clear()
    const nav = rail.getBoundingClientRect()
    rail.style.setProperty('--hoverX', (px - nav.left) + 'px')
    rail.style.setProperty('--hoverY', (py - nav.top) + 'px')
    rail.classList.toggle('hovering', !modal.open && px >= nav.left && px <= nav.right && py >= nav.top && py <= nav.bottom)
    for (const surface of (modal.open ? modal : main).querySelectorAll(lightSelector)) {
      const box = surface.getBoundingClientRect()
      const distance = Math.hypot(Math.max(box.left-px, 0, px-box.right), Math.max(box.top-py, 0, py-box.bottom))
      if (!box.width || distance > 140) continue
      surface.style.setProperty('--light-x', (px - box.left) + 'px')
      surface.style.setProperty('--light-y', (py - box.top) + 'px')
      surface.style.setProperty('--light-strength', (1 - distance / 140).toFixed(2))
      surface.classList.add('glowing')
      litSurfaces.add(surface)
    }
  }
  function queueLight(point) {
    if (!point.isPrimary || reduced.matches) return
    latestPoint = {clientX:point.clientX, clientY:point.clientY}
    if (!lightFrame) lightFrame = requestAnimationFrame(glow)
  }
  document.addEventListener('pointerdown',queueLight,{passive:true})
  document.addEventListener('pointermove',queueLight,{passive:true})
  document.addEventListener('pointerup',e => { if (e.pointerType !== 'mouse') clearLight() },{passive:true})
  document.addEventListener('pointercancel',clearLight,{passive:true})
  document.addEventListener('pointerout',e => { if (!e.relatedTarget) clearLight() })
  window.addEventListener('blur',clearLight)
  document.addEventListener('visibilitychange',() => { if (document.hidden) clearLight() })
  function scroll() {
    scrollFrame = undefined
    const body = document.body
    const max = document.documentElement.scrollHeight - innerHeight
    body.classList.toggle('scrolled',scrollY>7)
    rail?.style.setProperty('--read', max>0 ? clamp(scrollY/max,0,1) : 0)
    body.classList.add('moving')
    clearTimeout(scrollEnd)
    scrollEnd = setTimeout(() => body.classList.remove('moving'), 390)
  }
  window.addEventListener('scroll',() => {
    if (!scrollFrame) scrollFrame=requestAnimationFrame(scroll)
  },{passive:true})

  const closingDialogs = new Map()
  const preparedDialogs = new WeakSet()
  const nativeDialogExit = CSS.supports('overlay', 'auto')
  function prepareDialog(dialog) {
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
      {opacity:0,transform:'translateY(14px) scale(.98)'}, {opacity:1,transform:'none'}
    ],220)
  }
  function closeDialog(dialog) {
    if (!dialog.open) return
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
      first, {opacity:0, transform:'translateY(14px) scale(.98)'}
    ], {duration:180,fill:'forwards',easing:'ease-in'})
    closingDialogs.set(dialog, animation)
    animation.finished.then(() => {
      if (closingDialogs.get(dialog) !== animation) return
      closingDialogs.delete(dialog)
      dialog.inert = false
      if (dialog.isConnected) dialog.close()
      animation.cancel()
      delete dialog.dataset.closing
    }, () => {})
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
  function swapDialog(render) {
    finishDialogChange(true)
    if (reduced.matches || !modal.open) return render()
    dialogNext = render
    modal.inert = true
    modal.dataset.transition = 'exit'
    const animation = modal.animate([{opacity:1},{opacity:0}], {duration:100,fill:'forwards',easing:'ease-in'})
    dialogChange = animation
    animation.finished.then(() => {
      if (dialogChange === animation) finishDialogChange()
    }, () => {})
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
    const style = getComputedStyle(main)
    const first = {opacity:style.opacity, transform:style.transform}
    departure?.cancel()
    departure = undefined
    renderNext = render
    entrance?.cancel()
    clearLight()
    if (reduced.matches || !from || from === to || document.hidden) return finishNavigation()
    pendingTab = labels.indexOf(to)
    main.inert = true
    main.dataset.transition = 'exit'
    const tabs = from in routes && to in routes
    const direction = Math.sign(labels.indexOf(to) - labels.indexOf(from))
    const offset = tabs ? 'translateX(' + -direction * 10 + 'px)' : 'translateY(-6px)'
    const animation = main.animate([
      first, {opacity:0, transform:offset}
    ], {duration:120, fill:'forwards', easing:'cubic-bezier(.4,0,.7,.35)'})
    departure = animation
    animation.finished.then(() => {
      if (departure === animation) finishNavigation()
    }, () => {})
  }
  function enter(from, to, garden) {
    clearLight()
    entrance?.cancel()
    document.body.classList.toggle('scrolled',scrollY>7)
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
        animate(main.querySelector('.lesson .response'), [
          { transform: 'translateX(28px)', opacity: .24 }, { transform: 'none', opacity: 1 }
        ], 275)
        animate(main.querySelector('.trail .here')?.previousElementSibling, [
          { scale: '.55' }, { scale: '1.6', offset: .45 }, { scale: '1' }
        ], 360)
      }
      return
    }
    const tabs = from in routes && to in routes
    const direction = Math.sign(labels.indexOf(to) - labels.indexOf(from))
    // Keep the bottom row clear of the mobile dock while returning from study.
    const offset = tabs ? 'translateX(' + direction * 10 + 'px)' : to === 'study' ? 'none' : 'translateY(5px)'
    entrance = animate(main,[{ opacity:0, transform:offset },{opacity:1,transform:'none'}],260)
    main.dataset.transition = 'enter'
    const animation = entrance
    animation.finished.finally(() => {
      if (entrance === animation && main.dataset.transition === 'enter') delete main.dataset.transition
    }).catch(() => {})
  }
  function turn(revealed) {
    animate(main.querySelector('.response'), [
      {opacity:.18, transform:'perspective(1000px) rotateY(' + (revealed ? -5 : 5) + 'deg) translateX(' + (revealed ? 8 : -8) + 'px)'},
      {opacity:1, transform:'none'}
    ],260)
  }
  return {select, navigate, swapDialog, prepareDialog, openDialog, closeDialog, enter, animate, cancel, burst, turn}
}
