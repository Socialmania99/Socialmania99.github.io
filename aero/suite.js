import {signed,studioCall as call} from './accounts.js?v=4l';
const $=id=>document.getElementById(id);
const day=t=>new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
const tools={image:'FLUX Dev · Image',video:'Wan · Basic video',cinema:'Wan 2.5 · Pro video'};
const units=v=>v+' credit'+(v===1?'':'s');
const run=(kind,values,signal)=>call({...values,mode:'run',kind,id:crypto.randomUUID(),confirm:true},signal);
const randomId=()=>crypto.randomUUID();
const fileData=f=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=()=>reject(Error('Unreadable audio.'));r.readAsDataURL(f)});
export function suite(ui){
 const {el,action,modal,close,msg,input,choose,size,submit,available}=ui;
 let chosen=[],wallet=null;
 const link=(title,url)=>{const a=el('a',title,'primary');a.href=url;a.target='_blank';a.rel='noreferrer noopener';return a};
 const main=(icon,text,fn,desc)=>{const b=action(icon,text,fn,desc);b.classList.add('primary');return b};
 const help=()=>action('person','Sign in or create an account',()=>{close();$('loginOpen').click()});
 const panel=(title,...items)=>{modal(title,...items);$('body').classList.add('suite')};
 const popup=$('pop');
 function guard(){
  if(!available())return false;
  if(signed())return true;
  panel('Access Studio tools',msg('Sign in to use connected models, check your allowance and manage private media. You can continue basic chat as a guest.'),help(),action('spark','Use Aero Auto',()=>choose('auto')));return false
 }
 async function load(title,fn){
  if(!guard())return;
  const progress=msg('Loading workspace…');panel(title,progress);
  try{
   const data=await call({mode:'summary'});
   if(progress.isConnected&&popup.open){wallet=data;fn(data)}
  }catch(e){if(progress.isConnected)progress.textContent=e.message}
 }
 async function busy(title,fn){
  const p=msg('Please wait…');panel(title,p);
  try{const next=await fn();if(p.isConnected&&popup.open&&next)next()}
  catch(e){if(p.isConnected){p.textContent=e.message;p.after(action('retry','View usage',plans))}}
 }
 function card(w){
  const box=el('div','','meter');
  const name=w.plan==='free'?'Free workspace':w.plan==='trial'?'Pro trial':w.plan[0].toUpperCase()+w.plan.slice(1);
  box.append(el('strong',name.replace('Pro trial','Studio trial')),el('span',units(w.remaining)+' left'));
  const progress=el('progress');progress.max=w.limit||1;progress.value=w.remaining;box.append(progress);
  box.append(el('small',w.plan==='free'?w.media+' of 3 daily media units left · 1 per image, 3 per basic video. Resets at midnight UTC.':(w.plan==='trial'?'Trial ends '+day(w.until)+' · no auto-charge':'Cycle ends '+day(w.billing.end))+' · '+units(w.limit)+' total'));
  if(w.plan==='trial'&&w.until-Date.now()<172800000)box.append(msg('Your trial ends within 48 hours. The free plan resumes automatically.'));
  if(w.blocked)box.append(msg('Advanced services are suspended.'));
  return box
 }
 function plans(){load('Usage & plans',w=>{
  const blocks=[card(w),msg('Basic GPT-OSS chat uses the shared daily allowance. Network and site limits also apply to media.')];
  if(w.supportId)blocks.push(msg('Support ID · '+w.supportId));
  if(!w.trialUsed&&w.trialAvailable&&w.plan==='free')blocks.push(main('spark','Start 7-day trial',()=>panel('Start a free trial?',msg('80 credits for seven days. No payment method required. Your free tier resumes automatically. Starting now replaces the free daily media allowance during the trial.'),main('check','Start now',()=>busy('Starting trial',async()=>{await call({mode:'trial',confirm:true});return plans})),action('x','Go back',plans)),'80 credits · no card'));
  const b=w.billing;
  if(b&&!['expired','cancelled','completed'].includes(b.state)){
   blocks.push(msg(b.plan.toUpperCase()+' · '+b.state+(b.stopping?' · change scheduled':'')));
   if(b.link&&b.state==='created')blocks.push(link('Complete checkout ↗',b.link));
   blocks.push(action('retry','Refresh payment status',()=>busy('Checking payment',async()=>{await call({mode:'syncPlan'});return plans})));
   if(!b.stopping)blocks.push(action('x','Cancel subscription',()=>panel('Cancel renewal?',msg(b.state==='active'?'Access continues until the current billing cycle ends.':'This cancels the pending subscription.'),main('check','Confirm cancellation',()=>busy('Cancelling',async()=>{await call({mode:'cancelPlan',confirm:true});return plans})),action('x','Keep subscription',plans))))
  }else{
   blocks.push(el('h3',w.payment==='test'?'Razorpay · Test checkout':w.payment==='live'?'Monthly plans':'Plan preview · checkout off'));
   for(const plan of w.plans){
    const desc=units(plan.credits)+' per month'+(plan.id!=='plus'?' · Pro video eligible':'');
    const btn=action('spark',plan.id.toUpperCase()+'  ·  ₹'+plan.price/100+'/month',()=>panel('Review subscription',msg((w.payment==='test'?'TEST MODE. ':'')+'₹'+plan.price/100+' per month, up to 12 monthly payments unless cancelled earlier. '+desc+'. Unused plan credits expire each cycle. Check enabled models before paying. Review the exact terms on Razorpay.'),main('external','Create checkout',()=>busy('Preparing checkout',async()=>{const res=await call({mode:'checkout',plan:plan.id,confirm:true});return ()=>panel('Razorpay checkout',msg('Complete payment on Razorpay. Return here to check activation.'),...(res.bill.link?[link('Open Razorpay ↗',res.bill.link)]:[]),action('retry','Check subscription',plans))})),action('x','Back',plans)),desc);
    btn.disabled=!plan.enabled;blocks.push(btn)
   }
  }
  blocks.push(action('spark','Connected models',models),action('image','Media tools',media));
  panel('Usage & plans',...blocks)
 })}
 function models(){load('Model library',w=>{
  const items=[card(w)];
  if(!w.models.length)items.push(msg(w.catalogError?'The provider catalog is unavailable.':'The owner has not enabled any external models yet.'),action('spark','Use GPT-OSS 120B',()=>choose('gpt')));
  else{
   const picked=new Set(),out=el('div'),filter=el('input');filter.type='search';filter.placeholder='Search models or providers';
   const apply=main('check','Choose a model',()=>{chosen=w.models.filter(m=>picked.has(m.id));choose('external')});apply.disabled=true;
   const list=()=>{
    out.replaceChildren();
    for(const m of w.models.filter(m=>(m.name+' '+m.id+' '+m.family).toLowerCase().includes(filter.value.toLowerCase()))){
     const b=action(picked.has(m.id)?'check':'spark',m.name,()=>{
      if(picked.has(m.id))picked.delete(m.id);else if(picked.size<2)picked.add(m.id);
      apply.disabled=!picked.size;apply.querySelector('span').textContent=picked.size===2?'Compare both models':picked.size?'Use selected model':'Choose a model';list()
     },m.family+' · up to '+units(m.units));b.classList.toggle('selected',picked.has(m.id));out.append(b)
    }
   };list();filter.oninput=list;
   items.push(action('spark','Smart routing',()=>{chosen=['smart'];choose('external')},'Suggest a connected model by task and cost.'),msg('Select one model or compare two. You review the provider and credit charge before sending.'),filter,apply,out)
  }
  items.push(action('person','Usage & plans',plans));
  panel('Model library',...items)
 })}
 function selected(q){
  if(chosen[0]!=='smart')return chosen;
  const pattern=/code|debug|function|program|javascript|python|sql/i.test(q)?/coder|claude|gpt|deepseek/i:/reason|math|proof|solve/i.test(q)?/reason|thinking|deepseek|gpt/i:/flash|mini|small|haiku|lite/i;
  return [...wallet.models].sort((a,b)=>Number(pattern.test(b.id))-Number(pattern.test(a.id))||a.units-b.units).slice(0,1)
 }
 function review(q,history,prefs,evidence){
  const ms=selected(q),total=ms.reduce((s,m)=>s+m.units,0);
  const toggle=el('input');toggle.type='checkbox';
  const label=el('label',' Include up to four recent cloud exchanges in this request');label.prepend(toggle);
  const previous=history.filter(r=>r.cloud&&!r.file).slice(-4).map(r=>[r.q.slice(0,320),r.answer.slice(0,620)]);
  const send=main('send','Send · up to '+units(total),()=>{
   close();submit(q,evidence,{ms,previous:toggle.checked&&!evidence?previous:[],preference:'Language '+(prefs.language||'match question')+' and style '+(prefs.tone||'balanced')})
  });
  panel('Approve model request',msg('OpenRouter will route your question'+(evidence?' and the reviewed excerpt':'')+' to these models. Each response is billed separately.'),...ms.map(m=>el('p',m.name+' · '+units(m.units),'model-line')),el('div',q,'review'),...(!evidence&&previous.length?[label]:[]),send,action('x','Cancel',close))
 }
 async function external(q,evidence,spec,signal){
  const all=await Promise.allSettled(spec.ms.map(m=>run('chat',{model:m.id,question:q,previous:spec.previous,preference:spec.preference,evidence,maxUnits:m.units},signal)));
  if(all.every(r=>r.status==='rejected'))throw all[0].reason;
  return {answer:all.map((r,i)=>r.status==='fulfilled'?(all.length>1?'**'+r.value.by+'**\n':'')+r.value.answer:spec.ms[i].name+' · '+r.reason.message).join('\n\n'),cloud:true,by:all.length>1?'Model comparison':all[0].value.by}
 }
 function media(){load('Media studio',w=>{
  const entries=[card(w),action('image','FLUX Schnell',()=>choose('image'),w.plan==='free'?'Basic image · 1 media unit':'2 credits')];
  for(const [kind,name] of Object.entries(tools)){
   const free=w.plan==='free'&&kind==='video';
   const b=action('spark',name,()=>generate(kind,w),w.features.includes(kind)?(free?'3 daily media units':units(w.charges[kind])+(kind==='cinema'?' · Pro or Ultra':'')):'Unavailable on this deployment');
   b.disabled=!w.features.includes(kind);entries.push(b)
  }
  entries.push(action('wave','Audio studio',audio),action('person','Usage & plans',plans));
  if(w.jobs.length)entries.push(el('h3','Recent jobs · 24 hours'),...w.jobs.map(j=>action('image',tools[j.kind]+' · '+j.state,()=>job(j.id),new Date(j.time).toLocaleString())));
  panel('Media studio',...entries)
 })}
 function generate(kind,w){
  const text=el('textarea');text.placeholder='Describe your scene, lighting and camera…';text.maxLength=1000;text.value=input.value.slice(0,1000);
  const cost=kind==='video'&&w.plan==='free'?'3 media units':units(w.charges[kind]);
  panel(tools[kind],text,msg('The prompt goes to Cloudflare for screening and fal for generation. Results use temporary provider links. Save a local copy. Background jobs are kept separately from chats, including temporary chats.'),main('send','Generate · '+cost,()=>{
   if(text.value.trim().length<3){text.focus();return}
   busy('Submitting job',async()=>{const j=await run(kind,{prompt:text.value});return ()=>job(j.id)})
  }),action('x','Back',media))
 }
 function job(id,cancel=false){
  busy('Checking media',async()=>{
   const j=await call({mode:cancel?'cancelJob':'job',id});
   return ()=>{
    const items=[msg(tools[j.kind]+' · '+j.state)];
    if(j.url&&/^https:\/\/(?:[\w-]+\.)*fal\.media\//i.test(j.url)){
     const tag=el(j.kind==='image'?'img':'video');tag.src=j.url;tag.controls=true;tag.className='result';tag.referrerPolicy='no-referrer';
     items.push(tag,link('Open original to save ↗',j.url))
    }else if(!['failed','cancelled'].includes(j.state)){
     items.push(msg('You can leave and reopen this job in Media studio. Cancellation depends on the provider. Refresh to confirm the final result.'),main('retry','Refresh progress',()=>job(id)));
     const current=items[0];setTimeout(()=>{if(current.isConnected&&popup.open&&!document.hidden)job(id)},10000);
     if(j.state!=='cancelling')items.push(action('x','Request cancellation',()=>job(id,true)))
    }else items.push(msg('The job did not complete. Reserved account credits were released.'));
    items.push(action('image','All jobs',media));panel('Media job',...items)
   }
  })
 }
 function audio(){load('Audio studio',w=>{
  const text=el('textarea');text.placeholder='Text for AI narration';text.maxLength=1400;text.value=(input.value||ui.last()||'').slice(0,1400);
  const picker=el('select');for(const k of ['alloy','nova','coral','onyx'])picker.add(new Option(k,k));
  const gen=main('wave','Generate speech · 4 credits',()=>{
   if(!text.value.trim()){text.focus();return}
   busy('Generating narration',async()=>{
    const {audio}=await run('speech',{text:text.value,voice:picker.value});
    return ()=>{
     const player=el('audio');player.controls=true;player.src='data:audio/mpeg;base64,'+audio;
     const save=link('Download MP3',player.src);save.download='Aero-AI-voice.mp3';
     panel('AI-generated voice',player,save,action('wave','Audio studio',()=>ui.audio()))
    }
   })
  });gen.disabled=!w.features.includes('speech');
  const f=el('input');f.type='file';f.accept='.mp3,.wav,.webm,.m4a,.mp4,.ogg';
  const trans=main('mic','Transcribe · 5 credits',()=>{
   const source=f.files[0];if(!source||source.size>2000000){f.focus();return}
   busy('Transcribing',async()=>{
    const {text}=await run('transcribe',{audio:await fileData(source),ext:source.name.split('.').pop().toLowerCase()});
    return ()=>panel('Transcript',el('div',text,'review'),action('pen','Use in chat · first 1,800 characters',()=>{choose('gpt');input.value=text.slice(0,1800);size()}),action('wave','Back',audio))
   })
  });trans.disabled=!w.features.includes('transcribe');
  panel('Audio studio',card(w),msg('OpenAI receives the selected text or file when you submit. Use audio you have permission to process. Label generated speech as AI-created.'),text,picker,gen,el('h3','Audio transcription'),msg('MP3, WAV, WebM, MP4, Ogg or M4A · up to 2 MB'),f,trans,...(gen.disabled?[msg('Cloud voice is not configured. Browser voice remains available.')]:[]))
 })}
 function semantic(q,parts,next){
  if(!guard())return;
  panel('Review semantic search',msg('Cloudflare’s embedding model will compare your question with these sampled passages. Review all text before sending. Only selected passages are used in the next answer.'),el('div',parts.join('\n\n'),'review'),main('search','Rank excerpts · 2 credits',()=>busy('Ranking excerpts',async()=>{
   const data=await run('semantic',{question:q,parts});return ()=>next(data.ranked.map(r=>'[Excerpt '+(r.i+1)+'] '+parts[r.i]).join('\n\n'))
  })),action('x','Cancel',close))
 }
 $('models').onclick=models;$('plans').onclick=plans;$('media').onclick=media;
 return {plans,models,media,audio,semantic,external,review,reset(){wallet=null;chosen=[]},label:()=>chosen[0]==='smart'?'Smart routing':chosen.length===2?'Compare models':chosen[0]?.name||'AI models'}
}
