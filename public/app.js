'use strict';
const button=document.getElementById('menu');
const panel=document.getElementById('mobile-nav');
if(button&&panel){button.addEventListener('click',()=>{const open=!panel.hasAttribute('hidden');if(open){panel.setAttribute('hidden','')}else{panel.removeAttribute('hidden')}button.setAttribute('aria-expanded',String(!open));button.setAttribute('aria-label',open?'Menu':'Close the menu')});for(const a of panel.querySelectorAll('a'))a.addEventListener('click',()=>{panel.setAttribute('hidden','');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Menu')})}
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

// 19/12: the request terminal in "How it works" types its lines one by one and lights the matching box of the diagram.
// It starts when it comes into view and loops; with reduced motion the full text stays still.
(()=>{const box=document.querySelector('#architettura .term-screen');if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const nodes=[...document.querySelectorAll('#architettura .node')];
const lines=[...box.querySelectorAll('.ln')].map(l=>({html:l.innerHTML,text:l.textContent,lit:String(l.dataset.lit).split(',').map(Number)}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const play=async()=>{for(;;){box.textContent='';
for(const L of lines){nodes.forEach(n=>n.classList.remove('lit'));L.lit.forEach(i=>nodes[i]&&nodes[i].classList.add('lit'));
const el=document.createElement('span');el.className='ln';box.appendChild(el);const caret=document.createElement('span');caret.className='caret';
for(let i=1;i<=L.text.length;i++){el.textContent=L.text.slice(0,i);el.appendChild(caret);await sleep(L.text[i-1]===' '?8:24);}
el.innerHTML=L.html;await sleep(650);}
nodes.forEach(n=>n.classList.remove('lit'));await sleep(3200);}};
const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();play();}},{threshold:.3});io.observe(box);})();

// 19/12: KERNØVA.IDEA preview in "What it is": you type a request, the agent answers step by step,
// the editor writes the method and the new file appears in the tree; then it starts again. Reduced motion: everything stays still.
(()=>{const ide=document.querySelector('#progetto .ide');if(!ide||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const pre=ide.querySelector('.ide-pre'),msgs=ide.querySelector('.ide-msgs'),fresh=ide.querySelector('.ide-tree .new');
const code=[...pre.querySelectorAll('.cl')].map(c=>({n:c.querySelector('em').textContent,t:c.textContent.slice(c.querySelector('em').textContent.length)}));
const chat=[...msgs.querySelectorAll('p')].map(p=>({c:p.className,t:p.textContent}));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const caret=()=>{const c=document.createElement('span');c.className='caret';return c};
const type=async(el,t,ms)=>{const k=caret();for(let i=1;i<=t.length;i++){el.textContent=t.slice(0,i);el.appendChild(k);await sleep(t[i-1]===' '?ms/3:ms);}k.remove();};
const line=(n,t)=>{const s=document.createElement('span');s.className='cl';const e=document.createElement('em');e.textContent=n;s.append(e,document.createTextNode(t));return s};
const play=async()=>{for(;;){msgs.textContent='';pre.textContent='';fresh.classList.remove('on');
const me=document.createElement('p');me.className='me';msgs.appendChild(me);await type(me,chat[0].t,38);await sleep(500);
const a1=document.createElement('p');a1.className='ag';msgs.appendChild(a1);await type(a1,chat[1].t,18);await sleep(300);
const a2=document.createElement('p');a2.className='ag';msgs.appendChild(a2);await type(a2,chat[2].t,18);
for(const c of code){const s=line(c.n,'');pre.appendChild(s);const txt=document.createTextNode('');s.appendChild(txt);const k=caret();s.appendChild(k);
for(let i=1;i<=c.t.length;i++){txt.textContent=c.t.slice(0,i);await sleep(c.t[i-1]===' '?6:26);}k.remove();}
fresh.classList.add('on');await sleep(400);
const a3=document.createElement('p');a3.className='ag';msgs.appendChild(a3);await type(a3,chat[3].t,22);await sleep(4200);}};
const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();play();}},{threshold:.25});io.observe(ide);})();
/* owner 20/12: on desktop the video's KERNØVA title sits at the same height as the page title */
(()=>{const v=document.querySelector('.hero--video .hero-video'),h=document.querySelector('.hero h1');if(!v||!h)return;const TITLE=0.153;const al=()=>{if(innerWidth<901){v.style.top='';return}const p=v.offsetParent;if(!p)return;const pb=p.getBoundingClientRect(),hb=h.getBoundingClientRect(),H=v.offsetHeight;v.style.top=Math.round((hb.top+hb.bottom)/2-pb.top-TITLE*H+H/2)+'px'};al();addEventListener('resize',al);addEventListener('load',al);document.fonts&&document.fonts.ready.then(al)})();
