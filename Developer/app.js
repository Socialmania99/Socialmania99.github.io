import {formats,batch,inspect,append} from './research.js';
import {sha,normalize,index,pack,bytes,equal,loadPublic,status,validKey,store,publish,changes,repo,site,trusted} from './core.js';
import {icon as I,waves} from './visual.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,ic,style='',data='')=>`<button type="button" data-do="${id}" class="${style}" data-val="${esc(data)}">${ic?I(ic):''}${esc(label)}</button>`;
const tool=(id,label,ic,data='')=>`<button type="button" data-do="${id}" class="tool" title="${esc(label)}" aria-label="${esc(label)}" data-val="${esc(data)}">${I(ic)}</button>`;
const when=n=>new Date(n).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const modal=$('#modal'),root=$('#shell');
const pages={overview:'Overview',sources:'Source library',test:'Test answers',feedback:'Feedback inbox',quality:'Quality checks',review:'Review & publish',history:'Version history',settings:'Settings'};
const navLink=k=>`<a href="#${k}" ${k===page?'aria-current="page"':''}>${I(k)}${pages[k]}${k==='review'&&diff.length?' <span class="count">'+diff.length+'</span>':''}</a>`;
let page,db,draft,live,service={},committed='',diff=[],search,stale=false,toastTimer,locking=false,dirty=false,theme='dark',forceReload=false;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)root.classList.remove('open')});
let query='',kind='',topic='',tryQ='',answer;
const sources=()=>draft.list;
const parts=()=>sources().flatMap(s=>s.sections);
const changed=()=>!equal(draft.base,sources());
const uuid=()=>crypto.randomUUID();
const state=(base,hash,list=base)=>({base,hash,list,revision:uuid(),time:Date.now()});
const describe=(s)=>s.sections.length+(s.sections.length===1?' lesson':' lessons');
const textOf=s=>[s.title,s.kind,...s.sections.flatMap(x=>[x.question,x.text,x.label])].join(' ').toLowerCase();
const localHint=()=>db?'Saved in this browser':'Temporary workspace';
function toast(msg){const t=$('#toast');t.hidden=false;t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,4400)}
function message(msg){const f=$('#notice');if(!f)return toast(msg);f.textContent=msg;f.hidden=false;f.scrollIntoView({block:'nearest'})}
function show(title,html,wide=false){
 dirty=false;
 modal.className=wide?'wide':'';
 modal.innerHTML=`<div class="dialogTitle"><h2 id="modalTitle">${esc(title)}</h2>${tool('close','Close','close')}</div><div class="dialogBody">${html}<div id="notice" class="warn" role="alert" hidden></div></div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function close(force=false){if(force||!locking&&(!dirty||confirm('Discard unsaved edits?'))){dirty=false;modal.close();modal.replaceChildren();return true}}
modal.oncancel=e=>{e.preventDefault();close()};
window.onbeforeunload=e=>{if(dirty||locking){e.preventDefault();e.returnValue=true}};
function go(route){if(page===route)render();else location.hash=route}
window.onhashchange=()=>{if(!modal.open||close()){window.scrollTo(0,0);render()}else history.replaceState(null,'','#'+page)};
function backup(list,name='aero-studio-draft.json'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(pack(list),null,2)+'\n'],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
async function next(s,action){
 const find=await index(s.list);
 if(db)await db.save(draft,s,action);
 draft=s;search=find;answer=null;tryQ='';query=kind=topic='';
}
async function save(rows,action,route='sources'){
 await next({...state(draft.base,draft.hash,normalize(rows)),...(committed?{commit:committed,prior:draft.prior}:{})},action);
 close(true);go(route);toast(db?'Draft saved in this browser.':'Temporary edit. Download a copy before leaving.');
}
function banner(){
 let messages=[];
 if(!db)messages.push('Browser storage is unavailable. Download your draft before closing this tab.');
 if(!live)messages.push('The public library is unavailable. Your saved copy is open. Check your connection and refresh before publishing.');
 if(stale)messages.push('The website library changed. Download your draft, then open Settings to load the latest version before reapplying edits.');
 if(forceReload)messages.push('Another tab changed this workspace. Reload to continue.');
 if(committed)messages.push(`GitHub accepted the update. <a href="${repo}/commit/${committed}" target="_blank" rel="noopener">Commit ${committed.slice(0,8)} ↗</a> · Check the website after Pages updates. ${btn('reload','Refresh','refresh','text')}`);
 return messages.map(m=>'<div class="warn">'+m+'</div>').join('');
}
function render(){
 lockInbox();
 if(!draft)return;
 page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'overview';
 document.title=pages[page]+' · Aero Studio';
 diff=changes(draft.base,sources()).filter(r=>r.status!=='Unchanged');
 const ready=service.owner;
 root.innerHTML=`<aside><a class="brand" href="#overview"><img src="./assets/social-mania.webp" alt=""><div>Aero Studio<small>Socialmania99</small></div></a>
  <nav aria-label="Workspace"><small>Workspace</small>${['overview','sources','test'].map(navLink).join('')}
  <small>Management</small>${['quality','feedback','review','history'].map(navLink).join('')}</nav>
  <div class="bottom"><div class="connection"><b><i class="led ${ready?'on':''}"></i>${ready?'Worker connected':'Local workspace'}</b><span>${ready?'Owner key required to publish':'Export available'}</span></div>
  <nav>${navLink('settings')}<a href="./">${I('external')}Back to website</a></nav></div>
 </aside><button class="shade" data-do="menu" aria-label="Close menu"></button>
 <div class="body"><header><div class="crumb">${tool('menu','Menu','menu')}<span>Owner dashboard</span>${I('right',15)}<strong>${pages[page]}</strong></div>
 <div class="flex">${tool('theme','Switch appearance',theme==='dark'?'sun':'moon')}${btn('review',diff.length?'Review ('+diff.length+')':'Review & publish','upload','outline')}</div></header>
 <main>${banner()}<div id="content"></div></main></div>`;
 const content=$('#content');
 if(page==='overview')overview(content);
 if(page==='sources')library(content);
 if(page==='test'){content.innerHTML=head('Test answers','Check which passage Aero retrieves from this draft. No AI credits are used.')+testBox(false);showAnswer()}
 if(page==='feedback')inbox(content);
 if(page==='quality')quality(content);
 if(page==='review')review(content);
 if(page==='history')versions(content).catch(e=>toast(e.message));
 if(page==='settings')settings(content);
}
const head=(h,p,buttons='')=>`<div class="between heading"><div><h1>${h}</h1><p>${p}</p></div><div class="flex">${buttons}</div></div>`;
const actions=()=>btn('add','New source','add','primary')+btn('import','Import files','upload','outline');
function overview(c){
 const lessons=parts(),qa=lessons.filter(p=>p.question).length;
 const stats=[['sources','Sources',sources().length],['layers','Lessons',lessons.length],['feedback','Q&A pairs',qa],['edit','Pending changes',diff.length]];
 c.innerHTML=`<section class="hero"><canvas aria-hidden="true"></canvas><div class="bot" aria-hidden="true"><img src="./assets/aero.webp" alt=""></div>
 <div class="heroText"><div class="eyebrow">${I('spark',16)} AERO KNOWLEDGE</div><h1>Training overview</h1>
 <p>Manage what Aero knows and test answers before publishing.</p>
 <div class="flex">${actions()}</div></div></section>
 <div class="stats">${stats.map(([ic,label,n],i)=>`<button class="card stat" data-do="${['sources','sources','test','review'][i]}"><span class="tile t${i}">${I(ic,22)}</span><span><b>${n}</b>${label}</span></button>`).join('')}</div>
 <div class="pair"><section class="card"><div class="between panelTitle"><h2>Source library</h2><a href="#sources">View all ${I('arrow',15)}</a></div>
 <div id="rows">${rows(sources().slice(0,5))}</div></section>${testBox(true)}</div>`;
 waves($('canvas'));showAnswer();
}
function rows(list){
 if(!list.length)return '<div class="empty">No matching sources. Try another filter or add a new source.</div>';
 return list.map(s=>{
  const i=sources().indexOf(s),ic=({'Q&A':'feedback',JSON:'code',Note:'edit'})[s.kind]||'file',drafted=diff.some(d=>d.source===s);
  return `<div class="row"><button class="rowTitle" data-do="edit" data-val="${i}"><span class="tile t${ic==='code'?0:ic==='feedback'?1:2}">${I(ic)}</span><span>${esc(s.title)}<small>${esc(s.kind)} · ${describe(s)}</small></span></button><span class="pill ${drafted?'draft':''}">${drafted?'Draft':committed?'Sent':stale||!live?'Saved':'Published'}</span>
  ${tool('edit','Edit '+s.title,'edit',i)}${page==='sources'?tool('delete','Delete '+s.title,'trash',i):''}</div>`;
 }).join('');
}
function library(c){
 const select=(id,label,items,value)=>`<select id="${id}" aria-label="${label}"><option value="">${label}</option>${[...new Set(items)].sort().map(k=>`<option ${k===value?'selected':''}>${esc(k)}</option>`).join('')}</select>`;
 c.innerHTML=head('Source library','Organize lessons by topic, edit answers and add source material.',actions())+`<section class="card">
 <div class="filters"><label class="filter">${I('search')}<input id="query" type="search" aria-label="Search sources" placeholder="Search titles, questions or text" value="${esc(query)}"></label>
 ${select('kind','All formats',sources().map(s=>s.kind),kind)}
 ${select('topic','All topics',parts().map(p=>p.label),topic)}</div>
 <div id="rows"></div></section>`;
 const filter=()=>{query=$('#query').value;kind=$('#kind').value;topic=$('#topic').value;
 $('#rows').innerHTML=rows(sources().filter(s=>(!kind||s.kind===kind)&&(!topic||s.sections.some(l=>l.label===topic))&&textOf(s).includes(query.trim().toLowerCase())))};
 $('#query').oninput=$('#kind').onchange=$('#topic').onchange=filter;filter();
}
function testBox(short){
 return `<section class="card padded testing"><h2>${I('test',20)} ${short?'Test an answer':'Draft search'}</h2>
 ${short?'<p>Try a question against your current draft.</p>':''}
 <form id="lookup"><input type="search" id="question" placeholder="Ask a question…" aria-label="Test question" value="${esc(tryQ)}" required maxlength="1200"><button class="primary" aria-label="Find answer">${I('arrow')}</button></form>
 <div id="result" aria-live="polite"></div></section>`;
}
function showAnswer(){
 if(!$('#result'))return;
 const questions=parts().filter(s=>s.question);
 $('#result').innerHTML=answer?`<h3>${esc(answer.kind)}</h3><p class="copy">${esc(answer.text)}</p>${(answer.refs||[]).map(r=>btn('edit',r.title+' · '+r.label,'book','text',r.id.slice(7)+','+r.section)).join('')}${btn('clearTest','Try another','refresh','text')}`:
 `<small>${page==='overview'?'Suggested questions':'Saved questions'}</small>${questions.length?questions.slice(0,page==='overview'?3:1000).map(q=>btn('example',q.question,'right','example',q.question)).join(''):'<p>Add Q&A lessons to see suggestions here.</p>'}`;
 $('#lookup').onsubmit=e=>{e.preventDefault();tryQ=$('#question').value.trim();if(!tryQ)return;
 answer=search(tryQ)||{kind:'No matching passage',text:'Try a different phrase or add a lesson covering this question.'};showAnswer()};
}
let editing;
function edit(i=-1,n=0,initial=null){
 const row=initial||sources()[i]||{title:'',kind:'Q&A',sections:[{label:'General',text:''}]};
 editing={i,n,row:structuredClone(row)};
 show(i<0?'New source':'Edit source',`<form id="editor">
 <label>Source title<input id="title" maxlength="150" required placeholder="e.g. Copyit · Keyboard shortcuts" value="${esc(row.title)}"></label>
 <div class="between lessonTools"><select id="part" aria-label="Choose lesson"></select><div class="flex">${btn('more','Add lesson','add','outline')}${tool('less','Remove lesson','trash')}</div></div>
 <label>Topic or reference<input id="label" maxlength="80" required></label>
 <label>Question <span>Optional for notes</span><input id="prompt" maxlength="1200" placeholder="What would a visitor ask?"></label>
 <label>Answer or passage<textarea id="text" required rows="6" placeholder="Add the text Aero should use…"></textarea></label>
 <div class="between foot"><span>${esc(localHint())} · Draft only</span><div class="flex">${btn('close','Cancel',null,'text')}<button class="primary" type="submit">${I('check')}Save draft</button></div></div>
 </form>`,true);
 function part(){
  const {row:r,n}=editing,sec=r.sections[n];
  $('#part').innerHTML=r.sections.map((s,j)=>`<option value="${j}" ${j===n?'selected':''}>${j+1} / ${r.sections.length} · ${esc(s.label)}</option>`).join('');
  $('#label').value=sec.label;$('#prompt').value=sec.question||'';$('#text').value=sec.text;
  $('[data-do=less]').disabled=r.sections.length===1;
 }
 part();
 $('#editor').oninput=e=>{
  if(e.target.id==='part')return;
  const r=editing.row;dirty=true;r.title=$('#title').value;
  r.sections[editing.n]={label:$('#label').value,question:$('#prompt').value,text:$('#text').value};
 };
 $('#part').onchange=e=>{editing.n=Number(e.target.value);part()};
 $('[data-do=more]').onclick=()=>{editing.n=editing.row.sections.push({label:'General',text:''})-1;dirty=true;part();$('#label').select()};
 $('[data-do=less]').onclick=()=>{
  if(editing.row.sections.length<2||!confirm('Remove this lesson from the draft?'))return;
  editing.row.sections.splice(editing.n,1);editing.n=Math.max(0,editing.n-1);dirty=true;part();
 };
 $('#editor').onsubmit=async e=>{
  e.preventDefault();if(locking)return;
  const {row:r}=editing;
  if(!r.title.trim())return message('Enter a title.');
  const bad=r.sections.findIndex(s=>!s.label.trim()||!s.text.trim());
  if(bad>=0){editing.n=bad;part();return message('Complete the topic and answer for lesson '+(bad+1)+'.')}
  if(i<0)r.kind=r.sections.some(s=>s.question?.trim())?'Q&A':'Note';
  const list=sources().slice();if(i<0)list.unshift(r);else list[i]=r;
  locking=true;
  try{await save(list,(i<0?'Added ':'Edited ')+r.title)}catch(e){message(e.message)}finally{locking=false}
 };
}
function detail(s,open=false){
 return `<details ${open?'open':''}><summary>${esc(s.title)} · ${describe(s)}</summary>${s.sections.map(a=>`<article><small>${esc(a.label)}</small><b>${esc(a.question)}</b><p class="copy">${esc(a.text)}</p></article>`).join('')}</details>`;
}
function review(c){
 const block=inspect(sources()).filter(x=>x.block);
 const can=!block.length&&changed()&&!!live&&!stale&&!forceReload&&!committed;
 const allowed=can&&service.owner&&trusted;
 const intro=changed()?'Review every change. Publishing replaces the entire public file, including removals.':'Your draft matches the last saved website library.';
 c.innerHTML=head('Review & publish',intro,btn('backup','Download draft','download','outline'))+`<div class="pair"><section class="card padded">
 <h2>${diff.length} source changes</h2>
 ${diff.map(d=>`<div class="revision"><strong>${d.status}</strong>${d.previous?'<small>Before</small>'+detail(d.previous):''}${d.source?'<small>After</small>'+detail(d.source,true):''}</div>`).join('')}
 ${!diff.length?'<p>'+ (changed()?'Only the order has changed.':'Add or edit a source, then return here to review it.')+'</p>':''}
 <h3>Full outgoing library</h3>${sources().map(s=>detail(s)).join('')||'<div class="warn">This will remove every published source.</div>'}</section>
 <section class="card padded"><h2>${I('lock')}Owner publishing</h2>
 <p>${sources().length} sources · ${parts().length} lessons · ${(bytes(sources())/1000).toFixed(1)} / 700 KB</p>
 ${block.length?'<div class="warn">Resolve '+block.length+' blocking issues before publishing. <a href="#quality">Open quality checks</a></div>':''}
 <p>Only source titles, formats, questions, labels and full text go to the public repository. Check for personal details and secrets.</p>
 ${can?`<label class="agree"><input type="checkbox" id="consent">I reviewed this entire library for public use and approve all removals.</label>
 ${allowed?btn('authorize','Publish as website owner','upload','primary full'):`<p>Publishing needs the connected Worker on <a href="${site}/owner.html">Socialmania99</a>. You can still export your approved file.</p>`}
 ${btn('export','Export website file','download','outline full')}`:''}
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">GitHub history ${I('external',15)}</a></section></div>`;
 if(can){
  const sync=()=>{for(const el of c.querySelectorAll('.full'))el.disabled=!$('#consent').checked};
  $('#consent').onchange=sync;sync();
 }
}
function authorize(){
 if(inspect(sources()).some(i=>i.block)||!$('#consent')?.checked||!trusted||stale||forceReload||!live||committed||!changed())return;
 show('Publish to Socialmania99',`<p>Replace the public library with <b>${sources().length} sources and ${parts().length} lessons</b> on GitHub? ${!sources().length?'All current lessons will be removed.':''}</p><p>Enter your Aero publishing key. It goes only to your Cloudflare Worker. Do not use a GitHub token or backup code.</p>
 <form id="publishForm" autocomplete="off"><label>Owner publishing key<input id="key" type="password" required maxlength="200" autocomplete="off" spellcheck="false"></label>
 <div class="foot flex">${btn('close','Cancel',null,'text')}<button class="primary" type="submit" id="send">${I('lock')}Confirm publication</button></div></form>
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">Check GitHub history ${I('external')}</a>`);
 $('#key').focus();
 $('#publishForm').onsubmit=async e=>{
  e.preventDefault();if(locking||forceReload||stale||committed)return;
  const k=$('#key').value.trim();$('#key').value='';
  if(k.length>=32&&JSON.stringify(pack(sources())).includes(k))return message('Remove the publishing key from the library before publishing.');
  if(!validKey(k))return message('Use only the 32–200 character Aero publishing key.');
  locking=true;$('#send').disabled=true;$('#send').textContent='Publishing…';
  try{
   if(db&&(await db.read())?.revision!==draft.revision)throw Error('Workspace changed in another tab. Reload this page.');
   const id=await publish(k,draft.hash,sources());
   committed=id;
   const result={...state(sources(),await sha(pack(sources()))),commit:id,prior:draft.hash};
   try{await next(result,'Published '+id.slice(0,8))}catch{forceReload=true}
   close(true);render();toast('GitHub accepted the update. Check Pages before your next edit.');
  }catch(e){
   if(e.conflict){stale=true;close(true);render();toast(e.message)}
   else{message(e instanceof TypeError||e.name==='TimeoutError'?'No confirmation. Check the GitHub history before retrying.':e.message);$('#send').disabled=false;$('#send').textContent='Confirm publication'}
  }finally{locking=false}
 };
}
async function versions(c){
 const history=db?await db.history():[];
 c.innerHTML=head('Version history','This browser keeps up to 20 snapshots from before each change. Restore creates a draft.',btn('backup','Download draft','download','outline'))+
 `<section class="card padded"><h2>Local snapshots</h2>${history.map((v,i)=>`<div class="between revision"><div><small>${when(v.at)} · ${v.list.length} sources</small><b>Before · ${esc(v.action)}</b></div>${btn('inspect','View snapshot','history','outline',i)}</div>`).join('')||'<p>Your first saved change will create a snapshot here.</p>'}
 <a class="plainLink" href="${repo}/commits/main/aero-knowledge.json" target="_blank" rel="noopener">See public versions on GitHub ${I('external')}</a></section>`;
 c.querySelectorAll('[data-do=inspect]').forEach(b=>b.onclick=()=>{
  const v=history[+b.dataset.val];
  show('Snapshot · '+when(v.at),v.list.map(s=>detail(s)).join('')+`<div class="foot flex">${btn('old','Download','download','outline')}${btn('restore','Restore to draft','history','primary')}</div>`,true);
  $('[data-do=old]').onclick=()=>backup(v.list);
  $('[data-do=restore]').onclick=()=>save(v.list,'Restored a snapshot','review').catch(e=>message(e.message));
 });
}
function settings(c){
 c.innerHTML=head('Settings','Your draft stays in this browser profile. Anyone with access to this browser profile can read it.')+
 `<div class="pair"><section class="card padded"><h2>Workspace</h2><p>${localHint()}. The editor stores source text and version history separately from chat. It never imports chats automatically.</p>
 <div class="flex">${btn('backup','Download draft','download','outline')}${btn('reset','Load website copy','refresh','outline')}</div>
 <h3>Clear local data</h3><p>Remove this draft and version history. Your published file, private chat and trained sources stay intact.</p>
 ${btn('erase','Clear workspace','trash','danger')}</section>
 <section class="card padded"><h2>Connection</h2><p>Public file · ${live?live.list.length+' sources':'Unavailable'}<br>Owner publishing · ${service.owner?'Configured':'Unavailable'}<br>Cloud AI · ${service.ai?esc(service.model):'Unavailable'}</p>
 ${btn('reload','Check again','refresh','outline')}
 <h3>Appearance</h3>${btn('theme',theme==='dark'?'Light mode':'Dark mode',theme==='dark'?'sun':'moon','outline')}</section></div>`;
}
async function handle(op,val){
 switch(op){
  case 'theme':theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('aero-studio-theme',theme)}catch{}render();break;
  case 'menu':root.classList.toggle('open');break;
  case 'close':close();break;
  case 'add':edit();break;
  case 'import':imports();break;
  case 'unlock':unlock();break;
  case 'lockInbox':lockInbox();break;
  case 'resolve':await resolveIssue(val);break;
  case 'edit':edit(...val.split(',').map(Number));break;
  case 'delete':if(confirm('Remove “'+sources()[+val].title+'” from the draft?'))await save(sources().filter((_,i)=>i!==+val),'Removed '+sources()[+val].title);break;
  case 'example':$('#question').value=val;$('#lookup').requestSubmit();break;
  case 'clearTest':answer=null;tryQ='';$('#question').value='';showAnswer();$('#question').focus();break;
  case 'backup':backup(sources());break;
  case 'export':if($('#consent')?.checked&&!stale&&!forceReload)backup(sources(),'aero-knowledge.json');break;
  case 'authorize':authorize();break;
  case 'reset':if(confirm('Replace this draft with the current website library?')){
   const copy=await loadPublic();await next(state(copy.list,copy.hash),'Loaded website copy');location.reload();
  }break;
  case 'erase':if(confirm('Permanently clear this browser’s Studio draft and history?')){if(db)await db.save(draft,null,'',true);location.reload()}break;
  case 'reload':location.reload();break;
  default:if(Object.hasOwn(pages,op))go(op);
 }
}
document.addEventListener('click',e=>{
 if(e.target.closest('aside a'))root.classList.remove('open');
 const b=e.target.closest('[data-do]');if(!b||locking)return;
 handle(b.dataset.do,b.dataset.val).catch(e=>message(e.message));
});
window.addEventListener('pagehide',()=>{if($('#key'))$('#key').value=''});
async function start(){
 try{theme=(localStorage.getItem('aero-studio-theme')||localStorage.getItem('sm-theme'))==='light'?'light':'dark'}catch{}
 document.documentElement.dataset.theme=theme;
 const getting=loadPublic().catch(()=>null);
 const connection=status().catch(()=>({}));
 try{db=await store();draft=await db.read()}catch{db=null}
 live=await getting;
 if(!live&&!draft)throw Error('Open the dashboard on your website with its original aero-knowledge.json file. Check your connection and try again.');
 if(!draft||live&&((!draft.commit&&!changed()&&live.hash!==draft.hash)||(equal(live.list,sources())&&live.hash!==draft.hash)||(draft.commit&&live.hash===draft.hash))){
  const fresh=state(live.list,live.hash,draft?.commit&&draft.hash===live.hash?sources():live.list);
  if(db)try{await db.save(draft,fresh,null)}catch(e){
   if(draft||e.message.includes('tab'))throw e;
   db=null;
  }
  draft=fresh;
 }
 committed=draft.commit||'';
 stale=!!live&&draft.hash!==live.hash&&(!committed||draft.prior!==live.hash);
 search=await index(sources());render();
 service=await connection;
 if(!modal.open&&['review','settings','feedback'].includes(page)){
  const agreed=$('#consent')?.checked;
  render();
  if(agreed&&$('#consent')){$('#consent').checked=true;$('#consent').dispatchEvent(new Event('change'))}
 }
 else if(service.owner&&$('.connection'))$('.connection').innerHTML='<b><i class="led on"></i>Worker connected</b><span>Owner key required to publish</span>';
}
let lockInbox=()=>{};
const ratings={missing:'Missing answer',incorrect:'Incorrect answer',helpful:'Helpful answer'};
async function mailRequest(key,body){
 const response=await fetch('https://socialmania99-aero.socialmania99.workers.dev/v1/owner/inbox',{
  method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(12000),
  headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)
 });
 if(!response.ok)throw Error(response.status===403?'Check the Aero publishing key.':response.status===429?'Wait a minute before retrying.':'The feedback inbox is unavailable. Check the Worker version.');
 return response.json();
}
function inbox(c){
 c.innerHTML=head('Feedback inbox','Review questions visitors explicitly agreed to share. Private conversations are excluded.')+
 `<section class="card padded"><h2>${I('lock')}Owner access</h2><p>Feedback stays on your Worker for up to 30 days or until you remove it. Only a reviewed, published lesson becomes public.</p>
 ${trusted&&service.owner&&service.feedbackVersion===1?btn('unlock','Unlock inbox','lock','primary'):'<div class="warn">The inbox needs the Phase 3C Worker on the connected website. Editing and exporting lessons are still available.</div>'+btn('reload','Check connection','refresh','outline')}</section>`;
}
function unlock(){
 if(!trusted||!service.owner||service.feedbackVersion!==1)return;
 show('Owner access',`<p>Use the Aero publishing key. This view locks when you leave the page, switch tabs or after five minutes.</p>
 <form id="access" autocomplete="off"><label>Owner publishing key<input id="key" autocomplete="off" type="password" maxlength="200" required></label>
 <div class="flex foot">${btn('close','Cancel',null,'text')}<button class="primary" type="submit">Open inbox</button></div></form>`);
 const form=$('#access');
 form.onsubmit=async e=>{
  e.preventDefault();if(locking)return;
  let key=$('#key').value.trim();$('#key').value='';
  if(!validKey(key))return message('Use only the Aero publishing key.');
  locking=true;const c=$('#content');
  try{
   let {items}=await mailRequest(key,{op:'list'});
   if(!form.isConnected||!c.isConnected||document.hidden||page!=='feedback')return;
   close(true);
   let timer;
   lockInbox=()=>{
    key='';items=[];clearTimeout(timer);lockInbox=()=>{};if(c.isConnected)inbox(c);
   };
   timer=setTimeout(()=>lockInbox(),300000);
   function draw(){
    c.innerHTML=head('Feedback inbox','Counts reflect open submissions only. Remove resolved feedback to make room for new questions.',btn('lockInbox','Lock','lock','outline'))+
    '<div class="stats">'+[['all','In inbox'],...Object.entries(ratings)].map(([type,label])=>`<div class="card stat"><span><b>${items.filter(s=>type==='all'||s.category===type).length}</b>${label}</span></div>`).join('')+'</div>'+
    `<section class="card padded"><h2>Learning suggestions</h2><p>Treat feedback as unverified. Review the question, write your own answer and save it as a draft.</p>
    ${items.slice().reverse().map(item=>`<div class="revision"><small>${ratings[item.category]} · ${when(item.time)}</small>
      <p class="copy">${esc(item.question||'Rating only')}</p>
      <div class="flex">${item.question?btn('candidate','Draft answer','add','outline',item.id):''}${btn('dismiss','Remove','trash','text',item.id)}</div></div>`).join('')||'<p>No open feedback yet.</p>'}</section>`;
    for(const b of c.querySelectorAll('[data-do=candidate]'))b.onclick=()=>{
     const item=items.find(x=>x.id===b.dataset.val);if(!item)return;
     const q=item.question;lockInbox();
     edit(-1,0,{kind:'Q&A',title:q.slice(0,150),sections:[{label:'Website FAQ',question:q,text:''}]});
    };
    for(const b of c.querySelectorAll('[data-do=dismiss]'))b.onclick=async()=>{
     if(!key||!confirm('Delete this feedback from the Worker? This cannot be undone.'))return;
     b.disabled=true;
     try{
      const res=await mailRequest(key,{op:'remove',id:b.dataset.val});
      if(!key||!res.ok)return;items=items.filter(x=>x.id!==b.dataset.val);draw();
     }catch(e){toast(e.message);b.disabled=false}
    };
   }
   draw();
  }catch(e){message(e.message)}finally{locking=false}
 };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){lockInbox();if($('#key'))$('#key').value=''}});
window.addEventListener('pagehide',()=>lockInbox());

start().catch(e=>{root.innerHTML=`<main><h1>Couldn’t open Aero Studio</h1><p>${esc(e.message)}</p><a href="${site}/owner.html">Open website dashboard ↗</a> ${btn('reload','Retry','refresh','outline')}</main>`});
function imports(){
 show('Import research',`<p>Extract text in this browser. Review the original filenames and passages before adding anything to the draft.</p>
 <label class="drop" id="drop">${I('upload',28)}<b>Drop documents here or choose files</b>
 <span>PDF, DOCX, PPTX, XLSX, CSV, TSV, TXT, Markdown or JSON</span>
 <input type="file" id="files" multiple accept="${formats}"></label>
 <p class="limit">Up to 20 files, 20 MB each and 40 MB total. Scanned pages need OCR first. For a table of Q&A pairs, use Question and Answer as the column headers.</p>
 <div role="status" id="progress"></div><div id="stage"></div>`,true);
 const drop=$('#drop'),field=$('#files'),output=$('#stage'),progress=$('#progress');
 let generation=0;
 async function upload(files){
  if(!files.length)return;
  const run=++generation;
  output.innerHTML='';$('#notice').hidden=true;
  let result;
  try{result=await batch([...files],msg=>{if(run===generation)progress.textContent=msg})}
  catch(e){progress.textContent=e.message;return}
  if(run!==generation||!field.isConnected)return;
  const {rows,errors}=result;
  progress.textContent=rows.length+' readable sources';
  output.innerHTML=errors.map(s=>'<div class="warn">'+esc(s)+'</div>').join('');
  if(!rows.length)return;
  output.insertAdjacentHTML('beforeend',`<div class="between"><label class="agree"><input type="checkbox" id="all" checked>Select all</label><span>Review each source below</span></div>
  ${rows.map(s=>`<div class="pick"><input type="checkbox" checked aria-label="Include ${esc(s.title)}">${detail(s)}</div>`).join('')}
  <div id="importInfo" class="warn"></div>
  <div class="foot flex">${btn('close','Cancel',null,'text')}${btn('merge','Add to draft','add','primary')}</div>`);
  const checks=[...output.querySelectorAll('.pick input')];
  const merge=$('[data-do=merge]'),all=$('#all');let plan;
  const update=()=>{
   const selected=rows.filter((s,i)=>checks[i].checked);
   all.indeterminate=!!selected.length&&selected.length<rows.length;
   all.checked=selected.length===rows.length;
   plan=append(sources(),selected);
   const k=bytes(plan.list),warnings=inspect(plan.list).filter(x=>x.block);
   $('#importInfo').textContent=`${plan.added} new sources · ${plan.skipped} duplicate lessons skipped · ${(k/1000).toFixed(1)} / 700 KB. `+(warnings.length?`${warnings.length} issues need review before publishing. `:'')+(k>700000||plan.list.length>120?'Select fewer sources.':'Existing sources will be kept.');
   merge.disabled=!plan.added||k>700000||plan.list.length>120;
  };
  checks.forEach(c=>c.onchange=update);all.onchange=()=>{checks.forEach(c=>c.checked=all.checked);update()};update();
  merge.onclick=async()=>{
   if(locking)return;locking=true;
   try{await save(plan.list,'Imported '+plan.added+' sources',inspect(plan.list).length?'quality':'sources')}catch(e){message(e.message)}finally{locking=false}
  };
 }
 field.onchange=()=>upload(field.files);
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');upload(e.dataTransfer.files)};
}
function quality(c){
 const issues=inspect(sources());
 const one=({i,n})=>{
  const s=sources()[i],x=s.sections[n];
  return `<article><div class="between"><b>${esc(s.title)}</b>${btn('edit','Edit','edit','outline',i+','+n)}</div>
  <small>${esc(x.label)} · Lesson ${n+1}</small><b>${esc(x.question)}</b><p class="copy">${esc(x.text)}</p></article>`;
 };
 c.innerHTML=head('Quality checks','Find repeated titles, duplicate lessons, conflicting answers and common key patterns.',btn('import','Import files','upload','outline'))+
 `<section class="card padded"><h2>${I('shield')}${issues.length?'Review '+issues.length+' findings':'No matches found'}</h2>
 <p>Matching questions with different answers and likely credentials block publication in Studio. Similar meanings and other private information still need your review.</p>
 ${issues.slice(0,50).map(item=>`<div class="finding"><h3>${item.type} <span class="pill ${item.block?'draft':''}">${item.block?'Resolve first':'Check'}</span></h3>
 <div class="compare">${item.other?one(item.other):''}${one(item.here)}</div>
 ${item.other?btn('resolve','Remove second '+(item.type==='Repeated title'?'source':'lesson'),'trash','danger',JSON.stringify([item.here.i,item.here.n,item.type==='Repeated title'])):''}</div>`).join('')}
 ${issues.length>50?'<p>Showing the first 50. Resolve items to see more.</p>':''}
 <div class="flex foot">${btn('review','Review library','review','primary')}</div></section>`;
}
async function resolveIssue(val){
 const [i,n,whole]=JSON.parse(val),next=structuredClone(sources());
 if(!confirm('Remove '+(whole||next[i].sections.length===1?'this source':'this lesson')+' from the draft?'))return;
 if(whole||next[i].sections.length===1)next.splice(i,1);else next[i].sections.splice(n,1);
 await save(next,'Resolved a quality finding','quality');
}
