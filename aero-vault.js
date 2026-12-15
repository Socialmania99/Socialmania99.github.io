// The recovery key never leaves this browser. Independent derived keys protect
// blob encryption and access to its corresponding private storage object.
const utf=new TextEncoder();
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const sha=async value=>new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode(value)));
const id='aero-snapshot-1';
const label=utf.encode('aero-memory-v1');
const node=s=>document.getElementById('vault-'+s);
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const keyFor=async code=>crypto.subtle.importKey('raw',await sha('aero-encryption-v1|'+code),'AES-GCM',false,['encrypt','decrypt']);
const tokenFor=async code=>hex(await sha('aero-access-v1|'+code));
const encode=buf=>{
 const a=new Uint8Array(buf);
 let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));
 return btoa(s);
};
export async function seal(code,snapshot){
 const bytes=utf.encode(JSON.stringify(snapshot));
 if(bytes.length>336000)throw error('This backup is too large. Keep a local export or reduce the number of lessons.');
 const iv=random(12);
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:label},await keyFor(code),bytes);
 return encode(iv)+encode(data);
}
export async function unseal(code,blob){
 const data=Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12),additionalData:label},await keyFor(code),data.slice(12));
 const record=JSON.parse(new TextDecoder().decode(clear));
 if(record.format!=='aero-backup-1'||!Array.isArray(record.turns)||!Array.isArray(record.lessons)||record.turns.length>150||record.lessons.length>120)throw Error('Invalid backup');
 return record;
}
function error(s){return Object.assign(Error(s),{notice:s})}
function snapshot(book,kb){
 // Deliberately exclude file answers, citations, original files and generated
 // research replies. Chat questions and corrections are still private data.
 const turns=book.history.filter(t=>!t.refs?.length&&!t.interrupted).slice(-150)
 .map(({id,time,q,text,correction,vote,kind,project,forget,generated,cloud})=>({id,time,q,text,correction,vote,kind,project,forget,generated,cloud}));
 const lessons=kb.model.backup().sources.filter(s=>s.kind==='Chat'||s.kind==='Q&A');
 return {format:'aero-backup-1',turns,lessons};
}
export function backupUI({brain,kb,book,saving,canEdit,restore}){
 let profile=null,busy=false,autoSaving=false,queued=false,timer,paused=false,notice='';
 try{
  const item=JSON.parse(localStorage.getItem(id));
  if(/^AERO-[0-9a-f]{64}$/.test(item?.code))profile=item;
 }catch{}
 function write(item){
  if(item)localStorage.setItem(id,JSON.stringify(item));else localStorage.removeItem(id);
  profile=item;
 }
 function draw(){
  const online=!!(brain.endpoint&&brain.enabled&&brain.service?.memory&&crypto.subtle);
  node('box').hidden=!online&&!profile;
  const canUse=online&&saving();
  node('new').hidden=!!profile;
  node('saved').hidden=!profile;
  node('enable').disabled=node('restore').disabled=!canUse||busy;
  node('save').disabled=!canUse||busy||paused;
  node('delete').disabled=!profile||busy;
  node('status').textContent=busy?'Working…':notice||(!saving()?'Paused while memory is off.':!online?'Cloud backup is paused.':profile?'Encrypted backup active. Changes save automatically.':'Optional • Off');
  if(node('code').type==='text'&&profile)node('code').value=profile.code;
 }
 function reason(e){
  if(e.status===409){paused=true;return 'Another tab changed this backup. Automatic saves paused. Reopen this page and check before saving.'}
  if(e.status===404)return 'No backup found. Check your code or the 30-day expiry.';
  if(e.status===429)return 'Backup limit reached. Your changes remain on this device. Try Save later.';
  return e.notice||'Could not complete the backup request. Check the connection and retry.';
 }
 async function send(op,code,data={}){
  return brain.post('memory',{op,...data},{timeout:14000,token:await tokenFor(code)});
 }
 async function attempt(fn){
  if(busy||!canEdit())return;
  busy=true;autoSaving=fn===upload;draw();
  try{await fn()}catch(e){notice=reason(e)}
  finally{busy=false;autoSaving=false;draw();if(queued){queued=false;change()}}
 }
 async function upload(){
  if(!saving()||!brain.enabled||paused)return;
  if(!profile){
   const code='AERO-'+hex(random(32));
   write({code,endpoint:brain.endpoint,revision:''});
  }
  if(profile.endpoint!==brain.endpoint)throw error('This backup belongs to a different backend.');
  const blob=await seal(profile.code,snapshot(book,kb));
  const response=await send('write',profile.code,{blob,revision:profile.revision});
  write({...profile,revision:response.revision});
  notice='Saved '+new Date().toLocaleTimeString()+'. Keep your recovery code private.';
 }
 function change(){
  if(!profile||!saving()||!brain.enabled||paused)return;
  if(busy){queued=true;return}
  clearTimeout(timer);
  timer=setTimeout(()=>{if(!profile)return;if(!canEdit()){change();return}attempt(upload)},850);
 }
 async function remove(){
  clearTimeout(timer);queued=false;
  if(!profile)return;
  if(brain.endpoint!==profile.endpoint)throw error('Use the original backend to delete this backup.');
  await send('remove',profile.code);
  write(null);hideKey();paused=false;notice='The connected cloud backup was deleted.';
 }
 function hideKey(){
  node('code').value='';node('code').type='password';node('show').textContent='Show recovery code';
 }
 node('enable').onclick=node('save').onclick=()=>attempt(upload);
 node('show').onclick=()=>{
  if(node('code').type==='text')return hideKey();
  node('code').type='text';node('code').value=profile.code;node('code').select();node('show').textContent='Hide code';
 };
 node('delete').onclick=()=>{if(confirm('Delete the connected cloud backup? Your local chats stay here.'))attempt(remove)};
 node('restore').onclick=()=>attempt(async()=>{
  const code=node('entry').value.trim();node('entry').value='';
  if(!/^AERO-[0-9a-f]{64}$/.test(code))throw error('Paste the full recovery code, starting with AERO-.');
  if(book.history.length||kb.model.local.length)throw error('To avoid overwriting data, restore in a new browser profile with no local chats or sources.');
  const response=await send('read',code);
  const record=await unseal(code,response.blob);
  if(!confirm('Restore '+record.turns.length+' chat turns and '+record.lessons.length+' lessons to this browser?'))return;
  await restore(record);
  notice='Restored a private copy. Automatic backup stays off here to protect your original.';
 });
 node('box').addEventListener('toggle',()=>{if(!node('box').open)hideKey()});
 document.getElementById('ask').addEventListener('close',()=>{hideKey();node('entry').value=''});
 draw();
 return {draw,change,get busy(){return busy},get restoring(){return busy&&!autoSaving},get connected(){return !!profile},
  async erase(){
   clearTimeout(timer);
   try{await remove()}catch{paused=true;notice='Could not delete the remote backup. Retry Delete backup in Memory and AI.'}
   draw();
  }};
}
