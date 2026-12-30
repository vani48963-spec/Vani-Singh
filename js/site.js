/* Site-wide micro-interactions, shared by every page.
   One language everywhere: ink, hard offset shadows, things that lift and press, and the hole. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover=matchMedia('(hover: hover) and (pointer: fine)').matches;
const G=window.gsap;if(G&&window.ScrollTrigger){G.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});}

/* 1. Page transitions: an ink hole opens from where you click and swallows the page; the next page opens out of it. */
const wipe=document.createElement('div');wipe.className='wipe';wipe.setAttribute('aria-hidden','true');document.body.appendChild(wipe);
const setHole=(x,y,r)=>{wipe.style.clipPath=`circle(${r}px at ${x}px ${y}px)`;};
const far=(x,y)=>Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+20;
let arriving=false;try{arriving=sessionStorage.getItem('vani-wipe')==='1';sessionStorage.removeItem('vani-wipe');}catch(_){}
if(arriving&&!reduce&&G){
  const x=innerWidth/2,y=innerHeight/2,o={r:far(x,y)};setHole(x,y,o.r);wipe.style.visibility='visible';
  G.to(o,{r:0,duration:.6,ease:'power3.inOut',delay:.05,onUpdate:()=>setHole(x,y,o.r),onComplete:()=>{wipe.style.visibility='hidden';}});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
  const u=new URL(a.getAttribute('href'),location.href);
  if(u.origin!==location.origin||!/(\.html|\/)$/.test(u.pathname))return;
  if(u.pathname===location.pathname){return;}            /* same page (e.g. #contact): let the browser scroll */
  if(reduce||!G)return;
  e.preventDefault();
  const x=e.clientX||innerWidth/2,y=e.clientY||innerHeight/2,o={r:0};
  wipe.style.visibility='visible';setHole(x,y,0);
  try{sessionStorage.setItem('vani-wipe','1');}catch(_){}
  G.to(o,{r:far(x,y),duration:.5,ease:'power3.in',onUpdate:()=>setHole(x,y,o.r),onComplete:()=>{location.href=u.href;}});
});
addEventListener('pageshow',ev=>{if(ev.persisted){wipe.style.visibility='hidden';}});

/* 2. Things arrive as you scroll: a short rise, once. */
if(G&&window.ScrollTrigger&&!reduce){
  const els=[...document.querySelectorAll('[data-rise]')];
  G.set(els,{opacity:0,y:28});
  ScrollTrigger.batch(els,{start:'top 88%',once:true,onEnter:b=>G.to(b,{opacity:1,y:0,duration:.6,ease:'power3.out',stagger:.07,overwrite:true})});
}

/* 3. Copy the email: the small "copy" label answers. */
const mail=document.getElementById('mail');
if(mail){const small=mail.querySelector('small'),copied=document.getElementById('copied');let t;
  mail.addEventListener('click',async()=>{const e=mail.dataset.email;
    try{await navigator.clipboard.writeText(e);if(small)small.textContent='copied ✓';if(copied)copied.textContent='';}
    catch(_){location.href='mailto:'+e;}
    mail.classList.add('ping');clearTimeout(t);t=setTimeout(()=>{if(small)small.textContent='copy';mail.classList.remove('ping');},1800);});}

/* 4. "The Bot Lost The Plot": the words fall in and land crooked; hover one and it hops like the rabbit. */
const plot=document.querySelector('.plot');
if(plot){const words=[...plot.querySelectorAll('.pw')];
  if(G&&window.ScrollTrigger&&!reduce){
    words.forEach((w,i)=>G.set(w,{y:-260-i*40,rotate:(i%2?1:-1)*(25+i*9),opacity:0}));
    ScrollTrigger.create({trigger:plot,start:'top 75%',once:true,onEnter:()=>{
      words.forEach((w,i)=>G.to(w,{y:0,opacity:1,rotate:+w.dataset.r,duration:1.1,ease:'bounce.out',delay:i*.12}));}});
  } else words.forEach(w=>{w.style.transform=`rotate(${w.dataset.r}deg)`;});
  if(canHover&&G&&!reduce)words.forEach(w=>w.addEventListener('pointerenter',()=>{if(G.isTweening(w))return;
    G.timeline().to(w,{y:-22,duration:.18,ease:'power2.out'}).to(w,{y:0,duration:.5,ease:'bounce.out'});}));
}

/* 5. Archive tiles: a tiny random tilt when lifted, so the wall feels hand-placed. */
if(canHover&&!reduce)document.querySelectorAll('.tile').forEach(t=>{t.addEventListener('pointerenter',()=>{t.style.setProperty('--tilt',((Math.random()*4)-2).toFixed(2)+'deg');});});
})();

/* sticky nav: frosted rectangle appears once the page has scrolled */
(()=>{const set=()=>document.body.classList.toggle('scrolled',scrollY>24);set();addEventListener('scroll',set,{passive:true});})();
