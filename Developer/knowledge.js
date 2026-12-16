import {key} from '../UPLOAD/memory.js?v=studio3';
import {normalizeSource,decodePack} from './read-sources.js?v=1';

const skip=new Set(('whats s question answer reply info information does listed stated could u us get learn file provide result where whose do why a an and are as at be by can could did do does for from had has have here how i in into is it me of on or our please that the their there these they this to was we were what when where which who why will with would you your about tell give show find much many per according using based know say says said did file files research paper document report source sources notes text data uploaded upload explain summary summarize summarise key main results findings').split(' '));
const synonyms={meeting:"meet",met:"meet",meets:"meet",count:"quantity",amount:"quantity",copies:"quantity",visitors:"visitor",offices:"office",timing:"time",timings:"time",costs:'price',cost:'price',pricing:'price',prices:'price',fee:'price',fees:'price',charge:'price',launches:'launch',launching:'launch',launched:'launch',released:'launch',release:'launch',releasedate:'launch',respondents:'participant',people:'participant',participants:'participant',enrolled:'participant',users:'user',supports:'support',supported:'support',opened:'open',opens:'open',closes:'close',starts:'start',deadline:'due',percentage:'percent',increased:'increase',colour:'color',favourite:'favorite',located:'location',headquartered:'headquarters',contacting:'contact',shipping:'ship',ships:'ship',minutes:'minute',seconds:'second',saved:'save'};
function terms(value){
 const raw=key(value).split(' ');
 return raw.filter(s=>s&&!skip.has(s)).map(s=>synonyms[s]||(s.length>4&&!/(?:us|ss|is)$/.test(s)?s.replace(/s$/,''):s));
}
const clean=s=>s.replace(/\s+/g,' ').trim();
const uniq=v=>[...new Set(v)];
const clip=(text,n=780)=>text.length<=n?text:text.slice(0,n-1).replace(/\s+\S*$/,'')+'…';
const splitSentences=s=>s.split(/(?<=[.!?।])\s+(?=[\p{L}\p{N}\p{P}])/u);
function passages(source){
 const out=[];
 source.sections.forEach(({text,label,question},section)=>{
  if(question){out.push({question,text,label,section});return}
  let chunk='',heading='',nth=0;
  const flush=()=>{
   if(chunk.trim())out.push({text:chunk.trim(),label:label+(nth?' · '+(nth+1):''),heading,section});
   nth++;chunk='';
  };
  const blocks=text.split(/\n\s*\n|\n(?=#{1,6}\s|Q(?:uestion)?\s*[:：])/i);
  for(const block of blocks){
   let paragraph=block.trim();
   if(!paragraph)continue;
   const md=paragraph.match(/^#{1,6}\s+([^\n]+)/);
   if(md){flush();heading=md[1].slice(0,140);paragraph=paragraph.slice(md[0].length).trim();if(!paragraph)continue}
   const qa=paragraph.match(/^Q(?:uestion)?\s*[:：]\s*(.+?)\s+A(?:nswer)?\s*[:：]\s*([\s\S]+)/i);
   if(qa){flush();out.push({question:qa[1],text:qa[2],label,heading,section});continue}
   if(!['CSV','TSV','XLSX'].includes(source.kind))paragraph=paragraph.replace(/([^.!?;:\n])\n(?=[a-z])/g,'$1 ');
   if(chunk.length>0)flush();
   for(const s of splitSentences(paragraph)){
    if(s.length+chunk.length>850)flush();
    for(let j=0;j<s.length;j+=800){
     if(j)flush();
     chunk+=(chunk?' ':'')+s.slice(j,j+800);
    }
   }
   chunk+='\n';
  }
  flush();
 });
 return out;
}
function build(list){
 const rows=[],freq=new Map();
 let size=0,chars=0;
 if(list.length>120)throw Error('Remove a source before adding more. The limit is 120.');
 for(const source of list){
  for(const part of source.sections)chars+=part.text.length+(part.question?.length||0);
  if(chars>4000000)throw Error('This library is full. Remove a file or use a shorter text.');
  if(source.off)continue;
  const title=terms(source.title.replace(/\.[\w]+$/,''));
  for(const p of passages(source)){
   if(rows.length>=18000)throw Error('Too many passages. Split or remove a large table.');
   const tf=new Map();
   const add=(word,n)=>tf.set(word,(tf.get(word)||0)+n);
   const body=terms(p.text);
   body.forEach(t=>add(t,1));
   terms(p.heading||'').forEach(t=>add(t,1.2));
   terms(p.question||'').forEach(t=>add(t,3.3));
   title.forEach(t=>add(t,.24));
   tf.forEach((v,t)=>freq.set(t,(freq.get(t)||0)+1));
   const length=Math.max(6,body.length);
   rows.push({...p,source,tf,length,id:rows.length});size+=length;
  }
 }
 return {rows,freq,mean:size/Math.max(1,rows.length)};
}
function sentence(row,query){
 if(row.question||row.text.length<220)return clip(row.text,1100);
 const lines=row.text.split(/\n+/).flatMap(splitSentences).map(clean).filter(Boolean);
 let best=0,rank=-1;
 lines.forEach((line,i)=>{
  const tokens=terms(line);
  const v=query.reduce((n,t)=>n+Number(tokens.includes(t)),0);
  if(v>rank){best=i;rank=v}
 });
 const line=lines[best]||row.text;
 const prefix=best>0&&/^(?:it|this|they|the result|these|its|their)\b/i.test(line)?lines[best-1]+' ':'';
 return clip(prefix+line+(line.length<85&&lines[best+1]?' '+lines[best+1]:''));
}
const shortTitle=s=>clip(clean(s),84);
function autoLesson(raw,auto){
 const q=raw.trim(), explicit=q.match(/^(?:please\s+)?(?:remember(?: this| that)?|learn(?: this| that)?|teach(?: aero)?|save (?:this )?fact|note)\s*[:：,]?\s+([\s\S]+)$/i);
 const body=(explicit?explicit[1]:q).trim();
 const pair=body.match(/^(?:Q(?:uestion)?:\s*)?(.+?)\s*(?:=>|→|\sA(?:nswer)?:\s)(.+)$/i);
 if(pair&&explicit)return {kind:'Q&A',title:shortTitle(pair[1]),sections:[{label:'Taught in chat',question:pair[1].trim(),text:pair[2].trim()}]};
 if(!body||/\?$/.test(body)||/^(?:how|which|can|could|do|does|who|please|what|why|would|is|are|explain|give|show|when|where|have|help|tell|summari[sz]e|don't|do not|forget|again|my name|call me|i am|i like|i love|i live|i prefer|i'm)\b/i.test(body))return;
 const claim=body.match(/^(.{2,96}?)\s+(is now|are now|is|are|was|will be|costs?|uses?|has|have|means|offers?|provides?|supports?|starts?|launch(?:es)?|opens?|closes?|holds?|contains?|includes?|requires?|ships?|runs?|works?|saves?|reduces?|improves?|takes?|needs?|covers?|lasts?|allows?)\s+(.+)/i);
 if(!explicit&&(!auto||!claim||body.includes('?')||body.length<9||/^(?:i|my|you|it|that|this|there|we|they|he|she|aero|here)\b/i.test(body)))return;
 if(!explicit&&/\b(?:password|passcode|private key|token|secret|otp|api key|credit card|bank account)\b/i.test(body))return;
 const title=claim&&/^(?:is|are|was|will be)(?: now)?$/i.test(claim[2])?claim[1]:body;
 return {kind:'Chat',title:shortTitle(title),sections:[{label:'Chat fact',text:body}]};
}
const uid=()=>Date.now().toString(36)+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-');
const fingerprint=r=>key(r.kind+' '+(r.sections[0]?.question&&r.kind==='Q&A'?r.sections[0].question:r.title));
const pack=items=>({format:'aero-sources-1',sources:items.map(normalizeSource)});
function storage(){
 let open;
 return async function run(data){
  const db=await (open??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('aero-library-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('sources',{keyPath:'id'});
   req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>reject(Error('Storage unavailable'));
  }));
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('sources',data?'readwrite':'readonly'),store=tx.objectStore('sources');
   const res=data?store.clear():store.getAll();
   if(data)for(const item of data)store.put(item);
   tx.oncomplete=()=>resolve(data||res.result);tx.onerror=tx.onabort=()=>reject(Error('Storage request failed'));
  });
 };
}
export function libraryModel(){
 const db=storage();
 let local=[],shared=[],index=build([]),active='',last=null,version=0,waiting=Promise.resolve();
 const model={publicHash:'',auto:true,session:false,offline:false,publicError:false,get all(){return [...local,...shared]},get local(){return local},get count(){return index.rows.length},
  get active(){return model.all.find(s=>s.id===active&&!s.off)},
  focus(id){active=id;last=null},
  backup(){return {format:'aero-sources-1',sources:local.map(s=>({...normalizeSource(s),off:!!s.off}))}},
  website(ids){return pack(model.all.filter(s=>ids.has(s.id)))},
  async open(saving){
   const operation=++version;
   model.session=!saving;model.offline=false;model.publicHash='';model.publicError=false;local=[];active='';last=null;
   try{model.auto=localStorage.getItem('aero-auto-learn')!=='off'}catch{}
   const restore=async()=>{
    if(!saving)return [];
    try{await waiting;return (await db()).map(s=>({...normalizeSource(s),id:s.id,off:!!s.off,time:s.time||0})).sort((a,b)=>b.time-a.time)}
    catch{model.offline=model.session=true;return []}
   };
   const common=async()=>{
    if(location.protocol==='file:')return [];
    try{
     const res=await fetch('./aero-knowledge.json',{cache:'no-store',signal:AbortSignal.timeout(5500)});
     if(!res.ok)throw Error();
     const data=await res.text();if(data.length>6000000)throw Error();
     const raw=JSON.parse(data);
     if(crypto.subtle){
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(raw)));
      if(version===operation)model.publicHash=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
     }
     return decodePack(raw).map((s,i)=>({...s,id:'web-'+i+'-'+key(s.title),public:true}));
    }catch{model.publicError=true;return []}
   };
   const [p,g]=await Promise.all([restore(),common()]);
   if(operation!==version)return;
   local=p;shared=g;
   try{index=build(model.all)}catch{shared=[];model.publicError=true;index=build(local)}
  },
  setAuto(value){model.auto=value;try{localStorage.setItem('aero-auto-learn',value?'on':'off')}catch{}},
  async set(items,erase=false){
   const next=build([...items,...shared]);
   local=items;index=next;last=null;if(!model.active)active='';
   if(!model.session||erase){
    const op=waiting.then(()=>db(items));waiting=op.catch(()=>{});
    try{await op}catch{model.session=model.offline=true;if(erase)throw Error('Browser storage could not be erased.')}
   }
   if(!erase)model.onchange?.();
  },
  async add(batch,replaces){
   let items=local.filter(s=>s.id!==replaces),result=[];
   for(const input of batch){
    const s=normalizeSource(input),signature=fingerprint(s);
    const row={...s,off:!!input.off,id:uid(),time:Date.now()};
    items=items.filter(x=>fingerprint(x)!==signature);
    items.unshift(row);result.push(row);
   }
   await model.set(items);
   return result;
  },
  async remove(id){await model.set(local.filter(x=>x.id!==id))},
  async toggle(id){await model.set(local.map(x=>x.id===id?{...x,off:!x.off}:x))},
  async clear(){active='';last=null;await model.set([],true)},
  async learn(q){
   const entry=autoLesson(q,model.auto);if(!entry)return;
   const [row]=await model.add([entry]);
   return row;
  },
  search(raw,book){
   const q=key(raw),scope=model.active;
   if(!index.rows.length)return;
   const prev=last,follow=prev&&/^(?:it |what about|how about|and |also |why$|what else|tell me more|more$|continue|when (?:is|was|will) it|where (?:is|was) it|how (?:many|much|long) (?:is|was|does|did|were) (?:it|that|they)|what (?:is|are|was|were|does|did) (?:its?|they|their|that)|summari[sz]e (?:it|this))/.test(q);
   const more=follow&&/^(?:what else|tell me more|more$|continue)/.test(q);
   const summary=/^(?:please )?(?:summari[sz]e|summary|outline|give me (?:a |the )?(?:summary|overview|key points)|key (?:points|findings)|what are the (?:key |main )?(?:findings|results))/.test(q);
   const named=model.all.find(s=>!s.off&&key(s.title.replace(/\.[a-z]+$/i,'')).length>=4&&(' '+q+' ').includes(' '+key(s.title.replace(/\.[a-z]+$/i,''))+' '));
   const target=scope||named||(follow||summary?prev?.source:null);
   let rows=target?index.rows.filter(r=>r.source===target):index.rows;
   const query=uniq(terms(raw)).slice(0,45);
   const askOnly=scope||summary||/\b(?:in (?:the |my )?(?:paper|file|study|document|report)|from (?:the |my )?(?:document|files?|report|study)|according to)\b/.test(q);
   const miss=()=>askOnly?{text:'I couldn’t find that in '+(scope?scope.title:'the active sources')+'. Try a different term or choose another source.',kind:'No matching passage',options:['Summarize this file']} :null;
   if(!query.length&&!summary&&!more&&!rows.some(row=>row.question&&key(row.question)===q))return miss();
   if(summary&&!target&&!query.length&&new Set(rows.map(r=>r.source.id)).size>1)return {text:'Choose one file in Train Aero, select Ask about this, then ask for a summary.',kind:'Sources',options:[]};
   const extras=follow&&!more?prev.query.filter(t=>!query.includes(t)).slice(0,4):[];
   // Positive feedback trains a nearest-neighbour query example for the
   // cited passage. The match is valid only while the source is active.
   const anchors=new Map();
   for(const hit of book.neighbors(raw,-1)){
    const ref=hit.row.refs?.[0];
    if(ref&&hit.row.vote===1&&!hit.row.correction&&hit.strength>=.66){
     const id=ref.id+'#'+ref.label;
     anchors.set(id,Math.max(anchors.get(id)||0,hit.strength));
    }
    if(anchors.size>=6)break;
   }
   const ranked=[];
   for(const row of rows){
    const prompt=key(row.question||'');
    const exact=!!prompt&&prompt===q;
    let n=0,score=0;
    for(const word of query){
     const tf=row.tf.get(word)||0;
     if(!tf)continue;
     n++;
     const idf=Math.log(1+(index.rows.length+.5)/(index.freq.get(word)+.5));
     score+=idf*(tf*2.3)/(tf+1.3*(.3+.7*row.length/index.mean));
    }
    const taught=anchors.get(row.source.id+'#'+row.label)||0;
    if(exact)score+=1000;
    else if(taught)score+=taught*4;
    if(!exact&&!more&&!summary){
     if(!taught){
      const matched=query.filter(t=>(row.tf.get(t)||0)>.25);
      if(!n||n<Math.ceil(query.length*(target ? 0.4 : 0.54)))continue;
      if(!matched.length&&!named)continue;
      if(query.length>=2&&matched.length===1&&target&&n===1&&!extras.length)continue;
     }
     if(n===1&&query.length===1&&row.tf.get(query[0])<.3&&!named)continue;
     score*=.6+n/query.length;
     if(prompt&&query.length>=2&&terms(prompt).some(t=>query.includes(t)))score*=1.6;
     if(row.source.kind==='Chat')score*=1.18;
     if(!row.source.public)score*=1.07;
     if(extras.length)score+=extras.filter(w=>row.tf.has(w)).length*1.3;
    }
    if(summary&&!target&&query.length&&!n)continue;
    if(summary)score+=1/(row.id+1)+Number(!!row.heading)*.07;
    if(more&&prev.used.has(row.id))continue;
    ranked.push({row,score});
   }
   ranked.sort((a,b)=>b.score-a.score||a.row.id-b.row.id);
   if(summary&&!target&&query.length&&ranked.length){
    ranked.sort((a,b)=>b.score-a.score);
    const best=ranked[0].row.source;
    for(let i=ranked.length-1;i>=0;i--)if(ranked[i].row.source!==best)ranked.splice(i,1);
   }
   if(!ranked.length)return more?{kind:'Sources',text:'That covers the passages in this source.',options:['Summarize this file']}:miss();
   const picks=[],seen=new Set();
   for(const {row,score} of ranked){
    if(!summary&&!more&&score<ranked[0].score*.72)break;
    const value=sentence(row,query);
    if(!value||book.blocked(value)||seen.has(key(value)))continue;
    seen.add(key(value));picks.push({row,value});
    if(row.question&&!summary||picks.length>=(summary?4:more?2:1))break;
   }
   if(!picks.length)return miss();
   const first=picks[0].row;
   last={source:first.source,query:follow?uniq([...query,...prev.query]):query,used:new Set([...(more?prev.used:[]),...picks.map(p=>p.row.id)])};
   const refs=picks.map(({row})=>({id:row.source.id,title:row.source.title,label:row.label,section:row.section,quote:clip(row.text,1100)}));
   return {text:picks.map(({value},i)=>picks.length===1?value:(i+1)+'. '+value).join('\n\n'),refs,kind:first.question?'Learned answer':summary?'Source summary':'From your sources',options:['Tell me more','Summarize this file'],grounding:picks.map(p=>p.row.text).join('\n')};
  }
 };
 return model;
}
