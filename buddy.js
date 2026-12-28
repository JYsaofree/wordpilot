// The garden is decorative. It receives progress from the app and never writes it.
export const YajiBuddy = (() => {
  const cap = (n, low = -1, high = 1) => Math.min(high, Math.max(low, n))
  const star = '<path d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>'
  const heart = '<path d="M0 12C-4 8-18-1-13-9Q-7-17 0-9Q8-17 13-9C18-1 6 7 0 12Z" stroke="#fff5d9" stroke-width="2"/>'
  const series = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('')
  const flower = (x,y,size,color='#fff7dd',spin=0) =>
    `<g transform="translate(${x} ${y}) rotate(${spin}) scale(${size})" fill="${color}">${series(5,i=>`<ellipse rx="5.3" ry="7.2" transform="rotate(${i*72}) translate(0 -7.3)"/>`)}<circle r="5" fill="#e99536"/><circle cx="-1.4" cy="-1.6" r="2.7" fill="#ffe16f"/></g>`
  // The twig has its own midribs, with successive leaves painted back to front.
  function twig(x,y,angle,h,ink,leaf) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${h/95})">
      <path d="M0 0Q-3-43 1-86" stroke="${ink}" stroke-width="3" fill="none"/>
      ${series(5,i=>`<g transform="translate(0 ${-15-i*13}) scale(${i%2?-1:1} 1) rotate(${43-i*3})">
        <path d="M0 0C-18-9-11-31 1-44C14-28 15-10 0 0" fill="${i%2?ink:leaf}"/>
        <path d="M0 0Q-2-15 0-37" stroke="#feffbf" opacity=".36" fill="none" stroke-width="1.4"/></g>`)}
      <path d="M1-76Q-18-100 2-116Q18-93 1-76" fill="${ink}"/></g>`
  }
  const hills = `<defs>
   <linearGradient id="yjDawn" x1="0" x2="0" y1="0" y2="1">
    <stop stop-color="var(--yj-sky)"/><stop offset=".63" stop-color="var(--yj-light)"/><stop offset="1" stop-color="var(--yj-far)"/>
   </linearGradient>
   <linearGradient id="yjLawn" x2="0" y2="1"><stop stop-color="var(--yj-grass)"/><stop offset="1" stop-color="var(--yj-mid)"/></linearGradient>
   <clipPath id="yjHorizon"><path d="M30 266Q9 184 83 148Q89 101 178 79Q221 17 346 21Q477 12 522 103Q628 121 612 252Q538 373 320 363Q128 388 30 266"/></clipPath>
  </defs>
  <g clip-path="url(#yjHorizon)">
    <path fill="url(#yjDawn)" d="M0 0H640V375H0Z"/>
    <g class="yj-sun"><circle cx="438" cy="108" r="64" fill="#fff6bd" opacity=".45"/><circle cx="438" cy="108" r="51" fill="#ffbd61"/>
      <path d="M82 129Q94 113 123 117C128 84 184 79 201 111Q225 107 238 128Z M383 133Q395 122 425 123Q437 103 475 113Q489 105 519 132Z" fill="#fffdf1" opacity=".86"/>
      <path d="M122 136H179M409 140H478M470 89H529" stroke="#ffffeb" stroke-width="4"/>
      <path d="M191 66q9-4 15 6q3-12 14-11M153 87q8-3 12 4q4-8 12-6M516 167q9-4 14 4q4-9 12-8" fill="none" stroke="#39716a" stroke-width="3.6"/>
    </g>
    <g class="yj-moon" fill="#ffefad"><circle cx="435" cy="103" r="66" opacity=".07"/>
      <path d="M414 59A48 48 0 1 0 478 118A45 45 0 0 1 414 59Z"/>
      ${series(24,i=>`<circle cx="${75+i*85%506}" cy="${23+(i*71)%131}" r="${1.1+(i%4)*.5}" opacity="${.5+(i%5)*.1}"/>`)}
      <g transform="translate(208 69) scale(.8)">${star}</g><g transform="translate(478 71) scale(.66)">${star}</g>
    </g>
    <path fill="var(--yj-far)" d="M24 177Q90 120 161 148T285 159Q363 173 423 146Q517 111 635 196V340H0Z"/>
    <path fill="var(--yj-mist)" d="M0 182C92 149 188 235 272 193S447 149 640 180V305H0Z"/>
    <path fill="var(--yj-mid)" d="M0 217Q112 155 232 219T459 199Q576 144 640 190V362H0Z"/>
    <path fill="var(--yj-light)" opacity=".5" d="M121 216Q195 204 232 216Q130 229 184 235Q257 251 340 250L394 280H124L66 245Q207 220 121 216"/>
    <path fill="var(--yj-grass)" d="M0 262Q98 221 168 255T428 230Q499 194 639 205V372H0Z"/>
    <g transform="translate(463 175)" fill="#fff1ba"><path d="M0 26L24 3L51 28V51H0Z"/><path fill="#b65f40" d="M-7 29L21-1H62L86 26H41L22 11L5 30Z"/><path fill="#edb378" d="M44 26H79V50H44Z"/><path fill="var(--yj-wood)" d="M15 51V33Q21 25 27 33V50ZM53 35H61V44H53Z"/><path stroke="#fdf4dc" stroke-width="8" d="M54 3V-8"/></g>
    ${series(15,i=>`<path transform="translate(${i<7?34+i*28:403+(i-7)*28} ${248-(i*13%24)}) scale(${.5+(i*29%42)/100})" fill="${i%2?'var(--yj-mid)':'var(--yj-wood)'}" d="M-2 0H4V-16H21L12-33H18L8-49H13L0-77L-12-49H-8L-18-33H-12L-22-16H-3Z"/>`)}
  </g>
  <path d="M34 307C89 237 207 258 343 270C476 273 551 224 613 310Q601 358 477 354Q323 408 160 356Q54 365 34 307" fill="url(#yjLawn)"/>
  <ellipse cx="317" cy="336" rx="143" ry="23" fill="var(--yj-wood)" opacity=".45"/>
  <g fill="none" stroke="#fff7b0" stroke-width="2" opacity=".6">${series(25,i=>`<path d="M${128+i*87%381} ${348+(i*137%21)}l4 2m3-4l-2 4"/>`)}</g>
  ${[[66,291,-18,100],[119,302,-17,117],[160,301,12,86],[551,281,19,117],[480,301,-28,71],[603,302,-4,72],[537,312,-5,81],[450,301,20,71],[201,317,17,78]].map((v,i)=>twig(...v,i%3===0?'var(--yj-wood)':'var(--yj-leaf)','var(--yj-mid)')).join('')}
  <g stroke-width="3" stroke="var(--yj-wood)" fill="none">
  <path d="M513 314Q468 247 470 218M530 329Q537 231 588 174M77 294Q80 221 36 184M104 279Q102 217 151 184M471 303Q453 267 438 258"/></g>
  ${flower(470,220,1.14,'#ffc545',-13)}${flower(590,176,1.22,'#ff9675',11)}${flower(35,182,.95)}${flower(150,184,1.02,'#ffc953')}${flower(438,255,.75,'#fff6bd')}
  ${[[54,337,-16,75],[169,345,16,72],[101,347,-9,72],[193,350,-19,50],[614,329,-17,71],[474,348,12,70],[542,354,16,76],[418,345,47,60],[504,351,-20,42],[568,340,-33,57]].map((v,i)=>twig(...v,'var(--yj-wood)',i%2?'var(--yj-leaf)':'var(--yj-new)')).join('')}
  ${[[51,265,.72],[102,298,.83],[159,311,1],[196,275,.53],[185,327,.66],[460,283,.96],[548,272,.76],[496,310,.94],[541,325,.66],[582,297,.89],[598,242,.62],[419,326,.46],[559,227,.5],[206,304,.62]].map(([x,y,s],i)=>flower(x,y,s,['#fcab65','#fff7dc','#fffef6','#fe957f'][i%4],i*29)).join('')}`
  const bed = `<ellipse cx="323" cy="348" rx="141" ry="17" fill="#112e3828"/>
    <g class="fd-clover">
      ${[[23,354,-32,60],[65,363,-17,82],[182,359,12,55],[210,352,17,46],[434,343,8,42],[554,351,4,62],[618,352,3,82]].map(t=>twig(...t,'var(--yj-wood)','var(--yj-leaf)')).join('')}
      ${flower(568,293,.88,'#fff6db')}${flower(28,297,1.17,'#ffbf5a')}${flower(210,327,.8,'#ffae67')}${flower(181,339,.86,'#fffbe8')}
    </g>`
  const character = `
   <defs><linearGradient id="yjFur" x2=".2" y2="1">
    <stop stop-color="#fffff9"/><stop offset=".56" stop-color="#fffbef"/><stop offset="1" stop-color="#ffe4c6"/></linearGradient>
    <linearGradient id="yjCover" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="#ffb35e"/><stop offset="1" stop-color="#ee7345"/></linearGradient>
   </defs>
   <g class="yj-body" fill="#fff2df" stroke="#303e3a" stroke-width="4.7">
    <circle cx="93" cy="305" r="24" fill="#fff7df"/>
    <path d="M-77 329Q-113 282-68 236H66Q113 286 81 328Q40 361-77 329Z"/>
    <ellipse cx="-50" cy="330" rx="33" ry="18" fill="#fff8ed"/><ellipse cx="51" cy="330" rx="33" ry="18" fill="#fff8ed"/>
    <g class="yj-head" fill="url(#yjFur)">
      ${[-1,1].map((v,i)=>`<g transform="scale(${v} 1)"><g class="yj-ear${i}">
      <path d="M20 145C17 107 28 42 50 44C72 45 74 113 65 153L46 166Z"/>
      <path d="M32 134C31 91 39 64 49 64C60 65 62 110 54 144Z" stroke="none" fill="#ffc8ad"/>
      <path d="M42 92Q44 78 49 76" stroke="#ffe5cd" stroke-width="4" fill="none"/></g></g>`).join('')}
      <path d="M-99 218C-102 158-56 120 0 120S101 157 99 218C97 260 53 278 0 278S-96 262-99 218Z"/>
      <path d="M-82 176Q-69 147-39 140" stroke="white" stroke-width="7.5" fill="none"/>
      <g class="yj-sprig" stroke="#395c3c" stroke-width="4.3">
       <path d="M0 130Q1 108-6 96" fill="none"/>
       <path d="M-1 110Q-29 114-36 86Q-6 80-1 110Z" fill="#a7d657"/>
       <path d="M0 111Q2 76 40 76Q42 110 0 111Z" fill="#73b955"/>
       <path d="M10 101Q19 90 29 88" stroke="#bfed81" stroke-width="3.5"/>
      </g>
      <g class="yj-face">
       <g class="yj-cheeks" stroke="none" fill="#ffab92">
        ${[-1,1].map(v=>`<g transform="translate(${v*58} 225)"><ellipse rx="16" ry="8"/><path d="M-6-2L-8 2M1-2L-1 2M8-2L6 2" stroke="#ffe6cf" stroke-width="2.5"/></g>`).join('')}
       </g>
       ${[-1,1].map((v,i)=>`<g transform="translate(${v*38} 202)">
        <g class="yj-eye${i}" stroke="none" fill="#243a37"><ellipse rx="9.4" ry="12.4"/><circle cx="2.6" cy="-4.6" r="3.6" fill="#fff"/><circle cx="-3" cy="4" r="1.7" fill="#b0cac0"/></g>
        <path class="yj-lid${i}" d="M-10 2Q0-10 10 2" stroke="#293c39" stroke-width="5.8" fill="none" opacity="0"/>
       </g>`).join('')}
       <ellipse class="yj-talk" cx="0" cy="222" rx="6.6" ry="9" fill="#ed846d" opacity="0" stroke-width="3"/>
       <path d="M-10 215C-10 223 0 222 0 215C0 222 10 223 10 215" fill="none" stroke-width="4.2"/>
      </g>
    </g>
    <g class="yj-book">
      <path d="M-74 246Q-38 239 0 258Q39 238 74 246V307H-74Z" fill="#fffdf3"/>
      <path d="M-79 252Q-38 246 0 266Q40 246 79 252V308H-79Z" fill="#ffe5a6" stroke-width="3.6"/>
      <path d="M-83 258Q-46 258 0 272Q43 258 83 258L80 320Q27 326 0 342Q-30 326-81 320Z" fill="url(#yjCover)"/>
      <path d="M0 274V339" fill="none" stroke-width="3.6"/>
      <path d="M-71 266Q-39 268-7 279M9 279Q38 268 70 266" stroke="#ffc981" stroke-width="3.6" fill="none"/>
      <path d="M32 308Q30 287 53 287Q55 306 32 308Z" fill="#fff3c5" stroke="none"/>
      <path class="yj-page" fill="#fffdf0" stroke-width="2.6" opacity="0"/>
      <g class="yj-pawL"><ellipse cx="-80" cy="293" rx="14.5" ry="21.5" fill="#fff9e9" transform="rotate(-17 -80 293)"/></g>
      <path class="yj-arm" stroke-width="4.6" fill="#fff3d9" opacity="0"/>
      <g class="yj-pawR">
       <ellipse cx="80" cy="293" rx="15.5" ry="21" fill="#fff9e9" transform="rotate(17 80 293)"/>
       <g class="yj-pads" stroke="none" fill="#ffbaa2" opacity="0"><ellipse cx="80" cy="296" rx="8" ry="7"/><circle cx="74" cy="285" r="2.8"/><circle cx="82" cy="282" r="3"/><circle cx="89" cy="286" r="2.8"/></g>
      </g>
    </g>
   </g>
   <g class="yj-fx" opacity="0" stroke="none">
    <g fill="#f5828b">${heart}</g>
    <g transform="translate(31 -18) scale(.56)" fill="#ffb661">${heart}</g>
    <g transform="translate(-25 -14) scale(.71)" fill="#ffd34c">${star}</g>
   </g>`
  let drawId = 0
  function draw(kind, learned=0, goal=20, meadow=false) {
    const garden = kind === 'garden'
    const blooming = learned > 0 ? Math.max(1, Math.floor(5 * cap(learned / Math.max(goal,1),0,1))) : 0
    const patch = garden ? series(5,i=>{
      const x = [428,452,484,522,558][i], y=[344,351,344,338,350][i]
      return `<g class="yj-bud" data-open="${i < blooming}" transform="translate(${x} ${y}) scale(.92)">
        <path d="M-2 1L0-23M-1-6Q-16-3-17-18Q-6-18-1-6M-2-5Q9-21 17-12Q13-2-2-5Z" stroke-width="2" stroke="#396553" fill="#a7cf64"/>
        ${i<blooming ? flower(0,-27,1.28,'#ffd14d',16*i) : '<ellipse cy="-22" rx="5" ry="7" fill="#cee97e"/>'}</g>`
    }) : ''
    const id = ++drawId
    return `<svg viewBox="${garden?'0 0 640 394':'-136 24 272 341'}" aria-hidden="true" focusable="false" class="yj-live" data-kind="${kind}">
    ${garden?(meadow?bed:hills):''}<g transform="translate(${garden?320:0} 0)">${character}</g>${patch}</svg>`.replace(/yj(Dawn|Lawn|Horizon|Cover|Fur)\b/g, key=>key+id)
  }

  // Each part has its own pivot. Pose time depends on the display clock, not frame count.
  const arc = t => Math.sin(Math.PI * cap(t,0,1))
  const ease = t => { const z = cap(t,0,1); return z*z*(3-2*z) }
  const hold = (t,a,b,c,d) => ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
  let scene, invited=false
  function create(svg, motion) {
    const kind = svg.dataset.kind
    const home = kind === 'garden', mini = kind === 'word'
    const button = home ? svg.parentNode.querySelector('.greet') : svg.closest('button')
    const notice = button.querySelector('[role=status]')
    const basis = notice?.textContent || ''
    const nodes = {}
    for (const name of ['body','head','sprig','ear0','ear1','face','eye0','eye1','lid0','lid1','cheeks','talk','book','page','pawR','pawL','pads','arm','fx']) {
      nodes[name]=svg.querySelector('.yj-'+name)
    }
    // A blink or head turn leaves most of the drawing still. Avoid invalidating
    // those SVG subtrees on every frame, including while speech is playing.
    function update(id, key, value) {
      const node = nodes[id]
      if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value)
    }
    const tr=(id,value)=>update(id,'transform',value)
    const opacity=(id,value)=>update(id,'opacity',value)
    const round=x=>Math.round(x*100)/100
    let lookX=0,lookY=0,x=0,y=0,last=0,raf=0,idle,hide,holdTimer,pressed
    let start=0,action='',count=0,listen=false,since=0,visible=true
    let phase=0,intro
    function dismiss(){
      clearTimeout(intro)
      button.removeAttribute('data-tip')
      button.removeAttribute('data-hold-tip')
    }
    if(home && !invited && svg.closest('.currentBook')){
      try { invited = sessionStorage.getItem('yaji.buddy.invited') === '1' } catch {}
    }
    if(home && !invited && svg.closest('.currentBook')){
      intro=setTimeout(()=>{
        if (document.hidden || !visible || pressed || action || document.querySelector('dialog[open]')) return
        invited=true
        try { sessionStorage.setItem('yaji.buddy.invited','1') } catch {}
        button.setAttribute('data-tip','')
        pose('left')
        intro=setTimeout(dismiss,3800)
      },860)
    }
    let aimPoint
    function render(t) {
      raf=0
      if (!svg.isConnected || !visible || document.hidden) return
      // The render loop can observe the new preference before its change event.
      // Clear the current pose before stopping that loop.
      if (motion.matches) { sleep(); return }
      if (aimPoint) {
        aim(aimPoint)
        aimPoint = null
      }
      const dt = cap((t-last)/1000,0,.05)
      last=t
      const r = 1-Math.exp(-dt*14)
      x+=(lookX-x)*r; y+=(lookY-y)*r
      const live = !!action, u=Math.max(0,(t-start)/1000)
      const wave = action==='wave'||action==='win'
      const pet = action==='pet' || action==='cuddle'
      const happy = action==='happy' || action==='win'
      const wink = action==='wink'
      const turn = action==='turn'
      const press = pressed && !pressed.pet ? Math.min(1,(t-pressed.time)/95) : 0
      const hello=wave?hold(u,0,.2,.86,1.24):0
      const snuggle=pet?(action==='pet'?ease(u/.22):1-ease((u-.42)/.52)):0
      const doze=action==='rest'?hold(u,0,.32,.92,1.38):0
      const shy=action==='shy'?hold(u,0,.23,.5,.88):0
      const turnHead=turn?arc(u/.97):0
      const winkEye=wink?hold(u,.02,.19,.54,.77):0
      const nod=action==='nod'?arc(u/.55):0
      const bounce=(happy||wave||wink)?arc(u/.48)-.2*arc((u-.48)/.25):0
      const twitch=action==='left'||action==='right'
      const wiggle=twitch?Math.sin(u*16)*Math.exp(-u*3.4):0
      const blush=cap(snuggle+hello+winkEye+shy+Math.abs(wiggle)+.6*bounce,0,1)
      const blink=action==='blink'?arc(u/.17):0
      const singing=listen?(t-since)/1000:0
      const lift=listen ? Math.sin(singing*14)*3.5:0
      const roll=(twitch?wiggle*(action==='left'?-7:7):0)+x*4-hello*7+winkEye*9+snuggle*(x*6-9)+shy*10
      const tip = snuggle*13 + doze*9 - hello*4 + turnHead*6+nod*11 + press*6 - winkEye*3 + shy*4
      tr('body',`translate(0 ${round(-bounce*(happy?21:13)+press*4-lift)})`)
      tr('head',`translate(${round(x*4)} ${round(tip+y*3)}) rotate(${round(roll)} 0 227)`)
      const fx=round(11*x+snuggle*x*3-3*hello+turnHead*5), fy=round(7*y+doze*11+turnHead*10+4*nod+press*4)
      tr('face',`translate(${fx} ${fy})`)
      tr('sprig',`rotate(${round(-roll*.65+16*wiggle+12*bounce-8*press+(listen?lift*2:0))} 0 121)`)
      for(let i=0;i<2;i++){
        const side=i?1:-1
        const flop=snuggle*28 + doze*7 + shy*4 + (i?18:9)*hello + bounce*(i?6:14) + press*7
        // Keep the tapped ear leading as the head swings back.
        const leading = action === (i ? 'right' : 'left')
        const beat = !twitch ? 0 : leading
          ? Math.max(0, wiggle) * 44 + arc(u / .55) * 23
          : arc((u - .12) / .43) * 12
        const angle=flop+beat+side*x*5+(i?winkEye*27:0)+(listen ? 8+Math.sin(singing*12+side)*7:0)
        tr('ear'+i,`rotate(${round(angle)} 44 141)`)
        const shut=cap(Math.max(snuggle,blink,i===0?winkEye:0,shy*.92,(happy?hello:0)),0,1)
        tr('eye'+i,`scale(${round(1-shut*.3)} ${round(1-shut)})`)
        opacity('eye'+i,shut>.83?0:1)
        opacity('lid'+i,shut>.83?1:0)
      }
      tr('cheeks',`translate(0 ${round(-blush*3)})`)
      update('cheeks','fill',blush>.4?'#ff866f':'#ffb198')
      opacity('talk',listen||hello>.3||winkEye>.4?1:0)
      tr('talk',`translate(0 216) scale(1 ${listen?round(.64+.36*Math.sin(singing*26)):.8}) translate(0 -216)`)
      tr('book',`translate(0 ${round(-snuggle*9+hello*5-shy*21+2*turnHead)}) rotate(${round(hello*5-snuggle*3)} 0 294)`)
      const greet=hello*Math.sin(u*19)
      tr('pawR',`translate(${round(hello*29+greet*12-snuggle*10)} ${round(-hello*65-snuggle*4)}) rotate(${round(greet*30-12*hello)} 80 293)`)
      tr('pawL',`translate(${round(snuggle*10+turnHead*8)} ${round(-turnHead*8)})`)
      opacity('pads',hello)
      if(hello>0){
        const px=round(80+hello*29+greet*12), py=round(293-hello*65)
        nodes.arm.setAttribute('d',`M79 307 Q117 312 ${px+13} ${py+3} L${px-10} ${py+3} Q94 272 77 287`)
      }
      opacity('arm',cap(hello*3,0,1))
      if(turn && u<.87){
        const a = ease(u/.87)*Math.PI, edge=round(Math.cos(a)*76), peak=round(Math.sin(a)*32)
        nodes.page.setAttribute('d',`M0 261Q${round(edge*.59-peak*.76)} ${239-peak} ${round(edge-peak*.4)} ${246-peak} L${round(edge+peak*.61)} ${253-peak*.8} Q${round(edge*.55+peak*.9)} ${247-peak*.45} 0 268Z`)
        opacity('page',1)
      } else opacity('page',0)
      const hearts= action==='pet'? (u%1.12) : u
      const rise=(pet||wink||happy||wave)?arc(hearts/1.12):0
      if (rise>0) tr('fx',`translate(${round(96+Math.sin(hearts*8)*9)} ${round(159-66*hearts)}) scale(${round(.45+rise*.59)})`)
      opacity('fx',round(Math.min(1,2*rise)))
      if (live && action!=='pet' && u>(action==='blink'?.2:action==='rest'?1.42:wave?1.28:1.15)) {
        action=''; svg.removeAttribute('data-motion')
      }
      if (Math.hypot(lookX-x,lookY-y)>.01 || action || listen || (pressed && press<1)) schedule()
    }
    function schedule(){
      if (!raf && visible && !document.hidden && !motion.matches && svg.isConnected) raf=requestAnimationFrame(render)
    }
    const butterfly = home ? svg.parentNode.querySelector('.fd-fly') : null
    let flutter
    function pose(name){
      if (motion.matches) return
      if(butterfly?.animate && ['wave','left','right','cuddle','turn','wink','shy'].includes(name)){
        flutter?.cancel()
        const side=name==='left'?-1:1
        flutter=butterfly.animate([
          {translate:'0 0',rotate:'0deg'},
          {translate:(-32*side)+'px -21px',rotate:'-24deg',offset:.32},
          {translate:(-20*side)+'px -10px',rotate:'-8deg',offset:.72},
          {translate:'0 0',rotate:'0deg'}
        ],{duration:1190,id:'hop',easing:'ease-in-out'})
      }
      action=name
      svg.dataset.motion=name
      start=performance.now()
      schedule()
    }
    function say(text){
      if(!notice)return
      clearTimeout(hide)
      notice.textContent=text
      notice.hidden=false
      button.setAttribute('aria-expanded','true')
      hide=setTimeout(quiet,2100)
    }
    function quiet(){
      if(!notice)return
      clearTimeout(hide)
      notice.hidden=true
      button.setAttribute('aria-expanded','false')
    }
    function rest(){
      clearTimeout(idle)
      if (!home || !visible || motion.matches || document.hidden) return
      idle=setTimeout(()=>{
        if (!pressed && !action && !button.matches(':hover') && !document.querySelector('dialog[open]')) pose(++phase%3?'blink':'rest')
        rest()
      },3500+Math.random()*1850)
    }
    const vista = svg.closest('.todayGrid')?.querySelector('.fd-view')
    function breeze(v, w){
      if(!vista)return
      vista.style.setProperty('--drift', (v*6).toFixed(2)+'px')
      vista.style.setProperty('--lift', (w*3).toFixed(2)+'px')
    }
    function aim(e){
      if (!home||motion.matches||!visible) return
      const r=button.getBoundingClientRect()
      if(!r.width||!r.height)return
      lookX=cap((e.clientX-r.left-r.width/2)/(r.width*.84))
      lookY=cap((e.clientY-r.top-r.height*.56)/r.height)
      breeze(lookX,lookY)
    }
    function resetAim(){aimPoint=null;lookX=lookY=0;breeze(0,0);schedule()}
    function down(e){
      if(!home||e.button!==0||e.isPrimary===false)return
      if(button.hasAttribute('data-tip')){
        clearTimeout(intro)
        button.setAttribute('data-hold-tip','')
      }
      quiet(); aimPoint=e; point=null
      const rect=button.getBoundingClientRect()
      pressed={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),pet:false,
        side:(e.clientX-rect.left)/rect.width, high:(e.clientY-rect.top)/rect.height}
      if (pressed.side<0) pressed.high=.5
      clearTimeout(holdTimer)
      holdTimer=setTimeout(()=>{if(pressed){pressed.pet=true;pose('pet');say('嗯，再摸一下～')}},400)
      schedule()
    }
    function up(e, cancel=false){
      if(!pressed || (e?.pointerId!=null && e.pointerId!==pressed.id)) return
      clearTimeout(holdTimer)
      const hit=pressed
      pressed=null
      const inside=e&&button.contains(document.elementFromPoint(e.clientX,e.clientY))
      if(cancel||!inside||hit.pet) dismiss()
      else if (button.hasAttribute('data-tip')) intro=setTimeout(dismiss,410)
      if(!cancel&&inside&&hit.pet) {
        pose('cuddle');say('把这颗心送给你')
      }else if(cancel||!inside) {quiet();pose('blink')}
      else {point=hit;schedule()}
      if(e?.pointerType!=='mouse')resetAim()
    }
    let point
    function greet(event){
      // Only a completed tap can authorize a pointer click. A suspended hold
      // can produce a delayed click after focus returns, even seconds later.
      if(home && event?.detail && !point)return
      dismiss()
      const pt=event?.detail?point:null
      point=null
      if(!home){
        pose('win');say('击掌！')
        return
      }
      const i=count%3
      if(pt?.high<.33){
        pose(pt.side<.5?'left':'right');say(pt.side<.5?'这边有点痒！':'另一边也听见啦')
      }else if(pt?.high>.74){
        pose('turn');say('再翻一页吧')
      }else{
        count++
        pose(['wave','wink','shy'][i]);say([basis,'要不要摸摸我的头？','你找到我啦！'][i])
      }
    }
    const controller=new AbortController()
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal,passive:true})
    if(home){
      const area=svg.closest('.todayGrid') || svg.parentNode
      on(area,'pointermove',e=>{
        if (e.isPrimary===false || (e.pointerType!=='mouse'&&!pressed))return
        aimPoint = e
        schedule()
        if (pressed && !button.contains(document.elementFromPoint(e.clientX,e.clientY))) up(e,true)
      })
      on(area,'pointerleave',e=>{if(pressed)up(e,true);resetAim()})
      on(button,'pointerdown',down)
      button.addEventListener('contextmenu', e => {
        if (pressed?.pet) e.preventDefault()
        else up(e,true)
      }, {signal:controller.signal})
      on(document,'pointerup',e=>up(e))
      on(document,'pointercancel',e=>up(e,true))
    }
    function sleep(){
      clearTimeout(idle);clearTimeout(holdTimer);clearTimeout(hide)
      dismiss(); quiet(); pressed=null;point=null;action='';x=y=lookX=lookY=0
      aimPoint=null
      flutter?.cancel()
      flutter=undefined
      breeze(0,0)
      cancelAnimationFrame(raf);raf=0
      svg.removeAttribute('data-motion')
      for(const n of Object.values(nodes))n.removeAttribute('transform')
      for(const k of ['pads','arm','fx','lid0','lid1','talk','page'])opacity(k,0)
      for(const k of ['eye0','eye1'])opacity(k,1)
      nodes.cheeks.setAttribute('fill','#ffb198')
    }
    function listening(value){
      if(!mini||listen===value)return
      listen=value
      if(value)since=performance.now()
      schedule()
    }
    const watcher = typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(!visible)sleep()
      else {rest();schedule()}
    })
    if(home)watcher?.observe(svg)
    on(document,'visibilitychange',()=>{if(document.hidden)sleep();else{rest();schedule()}})
    on(window,'blur',sleep)
    on(window,'focus',()=>{rest();schedule()})
    on(motion,'change',()=>{sleep();rest();schedule()})
    rest()
    if(kind==='finish')pose(svg.closest('.celebrate') ? 'win' : 'nod')
    if(mini){
      listening(document.body.classList.contains('listening'))
      if(svg.closest('.grow'))pose('nod')
      if(svg.closest('.again'))pose('rest')
    }
    return {svg, greet, listening, destroy(){watcher?.disconnect();controller.abort();sleep()}}
  }

  function attach(main, motion, modal){
    function refresh(){
      const next=(modal.open ? modal : main).querySelector('svg.yj-live')
      if(scene?.svg===next)return
      scene?.destroy()
      scene=next?create(next,motion):undefined
    }
    const changes = new MutationObserver(refresh)
    changes.observe(main,{childList:true,subtree:true})
    changes.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
    refresh()
  }
  return {draw,attach,hello:e=>scene?.greet(e),voice:active=>scene?.listening(active)}
})()

// Scenery is generated once at render time, with separate layers for weather and motion.
// Keep it inert so it can't steal a swipe, a tap on the cover, or a screen reader stop.
export const YajiField = (() => {
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const svg = (view, inner, kind = '', extra = '') =>
    `<svg viewBox="${view}" class="${kind}" aria-hidden="true" focusable="false" ${extra}>${inner}</svg>`
  const shine = (x,y,s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-8 0Q0 0 0-11Q0 0 8 0Q0 0 0 11Q0 0-8 0" fill="currentColor"/>`
  const trees = (start,n,base,size,step,fill) =>
    `<g fill="${fill}">${times(n,i=>`<path transform="translate(${start+step*i} ${base+Math.sin(i*4)*4}) scale(${(size*(1+(i*11%19-9)/19)).toFixed(2)})" d="M0 1L-12 1L-6-12H-9L-4-26H-7L0-47L7-26H4L9-12H6L12 1Z"/>`)}</g>`
  const grass = (x,y,s,tone) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${tone}">
      <path d="M2 4Q-32 0-36-31Q-15-35 1-7Q1-48 19-49Q27-33 8-9Q32-30 43-20Q37 3 2 4Z"/>
      <path d="M0 1L-21-21M3-3L15-34M3 1L31-15" stroke="#feffc0" opacity=".32" fill="none" stroke-width="2"/></g>`
  const petals = (x,y,s,hue) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${hue}">
    <path d="M0 1q3 14-3 31" fill="none" stroke="var(--fd-stem)" stroke-width="2"/>
    ${times(6,i=>`<ellipse cy="-6" rx="3.5" ry="5.8" transform="rotate(${i*60+12})"/>`)}<circle r="4.1" fill="#ffb737"/></g>`
  const horizon = `
    <path fill="var(--fd-high)" d="M-15 170L38 133L73 139L144 66L182 92L208 83L293 156L387 141L447 163L525 106L580 136L655 73L701 110L765 88L800 111L897 36L925 58L951 47L1060 134V365H-15Z"/>
    <path fill="var(--fd-snow)" d="M101 111L144 66L182 92L207 83L178 111L165 98L141 113L132 99L113 114ZM595 124L655 73L702 111L673 100L666 107L647 90L637 104L634 97ZM821 94L897 36L925 58L951 47L998 84L954 69L931 83L917 70L899 86L889 61L872 84L869 74Z"/>
    <path fill="var(--fd-far)" d="M-10 111Q55 82 166 154T396 179Q526 117 632 159Q751 192 833 141T1056 107V400H-10Z"/>
    <path fill="var(--fd-mist)" d="M-10 118Q62 127 166 166T405 183Q514 154 603 179Q685 217 821 168T1040 115V400H-10Z"/>
    ${trees(-10,15,200,1.08,15,'var(--fd-mid)')}${trees(460,12,206,.69,12,'var(--fd-mid)')}${trees(798,19,190,.98,15,'var(--fd-mid)')}
    <path fill="var(--fd-mid)" d="M-15 145Q108 161 229 207L443 192Q553 167 676 219Q834 163 976 145T1060 194V400H-12Z"/>
    <path fill="var(--fd-fresh)" d="M-30 179Q102 163 259 214Q386 179 537 224C740 258 824 121 1065 168V410H-20Z"/>
    <path fill="var(--fd-lake)" d="M130 198Q222 214 364 197C480 188 524 226 682 222L827 262L251 303Z"/>
    <g stroke="var(--fd-glow)" stroke-width="2" opacity=".8" stroke-linecap="round">
    ${times(13,i=>`<path d="M${248+(i*157)%412} ${214+(17*i)%46}h${7+(i*21)%33}"/>`)}
    </g>
    <path fill="var(--fd-near)" d="M-20 180Q60 176 200 222Q372 287 577 251T793 233Q989 200 1044 169V420H-15Z"/>
    ${trees(4,4,242,2.75,34,'var(--fd-stem)')}${trees(956,4,226,2.36,27,'var(--fd-stem)')}
    <path fill="var(--fd-grass)" d="M-15 252C132 164 392 313 570 261C738 217 838 281 1040 207V433H-15Z"/>
    <path fill="var(--fd-mid)" opacity=".36" d="M-26 225Q55 221 182 270T443 302Q724 233 902 264Q983 260 1041 220V421H-15Z"/>
    <path fill="var(--fd-grass)" d="M-20 322Q208 244 435 305T840 284Q947 247 1050 288V432H-20Z"/>
    <g fill="var(--fd-spark)">
    ${times(76,i=>`<ellipse cx="${(i*233)%1024}" cy="${270+(i*57)%127}" rx="${i%3+1.3}" ry="${i%2+1.5}"/>`)}</g>
    <path fill="var(--fd-leaf)" opacity=".42" d="M-10 322Q76 294 144 357Q249 333 380 369Q456 366 539 351Q651 342 756 381Q943 358 1044 293V445H-10Z"/>
    ${times(17,i=>grass(i*67,410+(i*7)%13, .88+(i*19%11)/10, i%3?'var(--fd-leaf)':'var(--fd-stem)'))}
    ${times(33,i=>petals(i*32,366+(i*41)%46,.5+(i*8%13)/13,['#fffce8','#ffda70','#fffce8','#ffa98a'][i%4]))}
  `
  const house = svg('0 0 144 105', `<g stroke-linejoin="round">
    <path fill="#0002" d="M15 90H126L143 101H29Z"/>
    <path fill="#ffe0a3" d="M10 49L47 16L92 53V94H10Z"/>
    <path fill="#d59668" d="M76 49H127V94H76Z"/>
    <path fill="#a34c2f" d="M92 35V7H106V40Z"/>
    <path fill="var(--fd-roof)" d="M2 52L45 9H101L138 53H77L45 22L14 52Z"/>
    <path fill="#f29c62" d="M45 9H101L137 49L88 49Z"/>
    <path fill="#654b39" d="M34 94V73A11 11 0 0 1 56 73V94Z"/>
    <g fill="var(--fd-window)" stroke="#884535" stroke-width="3"><circle cx="45" cy="43" r="7"/><path d="M88 65H103V80H88Z"/></g>
    <g class="fd-smoke" fill="none" stroke="var(--fd-snow)" stroke-linecap="round" stroke-width="6"><path d="M99-4q-6-7 0-11T95-28"/></g>
    <path fill="var(--fd-leaf)" d="M0 96Q4 76 17 85Q29 75 34 96M81 96Q91 69 107 84Q132 64 142 95Z"/>
  </g>`,'fd-house')
  const clouds = svg('0 0 238 65',`<path d="M3 49Q0 31 34 34Q44 9 77 20C89-9 144-5 153 26Q185 13 198 36Q227 33 235 49Z"/>
    <path d="M15 56H105M113 56H143M137 62H180" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>`,'fd-cloud')
  const field = `<div aria-hidden="true" class="fd-view">
    <div class="fd-light"></div><div class="fd-sky">
    ${times(25,i=>`<i style="left:${(i*47+23)%98}%;top:${(17*i+7)%55}%;--d:${i%7*-1.2}s"></i>`)}</div>
    <div class="fd-orbit"></div>
    <div class="fd-wind">${clouds}${clouds}${clouds}</div>
    ${svg('0 0 144 62','<path d="M4 37Q18 32 24 44Q30 30 43 32M65 24Q80 21 86 31Q88 14 107 10M109 50Q119 46 123 53Q126 42 136 42" stroke="currentColor" stroke-width="3.8" fill="none" stroke-linecap="round"/>','fd-birds')}
    ${svg('0 0 1024 420',horizon,'fd-land','preserveAspectRatio="none"')}
    ${house}<div class="fd-wash"></div>
    <div class="fd-drift">${times(11,i=>`<i style="--x:${i*43%91+4}%;--y:${(i*31)%55+6}%;--d:-${i*3.9}s;--f:${7+i%5}s"></i>`)}</div>
  </div>`
  const seal = svg('0 0 86 74',`
    <g class="fd-stamp" stroke="#935e31" stroke-width="2.2" stroke-linejoin="round">
      <path d="M7 24L40 4Q44 2 48 5L79 24V64H7Z" fill="#e5a655"/>
      <path d="M14 47V16Q14 13 18 13H69Q72 13 72 16V47Z" fill="#fffcde"/>
      <path d="M23 22H51M23 29H58" stroke="#e3c697" stroke-linecap="round"/>
      <path d="M7 24L43 49L79 24V61Q79 66 74 66H12Q7 66 7 61Z" fill="#ffc965"/>
      <path d="M8 64L41 41Q43 39 46 41L78 64" fill="#ffe196"/>
      <path d="M43 53C19 39 38 30 43 39C51 30 66 40 43 53Z" fill="#ee7253" stroke="#b94736"/>
    </g>
    <g color="#fffadc">${shine(10,11,.9)}${shine(76,4,.57)}</g>`,'fd-post')
  const emblem = svg('0 0 40 40',`<path d="M18 32Q21 19 12 13" stroke="#ffe9ac" stroke-width="2.7" fill="none" stroke-linecap="round"/>
   <path fill="#c8eb81" d="M19 22Q3 24 6 8Q22 8 19 22Z"/><path fill="#ffe299" d="M20 25Q17 9 34 9Q34 26 20 25"/><path d="M18 29Q20 22 28 16" fill="none" stroke="#fff9d9" stroke-width="2" stroke-linecap="round"/>${shine(22,7,.36)}`,'fd-mark')
  const trail = svg('0 0 350 108',`<path fill="var(--fd-far)" d="M0 49Q31 4 90 48T223 55Q301 0 359 32V115H-4Z"/>
    <path fill="var(--fd-mid)" d="M-5 60Q28 17 107 54T281 55Q324 34 360 63V118H-5Z"/>
    ${trees(-4,6,87,.98,13,'var(--fd-leaf)')}${trees(277,7,77,.93,13,'var(--fd-leaf)')}
    <path fill="var(--fd-near)" d="M-10 66Q62 82 123 73T294 64Q330 60 370 42V130H-9Z"/>
    <path fill="var(--fd-grass)" d="M0 76Q104 53 197 89Q294 95 360 62V121H-4Z"/>
    <path fill="var(--fd-glow)" d="M82 109Q169 79 223 89Q259 94 287 81Q264 96 228 93Q167 87 138 110Z"/>
    ${grass(297,110,.77,'var(--fd-leaf)')}${grass(335,109,1.1,'var(--fd-stem)')}${grass(4,109,.62,'var(--fd-stem)')}
    ${times(14,i=>petals(i*27,88+(i*13%20),.36,'#fff8d7'))}`,'fd-path','preserveAspectRatio="none"')
  const butterfly = svg('0 0 55 48', `<g stroke="#894b2d" stroke-width="2" stroke-linejoin="round">
     <g class="fd-wing"><path fill="#ffaa37" d="M27 27Q-4 25 5 4Q20 1 27 27M27 27Q7 22 11 39Q20 46 27 27"/><path d="M10 10L17 17" stroke="#ffe3a3" stroke-width="4" stroke-linecap="round"/></g>
     <g class="fd-wing"><path fill="#ffd056" d="M28 27Q59 25 50 4Q35 1 28 27M28 27Q48 22 44 39Q35 46 28 27"/><path d="M39 16L44 10" stroke="#fff2b2" stroke-width="4" stroke-linecap="round"/></g>
     <path d="M21 12Q27 18 27 27Q28 17 34 12" fill="none"/><ellipse cx="27" cy="27" rx="1.6" ry="8" fill="#5f3927"/></g>`,'fd-fly')
  // Tiny linocuts remain distinct at a bookshelf width of 48px.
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
  const strokes = {
    spell: `<g transform="rotate(-10 32 32)"><rect x="9" y="10" width="39" height="48" rx="7" fill="#50a796"/><rect x="14" y="7" width="34" height="45" rx="6" fill="#fffff5"/>
      <path d="M9 18h9M9 27h9M9 36h9M9 45h9" stroke="#166358" stroke-width="3"/><path d="M24 18H40M24 26H34" stroke-width="2.5" stroke="#a1d3be"/></g>
      <g class="fd-tick"><path d="M30 51L34 38L53 13Q58 10 62 19L42 45Z" fill="#ffcb5e"/><path d="M34 38L42 45L30 51Z" fill="#ffebcc"/><path d="M32 46L35 48L30 51Z" fill="#24564c"/><path d="M50 17L58 24L62 19Q58 10 53 13Z" fill="#ff9569"/></g>`,
    listen: `<path d="M9 37C5-2 60-1 55 37" fill="none" stroke-width="7" stroke="#174a65"/><path d="M9 34C6-1 59 0 55 34" fill="none" stroke-width="5" stroke="#8fcede"/>
      <g class="fd-tick"><rect x="6" y="30" width="14" height="22" rx="6" fill="#62a8c3"/><rect x="15" y="27" width="10" height="28" rx="5" fill="#d6f5f4"/><rect x="44" y="30" width="14" height="22" rx="6" fill="#62a8c3"/><rect x="39" y="27" width="10" height="28" rx="5" fill="#d6f5f4"/></g>
      <path d="M29 21V33M36 19V29" stroke-width="3" stroke="#26818a"/>`,
    blank: `<path d="M5 19L30 22L58 17V52L32 57L5 52Z" fill="#df8738"/><path d="M32 20Q23 11 9 12V47Q25 47 32 54Q40 47 55 47V12Q38 11 32 20Z" fill="#fff7d9"/>
      <path d="M32 20V53M16 24L26 28M16 32L26 36M38 29L49 25M38 37L48 33" stroke="#d4a466"/><path class="fd-tick" d="M39 15L47 13V31L43 27L39 31Z" fill="#f18a54"/>`,
    errors: `<g class="fd-tick"><path d="M10 28L32 8Q35 6 39 10L56 29L31 55L10 36Q6 32 10 28Z" fill="#f28e73"/><path d="M9 29L18 21L39 43L31 52Q28 56 24 52L9 37Q5 33 9 29Z" fill="#fff8eb"/>
       <path d="M25 15L45 36" stroke="#ffb696" stroke-width="3"/></g><path d="M34 54H57M43 45H48M9 51H14" stroke-width="3"/>`,
    random: `<g class="fd-tick" transform="rotate(13 32 32)"><rect x="9" y="9" width="46" height="46" rx="10" fill="#8ac5ed"/>${[[20,20],[32,32],[44,44],[44,20],[20,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="white"/>`).join('')}</g>`
  }
  const tool = name => svg('0 0 64 64',`<g fill="none" stroke="var(--pen)" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round">${strokes[name]}</g>`,'fd-tool')
  return {field, emblem, seal, coverArt, trail, butterfly, tool}
})()
