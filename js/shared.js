const Malencholy = (() => {
'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const make = (tag, value, cls) => {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (cls) node.className = cls;
  return node;
};
const icon = name => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  svg.append(use);
  return svg;
};
const motion = matchMedia('(prefers-reduced-motion: reduce)');

/* A static star field. Only the three shooting stars and a few glints move. */
const sky = $('#stars');
function drawSky(){
  const width=sky.clientWidth, height=sky.clientHeight;
  const ratio=Math.min(2,devicePixelRatio || 1);
  const w=Math.round(width*ratio), h=Math.round(height*ratio);
  if(!w || !h || sky.width===w && sky.height===h) return;
  sky.width=w;
  sky.height=h;
  const ctx=sky.getContext('2d');
  if(!ctx) return;
  ctx.scale(ratio,ratio);
  let state=817;
  const random=()=>((state=Math.imul(48271,state)>>>0)/4294967296);
  const dots=Math.round(width*height/1010);
  for(let i=0;i<dots;i++){
    const x=random()*width, y=random()*height;
    const r=.22 + Math.pow(random(),4)*.97;
    const backdrop = width<=816 ? y<height*.5 : x<width*.46 && x>width*.06 && y<height*.83 && y>height*.25;
    ctx.globalAlpha=(.23+random()*.71)*(backdrop ? .52 : 1);
    ctx.fillStyle='#ffffff';
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
    if(r>1.05 && !backdrop){
      const aura=ctx.createRadialGradient(x,y,0,x,y,r*5);
      aura.addColorStop(0,'rgba(255,255,255,.35)');
      aura.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=aura;
      ctx.fillRect(x-r*5,y-r*5,r*10,r*10);
    }
  }
}
drawSky();
if ('ResizeObserver' in window) new ResizeObserver(drawSky).observe(sky);
else addEventListener('resize',drawSky);
const header=$('.header'), menu=$('.hamburger');
function setMenu(on){
  header.classList.toggle('open',on);
  menu.setAttribute('aria-expanded',String(on));
  menu.setAttribute('aria-label',on?'Close menu':'Open menu');
}
menu.addEventListener('click',e=>{
  setMenu(!header.classList.contains('open'));
  if(!e.detail && header.classList.contains('open')) $('#navigation a').focus();
});
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))setMenu(false)});
const compact=matchMedia('(max-width:51rem)');
compact.addEventListener('change',()=>setMenu(false));

function syncHeader(){
  header.classList.toggle('scrolled',scrollY>15);
}
syncHeader();
addEventListener('scroll',syncHeader,{passive:true});
addEventListener('pageshow',()=>{setMenu(false);syncHeader()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')){
    setMenu(false);
    menu.focus();
  }
});
if ('IntersectionObserver' in window) {
  const observer=new IntersectionObserver(items=>{
    items.forEach(({target,isIntersecting})=>{
      if(isIntersecting){target.classList.add('in');observer.unobserve(target)}
    });
  },{rootMargin:'0px 0px 40px 0px'});
  if (!motion.matches) $$('.reveal').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight){
      el.classList.add('ready');
      observer.observe(el);
    }
  });

}

return { $, $$, make, icon, motion };
})();
