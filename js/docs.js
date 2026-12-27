(() => {
'use strict';
const { $, $$ } = Malencholy;
const topic=$('#topic');
function showTopic(n){
  topic.value=String(n);
  $$('[data-page]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.page===topic.value)));
  $$('.docpage').forEach((el,i)=>el.hidden=i!==Number(n));
  if($('#docs').getBoundingClientRect().top < 0) $('.docs-grid').scrollIntoView({block:'start'});
}

const topics=['introduction','customization','antinuke','variables','vanity-roles'];
const legacy={'customization-overview':1,'customization-antinuke':2,'scripting-variables':3,'roles-vanity':4};
function openBookmark(){
  const key = location.hash.slice(1).replace(/^panel-/,'');
  const i = Object.hasOwn(legacy,key) ? legacy[key] : topics.indexOf(key);
  showTopic(i<0?0:i);
}
function selectTopic(n){
  const name=topics[Number(n)];
  if(name && location.hash!=='#'+name) location.hash=name;
  else showTopic(n);
}
$$('[data-page]').forEach(btn=>btn.addEventListener('click',()=>selectTopic(btn.dataset.page)));
topic.addEventListener('change',()=>selectTopic(topic.value));
addEventListener('hashchange',openBookmark);
openBookmark();
$('#vartype').addEventListener('change',e=>{
  $$('[data-vargroup]').forEach(group=>group.hidden=group.dataset.vargroup!==e.target.value);
});
})();
