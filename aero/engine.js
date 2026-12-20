import {libraryModel} from '../knowledge.js?v=studio3';
import {readFile,formats} from '../read-sources.js?v=1';
import {directAnswer} from './direct.js';
import {key} from '../memory.js?v=studio3';
export {formats};
const host='https://socialmania99-aero.socialmania99.workers.dev';
const get=async url=>{
 const res=await fetch(url,{credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw Error();return res.json()
};
export let service=null;
export async function connect(){
 try{
  const cfg=await get('./aero-config.json');
  if(cfg.endpoint!==host)throw Error();
  const info=await get(host+'/v1/status');
  if(info.api!=='aero-v1')throw Error();
  service=info;
 }catch{service=null}
 return service;
}
const reasons={'guest-limit':'The daily image allowance for this network has been used. Try again after midnight UTC.','daily-limit':'The shared daily allowance is used up. Try again after midnight UTC.','slow-down':'Please wait a minute before trying again.',restricted:'Please use a family-friendly prompt.',screening:'The safety check is unavailable. Try again later.',render:'Image rendering failed. Try again later.',paused:'The service is paused.',prompt:'Describe the image in 3 to 1,000 characters.',origin:'Cloud AI is available on the official Socialmania99 website.'};
async function post(path,data,signal){
 try{
  const res=await fetch(host+'/v1/'+path,{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal});
  const val=await res.json();
  if(!res.ok)throw Object.assign(new Error(Object.hasOwn(reasons,val.error)?reasons[val.error]:'The AI service couldn’t complete this request. Try again later.'),{known:true});
  return val
 }catch(e){if(e.known)throw e;throw Error('Connection interrupted. Check your network. The request may still count toward usage.')}
}
const bank=libraryModel();
export const libraryReady=bank.open(false).catch(()=>{});
const noHistory={neighbors:()=>[],blocked:()=>false};
export function lookup(q){
 bank.focus('');
 const found=bank.search(q,noHistory);
 if(!found?.refs?.length)return;
 const ref=found.refs[0],src=bank.all.find(s=>s.id===ref.id);
 const exact=src?.sections.find(p=>p.question&&key(p.question)===key(q));
 return {answer:directAnswer(exact?.text||found.text,q),source:ref.title,exact:!!exact}
}
export async function documentIndex(file){
 const records=await readFile(file,()=>{});
 if(!records.length)throw Error('No readable text found.');
 const db=libraryModel();db.session=true;await db.add(records);
 const full=records.flatMap(r=>r.sections.map(s=>(s.question?s.question+'\n':'')+s.text)).join('\n\n');
 return {name:file.name,samples(){
   const n=Math.min(16,Math.ceil(full.length/900));
   return Array.from({length:n},(_,i)=>{const j=n===1?0:Math.floor(i*Math.max(0,full.length-900)/(n-1));return full.slice(j,j+900)})
  },excerpt(q){
   if(full.length<=3500)return full;
   db.focus('');const result=db.search(q,noHistory);
   if(result?.grounding)return result.grounding.slice(0,3500);
   if(/summari[sz]|outline|overview|summary|key points/i.test(q)){
    return [0,.33,.66,1].map(t=>full.slice(Math.floor(t*(full.length-845)),Math.floor(t*(full.length-845))+845)).join('\n[…]\n')
   }
   return ''
 }};
}
export async function chat(q,history,prefs,evidence,signal){
 const previous=evidence?[]:history.filter(r=>r.cloud&&!r.file).slice(-4).map(r=>[r.q.slice(0,320),r.answer.slice(0,620)]);
 const val=await post('chat',{question:q,previous,language:prefs.language,tone:prefs.tone,evidence},signal);
 if(typeof val.answer!=='string'||!val.answer.trim())throw Error('No response received.');
 return {answer:directAnswer(val.answer,q),cloud:true,source:val.example?.title||''}
}
export async function render(q,style,signal,member){
 const val=member?await member({mode:'run',id:crypto.randomUUID(),kind:'basic',confirm:true,style,prompt:q},signal):await post('image',{confirmed:true,prompt:q,style},signal);
 if(!['image/png','image/jpeg'].includes(val.mime)||typeof val.image!=='string'||val.image.length>8000000)throw Error('Unable to load this image.');
 const blob=new Blob([Uint8Array.from(atob(val.image),s=>s.charCodeAt(0))],{type:val.mime});
 const url=URL.createObjectURL(blob),img=new Image();
 try{img.src=url;await img.decode()}catch{throw Error('Image download incomplete.')}finally{URL.revokeObjectURL(url)}
 return {blob,style}
}
let db;
export async function store(method,data){
 db??=new Promise((resolve,reject)=>{
  const request=indexedDB.open('aero-studio-guest-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('chats',{keyPath:'id'});
  request.onerror=()=>reject(request.error);request.onsuccess=()=>resolve(request.result)
 });
 const opened=await db;
 return new Promise((resolve,reject)=>{
  const tx=opened.transaction('chats',method==='getAll'?'readonly':'readwrite');
  const table=tx.objectStore('chats'),request=data===undefined?table[method]():table[method](data);
  tx.oncomplete=()=>resolve(request.result);tx.onabort=()=>reject(tx.error)
 })
}
