/* Lightweight progressive enhancement: the static SVG remains the fallback. */
(() => {
  'use strict';
  const art=globalThis.SensotrendArt;
  if (!art) return;
  const seed=art.randomSeed(), instant=new Date();
  const preference=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  const active=new Map();
  let observer=null;
  const mayMove=()=>preference!==null&&!preference.matches&&!document.hidden;
  function stop(img,state){if(state.moving){img.src=state.staticURL;state.moving=false;}}
  function initialise(){
    observer?.disconnect();
    active.clear();
    for (const img of document.querySelectorAll('img[data-art]')) {
      try {
        const name=img.dataset.art, options={seed:art.derive(seed,name),instant,variation:.65};
        const staticURL=art.imageURL(art.generate(name,options));
        img.src=staticURL;
        active.set(img,{name,options,staticURL,started:false,moving:false});
      } catch (error) { console.warn('Illustration enhancement unavailable',error); }
    }
    if(typeof IntersectionObserver!=='function')return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const img=entry.target,state=active.get(img);
        if(!state)continue;
        if(!entry.isIntersecting||!mayMove()){stop(img,state);continue;}
        if(state.started)continue;
        state.started=true;
        try {
          img.src=art.imageURL(art.generate(state.name,{...state.options,motion:'once'}));
          state.moving=true;
          // Drop the animation-bearing image after its finite motion has settled.
          setTimeout(()=>{if(active.get(img)===state)stop(img,state);},4200);
        } catch {stop(img,state);}
      }
    },{threshold:.12});
    for(const img of active.keys())observer.observe(img);
  }
  function stopAll(){if(!mayMove())for(const [img,state] of active)stop(img,state);}
  preference?.addEventListener?.('change',stopAll);
  document.addEventListener('visibilitychange',stopAll);
  document.addEventListener('website:render',initialise);
  initialise();
})();
