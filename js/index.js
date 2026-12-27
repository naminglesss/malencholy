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
