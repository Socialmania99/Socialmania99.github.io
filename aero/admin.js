import {libraryModel} from '../knowledge.js?v=studio3';
const $=id=>document.getElementById(id),board=$('board'),login=$('login'),status=$('status');
let key='',timer,version=0;
function node(tag,text='',cls=''){const x=document.createElement(tag);x.textContent=text;x.className=cls;return x}
function button(text,fn,primary=false){const x=node('button',text,primary?'primary':'');x.onclick=async()=>{x.disabled=true;const v=version;try{await fn()}catch(e){if(v===version){status.textContent=e.message;status.scrollIntoView()}}finally{x.disabled=false}};return x}
function input(parent,label,val,type='checkbox'){
 const l=node('label'),i=node('input');i.type=type;
 if(type==='checkbox')i.checked=val;else i.value=val;
 l.append(i,label);parent.append(l);return i
}
function section(title,note,id){
 const box=node('section');box.id=id;box.append(node('h2',title),node('p',note));return box
}
function lock(){version++;key='';clearTimeout(timer);board.replaceChildren();login.reset();login.hidden=false;$('lock').hidden=true;status.textContent=''}
function touch(){clearTimeout(timer);if(key)timer=setTimeout(lock,300000)}
$('lock').onclick=lock;document.onvisibilitychange=()=>{if(document.hidden)lock()};window.onpagehide=lock;
for(const ev of ['pointerdown','keydown','scroll'])document.addEventListener(ev,touch,true);
async function api(mode,data={}){
 const v=version;
 const r=await fetch('https://socialmania99-aero.socialmania99.workers.dev/v1/admin',{method:'POST',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(24000),headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({mode,...data})});
 const d=await r.json();if(v!==version||!key)throw Error('Session locked');
 if(!r.ok)throw Error(d.error==='changed'?'Policy changed. Reload and sign in again.':'Request failed · '+(d.error||r.status));
 return d
}
login.onsubmit=async e=>{
 e.preventDefault();lockKey()
};
async function lockKey(){
 const v=++version;key=$('key').value.trim();login.reset();touch();status.textContent='Checking access…';
 try{await refresh()}catch(e){if(v===version){lock();status.textContent=e.message}}
}
async function refresh(note=''){
 const data=await api('dashboard');login.hidden=true;$('lock').hidden=false;board.replaceChildren();status.textContent=note;window.scrollTo(0,0);
 const {cfg,stats:s,today:t}=data;
 const nav=node('nav'),cards=node('div','','stats');
 for(const [label,url] of [['Connections','#connections'],['Access','#access'],['Members','#members'],['Evaluation','#evaluation'],['Audit','#audit'],['Training & feedback ↗','owner.html'],['Studio ↗','aero/']]){
  const a=node('a',label);a.href=url.startsWith('#')?'aero/admin.html'+url:url;nav.append(a)
 }
 board.append(node('h1','Studio operations'),nav,cards);
 const checks=section('Connections','Check provider access and monthly INR prices without generating media or creating charges.','connections');
 const details=node('div','','stats');
 details.setAttribute('aria-live','polite');
 checks.append(button('Check connections',async()=>{
  details.textContent='Checking…';
  try{
   const {results}=await api('connections');
   details.replaceChildren();
   for(const [label,value] of Object.entries(results)){
    const card=node('article',label);
    card.append(node('p',value));details.append(card)
   }
  }catch(e){details.textContent='Check the Phase 4M Worker deployment and admin session.';throw e}
 }),details);
 board.append(checks);
 for(const [name,value] of [['Studio accounts',s.visitors],['Trials started',s.trials],['Credits today',t.cost+' / '+cfg.budget],['Video attempts today',t.media+' / '+cfg.media],['Completed requests',s.completed],['Failed requests',s.failed],['Reported chat cost','$'+s.usd.toFixed(3)],['Gross charges','₹'+(s.billed/100).toFixed(2)]]){
  const x=node('article',name);x.append(node('strong',String(value)));cards.append(x)
 }
 board.append(node('p','UTC day · All-time Studio totals include tests. Chat cost includes only reported OpenRouter usage. Gross captured subscription events exclude deductions and refunds.'));
 const group=node('div','','grid'),a=section('Service access','Revision '+cfg.revision+' · Advanced services are '+(cfg.enabled?'enabled':'paused')+'. Basic chat and basic images follow Worker limits.','access');
 const enabled=input(a,'Enable advanced services and checkout',cfg.enabled),trial=input(a,'Allow new seven-day trials',cfg.trial);
 const pilot=input(a,'Limit advanced access to invited members',cfg.pilot);
 const budget=input(a,'Daily credit budget · 0–100,000',cfg.budget,'number'),media=input(a,'Daily video attempts · 0–250',cfg.media,'number');
 a.append(node('h3','Provider settings'));
 const toggles={};
 for(const [k,text] of Object.entries({video:'fal · Basic video',cinema:'fal · Premium video',image:'fal · FLUX Dev',speech:'OpenAI · Speech',transcribe:'OpenAI · Transcription',semantic:'Workers AI · Semantic ranking'}))toggles[k]=input(a,text+(data.connected[k]?'':' · key missing'),cfg.features.includes(k));
 a.append(node('p','Razorpay · '+(data.payment||'off')+' · '+data.plans.filter(x=>x.enabled).map(x=>x.id).join(', ')));
 const b=section('Model catalog',data.catalogError?'Catalog unavailable. Existing selections retained.':data.router?'Choose up to 48 tested models. Prices are USD per million input / output tokens.':'Add OPENROUTER_API_KEY to load models.','catalog');
 const search=node('input'),list=node('div','','list'),picked=new Set(cfg.models),count=node('p');search.type='search';search.placeholder='Search by model or provider';b.append(search,list,count);
 function draw(){
  list.replaceChildren();
  for(const m of data.catalog.filter(m=>(m.id+' '+m.name).toLowerCase().includes(search.value.toLowerCase()))){
   const i=input(list,m.id+' · $'+m.p.toFixed(2)+' / $'+m.c.toFixed(2),picked.has(m.id));
   i.onchange=()=>{if(i.checked)picked.add(m.id);else picked.delete(m.id);count.textContent=picked.size+' selected'}
  }
  count.textContent=picked.size+' selected'
 }
 search.oninput=draw;draw();
 b.append(button('Clear selection',()=>{picked.clear();draw()}),node('p','Keys indicate configuration only. Test each provider before opening access. Changes apply immediately after saving.'));
 const save=async pause=>{
  if(!pause&&!confirm('Apply these limits and model choices to all Studio accounts?'))return;
  await api('configure',pause?{...cfg,enabled:false}:{revision:cfg.revision,pilot:pilot.checked,enabled:enabled.checked,trial:trial.checked,budget:budget.valueAsNumber,media:media.valueAsNumber,features:['basic',...Object.keys(toggles).filter(k=>toggles[k].checked)],models:[...picked]});
  await refresh('Access policy saved.')
 };
 const actions=node('div','','row');actions.append(button('Save policy',()=>save(false),true),button('Pause advanced services',()=>save(true)));b.append(actions);
 group.append(a,b);board.append(group);
 const members=section('Members','Match the support ID in Usage & plans. Bonus increases the active allowance and persists across cycles until reset. Pausing blocks new metered requests. Subscriptions continue until cancelled.','members');
 function page(d){
  for(const u of d.users){
   const row=node('details');row.append(node('summary',u.id.slice(0,12)+' · '+u.plan+' · '+u.remaining+' credits · '+(u.billing?.state||'no subscription')+(u.blocked?' · paused':'')),node('p',u.id));
   const invited=input(row,'Invite to pilot and allow test checkout',u.invited);
   const bonus=input(row,'Bonus credits · 0–10,000',u.bonus,'number'),blocked=input(row,'Pause account',u.blocked);
   row.append(button('Apply to member',async()=>{await api('manage',{uid:u.id,invited:invited.checked,bonus:bonus.valueAsNumber,blocked:blocked.checked});await refresh('Member updated.')}));members.append(row)
  }
  if(d.more){const more=button('Next 50',async()=>{page(await api('dashboard',{cursor:d.users.at(-1).id}));more.remove()});members.append(more)}
 }
 page(data);board.append(members);
 const evaluation=section('Knowledge evaluation','Replay published questions against the public library in this browser. Review mismatches in Training & feedback. This checks retrieval, not factual accuracy.','evaluation'),output=node('div','','list');
 evaluation.append(button('Evaluate published lessons',async()=>{
  const db=libraryModel();await db.open(false);if(db.publicError)throw Error('Website library unavailable');
  const seen=new Set();let n=0,ok=0,dups=0;output.replaceChildren();
  for(const source of db.all)for(const item of source.sections){
   if(!item.question||n>=1000)continue;
   db.focus('');n++;const q=item.question.trim().toLowerCase(),hit=db.search(item.question,{blocked:()=>false,neighbors:()=>[]});
   if(seen.has(q))dups++;seen.add(q);
   if(hit?.text?.trim()===item.text.trim())ok++;else output.append(node('p',source.title+' · '+item.question+' → '+(hit?.text||'No match')))
  }
  output.prepend(node('h3',ok+' / '+n+' exact answers · '+dups+' repeat questions · '+db.all.length+' sources'))
 }),output);
 const audit=section('Activity','Recent owner changes and all-time completions by model.','audit');
 for(const item of data.audit)audit.append(node('p',new Date(item.time).toLocaleString()+' · '+item.action));
 for(const [id,n] of Object.entries(s.models))audit.append(node('p',id+' · '+n));
 board.append(evaluation,audit)
}
