(() => {
'use strict';
const { $$, motion } = Malencholy;
if(matchMedia('(hover:hover) and (pointer:fine)').matches && !motion.matches){
  $$('.feature').forEach(card=>{
    card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--x',(e.clientX-r.left)+'px');
      card.style.setProperty('--y',(e.clientY-r.top)+'px');
    });
  });
}

const previews=$$('[data-spot]');
previews.forEach((button,n)=>button.addEventListener('click',()=>{
  previews.forEach((choice,i)=>{
    choice.setAttribute('aria-pressed',String(i===n));
    document.getElementById('show'+i).hidden=i!==n;
  });
}));
})();
