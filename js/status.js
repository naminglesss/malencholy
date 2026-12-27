(() => {
'use strict';
const { $, make } = Malencholy;
const number = n => Number.isSafeInteger(n) && n >= 0 ? n.toLocaleString() : '—';
const clock = date => new Date(date).toLocaleString(undefined, {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
function duration(seconds){
  if(!Number.isSafeInteger(seconds) || seconds < 0) return '—';
  if(seconds < 60) return '<1 min';
  return [[Math.floor(seconds/86400),'d'],[Math.floor(seconds/3600)%24,'h'],[Math.floor(seconds/60)%60,'m']]
    .filter(([value]) => value).map(([value,unit]) => value+unit).join(' ');
}
function render(row){
  const age = Date.now() - row.checkedAt;
  if(!Number.isFinite(age) || age < -120000) throw Error();
  const stale = age > 15*60000;
  const online = row.status === 'operational';
  const latency = number(row.latency);
  $('#statusText').textContent = stale ? 'Waiting for a fresh reading' :
    online ? 'Connected to Discord' : row.status === 'disconnected' ? 'Disconnected from Discord' : 'Bot status unavailable';
  $('#checked').textContent = 'Checked '+clock(row.checkedAt)+(stale ? ' · This reading has expired.' :
    row.status === 'unreachable' ? ' · The monitor couldn’t reach the bot.' : '');
  $('#overview').hidden = !online;
  if(!online) return;
  $('#readingTitle').textContent = stale ? 'Last known readings' : 'Latest readings';
  $('#timeUp').textContent = duration(row.uptimeSeconds);
  $('#latency').textContent = latency === '—' ? latency : latency+' ms';
  $('#servers').textContent = number(row.servers);
  $('#users').textContent = number(row.users);
  $('#shards').replaceChildren(make('p','Shard '+number(row.id)+' · '+(stale ? 'Last seen ' : 'Connected at ')+clock(row.checkedAt)));
}
const api = 'https://api.github.com/repos/naminglesss/malencholy/actions/';
let request, timer, previous;
async function get(path, signal){
  const response = await fetch(api+path,{signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok) throw Error();
  return response.json();
}
async function latest(signal){
  const runs = await get('workflows/status.yml/runs?status=success&per_page=10&checked='+Math.floor(Date.now()/30000),signal);
  const run = runs.workflow_runs.find(r => (!r.head_branch || r.head_branch === 'main') && ['workflow_dispatch','schedule','push'].includes(r.event));
  if(!Number.isSafeInteger(run?.id)) throw Error();
  if(previous?.run === run.id && previous.attempt === run.run_attempt) return previous;
  const data = await get('runs/'+run.id+'/jobs',signal);
  const job = data.jobs.find(j => j.conclusion==='success' && j.name.startsWith('Status '));
  if(!job || !/^Status [0-9]{10} (operational|disconnected|unreachable)(?: (?:[0-9]+|-)){5}$/.test(job.name)) throw Error();
  const [,timestamp,status,...metrics] = job.name.split(' ');
  const [id,uptimeSeconds,latency,servers,users] = metrics.map(Number);
  return {run:run.id,attempt:run.run_attempt,checkedAt:Number(timestamp)*1000,status,id,uptimeSeconds,latency,servers,users};
}
function stop(){
  clearTimeout(timer);
  request?.abort();
  request=null;
}
async function check(){
  stop();
  const task = request = new AbortController();
  const expiry = setTimeout(()=>task.abort(),12000);
  $('#refresh').disabled=true;
  try {
    const row = await latest(task.signal);
    if(request!==task) return;
    render(row);
    previous=row;
  } catch {
    if(request!==task) return;
    if(previous) render(previous);
    else $('#overview').hidden=true;
    $('#statusText').textContent='Couldn’t refresh status';
    $('#checked').textContent=previous ? 'Last reading from '+clock(previous.checkedAt) : 'No reading available. Please try again later.';
    if(previous) $('#readingTitle').textContent='Last known readings';
  } finally {
    clearTimeout(expiry);
    if(request===task){
      $('#refresh').disabled=false;
      timer=setTimeout(check,300000);
    }
  }
}
$('#refresh').addEventListener('click',check);
addEventListener('pagehide',stop);
addEventListener('pageshow',e=>{if(e.persisted && !document.hidden) check()});
document.addEventListener('visibilitychange',()=>document.hidden ? stop() : check());
if(!document.hidden) check();
})();
