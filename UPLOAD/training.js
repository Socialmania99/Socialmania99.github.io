import {readFile,formats,normalizeSource as normalize} from './read-sources.js?v=1';
import {libraryModel} from './knowledge.js?v=studio3';

const $=id=>document.getElementById(id);
const el=(tag,cl,text)=>{const node=document.createElement(tag);if(cl)node.className=cl;if(text!==undefined)node.textContent=text;return node};
const button=(label,fn,cls='kb-action')=>{const node=el('button',cls,label);node.type='button';node.onclick=fn;return node};
const path={
  file:'M13 2H5v20h14V8l-6-6v6h6M9 13h6M9 17h6',
  chat:'M21 4H3v14h5v4l6-4h7V4ZM8 9h8M8 13h4',
  plus:'M12 5v14M5 12h14', check:'M4 12l5 5L20 6', right:'M9 6l6 6-6 6',
  upload:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  clip:'M8 13l7-7a2.5 2.5 0 0 1 3.5 3.5L9 19A4.2 4.2 0 0 1 3 13L14 2a6 6 0 0 1 8 9L11 22',
  back:'M10 5l-7 7 7 7M4 12h17', cross:'M6 6l12 12M18 6 6 18',
  down:'M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4',globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z'
};
function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('kb-icon');
 const line=document.createElementNS(svg.namespaceURI,'path');line.setAttribute('d',path[id]);svg.append(line);return svg;
}
function control(id,label,fn,cl){
 const node=button(label,fn,cl);node.prepend(icon(id));return node;
}
function download(data,file){
 const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 const a=el('a');a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
export function training({input,showMemory,canEdit,publisher}){
 const model=libraryModel(),panel=$('kb-panel'),chat=$('kb-chat'),train=$('kb-train'),scope=$('kb-scope'),picker=$('kb-files'),status=$('kb-status');
 let waiting=false,home=true,sourceFilter='';
 const nav=$('kb-tabs');
 function addArrow(details){
  const arrow=icon('right');
  arrow.style.color='var(--tint)';
  details.querySelector('summary').append(arrow);
  const turn=()=>{arrow.style.transform=details.open?'rotate(90deg)':'none'};
  details.addEventListener('toggle',turn);turn();
 }
 addArrow(panel.querySelector('.kb-manage'));
 function closeOwner(){
  const owner=panel.querySelector('.kb-owner');
  if(owner){
   owner.querySelector('input').value='';
   owner.open=false;
  }
 }
 $('ask').addEventListener('close',closeOwner);

 chat.prepend(icon('chat'));train.prepend(icon('book'));
 $('kb-attach').append(icon('clip'));picker.accept=formats;
 const note=(text,error=false)=>{status.textContent=text;status.hidden=!text;status.classList.toggle('kb-error',error)};
 function sync(){
  $('kb-count').textContent=model.all.length;
  scope.replaceChildren();scope.hidden=!model.active;
  if(model.active){
   scope.append(icon('file'),el('span','',model.active.title));
   const release=control('cross','',()=>{model.focus('');sync();input.focus()},'kb-release');
   release.title='Search all sources';release.setAttribute('aria-label',release.title);scope.append(release);
  }
  input.placeholder=model.active?'Ask about this source…':'Ask Aero anything…';
 }
 function view(open,focus=true){
  if(!open)closeOwner();
  panel.hidden=!open;
  $('ask').classList.toggle('kb-open',open);
  chat.setAttribute('aria-pressed',!open);train.setAttribute('aria-pressed',open);
  if(open){showMemory(false);if(home)list();panel.scrollTop=0}
  else if(focus&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
  sync();
 }
 function list(){
  home=true;$('kb-home').hidden=false;$('kb-detail').hidden=true;
  $('kb-detail').replaceChildren();
  $('kb-auto').setAttribute('aria-checked',model.auto);
  $('kb-local').textContent=model.session?'Session only. New sources disappear when you leave.':'Files stay here. Sharing excerpts and backing up lessons are optional.';
  $('kb-local').textContent+=' Same-name imports replace earlier copies.';
  if(model.publicError)$('kb-local').textContent+=' The published knowledge file could not be read.';
  $('kb-stats').textContent=model.all.length+' source'+(model.all.length===1?'':'s')+' · '+model.count+' active passage'+(model.count===1?'':'s');
  $('kb-backup').disabled=!model.local.length;
  $('kb-share').disabled=!model.all.length;
  $('kb-filter').hidden=model.all.length<5;
  if($('kb-filter').hidden)sourceFilter=$('kb-filter').value='';
  const host=$('kb-list');host.replaceChildren();
  for(const item of model.all.filter(s=>s.title.toLowerCase().includes(sourceFilter))){
   const row=button('',()=>detail(item),'kb-row');row.title=item.title;
   const tag=el('span','kb-fileicon');tag.append(icon(item.public?'globe':item.kind==='Chat'?'chat':item.kind==='Q&A'?'book':'file'));
   const text=el('span','kb-filename');
   text.append(el('strong','',item.title),el('small','',item.kind+' · '+(item.public?'Website':item.off?'Paused':model.session?'This tab':'Private')));
   row.append(tag,text,icon('right'));host.append(row);
  }
  if(!host.children.length)host.append(el('p','kb-empty',sourceFilter?'No matching sources.':'Ask Aero a question after adding a file, a note or a lesson.'));
  sync();
 }
 function page(title){
  home=false;$('kb-home').hidden=true;$('kb-detail').hidden=false;
  const body=$('kb-detail');body.replaceChildren();
  body.append(control('back','All sources',()=>{note('');list();panel.scrollTop=0},'kb-back'),el('h4','',title));panel.scrollTop=0;
  return body;
 }
 function focus(item){
  model.focus(item.id);home=true;view(false);input.focus({preventScroll:true});
 }
 function detail(item){
  const body=page(item.title);
  body.append(el('p','kb-meta',item.kind+' · '+(item.public?'Published with this website':item.off?'Paused':'Active')+' · '+item.sections.length+' text section'+(item.sections.length>1?'s':'')));
  const actions=el('div','kb-actions');
  if(!item.off)actions.append(control('chat','Ask about this',()=>focus(item),'kb-primary'));
  if(!item.public){
   if(['Note','Chat','Q&A'].includes(item.kind)&&item.sections.length===1)actions.append(button('Edit',()=>lesson(item.kind==='Q&A',item)));
   actions.append(button(item.off?'Resume':'Pause',async()=>{
    if(!canEdit()||waiting)return note('Wait for the current task to finish.',true);
    await model.toggle(item.id);list();note(item.off?'Source is active.':'Source paused. Aero will skip it.');panel.scrollTop=0;
   }));
   actions.append(button('Remove',()=>{confirm.hidden=false;confirm.scrollIntoView({block:'nearest'})},'kb-action kb-danger'));
  }
  const confirm=el('div','kb-confirm');confirm.hidden=true;
  confirm.append(el('p','','Remove this source from your library? Earlier chats keep their text.'),
   button('Remove source',async()=>{if(!canEdit()||waiting)return;await model.remove(item.id);list();note('Source removed.');panel.scrollTop=0},'kb-action kb-danger'),
   button('Cancel',()=>confirm.hidden=true));
  body.append(actions,confirm);
  let i=0;
  const more=button('Read more',next);
  function next(){
   more.remove();let n=0;
   while(i<item.sections.length&&n<12){
    const part=item.sections[i++];body.append(el('h5','',part.label),el('p','kb-quote',(part.question?part.question+'\n':'')+part.text));n++;
   }
   if(i<item.sections.length)body.append(more);
  }
  next();
 }
 function lesson(pair=true,previous=null){
  note('');
  const body=page(previous?'Edit source':pair?'Teach a reply':'Add a note');
  const form=el('form','kb-lesson');
  const addField=(title,placeholder,max,value,wide=false)=>{
   const label=el('label','',title),field=el(wide?'textarea':'input');
   field.required=true;field.maxLength=max;field.placeholder=placeholder;field.value=value||'';
   label.append(field);form.append(label);return field;
  };
  const title=addField(pair?'Question':'Title',pair?'When does the design review start?':'Design brief',pair?1000:140,previous?.sections[0].question||previous?.title);
  const content=addField(pair?'Answer':'Text',pair?'The design review starts at 11 am IST.':'Paste notes or research here…',pair?5000:500000,previous?.sections[0].text,true);
  const save=control('check',previous?'Save changes':pair?'Save answer':'Save note',null,'kb-primary');save.type='submit';
  form.append(el('p','kb-help',pair?'Saving the same question updates its answer.':'Notes with the same title replace the older copy.'),save);
  form.onsubmit=async e=>{
   e.preventDefault();
   if(!title.value.trim()||!content.value.trim())return note('Complete both fields.',true);
   if(!canEdit()||waiting)return note('Please finish the current task first.',true);
   save.disabled=true;
   try{
    const row=normalize({title:title.value,kind:pair?'Q&A':previous?.kind||'Note',sections:[{label:pair?'Saved reply':'Note',question:pair?title.value:'',text:content.value}]});
    const entries=await model.add([row],previous?.id);
    model.focus('');
    list();panel.scrollTop=0;note(model.offline?'Saved for this session only.':'Ready to use in chat.');
    detail(entries[0]);sync();
   }catch(err){note(err.message,true)}finally{save.disabled=false}
  };
  body.append(form);title.focus();
 }
 function share(){
  note('');
  const body=page('Website knowledge');
  body.append(el('p','kb-help','Select the sources visitors may read. Their titles and full text become public on GitHub. Keep existing website sources checked to retain them.'));
  const chosen=new Set(model.all.filter(s=>s.public).map(s=>s.id));
  const boxes=[],agree=el('input'),owner=el('details','kb-owner');
  const message=el('p','kb-help'),form=el('div'),key=el('input','key-field');
  const retry=button('Retry connection',()=>check(state==='disabled'?'enable':'retry'));
  const send=button('Publish reviewed selection',publish,'kb-primary');
  const save=control('down','Export website file',()=>{
   const data=selection();
   if(!data)return;
   download(data,'aero-knowledge.json');
   note('Exported aero-knowledge.json. Check the existing website file before replacing it on GitHub.');
   showLinks();panel.scrollTop=0;
  },'kb-primary');
  const issues={
   checking:'Checking your connection…',
   disabled:'Cloud AI is off for this browser. Choose Use cloud AI to connect. General questions and recent replies will go to Cloudflare AI. Your selection stays here until you publish.',
   config:'Could not load aero-config.json. Retry to read the website configuration again.',
   address:'The service address differs from the Aero publishing address. Check aero-config.json before entering a key.',
   offline:'Aero could not reach the Worker. Retry the connection or export your selection for manual upload.',
   secrets:'The Worker is online with owner publishing turned off. Check GITHUB_CONTENTS_TOKEN and AERO_PUBLISH_KEY in the Worker secrets, deploy the settings and check again.',
   local:'Open https://www.socialmania99.com/ to publish securely. You can still export your selection here.',
   library:'The existing website lessons could not be verified. Export your selection first. Reload the site and check the published lessons before replacing them.',
   changed:'The public file has changed. Reload after deployment and review the new selection before publishing.',
   outdated:'The browser loaded an older version of Aero. Press Ctrl + F5 to load the latest files.',
   ready:'Enter your Aero publishing key. Keep your GitHub token and backup code private.',
   sending:'Publishing your reviewed selection…'
  };
  let state='',busy=false,checking=false;
  function showLinks(){
   const links=el('div','kb-actions');
   for(const [label,path] of [['Check current file','blob/main/aero-knowledge.json'],['Open GitHub upload','upload/main']]){
    const a=el('a','kb-action',label);
    a.href='https://github.com/Socialmania99/Socialmania99.github.io/'+path;
    a.target='_blank';a.rel='noopener noreferrer';links.append(a);
   }
   status.append(links);
  }
  function selection(){
   if(!agree.checked||busy)return;
   const rows=model.website(chosen);
   if(new Set(rows.sources.map(r=>r.title.toLowerCase())).size!==rows.sources.length){
    note('Choose only one version of each title.',true);panel.scrollTop=0;return;
   }
   return rows;
  }
  function syncButtons(){
   for(const box of boxes)box.disabled=busy;
   agree.disabled=busy;
   save.disabled=busy||!agree.checked;
   save.lastChild.textContent='Export website file ('+chosen.size+')';
   send.disabled=busy||state!=='ready'||!agree.checked||!key.value.trim();
   key.disabled=busy||state!=='ready';
  }
  function show(next,text=issues[next]){
   state=next;
   message.textContent=text;
   form.hidden=state!=='ready';
   if(form.hidden)key.value='';
   retry.hidden=!['disabled','config','offline','secrets'].includes(state);
   retry.textContent=state==='disabled'?'Use cloud AI':state==='secrets'?'Check again':'Retry connection';
   syncButtons();
   if(owner.open&&owner.isConnected&&!panel.hidden){
    requestAnimationFrame(()=>{if(status.hidden&&owner.open&&owner.isConnected)owner.scrollIntoView({block:'nearest'})});
   }
  }
  async function check(action){
   if(checking||busy||state==='changed'||state==='published')return;
   if(location.protocol!=='https:')return show('local');
   if(!model.publicHash||model.publicError)return show('library');
   if(!publisher?.status)return show('outdated');
   checking=true;show('checking');
   try{show(await publisher.status(action))}catch{show('offline')}
   finally{checking=false}
  }
  async function publish(){
   if(send.disabled||!owner.open||!canEdit()||state!=='ready')return;
   const library=selection();
   if(!library||!model.publicHash||model.publicError)return;
   const secret=key.value.trim();key.value='';syncButtons();
   if(!/^[\x21-\x7e]{32,200}$/.test(secret)||/^(github_pat_|gh[pousr]_|AERO-)/i.test(secret)){
    show('ready','Use your private AERO_PUBLISH_KEY. GitHub tokens and recovery codes cannot be used here.');return;
   }
   const count=library.sources.length;
   const prompt=count?'Replace the public knowledge on Socialmania99.github.io with '+count+' reviewed source'+(count===1?'':'s')+'?':'Remove all published lessons from the website?';
   if(!confirm(prompt+' This creates a public GitHub commit.'))return;
   note('');busy=true;show('sending');
   try{
    const reply=await publisher.send(secret,{base:model.publicHash,confirmed:true,library});
    model.publicHash='';
    const done='Published to GitHub · '+reply.commit.slice(0,8)+'. Reload after Pages deploys.';
    show('published',done);note(done);panel.scrollTop=0;
   }catch(e){
    const errors={
     'github-read':'The Worker could not read aero-knowledge.json on main. Check that the file exists and that the GitHub token in Cloudflare is valid for the website repository.',
     'github-write':'GitHub declined the update after the Worker read the file. Check the token’s Contents permission (Read and write) for Socialmania99.github.io and the rules for main.',
     'owner-key':'The owner key was rejected. Enter the same AERO_PUBLISH_KEY you saved in Cloudflare.',
     'origin':'Open www.socialmania99.com to use the production Worker.',
     'changed':issues.changed,
     'disabled':issues.secrets,
     'size':'The selection is too large. Reduce it or export for manual upload.',
     'slow-down':'Too many requests. Wait a minute before retrying.',
     'unavailable':'The Worker could not complete the request. Check GitHub for a commit before retrying.'
    };
    const text=errors[e.code]||(e.status===409?issues.changed:e.status===413?errors.size:e.status===429?errors['slow-down']:e.status===400?'The Worker could not validate these sources. Review the selected lessons before publishing.':'Publication was not confirmed. Check GitHub for a commit before retrying.');
    show(e.status===409?'changed':e.code==='disabled'?'secrets':'ready');
    note(text+' Your selections are still here. You can use Export website file for manual upload.',true);
    showLinks();panel.scrollTop=0;
   }finally{busy=false;syncButtons()}
  }
  for(const row of model.all){
   const line=el('label','kb-select'),box=el('input');
   box.type='checkbox';box.checked=chosen.has(row.id);boxes.push(box);
   box.onchange=()=>{
    if(box.checked)chosen.add(row.id);else chosen.delete(row.id);
    agree.checked=false;key.value='';note('');syncButtons();
   };
   line.append(box,el('span','',(row.public?'Website · ':'Private · ')+row.title));body.append(line);
  }
  const consent=el('label','kb-select');
  agree.type='checkbox';agree.onchange=()=>{if(!agree.checked)key.value='';syncButtons()};
  consent.append(agree,el('strong','','I reviewed the selected text for public use.'));
  const summary=el('summary','','Publish as website owner');
  owner.style.paddingBottom='10px';
  message.setAttribute('role','status');
  key.type='password';key.placeholder='Private publishing key';key.autocomplete='off';key.spellcheck=false;
  key.setAttribute('aria-label','Owner publishing key');key.oninput=syncButtons;
  form.append(key,send);
  owner.append(summary,message,retry,form);
  addArrow(owner);
  owner.addEventListener('toggle',()=>{
   if(owner.open)check();
   else{key.value='';syncButtons()}
  });
  body.append(consent,save,owner);
  show('checking');
 }
 function choose(){
  if(waiting||!canEdit())return;
  picker.value='';picker.click();
 }
 async function upload(files){
  if(waiting||!files.length||!canEdit())return;
  if(files.length>12){view(true);return note('Select up to 12 files at once.',true)}
  waiting=true;list();view(true);nav.inert=true;$('kb-home').inert=true;
  $('brain').disabled=true;
  const results=[],issues=[];
  try{
   for(const file of files){
    const progress=text=>note(file.name+' · '+text);
    try{
     progress('Reading…');
     const records=await readFile(file,progress);
     if(!records.length)throw Error('No sources in this backup.');
     progress('Indexing…');
     results.push(...await model.add(records));
    }catch(err){issues.push(file.name+' — '+(err.message||'Could not import.').slice(0,165))}
   }
   const finished=results.length?(results.length===1?results[0].title:results.length+' sources')+' ready. ':'';
   note(finished+issues.join('\n')+(model.offline?' Session storage only.':''),!!issues.length);
   if(results.length)model.focus('');
   list();panel.scrollTop=0;
   if(results.length&&!issues.length){
    const ask=button('Ask Aero',()=>{if(results.length===1)focus(results[0]);else view(false)},'kb-go');status.append(ask);
   }
  }finally{waiting=false;nav.inert=false;$('kb-home').inert=false;$('brain').disabled=false}
 }
 function decorate(row,card){
  if(!row.refs?.length)return;
  const refs=el('div','kb-refs');
  for(const ref of row.refs){
   const details=el('details','kb-citation'),head=el('summary');
   head.append(icon('file'),el('span','',ref.title+' · '+ref.label));
   details.append(head,el('p','',ref.quote));
   const found=model.all.find(s=>s.id===ref.id);
   if(found)details.append(button('View source',()=>{
    const current=model.all.find(s=>s.id===ref.id);
    if(current){note('');detail(current)}
    else{list();note('This source is no longer in your library.')}
    view(true);
   },'kb-go'));
   refs.append(details);
  }
  card.append(refs);
 }
 $('kb-auto').onclick=()=>{model.setAuto(!model.auto);list()};
 $('kb-add').onclick=()=>lesson();$('kb-paste').onclick=()=>lesson(false);
 $('kb-filter').oninput=e=>{sourceFilter=e.target.value.toLowerCase();list()};
 $('kb-drop').onclick=$('kb-attach').onclick=choose;
 picker.onchange=()=>upload([...picker.files]);
 $('kb-backup').onclick=()=>download(model.backup(),'Aero-private-sources.json');
 $('kb-share').onclick=share;
 chat.onclick=()=>{showMemory(false);view(false)};
 train.onclick=()=>{note('');list();view(true)};
 $('ask').addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();$('ask').classList.add('kb-drag')}});
 $('ask').addEventListener('dragleave',e=>{if(!$('ask').contains(e.relatedTarget))$('ask').classList.remove('kb-drag')});
 $('ask').addEventListener('drop',e=>{e.preventDefault();$('ask').classList.remove('kb-drag');upload([...e.dataTransfer.files])});
 return {model,decorate,sync,get waiting(){return waiting},
  async load(saving){await model.open(saving);list();sync();note(model.publicError?'Could not load website sources. Personal sources are still available.':'',model.publicError)},
  close(){if(!waiting)view(false,false)},
  async clear(){await model.clear();list();sync();note('')},
  async learn(q){const item=await model.learn(q);if(item){model.focus('');sync();return {text:(item.kind==='Q&A'?'I learned this answer':'I saved this fact')+(model.session?' for this session.':'.')+' You can review it in Train Aero.',kind:'Learned',options:item.kind==='Q&A'?[item.sections[0].question]:[],refs:[{id:item.id,quote:item.sections[0].text,title:item.title,label:item.sections[0].label}]}}},
  search(q,book){return model.search(q,book)}
 };
}
