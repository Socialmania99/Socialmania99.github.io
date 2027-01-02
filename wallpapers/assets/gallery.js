'use strict'
const $=id=>document.getElementById(id),el=tag=>document.createElement(tag),to=(id,msg)=>$(id).textContent=msg
const fmt=n=>n.toLocaleString('en-US'),pad=n=>String(n).padStart(3,'0'),norm=s=>String(s).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
const storage={get(k,def){try{return JSON.parse(localStorage.getItem('sm.wall.'+k)??'null')??def}catch{return def}},put(k,v){try{localStorage.setItem('sm.wall.'+k,JSON.stringify(v))}catch{}}}
const folders=['All collections','Originals','Shaders','Classics','Illustrated','Featured','Scenes','Designs']
const buckets={
 'Atmosphere':[1,2,4,5,8,9,10,11,25,33,44,71,72,89,90,97,104],
 'Space':[20,28,34,35,54,75,78,79,84,87,88,102],
 'Interactive':[3,6,14,18,21,24,26,27,32,40,42,45,53,60,61,67,73,74,80,92,106],
 'Nature':[16,17,38,43,49,52,58,59,68,69,77,83,93,101,103],
 'City & travel':[12,41,46,47,55,62,63,76,96,98],
 'Audio & displays':[19,48,51,56,57,66,81,91,105],
 'Fluids & light':[7,15,22,30,31,36,37,64,65,70,82,85,86,94,95,107]
}
const modes=['Aurora','Meteors','Bubbles','Light shafts','Wind','Lanterns','Lightning','Orbits','Rain','Snow','Dust','Embers','Prism','Light leak','Bokeh','Stars','Film','Fireflies','Petals','Scan','Confetti','Ripples','Drift']
const profile={size:27,corner:0}
const caps=(()=>{
 const probe=kind=>{try{const gl=el('canvas').getContext(kind,{failIfMajorPerformanceCaveat:false});if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true}catch{return false}}
 const gl2=probe('webgl2'),gl=probe('webgl')
 return {gl2,gl,gpu:!!navigator.gpu,summary:gl2?'WebGL 2':gl?'WebGL 1':'Canvas 2D'}
})()
function needs(q){
 if(q.id===53)return 'gpu'
 if([4,6,81].includes(q.id))return ''
 if([12,16,34,35,43,46,47,49,54,57,58,60,61,64,67,75,82,87,90,101].includes(q.id))return 'gl2'
 return q.kind==='3D & shaders'?'gl':''
}
const mediaCache=new Map()
async function fetchLocal(path,options={}){
 const item=$('file:'+path)
 if(item)return new Response(new Blob([un64(item.textContent.trim())],{type:path.endsWith('.png')?'image/png':path.endsWith('.webp')?'image/webp':'application/octet-stream'}))
 if(OFFLINE)throw Error('This file is missing from the downloaded edition.')
 return fetch(path,{...options,credentials:'omit',referrerPolicy:'no-referrer'})
}
async function assetUrl(path){
 if(!mediaCache.has(path))mediaCache.set(path,(async()=>{
  const item=$('file:'+path),mime=path.endsWith('.png')?'image/png':'image/webp'
  if(item)return 'data:'+mime+';base64,'+item.textContent.trim()
  const r=await fetchLocal(path);if(!r.ok)throw Error('Could not load '+path)
  return 'data:'+mime+';base64,'+bin64(new Uint8Array(await r.arrayBuffer()))
 })().catch(e=>{mediaCache.delete(path);throw e}))
 return mediaCache.get(path)
}
const original=ORIGINALS.map(q=>({
 id:q.id,key:'o'+q.id,name:q.title,base:q,tab:'live',group:'Originals',cats:[Object.keys(buckets).find(k=>buckets[k].includes(q.id))||'Abstract'],engine:q.kind,need:needs(q),hint:hints[q.id]||(q.description?.length>28?q.description:q.movie?'Original muted video loop.':'Plays automatically. Use the original controls inside the scene.'),toggle:true
}))
const generated=Engine.worlds.flatMap(s=>s.editions.map((v,n)=>({
 key:'w'+(s.i+1)+'-'+(n+1),i:s.i,v:n,name:s.name,title:v,tab:'live',group:s.i>=24?'Shaders':'Classics',cats:[s.group],engine:s.i>=24?'WebGL 2':'Canvas 2D',hint:s.hint,base:s,toggle:true
})))
const drawn=Studies.data.map(s=>({key:'d'+s.id,name:s.title,tab:'live',group:'Illustrated',cats:[s.cat],engine:'Canvas 2D',hint:s.note,base:s,toggle:true}))
const features=Motion.featured.map(s=>({key:s.id,name:s.name,base:s,tab:'motion',group:'Featured',cats:[s.kind],engine:s.kind,hint:s.desc,toggle:s.i>=13||[0,2,3,4,6,8,9,11].includes(s.i)}))
features.unshift(...features.splice(13))
const scenes=Motion.scenes.map(s=>({key:s.id,name:s.name,base:s,tab:'motion',group:'Scenes',cats:s.cats,engine:s.fx,hint:s.desc}))
const designs=Motion.editions.map(s=>({key:'p'+s.id,name:s.name,title:s.kind,base:s,tab:'still',group:'Designs',cats:[Motion.categories[s.k]],engine:'Original Full HD 4K UHD 1920 × 1080 3840 × 2160',hint:s.desc}))
const all=[...original,...features,...drawn,...generated,...scenes,...designs],map=new Map(all.map(r=>[r.key,r]))
for(const r of all)r.terms=norm([r.name,r.group,r.engine,r.title,...r.cats,r.base.author,r.base.mood,r.base.id,r.base.flags?.join(' '),r.id?pad(r.id):''].join(' '))
let tab='all',shown=[],chosen=null,frame=null,job=0,loaded=null,prefs={},edits=new Map(),visible=storage.get('aero',true),interrupted=false,filterSafe=false
let aborter=null,currentPage=0,pageSize=24,saved=new Set(storage.get('saved',[]).filter(k=>map.has(k))),animation=false,paused=false
let reactions=!!storage.get('reactions',false),quality=1920
let observer=null,observerId=0,navStamp=0
const message=(type,data={})=>frame?.contentWindow?.postMessage({type,...data},'*')
const isAvailable=q=>canUseCanvas(q.id)||!q.need||caps[q.need]
function access(q){return isAvailable(q)?'':q.need==='gpu'?'WebGPU':q.need==='gl2'?'WebGL 2':'WebGL'}
const activeSet=()=>tab==='saved'?all.filter(r=>saved.has(r.key)):tab==='all'?all:all.filter(r=>r.tab===tab)
function options(id,items,base,keep=false){
 const field=$(id),prev=field.value
 field.replaceChildren()
 if(base)field.add(new Option(base,''))
 for(const name of items)field.add(new Option(name,name))
 if(keep&&items.includes(prev))field.value=prev
}
function filters(clear){
 const base=activeSet()
 options('collection',folders.slice(1).filter(s=>base.some(q=>q.group===s)),'All collections',!clear)
 const categoryBase=base.filter(q=>!$('collection').value||q.group===$('collection').value)
 options('category',[...new Set(categoryBase.flatMap(q=>q.cats))].sort((x,y)=>x.localeCompare(y)),'All categories',!clear)
 if(clear)$('search').value=''
 $('collection').disabled=$('collection').options.length<=2
 for(const node of $('tabs').children){node.setAttribute('aria-selected',String(node.dataset.tab===tab));node.setAttribute('aria-pressed',String(node.dataset.tab===tab))}
}
function quickFilters(){
 const n=$('shortcuts');n.replaceChildren()
 n.hidden=!['live','motion'].includes(tab)
 if(n.hidden)return
 const sets=tab==='live'?[['Originals','Originals · '+original.length],['','All live · '+(original.length+generated.length+drawn.length)]]:[['Featured','Featured · '+features.length],['Scenes','Scenes · '+scenes.length],['','All']]
 for(const [value,label] of sets){
  const b=el('button');b.textContent=label;b.setAttribute('aria-pressed',String($('collection').value===value))
  b.onclick=()=>{$('collection').value=value;$('category').value='';$('search').value='';filters(false);filter();if(shown.length&&!shown.includes(chosen))play(shown.find(isAvailable)||shown[0])};n.append(b)
 }
}
function filter(focus=false){
 quickFilters()
 const cat=$('category').value,group=$('collection').value,words=norm($('search').value.trim()).split(/\s+/).filter(Boolean)
 shown=activeSet().filter(q=>(!filterSafe||isAvailable(q))&&(!cat||q.cats.includes(cat))&&(!group||q.group===group)&&words.every(w=>q.terms.includes(w)))
 currentPage=focus?Math.max(0,Math.floor(shown.indexOf(chosen)/pageSize)):0
 to('count',fmt(shown.length)+' '+(shown.length===1?'item':'items'))
 const n=Math.max(1,Math.ceil(shown.length/pageSize))
 $('page').replaceChildren()
 for(let j=0;j<n;j++)$('page').add(new Option((j+1)+' / '+n,String(j)))
 list()
}
async function thumbnail(q,pic,serial){
 try{
  if(['Originals','Shaders','Classics','Illustrated'].includes(q.group)){
   let [k,n,a,b]=q.group==='Originals'?['assets/originals.webp',q.id-1,8,14]:q.group==='Shaders'?['engine/fields/grid.webp',q.i-24,4,5]:q.group==='Classics'?['engine/atlas.webp',q.i,4,6]:['studies/folio.webp',q.base.id-1,4,12]
   const src=OFFLINE?await assetUrl(k):k
   if(serial!==observerId)return
   pic.style.backgroundImage='url("'+src+'")';pic.style.backgroundSize=(a*100)+'% '+(b*100)+'%'
   pic.style.backgroundPosition=((n%a)*100/(a-1))+'% '+(Math.floor(n/a)*100/(b-1))+'%'
  }else{
   const cv=Motion.make(320,180);await Motion.poster(q.base,cv)
   if(serial!==observerId)return
   pic.style.backgroundImage='url("'+cv.toDataURL('image/jpeg',.78)+'")';pic.style.backgroundSize='cover'
  }
 }catch{pic.textContent='Aero'}
}
function list(){
 const box=$('results');box.replaceChildren();const serial=++observerId
 $('page').value=String(currentPage);$('back').disabled=!currentPage;$('more').disabled=(currentPage+1)*pageSize>=shown.length
 observer?.disconnect()
 const loadPic=item=>thumbnail(map.get(item.dataset.key),item.firstElementChild,serial)
 if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);loadPic(e.target)}},{rootMargin:'130px'})
 for(const r of shown.slice(currentPage*pageSize,(currentPage+1)*pageSize)){
  const b=el('button'),pic=el('span'),t=el('span'),h=el('strong'),note=el('small')
  b.className='card';b.dataset.key=r.key;b.id='row-'+r.key;b.setAttribute('aria-pressed',String(r===chosen))
  pic.className='photo';t.className='copy'
  h.textContent=r.name+(r.title?' · '+r.title:'')
  note.textContent=(saved.has(r.key)?'♥  ':'')+(r.group==='Designs'?r.cats[0]:r.group)+(access(r)?' · Needs '+access(r):r.tab==='still'?' · Static':r.group==='Originals'?' · '+r.cats[0]:r.group==='Scenes'?' · '+r.engine:'')
  t.append(h,note);b.append(pic,t);b.onclick=()=>{play(r);if(innerWidth<=965)$('stage').scrollIntoView({block:'start',behavior:'smooth'})}
  box.append(b)
  if(observer)observer.observe(b);else loadPic(b)
 }
 box.scrollTop=0
 if(!shown.length){const p=el('p');p.textContent=tab==='saved'&&!saved.size?'Select the heart beside a wallpaper to save it here.':'No matches. Try another title or clear your filters.';box.append(p)}
}
function navigate(n){
 const base=shown.length?shown:all
 let i=base.indexOf(chosen)
 const q=base[i<0?(n>0?0:base.length-1):(i+n+base.length)%base.length]
 if(base===shown){const page=Math.floor(base.indexOf(q)/pageSize);if(page!==currentPage){currentPage=page;list()}}
 play(q);$('row-'+q.key)?.scrollIntoView({block:'nearest'})
}
function heart(){
 const on=saved.has(chosen.key)
 $('heart').setAttribute('aria-pressed',String(on));$('heart').title=on?'Remove favorite':'Save favorite'
}
function sync(){
 const role=roleOf(chosen?.id)
 $('experiment').hidden=!chosen?.id||!visible
 $('react').setAttribute('aria-checked',String(reactions))
 to('jobTitle',role[0]);to('roleHelp',role[2]);message('aero-role',{value:reactions&&visible})
 $('switch').setAttribute('aria-checked',String(visible));to('state',visible?'On':'Off')
 $('switch').hidden=!chosen?.toggle
 message('aero-companion',{visible})
}
function option(key,value){
 const dict=edits.get(chosen.key)||{}
 dict[key]=value;edits.set(chosen.key,dict)
 if(chosen.id===41&&key==='scene'){play(chosen);return}
 message('aero-option',{key,value})
}
async function originals(q,signal,serial){
 let total=0,done=0,segments=[],cursor=0
 const pull=async()=>{while(cursor<q.blocks.length){
  const n=cursor++,key=q.blocks[n],response=await fetchLocal('assets/live/'+key+'.dat',{signal})
  if(!response.ok)throw Error('The scene files are temporarily unavailable. Reload to retry.')
  segments[n]=await response.blob();total+=segments[n].size;done++
  if(serial===job&&q.blocks.length>1)to('progress','Loading scene · '+Math.round(done*100/q.blocks.length)+'%')
 }}
 await Promise.all(Array.from({length:Math.min(q.blocks.length,4)},pull))
 const blob=new Blob(segments).slice(q.offset,q.offset+q.length)
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')
 if(blob.size!==q.length||digest!==q.hash)throw Error('A file was incomplete. Restart this wallpaper to try again.')
 return {blob,z:await directory(blob)}
}

// All author event handlers stay inside one sandbox. Only playback commands cross its boundary.
function bridge(on,id,IS_CANVAS){
 window.__hideBot=!on
 const post=(kind,value)=>parent.postMessage({type:'aero-status',kind,value},'*')
 
 if([7,8,9].includes(id)&&!IS_CANVAS){
  // The frame can have different GPU capabilities from the outer document.
  let count=0,seen=false,drawTime=-1
  const confirm=version=>{
   const stamp=Math.floor(performance.now()/12)
   if(stamp===drawTime)return
   drawTime=stamp
   if(!seen&&++count>=2){seen=true;post('context-ok',version)}
  }
  const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(kind,opts){
    if(!/^(experimental-)?webgl2?$/.test(kind)||!this.id||!['c','WebglOut','gl','cv','canvas','screen','bg'].includes(this.id))return get.apply(this,arguments)
    let gl=get.call(this,kind,opts)
    if(!gl)gl=get.call(this,kind,{antialias:false,alpha:!!opts?.alpha,depth:opts?.depth!==false,failIfMajorPerformanceCaveat:false,powerPreference:'default'})
    return gl
  }
  for(const api of [window.WebGLRenderingContext,window.WebGL2RenderingContext]){
   if(!api)continue
   for(const method of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']){
    const proto=api.prototype,draw=proto[method]
    if(!draw)continue
    proto[method]=function(...args){
     const result=draw.apply(this,args)
     if(!seen&&this.canvas?.isConnected&&this.canvas.getRootNode()===document&&!this.isContextLost())confirm(api===window.WebGL2RenderingContext?'WebGL 2':'WebGL 1')
     return result
    }
   }
  }
  let elapsed=0
  const check=setInterval(()=>{
   if(seen){clearInterval(check);return}
   if(document.hidden)return
   if(++elapsed>=24||/WebGL is not available|computer can support WebGL|WebGL context creation failed/i.test(document.body?.innerText||'')){
    clearInterval(check);post('fallback',true)
   }
  },220)
 }


 const next=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window),pending=new Map()
 let paused=false,token=0,active=[],pausedAnimations=[]
 function queue(n,callback){
  const task={callback}
  pending.set(n,task)
  if(!paused)task.id=next(ms=>{if(!paused&&pending.delete(n))callback(ms)})
 }
 window.requestAnimationFrame=callback=>{const n=++token;queue(n,callback);return n}
 window.cancelAnimationFrame=n=>{const t=pending.get(n);if(t){if(t.id!=null)cancel(t.id);pending.delete(n)}}
 addEventListener('message',event=>{
  if(event.source!==parent||!event.data)return
  const {type,visible,key,value}=event.data
  if(type==='aero-companion')window.__hideBot=!visible
  if(type==='flip'&&id===6)window.__scene?.flip(false)
  if(type==='aero-option'&&!id){
   const p=window.__motion
   if(p){
    if(key==='speed')p.speed(value/100)
    if(key==='eco')p.quality(value)
    if(key==='fx')p.effect(value)
    if(key==='weather')p.weather(value)
    if(key==='clock')p.clock(value)
   }else window.livelyPropertyListener?.(key,value)
  }
  if(type==='pause'&&paused!==value){
   paused=value
   if(paused){
    pausedAnimations=document.getAnimations?.().filter(a=>a.playState==='running')||[]
    pausedAnimations.forEach(a=>a.pause())
    active=[...document.querySelectorAll('video,audio')].filter(v=>!v.paused)
    active.forEach(v=>v.pause())
    for(const entry of pending.values())if(entry.id!=null)cancel(entry.id)
   }else{
    pausedAnimations.forEach(a=>a.play());active.forEach(v=>v.play().catch(()=>{}))
    for(const [n,entry] of [...pending])queue(n,entry.callback)
   }
  }
 })
 window.addEventListener('load',()=>{
  post('mounted',true)
  const cv=document.querySelector('canvas'),video=document.querySelector('video')
  if(video)video.play().catch(()=>{})
  if(id===6&&cv)post('render',cv.getContext('2d')?'Canvas 2D · Original physics':'WebGL 2')
  if(id===4&&cv)post('render',cv.getContext('2d')?'Canvas 2D · Aurora':'WebGL')
 })
}
function switchSoft(){
 if(!loaded?.soft||loaded.softActive)return
 const current=++job
 loaded.pending=false;loaded.softActive=true;loaded.sent=false;loaded.html=loaded.soft
 $('busy').hidden=false;$('error').hidden=true
 setPaused(false)
 to('phase',chosen.id===6?'Canvas 2D · Original physics':'Canvas 2D · Adapted')
 to('note',chosen.id===6?'Canvas mode uses the original bottle physics.':'Playing the Canvas adaptation. The original WebGL version is available on compatible devices.')
 to('renderMode','Try original')
 if(chosen.id!==6){
  const keys=['qualita','diagnostica','zonaIcone','alberi','coloreAlberi1','coloreAlberi2','misto','reattivita','uccelli']
  prefs=Object.fromEntries(Object.entries(prefs).filter(([k])=>!keys.includes(k)))
 }
 mount(loaded.html,chosen,current)
}
function mount(src,r,id){
 const h=src.match(/<head(?:\s[^>]*)?>/i)||src.match(/<html(?:\s[^>]*)?>/i)||src.match(/<!doctype[^>]*>/i)
 const k=h?h.index+h[0].length:0
 const start=inlineCode('('+bridge.toString()+')('+visible+','+(r.id||0)+','+!!loaded.softActive+')')
 const f=el('iframe')
 f.setAttribute('sandbox','allow-scripts allow-pointer-lock')
 f.setAttribute('allow','autoplay')
 f.setAttribute('title',r.name);f.setAttribute('referrerpolicy','no-referrer')
 f.onload=()=>{if(job===id&&frame===f)ready()}
 f.srcdoc=src.slice(0,k)+start+src.slice(k)
 frame=f;$('screen').replaceChildren(f)
 setTimeout(()=>{if(id===job&&$('error').hidden&&!$('busy').hidden)fail('This renderer took too long to start. Check your connection or try a compatible scene.')},24000)
}
function ready(){
 if(!$('error').hidden||loaded?.pending)return
 $('busy').hidden=true
 $('pause').disabled=!frame;$('flip').disabled=!frame
 $('tune').disabled=!Object.keys(prefs).length;$('download').disabled=false
 if(!loaded.sent){
  loaded.sent=true;sync()
  for(const [key,value] of Object.entries(edits.get(chosen.key)||{}))if(key!=='scene')message('aero-option',{key,value})
 }
}
function fail(msg){
 $('busy').hidden=true;$('error').hidden=false
 $('pause').disabled=true;$('tune').disabled=true
 to('issue',msg);to('phase','Unavailable')
}
window.addEventListener('message',e=>{
 if(!frame||e.source!==frame.contentWindow||e.data?.type!=='aero-status')return
 const {kind,value}=e.data
 if(kind==='mounted')ready()
 if(kind==='context-ok'&&loaded.pending){loaded.pending=false;to('phase',String(value));ready()}
 if(loaded.soft&&!loaded.softActive&&['fallback','loss','error'].includes(kind)){switchSoft();return}
 if(kind==='toggle'&&['Featured','Scenes','Designs'].includes(chosen.group))setPaused(!paused)
 if(kind==='fault')fail('Motion could not start. '+String(value).slice(0,96))
 if(kind==='drawing'&&!paused&&!interrupted)to('phase','Playing · '+(chosen.group==='Featured'?chosen.base.kind:edits.get(chosen.key)?.fx||chosen.base.fx))
 if(kind==='gpu'&&!value&&!loaded.softActive)to('note',[chosen.base.note,'Aero is using its Canvas renderer.'].filter(Boolean).join(' '))
 if(kind==='render'&&typeof value==='string')to('phase',value.slice(0,48))
 if(kind==='tube'&&chosen.id===41&&Number.isInteger(value)&&value>=0&&value<=4)option('scene',value)
 if(kind==='loss'&&!interrupted){interrupted=true;to('note','The graphics context was interrupted. Use Restart if playback stops.')}
 if(kind==='error'&&typeof value==='string'){
  if(/webgl|webgpu|shader compilation/i.test(value))fail('This effect needs a compatible graphics device. Try the Canvas scenes in the library.')
  else to('status','Scene message · '+value.slice(0,112))
 }
})
function slider(text,value,min,max){return {type:'slider',text,value,min,max,step:1}}
function box(text,value){return {type:'checkbox',text,value}}
function settings(r){
 const a={speed:slider('Speed (%)',100,20,160),eco:box('Low power',false)}
 if(r.tab==='live')a.brightness=slider('Brightness (%)',100,20,120)
 if(r.i!==undefined){
  a.scale=slider('Aero size (%)',100,55,145)
  a.density=slider('Effect density (%)',100,25,150)
  a.accent={text:'Accent',type:'color',value:Engine.defaults(r.i,r.v).accent}
  if([2,4,17,18,29,41].includes(r.i))a.interact=box('Pointer interaction',true)
  if(r.i>=24)a.lite=box('Canvas renderer',!caps.gl2)
 }else if(r.base.mode)a.interact=box('Interaction',true)
 if(r.group==='Featured'&&r.base.i===6)a.clock=box('Clock',true)
 return a
}
function setPaused(on){
 paused=on;message('pause',{value:on})
 if(animation&&['Featured','Scenes','Designs'].includes(chosen.group))to('phase',on?'Paused':'Motion')
 const b=$('pause');b.title=on?'Play':'Pause';b.setAttribute('aria-label',b.title)
 b.firstElementChild.firstElementChild.setAttribute('href',on?'#i-play':'#i-pause')
}
function updateDetails(q){
 to('name',q.name+(q.title?' · '+q.title:''))
 to('credit',[q.group,q.group==='Originals'?q.base.author:q.cats[0]].filter(x=>x&&x!=='Unknown').join('  /  '))
 to('hint',q.id===6?'Swipe upward through the bottle, drag and release it, or use Flip bottle.':q.hint)
 to('note',q.group==='Originals'?[q.base.note,q.base.flags.includes('Audio')?'System audio reactions require Lively.':''].filter(Boolean).join(' '):q.base.mode==='audio'?'Browser preview uses demo audio levels.':q.tab==='still'&&!animation?'Full HD · 1920 × 1080':'')
 to('status','');to('phase',q.tab==='still'&&!animation?'Still image':q.i>=24?caps.gl2&&!edits.get(q.key)?.lite?'WebGL 2':'Canvas 2D':q.base.movie?'MP4 loop':q.tab==='live'?q.engine:'Motion')
 to('progress','Loading '+q.name)
 $('renderMode').hidden=true
 $('quality').hidden=q.tab!=='still'||animation
 $('quality').value=String(quality)
 if(q.tab==='still'&&!animation){
  to('note','Source artwork '+Motion.sizeOf(q.base.source)+' px · Enlarged to fit. Layout and typography render at the selected resolution.')
  to('phase',quality===3840?'4K UHD · 3840 × 2160':'Full HD · 1920 × 1080')
 }
 $('flip').hidden=q.id!==6
 $('variant').hidden=!['Designs','Scenes'].includes(q.group)
 to('variant',animation?'Show still':'Animate wallpaper')
 $('fx').hidden=!animation||$('variant').hidden
 if(!$('fx').hidden)$('fx').value=edits.get(q.key)?.fx||q.base.fx
 $('edition').hidden=q.i===undefined
 if(q.i!==undefined){options('edition',q.base.editions);$('edition').selectedIndex=q.v}
 $('tune').hidden=$('pause').hidden=!animation
 heart();sync()
}
async function play(q,mode){
 if(!q)return
 const serial=++job
 aborter?.abort();aborter=new AbortController()
 const old=chosen
 if(old)$('row-'+old.key)?.setAttribute('aria-pressed','false')
 chosen=q;animation=mode??q.tab!=='still'
 $('row-'+q.key)?.setAttribute('aria-pressed','true')
 $('screen').replaceChildren();frame=null;loaded=null;prefs={};interrupted=false
 $('error').hidden=true;$('busy').hidden=false
 $('pause').disabled=$('flip').disabled=$('tune').disabled=$('download').disabled=true
 updateDetails(q);setPaused(false)
 try{history.replaceState(null,'','#'+encodeURIComponent(q.key))}catch{}
 const conf=edits.get(q.key)||{}
 try{
  if(q.group==='Originals'){
   const pack=await originals(q.base,aborter.signal,serial)
   if(serial!==job)return
   loaded=pack;$('download').disabled=false
   if(!isAvailable(q)&&!canUseCanvas(q.id)){fail(q.name+' requires '+access(q)+'. This browser did not provide it. You can download the source or play a compatible scene.');return}
   const scene=await prepareScene(q.base,pack.z,visible,conf.scene||0)
   if(serial!==job)return
   prefs=scene.prefs;pack.html=scene.html;pack.soft=scene.soft
   pack.pending=canUseCanvas(q.id)
   $('renderMode').hidden=!pack.soft
   to('renderMode','Use Canvas')
   if(pack.pending&&!caps.gl){switchSoft();return}
   mount(pack.html,q,serial)
   return
  }
  if(!animation){
   const cv=Motion.make(quality,quality*9/16);await Motion.poster(q.base,cv)
   if(serial!==job)return
   $('screen').replaceChildren(cv);loaded={canvas:cv};ready();return
  }
  let result
  if(q.i!==undefined)result=await Engine.run(q,{...(!caps.gl2&&q.i>=24?{lite:true}:{}),...conf})
  else if(q.group==='Illustrated')result=await Studies.run(q,conf)
  else result={html:await Motion.material(q.base,conf.fx)}
  if(serial!==job)return
  loaded=result;prefs=settings(q)
  mount(loaded.html,q,serial)
 }catch(err){
  if(serial!==job)return
  fail(err.message||'Unable to start the scene.')
 }
}
function chooseCompatible(){
 const wanted=map.get(chosen.id===35?'w25-1':chosen.id===71?'f0':chosen.id===31?'f3':'o6')||map.get('f3')
 tab=wanted.tab;filters(true);play(wanted);filter(true)
}
function showTab(next){
 tab=next;filters(true)
 if(tab==='live'){$('collection').value='Originals';filters(false)}
 filter()
 if(shown.length&&!shown.includes(chosen))play(shown.find(isAvailable)||shown[0])
}
function saveFile(b,name){
 const a=el('a');a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),45000)
}
async function withThumbnail(q){
 const cv=Motion.make(640,360)
 await thumbnailForExport(q,cv)
 return Motion.thumbnail(cv)
}
async function thumbnailForExport(q,c){
 if(['Scenes','Designs','Featured'].includes(q.group))return Motion.poster(q.base,c)
 const [k,n,a,b]=q.group==='Shaders'?['engine/fields/grid.webp',q.i-24,4,5]:q.group==='Classics'?['engine/atlas.webp',q.i,4,6]:['studies/folio.webp',q.base.id-1,4,12]
 const im=new Image();im.src=await assetUrl(k);await im.decode()
 const w=im.naturalWidth/a,h=im.naturalHeight/b
 c.getContext('2d').drawImage(im,n%a*w,Math.floor(n/a)*h,w,h,0,0,c.width,c.height)
}
function downloads(){
 const q=chosen,l=loaded,s=edits.get(q.key)||{},name='Aero-'+q.key
 const target=$('formats');target.replaceChildren();to('saving','')
 function add(title,info,ext,cb){
  const b=el('button'),small=el('small')
  small.textContent=info;b.append(title,small);b.onclick=async()=>{
   try{
    b.disabled=true;to('saving','Preparing file…')
    const blob=await cb();if(!blob)throw Error('Could not prepare this file.')
    saveFile(blob,name+'.'+ext);to('saving','Ready · '+name+'.'+ext)
   }catch(e){to('saving',e.message)}finally{b.disabled=false}
  };target.append(b)
 }
 if(q.group==='Originals')add('Lively Wallpaper','ZIP','zip',()=>exportScene(q.base,l,visible,s))
 else{
  if(animation)add('Lively Wallpaper','ZIP','zip',async()=>{
   const thumb=await withThumbnail(q)
   if(l.save)return l.save(thumb,s)
   return Motion.livelyFile(q.name,q.hint,Motion.wrapLegacy(l.html),thumb,{eco:!!s.eco,inputAllowed:[2,4].includes(q.base.i)},'legacy')
  })
  if(q.group==='Featured'&&q.base.i<13)add('Video loop','WebM','webm',()=>Motion.video(q.base))
  if(['Scenes','Designs'].includes(q.group)){
   async function still(w,type){
    let c=l.canvas?.width===w?l.canvas:Motion.make(w,w*9/16)
    if(c!==l.canvas)await Motion.poster(q.base,c)
    return new Promise(ok=>c.toBlob(ok,type,.975))
   }
   add('4K UHD','3840 × 2160 · PNG','4k.png',()=>still(3840,'image/png'))
   add('Full HD','1920 × 1080 · PNG','hd.png',()=>still(1920,'image/png'))
   add('Full HD','1920 × 1080 · JPG','hd.jpg',()=>still(1920,'image/jpeg'))
   add('Original art',Motion.sizeOf(q.base.source)+' · WebP','original.webp',()=>Motion.originalBlob(q.base.source))
   const detail=el('p');detail.textContent='The original artwork keeps its source pixels. Larger exports upscale the artwork and redraw design elements at output size.';target.append(detail)
  }
 }
 if(l.html)add('Offline wallpaper','HTML','html',()=>{
  const h=l.html.replace(/data-show="[01]"/,'data-show="'+Number(visible)+'"')
  return new Blob([h],{type:'text/html;charset=utf-8'})
 })
 $('files').showModal()
}


function setup(){
 window.addEventListener('hashchange',()=>{
  const key=location.hash.slice(1)
  const item=map.get(key)||map.get('p'+key)
  if(!item||item===chosen)return
  if(!shown.includes(item)){tab='all';filterSafe=false;$('compatible').checked=false;filters(true)}
  play(item);filter(true)
  $('row-'+item.key)?.scrollIntoView({block:'nearest'})
 })
 to('cap',caps.summary==='Canvas 2D'?caps.summary:caps.summary+' available')
 to('graphics',caps.summary+' available')
 to('advice',caps.gl2?'The gallery can create a WebGL 2 context. Each wallpaper requests its own graphics context. Check the playback bar for the active renderer.':'This browser did not return a WebGL 2 context. Bottle Flip, Aurora and the Aero companion can use Canvas. Some other 3D scenes require a GPU.')
 $('gpu').onclick=()=>$('info').showModal()
 $('compatible').onchange=e=>{filterSafe=e.target.checked;filter(true);if(filterSafe&&!isAvailable(chosen))play(shown[0]||map.get('f3'))}
 $('switch').onclick=()=>{visible=!visible;storage.put('aero',visible);sync()}
 $('quality').onchange=e=>{quality=Number(e.target.value)===3840?3840:1920;play(chosen,false)}
 $('react').onclick=()=>{reactions=!reactions;storage.put('reactions',reactions);sync()}
 $('renderMode').onclick=()=>loaded?.softActive?play(chosen):switchSoft()
 $('flip').onclick=()=>{if(paused)setPaused(false);message('flip')}
 for(const n of $('tabs').children)n.onclick=()=>showTab(n.dataset.tab)
 $('collection').onchange=()=>{$('category').value='';filters(false);filter();if(shown.length&&!shown.includes(chosen))play(shown.find(isAvailable)||shown[0])}
 $('category').onchange=()=>filter();$('search').oninput=()=>filter()
 $('page').onchange=e=>{currentPage=Number(e.target.value);list()}
 $('back').onclick=()=>{if(currentPage){currentPage--;list()}}
 $('more').onclick=()=>{if((currentPage+1)*pageSize<shown.length){currentPage++;list()}}
 $('prev').onclick=()=>navigate(-1);$('next').onclick=()=>navigate(1)
 $('restart').onclick=$('retry').onclick=()=>play(chosen,animation)
 $('alternative').onclick=chooseCompatible
 $('pause').onclick=()=>setPaused(!paused)
 $('download').onclick=downloads
 $('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}
  catch{$('stage').classList.toggle('expanded');$('leave').hidden=!$('stage').classList.contains('expanded')}
 }
 $('leave').onclick=()=>{$('stage').classList.remove('expanded');$('leave').hidden=true}
 $('heart').onclick=()=>{
  if(saved.has(chosen.key))saved.delete(chosen.key);else saved.add(chosen.key)
  storage.put('saved',[...saved]);heart()
  if(tab==='saved'){filters(false);filter(true)}else{const y=$('results').scrollTop;list();$('results').scrollTop=y}
 }
 $('tune').onclick=()=>{controls();$('settings').showModal()}
 $('reset').onclick=()=>{edits.delete(chosen.key);$('settings').close();play(chosen,animation)}
 for(const n of document.querySelectorAll('[data-close]'))n.onclick=()=>n.closest('dialog').close()
 options('fx',modes);$('fx').onchange=e=>option('fx',e.target.value)
 $('variant').onclick=()=>play(chosen,!animation)
 $('edition').onchange=e=>{play(map.get('w'+(chosen.i+1)+'-'+(e.target.selectedIndex+1)));filter(true)}
 $('mark').src=OFFLINE?$('file:sm.png')?'data:image/png;base64,'+$('file:sm.png').textContent.trim():'':'sm.png'
 const part=document.body.dataset.section
 let hash=location.hash.slice(1)
 if(/^\d+$/.test(hash)&&part==='studies')hash='d'+hash
 if(/^\d+-\d+$/.test(hash)&&part==='engine')hash='w'+hash
 let first=map.get(hash)||map.get('p'+hash)
 if(!first)first=part==='studies'?drawn[0]:part==='engine'?map.get('w25-1'):map.get('o4')||map.get('w25-1')
 if(part==='studies'||part==='engine'||part==='originals')tab='live'
 if(!first||tab==='live'&&first.tab!=='live')tab='all'
 play(first);filters(true)
 if(part==='studies')$('collection').value='Illustrated'
 if(part==='engine')$('collection').value=first.group
 if(part==='originals'&&ORIGINALS.length)$('collection').value='Originals'
 filters(false);filter(true)
}
setup()

