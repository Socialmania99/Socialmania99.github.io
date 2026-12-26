import {suite} from './suite.js?v=4l';
import {studioCall,accounts,api,cloudSave,cloudOpen,signed,resume,profile} from './accounts.js?v=4l';
import {icon,decorate} from './art.js';
import {service,connect,store,lookup,libraryReady,chat,render,documentIndex,formats} from './engine.js?v=4l';
const $=id=>document.getElementById(id);
const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const note=t=>{$('notice').textContent=t};
const msg=t=>el('p',t);
const input=$('prompt'),pop=$('pop'),body=$('body');
function glyph(n,k,label){n.replaceChildren(icon(k));n.title=label;n.setAttribute('aria-label',label)}
function action(k,title,fn,desc=''){
 const b=el('button'),span=el('span',title);b.type='button';
 if(desc)span.append(el('small',desc));b.append(icon(k),span);b.onclick=fn;return b
}
function tiny(k,label,fn){const b=el('button','','icon');b.type='button';glyph(b,k,label);b.onclick=fn;return b}
function modal(title,...items){
 body.classList.remove('suite');drawer(false);$('popTitle').textContent=title;body.replaceChildren(...items);
 if(!pop.open)pop.showModal()
}
function close(){if(pop.open)pop.close()}
$('close').onclick=close;
const mobile=matchMedia('(max-width:870px)');
function drawer(open){
 document.body.classList.toggle('drawer',open);$('shade').hidden=!open;$('rail').inert=false;
 document.querySelector('main').inert=open;
 if(open)$('collapse').focus()
}
$('expand').onclick=()=>mobile.matches?drawer(true):document.body.classList.remove('closed');
$('shade').onclick=()=>drawer(false);
$('collapse').onclick=()=>mobile.matches?drawer(false):document.body.classList.add('closed');
mobile.onchange=()=>{drawer(false);document.body.classList.remove('closed')};
decorate();
function localStorageSafeDark(){try{return localStorage.getItem('sm-theme')!=='light'}catch{return true}}
let prefs={language:'',tone:'',dark:localStorageSafeDark()};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('studio-prefs')||'{}'))}catch{}
function theme(){
 document.documentElement.classList.toggle('dark',!!prefs.dark);
 glyph($('theme'),prefs.dark?'sun':'moon',prefs.dark?'Light mode':'Dark mode');
 try{localStorage.setItem('studio-prefs',JSON.stringify(prefs))}catch{}
}
theme();$('theme').onclick=()=>{prefs.dark=!prefs.dark;theme()};
const fresh=()=>({id:crypto.randomUUID(),title:'',rows:[],time:Date.now()});
let current=fresh(),list=[],storageOK=true,mode='auto',temporary=false,file=null,loading=true,job=null,urls=[],rec=null;
const labels={auto:'Aero Auto',gpt:'GPT-OSS 120B',library:'Aero Library',image:'FLUX.1 Schnell'};
const extra=suite({el,action,modal,close,msg,input,choose,size,submit,available,last:()=>current.rows.findLast(r=>r.answer)?.answer,audio:()=>extra.audio()});
const original=$('hello').innerHTML;
const online=()=>{
 $('connection').textContent=service?.ai?'GPT-OSS 120B connected':'Cloud unavailable';
 $('connection').classList.toggle('ok',!!service?.ai);state()
};
let check=connect().then(online);
function state(){
 const art=mode==='image',local=mode==='library';
 $('modelName').textContent=mode==='external'?extra.label():labels[mode];$('model').querySelector('.emblem').replaceChildren(icon(art?'image':local?'book':'spark'));
 $('art').classList.toggle('selected',art);$('files').classList.toggle('selected',!!file);
 $('ticket').hidden=!file;$('ticketText').textContent=file?.name||'';
 $('style').hidden=!art;$('attach').hidden=art||local;$('tools').hidden=art;
 input.placeholder=art?'Describe an image…':file?'Ask about this document…':local?'Search published Aero lessons…':'Ask Aero anything…';
 input.maxLength=art?1000:1800;
 $('temp').setAttribute('aria-pressed',temporary);
 $('hello').innerHTML=art?'What will you <em>create?</em>':file?'Explore your <em>document</em>':local?'Ask the <em>library</em>':original;
 $('sub').textContent=art?'Describe the subject, setting and lighting.':file?'Review the selected text before sharing it with Cloudflare.':local?'Search owner-approved answers without sending a prompt.':'Ask a question, explore a file or create an image.';
 $('ideas').hidden=art||!!file||local;
 $('banner').textContent=art?(service?.imageVersion===1?(service.guestImagesPerDay?(signed()?'Free tier uses 1 daily unit. Trial and paid plans use 2 credits. ':'')+'Up to '+service.guestImagesPerDay+' attempts per network per day, subject to the shared site budget. Resets at midnight UTC.':'Generate with FLUX.1 Schnell on Cloudflare. Each attempt uses the shared allowance.'):'Images need the updated Aero Worker. Open settings to reconnect after deployment.'):temporary?'Temporary chat · This conversation will disappear when you leave it.':'';
 if(art&&signed()&&service?.imageVersion===1)$('banner').textContent='Basic image · 1 free media unit or 2 plan credits. Site limits apply.';
 $('banner').hidden=!$('banner').textContent;
 $('privacy').textContent=(temporary?'Temporary. ':signed()?(current.unsaved?'Sync failed. ':'Private account history. '):!storageOK?'Session only. ':'Saved in this browser. ')+(mode==='external'?'Review providers before sending.':local?'Local search only.':art?'Prompts go to Cloudflare for screening and generation.':'Cloudflare receives sent prompts and up to four recent exchanges.');
 $('send').disabled=!job&&(loading||art&&service?.imageVersion!==1);
 glyph($('send'),job?'stop':art?'spark':'send',job?'Stop waiting':art?'Generate image':'Send message');
 $('space').classList.toggle('active',!!current.rows.length||!!job);
 $('feed').hidden=!current.rows.length&&!job;
 $('loginOpen').textContent=signed()?'Account':'Sign in';
 $('username').textContent=signed()?profile.email:'Guest';
 $('identity').title=signed()?'Manage account':'Sign in or create an account';
 $('local').textContent=signed()?'Private history':storageOK?'On this device':'Session only';
}
function available(){
 if(job||loading){note('Wait for the current task or stop the response first.');return false}
 return true
}
function choose(value){
 if(!available())return;
 stopAudio();close();drawer(false);note('');mode=value;
 if(mode==='library'||mode==='image')file=null;
 state();input.focus()
}
async function retrieve(c){
 if(c.rows)return c;
 if(!available())return;
 loading=true;state();
 try{
  const row=await cloudOpen(c);
  list=list.map(x=>x.id===row.id?row:x);
  return row
 }catch(e){close();note(e.message)}
 finally{loading=false;state()}
}
async function switchTo(c,temp=false){
 if(!available())return;
 if(current.unsaved&&current!==c&&!confirm('This chat has unsaved changes. Export a copy from the chat menu before leaving. Leave anyway?'))return;
 if(!c.rows){c=await retrieve(c);if(!c)return}
 stopAudio();drawer(false);close();note('');current=c;temporary=temp;mode='auto';file=null;input.value='';input.style.height='';
 refresh();history();input.focus()
}
function newChat(){switchTo(fresh(),temporary)}
$('new').onclick=newChat;$('temp').onclick=()=>switchTo(fresh(),!temporary);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!pop.open)drawer(false);
 if(!pop.open&&!$('login').open&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();newChat()}
});
function history(){
 $('recent').replaceChildren();
 if(!list.length)$('recent').append(msg('Your conversations will appear here.'));
 for(const c of list){
  const wrap=el('div','','entry'+(c.id===current.id?' on':''));
  const open=el('button',(c.unsaved?'⚠ ':'')+c.title);open.title=c.title;open.onclick=()=>switchTo(c);
  wrap.append(open,tiny('more','Chat options',()=>chatMenu(c)));$('recent').append(wrap)
 }
}
async function persist(c){
 if(temporary)return;
 c.time=Date.now();list=[c,...list.filter(v=>v.id!==c.id)];history();
 if(signed()){
  loading=true;state();
  try{await cloudSave(c);c.unsaved=false}
  catch(e){c.unsaved=true;note('Not synced. '+e.message)}
  finally{loading=false;state();history()}
  return
 }
 try{await store('put',c)}catch{storageOK=false;state();note('Browser storage is unavailable or full. Export this conversation before leaving.')}
}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
}
async function chatMenu(c){
 if(!available())return;
 if(!c.rows){c=await retrieve(c);if(!c)return}
 const field=el('input');field.maxLength=95;field.value=c.title;field.setAttribute('aria-label','Chat name');
 const rename=()=>{if(field.value.trim()){c.title=field.value.trim();persist(c);close()}};
 field.onkeydown=e=>{if(e.key==='Enter')rename()};
 modal('Chat options',field,...(c.unsaved?[action('retry','Retry saving',()=>{close();persist(c)})]:[]),action('pen','Save name',rename),action('download','Export conversation',()=>{
  download(new Blob([c.rows.map(r=>'You\n'+r.q+'\n\n'+r.by+'\n'+(r.answer||'[Image · download separately]')).join('\n\n')],{type:'text/plain'}),'Aero-chat.txt');close()
 },'Text only'),action('trash','Delete chat',()=>{
  modal('Delete conversation?',msg('This removes “'+c.title+'” and its saved images from this browser.'),action('trash','Delete permanently',async()=>{
   if(!available())return;
   loading=true;state();
   try{if(signed()){if(c.revision)await api({mode:'remove',id:c.id,revision:c.revision})}else await store('delete',c.id)}
   catch(e){if(signed()||storageOK)return modal('Delete failed',msg(e.message))}
   finally{loading=false;state()}
   c.unsaved=false;
   list=list.filter(v=>v.id!==c.id);close();if(current.id===c.id)switchTo(fresh());history()
  }),action('x','Cancel',close))
 }))
}
$('search').onclick=()=>{
 const search=el('input'),results=el('div');search.placeholder=signed()?'Search titles and opened chats':'Search questions and answers';search.type='search';
 const find=()=>{
  const q=search.value.toLowerCase().trim();
  const matches=list.filter(c=>[c.title,...(c.rows||[]).flatMap(r=>[r.q,r.answer||''])].some(v=>v.toLowerCase().includes(q)));
  results.replaceChildren(...matches.map(c=>action('search',c.title,()=>switchTo(c))));
  if(!matches.length)results.append(msg('No matching conversations.'))
 };
 modal('Search chats',search,results);find();search.oninput=find;search.focus()
};
function modelMenu(){
 const row=(v,k,desc)=>action(v===mode?'check':k,labels[v],()=>choose(v),desc);
 modal('Choose a model',action('spark','Model library',extra.models,'Smart routing, comparisons and provider selection'),row('auto','spark','Exact library answers first, then GPT-OSS 120B.'),row('gpt','wave','Cloudflare Workers AI · General chat and code'),row('library','book','Search published lessons on this device.'),row('image','image',service?.imageVersion===1?'Image generation · Cloudflare':'Image setup required'))
}
$('model').onclick=modelMenu;
$('art').onclick=$('draw').onclick=()=>choose('image');
$('tools').onclick=()=>modal('Tools',action('image','Media studio',extra.media),action('spark','Model library',extra.models),action('file','Research a document',research),action('image','Create an image',()=>choose('image')),action('wave','Voice tools',voice),action('book','Search Aero Library',()=>choose('library')));
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{if(available()){input.value=b.dataset.q;input.focus();size()}});
function option(label,k,items){
 const wrap=el('label',label),select=el('select');
 for(const [key,name] of Object.entries(items))select.add(new Option(name,key));
 select.value=prefs[k];select.onchange=()=>{prefs[k]=select.value;theme()};wrap.append(select);return wrap
}
function settings(){
 const relink=action('retry','Reconnect to Cloudflare',async()=>{
  relink.disabled=true;$('connection').textContent='Checking…';check=connect().then(online);await check;close();note(service?'Connected. '+(service.imageVersion===1?'Images available.':'Chat service only.'):'Unable to connect. Check the website and Worker settings.')
 });
 const link=el('a','Owner training dashboard ↗');link.href='./owner.html';const admin=el('a','Business dashboard ↗');admin.href='./aero/admin.html';
 modal('Studio settings',option('Cloud reply language','language',{'':'Match my question',en:'English',hi:'Hindi',mr:'Marathi',es:'Spanish',de:'German',fr:'French',ja:'Japanese'}),option('Response style','tone',{'':'Balanced',brief:'Concise',detail:'Detailed',steps:'Step by step'}),msg(signed()?'Private chats and images sync to your Cloudflare account workspace. Use temporary chat to skip history. Reply preferences are shared on this browser.':'Guest conversations and images are stored in this browser. Anyone using this profile can see them. Use temporary chat for a session without saved history. Cloud processing still applies.'),action('temp',temporary?'Return to saved chats':'Start temporary chat',()=>$('temp').click()),relink,link,admin)
}
$('settings').onclick=settings;
function research(){
 if(!available())return;
 modal('Research a document',msg('Choose a readable PDF, Word, Excel, PowerPoint, text, Markdown, CSV, TSV or JSON file up to 20 MB. Scans require OCR.'),msg('Aero extracts text here. You can inspect up to 3,500 characters per question before sending. The file stays on this device. Answers may include file content.'),action('clip','Choose a file',pick))
}
function pick(){if(!available())return;close();drawer(false);$('file').click()}
$('attach').onclick=pick;$('files').onclick=research;$('file').accept=formats;
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||!available())return;
 loading=true;state();note('Reading on this device…');
 try{file=await documentIndex(f);mode='gpt';note('Ready. Ask a question to review selected passages.')}
 catch(e){note(e.message)}finally{loading=false;state()}
};
$('remove').onclick=()=>{if(available()){file=null;state();note('')}};

const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
function stopAudio(){window.speechSynthesis?.cancel();if(rec){rec.onresult=null;rec.abort();rec=null;glyph($('mic'),'mic','Dictate')}}
function speak(text){
 if(!window.speechSynthesis)return note('Speech playback isn’t available in this browser.');
 stopAudio();const utterance=new SpeechSynthesisUtterance(text);
 utterance.lang=prefs.language||(/[\u0900-\u097F]/.test(text)?'hi-IN':navigator.language);
 utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note('Playback unavailable. Check your device voices.')};
 speechSynthesis.speak(utterance)
}
function listen(){
 if(!Speech||!available())return;
 stopAudio();close();drawer(false);const r=rec=new Speech();const prefix=input.value;
 r.lang=prefs.language||navigator.language;r.interimResults=false;
 r.onresult=e=>{input.value=(prefix+' '+e.results[0][0].transcript).trim().slice(0,input.maxLength);size();note('Check the transcript before sending.')};
 r.onerror=()=>{if(rec===r)note('No speech captured. Check microphone access or type your message.')};
 r.onend=()=>{if(rec===r){rec=null;glyph($('mic'),'mic','Dictate');if($('notice').textContent==='Listening…')note('')}};
 try{r.start();glyph($('mic'),'stop','Stop recording');note('Listening…')}catch{stopAudio();note('Microphone unavailable.')}
}
let conversation=false;
function voice(){
 const last=current.rows.findLast(r=>r.answer);
 const items=[action('wave','Audio studio',extra.audio,'AI speech and transcription'),msg('Your browser may send audio or spoken text to its speech service. Set your language in Studio settings.')];
 if(Speech&&window.speechSynthesis)items.push(action('wave',conversation?'End voice conversation':'Voice conversation',()=>{conversation=!conversation;if(conversation)listen();else{stopAudio();close()}},'Dictate, review and send. Answers play aloud. Use the mic for the next turn.'));
 if(Speech)items.push(action('mic','Start dictation',listen,'Review your words before sending.'));
 else items.push(msg('Dictation is unavailable in this browser. You can use your keyboard microphone.'));
 if(window.speechSynthesis&&last)items.push(action('wave','Read last answer aloud',()=>{close();speak(last.answer)}));
 if(window.speechSynthesis?.speaking)items.push(action('stop','Stop reading',()=>{close();stopAudio()}));
 if(!last)items.push(msg('After a text response, use the sound wave icon to hear the answer.'));
 modal('Voice tools',...items)
}
$('voice').onclick=voice;$('mic').onclick=()=>rec?rec.stop():conversation?listen():voice();
function size(){
 input.style.height='auto';input.rows=current.rows.length?1:2;
 input.style.height=Math.min(180,input.scrollHeight+2)+'px'
}
input.oninput=size;
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!mobile.matches){e.preventDefault();if(!job)$('box').requestSubmit()}};
function refresh(){
 for(const url of urls)URL.revokeObjectURL(url);urls=[];
 const area=$('messages');area.replaceChildren();
 for(const r of current.rows){
  area.append(el('div',r.q,'question'));
  const reply=el('article','','reply'),title=el('strong',r.by),logo=el('img');logo.src='assets/turn/36.webp';logo.alt='';title.prepend(logo);reply.append(title);
  const actions=el('div','','actions');
  if(r.blob){
   const image=el('img','','art');image.src=URL.createObjectURL(r.blob);urls.push(image.src);image.alt=r.q;
   reply.append(image);
   actions.append(action('download','Download image',()=>download(r.blob,'Aero-'+r.time+(r.blob.type==='image/jpeg'?'.jpg':'.png'))))
  }else{
   for(const [i,p] of r.answer.split('```').entries()){
    if(i%2)reply.append(el('pre',p.replace(/^[\w+#.-]*\n/,'')));
    else p.split('**').forEach((part,i)=>reply.append(i%2?el('b',part):document.createTextNode(part)))
   }
   if(r.source||r.file)reply.append(el('small','Source · '+(r.file||r.source)));
   actions.append(tiny('copy','Copy answer',async()=>{try{await navigator.clipboard.writeText(r.answer);note('Copied.')}catch{note('Select the answer and use Copy.')}}));
   if(window.speechSynthesis)actions.append(tiny('wave','Read aloud or stop',()=>{if(speechSynthesis.speaking){stopAudio();return}voiceRead(r.answer)}))
  }
  actions.append(tiny('pen','Reuse prompt',()=>{if(available()){choose(r.blob?'image':'auto');if(r.style)$('style').value=r.style;input.value=r.q;size();input.focus()}}));
  reply.append(actions);area.append(reply)
 }
 if(job)area.append(el('div',job.q,'question'),el('p',job.art?'Generating image…':'Thinking…','reply'));
 state();size();requestAnimationFrame(()=>{$('feed').scrollTop=$('feed').scrollHeight})
}
function voiceRead(text){modal('Read aloud',msg('Your browser may process this answer using an online voice service.'),action('wave','Play answer',()=>{close();speak(text)}))}
function consent(q,ranked){
 const excerpt=ranked||file.excerpt(q);
 if(!excerpt)return modal('No local match',msg('Try another question or rank document samples with Cloudflare.'),action('search','Semantic search',()=>extra.semantic(q,file.samples(),result=>consent(q,result))));
 const preview=el('pre',excerpt);preview.style.cssText='font:13px/1.55 Inter,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--side);border-radius:10px;padding:12px;max-height:36vh;overflow:auto';
 const selected=file;
 modal('Review before sending',msg(mode==='external'?'Review the excerpt. Next, approve the external providers.':'Only this text and your question will go to Cloudflare. Long files are sampled.'),preview,action('send',mode==='external'?'Review providers':'Send question and excerpt',()=>{close();if(file===selected)submit(q,excerpt)}),...(!ranked?[action('search','Semantic search',()=>extra.semantic(q,file.samples(),result=>consent(q,result)),'Review samples before ranking')]:[]),action('x','Cancel',close))
}
async function submit(q,evidence='',spec){
 if(!available())return;
 if(!q){input.focus();return}
 const art=mode==='image';
 if(q.length>input.maxLength||(art&&q.length<3))return note(art?'Use 3 to 1,000 characters for the image prompt.':'Shorten your message to 1,800 characters.');
 if(file&&!evidence)return consent(q);
 if(mode==='external'&&!spec)return extra.review(q,current.rows,prefs,evidence);
 const token=new AbortController(),signal=token.signal,style=$('style').value,thread=current;
 job={q,art,token};stopAudio();input.value='';input.readOnly=true;note('');refresh();
 const timer=setTimeout(()=>token.abort('timeout'),art?95000:60000);
 try{
  let data,by;
  if(spec){data=await extra.external(q,evidence,spec,signal);by=data.by}
  if(['auto','library'].includes(mode)){
   await libraryReady;
   const hit=lookup(q);
   if(hit&&(hit.exact||mode==='library')){data=hit;by='Aero Library'}
   else if(mode==='library')throw Error('No published lesson matched. Try a different question or choose Aero Auto.')
  }
  if(!data){
   await check;
   if(signal.aborted)throw Error();
   if(art){
    if(service?.imageVersion!==1)throw Error('Image generation is disabled on the server.');
    data=await render(q,style,signal,signed()&&service?.studioVersion?studioCall:null);by='FLUX.1 Schnell';
   }else{
    if(!service?.ai)throw Error('Cloud chat unavailable. Reconnect in settings or try Aero Library.');
    data=await chat(q,current.rows,prefs,evidence,signal);by='GPT-OSS 120B';
   }
  }
  if(signal.aborted)throw Error();
  const time=Date.now();
  current.rows.push({...data,q,by,time,file:file?.name||''});
  if(!current.title)current.title=q.slice(0,72);
  clearTimeout(timer);job.done=true;if(conversation&&data.answer&&document.visibilityState==='visible')speak(data.answer);await persist(current);
 }catch(e){
  if(thread===current)input.value=q;note(signal.aborted?(signal.reason==='timeout'?'Timed out. The request may still count toward usage.':'Stopped waiting. The request may still count toward usage.'):e.message)
  if(spec&&!signal.aborted)modal('Provider request failed',msg(e.message),action('spark','Switch to GPT-OSS',()=>choose('gpt'),'Review your draft and press Send to retry on Cloudflare.'),action('x','Cancel',close));
 }finally{clearTimeout(timer);job=null;input.readOnly=false;refresh();if(!mobile.matches)input.focus()}
}
$('box').onsubmit=e=>{
 e.preventDefault();if(job){if(!job.done)job.token.abort('cancel');return}
 const q=input.value.trim(),hit=q.match(/^\/image(?:\s+|$)([\s\S]*)$/i);
 if(hit&&mode!=='image'){choose('image');input.value=hit[1];size();return}
 submit(q)
};
window.addEventListener('pagehide',()=>{stopAudio();if(temporary){job?.token.abort('cancel');current=fresh();file=null;input.value='';close();refresh()}});

function activate(chats){
 extra.reset();
 close();stopAudio();drawer(false);current=fresh();temporary=false;file=null;mode='auto';
 list=chats;input.value='';input.style.height='';$('file').value='';$('body').replaceChildren();
 history();refresh();note('');input.focus()
}
async function importChat(){
 if(!available()||!signed())return;
 let local;
 try{local=await store('getAll')}catch{return note('Unable to read guest storage.')}
 const choices=local.map(c=>action('file',c.title,()=>{
  const review=el('div','','review');
  for(const r of c.rows)review.append(el('b',r.q),msg(r.answer||'Image · included in the copy'));
  modal('Review guest chat',msg('This copies the full conversation, including images and file names, to '+profile.email+'. The original stays on this device.'),review,
   action('check','Copy to my account',async()=>{
    if(!available())return;
    close();const copy={...fresh(),title:c.title,rows:c.rows};
    await switchTo(copy);if(current===copy)await persist(copy)
   }),action('x','Cancel',close))
 },c.rows.length+' messages'));
 modal('Import a guest chat',...(choices.length?choices:[msg('There are no saved guest chats on this device.')]))
}
accounts({access:()=>{drawer(false);stopAudio();close()},canOpen:()=>available()&&(!current.unsaved||confirm('This chat has unsaved changes. Account actions may discard them. Continue?')),activate,importChat,connect:()=>check});
$('connection').textContent='Connecting…';
state();history();
try{list=await resume()||((await store('getAll')).sort((a,b)=>b.time-a.time))}
catch(e){note(e.message);try{list=await store('getAll')}catch{storageOK=false}}
loading=false;history();state();
