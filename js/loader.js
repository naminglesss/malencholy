// Run before the first paint. A second page in this tab opens immediately.
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash || location.search) return;
  try {
    if (sessionStorage.getItem('malencholy-intro')) return;
    sessionStorage.setItem('malencholy-intro','seen');
  } catch { return; }
  root.classList.add('arriving');
  const start = performance.now();
  let showing = true;
  function reveal(){
    if(!showing) return;
    showing = false;
    root.classList.add('ready-to-show');
    setTimeout(()=>{
      root.classList.remove('arriving','ready-to-show');
      document.querySelector('.eclipse')?.remove();
    },380);
  }
  addEventListener('load',()=>setTimeout(reveal,Math.max(0,820-performance.now()+start)),{once:true});
  addEventListener('keydown',reveal,{once:true});
  addEventListener('pointerdown',reveal,{once:true});
  setTimeout(reveal,2200);
})();
