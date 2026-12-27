(() => {
'use strict';
const { $, $$, make, icon } = Malencholy;
// Additional entries that are described in the guide only.
const guideCommands=[
  ['vanity set','docs','Set the vanity substring to monitor'],
  ['vanity role add','docs','Add a vanity reward role'],
  ['vanity role remove','docs','Remove a vanity reward role'],
  ['vanity role list','docs','View all roles currently being rewarded']
];

$$('dialog').forEach(dialog=>{
  $('[data-close]',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(location.search) history.replaceState(null,'',location.pathname);
    if(document.activeElement===document.body) $('.entry',list)?.focus({preventScroll:true});
  });
});
/* Command directory. The full catalog is local. Only one page is in the DOM. */
const categories={"primary": "Primary", "moderation": "Moderation", "utility": "Utility", "antiraid": "Antiraid", "autorole": "Autorole", "reaction": "Reaction", "levels": "Levels", "antinuke": "Antinuke", "logging": "Logging", "giveaways": "Giveaways", "starboard": "Starboard", "clownboard": "Clownboard", "lastfm": "Last.fm", "economy": "Economy", "voicemaster": "VoiceMaster", "fun": "Fun", "roblox": "Roblox", "roleplay": "Roleplay", "socials": "Socials"};
const commands=commandData;
const commandsByName=new Map(commands.map(row=>[row[0],row]));
const query=$('#query'), category=$('#category'), list=$('#list'), page=$('#page');
const normalize=value=>value.toLowerCase().trim().replace(/^,+\s*/,'').replace(/[\s_-]+/g,' ');
const featured=['antiraid','welcome','voicemaster','levels','createembed','daily','roblox link','lastfm toptracks'];
const directory=commands.map((row,i)=>({
  row, name:normalize(row[0]), text:normalize(row[2]), order:featured.includes(row[0])?featured.indexOf(row[0]):i+featured.length
}));
const limit=8;
let results=[], index=0, active='', feedbackTimer, copyTimer;
function showCommand(name){
  const cmd=commandsByName.get(name);
  if(!cmd) return;
  active=','+name;
  $('#cmdCat').textContent=categories[cmd[1]];
  $('#cmdName').textContent=active;
  $('#cmdDesc').textContent=cmd[2];
  $('#args').replaceChildren(...cmd[3].split('|').map(arg=>make('code',arg.trim())));
  $('#perms').textContent=cmd[4];
  $('.notice').textContent='';
  $('#copyCmd').replaceChildren(icon('copy'),'Copy to clipboard');
  clearTimeout(copyTimer);
  $('#command').showModal();
  $('#command').scrollTop=0;
}
async function copyCommand(value,btn){
  let copied=false;
  try{await navigator.clipboard.writeText(value);copied=true}
  catch{
    const temp=make('textarea');
    temp.value=value;
    temp.setAttribute('readonly','');
    temp.style.cssText='position:fixed;opacity:0;top:1px;left:1px;font-size:16px';
    ($('#command').open?$('#command'):document.body).append(temp);
    temp.select();
    try{copied=document.execCommand('copy')}catch{}
    temp.remove();
    btn.focus({preventScroll:true});
  }
  if(!copied){
    if(!commandsByName.has(value.slice(1))){
      location.href='docs.html#vanity-roles';return;
    }
    if(!$('#command').open)showCommand(value.slice(1));
    $('.notice').textContent='Highlight the command name to copy it manually.';
    return;
  }
  if(btn.id==='copyCmd'){
    clearTimeout(copyTimer);
    btn.replaceChildren(icon('check'),'Copied');
    $('.notice').textContent='Copied '+value;
    copyTimer=setTimeout(()=>{btn.replaceChildren(icon('copy'),'Copy to clipboard');$('.notice').textContent=''},2200);
  }else{
    btn.replaceChildren(icon('check'));
    setTimeout(()=>btn.replaceChildren(icon('copy')),1800);
    $('#toast').textContent='Copied '+value;
    $('#toast').classList.add('on');
    clearTimeout(feedbackTimer);
    feedbackTimer=setTimeout(()=>$('#toast').classList.remove('on'),1800);
  }
}
$('#copyCmd').addEventListener('click',e=>copyCommand(active,e.currentTarget));
function rowElement({row:[name,cat,description]}, order){
  const guide=cat==='docs';
  const el=make('div',null,guide?'command-row docrow':'command-row');
  el.style.setProperty('--order', order);
  const button=make('button',null,'entry');
  button.type='button';
  if(!guide) button.setAttribute('aria-haspopup','dialog');
  button.append(make('code',','+name),make('span',description),make('small',guide?'Docs':categories[cat]));
  button.addEventListener('click',()=>{
    if(guide){location.href='docs.html#vanity-roles'}
    else showCommand(name);
  });
  const copy=make('button',null,'iconbtn');
  copy.type='button';
  copy.title='Copy ,'+name;
  copy.setAttribute('aria-label',copy.title);
  copy.append(icon('copy'));
  copy.addEventListener('click',()=>copyCommand(','+name,copy));
  el.append(button,copy);
  return el;
}
function showPage(number,move=false){
  const pages=Math.ceil(results.length/limit);
  index=Math.max(0,Math.min(pages-1,number));
  const start=index*limit, end=Math.min(start+limit,results.length);
  $('#count').textContent=!results.length?'0 commands':results.length===1?'1 command':(start+1)+'–'+end+' of '+results.length+' commands';
  list.replaceChildren(...results.slice(start,end).map(rowElement));
  if(!results.length){
    const box=make('div',null,'empty');
    const reset=make('button','Reset search','btn dark');
    reset.type='button';
    reset.addEventListener('click',()=>{
      category.value='all';query.value='';apply();query.focus();
    });
    box.append(make('p','Nothing matched your search.'),reset);
    list.append(box);
  }
  $('#pager').hidden=pages<=1;
  $('#prev').disabled=index===0;
  $('#next').disabled=index+1>=pages;
  page.value=String(index);
  $('#total').textContent='of '+pages;
  if(move){
    $('.results-info').scrollIntoView({block:'start'});
    $('.entry',list)?.focus({preventScroll:true});
  }
}
function apply(){
  const input=normalize(query.value),cat=category.value;
  const needle=input==='vanity roles'?'vanity role':input.replace(/^an (admin|whitelist|config|list)$/,'antinuke $1').replace(/^ce$/,'createembed');
  const score=item=>item.name===needle?0:item.name.startsWith(needle)?1:item.name.includes(needle)?2:3;
  results=directory.filter(item=>(cat==='all'||item.row[1]===cat)&&(!needle||item.name.includes(needle)||item.text.includes(needle)||normalize(categories[item.row[1]])===needle));
  if(cat==='all' && (needle.startsWith('van')||needle==='role')){
    for(const row of guideCommands){
      if(row[0].includes(needle))results.push({row,name:row[0]});
    }
  }
  if(needle)results.sort((a,b)=>score(a)-score(b));
  else if(cat==='all')results.sort((a,b)=>a.order-b.order);
  const count=Math.ceil(results.length/limit);
  page.replaceChildren(...Array.from({length:count},(_,i)=>new Option(String(i+1),String(i))));
  $$('[data-cat]').forEach(el=>el.setAttribute('aria-pressed',String(cat===el.dataset.cat)));
  if(cat==='all')$('.quick').scrollLeft=0;
  showPage(0);
}
query.addEventListener('input',apply);
category.addEventListener('change',apply);
$$('[data-cat]').forEach(b=>b.addEventListener('click',()=>{
  category.value=b.dataset.cat;
  query.value='';
  apply();
}));
$('#prev').addEventListener('click',()=>showPage(index-1,true));
$('#next').addEventListener('click',()=>showPage(index+1,true));
page.addEventListener('change',()=>showPage(Number(page.value),true));
const requested = new URLSearchParams(location.search).get('command');
if(commandsByName.has(requested)) query.value=requested;
apply();
if(commandsByName.has(requested)) showCommand(requested);
document.addEventListener('keydown',e=>{
  if($('dialog[open]'))return;
  if(e.key==='Escape'){
    if(e.target===query && query.value){e.preventDefault();query.value='';apply()}
  }else if(e.key==='/' && !e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.matches('input,textarea,select,[contenteditable]')){
    e.preventDefault();
    query.focus({preventScroll:true});
    $('#commands').scrollIntoView({block:'start'});
  }
});
})();
