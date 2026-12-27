(() => {
'use strict';
const { $, make } = Malencholy;
const endpoint='https://corsproxy.io/?url=http://51.222.117.195:25603/status';
let request=null, timer=0;
function stopStatus(){
  clearTimeout(timer);
  request?.abort();
  request=null;
}
function showStatus(rows){
  const numeric=(key,avg=false)=>{
    if(rows.some(r=>!Number.isFinite(r[key])||r[key]<0))return '—';
    const sum=rows.reduce((n,r)=>n+r[key],0);
    return avg?Math.round(sum/rows.length)+' ms':sum.toLocaleString();
  };
  $('#statusText').textContent=rows.every(r=>r.status==='operational')?'All shards are responding normally':'Some shards are having trouble';
  $('#checked').textContent='Updated at '+new Date().toLocaleTimeString();
  $('#timeUp').textContent=rows[0].uptime??'—';
  $('#latency').textContent=numeric('latency',true);
  $('#servers').textContent=numeric('servers');
  $('#users').textContent=numeric('users');
  $('#shards').replaceChildren(...rows.map((r,i)=>make('p','Shard '+(r.id??i)+' · '+r.status+' · '+(Number.isFinite(r.latency)?r.latency+' ms':'—')+' · '+(r.servers??'—')+' servers · '+(r.uptime??'—'))));
  $('#overview').hidden=false;
}
async function checkStatus(){
  stopStatus();
  const task=new AbortController();
  request=task;
  const expiry=setTimeout(()=>task.abort(),8000);
  $('#refresh').disabled=true;
  $('#statusText').textContent='Contacting Malencholy…';
  $('#checked').textContent='';
  $('#overview').hidden=$('#published').hidden=true;
  try{
    const response=await fetch(endpoint,{signal:task.signal,cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit'});
    if(!response.ok) throw Error();
    const data=await response.json(),rows=Array.isArray(data)?data:[data];
    if(!rows.length||!rows.every(r=>r&&typeof r.status==='string'&&r.status))throw Error();
    if(task===request)showStatus(rows);
  }catch{
    if(task===request){
      $('#published').hidden=false;
      $('#statusText').textContent='Live readings unavailable';
      $('#checked').textContent='The status service didn’t respond. Last attempt at '+new Date().toLocaleTimeString()+'.';
    }
  }finally{
    clearTimeout(expiry);
    if(task===request){
      $('#refresh').disabled=false;
      timer=setTimeout(checkStatus,60000);
    }
  }
}
$('#refresh').addEventListener('click',checkStatus);

addEventListener('pagehide',stopStatus);
addEventListener('pageshow',e=>{if(e.persisted && !document.hidden) checkStatus()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) stopStatus();
  else checkStatus();
});
if(!document.hidden) checkStatus();
})();
