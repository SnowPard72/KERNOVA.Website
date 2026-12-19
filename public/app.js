'use strict';
const button=document.getElementById('menu');
const panel=document.getElementById('mobile-nav');
if(button&&panel){button.addEventListener('click',()=>{const open=!panel.hasAttribute('hidden');if(open){panel.setAttribute('hidden','')}else{panel.removeAttribute('hidden')}button.setAttribute('aria-expanded',String(!open));button.setAttribute('aria-label',open?'Menu':'Chiudi il menu')});for(const a of panel.querySelectorAll('a'))a.addEventListener('click',()=>{panel.setAttribute('hidden','');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Menu')})}
for(const sw of document.querySelectorAll('.sw')){const t=sw.querySelector('.toggle');if(t)t.addEventListener('click',()=>{const on=sw.classList.toggle('on');t.setAttribute('aria-checked',String(on))})}

// Hero video: if it cannot play (missing file, codec, autoplay refused), the original photograph stays visible.
const hero=document.querySelector('.hero--video');const video=hero&&hero.querySelector('.hero-video');
if(video){const fallback=()=>hero.classList.add('no-video');video.addEventListener('error',fallback,true);const src=video.querySelector('source');if(src)src.addEventListener('error',fallback);const p=video.play&&video.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='NotSupportedError')fallback()})}

// Header like dwarfstar.sh (MIT): transparent over the hero, a glass bar once the page scrolls,
// hidden while scrolling down and back as soon as the reader scrolls up.
(()=>{const h=document.querySelector('.site-header');if(!h)return;let last=scrollY;const on=()=>{const y=scrollY;h.classList.toggle('floating',y>8);if(Math.abs(y-last)<4)return;h.classList.toggle('tucked',y>last&&y>80&&!document.querySelector('.mobile-nav:not([hidden])'));last=y};addEventListener('scroll',on,{passive:true});on()})();

// Star field behind the hero, after dwarfstar.sh (MIT): many small stars, a few brighter ones with a halo,
// slow twinkle. Static when the reader asks for reduced motion.
(()=>{const c=document.querySelector('.hero .sky');if(!c)return;const g=c.getContext('2d');let stars=[],w=0,h=0,dpr=1;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const make=()=>{dpr=Math.min(devicePixelRatio||1,2);w=c.clientWidth;h=c.clientHeight;c.width=w*dpr;c.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(w*h/6500);stars=[];for(let i=0;i<n;i++){const big=Math.random()<.09;
  stars.push({x:Math.random()*w,y:Math.random()*h,r:big?1.5+Math.random()*1.2:.55+Math.random()*.85,a:big?.9:.4+Math.random()*.5,
  halo:big,p:Math.random()*Math.PI*2,s:.4+Math.random()*1.2,warm:Math.random()<.18})}};
const draw=t=>{g.clearRect(0,0,w,h);for(const s of stars){const tw=still?1:.65+.35*Math.sin(s.p+t*.001*s.s);const a=s.a*tw;
  const col=s.warm?'255,214,170':'214,232,255';
  if(s.halo){const gr=g.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*5);gr.addColorStop(0,`rgba(${col},${a*.55})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.beginPath();g.arc(s.x,s.y,s.r*5,0,7);g.fill()}
  g.fillStyle=`rgba(${col},${a})`;g.beginPath();g.arc(s.x,s.y,s.r,0,7);g.fill()}
  if(!still)requestAnimationFrame(draw)};
make();addEventListener('resize',make);requestAnimationFrame(draw)})();

// While the story scrolls over the pinned stage, the video slowly grows and brightens (ds4's nova changes too).
(()=>{const s=document.querySelector('.hero.star'),v=s&&s.querySelector('.hero-video');if(!v||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const on=()=>{const r=(s.querySelector(".story")||s).getBoundingClientRect(),span=Math.max(1,r.height-innerHeight),p=Math.min(1,Math.max(0,-r.top/span));
v.style.setProperty('--zoom',(1+.14*p).toFixed(4));v.style.setProperty('--glow',(1+.12*Math.sin(p*Math.PI)).toFixed(4))};
addEventListener('scroll',on,{passive:true});addEventListener('resize',on);on()})();

// Owner 19/12: while the video plays its own scenes, the stars (and the nebula particles) stay hidden; they come in as the video fades out.
// Same run and same curve as the cross-fade in nova.js (3% to 26%, owner 19/12: it starts a moment after the first scroll). With no video (reduced motion, or it cannot play) the stars are always visible.
(()=>{const s=document.querySelector('.hero.star');if(!s)return;
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const on=()=>{const r=(s.querySelector(".story")||s).getBoundingClientRect(),p=Math.min(1,Math.max(0,(80-r.top)/(Math.max(1,r.height-innerHeight)+80)));s.style.setProperty('--skyo',sm(.03,.26,p).toFixed(3))};
addEventListener('scroll',on,{passive:true});addEventListener('resize',on);on()})();
