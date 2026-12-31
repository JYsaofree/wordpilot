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
  // Keep the same pivots for greeting, turning pages, speaking and high fives.
  // Only the static headpiece, ears, bookmark and palette change.
  let partner = 'daisy'
  try { if (localStorage.getItem('yaji:partner') === 'hazel') partner = 'hazel' } catch {}
  let muted=false, tucked=false, focusReading=false
  try {
    muted=localStorage.getItem('yaji.buddy.quiet')==='1'
    focusReading=localStorage.getItem('yaji.buddy.focus')==='1'
    tucked=localStorage.getItem('yaji.buddy.side')==='1'
  } catch {}
  function savePreference(quiet,side,focus=focusReading) {
    focusReading=focus
    muted=quiet
    tucked=side
    try {
      localStorage.setItem('yaji.buddy.quiet',quiet?'1':'0')
      localStorage.setItem('yaji.buddy.focus',focus?'1':'0')
      localStorage.setItem('yaji.buddy.side',side?'1':'0')
    } catch {}
  }
  function choose(next) {
    if (next !== 'daisy' && next !== 'hazel') return
    partner = next
    const options=globalThis.document?.querySelector('#settings .buddyChoice')
    if(options) savePreference(options.querySelector('[name=buddyQuiet]').checked,
      options.querySelector('[name=buddySide]').checked,
      options.querySelector('[name=buddyFocus]')?.checked ?? focusReading)
    try { localStorage.setItem('yaji:partner',next) } catch {}
  }
  function portrait(hazel) {
    const [ink,eye,light,deep,spine,gold] = hazel
      ? ['#a06d3d','#38442b','#ffb546','#e47124','#b86529','#ffe18a']
      : ['#9b7250','#54402c','#5d9c7d','#276959','#264e42','#ffdd72']
    return `
   <defs>
    <linearGradient id="yjFur" x1=".3" y1="0" x2=".57" y2="1">
     <stop stop-color="#fffef5"/><stop offset=".60" stop-color="#fff9ed"/><stop offset="1" stop-color="#ffebd0"/>
    </linearGradient>
    <linearGradient id="yjCover" x1=".12" y1="0" x2=".85" y2=".87">
     <stop stop-color="${light}"/><stop offset="1" stop-color="${deep}"/>
    </linearGradient>
   </defs>
   <ellipse class="yj-shadow" cy="349" rx="93" ry="10" stroke="none" fill="#583b1826"/>
   <g class="yj-body" stroke="${ink}" stroke-width="3.9" stroke-linejoin="round" stroke-linecap="round" fill="url(#yjFur)">
    <path d="M-69 231Q-80 247-81 272C-111 288-119 317-99 337Q-84 350-59 347Q-4 355 61 347C96 351 120 320 103 293Q97 282 82 272Q79 243 65 232Z"/>
    <path d="M-90 331Q-80 342-43 335L-55 297Q-91 294-96 283Q-102 292-101 302Q-99 317-90 331M99 297L62 340Q10 357-33 345L-55 295Z" fill="#e4a863" opacity=".17" stroke="none"/>
    <g transform="translate(0 -10) scale(1.055 1.04)"><g class="yj-head">
${hazel ? `
      <g transform="scale(-1 1)"><g class="yj-ear0">
       <path d="M12 138Q2 76 26 44C43 22 62 41 71 74Q84 112 56 165Z" fill="#f8b969"/>
       <path d="M24 138Q17 67 39 60Q59 62 59 131L48 146Z" fill="#fff0d8" stroke="none"/>
      </g></g>
      <g class="yj-ear1">
       <path d="M14 136C35 101 95 56 116 82C137 109 75 155 43 158Z" fill="#f7b366"/>
       <path d="M26 141Q83 85 100 96Q116 108 60 147Z" stroke="none" fill="#ffefd5"/>
       <path d="M66 94Q81 78 100 78Q88 96 66 94" fill="#e3994d" stroke="none"/>
      </g>` : `
      <g transform="scale(-1 1)"><g class="yj-ear0">
       <path d="M18 145C10 120 5 81 22 46C31 26 46 22 58 42C84 86 72 135 48 159Z"/>
       <path d="M27 141C17 101 25 52 40 52C58 51 66 108 43 147Z" fill="#ffb198" stroke="none"/>
       <path d="M25 91Q29 64 37 61" stroke="#ffd4b7" stroke-width="4" fill="none"/>
      </g></g>
      <g class="yj-ear1">
       <path d="M10 139Q33 66 67 81Q93 100 51 158Z"/>
       <path d="M23 140Q48 74 69 93L51 141L34 146Z" fill="#ffad90" stroke="none"/>
       <path d="M25 106Q45 68 69 79C92 89 115 126 99 138C81 151 51 127 49 103"/>
       <path d="M52 110C65 127 81 134 101 130Q96 143 80 138Q64 131 52 110" stroke="none" fill="#f1d5ac" opacity=".68"/>
      </g>`}
      <path d="M-80 183C-69 148-41 127 0 127C39 127 69 147 80 183Q99 194 97 210L92 208Q105 224 95 235L92 230C86 250 54 256 0 256C-54 256-84 250-91 231L-94 235Q-105 224-93 208L-97 211Q-98 194-80 183Z"/>
      <path d="M-89 226Q-75 245-24 244Q55 249 90 226Q80 253-2 254Q-73 254-89 226" stroke="none" fill="#efb378" opacity=".19"/>
${hazel ? `
      <path d="M-79 184Q-62 133-8 129Q-4 165-44 173Q-59 193-79 184M6 129Q53 130 76 177Q34 181 6 129" stroke="none" fill="#f8bd71"/>
      <path d="M-63 166Q-54 151-45 148Q-47 162-63 166" fill="#e49844" stroke="none"/>
      <g class="yj-sprig">
       <path d="M6 113Q13 94 12 79" fill="none" stroke="#42764a" stroke-width="6"/>
       <path d="M12 84Q-14 80-9 58Q9 54 12 84Q24 59 40 73Q39 91 12 84Z" fill="#8cb84c" stroke="#487531" stroke-width="3.3"/>
       <path d="M-37 126C-62 115-27 84 15 101C58 116 66 151 42 150Q-3 121-37 126Z" fill="#7fbb94" stroke="#386448"/>
       <path d="M-36 126Q0 120 42 150" fill="none" stroke="#436f49" stroke-width="6"/>
       <path d="M-29 107Q-17 100 1 103" stroke="#badfb0" fill="none" stroke-width="5"/>
      </g>` : `
      <g class="yj-sprig">
       <path d="M23 133Q-1 128 3 99Q24 97 26 122Q13 109 2 121Q-7 124-11 139Q5 147 23 133Z" fill="#6fa453" stroke="#457546" stroke-width="3.1"/>
       <path d="M12 112L18 124M0 134L15 129" fill="none" stroke="#bddd71" stroke-width="3.2"/>
       <path d="M32 118C37 102 57 110 52 125C68 125 64 147 49 144C47 160 25 155 29 142C13 147 9 127 22 124C15 111 28 108 32 118Z" fill="#fffefa" stroke="#b4864e" stroke-width="3"/>
       <circle cx="38" cy="131" r="8.4" fill="#ffb62b" stroke="none"/>
      </g>`}
      <g class="yj-face">
       <g class="yj-cheeks" fill="#ffb198" stroke="none">
        ${[-1,1].map(v=>`<g transform="translate(${v*64} 218)"><ellipse rx="18" ry="12" opacity=".64"/>
          <path d="M-7-2l-2 5M0-3l-2 6M7-3l-2 5" stroke="#ef896b" stroke-width="2.5"/></g>`).join('')}
       </g>
       ${[-1,1].map((v,i)=>`<g transform="translate(${v*42} 200)">
        <g class="yj-eye${i}" stroke="none" fill="${eye}">
         <ellipse rx="12" ry="13.4"/><ellipse cx=".5" cy="-2" rx="9.8" ry="10.6" fill="#381f20" opacity=".46"/>
         <path d="M-9 5Q1 11 10 4Q5 17-6 10Z" fill="#d49152"/><path d="M-7 8Q1 12 7 8" stroke="#ffe3ac" stroke-width="1.35" fill="none"/>
         <circle cx="-3.5" cy="-5" r="4" fill="#fffdf3"/><circle cx="5" cy="2" r="1.9" fill="#fff"/>
        </g>
        <path class="yj-lid${i}" d="M-10 2 Q0-10 10 2" fill="none" stroke="${eye}" stroke-width="5.1" opacity="0"/>
       </g>`).join('')}
       <g class="yj-brows" stroke="${ink}" stroke-width="3.3" fill="none">
        <path d="M-52 177q5-5 12-3M40 174q7-2 12 3"/>
       </g>
       <g class="yj-talk" opacity="0"><path fill="#894437" stroke="none" d="M-8 214Q-7 230 0 230Q8 230 8 214L0 211Z"/><path stroke="none" d="M-5 225Q0 220 5 225Q0 232-5 225" fill="#ff9d83"/></g>
       <path d="M-13 214C-11 220-1 219 0 212C2 219 11 220 13 214M0 212V208" fill="none" stroke="${eye}" stroke-width="3.7"/>
       <path d="M-6 204Q0 201 6 204Q8 207 0 211Q-8 207-6 204Z" fill="#de7955" stroke="none"/>
      </g>
    </g></g>
    <g class="yj-book">
     <path d="M-70 259L-61 241Q-21 242 0 265Q21 242 61 241L70 259Z" fill="#fffdf3" stroke-width="3.3"/>
     <path d="M-65 248Q-31 247-4 267M65 248Q31 247 4 267" fill="none" stroke="#e6be91" stroke-width="2.6"/>
     <g class="yj-page" opacity="0">
      <path class="yj-sheet" fill="#fffdf0" stroke-width="2.6"/>
      <path class="yj-fold" stroke="#d6ad79" stroke-width="2" fill="none"/>
     </g>
     <path d="M-71 249Q-32 253-7 271Q0 274 7 271Q32 253 71 249L67 311Q35 315 7 331Q0 335-7 331Z" fill="url(#yjCover)" stroke="${spine}"/>
     <path d="M-64 253Q-31 258-6 275Q0 278 6 275Q31 258 64 253" fill="none" stroke="#fffbd9" stroke-width="3.2" opacity=".49"/>
     <path d="M-7 274V330M7 274V330" fill="none" stroke="${spine}" stroke-width="2.1" opacity=".56"/>
     <path d="M-57 260Q-30 265-14 279V317M14 317V279Q32 266 57 260" fill="none" stroke="#fff7cd" stroke-dasharray="4 6" stroke-width="2" opacity=".6"/>
     <path d="M-4 283Q0 285 4 283M-4 290Q0 292 4 290" fill="none" stroke="${gold}" stroke-width="2.5"/>
     <path d="M35 274Q38 285 49 286Q50 289 45 289Q38 290 35 301Q33 304 31 299Q30 291 20 289Q17 287 22 285Q30 284 32 274Q33 271 35 274Z" stroke="none" fill="${gold}"/>
     <path d="M-42 258Q-42 248-35 249L-21 254Q-25 254-25 264V287L-34 280L-43 284Z" fill="${hazel?'#79b786':'#ffbf45'}" stroke="${hazel?'#386448':'#b6772a'}" stroke-width="2.3"/>
     <path d="M-34 274Q-44 265-39 263Q-36 262-34 266Q-31 262-29 265Q-27 269-34 274" fill="#fffbe1" stroke="none"/>
     <g class="yj-pawL">
      <path d="M-70 265Q-89 260-92 276C-98 290-90 298-77 300C-42 306-39 265-70 265Z" fill="url(#yjFur)"/>
      <path d="M-54 278q-4-2-9 0M-55 286q-4-2-8-1" stroke-width="2.5" fill="none" opacity=".67"/>
     </g>
     <path class="yj-arm" stroke-width="3.9" fill="#fff0d9" opacity="0"/>
     <g class="yj-pawR">
      <path d="M70 265Q89 260 92 276C98 290 90 298 77 300C42 306 39 265 70 265Z" fill="url(#yjFur)"/>
      <path d="M54 278q4-2 9 0M55 286q4-2 8-1" stroke-width="2.5" fill="none" opacity=".67"/>
      <g class="yj-pads" stroke="none" fill="#ffb094" opacity="0"><ellipse cx="75" cy="286" rx="9" ry="7.5"/><circle cx="65" cy="276" r="3.7"/><circle cx="74" cy="271" r="3.8"/><circle cx="84" cy="274" r="3.8"/></g>
     </g>
    </g>
    ${[-1,1].map(v=>`<g transform="translate(${46*v} 325) rotate(${v*23})">
     <g class="yj-foot${v===1?1:0}"><ellipse rx="25" ry="31" fill="url(#yjFur)"/>
     <g fill="#ffbb9c" stroke="none"><ellipse cy="7" rx="10.5" ry="12"/><ellipse cx="-10" cy="-8" rx="3.6" ry="4.5"/><ellipse cy="-13" rx="4" ry="4.7"/><ellipse cx="10" cy="-8" rx="3.6" ry="4.5"/></g>
    </g></g>`).join('')}
    <g class="yj-snack" opacity="0" stroke-width="3">
     <path d="M36 7Q43-19 54-11Q62-5 45 5Q71-2 68 10Q66 19 43 13" fill="#8abd60" stroke="#50753f"/>
     <path d="M-5 0Q0-7 32-6C54-7 52 27 32 22Q11 15-5 0Z" fill="#ff9742" stroke="#af562b"/>
     <path d="M18-4L16 1M31 19L33 13" stroke="#d96b26"/>
     <path d="M27-1Q35-2 38 3" fill="none" stroke="#ffda87"/>
    </g>
   </g>
   <g class="yj-fx" opacity="0" stroke="none">
    <g fill="#f5828b">${heart}</g>
    <g transform="translate(31 -18) scale(.56)" fill="#ffb661">${heart}</g>
    <g transform="translate(-25 -14) scale(.71)" fill="#ffd34c">${star}</g>
   </g>`
  }
  const portraits = {daisy:portrait(false), hazel:portrait(true)}
  function picker() {
    const chip = (id,label) => `<label class="buddyOption"><input type="radio" name="partner" value="${id}" ${id===partner?'checked':''}>
      <span>${draw('still',0,0,false,id)}<b>${label}</b></span></label>`
    return `<fieldset class="buddyChoice"><legend>陪读小兔</legend>
      <div>${chip('daisy','小满')}${chip('hazel','栗子')}</div>
      <p class="yj-tip">长按小兔后移动手指，它会跟着看。直接拖动可以换位置，也能用方向键移动。</p>
      <label><input type="checkbox" name="buddyFocus" ${focusReading?'checked':''}>专注陪读 · 答题时只留发音键</label>
      <label><input type="checkbox" name="buddyQuiet" ${muted?'checked':''}>关闭陪读气泡</label>
      <label><input type="checkbox" name="buddySide" ${tucked?'checked':''}>收起到侧边</label>
      <p class="yj-preview" aria-live="polite"><span>答题时小兔也会陪着你。</span><span>答题时暂时离开，结束后再见。</span><span>轻点侧边的小爪印就能叫回小兔。</span></p>
      </fieldset>`
  }
  let drawId = 0
  function draw(kind, learned=0, goal=20, meadow=false, skin=partner) {
    const garden = kind === 'garden'
    const blooming = learned > 0 ? Math.max(1, Math.floor(5 * cap(learned / Math.max(goal,1),0,1))) : 0
    const patch = garden ? series(5,i=>{
      const x = [428,452,484,522,558][i], y=[344,351,344,338,350][i]
      return `<g class="yj-bud" data-open="${i < blooming}" transform="translate(${x} ${y}) scale(.92)">
        <path d="M-2 1L0-23M-1-6Q-16-3-17-18Q-6-18-1-6M-2-5Q9-21 17-12Q13-2-2-5Z" stroke-width="2" stroke="#396553" fill="#a7cf64"/>
        ${i<blooming ? flower(0,-27,1.28,'#ffd14d',16*i) : '<ellipse cy="-22" rx="5" ry="7" fill="#cee97e"/>'}</g>`
    }) : ''
    const id = ++drawId
    return `<svg viewBox="${garden?'0 0 640 394':'-136 24 272 341'}" aria-hidden="true" focusable="false" class="${kind==='still'?'yj-still':'yj-live'}" data-partner="${skin}" data-kind="${kind}">
    ${garden?(meadow?bed:hills):''}<g transform="translate(${garden?320:0} 0)"><g class="yj-actor">${portraits[skin]}</g></g>${patch}</svg>`.replace(/yj(Dawn|Lawn|Horizon|Cover|Fur)\b/g, key=>key+id)
  }

  // Each part has its own pivot. Pose time depends on the display clock, not frame count.
  const arc = t => Math.sin(Math.PI * cap(t,0,1))
  const ease = t => { const z = cap(t,0,1); return z*z*(3-2*z) }
  const hold = (t,a,b,c,d) => ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))
  let scene
  function create(svg, motion, stage) {
    const kind = svg.dataset.kind
    const home = kind === 'garden', mini = kind === 'word'
    const actor=svg.querySelector('.yj-actor')
    const origin=actor.parentNode
    const button=home ? svg.parentNode.querySelector('.greet') : svg.closest('button')
    const basis=button?.querySelector('[role=status]')?.textContent || '一起读吧'
    const nodes = {}
    for (const name of ['shadow','snack','foot0','foot1','brows','body','head','sprig','ear0','ear1','face','eye0','eye1','lid0','lid1','talk','cheeks','book','page','sheet','fold','pawR','pawL','pads','arm','fx']) {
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
    let lookX=0,lookY=0,x=0,y=0,last=0,raf=0
    let start=0,action='',count=0,listen=false,since=0,visible=true
    let lean=0,stretch=0,aimPoint,stillTimer
    const duration={stretch:1.78,blink:.2,rest:1.42,snack:1.46,breathe:1.9,press:Infinity,wave:1.28,win:1.28,turn:1.5,read:2.7}
    // The projected width reverses at the spine. Keep a curl visible edge-on.
    function turnPage(progress) {
      opacity('page',round(hold(progress,0,.12,.88,1)))
      if(!progress || progress===1)return
      const angle=ease(progress)*Math.PI
      const edge=round(61*Math.cos(angle)), curl=round(13*Math.sin(angle))
      const top=round(242-1.26*curl)
      update('sheet','d',`M0 266Q${round(edge*.43+curl)} ${top} ${round(edge+curl)} ${top}
        Q${edge} ${top+4} ${round(edge-curl)} ${round(top+9+curl)}
        Q${round(edge*.5-curl)} ${top+10} 0 271Z`)
      update('fold','d',`M0 267Q${round(edge*.43)} ${top+6} ${edge} ${top+5}`)
    }
    function render(t,snapshot=false) {
      raf=0
      if (!actor.isConnected || !visible || stage.paused) return
      // The render loop can observe the new preference before its change event.
      // Clear the current pose before stopping that loop.
      if (motion.matches && !snapshot) { sleep(); return }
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
      const pet = action==='cuddle'
      const happy = action==='happy' || action==='win'
      const wink = action==='wink'
      const reading=action==='read'
      const turn=reading || action==='turn'
      // Idle reading gets a full line before the same, quicker tap response.
      const lead=reading?1.2:0
      const flip=u-lead
      const progress=turn?cap((flip-.24)/.86,0,1):0
      const pick=turn?hold(flip,0,.26,.37,.69):0
      const catchPage=turn?hold(flip,.64,.98,1.1,1.4):0
      const bookTilt=3*(catchPage-pick)
      const press=action==='press'?ease(u/.12):0
      const nibble=action==='snack'?hold(u,0,.28,1.08,1.42):0
      const chew=nibble*Math.sin(u*23)
      const hop=action==='hop'?arc((u-.12)/.52):0
      const squat=action==='hop'?arc(u/.16)+.65*arc((u-.62)/.23):0
      const breath=action==='breathe'?arc(u/1.85):0
      const reach=action==='stretch'?hold(u,0,.53,1.02,1.69):0
      const hello=wave?hold(u,0,.2,.86,1.24):0
      const snuggle=pet?hold(u,0,.18,.48,.94):0
      const doze=action==='rest'?hold(u,0,.32,.92,1.38):0
      const shy=action==='shy'?hold(u,0,.23,.5,.88):0
      const winkEye=wink?hold(u,.02,.19,.54,.77):0
      const nod=action==='nod'?arc(u/.55):0
      const bounce=(happy||wave||wink)?arc(u/.48)-.2*arc((u-.48)/.25):hop
      const twitch=action==='left'||action==='right'
      const wiggle=twitch?Math.sin(u*16)*Math.exp(-u*3.4):0
      const blush=cap(snuggle+hello+winkEye+shy+Math.abs(wiggle)+.6*bounce,0,1)
      const blink=action==='blink'?arc(u/.17):0
      const singing=listen?(t-since)/1000:0
      const lift=listen ? Math.sin(singing*14)*3.5:0
      // Read across, return to the margin, then look up. Long clips don't loop.
      let down=0,gaze=0
      if(turn){
        down=hold(u,0,.24,lead+1.12,lead+1.48)
        const line=reading?2*ease((u-.2)/.98)-1:1
        gaze=down*(line-2*ease((flip-.36)/.66))
        // Lift the chin and lower the book as the sheet passes the nose.
        down*=1-arc(progress)
      }else if(listen && (!live || twitch || action==='nod')){
        down=hold(singing,0,.18,2.08,2.55)
        const line=hold(singing,.12,.91,.93,1.14)+ease((singing-1.18)/.9)
        gaze=down*(2*line-1)
      }
      const roll=(twitch?wiggle*(action==='left'?-7:7):0)+x*4-hello*7+winkEye*9+snuggle*(x*6-9)+shy*10+lean*8+breath*2-reach*8
      const tip = snuggle*13 + doze*9 - hello*4 + down*5+nod*11 + press*6 - winkEye*3 + shy*4+chew*3+4*nibble-breath*4+stretch*5-reach*6
      const squash=round(1-.045*squat+.036*hop+.014*breath-.04*stretch+.019*reach)
      const jump=hop*(home && origin.contains(actor)?34:17)
      tr('shadow',`scale(${round(1-.38*hop)} 1)`)
      tr('body',`translate(0 ${round(345-bounce*(happy?21:13)-jump+press*4-lift)}) scale(${round(2-squash)} ${squash}) translate(0 -345)`)
      tr('brows',`translate(0 ${round(-5*hello-6*hop-4*nibble+3*snuggle)})`)
      if(nibble) tr('snack',`translate(${round(3+11*x)} ${round(215+chew*3+(1-nibble)*47)}) rotate(${round(14+chew*7)}) scale(${round(1-.42*ease((u-.28)/.8))})`)
      opacity('snack',round(nibble))
      tr('head',`translate(${round(x*4)} ${round(tip+y*3)}) rotate(${round(roll+gaze*3)} 0 227)`)
      const fx=round(11*x+snuggle*x*3-3*hello+gaze*4), fy=round(7*y+doze*11+down*6+4*nod+press*4)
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
        const kick=hop*side*16+lean*12+stretch*8+squat*12
        tr('foot'+i,`translate(0 ${round(lean*side*5-hop*5-bounce*4)}) rotate(${round(kick+side*bounce*12+side*breath*4)})`)
        const angle=flop+beat+reach*(i?22:7)+breath*(i?6:11)+lean*side*19+stretch*12+hop*(i?16:30)+chew*3+side*x*5+(i?winkEye*27:0)+(listen ? 8+Math.sin(singing*12+side)*7:0)
        tr('ear'+i,`rotate(${round(angle+(i?pick:catchPage)*12)} 44 141)`)
        const shut=cap(Math.max(reach,snuggle,doze,nibble*.94,hop,blink,i===0?winkEye:0,shy*.92,(happy?hello:0)),0,1)
        tr('eye'+i,`translate(${round(5*x+gaze*5)} ${round(4*y+down*4)}) scale(${round(1-shut*.3)} ${round(1-shut)})`)
        opacity('eye'+i,shut>.83?0:1)
        opacity('lid'+i,shut>.83?1:0)
      }
      tr('cheeks',`translate(0 ${round(-blush*3)})`)
      update('cheeks','fill',blush>.4?'#ff866f':'#ffb198')
      opacity('talk',reach>.45||listen||hello>.3||winkEye>.4||chew>.2||hop>.4?1:0)
      tr('talk',`translate(0 216) scale(1 ${listen?round(.64+.36*Math.sin(singing*26)):.8}) translate(0 -216)`)
      tr('book',`translate(0 ${round(-snuggle*9+hello*5-shy*21-down*4+stretch*6-hop*7)}) rotate(${round(hello*5-snuggle*3-lean*7+bookTilt)} 0 294)`)
      const greet=hello*Math.sin(u*19)
      tr('pawR',`translate(${round(hello*29+greet*12-snuggle*10-nibble*30+hop*12+reach*17-pick*10)} ${round(-hello*65-snuggle*4-nibble*44+chew*3-reach*32-pick*21)}) rotate(${round(greet*30-12*hello+reach*26+pick*14)} 80 293)`)
      tr('pawL',`translate(${round(snuggle*10+catchPage*9-hop*12-reach*16)} ${round(-catchPage*16-10*hop-lean*6-reach*30)})`)
      opacity('pads',Math.max(hello,reach))
      if(hello>0){
        const px=round(80+hello*29+greet*12), py=round(293-hello*65)
        nodes.arm.setAttribute('d',`M74 300 Q117 302 ${px+13} ${py+3} L${px-10} ${py+3} Q94 266 77 281`)
      }
      opacity('arm',cap(hello*3,0,1))
      if(turn)turnPage(progress)
      else opacity('page',0)
      const rise=(pet||wink||happy||wave||hop||nibble)?arc(u/1.12):0
      if (rise>0) tr('fx',`translate(${round(96+Math.sin(u*8)*9)} ${round(159-66*u)}) scale(${round(.45+rise*.59)})`)
      opacity('fx',round(Math.min(1,2*rise)))
      if (live && u>(duration[action] || 1.15)) {
        action=''; svg.removeAttribute('data-motion')
      }
      if (Math.hypot(lookX-x,lookY-y)>.01 || (action && (action!=='press'||press<1)) || listen) schedule()
    }
    function schedule(){
      if (!raf && visible && !stage.paused && !motion.matches && actor.isConnected) raf=requestAnimationFrame(render)
    }
    const butterfly = home ? svg.parentNode.querySelector('.fd-fly') : null
    let flutter
    function pose(name){
      if (stage.paused || !visible) return
      if (motion.matches) {
        // A single illustrated response, with no interpolation or idle loop.
        if(!['stretch','snack','win','hop','cuddle','wave','wink','shy','turn'].includes(name))return
        sleep()
        action=name
        start=performance.now()
        render(start+360,true)
        stillTimer=setTimeout(sleep,1250)
        return
      }
      if(origin.contains(actor) && butterfly?.animate && ['wave','left','right','cuddle','turn','wink','shy'].includes(name)){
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
    const vista = svg.closest('.todayGrid')?.querySelector('.fd-view')
    function breeze(v, w){
      if(!vista || !origin.contains(actor))return
      vista.style.setProperty('--drift', (v*6).toFixed(2)+'px')
      vista.style.setProperty('--lift', (w*3).toFixed(2)+'px')
    }
    function aim(e){
      if (motion.matches||!visible) return
      const r=(origin.contains(actor)?button:stage.rabbit)?.getBoundingClientRect()
      if(!r)return
      if(!r.width||!r.height)return
      lookX=cap((e.clientX-r.left-r.width/2)/(r.width*.52))
      lookY=cap((e.clientY-r.top-r.height*.56)/(r.height*.48))
      breeze(lookX,lookY)
    }
    function resetAim(){aimPoint=null;lookX=lookY=0;breeze(0,0);schedule()}
    function greet(pt){
      if(!home && origin.contains(actor)){
        pose('win')
        const status=button.querySelector('[role=status]')
        if(status && !muted){
          status.hidden=false
          button.setAttribute('aria-expanded','true')
          clearTimeout(stillTimer)
          stillTimer=setTimeout(sleep,1400)
        }
      }else if(pt?.high<.33){
        pose(pt.side<.5?'left':'right');stage.say(pt.side<.5?'这边有点痒！':'另一边也听见啦')
      }else if(pt?.high>.74){
        pose('turn');stage.say('再翻一页吧')
      }else{
        const i=count++%3
        pose(['wave','wink','shy'][i])
        stage.say([basis.length>8?'一起读吧':basis,'摸摸我的头？','找到我啦！'][i])
      }
    }
    const controller=new AbortController()
    const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal,passive:true})
    let gust, gustEnd
    function clearGust(){
      clearTimeout(gustEnd)
      gust?.remove()
      gust=undefined
    }
    if(home){
      const area=svg.closest('.todayGrid') || svg.parentNode
      // Click fires after a tap, never on the pointerdown of a scrolling finger.
      // Only the unoccupied field responds; controls and their labels keep their taps.
      if(vista) on(area,'click',e=>{
        if(!e.detail || motion.matches || !visible || document.hidden ||
          e.target.closest('button, a, .bookCaption, .todayHeading'))return
        const r=vista.getBoundingClientRect()
        if(e.clientY<r.top || e.clientY>r.bottom || e.clientX<r.left || e.clientX>r.right)return
        clearGust()
        gust=document.createElement('span')
        gust.className='homeGust'
        gust.setAttribute('aria-hidden','true')
        gust.style.left=(e.clientX-r.left)+'px'
        gust.style.top=(e.clientY-r.top)+'px'
        const wind=e.clientX-r.left>r.width*.55?-1:1
        for(let i=0;i<7;i++){
          const seed=document.createElement('i')
          seed.style.setProperty('--sway',(wind*(i*14-25)+Math.random()*8)+'px')
          seed.style.setProperty('--rise',-(33+Math.random()*56)+'px')
          seed.style.setProperty('--lag',i*24+'ms')
          gust.append(seed)
        }
        vista.append(gust)
        gustEnd=setTimeout(clearGust,1550)
      })
      on(area,'pointermove',e=>{
        if (e.pointerType==='mouse' && !e.buttons && origin.contains(actor)) track(e)
      })
      on(area,'pointerleave',e=>{if(!e.buttons)resetAim()})
    }
    function track(e){
      if(!visible || motion.matches || stage.paused)return
      aimPoint=e
      schedule()
    }
    function sleep(){
      clearTimeout(stillTimer)
      if(kind==='finish'){
        button.querySelector('[role=status]').hidden=true
        button.setAttribute('aria-expanded','false')
      }
      clearGust()
      action='';x=y=lookX=lookY=lean=stretch=0
      aimPoint=null
      flutter?.cancel()
      flutter=undefined
      breeze(0,0)
      cancelAnimationFrame(raf);raf=0
      svg.removeAttribute('data-motion')
      for(const n of Object.values(nodes))n.removeAttribute('transform')
      for(const k of ['snack','pads','arm','fx','lid0','lid1','talk','page'])opacity(k,0)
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
      visible=entry.isIntersecting || !origin.contains(actor)
      if(!visible)sleep()
      else schedule()
    })
    watcher?.observe(svg)
    function mount(target=origin){
      if(actor.parentNode===target)return
      resetAim()
      target.append(actor)
      visible=true
      watcher?.disconnect()
      if(target===origin) watcher?.observe(svg)
    }
    if(kind==='finish')pose(svg.closest('.celebrate') ? 'win' : 'nod')
    if(mini){
      listening(document.body.classList.contains('listening'))
      if(svg.closest('.grow'))pose('nod')
      if(svg.closest('.again'))pose('rest')
    }
    return {svg,button,actor,pose,greet,listening,mount,track,resetAim,sleep,schedule,
      get ready(){return visible && !action && !listen},
      tilt(a,b){lean=a;stretch=b;schedule()},
      destroy(){watcher?.disconnect();controller.abort();sleep();origin.append(actor)}}

  }

  // Only measure on a landing or speech request. Use text ranges rather than
  // full-width blocks so the rabbit can use the sky next to a short heading.
  function obstacles(main) {
    const boxes=[]
    function add(r){
      if(r.width && r.height && r.bottom>0 && r.top<innerHeight)boxes.push(r)
    }
    const control='button,a,summary,textarea,input,select,[contenteditable],[role=button],canvas,.graph,.calendar'
    for(const el of document.querySelectorAll('header,nav,.flowDock,.flowPocket,#toast.show,.getUpdate,.shelfHeading svg,.shelves')){
      add(el.getBoundingClientRect())
    }
    // The dock's full-width fade is painted by the header, beyond nav's box.
    const top=document.querySelector('header .top')
    if(top && !document.body.classList.contains('navFolded')){
      const h=parseFloat(getComputedStyle(top,'::after').height)
      if(h>0)add(new DOMRect(0,innerHeight-h,innerWidth,h))
    }
    const text=document.createRange()
    function scan(parent){
      for(const el of parent.childNodes){
        if(el.nodeType===3){
          if(!el.textContent.trim())continue
          text.selectNodeContents(el)
          for(const r of text.getClientRects())add(r)
        }else if(el.nodeType===1){
          if(el.hidden || el.matches('svg,.fd-view,.greet'))continue
          const r=el.getBoundingClientRect()
          if(r.height && (r.bottom<0 || r.top>innerHeight))continue
          if(el.matches(control))add(r)
          else scan(el)
        }
      }
    }
    scan(main)
    return boxes
  }
  function fits(boxes,x,y,w,h){
    return x>=0 && y>=0 && x+w<=document.documentElement.clientWidth && y+h<=innerHeight &&
      !boxes.some(r=>r.left<x+w+3 && r.right>x-3 && r.top<y+h+3 && r.bottom>y-3)
  }
  function readerSpring(x,to,v,dt){
    for(let t=Math.min(dt,.05);t>0;t-=1/120){
      const h=Math.min(t,1/120)
      v+=((to-x)*345-v*26)*h
      x+=v*h
    }
    return Math.abs(v)<.9&&Math.abs(to-x)<.12?[to,0]:[x,v]
  }
  // Solve at a fixed step, then give the compositor the entire flight.
  // The position is separate from the transform, including on a rotated edge.
  function settleReader(from,target){
    const dx=from.x-target.x, dy=from.y-target.y
    const sx=(from.w||from.width||target.w)/target.w
    const sy=(from.h||from.height||target.h)/target.h
    const frames=[]
    let q=100, v=0
    for(let i=0;i<28;i++){
      const f=q/100
      const x=(dx+(sx-1)*target.w/2)*f
      const y=(dy+(sy-1)*target.h/2)*f
      const squash=Math.min(Math.abs(v)/18000,.048)
      frames.push({transform:`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${(1+(sx-1)*f+squash).toFixed(4)},${(1+(sy-1)*f-squash).toFixed(4)})`})
      ;[q,v]=readerSpring(q,0,v,1/60)
    }
    frames.push({transform:'none'})
    return frames
  }
  // Count meaningful reversals close to the held face. A sweep away from
  // the rabbit stays a gaze gesture, even when a finger shakes slightly.
  function strokeReader(p,x,y,now){
    if(p.petted)return false
    const near=Math.abs(x-p.x)<p.radius && Math.abs(y-p.y)<p.radius*.65
    if(!near || now-p.strokeStart>1800){
      p.strokeX=x
      p.strokeStart=now
      p.turns=p.direction=0
      return false
    }
    const dx=x-p.strokeX
    if(Math.abs(dx)<Math.max(10,p.radius*.19))return false
    const direction=Math.sign(dx)
    if(p.direction && p.direction!==direction)p.turns++
    p.direction=direction
    p.strokeX=x
    if(p.turns<2)return false
    p.petted=true
    return true
  }
  function landing(boxes,point,small){
    const width=document.documentElement.clientWidth
    const full=width<600?64:84
    let best, count=0
    function consider(x,y,w,h,edge){
      if(!fits(boxes,x,y,w,h))return
      const cost=point ? Math.hypot(x+w/2-point.x,y+h/2-point.y) : Math.random()
      count++
      if(!best || cost<best.cost)best={x,y,w,h,edge,cost}
    }
    if(point && !small){
      const h=full*1.25
      const x=cap(point.x-full/2,4,width-full-4)
      const y=cap(point.y-h/2,4,innerHeight-h-4)
      for(let dx=-72;dx<=72;dx+=12){
        for(let dy=-84;dy<=84;dy+=12)consider(x+dx,y+dy,full,h,'')
      }
    }
    for(const w of small?[44,32]:width<600?[48,36]:[66,48,36]){
      const h=small || w===36 ? 44 : Math.round(w*1.3)
      // A coarse grid can skip a 44px slot between two controls on mobile.
      const step=h===44 && width<600 ? 2 : 6
      for(let y=8;y<innerHeight-h;y+=step){
        consider(0,y,w,h,'left')
        consider(width-w,y,w,h,'right')
      }
      if(point ? count : count>2)break
    }
    return best
  }

  const lines={
    home:['今天也一起读吧','我在听风呢','歇歇眼睛吧'],
    library:['挑本书一起看？','我来守书架'],
    practice:['想练哪一种？','慢慢来，我陪你'],
    stats:['每一步都算数','陪你看脚印']
  }
  const reactions={
    clearQuery:'shy',collect:'win',note:'wink',add:'wave',remove:'shy',close:'wave',
    undo:'hop',preview:'turn',backList:'turn',backWord:'turn',peekMeaning:'wink',
    stop:'rest',jumpWord:'hop',search:'left',translate:'turn',nextLetter:'right',
    star:'win',play:'left',sound:'left',hearCue:'right',clue:'wink',context:'turn',
    example:'right',slow:'left',reveal:'turn',flipCloud:'turn',
    conceal:'shy',grade:'nod',advance:'turn',unknown:'nod',choice:'nod',browse:'turn',
    theme:'wink',daily:'wave',plan:'turn',resume:'wave',calendar:'turn',switch:'turn'
  }
  let hello,detach
  function attach(main,motion,modal){
    detach?.()
    const controller=new AbortController()
    const on=(el,type,fn,capture=false)=>el.addEventListener(type,fn,{signal:controller.signal,capture})
    const layer=document.createElement('div')
    layer.className='yj-layer'
    layer.innerHTML=`
      <button type="button" class="yj-rover" hidden aria-controls="yj-options" aria-expanded="false">
        <svg class="yj-passenger" aria-hidden="true" viewBox="-136 24 272 341"></svg>
        <svg class="yj-pad" aria-hidden="true" viewBox="0 0 32 32">
          <path d="M7 23C7 18 13 13 16 13S25 18 25 23C25 29 20 26 16 26S7 29 7 23"/>
          <ellipse cx="6" cy="13" rx="3" ry="4"/><ellipse cx="16" cy="7" rx="3.6" ry="5"/><ellipse cx="26" cy="13" rx="3" ry="4"/>
        </svg>
      </button>
      <span class="yj-whisper" hidden aria-hidden="true"></span>
      <section id="yj-options" role="group" aria-label="陪读小兔" hidden>
        <div><strong></strong><button type="button" data-bunny="close" aria-label="关闭互动">×</button></div>
        <p>长按后移动，我会跟着看。在耳边来回揉一揉试试。</p>
        <div class="yj-actions">
          <button type="button" data-bunny="snack">喂胡萝卜</button>
          <button type="button" data-bunny="hop">跳一跳</button>
          <button type="button" data-bunny="cuddle">摸摸头</button>
          <button type="button" data-bunny="win">击个掌</button>
          <button type="button" data-bunny="stretch">伸个懒腰</button>
          <button type="button" data-bunny="wink">眨眼暗号</button>
          <button type="button" data-bunny="mute"></button>
          <button type="button" data-bunny="tuck">收起到侧边</button>
          <button type="button" data-bunny="home" hidden>回到原位</button>
        </div>
      </section>`
    document.body.append(layer)
    const rabbit=layer.querySelector('.yj-rover')
    const passenger=layer.querySelector('.yj-passenger')
    const bubble=layer.querySelector('.yj-whisper')
    const menu=layer.querySelector('#yj-options')
    const mute=menu.querySelector('[data-bunny=mute]')
    const more=document.createElement('button')
    more.type='button'
    more.className='yj-more'
    more.setAttribute('aria-controls',menu.id)
    more.setAttribute('aria-expanded','false')
    more.setAttribute('aria-label','和小兔互动、关闭气泡或收起')
    more.innerHTML='<svg viewBox="0 0 32 16" aria-hidden="true"><circle cx="6" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><circle cx="26" cy="8" r="2.6"/></svg>'
    let page,source,anchor,pressed,tap,spot,flight,moveFrame
    let idle,hide,holdTimer,visit,back,relayout
    let phase=0,chat=0,lastChat=-Infinity,activity=performance.now()
    const stage={rabbit,say,paused:document.hidden || !document.hasFocus()}
    const visiting=()=>!!lines[page] && !modal.open
    const editing=()=>document.activeElement?.matches('textarea,input,select,[contenteditable]')
    const name=()=>partner==='hazel'?'栗子':'小满'
    const available=()=>!stage.paused && !tucked && menu.hidden && !pressed && !editing()
    function hush(){
      clearTimeout(hide)
      bubble.hidden=true
    }
    function say(message){
      hush()
      if(!message || muted || !available() || !visiting() || !scene || main.inert)return
      const face=scene.actor.querySelector('.yj-head').getBoundingClientRect()
      if(!face.width || face.bottom<0 || face.top>innerHeight)return
      const boxes=obstacles(main)
      bubble.textContent=message
      bubble.hidden=false
      const w=bubble.offsetWidth,h=bubble.offsetHeight
      const cx=(face.left+face.right-w)/2
      const cy=(face.top+face.bottom-h)/2
      const candidates=[
        [cx,face.top-h-6],[face.left-w-10,cy],[face.right+10,cy],
        [face.left-w-2,face.top-h],[face.right+2,face.top-h],
        [face.right+6,face.top+2],[face.left-w-6,face.top+2]
      ]
      for(const [x,y] of candidates){
        const left=cap(x,6,document.documentElement.clientWidth-w-6)
        if(!fits(boxes,left,y,w,h) || (left<face.right && left+w>face.left && y<face.bottom && y+h>face.top))continue
        bubble.style.left=left+'px'
        bubble.style.top=y+'px'
        hide=setTimeout(hush,2600)
        return
      }
      bubble.hidden=true
    }
    function rest(){
      clearTimeout(idle)
      if(!visiting() || tucked || motion.matches || stage.paused || !scene)return
      idle=setTimeout(()=>{
        const now=performance.now()
        if(available() && scene.ready && now-activity>2100){
          const speak=!muted && now-activity>15000 && now-lastChat>45000
          if(speak){
            say(lines[page][chat++%lines[page].length])
            lastChat=now
          }
          scene.pose(speak?'wave':['blink','read','right','blink','breathe','rest','left','stretch'][phase++%8])
        }
        rest()
      },3300+Math.random()*2350)
    }
    function position({x,y,w,h,edge}){
      rabbit.dataset.edge=edge
      rabbit.style.width=w+'px'
      rabbit.style.height=h+'px'
      // CSS applies individual translate before local transform animations.
      // Scaling the figure must never scale its offset from the viewport.
      rabbit.style.translate=`${x}px ${y}px`
    }
    function home(){
      clearTimeout(back)
      flight?.cancel()
      spot=null
      rabbit.hidden=true
      if(!scene)return
      scene.mount()
      scene.svg.closest('.studioReader')?.classList.remove('yj-away')
      if(scene.button?.matches('.greet')){
        scene.button.hidden=false
        more.hidden=false
      }
    }
    function depart(){
      if(!scene)return
      scene.svg.closest('.studioReader')?.classList.add('yj-away')
      scene.mount(passenger)
      if(scene.button?.matches('.greet')){
        scene.button.hidden=true
        more.hidden=true
      }
      rabbit.hidden=false
      rabbit.dataset.tucked=String(tucked)
      rabbit.setAttribute('aria-label',tucked?'展开陪读小兔':name()+'，打开互动，按住看我，方向键移动')
    }
    function land(target,from){
      if(!target){
        if(tucked){
          depart()
          spot=null
          rabbit.hidden=true
        }else home()
        return
      }
      const entering=!spot && target.edge
      flight?.cancel()
      depart()
      spot=target
      position(target)
      if(tucked || motion.matches || stage.paused)return
      // Keep the entire peek inside the reserved rectangle, including the
      // bounce. Only a user-directed drag may travel over other controls.
      if(!from){
        // Revalidating a position on focus, scroll or cancel is not a new peek.
        if(!entering)return
        const dx=target.edge==='left'?-target.w:target.w
        flight=rabbit.animate([
          {transform:`translateX(${dx}px) scale(.86)`},
          {transform:'none',offset:.66},
          {transform:`translateX(${Math.sign(dx)*3}px) scale(.97)`,offset:.84},
          {transform:'none'}
        ],{duration:540,easing:'ease-out'})
        return
      }
      flight=rabbit.animate(settleReader(from,target),{duration:460,easing:'linear'})
    }
    // An automatic peek hides both garden controls. Never remove a focused
    // tab stop, or the opener between a touch and its synthesized click.
    const gardenControl=el=>el===more || (el===scene?.button && el?.matches('.greet'))
    function peek(){
      if(!available() || !visiting() || !scene || motion.matches || spot || main.inert)return
      if(gardenControl(document.activeElement))return
      if(main.dataset.transition==='enter'){
        visit=setTimeout(peek,60)
        return
      }
      const target=landing(obstacles(main))
      if(!target){scene.pose('right');return}
      land(target)
      scene.pose('wink')
      if(source)back=setTimeout(()=>{
        if(!pressed && menu.hidden && !rabbit.matches(':focus,:hover')){
          home()
          scene.pose('nod')
        }
      },3600)
    }
    function closeMenu(focus=false){
      if(menu.hidden)return
      menu.hidden=true
      anchor.setAttribute('aria-expanded','false')
      if(focus)anchor.focus({preventScroll:true})
    }
    function openMenu(origin){
      if(!visiting() || tucked)return
      if(!menu.hidden){closeMenu(true);return}
      hush()
      clearTimeout(back)
      clearTimeout(visit)
      anchor=origin
      anchor.setAttribute('aria-expanded','true')
      menu.querySelector('strong').textContent=name()+'的陪读时间'
      mute.textContent=muted?'开启气泡':'关闭气泡'
      menu.querySelector('[data-bunny=home]').hidden=!spot || !source
      menu.hidden=false
      menu.scrollTop=0
      const r=origin.getBoundingClientRect()
      const w=menu.offsetWidth,h=menu.offsetHeight
      const left=cap(r.left+(r.width-w)/2,8,document.documentElement.clientWidth-w-8)
      const header=document.querySelector('header')?.getBoundingClientRect()
      const topMin=Math.max(8,Math.min((header?.bottom || 0)+6,innerHeight-h-8))
      const top=r.bottom+h+14<=innerHeight?r.bottom+6:r.top-h-6
      menu.style.left=left+'px'
      menu.style.top=cap(top,topMin,innerHeight-h-8)+'px'
      menu.querySelector('[data-bunny=snack]').focus({preventScroll:true})
    }
    on(more,'click',()=>openMenu(more))
    on(menu,'click',e=>{
      const action=e.target.closest('button')?.dataset.bunny
      if(!action)return
      if(action==='mute'){
        savePreference(!muted,tucked)
        mute.textContent=muted?'开启气泡':'关闭气泡'
        return
      }
      closeMenu(true)
      if(action==='close')return
      if(action==='home'){
        home()
        scene.button?.focus({preventScroll:true})
        scene.pose('wave')
        return
      }
      if(action==='tuck'){
        savePreference(muted,true)
        scene.sleep()
        clearTimeout(idle)
        land(landing(obstacles(main),spot,true))
        rabbit.focus({preventScroll:true})
        return
      }
      scene.pose(action)
      say({stretch:'一起歇一会儿',wink:'收到你的暗号啦',snack:'真甜呀！',win:'击掌！',hop:'跳起来啦',cuddle:'好暖和呀'}[action])
    })
    function unfold(){
      savePreference(muted,false)
      home()
      if(!source)land(landing(obstacles(main)))
      const focus=spot?rabbit:scene.button
      focus?.focus({preventScroll:true})
      scene.pose('wave')
      rest()
    }

    // Capture only on the rabbit. A stationary press follows the pointer,
    // moving immediately picks the rabbit up. The rest of the page can scroll.
    const handle=el=>el===rabbit || (visiting() && el?.matches('.greet') && el===scene?.button)
    function down(e){
      if(!menu.hidden && !menu.contains(e.target) && !anchor.contains(e.target))closeMenu()
      if(!layer.contains(e.target))hush()
      activity=performance.now()
      const el=e.target.closest('button')
      if(el===more)clearTimeout(visit)
      if(!handle(el) || !visiting() || !scene || e.isPrimary===false || e.button!==0 || pressed)return
      e.stopPropagation()
      clearTimeout(visit)
      clearTimeout(back)
      // Hold the composited pose. Cancelling here would expose the final
      // layout box before we have even measured where the finger landed.
      if(el===rabbit && flight?.playState==='running'){
        const time=flight.currentTime
        flight.pause()
        flight.currentTime=time
      }
      hush()
      tap=null
      const r=el.getBoundingClientRect()
      const x=e.clientX,y=e.clientY
      pressed={el,id:e.pointerId,x,y,side:(x-r.left)/r.width,high:(y-r.top)/r.height,
        px:x,py:y,time:performance.now(),vx:0,vy:0,
        radius:cap(r.width*.76,36,84),strokeX:x,turns:0,direction:0}
      try{el.setPointerCapture(e.pointerId)}catch{}
      if(tucked)return
      scene.pose('press')
      scene.track(e)
      holdTimer=setTimeout(()=>{
        if(!pressed)return
        pressed.follow=true
        pressed.strokeStart=performance.now()
        scene.pose('left')
      },380)
    }
    function dragFrame(p){
      const w=innerWidth<600?72:96,h=w*1.25
      return {x:cap(p.px-w*p.side,0,document.documentElement.clientWidth-w),
        y:cap(p.py-h*p.high,0,innerHeight-h),w,h,edge:''}
    }
    function drag(p){
      moveFrame=0
      p.frame=dragFrame(p)
      position(p.frame)
      scene.tilt(cap(-p.vx),cap(p.vy))
      if(motion.matches)return
      passenger.style.rotate=cap(-p.vx)*14+'deg'
      // Relax the pose if the finger stops without lifting.
      if(Math.hypot(p.vx,p.vy)>.012){
        p.vx*=.76
        p.vy*=.76
        moveFrame=requestAnimationFrame(()=>drag(p))
      }
    }
    function move(e){
      const p=pressed
      if(!p || p.id!==e.pointerId || tucked)return
      if(p.follow){
        scene.track(e)
        if(strokeReader(p,e.clientX,e.clientY,performance.now()))scene.pose('cuddle')
        return
      }
      if(!p.drag && Math.hypot(e.clientX-p.x,e.clientY-p.y)<8)return
      if(!p.drag){
        p.drag=true
        flight?.cancel()
        clearTimeout(holdTimer)
        scene.resetAim()
        scene.pose('right')
        p.hadFocus=document.activeElement===p.el
        depart()
      }
      const now=performance.now(),dt=Math.max(8,now-p.time)
      p.vx=.45*p.vx+.55*(e.clientX-p.px)/dt
      p.vy=.45*p.vy+.55*(e.clientY-p.py)/dt
      p.px=e.clientX;p.py=e.clientY;p.time=now
      if(!moveFrame)moveFrame=requestAnimationFrame(()=>drag(p))
    }
    // Hiding the focused button sends focus to body. Follow the rabbit only
    // when the user hasn't moved focus to another control in the meantime.
    function restoreFocus(hadFocus){
      if(hadFocus && document.activeElement===document.body){
        const button=spot?rabbit:scene.button
        button?.focus({preventScroll:true})
      }
    }
    function end(e,cancel=false){
      const p=pressed
      if(!p || (e && p.id!==e.pointerId))return
      pressed=null
      clearTimeout(holdTimer)
      cancelAnimationFrame(moveFrame)
      moveFrame=0
      if(p.el.hasPointerCapture(p.id))p.el.releasePointerCapture(p.id)
      passenger.style.rotate=''
      scene.tilt(0,0)
      scene.resetAim()
      if(!p.drag && flight?.playState==='paused')flight.play()
      if(cancel){
        if(p.drag){
          land(spot)
          restoreFocus(p.hadFocus)
        }
        scene.sleep()
        return
      }
      if(p.drag){
        // The final pointer sample can arrive before the pending animation frame.
        if(Number.isFinite(e?.clientX) && Number.isFinite(e?.clientY)){
          p.px=e.clientX
          p.py=e.clientY
        }
        const frame=dragFrame(p)
        const coast=motion.matches?0:52*cap(1-(performance.now()-p.time)/110,0,1)
        const point={x:frame.x+frame.w/2+cap(p.vx)*coast,y:frame.y+frame.h/2+cap(p.vy)*coast}
        land(landing(obstacles(main),point),p.frame || frame)
        restoreFocus(p.hadFocus)
        scene.pose('nod')
      }else if(p.follow){
        scene.pose(p.petted?'wink':'cuddle')
        say(p.petted?'再摸摸耳朵嘛':'在看你呀')
      }else if(document.elementFromPoint(e.clientX,e.clientY)?.closest('button')===p.el){
        tap=p
      }else scene.pose('blink')
    }
    hello=e=>{
      if(!scene || (tucked && visiting()))return
      if(visiting() && scene.button?.matches('.greet') && e?.detail && !tap)return
      scene.greet(e?.detail?tap:null)
      tap=null
    }
    on(rabbit,'click',e=>{
      if(e.detail && !tap)return
      tap=null
      if(tucked)unfold()
      else {
        scene.pose('nod')
        openMenu(rabbit)
      }
    })
    on(document,'pointerdown',down,true)
    on(document,'pointermove',move,true)
    on(document,'pointerup',e=>end(e),true)
    for(const type of ['pointercancel','lostpointercapture'])on(document,type,e=>end(e,true),true)
    on(document,'contextmenu',e=>{if(handle(e.target.closest('button')))e.preventDefault()},true)
    on(document,'keydown',e=>{
      if(e.isComposing || e.altKey || e.metaKey || e.ctrlKey)return
      activity=performance.now()
      if(e.key==='Escape' && (pressed || !menu.hidden)){
        e.preventDefault()
        end(null,true)
        closeMenu(true)
        return
      }
      if(!handle(e.target) || !visiting() || !scene || pressed)return
      if(e.key==='Escape' && spot && !tucked && source){
        e.preventDefault()
        home()
        scene.button?.focus({preventScroll:true})
        return
      }
      const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
      if(!step)return
      e.preventDefault()
      clearTimeout(back)
      hush()
      const r=e.target.getBoundingClientRect()
      // Accumulate key repeats from the pending destination. The live rect
      // is only the visual starting point of the next animation.
      const {x,y,w,h}=spot || {x:r.left,y:r.top,w:r.width,h:r.height}
      const point={x:x+w/2+step[0]*48,y:y+h/2+step[1]*48}
      const target=landing(obstacles(main),point,tucked)
      if(!target)return
      land(target,r)
      rabbit.focus({preventScroll:true})
      if(!tucked)scene.pose(step[0]<0?'left':'right')
    },true)

    function suspend(){
      stage.paused=true
      tap=null
      end(null,true)
      hush()
      closeMenu()
      flight?.cancel()
      for(const timer of [visit,idle,back,relayout])clearTimeout(timer)
      scene?.sleep()
    }
    function resume(){
      stage.paused=document.hidden || !document.hasFocus()
      if(stage.paused || !scene)return
      activity=performance.now()
      if(spot || tucked || !source)align()
      if(!tucked || !visiting())scene.schedule()
      rest()
    }
    function align(){
      if(stage.paused || !scene || !visiting() || pressed || !menu.hidden || editing())return
      const point=spot && {x:spot.x+spot.w/2,y:spot.y+spot.h/2}
      if(tucked || spot || !source){
        const hadFocus=spot?.hadFocus
        land(landing(obstacles(main),point,tucked))
        restoreFocus(hadFocus)
      }else if(!motion.matches){
        const r=scene.svg.getBoundingClientRect()
        if(r.bottom<0 || r.top>innerHeight)peek()
      }
    }
    function layout(){
      if(!visiting() || stage.paused)return
      activity=performance.now()
      end(null,true)
      closeMenu()
      hush()
      clearTimeout(relayout)
      if(spot){
        if(document.activeElement===rabbit)spot.hadFocus=true
        rabbit.hidden=true
      }
      relayout=setTimeout(align,140)
    }
    on(window,'scroll',layout)
    on(window,'resize',layout)
    on(window,'blur',suspend)
    on(window,'focus',resume)
    on(document,'visibilitychange',()=>document.hidden?suspend():resume())
    on(motion,'change',()=>{suspend();resume()})
    on(document,'focusin',e=>{
      // Cancel an arrival deferred by a page transition, including after
      // Escape returns a manually moved rabbit to its original button.
      if(gardenControl(e.target))clearTimeout(visit)
      if(!menu.hidden && !menu.contains(e.target) && e.target!==anchor)closeMenu()
      if(editing()){hush();if(spot)rabbit.hidden=true}
      else if(spot && !pressed && !modal.open)rabbit.hidden=false
    })
    // App click handling runs on document. Respond after any card replacement,
    // without reading the word, scoring a response or dispatching a second click.
    on(window,'click',e=>{
      const [action,grade]=(e.target.closest('[data-act]')?.dataset.act || '').split(' ')
      if(!action || action==='greet' || action==='go' || modal.open || tucked || pressed)return
      queueMicrotask(()=>{
        if(!modal.open && !main.inert)scene?.pose(action==='grade' ? ({0:'cuddle',1:'nod',2:'win',skip:'wink'}[grade]||'nod') : reactions[action] || 'nod')
      })
    })
    function refresh(){
      const next=document.body.dataset.page
      const art=(modal.open?modal:main).querySelector(modal.open?'svg.yj-live':'svg.yj-live,.studioReader .yj-still,.bookValley .yj-still')
      const switched=next!==page
      if(!switched && source===art && stage.modal===modal.open)return
      main.classList.toggle('yj-sheltered',modal.open && (tucked || !!art))
      suspend()
      home()
      scene?.destroy()
      scene=null
      more.remove()
      passenger.replaceChildren()
      const arrival=switched && page
      page=next
      stage.modal=modal.open
      source=art
      stage.paused=document.hidden || !document.hasFocus()
      if(!page || (!art && (!visiting() || !main.querySelector('h1'))))return
      if(!art)passenger.innerHTML=draw('rover')
      scene=create(art || passenger.firstElementChild,motion,stage)
      if(!visiting())return
      if(art?.dataset.kind==='garden'){
        scene.button.setAttribute('aria-label','和小兔打招呼，按住跟随视线，拖动或用方向键移动')
        scene.button.after(more)
        more.hidden=false
      }
      activity=performance.now()
      if(tucked || !art)align()
      else if(arrival && !motion.matches)visit=setTimeout(peek,420)
      else if(!stage.paused && !motion.matches)scene.pose('left')
      rest()
    }
    const changes=new MutationObserver(refresh)
    changes.observe(main,{childList:true,subtree:true})
    changes.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
    detach=()=>{
      changes.disconnect()
      controller.abort()
      suspend()
      home()
      scene?.destroy()
      scene=null
      layer.remove()
      more.remove()
      main.classList.remove('yj-sheltered')
    }
    refresh()
  }
  return {draw,attach,picker,choose,get tucked(){return tucked},get focus(){return focusReading},
    hello:e=>hello?.(e),voice:active=>scene?.listening(active)}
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
  // One shoreline for the card and the end of a round. Keep the high peaks
  // at the edges, clear of the central pronunciation and result text.
  const shore = `
    <path fill="var(--fd-high)" d="M0 35L20 21L29 26L50 7L77 40L90 35L137 66L228 65L270 40L282 46L307 25L316 30L345 6L350 12V86H0Z"/>
    <path fill="var(--fd-snow)" d="M32 24L50 7L67 28L55 21L52 26L44 19ZM293 37L307 25L316 30L307 31L304 34L301 32ZM326 22L345 6L350 12V21L344 15L341 22L337 18Z"/>
    <path fill="var(--fd-far)" d="M0 27Q33 28 78 51T185 63Q234 47 262 53T350 28V82H0Z"/>
    <path fill="var(--fd-mist)" d="M0 54Q65 40 102 60T218 63Q278 48 350 51V83H0Z"/>
    <path fill="var(--fd-lake)" d="M0 69H350V108H0Z"/>
    <path fill="var(--fd-glow)" opacity=".55" d="M77 69H305L172 73L245 74L128 78Z"/>
    <path class="lakeGlint" stroke="var(--fd-snow)" d="M145 82h20m8 0h4m-11 8h24m14 0h5m33-12h17m-44 22h9m17-4h14m-57-16h7"/>
    ${trees(0,7,73,.79,11,'var(--fd-mid)')}${trees(291,7,75,.68,10,'var(--fd-mid)')}
    <path fill="var(--fd-near)" d="M0 48Q51 64 63 63T141 78H0ZM350 44Q320 62 303 65T264 75H350Z"/>
    <path fill="var(--fd-grass)" d="M0 68Q47 87 95 86T202 108H0ZM350 72Q315 89 291 88T239 108H350Z"/>
    ${grass(13,109,.82,'var(--fd-stem)')}${grass(319,110,.55,'var(--fd-leaf)')}${grass(348,110,.94,'var(--fd-stem)')}
    ${petals(27,87,.56,'var(--fd-glow)')}${petals(42,97,.38,'#fff8d7')}${petals(81,99,.32,'#fff8d7')}
    ${petals(299,98,.4,'var(--fd-glow)')}${petals(329,82,.6,'#fff8d7')}`
  const trail = svg('0 0 350 108',shore,'fd-path','preserveAspectRatio="none"')
  const paperBoat = `<g class="paperBoat">
    <path fill="#d96b38" d="M1 11L19 17L37 11L29 22H10Z"/>
    <path fill="#fff7d6" d="M7 13L19 1L31 13L19 17Z"/>
    <path fill="#ffc668" d="M19 1V17L31 13ZM1 11L19 17L10 22Z"/>
    <path fill="#f69748" d="M37 11L19 17L10 22H29Z"/>
  </g>`
  const boat = svg('0 0 46 32',`<g transform="translate(4 2)">${paperBoat}</g>
    <path stroke="var(--accent)" d="M3 26H27M31 26H39M17 30H30"/>`,'recallBoat')
  const voyage = svg('0 0 350 108',`${shore}
    <g transform="translate(204 52) scale(.96 1.55)">${paperBoat}</g>
    <path stroke="var(--fd-glow)" d="M204 87h34m-23 5h12"/>`,'finishLake','preserveAspectRatio="none"')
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
  return {field, emblem, seal, coverArt, trail, boat, voyage, butterfly, tool}
})()
