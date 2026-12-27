/* Sensotrend — procedural SVG artwork, dependency-free; browser + Node. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SensotrendArt = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const W=1040,H=780,TAU=2*Math.PI,BLUE='#17458D',SKY='#A9C9E6',LIME='#D4EC55',PAPER='#F5F2EA';
  const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)), fmt=v=>String(Math.round(v*100)/100);
  const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
  const randomSeed=()=> (Math.random()*0x100000000)>>>0;
  // Mulberry32: deterministic independent streams; not an identifier or a crypto primitive.
  function rng(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
  function derive(seed,key){let h=(seed>>>0)^0x811c9dc5;for(const c of key)h=Math.imul(h^c.charCodeAt(0),0x01000193);return h>>>0;}
  function options(opts={}){
    const variation=clamp(finite(opts.variation,.65)), seed=finite(opts.seed,148192)>>>0;
    return {seed,variation,width:Math.round(clamp(finite(opts.width,W),64,4096)),height:Math.round(clamp(finite(opts.height,H),64,4096)),
      motion:['once','loop'].includes(opts.motion)?opts.motion:'still',speed:clamp(finite(opts.speed,1),.5,2),instant:opts.instant instanceof Date?opts.instant:new Date(opts.instant??Date.now())};
  }
  function stream(o,key){return rng(derive(o.variation===0?148192:o.seed,key));}
  function circle(x,y,r,fill='none',op=1,stroke='',sw=0,extra=''){
    return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${fill}" opacity="${fmt(op)}"${stroke?` stroke="${stroke}" stroke-width="${fmt(sw)}"`:''}${extra?' '+extra:''}/>`;
  }
  const hair=(x,y,r,op=.35)=>circle(x,y,r,'none',op,BLUE,Math.min(2.2,Math.max(.7,r*.018)));
  function signature(x,y,R){const t=R*3/11;return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${R-t/2}" fill="none" stroke="url(#signature)" stroke-width="${t}" data-signature-ring="true"/>`;}
  const path=(d,stroke=BLUE,width=1.6,opacity=.4,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${fmt(width)}" opacity="${fmt(opacity)}" stroke-linecap="round"${extra?' '+extra:''}/>`;
  const ellipse=(x,y,rx,ry,fill,op=1,extra='')=>`<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${fill}" opacity="${fmt(op)}"${extra?' '+extra:''}/>`;
  const defs=`<linearGradient id="signature" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#548FC0"/><stop offset=".48" stop-color="#2868A7"/><stop offset="1" stop-color="${BLUE}"/></linearGradient>
  <radialGradient id="haze"><stop stop-color="${SKY}" stop-opacity=".35"/><stop offset=".65" stop-color="${SKY}" stop-opacity=".13"/><stop offset="1" stop-color="${SKY}" stop-opacity="0"/></radialGradient>
  <radialGradient id="glass" cx="29%" cy="24%" r="78%"><stop stop-color="#FBF9F4" stop-opacity=".78"/><stop offset=".52" stop-color="${SKY}" stop-opacity=".4"/><stop offset="1" stop-color="${BLUE}" stop-opacity=".13"/></radialGradient>
  <radialGradient id="orb" cx="27%" cy="23%" r="81%"><stop stop-color="#F1F4E9"/><stop offset=".46" stop-color="${SKY}"/><stop offset="1" stop-color="${BLUE}"/></radialGradient>
  <radialGradient id="light"><stop stop-color="${PAPER}"/><stop offset=".20" stop-color="${LIME}" stop-opacity=".72"/><stop offset=".60" stop-color="${LIME}" stop-opacity=".17"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>
  <linearGradient id="thread" x1="0" y1="1" x2="1" y2="0"><stop stop-color="${LIME}" stop-opacity="0"/><stop offset=".30" stop-color="${LIME}" stop-opacity=".65"/><stop offset=".65" stop-color="${LIME}"/><stop offset="1" stop-color="${LIME}" stop-opacity=".07"/></linearGradient>`;
  function style(o){if(o.motion==='still')return '';const loop=o.motion==='loop';
    // All autonomous website motion finishes in at most four seconds (irrespective of studio speed).
    const period=loop?8/o.speed:4;
    return `<style>@keyframes art-sway{0%,100%{transform:rotate(0deg)}25%{transform:rotate(var(--sway,1deg))}75%{transform:rotate(calc(var(--sway,1deg) * -0.65))}}@keyframes art-light{0%,100%{opacity:1}50%{opacity:.82}}@keyframes art-ripple{0%,100%{transform:translateX(0px);opacity:1}50%{transform:translateX(5px);opacity:.84}}.art-sway{transform-box:view-box;animation:art-sway ${period}s ease-in-out ${loop?'infinite':'1'}}.art-light{animation:art-light ${period}s ease-in-out ${loop?'infinite':'1'}}.art-ripple{animation:art-ripple ${period}s ease-in-out ${loop?'infinite':'1'}}@media(prefers-reduced-motion:reduce){.art-sway,.art-light,.art-ripple{animation:none!important}}</style>`;
  }
  function wrap(title,description,o,body,moreDefs='',vw=W,vh=H){
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.width}" height="${o.height}" viewBox="0 0 ${vw} ${vh}" preserveAspectRatio="xMidYMid meet"><title>${title}</title><desc>${description}</desc><defs>${defs}${moreDefs}${style(o)}</defs>${body}</svg>\n`;
  }
  function meadow(raw){
    const o=options(raw),r=stream(o,'meadow'),j=a=>(r()-.5)*2*a*o.variation;
    const fieldDefs=`<linearGradient id="field" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#E6E9DA" stop-opacity=".20"/><stop offset="1" stop-color="#5D94B7" stop-opacity=".52"/></linearGradient><radialGradient id="fieldFade"><stop offset="0" stop-color="white"/><stop offset=".67" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="fieldMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1040" height="780"><ellipse cx="520" cy="430" rx="566" ry="365" fill="url(#fieldFade)"/></mask><linearGradient id="stem" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${BLUE}" stop-opacity=".70"/><stop offset=".76" stop-color="${BLUE}" stop-opacity=".37"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient>`;
    const hills=`<g mask="url(#fieldMask)"><path d="M0 591 Q160 ${548+j(38)} 320 ${584+j(26)} T670 ${594+j(24)} Q860 ${558+j(37)} 1040 530 V780 H0Z" fill="#A9C9E6" opacity=".20"/><path d="M0 642 Q225 ${590+j(32)} 390 ${624+j(25)} T745 ${630+j(22)} Q925 ${584+j(33)} 1040 565 V780 H0Z" fill="url(#field)"/><path d="M0 651 Q250 ${601+j(21)} 520 ${657+j(14)} T1040 600" fill="none" stroke="#FBF9F4" stroke-width="2" opacity=".85"/></g>`;
    let body=ellipse(537,394,515,350,'url(#haze)',.74)+hills+hair(528+j(15),409+j(14),350+j(15),.19);
    // Carefully placed focal flowers, rather than uniformly scattered random circles.
    const anchors=[{x:112,y:510,R:55,kind:'orb'},{x:235,y:345,R:92,kind:'round'},{x:397,y:502,R:70,kind:'cluster'},{x:519,y:238,R:107,kind:'signature'},{x:664,y:405,R:82,kind:'glass'},{x:795,y:281,R:75,kind:'fine'},{x:940,y:475,R:81,kind:'round'}];
    const plants=anchors.filter((a,i)=>i!==2||o.variation<.3||r()>.17*o.variation).map((a,i)=>({...a,x:a.x+j(a.kind==='signature'?10:22),y:a.y+j(34),R:a.R+j(a.R*.14),root:688+j(28),bend:j(42),op:a.kind==='signature'?1:clamp(.87+j(.12),.68,1)}));
    for(const a of plants)a.x=clamp(a.x,a.R+8,1040-a.R-8);
    const types=['round','fine','glass','cluster','orb'];
    for(const a of plants){if(a.kind!=='signature'&&r()<o.variation*.30)a.kind=types[Math.floor(r()*types.length)];}
    // Distant stems: quiet and small, not competing with the focal flower.
    const distantCount=3+Math.round(r()*3*o.variation);
    for(let i=0;i<distantCount;i++){
      const x=42+i*(925/Math.max(1,distantCount-1))+j(24),y=440+j(80),R=14+j(6);
      body+=path(`M${fmt(x)} ${fmt(y)} Q${fmt(x+j(22))} ${fmt(y+124)} ${fmt(x+j(30))} 680`,'url(#stem)',1.15,.42)+hair(x,y,R*1.6,.18)+circle(x,y,R,SKY,.26)+circle(x,y,R*.40,BLUE,.14);
    }
    function flower(a,i){
      const {x,y,R,root,bend,kind,op}=a,stemBase=x+bend*.8;let art='';
      art+=path(`M${fmt(x)} ${fmt(y)} C${fmt(x+bend)} ${fmt(y+(root-y)*.34)} ${fmt(stemBase-bend*.38)} ${fmt(root-78)} ${fmt(stemBase)} ${fmt(root)}`,'url(#stem)',1.55,op);
      const lc=1+Math.floor(r()*(2+o.variation));
      const cubic=(a,b,c,d,t)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
      for(let k=0;k<lc;k++){
        const t=.42+k*.15,ly=cubic(y,y+(root-y)*.34,root-78,root,t),lx=cubic(x,x+bend,stemBase-bend*.38,stemBase,t),side=(k+i)%2===0?-1:1,l=31+r()*35*o.variation;
        art+=`<path d="M${fmt(lx)} ${fmt(ly)} Q${fmt(lx+side*l)} ${fmt(ly-62)} ${fmt(lx+side*l*1.28)} ${fmt(ly-36)} Q${fmt(lx+side*l*.72)} ${fmt(ly-8)} ${fmt(lx)} ${fmt(ly)}Z" fill="${SKY}" fill-opacity="${k%2?.2:.4}" stroke="${BLUE}" stroke-opacity=".23" stroke-width=".9"/>`;
      }
      if(kind==='glass'||kind==='orb'){
        art+=circle(x,y,R,'url(#glass)',op)+hair(x,y,R,.42)+circle(x-R*.19,y-R*.23,R*.55,kind==='orb'?'url(#orb)':SKY,kind==='orb'?.92:.4)+hair(x+R*.31,y+R*.22,R*.53,.31);
        if(kind==='glass')art+=circle(x+R*.37,y+R*.32,R*.44,SKY,.2);
      }else{
        let n=kind==='signature'?5+Math.round(j(1)):kind==='fine'?5+Math.round(r()*3):kind==='cluster'?4+Math.round(r()*4):5+Math.round(j(2));
        n=clamp(n,3,9);const phase=j(.55)+i*.17,pr=kind==='cluster'?R*.28:R*.46,dist=kind==='cluster'?R*.64:R*.55;
        for(let k=0;k<n;k++){
          const ang=phase+TAU*k/n,rx=x+Math.cos(ang)*dist,ry=y+Math.sin(ang)*dist,sz=pr*(1+j(.12));
          if(kind==='fine'){
            art+=ellipse(rx,ry,sz*.59,sz*1.24,SKY,.20,`transform="rotate(${fmt(ang*180/Math.PI+90)} ${fmt(rx)} ${fmt(ry)})" stroke="${BLUE}" stroke-opacity=".30" stroke-width="1"`);
          } else art+=circle(rx,ry,sz,kind==='signature'||kind==='round'?'url(#glass)':SKY,kind==='cluster'?.40:op,BLUE,1.05,`stroke-opacity=".29"`);
        }
        if(kind==='signature')art+=signature(x,y,R*.48)+circle(x,y,R*.29,'url(#orb)',.93);
        else if(kind==='cluster')art+=hair(x,y,R*.52,.31)+circle(x,y,R*.32,SKY,.4);
        else art+=circle(x,y,R*.30,'url(#orb)',.9)+hair(x,y,R*.52,.25);
      }
      const strength=fmt((.6+r()*1.25)*((i%2)?1:-1));
      return `<g class="art-sway" data-flower="${kind}" style="--sway:${strength}deg;transform-origin:${fmt(stemBase)}px ${fmt(root)}px">${art}</g>`;
    }
    // Main flower stays above the field. The line touches several neighbouring species, but is not a hub-and-spoke diagram.
    const focal=plants.find(a=>a.kind==='signature'),left=plants[1],right=plants.find(a=>a.x>740)||plants.at(-1);
    body+=path(`M${fmt(left.x-63)} ${fmt(left.y+65)} C${fmt(left.x-20)} ${fmt(left.y-60)} ${fmt(focal.x-97)} ${fmt(focal.y+118)} ${fmt(focal.x)} ${fmt(focal.y-25)} S${fmt(right.x-40)} ${fmt(right.y+105)} ${fmt(right.x)} ${fmt(right.y-14)} S980 310 992 472`,'url(#thread)',3,.87);
    body+=plants.map(flower).join('');
    return wrap('Let all flowers bloom','A meadow of diverse circular flowers on shared ground, with a single signature blue ring and a fine trace of shared light.',o,body,fieldDefs);
  }
  function exchange(raw){
    const o=options(raw),r=stream(o,'exchange'),j=a=>(r()-.5)*2*a*o.variation;
    const spot=(x,y,R,op)=>({x:x+j(20),y:y+j(22),R:R+j(R*.10),op});
    const a=spot(302,340,185,.20),b=spot(527,464,195,.08),c=spot(737,319,204,.20),d=spot(451,248,112,.82),e=spot(670,442,168,.84);
    const p=spot(252,401,106,1),q=spot(487,277,80,.88),s=spot(748,465,112,.90),l=spot(393,431,106,.67),m=spot(659,325,100,.75);
    const C=(v,fill,op=v.op)=>circle(v.x,v.y,v.R,fill,op),A=(v,op)=>hair(v.x,v.y,v.R,op);
    let body=ellipse(530,388,492,340,'url(#haze)')+C(a,SKY)+A(a,.38)+C(b,BLUE)+A(b,.26)+C(c,SKY)+A(c,.46)+C(d,'url(#glass)')+C(e,'url(#glass)');
    body+=`<g class="art-light">${C(l,'url(#light)')}${C(m,'url(#light)')}</g>`;
    body+=path(`M100 ${fmt(486+j(20))} C225 ${fmt(396+j(38))} 317 507 ${fmt(l.x)} ${fmt(l.y-10)} C527 309 575 ${fmt(227+j(28))} 724 278 Q858 ${fmt(343+j(28))} 952 308`,BLUE,1.9,.46);
    body+=path(`M136 586 C299 ${fmt(643+j(25))} 357 528 478 443 C625 ${fmt(340+j(25))} 725 448 892 439`,BLUE,2,.37);
    body+=path(`M194 230 C342 ${fmt(194+j(23))} 405 260 516 345 C640 440 771 ${fmt(437+j(20))} 909 370`,BLUE,1.6,.36);
    body+=path(`M243 527 C364 547 ${fmt(l.x-30)} ${fmt(l.y+31)} ${fmt(l.x)} ${fmt(l.y)} S${fmt(m.x-53)} ${fmt(m.y-32)} ${fmt(m.x)} ${fmt(m.y)} Q716 337 752 356`,'url(#thread)',3.2,.83);
    body+=signature(p.x,p.y,p.R)+circle(p.x,p.y,p.R*8/11,'url(#glass)',.82)+C(q,'url(#glass)')+A(q,.53)+C(s,'url(#glass)')+A(s,.55)+circle(s.x+20,s.y-14,s.R*.43,'url(#orb)',.92);
    body+=circle(l.x,l.y,16+j(2),LIME,.9)+circle(m.x,m.y,12+j(2),LIME,.85);
    for(const [x,y,R,fill,op] of [[619,550,43,SKY,.4],[831,208,29,BLUE,.2],[175,223,40,SKY,.4],[424,578,37,'url(#orb)',.77],[895,410,36,BLUE,.08],[585,163,33,SKY,.2],[362,180,48,'none',.35]]){
      const v=spot(x,y,R,op);body+=fill==='none'?A(v,op):C(v,fill);
    }
    if(r()<o.variation*.55)body+=circle(690+j(20),574+j(20),18+j(5),SKY,.2);
    return wrap('Building the future together','A shared field of overlapping circular surfaces, independent participants, fine paths and light emerging where different movements meet.',o,body);
  }
  // Approximate solar elevation for a fixed imaginary location, 62° N, 25° E.
  // NOAA General Solar Position Calculations: https://gml.noaa.gov/grad/solcalc/solareqns.PDF
  const RAD=Math.PI/180,LAT=62,LON=25;
  const dateFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Helsinki',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function finnishClock(d){const p=Object.fromEntries(dateFmt.formatToParts(d).map(v=>[v.type,v.value]));return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};}
  // Try both contemporary Finnish UTC offsets. For an ambiguous autumn transition take
  // the earlier valid instant; reject a skipped spring hour instead of silently shifting it.
  function localInstant(date,time){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time))return null;
    const nominal=Date.parse(`${date}T${time}:00Z`);if(!Number.isFinite(nominal))return null;
    for(const offset of [180,120]){const d=new Date(nominal-offset*60000),p=finnishClock(d);if(p.date===date&&p.time===time)return d;}
    return null;
  }
  function sunAt(instant){
    const yr=instant.getUTCFullYear(),start=Date.UTC(yr,0,1),nd=(Date.UTC(yr+1,0,1)-start)/86400000;
    const doy=Math.floor((instant.getTime()-start)/86400000)+1,hours=instant.getUTCHours()+instant.getUTCMinutes()/60+instant.getUTCSeconds()/3600;
    const g=TAU/nd*(doy-1+(hours-12)/24),eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
    const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
    const ha=(((hours*60+eq+4*LON)%1440+1440)%1440)/4-180;
    return {elevation:Math.asin(clamp(Math.sin(LAT*RAD)*Math.sin(dec)+Math.cos(LAT*RAD)*Math.cos(dec)*Math.cos(ha*RAD),-1,1))/RAD,hourAngle:ha};
  }
  function blend(a,b,t){const p=a.slice(1).match(/../g).map(x=>parseInt(x,16)),q=b.slice(1).match(/../g).map(x=>parseInt(x,16));return '#'+p.map((x,i)=>Math.round(x+(q[i]-x)*t).toString(16).padStart(2,'0')).join('');}
  function reflection(raw){
    const o=options(raw),r=stream(o,'landscape'),rippleR=stream(o,'ripples'),sunRng=stream(o,'reflection'),{elevation:el,hourAngle:ha}=sunAt(o.instant);
    if(!Number.isFinite(el))throw new RangeError('Reflection requires a valid date');
    const sky=clamp((el+12)/45),daylight=clamp((el+8)/23),above=el>0;
    const sunR=22+13*(1-clamp(el/48)),sunX=456+clamp(ha/145,-1,1)*228,sunY=371-el*4.15;
    const j=a=>(r()-.5)*a*o.variation;
    const y1=368+j(18),y2=351+j(18),y3=361+j(18),y4=355+j(18),y5=366+j(18);
    const island=`M25 374Q146 ${fmt(y1-7)} 219 ${fmt(y1)}Q298 ${fmt(y2-19)} 370 ${fmt(y2)}Q485 ${fmt(y3+1)} 539 ${fmt(y4)}Q624 ${fmt(y5-7)} 778 ${fmt(y5)}L1040 382H15Z`;
    const skyTop=blend('#87A7C9','#4E97C4',sky),skyMid=blend('#C1D0DE','#B9D8E5',sky),skyEnd=blend('#EEE9DF','#F7F1DC',daylight);
    const waterTop=blend('#E2E6E6','#DFE9DE',daylight),waterMid=blend('#9BB5CB','#85B5CD',sky),waterBottom=blend('#6A8EAC','#275E88',sky),land=blend('#557DA3','#18486B',daylight);
    let glints='';if(above)for(let i=0;i<10;i++){
      const p=i/9,y=390+p*144+(sunRng()-.5)*5,w=(12+p*48)*(.65+.45*sunRng()),x=sunX+(sunRng()-.5)*(7+p*15);glints+=ellipse(x,y,w,1.5+p*1.6,LIME,.55*(1-p*.9)*(.65+.35*sunRng()));
    }
    let ripples='';for(let i=0;i<6;i++){
      const y=436+i*30+rippleR()*8,cx=240+rippleR()*410,w=60+rippleR()*155,dy=2+rippleR()*5;
      ripples+=path(`M${fmt(cx-w)} ${fmt(y)} Q${fmt(cx)} ${fmt(y-dy)} ${fmt(cx+w)} ${fmt(y+2)}`,'#F1F1E5',1.3+rippleR()*1.3,.16+rippleR()*.19);
    }
    const sun=above?circle(sunX,sunY,sunR*2.7,'url(#sunhalo)')+circle(sunX,sunY,sunR,LIME,1,'',0,'data-sun="true"'):'';
    const d=`<linearGradient id="sky" x1="0" y1="0" x2=".12" y2="1"><stop stop-color="${skyTop}"/><stop offset=".62" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyEnd}"/></linearGradient>
    <linearGradient id="water" x1=".2" y1="0" x2=".65" y2="1"><stop stop-color="${waterTop}"/><stop offset=".36" stop-color="${waterMid}"/><stop offset="1" stop-color="${waterBottom}"/></linearGradient>
    <radialGradient id="sunhalo"><stop stop-color="#EAF38F" stop-opacity=".36"/><stop offset=".3" stop-color="${LIME}" stop-opacity=".23"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>
    <clipPath id="window"><circle cx="456" cy="377" r="330"/></clipPath><filter id="soft"><feGaussianBlur stdDeviation="5"/></filter><filter id="mist"><feGaussianBlur stdDeviation="17"/></filter>`;
    let body=signature(385,390,382.10526315789474)+`<g clip-path="url(#window)"><rect width="1040" height="372" fill="url(#sky)"/>${sun}<rect y="371" width="1040" height="409" fill="url(#water)"/>
    <path d="${island}" fill="${land}" opacity=".77" filter="url(#soft)"/><path d="${island}" transform="translate(0 742) scale(1 -1)" fill="${land}" opacity=".24" filter="url(#mist)"/>
    <path d="M0 384Q260 373 490 385T800 388" stroke="${PAPER}" fill="none" stroke-width="6" opacity=".78" filter="url(#soft)"/><g class="art-light">${glints}</g><g class="art-ripple">${ripples}</g></g>`;
    body+=circle(456,377,330,'none',1,BLUE,1.8)+circle(688,253,146,SKY,.20)+circle(739,590,182,SKY,.20)+circle(879,407,148,BLUE,.08)+circle(429,348,411,'none',.62,BLUE,1.5)+path('M585 386Q734 373 850 391',BLUE,1.5,.36);
    return wrap('Reflection — Finnish daylight','A circular window onto a calm lake, with a lime sun in daylight and a luminous pale blue atmosphere at night.',o,body,d);
  }
  // Additional composition constructors. Every one has its own seeded stream and
  // designed spatial hierarchy; the shared primitives are not random decorations.
  const shoulderDefs=`<linearGradient id="shoulder" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6599C2" stop-opacity=".42"/><stop offset=".60" stop-color="${SKY}" stop-opacity=".15"/><stop offset="1" stop-color="${SKY}" stop-opacity="0"/></linearGradient><linearGradient id="shoulderEdge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${BLUE}" stop-opacity=".66"/><stop offset=".70" stop-color="${BLUE}" stop-opacity=".26"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient>`;
  function variation(raw,key){const o=options(raw),r=stream(o,key),j=a=>(r()-.5)*2*a*o.variation;return {o,r,j};}
  function shoulders(x,base,R,op=1,fill='url(#shoulder)'){
    const A=`M${fmt(x-R)} ${fmt(base)} A${fmt(R)} ${fmt(R)} 0 0 1 ${fmt(x+R)} ${fmt(base)}`;
    return `<path d="${A} L${fmt(x+R)} ${fmt(base+58)} H${fmt(x-R)} Z" fill="${fill}" opacity="${fmt(op)}"/>`+path(A,'url(#shoulderEdge)',1.8,op);
  }
  function head(x,y,R,kind='glass',op=1){return kind==='signature'?circle(x,y,R*8/11,'url(#glass)',.86)+signature(x,y,R):circle(x,y,R,kind==='orb'?'url(#orb)':'url(#glass)',op)+(kind==='orb'?'':hair(x,y,R,.48*op));}
  function personAt(x,y,R,kind,op=1){return `<g data-person="true">${shoulders(x,y+R*3.1,R*2.35,op)}${head(x,y,R,kind,op)}</g>`;}
  function individual(raw){
    const {o,r,j}=variation(raw,'individual'),x=520+j(10),y=248+j(12),R=120+j(8);
    let body=ellipse(520,408,475,345,'url(#haze)',.70)+hair(520,390,333+j(18),.18)+hair(520+j(19),390,255+j(17),.20)+shoulders(x,692,298+j(16),.94);
    // Distinct small circular data views, not literal application screenshots.
    const nodes=[[153,206,64,'record'],[866,204,82,'trend'],[160,543,64,'points'],[881,508,76,'bars'],[300,120,31,'orb'],[753,613,37,'glass']];
    for(const [nx,ny,nr,type] of nodes){const a=nx+j(24),b=ny+j(29),s=nr+j(nr*.15);
      body+=path(`M${fmt(a)} ${fmt(b)} Q${fmt((a+x)/2+j(58))} ${fmt((b+y)/2+j(62))} ${fmt(x)} ${fmt(y+R*.5)}`,BLUE,1.3,.24);
      if(type==='orb'||type==='glass'){body+=head(a,b,s,type,.8);continue;}
      body+=circle(a,b,s,SKY,.13)+hair(a,b,s,.42);
      if(type==='record')for(let k=0;k<3+Math.round(r()*o.variation);k++){let yy=b-s*.36+k*s*.25;body+=circle(a-s*.48,yy,3,BLUE,.54)+path(`M${fmt(a-s*.30)} ${fmt(yy)} H${fmt(a+s*(.35+j(.12)))}`,BLUE,2.1,.60);}
      if(type==='trend'){let d=`M${fmt(a-s*.65)} ${fmt(b+s*.25)}`;for(let k=1;k<=5;k++)d+=` L${fmt(a-s*.65+k*s*.26)} ${fmt(b+s*(.18-k*.073+j(.24)))}`;body+=path(d,BLUE,2.2,.72);}
      if(type==='points')for(let k=0;k<9;k++){const angle=r()*TAU,rr=s*.68*Math.sqrt(r());body+=circle(a+rr*Math.cos(angle),b+rr*Math.sin(angle),3+r()*3,BLUE,.42+r()*.24);}
      if(type==='bars')for(let k=0;k<5;k++){const xx=a-s*.52+k*s*.26,h=s*(.25+r()*.6);body+=path(`M${fmt(xx)} ${fmt(b+s*.44)} V${fmt(b+s*.44-h)}`,BLUE,5,.65);}
    }
    body+=path(`M250 442 C329 513 504 606 660 ${fmt(532+j(32))} S825 381 870 329`,'url(#thread)',2.9,.92)+`<g class="art-light">${circle(861,330,38,'url(#light)',.74)}${circle(861,330,7,LIME,.9)}</g>`+head(x,y,R,'signature');
    return wrap('The individual in control','A person with an open shoulder arc at the centre of varied circular health-data views and fine paths.',o,body,shoulderDefs);
  }
  function community(raw){
    const {o,r,j}=variation(raw,'community');let body=ellipse(520,392,470,315,'url(#haze)',.80)+hair(527+j(12),393+j(16),315,.13);
    // Back and front rows interleave with a protected signature member. Small differences
    // in head sizes and heights represent diverse people, not a hierarchy.
    const people=[{x:350,y:202,R:52,k:'glass',op:.62},{x:705,y:204,R:55,k:'orb',op:.68},{x:150,y:390,R:58,k:'orb',op:.88},{x:372,y:355,R:74,k:'signature',op:.91},{x:606,y:387,R:72,k:'glass',op:.86},{x:851,y:357,R:59,k:'orb',op:.89}];
    if(r()<o.variation*.42)people.splice(1,0,{x:524,y:172,R:39,k:'glass',op:.45});
    if(r()<o.variation*.25)people.splice(0,1);
    for(const p of people){const R=p.R+j(p.R*.13);body+=personAt(p.x+j(22),p.y+j(24),R,p.k,p.op);}
    body+=path(`M100 640 Q280 ${fmt(608+j(28))} 511 672 T960 632`,BLUE,1.5,.28);
    return wrap('Shaped by lived experience','A community of different people, circular heads, open shoulder arcs and common ground.',o,body,shoulderDefs);
  }
  function shared(raw){
    const {o,r,j}=variation(raw,'shared'),x=520+j(22),y=389+j(18),R=165+j(21);
    const ax=353+j(28),ay=365+j(27),bx=696+j(28),by=389+j(26);
    let body=ellipse(520,391,465,337,'url(#haze)',.84)+circle(ax,ay,218+j(24),SKY,.20)+hair(ax,ay,221+j(12),.34)+circle(bx,by,217+j(26),SKY,.20)+hair(bx,by,220+j(14),.32);
    body+=circle(ax-34,ay-118,100+j(18),'url(#glass)',.80)+circle(bx+23,by+117,112+j(20),'url(#glass)',.88);
    for(const [xx,yy,rr,kind] of [[292,205,32,'glass'],[260,544,38,'orb'],[787,223,27,'solid'],[834,500,49,'glass']]){
      const a=xx+j(30),b=yy+j(24),v=rr+j(8);body+=kind==='solid'?circle(a,b,v,BLUE,.20):head(a,b,v,kind,.75);
    }
    body+=circle(x,y,R*1.3,'url(#light)',.49)+path(`M110 498 C264 ${fmt(572+j(38))} 381 345 ${fmt(x)} ${fmt(y)} S771 ${fmt(258+j(30))} 924 318`,BLUE,1.6,.47)+path(`M120 293 C305 ${fmt(206+j(31))} 390 476 ${fmt(x)} ${fmt(y)} S779 ${fmt(523+j(32))} 918 468`,BLUE,1.8,.40)+path(`M243 537 Q${fmt(x-90)} ${fmt(y-60)} ${fmt(x)} ${fmt(y)} T780 ${fmt(y-46+j(36))}`,'url(#thread)',3,.90);
    body+=circle(x,y,R*8/11,'url(#glass)',.73)+signature(x,y,R)+`<g class="art-light">${circle(x-13,y-12,96,'url(#light)',.83)}${circle(x-13,y-12,12+j(3),LIME,.90)}</g>`;
    if(r()<o.variation*.55)body+=hair(x+R*.70,y+R*.61,48+j(9),.21);
    return wrap('Shared understanding','Two translucent fields meet in a circular shared view; light emerges where they overlap.',o,body);
  }
  // A daylight-aware circular lake, local to the app-choice illustration. Its landscape
  // and ripple streams are time-independent, like the main reflection generator.
  function lakeDisc(o,x,y,R,prefix){
    const r=stream(o,prefix+'-terrain'),rp=stream(o,prefix+'-ripples'),s=sunAt(o.instant),el=s.elevation;if(!Number.isFinite(el))throw new RangeError('Lake requires a valid date');
    const sky=clamp((el+12)/45),day=clamp((el+8)/23),h=y-R*.02,sx=x+clamp(s.hourAngle/145,-1,1)*R*.68,sy=h-el*R*.0128,sr=(.06+.036*(1-clamp(el/48)))*R;
    const id=n=>`${prefix}-${n}`,purl=n=>`url(#${id(n)})`;
    const d=`<clipPath id="${id('disc')}"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><linearGradient id="${id('sky')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${blend('#87A7C9','#4E97C4',sky)}"/><stop offset="1" stop-color="${blend('#EEE9DF','#F7F1DC',day)}"/></linearGradient><linearGradient id="${id('water')}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#DFE9DE"/><stop offset=".40" stop-color="${blend('#9BB5CB','#85B5CD',sky)}"/><stop offset="1" stop-color="${blend('#6A8EAC','#275E88',sky)}"/></linearGradient><filter id="${id('soft')}"><feGaussianBlur stdDeviation="${fmt(R*.017)}"/></filter>`;
    let art=`<g clip-path="${purl('disc')}"><rect x="${x-R}" y="${y-R}" width="${R*2}" height="${R*2}" fill="${purl('sky')}"/>`;
    if(el>0)art+=circle(sx,sy,sr*2.3,'url(#light)',.67)+circle(sx,sy,sr,LIME,1,'',0,'data-sun="true"');
    art+=`<rect x="${x-R}" y="${h}" width="${R*2}" height="${R*1.1}" fill="${purl('water')}"/>`;
    let land=`M${fmt(x-R)} ${fmt(h)} Q${fmt(x-R*.6)} ${fmt(h-R*(.04+r()*.08*o.variation))} ${fmt(x-R*.25)} ${fmt(h-R*.04)} Q${fmt(x+R*.45)} ${fmt(h-R*(.06+r()*.12*o.variation))} ${fmt(x+R)} ${fmt(h+R*.015)}`;
    art+=`<path d="${land} L${x+R} ${h+R*.035} H${x-R} Z" fill="#245779" opacity=".77" filter="${purl('soft')}"/><path d="${land}" transform="translate(0 ${fmt(h*2)}) scale(1 -1)" fill="none" stroke="#245779" stroke-width="${fmt(R*.04)}" opacity=".20" filter="${purl('soft')}"/>`;
    let ripples='';for(let i=0;i<5;i++){const yy=h+R*(.13+i*.15),xx=x+(rp()-.5)*R*.6,w=R*(.23+rp()*.5);ripples+=path(`M${fmt(xx-w)} ${fmt(yy)} Q${fmt(xx)} ${fmt(yy-R*.012)} ${fmt(xx+w)} ${fmt(yy)}`,PAPER,1.2,.21+rp()*.15);if(el>0)ripples+=ellipse(sx,yy,R*(.035+i*.016),1.2,LIME,.33-i*.045);}
    return {defs:d,body:art+`<g class="art-ripple">${ripples}</g></g>`+hair(x,y,R,.55)};
  }
  function apps(raw){
    const {o,r,j}=variation(raw,'apps'),left={x:214+j(18),y:300+j(15),R:125+j(9)},right={x:838+j(16),y:298+j(15),R:125+j(9)},middle={x:520+j(8),y:359+j(8),R:180+j(9)},lens={x:543+j(10),y:487+j(12),R:202+j(7)};
    let body=ellipse(521,401,490,320,'url(#haze)',.69),d='';
    body+=circle(left.x,left.y,left.R,'#D6E4E9',.78)+hair(left.x,left.y,left.R,.52);
    // Busy radial analytical instrument: concentric scales and an abstract signal path.
    const {x:lx,y:ly,R:lr}=left;
    for(let i=1;i<=4;i++)body+=hair(lx,ly,lr*(.2+i*.15),.19+i*.045);
    for(let i=0;i<36;i++){const a=i*TAU/36;body+=path(`M${fmt(lx+lr*.82*Math.cos(a))} ${fmt(ly+lr*.82*Math.sin(a))} L${fmt(lx+lr*(i%3===0?.97:.91)*Math.cos(a))} ${fmt(ly+lr*(i%3===0?.97:.91)*Math.sin(a))}`,BLUE,i%3===0?1.4:.75,.55);}
    const pts=[];for(let i=0;i<7;i++)pts.push([lx-lr*.61+i*lr*.20,ly+(r()-.5)*lr*.54]);body+=path('M'+pts.map(([x,y])=>`${fmt(x)} ${fmt(y)}`).join(' L'),BLUE,2.2,.79);for(const [x,y] of pts)body+=circle(x,y,3.8,BLUE,.86);
    for(let i=0;i<3;i++){const a=-2.3+i*1.7+j(.18),rr=lr*(.58+j(.05)),x=lx+Math.cos(a)*rr,y=ly+Math.sin(a)*rr;body+=circle(x,y,lr*.13,'url(#glass)',.92)+hair(x,y,lr*.13,.5)+circle(x,y,4,i===1?LIME:BLUE,.82);}
    body+=circle(right.x,right.y,right.R,'url(#glass)',.8)+hair(right.x,right.y,right.R,.37)+circle(right.x,right.y,right.R*.58,'url(#orb)',1)+path(`M${fmt(right.x-right.R*.43)} ${fmt(right.y-right.R*.36)} Q${fmt(right.x-right.R*.26)} ${fmt(right.y-right.R*.58)} ${fmt(right.x)} ${fmt(right.y-right.R*.45)}`,LIME,3.5,.84);
    const lake=lakeDisc(o,middle.x,middle.y,middle.R,'option-lake');d+=lake.defs;body+=lake.body;
    // Independent foreground magnifying ring, always inspecting the reflection. The
    // same scene is visible inside the optical aperture at a different scale.
    const aperture=lens.R*8/11,scale=1.09;d+=`<clipPath id="app-aperture"><circle cx="${lens.x}" cy="${lens.y}" r="${aperture}"/></clipPath><filter id="lensShadow"><feGaussianBlur stdDeviation="7"/></filter>`;
    body+=circle(lens.x+10,lens.y+15,lens.R*.865,'none',.13,'#102E57',lens.R*3/11,'filter="url(#lensShadow)"');
    // A lower portion of the aperture contains the paper background where the lens
    // extends beyond the source scene, reinforcing its independence.
    const magnifiedDefs=lake.defs.replaceAll('option-lake-','magnified-lake-');
    // Use the identical seeded terrain and ripples as the unfocused scene.
    d+=magnifiedDefs;body+=`<g clip-path="url(#app-aperture)">${circle(lens.x,lens.y,aperture,PAPER,.90)}<g transform="translate(${fmt(lens.x*(1-scale))} ${fmt(lens.y*(1-scale))}) scale(${scale})">${lake.body.replaceAll('option-lake-','magnified-lake-')}</g></g>`;
    body+=signature(lens.x,lens.y,lens.R)+path(`M${fmt(lens.x-lens.R*.68)} ${fmt(lens.y-lens.R*.54)} Q${fmt(lens.x-lens.R*.25)} ${fmt(lens.y-lens.R*.88)} ${fmt(lens.x+lens.R*.15)} ${fmt(lens.y-lens.R*.74)}`,SKY,2,.66);
    return wrap('Different ways to use health data','Three distinct circular app experiences — radial analytics, a seasonal lake and a simple sphere — with an independent optical lens in the foreground.',o,body,d);
  }
  function star(x,y,R,fill=LIME,opacity=.95,extra=''){
    const d=[];for(let i=0;i<8;i++){const a=i*TAU/8-Math.PI/2,rr=i%2?R*.32:R;d.push(`${fmt(x+rr*Math.cos(a))} ${fmt(y+rr*Math.sin(a))}`);}
    return `<path d="M${d.join(' L')}Z" fill="${fill}" opacity="${fmt(opacity)}"${extra?' '+extra:''}/>`;
  }
  function european(raw){
    const {o,r,j}=variation(raw,'european'),x=540,y=378,R=318;
    const d=`<clipPath id="eu-window"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><linearGradient id="eu-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#102E57"/><stop offset=".58" stop-color="#286699"/><stop offset="1" stop-color="#A9C9E6"/></linearGradient><linearGradient id="eu-ground" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#507FA9" stop-opacity=".78"/><stop offset="1" stop-color="#102E57" stop-opacity=".88"/></linearGradient><linearGradient id="eu-stem" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#A9C9E6" stop-opacity=".65"/><stop offset="1" stop-color="#A9C9E6" stop-opacity="0"/></linearGradient>`;
    let body=circle(480,380,316,'none',.48,SKY,1.3)+signature(453,392,311)+`<g clip-path="url(#eu-window)"><rect x="210" y="60" width="660" height="640" fill="url(#eu-sky)"/><path d="M185 478 Q350 ${fmt(423+j(34))} 502 ${fmt(463+j(22))} T905 454 V720 H185 Z" fill="#A9C9E6" opacity=".17"/><path d="M188 542 Q373 ${fmt(475+j(19))} 528 ${fmt(512+j(22))} T898 522 V740 H188Z" fill="url(#eu-ground)" opacity=".87"/>`;
    // Twelve fixed, evenly spaced four-point lights. An allusion to Europe, not its emblem.
    for(let i=0;i<12;i++){const a=-Math.PI/2+i*TAU/12,xx=556+115*Math.cos(a),yy=276+115*Math.sin(a);body+=circle(xx,yy,17,'url(#light)',.55)+star(xx,yy,5.1,LIME,.92,'data-eu-star="true"');}
    for(let i=0;i<8+Math.round(r()*9*o.variation);i++){const xx=280+r()*500,yy=119+r()*270;if(Math.abs(Math.hypot(xx-556,yy-276)-115)>28)body+=circle(xx,yy,.8+r()*1.7,'#FBF9F4',.16+r()*.21);}
    body+=`</g>${circle(x,y,R,'none',.68,SKY,1.3)}${circle(771,480,132,SKY,.10)}${circle(248,493,137,SKY,.08)}${circle(744,418,229,'none',.21,SKY,1.1)}`;
    const anchors=[[192,502,54],[324,477,72],[451,561,28],[705,450,78],[835,522,56]];
    if(r()<o.variation*.70)anchors.splice(3,0,[585,540,37]);if(r()<o.variation*.52)anchors.splice(2,0,[388,572,26]);
    let flowers='',points=[];
    anchors.forEach(([ax,ay,ar],i)=>{const xx=ax+j(18),yy=ay+j(27),rr=ar+j(ar*.12),base=735+j(15),bend=j(31),n=4+Math.round(r()*3),phase=j(.6)+i*.19;points.push([xx,yy]);
      let f=path(`M${fmt(xx)} ${fmt(yy)} C${fmt(xx+bend)} ${fmt(yy+74)} ${fmt(xx-bend)} ${fmt(base-83)} ${fmt(xx)} ${fmt(base)}`,'url(#eu-stem)',1.5,.9);
      if(rr>38)f+=`<path d="M${fmt(xx)} ${fmt(yy+(base-yy)*.60)} Q${fmt(xx-60)} ${fmt(yy+42)} ${fmt(xx-67)} ${fmt(yy+66)} Q${fmt(xx-30)} ${fmt(yy+104)} ${fmt(xx)} ${fmt(yy+(base-yy)*.60)}Z" fill="${SKY}" opacity=".25"/>`;
      if(rr<38)f+=circle(xx,yy,rr*.65,'url(#glass)',.9)+hair(xx,yy,rr,.2);else for(let k=0;k<n;k++){let a=phase+k*TAU/n;f+=circle(xx+Math.cos(a)*rr*.49,yy+Math.sin(a)*rr*.49,rr*.47,'url(#glass)',.92,SKY,.8,'stroke-opacity=".38"');}
      f+=circle(xx,yy,rr*.23,'url(#orb)',.96);flowers+=`<g class="art-sway" data-flower="european" style="--sway:${fmt((i%2?1:-1)*(.6+r()))}deg;transform-origin:${fmt(xx)}px ${fmt(base)}px">${f}</g>`;
    });
    const a=points[0],b=points[1],z=points.at(-1);body+=path(`M${fmt(a[0])} ${fmt(a[1])} C${fmt(b[0])} ${fmt(b[1]-65)} 465 ${fmt(620+j(28))} 540 540 S700 466 ${fmt(z[0])} ${fmt(z[1])}`,'url(#thread)',3,.88)+flowers;
    return wrap('A European meadow beneath a shared sky','A night-blue meadow of diverse flowers beneath twelve fixed lights, suggesting shared European possibilities.',o,body,d);
  }
  function space(raw){
    const {o,r,j}=variation(raw,'space');const dome='M75 566 C75 318 174 103 520 103 C866 103 965 318 965 566 Q520 664 75 566 Z';
    const d=`<clipPath id="dome-field"><path d="${dome}"/></clipPath><radialGradient id="dome" cx="50%" cy="42%" r="70%"><stop stop-color="#102E57"/><stop offset=".64" stop-color="#17458D"/><stop offset=".90" stop-color="#78A5CC"/><stop offset="1" stop-color="#F5F2EA" stop-opacity="0"/></radialGradient><linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#D4EC55" stop-opacity=".24"/><stop offset=".55" stop-color="#A9C9E6" stop-opacity=".10"/><stop offset="1" stop-color="#A9C9E6" stop-opacity="0"/></linearGradient>`;
    let body=ellipse(520,404,478,342,'url(#haze)',.72)+`<path d="${dome}" fill="url(#dome)"/><g clip-path="url(#dome-field)">`;
    const n=48+Math.round(r()*48*o.variation);for(let i=0;i<n;i++){const xx=105+r()*830,yy=110+r()*390;body+=circle(xx,yy,.8+r()*2.2,i%15===0?LIME:'#FBF9F4',.26+r()*.42);}
    for(let i=0;i<3;i++){const rr=175+i*80;body+=ellipse(520,330,rr,rr*.60,'none',.28,`transform="rotate(${fmt(-10+j(9))} 520 330)" stroke="${SKY}" stroke-width="1.25"`);}
    const planets=[[290,312,51],[710,238,34],[804,385,68]];if(r()<o.variation*.42)planets.push([431,206,17]);
    // Geometrically straight, translucent beams imply projected light, not painted sways.
    for(let i=0;i<planets.length;i++){const [x,y,R]=planets[i],xx=x+j(42),yy=y+j(38),rr=R+j(R*.25);body+=`<path d="M520 522 L${fmt(xx-rr*.82)} ${fmt(yy)} L${fmt(xx+rr*.82)} ${fmt(yy)}Z" fill="url(#beam)" opacity=".72"/>`+circle(xx,yy,rr*1.35,'url(#glass)',.50)+circle(xx,yy,rr,'url(#orb)',1)+circle(xx,yy,rr*1.13,'none',.39,SKY,1.2);if(i===2)body+=circle(xx+rr*.23,yy+rr*.23,6,LIME,.92);}
    body+=`</g>`+path('M77 553 C76 287 245 105 520 103 C795 105 963 287 964 553',BLUE,2.1,.38)+path('M168 412 C204 222 346 144 520 138 C693 144 835 222 872 412',SKY,1.5,.38);
    body+=ellipse(520,622,130,36,'url(#haze)',.8)+`<path d="M482 563 Q479 589 458 606 Q520 627 582 606 Q561 590 558 563Z" fill="${BLUE}" opacity=".82"/>`+ellipse(520,609,68,18,'#102E57',.72)+circle(520,536,62,'url(#orb)')+signature(520,514,36)+`<g class="art-light">${circle(520,514,25,'url(#light)',1)}${circle(520,514,7,LIME,.96)}</g>`+hair(486,549,8,.75)+hair(556,550,9,.75);
    const audience=[[158,548,30],[244,577,34],[338,602,38],[702,602,38],[796,577,34],[882,548,30]];
    if(r()<o.variation*.55)audience.splice(1,0,[199,533,22]);if(r()<o.variation*.40)audience.splice(audience.length-1,0,[841,535,23]);
    for(const [x,y,R] of audience){const xx=x+j(14),yy=y+j(13),rr=R+j(4);body+=`<g data-audience="true">${shoulders(xx,yy+rr*2.7,rr*1.9,.75)}${circle(xx,yy,rr,BLUE,.60+r()*.22)}</g>`;}
    return wrap('A vision of space','An optical projector opens a shared planetarium vision of possibilities for an audience beneath a star field.',o,body,d+shoulderDefs);
  }
  function shaped(raw){
    const {o,r,j}=variation(raw,'shaped'),x=521+j(10),y=481+j(12),R=216+j(14),hx=521+j(11),hy=160+j(9);
    const d=`<clipPath id="community-lake"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><linearGradient id="community-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#83AFCD"/><stop offset="1" stop-color="#D9E5E5"/></linearGradient>`;
    let body=ellipse(520,407,470,337,'url(#haze)',.66)+hair(520,434,301+j(14),.20);
    for(const [xx,yy,rr] of [[198,244,50],[331,174,31],[708,174,33],[848,245,49]]){const a=xx+j(22),b=yy+j(20),R=rr+j(8);body+=circle(a,b,R,'url(#glass)',.68)+hair(a,b,R,.65)+circle(a,b+142,R*2.52,SKY,.08);}
    if(r()<o.variation*.50)body+=circle(890+j(19),398+j(22),64+j(13),'url(#glass)',.36);
    body+=circle(192+j(19),452+j(24),141+j(13),SKY,.16)+hair(192,452,141,.30)+circle(850+j(19),436+j(24),142+j(18),SKY,.16)+hair(850,436,142,.30);
    body+=`<g clip-path="url(#community-lake)"><rect x="${x-R}" y="${y-R}" width="${R*2}" height="${R*2}" fill="url(#community-sky)"/><path d="M${x-R} ${fmt(y+8)} Q${fmt(x-R*.45)} ${fmt(y-38+j(35))} ${x} ${fmt(y-14)} T${x+R} ${fmt(y-39+j(26))} V${y+R} H${x-R}Z" fill="#5E92B9" opacity=".49"/><path d="M${x-R} ${fmt(y+62)} Q${fmt(x-R*.4)} ${fmt(y+22+j(26))} ${x} ${fmt(y+54)} T${x+R} ${fmt(y+44+j(15))} V${y+R} H${x-R}Z" fill="${BLUE}" opacity=".28"/></g>`+hair(x,y,R,.65);
    body+=head(hx,hy,78+j(7),'signature')+path(`M188 458 C322 ${fmt(409+j(30))} 385 532 ${fmt(x)} ${fmt(y)} S720 429 854 468`,'url(#thread)',3.2,.92)+path(`M198 464 C334 ${fmt(572+j(28))} 387 549 ${fmt(x)} ${fmt(y)} S731 482 851 468`,BLUE,1.3,.36);
    return wrap('Shaped by many','Several independent circular forms surround a common landscape, recalling the people who shaped Sensotrend.',o,body,d);
  }
  function origin(raw){
    const {o,r,j}=variation(raw,'origin'),x=520+j(17),y=204+j(14),R=135+j(10),shoulderR=353+j(16);
    // Deliberately minimal. The person retains the open top arc, never a closed torso.
    let body=ellipse(x,405,480+j(11),336,'url(#haze)',.61+j(.12))+hair(x,y,R+42+j(10),.18)+shoulders(x,667+j(8),shoulderR,.85+j(.12))+head(x,y,R,'signature');
    return wrap('A personal origin','A single circular head over an open upper arc, without a closed body silhouette.',o,body,shoulderDefs);
  }
  const openFade=`<radialGradient id="openEdge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(600 400) scale(732 496)"><stop offset="0" stop-color="white"/><stop offset=".69" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="openEdges" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="800"><rect width="1200" height="800" fill="url(#openEdge)"/></mask>`;
  function passage(raw){
    const {o,r,j}=variation(raw,'passage'),x=824+j(27),y=336+j(19),rx=238+j(18),ry=267+j(18),rot=-23+j(4);
    const ellipseTransform=`transform="rotate(${fmt(rot)} ${fmt(x)} ${fmt(y)})"`;
    const d=openFade+`<radialGradient id="far-glow" cx=".77" cy=".34" r=".77"><stop stop-color="#FFF8D8"/><stop offset=".44" stop-color="#BBDAE2"/><stop offset="1" stop-color="#32648B"/></radialGradient><linearGradient id="optical-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#CAE1E6" stop-opacity=".38"/><stop offset=".56" stop-color="#5A91B4" stop-opacity=".10"/><stop offset="1" stop-color="#235B8C" stop-opacity=".21"/></linearGradient><clipPath id="far-window"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${ellipseTransform}/></clipPath><filter id="far-soft"><feGaussianBlur stdDeviation="11"/></filter>`;
    let body=`<g mask="url(#openEdges)">${ellipse(600,474,620,322,'url(#haze)',.67)}${ellipse(x,y,rx,ry,'url(#far-glow)',1,ellipseTransform)}<g clip-path="url(#far-window)"><path d="M420 416 Q618 ${fmt(403+j(17))} 683 ${fmt(386+j(23))} Q741 ${fmt(374+j(22))} 822 384 Q919 376 1128 ${fmt(409+j(23))} L1200 800 H420Z" fill="#2F6389" opacity=".57" filter="url(#far-soft)"/><path d="M500 431 Q790 ${fmt(408+j(16))} 1150 445 L1150 460 Q815 440 500 456Z" fill="#E7EADC" opacity=".70" filter="url(#far-soft)"/></g>${ellipse(x,y,rx,ry,'none',.58,`${ellipseTransform} stroke="#5183A8" stroke-width="1.5"`)}`;
    const lenses=[[679,394,235,295,-30],[494,474,249,347,-33],[245,594,278,435,-35]];
    if(r()<o.variation*.42)lenses.splice(2,0,[365,542,263,389,-34]);
    for(const [a,b,c,e,f] of lenses){const xx=a+j(24),yy=b+j(25),rr=c+j(17),rr2=e+j(22),t=`transform="rotate(${fmt(f+j(3))} ${fmt(xx)} ${fmt(yy)})"`;body+=ellipse(xx,yy,rr,rr2,'url(#optical-glass)',.91,`${t} stroke="#729EBF" stroke-width="1.8"`)+ellipse(xx,yy,rr-13,rr2-14,'none',.60,`${t} stroke="#E3EDF0" stroke-width="1.4"`);}
    body+=path(`M-60 726 Q605 ${fmt(255+j(30))} 1250 159`,'#D7E8EE',1.2,.62)+`</g>`;
    return wrap('Farther — a focused horizon','A series of translucent optical apertures opens towards a distant, quiet landscape.',o,body,d,1200,800);
  }
  function horizon(raw){
    const {o,r,j}=variation(raw,'horizon'),x=723+j(19),y=384+j(12),R=471+j(19),sx=1010+j(34),sy=315+j(38),sr=125+j(20);
    const d=openFade+`<clipPath id="horizon-window"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><radialGradient id="dawn" cx=".58" cy=".38" r=".80"><stop stop-color="#F3F1DF"/><stop offset=".35" stop-color="#C5DAE0"/><stop offset=".75" stop-color="#74A8C6"/><stop offset="1" stop-color="#285779"/></radialGradient><linearGradient id="island" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#A5C9DA"/><stop offset=".6" stop-color="#416E8B"/><stop offset="1" stop-color="#123A5E"/></linearGradient><radialGradient id="lime-orb" cx=".3" cy=".25" r=".85"><stop stop-color="#EFF9A2"/><stop offset=".55" stop-color="${LIME}"/><stop offset="1" stop-color="#9EBB3D"/></radialGradient><filter id="horizon-soft"><feGaussianBlur stdDeviation="16"/></filter>`;
    let body=`<g mask="url(#openEdges)">${ellipse(690,460,590,340,'url(#haze)',.76)}${circle(x,y,R,'url(#dawn)')}<g clip-path="url(#horizon-window)"><path d="M160 465 Q380 ${fmt(362+j(45))} 570 ${fmt(437+j(20))} T1130 ${fmt(468+j(28))} L1220 800 H140Z" fill="#285779" opacity=".67" filter="url(#horizon-soft)"/><path d="M154 524 Q610 ${fmt(424+j(30))} 1192 ${fmt(555+j(25))} L1220 572 Q634 475 154 558Z" fill="#E7EADC" opacity=".51" filter="url(#horizon-soft)"/></g>`;
    body+=circle(330+j(40),850,445+j(25),'url(#island)',.84)+circle(201+j(25),940,388+j(17),'#123A5E',.73)+circle(1190+j(19),790,391+j(19),'url(#glass)',.76)+circle(x,y,R,'none',.40,'#E1ECED',2)+`<g class="art-light">${circle(sx,sy,sr,'url(#lime-orb)',.98)}</g></g>`;
    return wrap('Open horizon','Layered blue circular islands, a luminous opening, and an accented sphere looking toward new possibilities.',o,body,d,1200,800);
  }

  const ceClip="<clipPath id=\"ce-cut\"><rect x=\"-10\" y=\"-10\" width=\"11\" height=\"20\" /></clipPath>";
  const ceBlueprint="<g transform=\"translate(326.2 385) scale(22.8)\"><circle cx=\"0\" cy=\"0\" r=\"10\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" opacity=\"0.63\" /><circle cx=\"0\" cy=\"0\" r=\"7\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" opacity=\"0.58\" /><circle cx=\"0\" cy=\"0\" r=\"11.1\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" opacity=\"0.3\" stroke-dasharray=\".22 .30\" /><path d=\"M0 -12 L0 12.85\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.07\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.56\" stroke-dasharray=\".32 .28\" /><path d=\"M-11.4 0 L11.4 0\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.07\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.58\" /><circle cx=\"0\" cy=\"0\" r=\"0.15\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.07\" /><path d=\"M0 0 L7.92 7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M0 0 L-7.92 7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M0 0 L-7.92 -7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M0 0 L7.92 -7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><circle cx=\"17\" cy=\"0\" r=\"10\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" opacity=\"0.63\" /><circle cx=\"17\" cy=\"0\" r=\"7\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" opacity=\"0.58\" /><circle cx=\"17\" cy=\"0\" r=\"11.1\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" opacity=\"0.3\" stroke-dasharray=\".22 .30\" /><path d=\"M17 -12 L17 12.85\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.07\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.56\" stroke-dasharray=\".32 .28\" /><path d=\"M5.6 0 L28.4 0\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.07\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.58\" /><circle cx=\"17\" cy=\"0\" r=\"0.15\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.07\" /><path d=\"M17 0 L24.92 7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M17 0 L9.08 7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M17 0 L9.08 -7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><path d=\"M17 0 L24.92 -7.92\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.05\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.24\" stroke-dasharray=\".22 .28\" /><g id=\"c-geometry\"><circle r=\"8.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"3\" clip-path=\"url(#ce-cut)\" shape-rendering=\"geometricPrecision\" /></g><g id=\"e-geometry\"><circle r=\"8.5\" transform=\"translate(17)\" fill=\"none\" stroke=\"#A9C9E6\" stroke-opacity=\".63\" stroke-width=\"3\" clip-path=\"url(#ce-cut)\" shape-rendering=\"geometricPrecision\" /><line x1=\"10\" y1=\"0\" x2=\"16\" y2=\"0\" stroke=\"#A9C9E6\" stroke-opacity=\".63\" stroke-width=\"3\" shape-rendering=\"geometricPrecision\" /></g><path d=\"M1 -11.2 L1 11.2\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.085\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" stroke-dasharray=\".32 .24\" /><path d=\"M1 -6.928 L1 -9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.93\" /><path d=\"M0.52 -6.928 L1.48 -6.928\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"1\" cy=\"-6.928\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M0.52 -9.95 L1.48 -9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"1\" cy=\"-9.95\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M1 6.928 L1 9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.93\" /><path d=\"M0.52 6.928 L1.48 6.928\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"1\" cy=\"6.928\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M0.52 9.95 L1.48 9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"1\" cy=\"9.95\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M18 -11.2 L18 11.2\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.085\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" stroke-dasharray=\".32 .24\" /><path d=\"M18 -6.928 L18 -9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.93\" /><path d=\"M17.52 -6.928 L18.48 -6.928\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"18\" cy=\"-6.928\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M17.52 -9.95 L18.48 -9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"18\" cy=\"-9.95\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M18 6.928 L18 9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.93\" /><path d=\"M17.52 6.928 L18.48 6.928\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"18\" cy=\"6.928\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><path d=\"M17.52 9.95 L18.48 9.95\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.078\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><circle cx=\"18\" cy=\"9.95\" r=\"0.1\" fill=\"#F5F2EA\" stroke=\"#17458D\" stroke-width=\"0.06\" /><rect x=\"10\" y=\"-1.5\" width=\"6\" height=\"3\" fill=\"none\" stroke=\"#17458D\" stroke-width=\".08\" stroke-opacity=\".83\" /><path d=\"M16 -2.5 L16 2.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.78\" /><path d=\"M15.6 -1.5 L16.4 -1.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M15.6 1.5 L16.4 1.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.08\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M9.25 0 L18.55 0\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.59\" stroke-dasharray=\".24 .27\" /><path d=\"M-10 10.3 L-10 12.55\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.55\" /><path d=\"M10 10.3 L10 12.55\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.55\" /><path d=\"M-10 12.15 L10 12.15\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.75\" /><path d=\"M-10.27 12.42 L-9.73 11.88\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M9.73 12.42 L10.27 11.88\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M7 10.3 L7 12.55\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.55\" /><path d=\"M27 10.3 L27 12.55\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.065\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.55\" /><path d=\"M7 12.15 L27 12.15\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.75\" /><path d=\"M6.73 12.42 L7.27 11.88\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M26.73 12.42 L27.27 11.88\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\" /><path d=\"M0 -10.65 L0 -12.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.66\" /><path d=\"M-0.24 -12.03 L0.24 -12.49\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.82\" /><path d=\"M17 -10.65 L17 -12.5\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.075\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.66\" /><path d=\"M16.76 -12.03 L17.24 -12.49\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.09\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.82\" /><path d=\"M0 -12.26 L17 -12.26\" fill=\"none\" stroke=\"#17458D\" stroke-width=\"0.072\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.69\" /><circle cx=\"18\" cy=\"-9.95\" r=\"0.29\" fill=\"#D4EC55\" stroke=\"#17458D\" stroke-width=\"0.075\" /></g>";
  function responsible(raw){
    const {o,r,j}=variation(raw,'responsible');
    // The supplied CE construction (including its distinct stroke/radius ratio) is
    // exact and fixed; only the separate creative path and atmosphere are varied.
    let body=ellipse(520,405,483,342,'url(#haze)',.54+j(.12))+`<g data-ce-geometry="true">${ceBlueprint}</g>`;
    const thread=`M70 ${fmt(606+j(22))} C210 ${fmt(714+j(35))} 219 ${fmt(337+j(21))} 366 ${fmt(370+j(18))} S557 ${fmt(488+j(22))} 598 ${fmt(350+j(18))} S711 ${fmt(303+j(31))} 795 ${fmt(248+j(27))} S887 ${fmt(122+j(22))} 968 ${fmt(97+j(18))}`;
    body+='<g data-ce-overlay="true">'+path(thread,'#A9C9E6',1.35,.61)+`<g class="art-light">${path(thread,'#D4EC55',7,.23)}${path(thread,'url(#thread)',3.1,.98)}${circle(598,350,28,'url(#light)',.45)}</g></g>`;
    return wrap('Responsible innovation','A precise CE-mark construction study with the exact reference geometry and a separate flowing lime hairline. It is an illustration, not product marking.',o,body,ceClip);
  }

  const generators={meadow,reflection,exchange,individual,community,shared,apps,european,space,responsible,shaped,origin,passage,horizon};
  const dimensions=name=>['passage','horizon'].includes(name)?{width:1200,height:800}:{width:1040,height:780};
  function generate(name,opts={}){if(!Object.hasOwn(generators,name))throw new RangeError('Unknown illustration');return generators[name]({...dimensions(name),...opts});}
  const imageURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return Object.freeze({generate,randomSeed,derive,sunAt,finnishClock,localInstant,imageURL,dimensions,names:Object.freeze(Object.keys(generators))});
});
