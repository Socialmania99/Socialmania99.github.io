import {readFile,formats,normalizeSource as normalize} from './read-sources.js?v=1';
import {libraryModel} from './knowledge.js?v=2';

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
  body.append(el('p','kb-help','Only the selected text and source names will be public after you upload the file. Review the full text first. Chat history stays private.'),
   el('p','kb-help','Keep existing website sources checked to retain them. Upload the exported file beside index.html in your website repository.'));
  const chosen=new Set(model.all.filter(s=>s.public).map(s=>s.id));
  const save=control('down','Export website file',()=>{
   if(!agree.checked)return;
   const rows=model.website(chosen);
   if(new Set(rows.sources.map(r=>r.title.toLowerCase())).size!==rows.sources.length)return note('Choose only one version of each title.',true);
   download(rows,'aero-knowledge.json');note('Exported. Nothing was uploaded.');
  },'kb-primary');
  const consent=el('label','kb-select'),agree=el('input');agree.type='checkbox';
  const update=()=>{agree.checked=false;save.disabled=true;save.lastChild.textContent='Export website file ('+chosen.size+')'};
  for(const row of model.all){
   const line=el('label','kb-select'),box=el('input');
   box.type='checkbox';box.checked=chosen.has(row.id);
   box.onchange=()=>{if(box.checked)chosen.add(row.id);else chosen.delete(row.id);update()};
   line.append(box,el('span','',(row.public?'Website · ':'Private · ')+row.title));
   body.append(line);
  }
  agree.onchange=()=>save.disabled=!agree.checked;
  consent.append(agree,el('strong','','I reviewed the selected text for public use.'));
  body.append(consent,save);
  // Direct publishing is available only if the Worker has both owner secrets.
  // The password is sent once over HTTPS and never saved in browser storage.
  if(publisher?.ready()&&model.publicHash&&!model.publicError){
   const owner=el('details','kb-owner'),input=el('input','key-field');
   input.type='password';input.placeholder='Private publishing key';input.autocomplete='off';
   input.setAttribute('aria-label','Owner publishing key');
   const publish=button('Publish reviewed selection',async()=>{
    if(!agree.checked||!input.value.trim()||publish.disabled)return note('Confirm the review and enter your owner key.',true);
    const library=model.website(chosen);
    if(new Set(library.sources.map(r=>r.title.toLowerCase())).size!==library.sources.length)return note('Select only one version of each title.',true);
    if(!confirm('Replace the public knowledge on Socialmania99.github.io with '+library.sources.length+' reviewed sources? This creates a public GitHub commit.'))return;
    const secret=input.value.trim();input.value='';publish.disabled=true;save.disabled=true;
    try{
     const reply=await publisher.send(secret,{base:model.publicHash,confirmed:true,library});
     model.publicHash='';
     note('Published to GitHub · '+reply.commit.slice(0,8)+'. Reload after Pages deploys.');
     owner.remove();
    }catch(e){
     note(e.status===409?'The website data changed. Reload after deployment and review the selection again.':e.status===403?'Incorrect owner key.':e.status===413?'Use the website file export to upload this larger library.':'Publishing failed. Check the Worker permissions or download the website file.',true);
    }finally{publish.disabled=false;save.disabled=!agree.checked;panel.scrollTop=0}
   },'kb-action');
   owner.append(el('summary','','Publish as website owner'),el('p','kb-help','This replaces the public knowledge file on main. Use the owner key for your Worker. Never paste a GitHub token here.'),input,publish);
   owner.addEventListener('toggle',()=>{if(!owner.open)input.value=''});
   $('ask').addEventListener('close',()=>{input.value=''}, {once:true});
   body.append(owner);
  }
update();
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
