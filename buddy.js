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
  function draw(kind, learned=0, goal=20) {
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
    ${garden?hills:''}<g transform="translate(${garden?320:0} 0)">${character}</g>${patch}</svg>`.replace(/yj(Dawn|Lawn|Horizon|Cover|Fur)\b/g, key=>key+id)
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
    const tr=(id,value)=>nodes[id].setAttribute('transform',value)
    const opacity=(id,value)=>nodes[id].setAttribute('opacity',value)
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
    function render(t) {
      raf=0
      if (!svg.isConnected || !visible || document.hidden || motion.matches) return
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
        const beat=twitch ? (action===(i?'right':'left') ? wiggle*44+arc(u/.55)*23 : arc((u-.12)/.43)*12) : 0
        const angle=flop+beat+side*x*5+(i?winkEye*27:0)+(listen ? 8+Math.sin(singing*12+side)*7:0)
        tr('ear'+i,`rotate(${round(angle)} 44 141)`)
        const shut=cap(Math.max(snuggle,blink,i===0?winkEye:0,shy*.92,(happy?hello:0)),0,1)
        tr('eye'+i,`scale(${round(1-shut*.3)} ${round(1-shut)})`)
        opacity('eye'+i,shut>.83?0:1)
        opacity('lid'+i,shut>.83?1:0)
      }
      tr('cheeks',`translate(0 ${round(-blush*3)})`)
      nodes.cheeks.setAttribute('fill',blush>.4?'#ff866f':'#ffb198')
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
      tr('fx',`translate(${round(96+Math.sin(hearts*8)*9)} ${round(159-66*hearts)}) scale(${round(.45+rise*.59)})`)
      opacity('fx',round(Math.min(1,2*rise)))
      if (live && action!=='pet' && u>(action==='blink'?.2:action==='rest'?1.42:wave?1.28:1.15)) {
        action=''; svg.removeAttribute('data-motion')
      }
      if (Math.hypot(lookX-x,lookY-y)>.01 || action || listen || (pressed && press<1)) schedule()
    }
    function schedule(){
      if (!raf && visible && !document.hidden && !motion.matches && svg.isConnected) raf=requestAnimationFrame(render)
    }
    function pose(name){
      if (motion.matches) return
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
    function aim(e){
      if (!home||motion.matches||!visible) return
      const r=button.getBoundingClientRect()
      if(!r.width||!r.height)return
      lookX=cap((e.clientX-r.left-r.width/2)/(r.width*.84))
      lookY=cap((e.clientY-r.top-r.height*.56)/r.height)
      schedule()
    }
    function resetAim(){lookX=lookY=0;schedule()}
    function down(e){
      if(!home||e.button!==0||e.isPrimary===false)return
      if(button.hasAttribute('data-tip')){
        clearTimeout(intro)
        button.setAttribute('data-hold-tip','')
      }
      quiet(); aim(e); point=null; ignoreUntil=0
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
        ignoreUntil=performance.now()+285
      }else if(cancel||!inside) {quiet();ignoreUntil=performance.now()+285;pose('blink')}
      else {point=hit;schedule()}
      if(e?.pointerType!=='mouse')resetAim()
    }
    let point,ignoreUntil=0
    function greet(event){
      dismiss()
      if(event?.detail && performance.now()<ignoreUntil)return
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
        aim(e)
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
      dismiss(); quiet(); pressed=null;point=null;ignoreUntil=0;action='';x=y=lookX=lookY=0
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
