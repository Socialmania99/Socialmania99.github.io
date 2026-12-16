import {normalizeSource} from './read-sources.js?v=1';
import {libraryModel} from './knowledge.js';
export const site='https://www.socialmania99.com', edge='https://socialmania99-aero.socialmania99.workers.dev';
export const repo='https://github.com/Socialmania99/Socialmania99.github.io';
export const trusted=[site,'https://socialmania99.com','https://socialmania99.github.io'].includes(location.origin)&&window.top===window;
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const pack=sources=>({format:'aero-sources-1',sources});
export const bytes=sources=>new TextEncoder().encode(JSON.stringify(pack(sources),null,2)+'\n').length;
export function normalize(list){
 if(!Array.isArray(list)||list.length>120)throw Error('Use up to 120 sources.');
 const next=list.map(normalizeSource);
 if(bytes(next)>700000) throw Error('This library exceeds the 700 KB publishing limit. Shorten the text or select fewer sources.');
 return next;
}
export async function index(sources){
 const m=libraryModel();m.session=true;
 await m.set(sources.map((s,i)=>({...s,id:'studio-'+i,public:true})));
 return q=>{m.focus('');return m.search(q,{neighbors:()=>[],blocked:()=>false})};
}
export async function sha(raw){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(raw)));
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
async function get(url){
 const res=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9000)});
 if(!res.ok)throw Error('Could not load '+url);
 return res.json();
}
export async function loadPublic(){
 const raw=await get('./aero-knowledge.json');
 if(raw.format!=='aero-sources-1')throw Error('Unsupported public library.');
 const list=normalize(raw.sources);
 if(list.some((s,i)=>s.sections.length!==raw.sources[i].sections.length))throw Error('Unreadable sections in the public file.');
 return {list,hash:await sha(raw)};
}
export async function status(){
 if(!trusted)return {};
 const cfg=await get('./aero-config.json');
 if(cfg.endpoint!==edge)throw Error('Unexpected service address.');
 const state=await get(edge+'/v1/status');
 if(state.api!=='aero-v1'||state.publishVersion<2)throw Error('Incompatible backend.');
 return state;
}
export function validKey(k){
 return /^[\x21-\x7e]{32,200}$/.test(k)&&!/^(?:gh[pousr]_|github_pat_|AERO-|sk-)/i.test(k);
}
export async function publish(k,base,list){
 if(!trusted||!validKey(k)||!(await status()).owner)throw Error('Check your owner key and website address.');
 const res=await fetch(edge+'/v1/publish',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(39000),
  headers:{Authorization:'Bearer '+k,'Content-Type':'application/json'},
  body:JSON.stringify({confirmed:true,base,library:pack(normalize(list))})});
 const data=await res.json();
 const reason={'owner-key':'The owner key was rejected. Check AERO_PUBLISH_KEY.','github-read':'The Worker could not read the repository. Check GitHub access.','github-write':'GitHub did not confirm the write. Check the commit history and repository permissions.','slow-down':'Rate limit reached. Wait a minute and try again.',size:'The library is too large.',changed:'GitHub has a newer version. Wait for Pages, then refresh and reconcile your draft.'};
 if(!res.ok||!/^[a-f0-9]{40}$/.test(data.commit||''))throw Object.assign(Error(reason[data.error]||'Publication was not confirmed. Check GitHub before retrying.'),{conflict:res.status===409});
 return data.commit;
}
// Treat an edit and its checkpoint as one transaction. Defend against two
// open tabs without copying the publishing key or reading chat databases.
export async function store(){
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open('sm-aero-studio',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('state');r.result.createObjectStore('history',{autoIncrement:true})};
  r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>no(Error('Storage unavailable.'));
 });
 db.onversionchange=()=>db.close();
 const read=(name,query)=>new Promise((ok,no)=>{const req=query(db.transaction(name).objectStore(name));req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
 return {
  read:()=>read('state',s=>s.get('draft')),
  history:async()=>(await read('history',s=>s.getAll())).reverse(),
  save(current,next,action,clear=false){
   return new Promise((ok,no)=>{
    const tx=db.transaction(['state','history'],'readwrite'),s=tx.objectStore('state'),h=tx.objectStore('history');
    let stale=false;
    const req=s.get('draft');
    req.onsuccess=()=>{
     if(req.result?.revision!==current?.revision){stale=true;tx.abort();return}
     if(clear){s.delete('draft');h.clear();return}
     if(current&&action){
      h.add({list:current.list,at:Date.now(),action});
      const ks=h.getAllKeys();
      ks.onsuccess=()=>{for(const k of ks.result.slice(0,-20))h.delete(k)};
     }
     s.put(next,'draft');
    };
    tx.oncomplete=()=>ok(next);
    tx.onabort=()=>no(Error(stale?'Another tab changed this workspace. Reload before editing.':'Could not save. Check available browser storage.'));
   });
  }
 };
}
export function changes(base,list){
 const pending=new Set(base.map((s,i)=>i));
 const before=list.map(s=>{const i=base.findIndex((b,i)=>pending.has(i)&&equal(s,b));if(i>=0)pending.delete(i);return i});
 const entries=list.map((s,i)=>{
  if(before[i]>=0)return {status:'Unchanged',source:s,previous:base[before[i]]};
  const j=base.findIndex((b,j)=>pending.has(j)&&b.title===s.title);
  if(j>=0)pending.delete(j);
  return {status:j<0?'Added':'Edited',source:s,previous:base[j]};
 });
 return [...entries,...Array.from(pending,i=>({status:'Removed',previous:base[i]}))];
}
