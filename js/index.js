(() => {
'use strict';
/* Keep bookmarked sections of the original homepage working. */
const pages = ['features','commands','faq','docs','status','privacy'];
function followBookmark(){
  const name = location.hash.slice(1);
  if(pages.includes(name)) location.replace(name+'.html');
}
followBookmark();
addEventListener('hashchange',followBookmark);
})();

// Subtle parallax follows a fine pointer only while the pointer moves.
(() => {
  const scene = document.querySelector('.scene');
  const hero = document.querySelector('.hero');
  const enabled = matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)');
  if (!scene || !hero) return;
  hero.addEventListener('pointermove', event => {
    if (!enabled.matches) return;
    const box=hero.getBoundingClientRect();
    scene.style.setProperty('--mx', ((event.clientX-box.left)/box.width-.5)*18+'px');
    scene.style.setProperty('--my', ((event.clientY-box.top)/box.height-.5)*13+'px');
  });
  const reset = () => {scene.style.removeProperty('--mx');scene.style.removeProperty('--my')};
  hero.addEventListener('pointerleave', reset);
  enabled.addEventListener('change', reset);
})();
