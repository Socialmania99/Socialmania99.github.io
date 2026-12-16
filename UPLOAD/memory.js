// Local examples are added to a sparse nearest-neighbour model. A correction
// becomes the answer for similar questions, scoped to the current project.
// Only message records are stored. All derived data is rebuilt on load.
const clean=s=>String(s||'').trim().replace(/\s+/g,' ');
export const key=s=>clean(s).toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}+#]+/gu,' ').trim();
const stop=new Set('a an is are for me to tell i you can could how do does what when about your my the please of it would and have some'.split(' '));
function tokens(s){
  return [...new Set(key(s).split(' ').filter(w=>w&&!stop.has(w)).map(w=>w.replace(/^shortcuts?$/,'hotkey').replace(/^colou?r$/,'color').replace(/^favourites?$/,'favorite').replace(/^thank(s)?$/,'thanks')))];
}
function score(a,b){
  if(!a.length||!b.length)return 0;
  const n=a.reduce((v,t)=>v+Number(b.includes(t)),0);
  return n/Math.sqrt(a.length*b.length);
}
function factsFor(s){
  const facts=[];
  const add=(k,v)=>{if(v&&v.length<230)facts.push([k,clean(v).replace(/[.!;]+$/,'')])};
  const name=s.match(/\b(?:my name is|call me|my name['’]s|i go by)\s+([\p{L}\p{M}\d._'-]+(?: [\p{L}\p{M}._'-]+){0,2})/iu);
  if(name&&!/don['’]?t call me|do not call me|what (?:do|did|should|would|can) you call me|what my name is/i.test(s))add('Name',name[1].split(/ (?:and|but|i|from|please)\b/i)[0]);
  for(const m of s.matchAll(/\bmy (favou?rite [\w -]{1,32}|city|job|project|hobby|goal|language|nickname|role|birthday|pet|dog|cat|company) is ([^,;.!?\n]{1,140})/gi)){
    add(key(m[1]).replace('favourite','favorite').replace('colour','color'),m[2].split(/ and (?:my |i )/i)[0]);
  }
  for(const m of s.matchAll(/\bmy ((?:team|brand|user|project|company|pet|app|dog|cat|band|studio) name|team|brand|country|occupation|profession|website|time zone|timezone|pronouns|school|editor|operating system|dream|username|business) (?:is|are) ([^,;!?\n]{1,140})/gi)){
    add(key(m[1]),m[2].split(/ and (?:my |i )|\. /i)[0]);
  }
  const loc=s.match(/\b(?:i live in|i['’]m from|i am from|i am based in)\s+([^,;.!?\n]{1,55})/i);
  if(loc)add('Location',loc[1].split(/ and /i)[0]);
  const pref=s.match(/\bi (?:love|like|prefer|enjoy|usually use|work with|am learning|am building)\s+([^;.!?\n]{1,150})/i);
  if(pref)add('Interest · '+key(pref[1]).slice(0,27),pref[0]);
  if(/(?:short|concise|brief|one sentence) (?:answers|replies|responses)|keep (?:it|answers|replies) (?:brief|short)|be (?:brief|concise)/i.test(s))add('Reply style','Concise');
  if(/detailed (?:answers|responses|replies)|more detail|in depth/i.test(s))add('Reply style','Detailed');
  if(/\b(?:(?:do not|don['’]?t|never) (?:say|repeat|mention)|stop repeating|avoid (?:repeating|mentioning))\b/i.test(s))add('Avoid',s.slice(0,220));
  if(!facts.length){
    const note=s.match(/^(?:please )?(?:remember|keep in mind|note)(?: that| this)?[,: ]+(.+)/i);
    if(note)add('Note · '+key(note[1]).slice(0,24),note[1]);
  }
  return facts;
}
export class Notebook{
  constructor(){this.reset()}
  reset(){this.history=[];this.examples=[];this.facts=new Map();this.replies=new Set();this.avoid=new Set();this.excluded=new Set();this.lastForget=0}
  add(row){
    this.history.push(row);
    if(!row.q)return;
    this.examples.push({v:tokens(row.q),row});
    for(const [k,v] of (row.kind==="Learned"?[]:factsFor(row.q)))this.facts.set(k,v);
    const omit=key(row.q).match(/^(?:please )?(?:do not|don t|dont|never|avoid) (?:say|mention|repeat|repeating|mentioning) (.+)$/)?.[1]?.replace(/ (?:again|anymore|please)$/,'');
    if(omit&&/^(?:it|this|that|the last answer|yourself|the same thing)$/.test(omit)){
      const prev=this.history.at(-2)?.text;if(prev)this.avoid.add(key(prev));
    }else if(omit&&omit.length>=3)this.excluded.add(omit);
    if(row.forget?.length)this.lastForget=this.history.length;
    for(const k of row.forget||[]){
      this.facts.delete(k);
      if(k==='Avoid')this.excluded.clear();
    }
    if(row.text)this.replies.add(key(row.text));
    if(row.vote===-1&&key(row.text)!==key(row.correction))this.avoid.add(key(row.text));
  }
  blocked(text){const k=key(text);return this.avoid.has(k)||[...this.excluded].some(w=>(' '+k+' ').includes(' '+w+' '))}
  rebuild(rows){this.reset();for(const row of rows)this.add(row)}
  neighbors(query,project){
    const terms=tokens(query),norm=key(query);
    return this.examples.map(({v,row},i)=>{
      const exact=key(row.q)===norm;
      const strength=exact?1:score(v,terms);
      const weight=row.correction?1.45:row.vote===1?1.22:row.vote===-1?.25:1;
      const relevance=project<0||row.project===project?1:.64;
      return {row,i,exact,strength,rank:strength*weight*relevance};
    }).filter(x=>x.strength>=.32).sort((a,b)=>b.rank-a.rank||b.i-a.i);
  }
  // Never resend the entire log to a model. Select recent and similar turns.
  context(query,project){
    const nearby=this.neighbors(query,project).filter(n=>n.i>=this.lastForget||n.row.correction).filter(n=>n.row.vote!==-1||n.row.correction).slice(0,4).map(x=>x.row);
    const selected=[...new Set([...this.history.slice(Math.max(this.lastForget,this.history.length-7)).reverse(),...nearby])];
    const facts=Array.from(this.facts,([k,v])=>k+' = '+v).reverse().join('\n').slice(0,850);
    const log=selected.filter(r=>r.text&&!r.refs?.length&&!r.interrupted&&!r.forget?.length).map(r=>[r.q.slice(0,180),r.correction?.slice(0,300)|| (r.vote===-1?'[visitor disliked this answer]':r.text.slice(0,265))]);
    const lessons=nearby.filter(x=>x.correction).map(r=>[r.q,r.correction]).slice(0,3);
    return {facts,relevantCorrections:lessons,recentAndRelated:log};
  }
  respond(raw,project){
    const q=key(raw),found=factsFor(raw),name=this.facts.get('Name');
    const say=(text,extra={})=>({text,kind:'Memory',...extra});
    const near=this.neighbors(raw,project);
    const match=near.find(n=>n.row.correction&&!this.blocked(n.row.correction)&&(n.exact||n.strength>.82&&tokens(raw).length>=2&&!found.length)&&
      (project===n.row.project||n.row.project===-1||project===-1||/\b(my|me|i|copyit|archiv|automator)\b/.test(q)));
    if(match)return say(match.row.correction,{kind:'Taught reply'});
    if(/^(?:please )?forget (?:my |that |the )?/.test(q)){
      const what=q.replace(/^(?:please )?forget (?:my |that |the )?/,'');
      const fields=[...this.facts.keys()],target=what.replace('favourite','favorite').replace('colour','color');
      const exact=fields.filter(k=>key(k)===target);
      const forget=exact.length?exact:fields.filter(k=>/^(?:all|everything)$/.test(target)||(target&&key(k).includes(target)&&target!=='name'));
      return say(forget.length?'I’ve removed that from my saved facts. Clear all in Memory & AI to remove the chat transcript too.':'Open Memory & AI to review saved facts or erase the full chat.',{forget});
    }
    if(found.length){
      const details=found.filter(([k])=>k!=='Name').map(([k,v])=>{
        if(k==='Avoid')return 'I’ll avoid repeating that.';
        if(k==='Reply style')return v==='Concise'?'I’ll keep it short.':'I’ll include more detail.';
        if(k==='Location')return 'I’ll remember you’re based in '+v+'.';
        if(k.startsWith('Note')||k.startsWith('Interest'))return 'Saved “'+v+'”.';
        if(k==='pronouns')return 'I’ll remember your pronouns are '+v+'.';
        return 'I’ll remember your '+k+' is '+v+'.';
      });
      const person=found.find(([k])=>k==='Name')?.[1];
      if(person)details.unshift('Got it, '+person+'!');
      if(!raw.includes('?')||person)return say(details.join(' '));
    }
    if(/what.*\bmy name\b|who am i|remember my name|what.*call me|know my name/.test(q))return say(name?'You asked me to call you '+name+'.':'What should I call you? You can say “Call me Sam”.');
    if(/where (?:am i from|do i live|am i based)/.test(q))return say(this.facts.has('Location')?'You told me you’re based in '+this.facts.get('Location')+'.':'I don’t have a location saved for you.');
    if(/what.*(?:remember|know).*me|what do you remember|show.*memory|what have you learned|what do i like/.test(q)){
      return say(this.facts.size?Array.from(this.facts,([k,v])=>k.split(' · ')[0]+' — '+v).join('\n'):'I don’t have any saved facts yet. Tell me your name or a preference.');
    }
    if(/what (?:did|have) i (?:say|tell|ask)|last (?:message|question)|recap|our conversation|chat history/.test(q)){
      const last=this.history.slice(-4).map(r=>r.q);
      return say(last.length?'Your recent messages were\n'+last.map(s=>'• '+s).join('\n'):'This is our first message.');
    }
    if(/^(hi|hello|hey|good morning|good evening)( aero)?$/.test(q))return say((name?'Hi, '+name+'!':'Hi there!')+' '+(this.history.length?'Want to pick up where we left off?':'Want to explore a project, change the colors or try a reaction?'));
    if(/^(?:how are you|how s it going|how are you doing|how do you feel)(?: aero)?$/.test(q))return say('My circuits are happy'+(name?', '+name:'')+'! I’ve got a new dance routine. How’s your day going?');
    if(/^(thanks|thank you|ty|thank you aero|awesome|great|ok)$/.test(q))return say('You’re welcome'+(name?', '+name:'')+'!');
    if(q.includes('my ')||q.includes('do you remember')){
      for(const [k,v] of [...this.facts].reverse().sort((a,b)=>b[0].length-a[0].length)){
        if(k==='Name'||k.startsWith('Interest')||k.startsWith('Note'))continue;
        const subject=q.replace('favourite','favorite').replace(/\bcolour\b/g,'color');
        if((' '+subject+' ').includes(' my '+key(k)+' ')||subject==='do you remember '+key(k))return say('Your '+k.toLowerCase()+(k==='pronouns'?' are ':' is ')+v+'.');
      }
    }
    const missing=q.match(/^(?:what is|what s|do you remember|do you know|tell me) my ((?:team|project|company|pet|brand|app) name|favou?rite [\w ]{1,24}|city|job|nickname|hobby)$/);
    if(missing)return say('I don’t have your '+missing[1]+' saved yet. Tell me “My '+missing[1]+' is …” and I’ll remember it.');
    return null;
  }
}
export function database(){
  let db;
  const ready=new Promise(resolve=>{
    try{
      const req=indexedDB.open('aero-conversations-v1',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('turns',{keyPath:'id'});
      req.onsuccess=()=>{db=req.result;db.onversionchange=()=>db.close();resolve(true)};
      req.onblocked=req.onerror=()=>resolve(false);
    }catch{resolve(false)}
  });
  async function run(fn,mode='readwrite'){
    if(!await ready)throw Error('Storage not available');
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('turns',mode),req=fn(tx.objectStore('turns'));
      tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(tx.error);
    });
  }
  return {all:()=>run(t=>t.getAll(),'readonly'),put:row=>run(t=>t.put(row)),clear:()=>run(t=>t.clear())};
}
