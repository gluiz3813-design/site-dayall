/* =========================================================
   DAYALL — Premium Animation Engine
   ========================================================= */
'use strict';
const EXPO = 'cubic-bezier(0.16,1,0.3,1)';

/* Tema: só escuro (limpa a escolha antiga de quem usou o claro) */
function applyTheme() {
  document.body.classList.remove('light');
  try { localStorage.removeItem('dayall-theme'); } catch {}
}

/* Cursor glow */
function initCursorGlow() {
  if (window.matchMedia('(pointer:coarse)').matches) return;
  const glow = document.createElement('div');
  glow.id = 'cursor-glow';
  document.body.appendChild(glow);
  let mx=-9999,my=-9999,cx=-9999,cy=-9999;
  document.addEventListener('mousemove', e=>{mx=e.clientX;my=e.clientY;});
  document.addEventListener('mouseleave',()=>{glow.style.opacity='0'});
  document.addEventListener('mouseenter',()=>{glow.style.opacity='1'});
  // o brilho só se move enquanto o mouse mexe; parado, o laço dorme
  let rodando=false;
  const passo=()=>{cx+=(mx-cx)*.07;cy+=(my-cy)*.07;glow.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    if(Math.abs(mx-cx)+Math.abs(my-cy)>.5){requestAnimationFrame(passo);}else{rodando=false;}};
  document.addEventListener('mousemove',()=>{if(!rodando){rodando=true;requestAnimationFrame(passo);}});
}

/* Nav */
function initNav() {
  const navbar=document.getElementById('navbar');
  const hamburger=document.getElementById('hamburger');
  const mobileMenu=document.getElementById('mobile-menu');
  let lastY=0,ticking=false;
  function onScroll(){
    const y=window.scrollY;
    navbar.classList.toggle('scrolled',y>20);
    if(y>100){
      if(y>lastY+4) navbar.classList.add('nav-hidden');
      if(y<lastY-4) navbar.classList.remove('nav-hidden');
    } else { navbar.classList.remove('nav-hidden'); }
    lastY=y; ticking=false;
  }
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(onScroll);ticking=true;}},{passive:true});
  onScroll();
  hamburger&&hamburger.addEventListener('click',()=>{
    const open=mobileMenu.classList.toggle('open');
    hamburger.innerHTML=open
      ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
      : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`;
  });
  const path=location.pathname.replace(/\/$/,'')||'/';
  document.querySelectorAll('.nav-link').forEach(a=>{
    const href=(a.getAttribute('href')||'').replace(/\/$/,'')||'/';
    if(href===path||(path.endsWith(href)&&href!=='/')) a.classList.add('active');
  });
}

/* Scroll animations */
function initScrollAnimations() {
  const els=document.querySelectorAll('[data-anim]');
  if(!els.length) return;
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('anim-visible');io.unobserve(e.target);}});
  },{threshold:0.1,rootMargin:'0px 0px -40px 0px'});
  els.forEach(el=>io.observe(el));
}

/* Stagger */
function initStagger() {
  document.querySelectorAll('[data-stagger]').forEach(group=>{
    const children=group.querySelectorAll('[data-stagger-child]');
    const base=parseFloat(group.dataset.stagger)||100;
    children.forEach((child,i)=>{
      if(!child.hasAttribute('data-anim')) child.setAttribute('data-anim','fade-up');
      child.setAttribute('data-delay',String(i*base));
    });
  });
}

/* Parallax */
function initParallax() {
  const els=document.querySelectorAll('[data-parallax]');
  if(!els.length||window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let ticking=false;
  function update(){
    els.forEach(el=>{
      const speed=parseFloat(el.dataset.parallax)||0.15;
      const rect=el.getBoundingClientRect();
      const center=rect.top+rect.height/2-window.innerHeight/2;
      el.style.transform=`translateY(${center*speed}px)`;
    });
    ticking=false;
  }
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(update);ticking=true;}},{passive:true});
  update();
}

/* Card spotlight */
function initCardSpotlight() {
  document.querySelectorAll('.card-spotlight').forEach(card=>{
    card.addEventListener('mousemove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--mx',(e.clientX-r.left)+'px');
      card.style.setProperty('--my',(e.clientY-r.top)+'px');
    });
  });
}

/* Counter */
function animateCounter(el,to,suffix){
  const dur=1800,start=performance.now();
  (function step(now){
    const p=Math.min((now-start)/dur,1);
    const ease=1-Math.pow(1-p,3);
    el.textContent=Math.round(ease*to)+suffix;
    if(p<1) requestAnimationFrame(step);
  })(performance.now());
}
function initCounters(){
  const els=document.querySelectorAll('[data-counter]');
  if(!els.length) return;
  const io=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){animateCounter(e.target,+e.target.dataset.counter,e.target.dataset.suffix||'');io.unobserve(e.target);}});
  },{threshold:0.5});
  els.forEach(el=>io.observe(el));
}

/* Logo build */
function initLogoBuild(){
  const layers=document.querySelectorAll('.logo-layer');
  if(!layers.length) return;
  const PHASE=3000;
  let current=0,started=false;
  function show(i){layers.forEach((l,idx)=>l.classList.toggle('active',idx===i));}
  function cycle(){show(current);setTimeout(()=>{current=(current+1)%layers.length;cycle();},PHASE);}
  const stage=document.getElementById('logo-stage');
  if(!stage) return;
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!started){started=true;cycle();io.disconnect();}},{threshold:0.3});
  io.observe(stage);
}

/* Split text chars */
function initSplitText(){
  document.querySelectorAll('[data-split]').forEach(el=>{
    const text=el.textContent.trim();
    const type=el.dataset.split;
    const delay=parseFloat(el.dataset.splitDelay)||30;
    el.innerHTML='';
    const units=type==='words'?text.split(' '):text.split('');
    units.forEach((u,i)=>{
      const span=document.createElement('span');
      span.style.cssText=`display:inline-block;opacity:0;transform:translateY(28px);transition:opacity .5s ${EXPO},transform .5s ${EXPO};transition-delay:${i*delay}ms`;
      span.textContent=u===' '?'\u00A0':u;
      if(type==='words') span.innerHTML+='\u00A0';
      el.appendChild(span);
    });
    const io=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){
        el.querySelectorAll('span').forEach(s=>{s.style.opacity='1';s.style.transform='none';s.style.filter='none';});
        io.disconnect();
      }
    },{threshold:0.3});
    io.observe(el);
  });
}

/* Progress line */
function initProgressLine(){
  const bar=document.createElement('div');
  bar.style.cssText='position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,#c0001a,#ff3355);z-index:9999;width:100%;transform:scaleX(0);transform-origin:left;pointer-events:none;border-radius:0 2px 2px 0';
  document.body.appendChild(bar);
  let pedido=false;
  window.addEventListener('scroll',()=>{
    if(pedido) return; pedido=true;
    requestAnimationFrame(()=>{pedido=false;const max=document.documentElement.scrollHeight-window.innerHeight;bar.style.transform=`scaleX(${max>0?window.scrollY/max:0})`;});
  },{passive:true});
}

/* Magnetic buttons */
function initMagnetic(){
  if(window.matchMedia('(pointer:coarse)').matches) return;
  document.querySelectorAll('[data-magnetic]').forEach(el=>{
    el.addEventListener('mousemove',e=>{
      const r=el.getBoundingClientRect();
      const x=(e.clientX-r.left-r.width/2)*.22;
      const y=(e.clientY-r.top-r.height/2)*.22;
      el.style.transition='transform .15s ease';
      el.style.transform=`translate(${x}px,${y}px)`;
    });
    el.addEventListener('mouseleave',()=>{
      el.style.transition='transform .5s cubic-bezier(0.34,1.56,0.64,1)';
      el.style.transform='';
    });
  });
}

/* Footer year */
function initFooterYear(){
  const el=document.getElementById('footer-year');
  if(el) el.textContent=`© ${new Date().getFullYear()} Dayall. Todos os direitos reservados.`;
}

/* Boot */
document.addEventListener('DOMContentLoaded',()=>{
  applyTheme();
  initNav();
  initStagger();
  initScrollAnimations();
  initParallax();
  initCardSpotlight();
  initCounters();
  initLogoBuild();
  initSplitText();
  initProgressLine();
  initMagnetic();
  initFooterYear();
});
