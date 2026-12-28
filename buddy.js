// A folded letter is the same object in the landscape, the reader and the journal.
// Each facet is drawn separately so banking reveals the underside of the paper.
export const YajiBuddy = (() => {
  const sheet = `<g class="folded">
      <path d="M4 30 137 4 47 53Z" fill="#fff4ca"/>
      <path d="M4 30 137 4 19 38Z" fill="#fffcf0"/>
      <path d="M47 53 137 4 55 87Z" fill="#bd4525"/>
      <path d="M55 87 60 55 137 4Z" fill="#893c2b"/>
      <g class="frontWing">
        <path d="M60 55 137 4 97 77Z" fill="#ffab50"/>
        <path d="M60 55 137 4 83 69Z" fill="#ffda86"/>
        <path d="M95 76 137 4 99 79 60 55Z" fill="#fff1bd"/>
        <path d="M89 72 137 4 97 77Z" fill="#fc6740"/>
      </g>
      <path d="M11 31 137 4 22 39Z" fill="#fd8551"/>
      <path d="M47 53 137 4 52 55Z" fill="#ffd796"/>
      <path d="M50 51 137 4 60 55" stroke="#fff8dc" stroke-width="1.6" fill="none"/>
    </g>`
  const draw=kind=>`<svg class="yj-live airPost" data-kind="${kind}" viewBox="0 0 144 94" aria-hidden="true" focusable="false">${sheet}</svg>`
  let reduced, lastPop, reset
  function attach(main, motion) {
    reduced=motion
    const end=()=>{
      lastPop?.cancel()
      clearTimeout(reset)
      for(const el of document.querySelectorAll('.yj-finish,.paperBadge')) {
        el.setAttribute('aria-expanded','false')
        const status=el.querySelector('[role=status]')
        if(status) status.hidden=true
      }
    }
    motion.addEventListener('change',end)
    window.addEventListener('pagehide',end)
  }
  function launch(button) {
    const svg=button?.querySelector('svg.airPost')
    if (!svg || reduced.matches) return
    lastPop?.cancel()
    const big=button.classList.contains('courier')
    const steps=big
      ? [[0,0,0,1],[-.12,.11,-8,.93],[.47,-.19,-10,1.01],[.76,.37,34,.84],[.33,.75,10,.66],[-.62,.54,-27,.72],[-.32,-.05,-9,.91],[0,0,0,1]]
      : [[0,0,0,1],[-.15,.1,-13,.95],[.31,-.39,16,1.08],[.08,-.16,7,1],[0,0,0,1]]
    lastPop=svg.animate(steps.map(([x,y,r,k])=>({
      transform:'translate('+100*x+'%,'+100*y+'%) rotate('+r+'deg) scale('+k+')'
    })),{duration:big?1320:660,easing:'cubic-bezier(.35,.09,.2,1)'})
    const stitch=button.querySelector('.stitched')
    if(stitch) stitch.animate([{strokeDashoffset:80,opacity:.15},{strokeDashoffset:0,opacity:1}],{duration:1400,easing:'ease-out'})
  }
  function hello(e){
    const button=e.target.closest('button')
    if(!button)return
    launch(button)
    if (reduced.matches && button.matches('.courier')) {
      button.querySelector('.loopLine').classList.toggle('marked')
    }
    const notice=button.querySelector('[role=status]')
    if(notice){
      clearTimeout(reset)
      notice.hidden=false
      button.setAttribute('aria-expanded','true')
      reset=setTimeout(()=>{notice.hidden=true;button.setAttribute('aria-expanded','false')},1720)
    }
  }
  function voice(playing){
    const face=document.querySelector('.companion')
    face?.classList.toggle('inFlight',playing)
    if (playing) launch(face)
  }
  return {draw,attach,hello,voice,launch}
})()

export const YajiField=(()=>{
  const svg=(view,inner,kind='',extra='')=>
    `<svg viewBox="${view}" class="${kind}" aria-hidden="true" focusable="false" ${extra}>${inner}</svg>`
  const emblem=svg('0 0 40 40',`<path d="M7 9C17 8 23 13 18 25Q7 24 7 9" fill="#c7ee72"/>
    <path d="M34 9Q16 8 20 27Q33 26 34 9" fill="#ffdf8d"/>
    <path d="M19 30Q19 23 28 16M19 28Q19 20 13 16" fill="none" stroke="#fff7d2" stroke-width="2" stroke-linecap="round"/>`)
  const seal=svg('0 0 60 44',`<g fill="none" stroke="#885125" stroke-linejoin="round" stroke-width="1.4">
    <rect x="2" y="2" width="56" height="40" rx="4" fill="#fff6cb"/>
    <path d="M3 40 30 17 57 40" fill="#ffdc91"/><path d="M2 4 30 26 58 4Z" fill="#fff8df"/>
    <circle cx="30" cy="23" r="6" fill="#fa7846" stroke="#c6552d"/></g>`,'fd-post')
  const trail='<span class="postcardSky" aria-hidden="true"></span>'
  const jackets = {
    cet4: `<circle cx="58" cy="16" r="12" fill="#ffe999"/><path d="M0 24L25 8L53 35L85 16V63H0" fill="#fff" opacity=".27"/>
      <path d="M-3 52L43 21L85 41V65H-3" opacity=".38" fill="#ffeb94"/>
      <path d="M0 51Q30 29 59 49L86 34V63H0" fill="#153a3b" opacity=".51"/>
      <path fill="#fffce3" d="M8 58L16 30L24 58M19 58L25 40L31 58"/>`,
    cet6: `<circle cx="63" cy="11" r="8" fill="#ffdb99"/><path d="M0 29H84V63H0Z" fill="#7db7c2"/>
      <path d="M0 41Q20 28 43 41T88 39V64H0" fill="#4689a5"/><path d="M12 39H65L55 49H20Z" fill="#243f5e"/>
      <path d="M40 2L16 35H40Z" fill="#fff7d6"/><path d="M44 9V35H63Z" fill="#ffa577"/>
      <path d="M0 53Q17 44 41 51T84 47V60H0Z" fill="#bad9cf"/>`,
    ky: `<circle cx="27" cy="18" r="14" fill="#ffcf94"/>
      <path d="M0 46L26 25L43 37L70 23L85 36V61H0" fill="#d3937a"/>
      <g fill="#fff0c8"><path d="M44 20L55 3L68 20ZM37 31L55 15L74 31ZM33 44L55 24L78 44Z"/>
      <path d="M48 18H62V52H48Z"/></g><path d="M0 52Q32 45 46 48L86 42V63H0Z" fill="#643d42"/>`,
    core: `<path d="M10 47Q19 14 58 13Q66 45 34 49Z" fill="#ffd779"/>
      <path d="M0 42Q27 28 67 48L85 41V60H0" fill="#a5b06e"/>
      <path d="M50 12H63L71 53H43Z" fill="#fffbd9"/><path d="M47 31H67L65 22H49Z" fill="#de6645"/>
      <path d="M43 12L57 1L70 12Z" fill="#ffd77d"/><path d="M14 12Q20 10 25 14Q28 10 34 10" fill="none" stroke="#fffde4" stroke-width="2.8"/>
      <path d="M-2 55Q33 42 82 51H85V64H0Z" fill="#42594d"/>`,
    mix: `<circle cx="32" cy="30" r="20" fill="#66b5ad"/><circle cx="58" cy="26" r="14" fill="#ffcf82"/>
      <ellipse cx="32" cy="32" rx="32" ry="7" transform="rotate(-23 32 32)" fill="none" stroke="#fff8e5" stroke-width="2.6"/>
      <path d="M10 4L12 10L19 12L12 14L10 20L8 14L2 12L8 10M68 39L71 46L78 48L71 50L68 57L65 50L58 48L65 46Z" fill="#fff6be"/>`,
    custom: `<path d="M42 41Q38 21 55 8M42 36L27 20" stroke="#faf3bc" stroke-width="4" fill="none"/>
      <path d="M37 32Q17 29 16 9Q40 8 37 32Z" fill="#a6d993"/><path d="M44 27Q41 3 69 3Q70 26 44 27Z" fill="#e2ef99"/>
      <path d="M24 33H60L54 56H30Z" fill="#ffa775"/><rect x="21" y="32" width="42" height="7" rx="2" fill="#ffe2a5"/>`,
  }
  const coverArt = book => svg('0 0 84 60',jackets[book] || jackets.cet4,'fd-etch','preserveAspectRatio="none"')
  // A small stationery set. Each icon has its own short reaction to a press.
  const set={
    spell:`<path d="M9 13h34q4 0 4 4v39H9Z" fill="var(--deep)"/><path d="M9 9h34q4 0 4 4v38H9Z" fill="#fffdf1"/>
      <path d="M16 23h22M16 30h18M16 38h12" fill="none" stroke="var(--softPen)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M7 17h5M7 26h5M7 35h5M7 44h5" stroke="var(--deep)" stroke-width="3.5" stroke-linecap="round"/>
      <g class="tip"><path fill="#f49838" d="m31 45 20-36q2-4 6-2l3 2q3 2 0 6L39 50Z"/><path fill="#ffd25d" d="M31 45 51 9 56 12 35 48Z"/>
      <path fill="#ffd2af" d="m31 45 8 5-9 6Z"/><path fill="#143b38" d="m30 52 4 2-4 2Z"/><path fill="#215556" d="M48 14 51 9 61 15 58 20Z"/></g>`,
    listen:`<g fill="none" stroke-linecap="round"><path stroke="var(--deep)" stroke-width="8" d="M9 37V30a23 23 0 0 1 46 0V37"/>
      <path stroke="#a6e1f6" stroke-width="4" d="M11 25A22 22 0 0 1 52 23"/></g>
      <g fill="var(--deep)"><rect x="5" y="29" width="14" height="25" rx="7"/><rect x="45" y="29" width="14" height="25" rx="7"/></g>
      <g fill="var(--softPen)"><rect x="13" y="27" width="9" height="30" rx="4"/><rect x="42" y="27" width="9" height="30" rx="4"/></g>
      <g class="beat" stroke="var(--deep)" stroke-width="3" stroke-linecap="round"><path d="M27 39v7"/><path d="M32 35v14"/><path d="M37 39v7"/></g>`,
    blank:`<path d="M4 15 32 21 60 15V53Q47 50 32 58Q18 51 4 53" fill="var(--deep)"/>
      <path d="M6 9Q21 9 32 16V54Q20 47 6 48Z" fill="#fff2c5"/><path d="M32 16Q44 8 58 9V48Q43 47 32 54Z" fill="#fffdf4"/>
      <path d="M12 20 25 23M12 27 25 30M12 34 19 36M38 32 52 29M38 39 52 36" stroke="var(--softPen)" stroke-width="2.8" stroke-linecap="round"/>
      <path class="ribbon" d="M45 7Q49 6 53 6V28L49 24L45 29Z" fill="#f07836"/>`,
    errors:`<g class="rub"><path d="M7 40 35 9Q39 5 43 8L57 20Q62 24 56 30L34 54H19L8 46Q5 43 7 40" fill="var(--deep)"/>
      <path d="M8 36 35 6Q39 2 43 5L57 17Q62 21 56 27L34 50H19L8 42Q5 39 8 36" fill="#ff8d73"/>
      <path d="M7 37 21 22 46 39 34 51H19L7 42" fill="#fff4dd"/><path d="M17 26 22 20 47 38 41 44Z" fill="#34575a"/></g>
      <path d="M27 55H56M11 53l1-1M5 48l1-1" fill="none" stroke="var(--deep)" stroke-width="3.5" stroke-linecap="round"/>`,
    random:`<g class="die"><rect x="6" y="11" width="50" height="48" rx="13" fill="var(--deep)"/><rect x="6" y="6" width="50" height="47" rx="13" fill="#fff6d8"/>
      <g fill="var(--deep)"><circle cx="19" cy="19" r="4"/><circle cx="43" cy="40" r="4"/><circle cx="43" cy="19" r="4"/><circle cx="19" cy="40" r="4"/></g><circle cx="31" cy="29" r="5" fill="#fb7b42"/></g>`
  }
  const tool=k=>svg('0 0 64 64',set[k]||set.random,'fd-tool')
  return {emblem,seal,coverArt,trail,tool}
})()
