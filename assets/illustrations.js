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
    return {seed,variation,variant:typeof opts.variant==='string'?opts.variant:'default',profile:opts.profile==='compact'?'compact':'wide',width:Math.round(clamp(finite(opts.width,W),64,4096)),height:Math.round(clamp(finite(opts.height,H),64,4096)),
      motion:['once','loop'].includes(opts.motion)?opts.motion:'still',speed:clamp(finite(opts.speed,1),.5,2),instant:opts.instant instanceof Date?opts.instant:new Date(opts.instant??Date.now())};
  }
  function stream(o,key){return rng(derive(o.variation===0?148192:o.seed,key));}
  function circle(x,y,r,fill='none',op=1,stroke='',sw=0,extra=''){
    return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(r)}" fill="${fill}" opacity="${fmt(op)}"${stroke?` stroke="${stroke}" stroke-width="${fmt(sw)}"`:''}${extra?' '+extra:''}/>`;
  }
  const hair=(x,y,r,op=.35)=>circle(x,y,r,'none',op,BLUE,Math.min(2.2,Math.max(.7,r*.018)));
  function signature(x,y,R,fill='none'){const t=R*3/11;return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${R-t/2}" fill="${fill}" stroke="url(#signature)" stroke-width="${t}" data-signature-ring="true"/>`;}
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
    const MW=1440,MH=620;
    const fieldDefs=`<linearGradient id="field" x1="0" y1="0" x2=".5" y2="1"><stop stop-color="#E6E9DA" stop-opacity=".18"/><stop offset="1" stop-color="#5D94B7" stop-opacity=".44"/></linearGradient><radialGradient id="fieldFade"><stop offset="0" stop-color="white"/><stop offset=".62" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="fieldMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="620"><ellipse cx="720" cy="454" rx="720" ry="165" fill="url(#fieldFade)"/></mask><linearGradient id="stem" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${BLUE}" stop-opacity=".72"/><stop offset=".76" stop-color="${BLUE}" stop-opacity=".39"/><stop offset="1" stop-color="${BLUE}" stop-opacity="0"/></linearGradient>`;
    const hills=`<g mask="url(#fieldMask)"><path d="M0 465 Q225 ${fmt(390+j(38))} 470 ${fmt(454+j(26))} T950 ${fmt(455+j(24))} Q1180 ${fmt(423+j(37))} 1440 425 V620 H0Z" fill="#A9C9E6" opacity=".22"/><path d="M0 518 Q300 ${fmt(465+j(32))} 550 ${fmt(508+j(25))} T1050 ${fmt(512+j(22))} Q1270 ${fmt(463+j(33))} 1440 464 V620 H0Z" fill="url(#field)"/><path d="M0 523 Q340 ${fmt(479+j(21))} 720 ${fmt(533+j(14))} T1440 484" fill="none" stroke="#FBF9F4" stroke-width="2" opacity=".78"/></g>`;
    let body=ellipse(720,329,700,269,'url(#haze)',.49)+hills;
    // The seed selects a gently different meadow silhouette; the open horizon remains.
    const family=Math.floor(r()*3),focalIndex=[3,5,6][family];
    const heights=[[305,224,340,145,272,210,345,240,310],[330,270,188,309,247,133,222,340,263],[285,340,225,314,172,285,140,242,325]][family];
    const kinds=['glass','round','cluster','fine','orb','round','glass','cluster','fine'];
    const plants=[];let omitted=0;
    for(let i=0;i<9;i++){
      if(i!==focalIndex && i>0 && i<8 && omitted<2 && r()<o.variation*.15){omitted++;continue;}
      const signaturePlant=i===focalIndex,R=signaturePlant?91+j(8):[62,78,54,76,63,80,74,55,61][i]+j(13);
      let x=115+i*151+j(32);x=clamp(x,R+20,MW-R-20);
      plants.push({x,y:heights[i]+j(54),R,kind:signaturePlant?'signature':r()<.57*o.variation?kinds[Math.floor(r()*kinds.length)]:kinds[i],root:555+j(30),bend:j(65),op:signaturePlant?1:clamp(.85+j(.18),.64,.98)});
    }
    const distantCount=5+Math.round(r()*5*o.variation);
    for(let i=0;i<distantCount;i++){
      const x=65+i*1310/Math.max(1,distantCount-1)+j(30),y=355+j(82),R=12+j(5);
      body+=path(`M${fmt(x)} ${fmt(y)} Q${fmt(x+j(22))} ${fmt(y+70)} ${fmt(x+j(30))} 555`,'url(#stem)',1.15,.42)+hair(x,y,R*1.6,.15)+circle(x,y,R,SKY,.26)+circle(x,y,R*.40,BLUE,.14);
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
        if(kind==='signature'){
          if(o.variant==='previous')art+=signature(x,y,R*.48)+circle(x,y,R*.29,'url(#orb)',.93);
          else art+=signature(x,y,R*.48,o.variant==='blue-centre'?'#477FB0':SKY);
        }
        else if(kind==='cluster')art+=hair(x,y,R*.52,.31)+circle(x,y,R*.32,SKY,.4);
        else art+=circle(x,y,R*.30,'url(#orb)',.9)+hair(x,y,R*.52,.25);
      }
      const strength=fmt((.6+r()*1.25)*((i%2)?1:-1));
      return `<g class="art-sway" data-flower="${kind}" style="--sway:${strength}deg;transform-origin:${fmt(stemBase)}px ${fmt(root)}px">${art}</g>`;
    }
    // Pollination is a gentle exchange across the field, not a central hub.
    const focal=plants.find(a=>a.kind==='signature'),left=plants[Math.max(0,plants.indexOf(focal)-2)],right=plants[Math.min(plants.length-1,plants.indexOf(focal)+2)];
    body+=path(`M${fmt(left.x-25)} ${fmt(left.y+47)} Q${fmt(left.x+80)} ${fmt(left.y-56)} ${fmt(focal.x)} ${fmt(focal.y+7)} T${fmt(right.x+42)} ${fmt(right.y-8)}`,'url(#thread)',3,.94);
    const blooms=plants.map(flower);
    if(o.profile==='compact'){
      // Reframe the same flowers: select a diverse subset from the full seeded meadow.
      // Keep all individual petals, leaves, stems and colours from the wide artwork.
      const cr=stream(o,'meadow-compact-camera'),cj=a=>(cr()-.5)*2*a*o.variation;
      const cw=940,ch=650,fi=plants.indexOf(focal);
      const picked=new Set([0,plants.length-1,fi]);
      for(const index of [Math.round((plants.length-1)*.25),Math.round((plants.length-1)*.5),Math.round((plants.length-1)*.75)])picked.add(index);
      // A missed duplicate is simply replaced with the most distant unused specimen.
      while(picked.size<6){const candidates=plants.map((_,i)=>i).filter(i=>!picked.has(i));candidates.sort((a,b)=>Math.min(...[...picked].map(p=>Math.abs(p-b)))-Math.min(...[...picked].map(p=>Math.abs(p-a))));picked.add(candidates[0]);}
      const selected=[...picked].sort((a,b)=>a-b);
      const positions=selected.map((index,k)=>{
        const plant=plants[index],scale=clamp(1.11+cj(.08),1.03,1.19);
        const x=107+k*(cw-214)/(selected.length-1)+cj(12);
        // Keep the entire blossom within the open frame; depth comes from varied roots.
        const root=clamp(586+(k%2?7:-18)+cj(15), (plant.root-plant.y+plant.R*1.12)*scale+22, 620);
        return {plant,index,scale,x,root,tx:x-plant.x*scale,ty:root-plant.root*scale,y:root+(plant.y-plant.root)*scale};
      });
      // Reframe the same undulating hills into the shorter perspective.
      let compact=ellipse(470,355,460,292,'url(#haze)',.49)+`<g transform="translate(0 128) scale(${cw/MW} .84)">${hills}</g>`;
      // Deliberately only three shorter distant flowers, using selected original
      // specimens in miniature to preserve botanical identity without overcrowding.
      for(let k=0;k<3;k++){
        const a=plants[(fi+k*2+1)%plants.length];
        let x=185+k*285+cj(22),y=404+cj(25),rr=14+cj(3);
        compact+=path(`M${fmt(x)} ${fmt(y)} Q${fmt(x+cj(22))} ${fmt(y+65)} ${fmt(x+cj(26))} 552`,'url(#stem)',1.55,.46)+hair(x,y,rr*1.38,.22)+circle(x,y,rr,a.kind==='orb'?'url(#orb)':SKY,.36);
      }
      const f=positions.find(a=>a.index===fi),l=positions[Math.max(0,positions.indexOf(f)-2)],q=positions[Math.min(positions.length-1,positions.indexOf(f)+2)];
      compact+=path(`M${fmt(l.x-12)} ${fmt(l.y+31)} Q${fmt(l.x+50)} ${fmt(l.y-45)} ${fmt(f.x)} ${fmt(f.y+5)} T${fmt(q.x+23)} ${fmt(q.y-10)}`,'url(#thread)',3,.94);
      for(const a of positions)compact+=`<g data-flower-index="${a.index}" transform="translate(${fmt(a.tx)} ${fmt(a.ty)}) scale(${fmt(a.scale)})">${blooms[a.index]}</g>`;
      return wrap('Let all flowers bloom','A closer view of the same meadow: six diverse circular flowers, with a single signature blue ring and a fine trace of shared light.',o,compact,fieldDefs,cw,ch);
    }
    body+=blooms.join('');
    return wrap('Let all flowers bloom','An open meadow of diverse circular flowers on shared ground, with a single signature blue ring and a fine trace of shared light.',o,body,fieldDefs,MW,MH);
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
    const {o,r,j}=variation(raw,'individual'),x=520+j(10),y=248+j(12),R=120+j(14);
    const hubX=x+24,hubY=433+j(23);
    let body=ellipse(520,408,475,345,'url(#haze)',.40)+portraitShoulders(x,692,292+j(24),o.variant);
    // Distinct small circular data views, not literal application screenshots.
    const nodes=[[157,198,75,'record'],[870,175,89,'trend'],[151,510,73,'points'],[869,511,84,'bars'],[289,118,26,'orb'],[754,620,27,'glass']];
    for(const [nx,ny,nr,type] of nodes){const a=nx+j(39),b=ny+j(43),s=nr+j(nr*.24);
      if(type!=='orb'&&type!=='glass')body+=path(`M${fmt(a)} ${fmt(b)} Q${fmt((a+hubX)/2+j(80))} ${fmt(b+((hubY-b)*.65)+j(62))} ${fmt(hubX)} ${fmt(hubY)}`,BLUE,1.7,.34);
      if(type==='orb'||type==='glass'){body+=head(a,b,s,type,.8);continue;}
      body+=circle(a,b,s,SKY,.13)+hair(a,b,s,.52);
      if(type==='record')for(let k=0;k<3+Math.round(r()*o.variation);k++){let yy=b-s*.36+k*s*.25;body+=circle(a-s*.48,yy,3,BLUE,.54)+path(`M${fmt(a-s*.30)} ${fmt(yy)} H${fmt(a+s*(.35+j(.12)))}`,BLUE,2.1,.60);}
      if(type==='trend'){let d=`M${fmt(a-s*.65)} ${fmt(b+s*.25)}`;for(let k=1;k<=5;k++)d+=` L${fmt(a-s*.65+k*s*.26)} ${fmt(b+s*(.18-k*.073+j(.24)))}`;body+=path(d,BLUE,2.2,.72);}
      if(type==='points')for(let k=0;k<9;k++){const angle=r()*TAU,rr=s*.68*Math.sqrt(r());body+=circle(a+rr*Math.cos(angle),b+rr*Math.sin(angle),3+r()*3,BLUE,.42+r()*.24);}
      if(type==='bars')for(let k=0;k<5;k++){const xx=a-s*.52+k*s*.26,h=s*(.25+r()*.6);body+=path(`M${fmt(xx)} ${fmt(b+s*.44)} V${fmt(b+s*.44-h)}`,BLUE,5,.65);}
    }
    // The strong active strand links the person's own gathered information to new use.
    body+=path(`M${fmt(165+j(12))} 510 C315 591 406 ${fmt(hubY+62)} ${fmt(hubX)} ${fmt(hubY)} S747 ${fmt(285+j(32))} 861 177`,BLUE,1.3,.27)+path(`M${fmt(165+j(12))} 510 C315 591 406 ${fmt(hubY+62)} ${fmt(hubX)} ${fmt(hubY)} S747 ${fmt(285+j(32))} 861 177`,'url(#thread)',3.5,.92);
    body+=`<g class="art-light">${circle(hubX,hubY,62,'url(#light)',.79)}${circle(hubX,hubY,8,LIME,.94)}</g>`+portraitHead(x,y,R,o.variant);
    return wrap('The individual in control','Distinct health information converges around the person, with an active path towards insight.',o,body,shoulderDefs);
  }
  // The ring itself is the head; no shaded sphere inside it.
  function portraitHead(x,y,R,variant){
    return variant==='previous'?head(x,y,R,'signature'):signature(x,y,R,variant==='flat'?SKY:'none');
  }
  function portraitShoulders(x,y,R,variant){
    if(variant==='previous')return shoulders(x,y,R,.88);
    const d=`M${fmt(x-R)} ${fmt(y)} A${fmt(R)} ${fmt(R)} 0 0 1 ${fmt(x+R)} ${fmt(y)}`;
    return path(d,BLUE,2.2,.88);
  }
  function community(raw){
    const o=options(raw);
    // The website uses the almost-joined, circular-inner-edge community.
    if(o.variant==='default')return livingCommunity({...raw,variant:'room-for-one-near-inner'});
    if(['living-circle','room-for-one','becoming'].includes(o.variant.replace(/(?:-near)?-inner$/,'')))return livingCommunity(raw);
    if(o.variant==='previous')return previousCommunity(raw);
    if(o.variant==='gathering'||o.variant==='table')return gatheredCommunity(raw);
    return joinedCommunity(raw);
  }
  // A blue circle that is made by people, not a circle divided into pieces.
  // Three exploratory degrees of openness; the established artwork stays unchanged.
  function livingCommunity(raw){
    const {o,r,j}=variation(raw,'community-living');
    const x=512+j(13),y=390+j(8),R=191+j(9),n=8+Math.floor(r()*2),phase=-Math.PI/2+j(.29);
    const treatment=o.variant.replace(/(?:-near)?-inner$/,''),circular=treatment!==o.variant,near=o.variant.endsWith('-near-inner');
    const open=treatment!=='living-circle',expansive=treatment==='becoming',innerR=R-30;
    // High-precision arc coordinates preserve one common geometric inner edge.
    const arcFmt=v=>String(Math.round(v*1e6)/1e6),arcXY=p=>p.map(arcFmt).join(' ');
    const weights=Array.from({length:n},()=>.70+r()*.62),total=weights.reduce((a,b)=>a+b,0);
    const colours=['#17458D','#235797','#397DB2','#548FC0','#2868A7','#3F82B5'];
    const point=(a,rad,dx=0,dy=0)=>[x+Math.cos(a)*rad+dx,y+Math.sin(a)*rad+dy];
    const xy=p=>p.map(fmt).join(' ');
    const distance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
    // Interpolate a few hand-like contours into smooth, individually shaped ribbons.
    function curve(points){
      let d='';
      for(let i=0;i<points.length-1;i++){
        const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],e=points[Math.min(points.length-1,i+2)];
        const p=b.map((v,k)=>v+(c[k]-a[k])/6),q=c.map((v,k)=>v-(e[k]-b[k])/6);
        d+=` C${xy(p)} ${xy(q)} ${xy(c)}`;
      }
      return d;
    }
    const slots=[];let start=phase-TAU*weights[0]/total/2;
    for(let i=0;i<n;i++){
      const span=TAU*weights[i]/total,end=start+span;
      slots.push({start,end,a:(start+end)/2,span});start=end;
    }
    // Leave space for people approaching from the sides rather than squeezing
    // them into a predetermined slot. The opening can be in either direction.
    const side=r()<.5?0:Math.PI;
    const nearest=angle=>slots.reduce((best,s,i)=>distance(s.a,angle)<distance(slots[best].a,angle)?i:best,0);
    const arrivals=new Set(open?[nearest(side)]:[]);
    if(expansive)arrivals.add(nearest(side+Math.PI));
    let body=ellipse(x-53,y+54,386,286,'url(#haze)',.70)+ellipse(x+107,y-90,275,250,'url(#haze)',.50);
    body+=hair(x-210+j(25),y+105+j(18),108,.11)+hair(x+217+j(26),y-121+j(22),137,.12);
    body+=`<g data-community-ring="true" data-community-living="${o.variant}"${circular?` data-community-inner-circle="${arcXY([x,y,innerR])}"`:``}>`;
    const figures=[];
    slots.forEach(({start,end,a,span},i)=>{
      const arriving=arrivals.has(i),colour=colours[(i+Math.floor(r()*colours.length))%colours.length];
      // Widths differ between people and vary gently within each person's shape.
      const width=39+r()*39,head=23+r()*12,offset= -14+r()*31;
      // Draw the same traits in every treatment. Only placement and orientation
      // change, so the studio compares like with like at a shared seed.
      const distanceOut=r()*21,drift=j(7),lift=j(8),turnSign=r()<.5?-1:1,turnAmount=.13+r()*.16,settledTurn=j(.035),arrivalScale=.69+r()*.12;
      // The near treatments leave a small, seed-dependent opening rather than
      // separating the arriving figure entirely from the circle.
      const shift=arriving?(near?(expansive?22:14)+distanceOut*.45:(expansive?64:49)+distanceOut):0;
      const dx=Math.cos(a)*shift+drift,dy=Math.sin(a)*shift+lift;
      // A circular-edge arriving figure uses its settled shape exactly. The whole
      // person can be moved and rotated back into place, without stretching it.
      const turn=circular?settledTurn:arriving?turnSign*turnAmount:settledTurn,shrink=circular?1:arriving?arrivalScale:1;
      const drawDx=circular?0:dx,drawDy=circular?0:dy;
      const gapStart=.037+r()*.046,gapEnd=.037+r()*.046;
      const lo=a+(start+gapStart-a)*shrink+turn,hi=a+(end-gapEnd-a)*shrink+turn;
      const mid=(lo+hi)/2,slant=j(7),bulge=4+r()*12;
      const widths=[.66+r()*.15,.83+r()*.14,1,.80+r()*.19,.62+r()*.19];
      const radii=[R+offset-slant,R+offset+bulge*.55,R+offset+bulge,R+offset+bulge*.25,R+offset+slant];
      const angles=[lo,lo+(hi-lo)*.25,mid,lo+(hi-lo)*.75,hi];
      const outerR=radii.map((rad,k)=>rad+width*widths[k]/2);
      const outer=angles.map((angle,k)=>point(angle,outerR[k],drawDx,drawDy));
      const inner=angles.map((angle,k)=>point(angle,circular?innerR:radii[k]-width*widths[k]/2,drawDx,drawDy));
      const cap=(angle,k,sign)=>{
        const capR=circular?(outerR[k]+innerR)/2:radii[k];
        const p=point(angle,capR,drawDx,drawDy),extension=(circular?outerR[k]-innerR:width*widths[k])*.31;
        return [p[0]-Math.sin(angle)*extension*sign,p[1]+Math.cos(angle)*extension*sign];
      };
      const inside=circular?`${arcXY(inner[4])} A${arcFmt(innerR)} ${arcFmt(innerR)} 0 0 0 ${arcXY(inner[0])}`:`${xy(inner[4])}${curve([...inner].reverse())}`;
      const d=`M${xy(outer[0])}${curve(outer)} Q${xy(cap(hi,4,1))} ${inside} Q${xy(cap(lo,0,-1))} ${xy(outer[0])} Z`;
      const headAngle=mid+j(.035),[hx,hy]=point(headAngle,radii[2]+width/2+head+8+j(3),drawDx,drawDy);
      const arm=`<path d="${d}" fill="${colour}" opacity="${fmt(.87+r()*.13)}" data-community-arms="true" data-band-width="${fmt(width)}"/>`;
      const pivot=point(mid,radii[2]);
      const moved=circular&&arriving?` transform="translate(${fmt(Math.cos(a)*shift)} ${fmt(Math.sin(a)*shift)}) rotate(${fmt(turnSign*turnAmount*(near?.35:1)*180/Math.PI)} ${xy(pivot)})"`:'';
      figures.push({arriving,svg:`<g data-person="true" data-person-index="${i}"${arriving?' data-arriving="true"':''}${moved}>${arm}${circle(hx,hy,head,colour,.79+r()*.2)}</g>`});
    });
    // The arriving figures are intentionally part of the same visual language,
    // with an open place in the circle and no arrows or diagrammatic cues.
    for(const f of figures)if(!f.arriving)body+=f.svg;
    for(const f of figures)if(f.arriving)body+=f.svg;
    body+='</g>';
    return wrap('Shaped by lived experience',circular?'Individually shaped people form a blue circle with a shared circular inner edge. Those arriving can move into place without changing their shape.':'Different people form an imperfect and open blue circle. Some are still finding their place in the community.',o,body);
  }
  function joinedCommunity(raw){
    const {o,r,j}=variation(raw,'community-joined');
    const x=520+j(17),y=390+j(11),R=232+j(12),t=R*3/11,mid=R-t/2,inner=R-t;
    const n=7+Math.floor(r()*4),phase=-Math.PI/2+j(.36),weights=Array.from({length:n},()=>1+j(.16)),total=weights.reduce((a,b)=>a+b,0);
    const treatment=o.variant.replace(/-inner$/,''),circular=treatment!==o.variant;
    const segmented=!['joined','hands'].includes(treatment),petals=treatment==='hands';
    const arcFmt=v=>String(Math.round(v*1e6)/1e6),arcPoint=(a,rad)=>point(a,rad).map(arcFmt).join(' ');
    const blues=['#17458D','#2868A7','#397DB2','#548FC0','#235797','#3E80B5'];
    const point=(a,rad)=>[x+Math.cos(a)*rad,y+Math.sin(a)*rad],P=(a,rad)=>point(a,rad).map(fmt).join(' ');
    let body=ellipse(x,y,435,373,'url(#haze)',.33),start=phase-TAU*weights[0]/total/2;
    const seams=[];
    // Exploratory treatments are independent of the people and their geometry.
    // The earlier segmented illustration remains available for comparison.
    if(['atmosphere','shared-light','living-field'].includes(o.variant)){
      const atmos=stream(o,'community-atmosphere'),aj=a=>(atmos()-.5)*2*a*o.variation;
      let layer='';
      if(o.variant==='atmosphere'){
        // A broad, soft Nordic light with open edges. No additional logo ring.
        layer+=ellipse(x-110+aj(32),y+105+aj(22),405,240,'url(#haze)',.86);
        layer+=ellipse(x+165+aj(30),y-90+aj(26),260,230,'url(#haze)',.72);
        layer+=ellipse(x,y+215,340,95,'url(#haze)',.56);
        layer+=hair(x-220+aj(28),y+145+aj(24),123,.13);
        layer+=hair(x+224+aj(26),y-133+aj(20),149,.12);
      }else if(o.variant==='shared-light'){
        // Overlapping translucent fields of light gather behind the people.
        for(let i=0;i<5;i++){
          const a=phase+i*TAU/5+aj(.22),[cx,cy]=point(a,R*.82+aj(22));
          layer+=ellipse(cx,cy,177+aj(24),158+aj(21),'url(#haze)',.94);
          layer+=circle(cx,cy,126+aj(20),SKY,.10);
        }
        layer+=ellipse(x,y,145,145,'url(#haze)',.7);
      }else{
        // A living field of softly bounded circular forms, not a diagram or orbit.
        for(let i=0;i<12;i++){
          const a=phase+i*TAU/12+aj(.19),[cx,cy]=point(a,R+88+aj(46)),rad=32+atmos()*70;
          layer+=ellipse(cx,cy,rad*1.6,rad*1.35,'url(#haze)',.76);
          layer+=circle(cx,cy,rad,SKY,.08+atmos()*.08);
          if(i%3===0)layer+=hair(cx,cy,rad*1.18,.18);
        }
        layer+=ellipse(x-20,y+190,380,112,'url(#haze)',.65);
      }
      body+=`<g data-community-atmosphere="${o.variant}">${layer}</g>`;
    }
    // The full group, not a separate central circle, occupies the signature band.
    body+=`<g data-community-ring="true" data-outer-radius="${R}" data-band-width="${t}"${circular?` data-community-inner-circle="${[x,y,inner].map(arcFmt).join(' ')}"`:``}>`;
    for(let i=0;i<n;i++){
      const span=TAU*weights[i]/total,end=start+span,a=(start+end)/2,gap=.014;
      seams.push(start);
      const lo=start+gap,hi=end-gap,colour=blues[(i+Math.floor(r()*blues.length))%blues.length];
      const h=32+j(7),[hx,hy]=point(a,R+h+9+j(3));
      let arms='';
      if(circular&&!segmented){
        // Curved shoulders taper toward the ends, but the complete inner edge
        // is a single shared radius rather than an approximation by Beziers.
        const tip=inner+t*(petals?.26:.32);
        const top=petals
          ? `M${P(lo,tip)} Q${P(a-span*.24,R)} ${P(a,R)} Q${P(a+span*.24,R)} ${P(hi,tip)}`
          : `M${P(lo,tip)} C${P(lo+span*.18,tip)} ${P(a-span*.2,R)} ${P(a,R)} C${P(a+span*.2,R)} ${P(hi-span*.18,tip)} ${P(hi,tip)}`;
        const d=`${top} L${arcPoint(hi,inner)} A${arcFmt(inner)} ${arcFmt(inner)} 0 0 0 ${arcPoint(lo,inner)} Z`;
        arms=`<path d="${d}" fill="${colour}" data-community-arms="true"/>`;
      }else if(!segmented){
        // A broad shoulder and two arms that narrow as they reach their neighbours.
        const neck=t*.105;
        const d=petals
          ? `M${P(lo,mid+neck)} Q${P(a-span*.24,R)} ${P(a,R)} Q${P(a+span*.24,R)} ${P(hi,mid+neck)} L${P(hi,mid-neck)} Q${P(a+span*.24,inner)} ${P(a,inner)} Q${P(a-span*.24,inner)} ${P(lo,mid-neck)} Z`
          : `M${P(lo,mid+neck*1.6)} C${P(lo+span*.18,mid+neck*1.6)} ${P(a-span*.2,R)} ${P(a,R)} C${P(a+span*.2,R)} ${P(hi-span*.18,mid+neck*1.6)} ${P(hi,mid+neck*1.6)} L${P(hi,mid-neck*1.6)} C${P(hi-span*.18,mid-neck*1.6)} ${P(a+span*.2,inner)} ${P(a,inner)} C${P(a-span*.2,inner)} ${P(lo+span*.18,mid-neck*1.6)} ${P(lo,mid-neck*1.6)} Z`;
        arms=`<path d="${d}" fill="${colour}" data-community-arms="true"/>`;
      }else{
        // Segmented, logo-weight shoulder arcs. The gaps separate individuals.
        arms=`<path d="M${P(lo,mid)} A${mid} ${mid} 0 0 1 ${P(hi,mid)}" fill="none" stroke="${colour}" stroke-width="${t}" stroke-linecap="butt" data-community-arms="true"/>`;
      }
      const headFill=colour,opacity=.70+r()*.28;
      body+=`<g data-person="true">${arms}${circle(hx,hy,h,headFill,opacity,colour,1.8)}</g>`;
      start=end;
    }
    body+='</g>';
    // Accent is a separate, optional overlay. It cannot consume the random
    // stream that chooses the people, their colours or the original blue band.
    const energy=stream(o,'community-lime'),ej=a=>(energy()-.5)*2*a*o.variation;
    let overlay='',extraDefs='';
    const chosen=Math.floor(energy()*n),a=seams[chosen],b=seams[(chosen+Math.floor(n/2))%n];
    const glowLine=(d,opacity=.85)=>path(d,LIME,7,.16*opacity)+path(d,LIME,2.4,opacity);
    if(o.variant==='seams'){
      // Light only at two of the actual junctions between neighbours.
      for(const angle of [a,b]){
        const d=`M${P(angle,inner+4)} L${P(angle,R-4)}`;
        overlay+=glowLine(d,.98)+ellipse(...point(angle,mid),19,19,'url(#light)',.38);
      }
    }else if(o.variant==='orbit'){
      // A partial arc of light travels along the collective band's inner edge.
      // No new complete circle and no extra central symbol.
      const begin=a+ej(.14),length=1.30+ej(.24),radius=inner+t*.26;
      const arc=(start,len,rad)=>`M${P(start,rad)} A${fmt(rad)} ${fmt(rad)} 0 0 1 ${P(start+len,rad)}`;
      const [x1,y1]=point(begin,radius),[x2,y2]=point(begin+length,radius);
      extraDefs=`<linearGradient id="community-arc-light" gradientUnits="userSpaceOnUse" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"><stop stop-color="${LIME}" stop-opacity=".04"/><stop offset=".32" stop-color="${LIME}"/><stop offset=".75" stop-color="${LIME}"/><stop offset="1" stop-color="${LIME}" stop-opacity=".16"/></linearGradient>`;
      overlay+=path(arc(begin,length,radius),'url(#community-arc-light)',8,.24)+path(arc(begin,length,radius),'url(#community-arc-light)',3.2,.98);
      overlay+=path(arc(b+.12,.37+ej(.08),inner+t*.23),LIME,1.8,.74);
    }else if(o.variant==='current'){
      // A fine, independent gesture passes through the circle, recalling
      // exchange rather than a glowing border. The same blue bodies stay intact.
      const d=`M${fmt(x-431)} ${fmt(y+198+ej(24))} C${fmt(x-311)} ${fmt(y+278+ej(23))} ${fmt(x-274)} ${fmt(y+39+ej(22))} ${fmt(x-171)} ${fmt(y+77+ej(12))} S${fmt(x-26)} ${fmt(y+131+ej(26))} ${fmt(x+87)} ${fmt(y-24+ej(17))} S${fmt(x+270)} ${fmt(y-120+ej(19))} ${fmt(x+424)} ${fmt(y-205+ej(24))}`;
      extraDefs=`<linearGradient id="community-current-light" gradientUnits="userSpaceOnUse" x1="${fmt(x-431)}" y1="${fmt(y+198)}" x2="${fmt(x+424)}" y2="${fmt(y-205)}"><stop stop-color="${LIME}" stop-opacity=".05"/><stop offset=".28" stop-color="${LIME}" stop-opacity=".92"/><stop offset=".67" stop-color="${LIME}" stop-opacity=".99"/><stop offset="1" stop-color="${LIME}" stop-opacity=".08"/></linearGradient>`;
      overlay+=path(d,'url(#community-current-light)',10,.25)+path(d,'url(#community-current-light)',3.1,.98);
    }
    if(overlay)body+=`<g data-community-energy="${o.variant}">${overlay}</g>`;
    return wrap('Shaped by lived experience','The blue circle is formed collectively by the shoulders and joined arms of distinct people. Its centre remains open.',o,body,extraDefs);
  }
  function gatheredCommunity(raw){
    const {o,r,j}=variation(raw,'community');
    const table=o.variant==='table',x=520+j(16),y=389+j(12),R=150+j(12);
    const n=7+Math.floor(r()*3),phase=-Math.PI/2+j(.28);
    let body=ellipse(x,y,430,365,'url(#haze)',.36);
    // Shared space, not a protagonist. Every person is of equal visual weight.
    body+=signature(x,y,R,table?'#DDE9EC':'none');
    if(table){
      body+=hair(x,y,R*.63,.27);
      for(let i=0;i<n;i++){const a=phase+TAU*i/n;body+=circle(x+Math.cos(a)*R*.49,y+Math.sin(a)*R*.49,7+j(3),i===0?LIME:BLUE,i===0?.85:.22);}
    }
    for(let i=0;i<n;i++){
      const a=phase+TAU*i/n+j(.075),distance=R+106+j(10),xx=x+Math.cos(a)*distance,yy=y+Math.sin(a)*distance;
      const size=37+j(5),outer=58+j(7),rotation=a*180/Math.PI-90;
      // Top-down shoulder arcs face toward the round table / common circle.
      body+=`<g data-person="true" transform="translate(${fmt(xx)} ${fmt(yy)}) rotate(${fmt(rotation)})">${circle(0,0,size,i%3===0?SKY:'none',i%3===0?.62:1,BLUE,1.8)}${path(`M${fmt(-outer)} 55 Q0 16 ${fmt(outer)} 55`,BLUE,2.0,.76)}</g>`;
    }
    if(!table){
      // An unobtrusive shared thread around the group suggests joined hands.
      body+=hair(x,y,R+159,.20);
    }
    return wrap('Shaped by lived experience','Distinct people gathered around the shared blue circle, with no central or privileged individual.',o,body);
  }
  function previousCommunity(raw){
    const {o,r,j}=variation(raw,'community');let body=ellipse(520,395,465,280,'url(#haze)',.51);
    // Offset groups, changing silhouettes and depth; the signature ring is one member.
    const family=Math.floor(r()*3);
    const groups=[
      [[160,285,49,'glass',.65],[321,193,44,'solid',.64],[520,266,72,'signature',.92],[745,202,54,'orb',.79],[282,418,60,'orb',.86],[713,401,65,'glass',.79],[876,353,43,'solid',.68]],
      [[213,215,49,'solid',.58],[436,181,40,'glass',.58],[767,235,57,'glass',.67],[161,403,54,'orb',.88],[385,345,70,'signature',.9],[632,398,59,'solid',.77],[854,388,54,'orb',.84]],
      [[149,286,43,'solid',.66],[310,220,56,'glass',.68],[620,183,47,'glass',.61],[831,282,50,'orb',.80],[280,406,64,'orb',.83],[548,349,75,'signature',.92],[768,421,54,'solid',.73]]
    ][family];
    for(let i=0;i<groups.length;i++){
      const [x,y,baseR,k,op]=groups[i];
      if(k!=='signature'&&i===1&&r()<o.variation*.30)continue;
      const R=baseR+j(baseR*.16),xx=x+j(34),yy=y+j(30);
      body+=`<g data-person="true">${shoulders(xx,yy+R*(2.9+j(.22)),R*(2+j(.28)),op)}${k==='solid'?circle(xx,yy,R,SKY,op*.54)+hair(xx,yy,R,.30):head(xx,yy,R,k,op)}</g>`;
    }
    body+=path(`M82 628 C266 ${fmt(592+j(42))} 355 640 517 618 S797 ${fmt(608+j(35))} 963 635`,BLUE,1.3,.24);
    return wrap('Shaped by lived experience','An open gathering of distinct people, at different distances and with open shoulder arcs.',o,body,shoulderDefs);
  }
  function shared(raw){
    const {o,r,j}=variation(raw,'shared'),x=708+j(19),y=380+j(20),R=223+j(14),focusX=x-32+j(12),focusY=y+12+j(12);
    const d=`<clipPath id="understanding"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><radialGradient id="insight" cx=".40" cy=".41" r=".72"><stop stop-color="#F4F4CE" stop-opacity=".85"/><stop offset=".48" stop-color="#B9D7E4" stop-opacity=".65"/><stop offset="1" stop-color="#4F88B7" stop-opacity=".46"/></radialGradient>`;
    let body=ellipse(x,390,300,305,'url(#haze)',.70);
    const sources=[[203,200,76,'record'],[314,365,90,'trend'],[186,556,63,'points']];
    const nodes=sources.map(([xx,yy,rr,kind])=>({x:xx+j(30),y:yy+j(24),R:rr+j(11),kind}));
    for(const n of nodes){
      const {x:a,y:b,R:rr,kind}=n;
      body+=path(`M${fmt(a+rr*.75)} ${fmt(b)} C${fmt(a+rr+140)} ${fmt(b+j(40))} ${fmt(x-250)} ${fmt(focusY+j(84))} ${fmt(focusX)} ${fmt(focusY)}`,BLUE,1.6,.44);
      body+=circle(a,b,rr,kind==='record'?'url(#glass)':SKY,kind==='trend'?.22:.42)+hair(a,b,rr,.52);
      if(kind==='record')for(let k=0;k<4;k++){const yy=b-rr*.35+k*rr*.22;body+=circle(a-rr*.46,yy,3.8,BLUE,.62)+path(`M${fmt(a-rr*.29)} ${fmt(yy)} H${fmt(a+rr*(.28+j(.15)))}`,BLUE,2.1,.59);}
      if(kind==='trend'){let line=`M${fmt(a-rr*.62)} ${fmt(b+rr*.23)}`;for(let k=1;k<=5;k++)line+=` L${fmt(a-rr*.62+rr*.245*k)} ${fmt(b+rr*(.30-k*.11+j(.22)))}`;body+=path(line,BLUE,2.5,.74);}
      if(kind==='points')for(let k=0;k<12;k++){const q=r()*TAU,pr=rr*.69*Math.sqrt(r());body+=circle(a+Math.cos(q)*pr,b+Math.sin(q)*pr,3+r()*3,BLUE,.33+r()*.37);}
    }
    body+=circle(x,y,R,'url(#insight)',.93)+`<g clip-path="url(#understanding)">`;
    // Inside the clear view the separate shapes form one coherent circular image.
    body+=circle(x-R*.38,y-R*.22,R*.83,SKY,.31)+circle(x+R*.25,y+R*.36,R*.72,'#548FC0',.24)+circle(x+R*.36,y-R*.30,R*.59,'url(#glass)',.72);
    body+=path(`M${fmt(x-R)} ${fmt(y+R*.30)} Q${fmt(x-R*.38)} ${fmt(y+R*.60)} ${fmt(focusX)} ${fmt(focusY)} T${fmt(x+R)} ${fmt(y-R*.40)}`,BLUE,1.65,.64);
    body+=path(`M${fmt(x-R)} ${fmt(y-R*.35)} Q${fmt(x-R*.40)} ${fmt(y-R*.56)} ${fmt(focusX)} ${fmt(focusY)} T${fmt(x+R)} ${fmt(y+R*.35)}`,BLUE,1.65,.48);
    body+=`<g class="art-light">${circle(focusX,focusY,111,'url(#light)',.88)}${circle(focusX,focusY,8,LIME,.95)}</g></g>`+hair(x,y,R,.65);
    body+=signature(focusX,focusY,61+j(5));
    body+=path(`M${fmt(nodes[2].x+nodes[2].R*.6)} ${fmt(nodes[2].y)} C${fmt(x-300)} ${fmt(y+R*.80)} ${fmt(x-160)} ${fmt(focusY+36)} ${fmt(focusX)} ${fmt(focusY)}`,'url(#thread)',3.0,.97);
    return wrap('Shared understanding','Distinct sources of information combine into a coherent, illuminated view.',o,body,d);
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
    const {o,r,j}=variation(raw,'apps'),left={x:214+j(18),y:300+j(15),R:125+j(9)},right={x:838+j(16),y:298+j(15),R:125+j(9)},middle={x:520+j(8),y:359+j(8),R:180+j(9)},lens={x:588+j(12),y:418+j(13),R:191+j(7)};
    const compact=o.profile==='compact',vw=compact?900:W,vh=compact?800:H;
    if(compact){
      // Same underlying apps, signal and lake. Recompose them in depth, without
      // consuming another random number or stretching any circle.
      const place=(disc,x,y,baseX,baseY,zoom)=>{disc.x=x+(disc.x-baseX)*zoom;disc.y=y+(disc.y-baseY)*zoom;disc.R*=zoom;};
      place(left,225,210,214,300,1.15);place(right,675,210,838,298,1.15);
      place(middle,445,405,520,359,1.28);place(lens,518,464,588,418,1.28);
    }
    let body=compact?ellipse(450,410,438,385,'url(#haze)',.69):ellipse(521,401,490,320,'url(#haze)',.69),d='';
    body+=circle(left.x,left.y,left.R,'#D6E4E9',.78)+hair(left.x,left.y,left.R,.52);
    // Busy radial analytical instrument: concentric scales and an abstract signal path.
    const {x:lx,y:ly,R:lr}=left;
    for(let i=1;i<=4;i++)body+=hair(lx,ly,lr*(.2+i*.15),.19+i*.045);
    for(let i=0;i<36;i++){const a=i*TAU/36;body+=path(`M${fmt(lx+lr*.82*Math.cos(a))} ${fmt(ly+lr*.82*Math.sin(a))} L${fmt(lx+lr*(i%3===0?.97:.91)*Math.cos(a))} ${fmt(ly+lr*(i%3===0?.97:.91)*Math.sin(a))}`,BLUE,i%3===0?1.4:.75,.55);}
    const pts=[];for(let i=0;i<7;i++)pts.push([lx-lr*.61+i*lr*.20,ly+(r()-.5)*lr*.54]);body+=path('M'+pts.map(([x,y])=>`${fmt(x)} ${fmt(y)}`).join(' L'),BLUE,2.2,.79);for(const [x,y] of pts)body+=circle(x,y,3.8,BLUE,.86);
    for(let i=0;i<3;i++){const a=-2.3+i*1.7+j(.18),rr=lr*(.58+j(.05)),x=lx+Math.cos(a)*rr,y=ly+Math.sin(a)*rr;body+=circle(x,y,lr*.13,'url(#glass)',.92)+hair(x,y,lr*.13,.5)+circle(x,y,4,BLUE,.82);}
    body+=circle(right.x,right.y,right.R,'url(#glass)',.8)+hair(right.x,right.y,right.R,.37)+circle(right.x,right.y,right.R*.58,'url(#orb)',1)+path(`M${fmt(right.x-right.R*.43)} ${fmt(right.y-right.R*.36)} Q${fmt(right.x-right.R*.26)} ${fmt(right.y-right.R*.58)} ${fmt(right.x)} ${fmt(right.y-right.R*.45)}`,SKY,3.5,.84);
    const lake=lakeDisc(o,middle.x,middle.y,middle.R,'option-lake');d+=lake.defs;body+=o.variant==='subtle'?lake.body:`<g opacity=".68" filter="url(#quiet-app)">${lake.body}</g>`;
    // Independent foreground magnifying ring, always inspecting the reflection. The
    // same scene is visible inside the optical aperture at a different scale.
    const aperture=lens.R*8/11,scale=1.09;d+=`<clipPath id="app-aperture"><circle cx="${lens.x}" cy="${lens.y}" r="${aperture}"/></clipPath><filter id="quiet-app" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".4"/></filter><filter id="vivid-app" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1.25"/></filter><filter id="lensShadow"><feGaussianBlur stdDeviation="7"/></filter>`;
    body+=circle(lens.x+10,lens.y+15,lens.R*.865,'none',.13,'#102E57',lens.R*3/11,'filter="url(#lensShadow)"');
    // Leave the area beyond the scene transparent, so the lens transmits the page surface.
    const magnifiedDefs=lake.defs.replaceAll('option-lake-','magnified-lake-');
    // Use the identical seeded terrain and ripples as the unfocused scene.
    d+=magnifiedDefs;body+=`<g clip-path="url(#app-aperture)">${circle(lens.x,lens.y,aperture,SKY,.08)}<g transform="translate(${fmt(lens.x*(1-scale))} ${fmt(lens.y*(1-scale))}) scale(${scale})"${o.variant==='subtle'?'':' filter="url(#vivid-app)"'}>${lake.body.replaceAll('option-lake-','magnified-lake-')}</g></g>`;
    body+=signature(lens.x,lens.y,lens.R)+path(`M${fmt(lens.x-lens.R*.68)} ${fmt(lens.y-lens.R*.54)} Q${fmt(lens.x-lens.R*.25)} ${fmt(lens.y-lens.R*.88)} ${fmt(lens.x+lens.R*.15)} ${fmt(lens.y-lens.R*.74)}`,SKY,2,.66);
    return wrap('Different ways to use health data','Three distinct circular app experiences — radial analytics, a seasonal lake and a simple sphere — with an independent optical lens in the foreground.',o,body,d,vw,vh);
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
    const {o,r,j}=variation(raw,'space');
    const dome='M65 545 C65 262 244 117 520 117 C796 117 975 262 975 545 Q520 610 65 545 Z';
    const d=`<clipPath id="dome-field"><path d="${dome}"/></clipPath><radialGradient id="dome" cx="52%" cy="28%" r="79%"><stop stop-color="#102E57" stop-opacity=".92"/><stop offset=".46" stop-color="#36669B" stop-opacity=".86"/><stop offset=".8" stop-color="#88B0CB" stop-opacity=".56"/><stop offset="1" stop-color="#A9C9E6" stop-opacity=".08"/></radialGradient><linearGradient id="dome-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="white"/><stop offset=".76" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="dome-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1040" height="780"><rect width="1040" height="660" fill="url(#dome-fade)"/></mask><linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${LIME}" stop-opacity=".60"/><stop offset=".62" stop-color="#CADEE5" stop-opacity=".20"/><stop offset="1" stop-color="#CADEE5" stop-opacity=".08"/></linearGradient>`;
    let body=ellipse(520,411,483,342,'url(#haze)',.49)+`<g mask="url(#dome-mask)"><path d="${dome}" fill="url(#dome)"/><g clip-path="url(#dome-field)">`;
    const n=20+Math.round(r()*28*o.variation);
    for(let i=0;i<n;i++){const xx=105+r()*830,yy=130+r()*330;body+=circle(xx,yy,.8+r()*1.7,i%18===0?LIME:'#FBF9F4',.16+r()*.37);}
    // The projected shapes are imagined possibilities, not a literal solar system.
    const windows=[[255,320,85],[462,259,115],[744,306,94],[837,410,58]];
    if(r()<o.variation*.40)windows.splice(3,1);
    for(let i=0;i<windows.length;i++){const [x,y,R]=windows[i],xx=x+j(42),yy=y+j(35),rr=R+j(R*.17);
      body+=`<path d="M520 555 L${fmt(xx-rr*.60)} ${fmt(yy-rr*.28)} L${fmt(xx+rr*.60)} ${fmt(yy-rr*.28)}Z" fill="url(#beam)" opacity=".67"/>`;
      body+=circle(xx,yy,rr,'url(#glass)',.67)+circle(xx,yy,rr,'none',.46,SKY,1.35);
      if(i===1)body+=circle(xx+rr*.22,yy-rr*.18,rr*.48,'url(#glass)',.66)+circle(xx-rr*.29,yy+rr*.21,rr*.40,SKY,.24)+circle(xx,yy,10,LIME,.88);
      else if(i===0)body+=circle(xx-rr*.20,yy+rr*.12,rr*.58,'none',.65,'#D6E4E9',1.45)+circle(xx+rr*.31,yy-rr*.16,rr*.38,SKY,.36);
      else body+=circle(xx,yy,rr*.42,SKY,.34)+circle(xx+rr*.18,yy-rr*.17,rr*.24,'url(#glass)',.76);
    }
    body+=`</g>`+path('M65 545 C65 262 244 117 520 117 C796 117 975 262 975 545',BLUE,2,.48)+path('M129 520 C135 295 281 159 520 159 C759 159 905 295 911 520',SKY,1.65,.55)+path('M191 484 C226 323 352 217 520 215 C687 217 814 323 849 484',SKY,1.25,.25)+`</g>`;
    // A low optical instrument in an architectural space, rather than a character.
    body+=ellipse(520,595,114,33,'url(#haze)',.72)+ellipse(520,588,64,15,BLUE,.66)+ellipse(520,577,58,14,'#5C8FAE',.90)+ellipse(520,565,43,12,'url(#glass)',1)+signature(520,555,23)+`<g class="art-light">${circle(520,555,28,'url(#light)',.83)}${circle(520,555,5,LIME,.93)}</g>`;
    const audience=[[153,542,26],[233,571,32],[333,599,33],[707,598,33],[807,573,31],[887,544,26]];
    if(r()<o.variation*.52)audience.splice(1,0,[203,532,18]);if(r()<o.variation*.38)audience.splice(audience.length-1,0,[843,526,20]);
    for(const [x,y,R] of audience){const xx=x+j(18),yy=y+j(13),rr=R+j(4);body+=`<g data-audience="true">${shoulders(xx,yy+rr*2.7,rr*1.9,.60)}${circle(xx,yy,rr,BLUE,.43+r()*.20)}</g>`;}
    return wrap('A vision of space','Under an architectural dome, a low optical projector and audience imagine new possibilities together.',o,body,d+shoulderDefs);
  }
  function shaped(raw){
    const {o,r,j}=variation(raw,'shaped'),x=752+j(14),y=367+j(12),R=232+j(14),hx=185+j(12),hy=443+j(15);
    const d=`<clipPath id="community-lake"><circle cx="${x}" cy="${y}" r="${R}"/></clipPath><linearGradient id="community-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8DB9D0"/><stop offset="1" stop-color="#E3ECE6"/></linearGradient><linearGradient id="community-water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#B1C9D3"/><stop offset="1" stop-color="#5B8CAB"/></linearGradient>`;
    // A small origin expands into independent possibilities. No head over a closed torso.
    let body=ellipse(520,410,490,300,'url(#haze)',.56)+hair(390+j(12),397+j(12),148+j(16),.24)+circle(385+j(17),398+j(18),147+j(16),SKY,.20);
    body+=circle(537+j(21),300+j(19),132+j(14),'url(#glass)',.72)+hair(537,300,132,.36)+circle(453+j(22),570+j(16),69+j(8),SKY,.24);
    body+=`<g clip-path="url(#community-lake)"><rect x="${x-R}" y="${y-R}" width="${R*2}" height="${R*2}" fill="url(#community-sky)"/><rect x="${x-R}" y="${y+24}" width="${R*2}" height="${R}" fill="url(#community-water)"/><path d="M${x-R} ${fmt(y+24)} Q${fmt(x-R*.5)} ${fmt(y-24+j(29))} ${x} ${fmt(y+16)} T${x+R} ${fmt(y-12+j(19))} V${y+R} H${x-R}Z" fill="#5E92B9" opacity=".37"/><path d="M${x-R} ${fmt(y+58)} Q${fmt(x-R*.4)} ${fmt(y+29+j(23))} ${x} ${fmt(y+62)} T${x+R} ${fmt(y+41+j(13))} V${y+R} H${x-R}Z" fill="${BLUE}" opacity=".21"/></g>`+hair(x,y,R,.56);
    body+=path(`M${fmt(hx)} ${fmt(hy)} C345 ${fmt(544+j(36))} 463 ${fmt(491+j(37))} 566 426 S811 ${fmt(373+j(22))} 948 389`,'url(#thread)',3,.92)+path(`M${fmt(hx-51)} ${fmt(hy-35)} Q475 ${fmt(217+j(22))} 956 314`,BLUE,1.4,.28);
    body+=signature(hx,hy,84+j(10),SKY)+circle(320+j(18),213+j(18),37+j(7),'url(#orb)',.85);
    return wrap('Shaped by many','One small origin opens into independent circular fields and a shared landscape.',o,body,d);
  }
  function origin(raw){
    const {o,r,j}=variation(raw,'origin'),x=520+j(17),y=204+j(14),R=135+j(10),shoulderR=353+j(16);
    // Deliberately minimal. The person retains the open top arc, never a closed torso.
    let body=ellipse(x,405,480+j(11),336,'url(#haze)',.35+j(.12))+portraitShoulders(x,667+j(8),shoulderR,o.variant)+portraitHead(x,y,R,o.variant);
    return wrap('A personal origin','A single circular head over an open upper arc, without a closed body silhouette.',o,body,shoulderDefs);
  }
  const openFade=`<radialGradient id="openEdge" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(600 400) scale(596 397)"><stop offset="0" stop-color="white"/><stop offset=".76" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient><mask id="openEdges" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="800"><rect width="1200" height="800" fill="url(#openEdge)"/></mask>`;
  function passage(raw){
    const {o,r,j}=variation(raw,'passage'),x=824+j(27),y=336+j(19),rx=238+j(18),ry=267+j(18),rot=-23+j(4);
    const ellipseTransform=`transform="rotate(${fmt(rot)} ${fmt(x)} ${fmt(y)})"`;
    const d=openFade+`<radialGradient id="far-glow" cx=".77" cy=".34" r=".77"><stop stop-color="#FFF8D8"/><stop offset=".44" stop-color="#BBDAE2"/><stop offset="1" stop-color="#32648B"/></radialGradient><linearGradient id="optical-glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#CAE1E6" stop-opacity=".38"/><stop offset=".56" stop-color="#5A91B4" stop-opacity=".10"/><stop offset="1" stop-color="#235B8C" stop-opacity=".21"/></linearGradient><clipPath id="far-window"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${ellipseTransform}/></clipPath><filter id="far-soft"><feGaussianBlur stdDeviation="11"/></filter>`;
    let body=`<g mask="url(#openEdges)">${ellipse(600,474,620,322,'url(#haze)',.67)}${ellipse(x,y,rx,ry,'url(#far-glow)',1,ellipseTransform)}<g clip-path="url(#far-window)"><path d="M420 416 Q618 ${fmt(403+j(17))} 683 ${fmt(386+j(23))} Q741 ${fmt(374+j(22))} 822 384 Q919 376 1128 ${fmt(409+j(23))} L1200 800 H420Z" fill="#2F6389" opacity=".57" filter="url(#far-soft)"/><path d="M500 431 Q790 ${fmt(408+j(16))} 1150 445 L1150 460 Q815 440 500 456Z" fill="#E7EADC" opacity=".70" filter="url(#far-soft)"/></g>${ellipse(x,y,rx,ry,'none',.58,`${ellipseTransform} stroke="#5183A8" stroke-width="1.5"`)}`;
    const lenses=[[680,390,220,260,-30],[485,437,226,288,-33],[268,479,253,334,-35]];
    if(r()<o.variation*.42)lenses.splice(2,0,[375,463,237,304,-34]);
    for(const [a,b,c,e,f] of lenses){const xx=a+j(24),yy=b+j(25),rr=c+j(17),rr2=e+j(22),t=`transform="rotate(${fmt(f+j(3))} ${fmt(xx)} ${fmt(yy)})"`;body+=ellipse(xx,yy,rr,rr2,'url(#optical-glass)',.91,`${t} stroke="#729EBF" stroke-width="1.8"`)+ellipse(xx,yy,rr-13,rr2-14,'none',.60,`${t} stroke="#E3EDF0" stroke-width="1.4"`);}
    body+=path(`M-60 726 Q605 ${fmt(255+j(30))} 1250 159`,'#D7E8EE',1.2,.62)+`</g>`;
    return wrap('Farther — a focused horizon','A series of translucent optical apertures opens towards a distant, quiet landscape.',o,body,d,1200,800);
  }
  function horizon(raw){
    const {o,r,j}=variation(raw,'horizon'),x=640+j(19),y=362+j(12),rx=522+j(17),ry=311+j(12),sx=945+j(34),sy=293+j(38),sr=67+j(12);
    const d=openFade+`<clipPath id="horizon-window"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath><radialGradient id="dawn" cx=".58" cy=".38" r=".80"><stop stop-color="#F3F1DF"/><stop offset=".35" stop-color="#C5DAE0"/><stop offset=".75" stop-color="#74A8C6"/><stop offset="1" stop-color="#285779"/></radialGradient><linearGradient id="island" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#A5C9DA"/><stop offset=".6" stop-color="#416E8B"/><stop offset="1" stop-color="#123A5E"/></linearGradient><radialGradient id="lime-orb" cx=".3" cy=".25" r=".85"><stop stop-color="#EFF9A2"/><stop offset=".55" stop-color="${LIME}"/><stop offset="1" stop-color="#9EBB3D"/></radialGradient><filter id="horizon-soft"><feGaussianBlur stdDeviation="16"/></filter>`;
    let body=`<g mask="url(#openEdges)">${ellipse(690,460,590,340,'url(#haze)',.76)}${ellipse(x,y,rx,ry,'url(#dawn)')}<g clip-path="url(#horizon-window)"><path d="M160 465 Q380 ${fmt(362+j(45))} 570 ${fmt(437+j(20))} T1130 ${fmt(468+j(28))} L1220 800 H140Z" fill="#285779" opacity=".67" filter="url(#horizon-soft)"/><path d="M154 524 Q610 ${fmt(424+j(30))} 1192 ${fmt(555+j(25))} L1220 572 Q634 475 154 558Z" fill="#E7EADC" opacity=".51" filter="url(#horizon-soft)"/></g>`;
    body+=ellipse(350+j(40),752,455+j(25),313+j(22),'url(#island)',.84)+ellipse(195+j(25),835,390+j(17),313+j(22),'#123A5E',.73)+ellipse(1160+j(19),755,387+j(19),315+j(19),'url(#glass)',.76)+ellipse(x,y,rx,ry,'none',.40,'stroke="#E1ECED" stroke-width="2"')+`<g class="art-light">${circle(sx,sy,sr,'url(#lime-orb)',.98)}</g></g>`;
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
    body+='<g data-ce-overlay="true">'+path(thread,'#A9C9E6',1.35,.61)+`<g class="art-light">${path(thread,'#D4EC55',10,.30)}${path(thread,'#A9C236',1.25,.84)}${path(thread,'#D4EC55',3.3,.99)}${circle(598,350,34,'url(#light)',.48)}</g></g>`;
    return wrap('Responsible innovation','A precise CE-mark construction study with the exact reference geometry and a separate flowing lime hairline. It is an illustration, not product marking.',o,body,ceClip);
  }

  const variants=name=>({
    meadow:[['default','Pale blue centre'],['blue-centre','Solid deeper blue centre'],['previous','Earlier gradient centre']],
    individual:[['default','Open head and shoulders'],['flat','Flat blue head'],['previous','Earlier shaded portrait']],
    origin:[['default','Open head and shoulders'],['flat','Flat blue head'],['previous','Earlier shaded portrait']],
    community:[['default','Room for one more · almost together (website)'],['segments','Segmented circle'],['living-circle','A living circle'],['living-circle-inner','A living circle · circular inner edge'],['room-for-one','Room for one more'],['room-for-one-inner','Room for one more · circular inner edge'],['becoming','Always becoming'],['becoming-inner','Always becoming · circular inner edge'],['becoming-near-inner','Always becoming · almost together'],['atmosphere','Nordic atmosphere'],['shared-light','Shared light'],['living-field','Living field'],['seams','Light between people'],['orbit','Light around the circle'],['current','Shared current'],['joined','Joined arms'],['joined-inner','Joined arms · circular inner edge'],['hands','Organic circle'],['hands-inner','Organic circle · circular inner edge'],['gathering','Gathered around a circle'],['table','Round table'],['previous','Earlier group portrait']],
    apps:[['default','Vivid lens colours'],['subtle','Subtle optical effect']]
  }[name]||[['default','Current composition']]);
  const generators={meadow,reflection,exchange,individual,community,shared,apps,european,space,responsible,shaped,origin,passage,horizon};
  const dimensions=(name,profile='wide')=>profile==='compact'&&name==='meadow'?{width:940,height:650}:profile==='compact'&&name==='apps'?{width:900,height:800}:name==='meadow'?{width:1440,height:620}:['passage','horizon'].includes(name)?{width:1200,height:800}:{width:1040,height:780};
  function generate(name,opts={}){if(!Object.hasOwn(generators,name))throw new RangeError('Unknown illustration');return generators[name]({...dimensions(name,opts.profile),...opts});}
  const imageURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return Object.freeze({generate,randomSeed,derive,sunAt,finnishClock,localInstant,imageURL,dimensions,variants,names:Object.freeze(Object.keys(generators))});
});
