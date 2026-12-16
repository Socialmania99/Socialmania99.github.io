import {backupUI} from './aero-vault.js?v=1';
import {training} from './training.js?v=studio3';
import {library} from './repertoire.js?v=10';
import { Notebook, database, key } from './memory.js?v=studio3';
import { inference } from './inference.js?v=studio3';
import { tricks } from './gestures.js?v=6';

const $=s=>document.querySelector(s);
const products=[
  {
    name:'Copyit',id:'copyit',
    about:'Copyit saves links, text, code, images and videos locally. You can tag clips, put them in folders and find them later without an account.',
    keys:'Use Ctrl + Shift + Y in Copyit, or Cmd + Shift + Y on Mac.',
    extras:'Copyit can export clips as JSON, CSV, TXT or Markdown. The extension keeps your clips on your device.'
  },
  {
    name:'Archiv AI',id:'archiv-ai',
    about:'Archiv AI saves chats from ChatGPT, Claude, Gemini and other AI tools to a private, searchable library. You can export to PDF, Word, Markdown, Notion or Obsidian.',
    keys:'Press Alt + Shift + E in Chrome, Edge or Brave to use the Archiv AI export shortcut.',
    extras:'Archiv AI can export PDF, Word, images, Markdown, HTML, JSON or text, and send chats to Notion or Obsidian. It can also redact private details.'
  },
  {
    name:'Click Automator Pro',id:'click-automator-pro',
    about:'Click Automator Pro records and replays mouse and keyboard actions on Windows. You can also get the extension for Chrome.',
    keys:'You can find the shortcuts for Click Automator Pro in the project repository.',
    extras:'Click Automator Pro records your actions for replay. Its repository has the source code.'
  }
];
const topics=[
  ['Who built this?', 'Show me the projects'],
  ['What is Copyit?', 'What’s the shortcut?'],
  ['What can I export?', 'What’s the shortcut?'],
  ['How does automation work?', 'Show me the projects'],
  ['Which languages?', 'Which tools?'],
  ['How can I help?', 'Report a bug'],
  ['Report a bug', 'Show me GitHub']
];
const commands=[/goofy|funny|silly/,/angry|mad/,/hungry|cookie|snack/,/start coding|write code|coding mode/,/music|tune|sing/,/arcade|game|pong/,/love|hearts?/,/research|radar/,/dance|boogie/,/dizzy|spin/,/nap|sleep/,/launch|blast off|fly/,/wave|say hi/,/think|thinking/];
const listSkills=key=>Array.from(document.querySelectorAll('.skills-grid li[data-category="'+key+'"] span'),el=>el.textContent).join(', ');
const hello='Hi, I’m Aero. Ask about our tools, attach research or teach me a reply in Train Aero. I’ll show the source when I use your files.';
const first=['Which project fits?', 'How do I train Aero?', 'Tell me a joke'];
const projectList=['Copyit','Archiv AI','Click Automator Pro'];

export function setupAnswers(tour,acts){
  const modal=$('#ask'),input=$('#question'),thread=$('#thread');
  const choices=$('#suggestions'),panel=$('#brain-panel'),form=$('#ask-form');
  let product=-1,jokes=0,openedAt=-1;
  const path=(title,id)=>[title,'#'+id];
  const defaultLinks=[path('Products','projects'),path('Tech','skills'),path('Contact','contact')];
  const getLinks=i=>{
    const p=products[i],links=[path('See '+p.name,p.id)];
    const dl=$('#'+p.id+' .resources .btn');
    if(dl)links.push(['Download',dl.href]);
    return links;
  };
  function answer(raw){
    const q=raw.toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim();
    if(/^(?:how (?:can|do) (?:you|i) (?:learn|teach|train)|teach (?:aero|you)|train (?:aero|you)|how does memory|(?:your |chat )?memory|(?:enable|load|on device) ai)/.test(q))return ['Open Train Aero to add a text PDF, notes or a question and answer. For example, type “Remember that Project Nova launches in April” and then ask “When does Project Nova launch?” Use Teach Aero under a reply to correct it. Aero keeps files here. You can allow excerpts in Memory and AI. Website export lets you choose what visitors can use.',[],['What do you remember about me?','Which project fits?']];
    if(/classic|old (?:site|version|website)|original (?:site|version|website)/.test(q))return ['Choose Classic beside Contact to visit the Classic site. Use Aero in the same spot to come back.',[['Classic site','./classic/']],first];
    if(/tour|pin (aero|the robot|you)|move (aero|the robot|you)|follow (my )?(cursor|mouse)|guide position/.test(q))return ['Scroll either way to take me through the projects. Drag the little robot to pin me. In Customize → Guide, pick Left or Right to follow the page again, or Cursor to follow your mouse. Tap me for a tip.',[path('Start at About','about')],['How do sounds work?','How do I change colors?']];
    if(/\b(sounds?|mute|volume|unmute|ambien(t|ce))\b/.test(q))return ['All 14 reactions have sound loops. Tap Play Aero to browse them. Customize → Guide has separate volume controls and five ambient tracks. To hear automatic reactions, turn on their sound in Customize → Motion.',[path('Play with Aero','home')],['How do I move Aero?','Dance']];
    if(/\b(grain|grains|texture|grunge)\b/.test(q))return ['Move your pointer across the background to shift the grains. Click or tap to scatter the grains around that spot. They settle in five seconds by default. Customize → Effects lets you change the spread, return time and density.',[],['How do I change colors?','How do I move Aero?']];
    const requested=q.replace(/^(?:please )?(?:play |show me |do |try |perform )/,'').replace(/ (?:animation|reaction|please)$/,'');
    const move=library.findIndex(item=>item.label.toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()===requested.replace(/ and /g,' '));
    if(move>=0 && !/^(hello|hi)$/.test(q)){
      const label=library[move].label;
      return ['I can play '+label+' on the homepage.',[[label+' on the hero',move]],['Music','Dance','Hello']];
    }
    const copy=/copy ?it|clipboard|clip(s|ping)?\b|snippets?|copied|copy text|save links/.test(q);
    const archiv=/archiv|chatgpt|claude|gemini|notion|obsidian|pdf|chats?|conversations?/.test(q);
    const click=/automate?|auto click|record.*mouse|repeat.*click|replay/.test(q);
    if(/which (project|product)|compare|difference|show.*(projects|products)|all (projects|products)|recommend|what.*built|what.*projects/.test(q)||[copy,archiv,click].filter(Boolean).length>1){
      product=-1;
      return ['Choose Copyit for clipboard history, Archiv AI for saving AI conversations, or Click Automator Pro for repeating clicks and keystrokes.',[path('See all three','projects')],projectList];
    }
    if(copy||archiv||click)product=copy?0:archiv?1:2;
    const p=products[product];
    if(/tell.*joke|make me laugh|another joke/.test(q)){
      const lines=['Why did I cross the webpage? To get to the other site.','My favorite kind of music? Heavy metadata.','I tried to take a nap, but someone kept pressing the space bar.'];
      return [lines[jokes++%lines.length],[],['Another joke','Dance','Play music']];
    }
    if(/\b(?:bug|feedback|contact|message|issue|email|reach|suggestion)\b/.test(q)&&!/write|draft|format|generate|compose/.test(q))
      return ['Use the feedback form to choose a project and describe your idea or bug. You can review the public issue on GitHub before you post it. Leave private details out of your message.',[path('Go to feedback','contact')],['Show me GitHub','How can I help?']];
    if(/who (built|made|created|is social)|about (you|the developer|social|the company|the brand)|what is social ?mania|^social ?mania(99)?$|hobby|weekend|your creator/.test(q))
      return ['Socialmania99 is an independent software brand based in India. We build productivity tools for Chrome, Windows, and Android.',[path('About us','about')],['Show me the projects','Which languages?']];
    if(/support|coffee|donate|can i help/.test(q))
      return ['The projects are free. If you’d like to help, you can share a suggestion on GitHub or buy us a coffee.',[path('Support the work','support'),path('Send feedback','contact')],['Show me GitHub','Show me the projects']];
    if(/source|github|repo|license|free|price|cost/.test(q)){
      const link=p?$('#'+p.id+' a[href*="github.com/"]'):$('.profile');
      return [p?p.name+' is open source. You can explore its code on GitHub.':'All three projects are free and open source under the MIT license.',[[p?'View repository':'GitHub profile',link.href],path('Products','projects')],projectList];
    }
    if(/languages?|skills?|tech stack|which tools|tools and platforms|^python$|^javascript$|technologies/.test(q)&&!/write|generate|create|debug|help me code/.test(q))
      return [/which tools|tools and platforms/.test(q)?'The 12 tools and platforms are '+listSkills('tools')+'.':'The 10 languages listed here are '+listSkills('languages')+'. JavaScript powers the two extensions and Python powers Click Automator Pro.',[path('See the toolkit','skills')],['Which tools?','Which languages?','Show me the projects']];
    const shortcut=/shortcut|hot ?key|key combo/.test(q);
    if(p&&(copy||archiv||click||shortcut||/this project|^(?:does|can|how does|what does|is|where is|show me) it\b|features?|how does (?:that|this) work|export|download|install|privacy|private|where to|save|tell me more/.test(q))&&!/make (it|aero) dance/.test(q)){
      if(/download|install/.test(q))return [product===2?'You can find Click Automator Pro in its GitHub repository.':'Open the '+p.name+' release on GitHub to find the download.',getLinks(product),['What’s the shortcut?','View source']];
      const text=shortcut?p.keys:/export|tell me more|private|privacy/.test(q)?p.extras:p.about;
      return [text,getLinks(product),product===2?['View source','Which project fits?']:['What’s the shortcut?','Tell me more','View source']];
    }
    if(shortcut)return ['Copyit uses Ctrl + Shift + Y, or Cmd + Shift + Y on Mac. Archiv AI uses Alt + Shift + E.',[path('Compare projects','projects')],projectList];
    if(/products?|projects?|downloads?|extensions?|export|install/.test(q))return ['Which project would you like to explore?',[],projectList];
    if(/colors?|palette|theme|motion/.test(q)&&!/why|explain|what color|what colour/.test(q))return ['Open Customize in the header. Color switches themes every 20 seconds and lets you edit three swatches. Motion sets my speed, Effects sets how far the grain moves and how slowly it returns, and Guide has the tour and chat settings.',[],['What can you do?','Which project fits?']];
    const idx=commands.findIndex(re=>new RegExp('\\b(?:'+re.source+')\\b').test(q)&&q.split(' ').length<=7&&!/^(?:write code .+|write a |make a |can you explain|tell me about)/.test(q)&&!/^(?:what|why|how|when|where|who|describe|explain)\b/.test(q));
    if(idx>=0){
      const name=tricks[idx][1];
      return ['Ready for my '+name.toLowerCase()+' routine? I’ll meet you at the top.',[[name+' on the hero',idx]],['Play music','Play a game','Dance']];
    }
    if(/next|previous|where am i|this section/.test(q)){
      const ids=['about','copyit','archiv-ai','click-automator-pro','skills','support','contact'];
      const names=['About','Copyit','Archiv AI','Click Automator Pro','Technology','Support','Contact'];
      const i=Math.max(0,Math.min(6,openedAt+(/next/.test(q)?1:/previous/.test(q)?-1:0)));
      return [openedAt<0?'You’re at the top. About is the first stop.':'You’re at '+names[openedAt]+'. I can take you straight to '+names[i]+'.',[path('Go to '+names[i],ids[i])],topics[i]];
    }
    if(/who are you|what can you do|^(?:bot|aero|hello|hi|help)$|guide|tour/.test(q))return [hello,defaultLinks,['Which project fits?','Dance','Tell me a joke']];
    return ['I can help you explore our products or learn an answer you give me. Open Memory & AI to see which answer mode is available.',defaultLinks,first,true];
  }
  function run(idx){
    acts.unlock?.();
    modal.close();
    const home=$('#home');
    let n=0;
    function arrive(){
      if(Math.abs(home.getBoundingClientRect().top)<3&&!tour.leaving){acts.play(idx);return}
      if(++n<220)requestAnimationFrame(arrive);
    }
    home.scrollIntoView({block:'start'});requestAnimationFrame(arrive);
  }

  const book=new Notebook(),store=database();
  const aiButton=$('#enable-ai'),send=form.querySelector('button[type=submit]'),arrow=send.innerHTML;
  let busy=null,saving=true,working=true,shown=0,brain=null,vault=null,seq=0;
  try{saving=localStorage.getItem('aero-save')!=='off'}catch{}
  function create(tag,cls,content){
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(content!==undefined)el.textContent=content;
    return el;
  }
  function btn(label,fn,cls=''){
    const b=create('button',cls,label);b.type='button';b.onclick=fn;return b;
  }
  const scrollEnd=()=>{thread.scrollTop=thread.scrollHeight};
  const preferences=create('details','vault');preferences.id='reply-preferences';
  preferences.innerHTML='<summary>Reply preferences</summary>';
  const language=create('select'),tone=create('select');
  function choose(label,el,values){
   const wrap=create('label','',label);el.setAttribute('aria-label',label);
   for(const [key,name] of Object.entries(values))el.add(new Option(name,key));
   wrap.append(el);preferences.append(wrap);
  }
  choose('Cloud reply language',language,{auto:'Match my question',en:'English',hi:'हिन्दी · Hindi',mr:'मराठी · Marathi',es:'Español',fr:'Français',de:'Deutsch',ja:'日本語'});
  choose('Cloud reply style',tone,{auto:'Follow chat preferences',brief:'Brief',steps:'Step by step',detail:'Detailed'});
  preferences.append(create('p','','Applies to generated cloud replies. Saved answers keep their original wording. Only the selected options accompany cloud questions. Memory off keeps changes in this tab.'));
  $('#vault-box').before(preferences);
  const prefsKey='aero-reply-options-v1';
  function loadOptions(){
   let values;
   try{if(saving&&working)values=JSON.parse(localStorage.getItem(prefsKey))}catch{}
   language.value=values?.language||'auto';tone.value=values?.tone||'auto';
   if(language.selectedIndex<0)language.selectedIndex=0;
   if(tone.selectedIndex<0)tone.selectedIndex=0;
  }
  language.onchange=tone.onchange=()=>{
   if(saving&&working)try{localStorage.setItem(prefsKey,JSON.stringify({language:language.value,tone:tone.value}))}catch{}
  };
  function cloudOptions(){
   if(brain?.service?.preferenceVersion!==1)return {};
   return {language:language.value,tone:tone.value!=='auto'?tone.value:
    ({Concise:'brief',Detailed:'detail'})[book.facts.get('Reply style')]||'auto'};
  }
  loadOptions();preferences.hidden=true;
  const avatar=modal.querySelector('.aero-avatar');
  let motion;
  function react(mood){
   if(!modal.open||matchMedia('(prefers-reduced-motion: reduce)').matches||!avatar?.animate)return;
   const pose={think:['rotate(-12deg)','rotate(6deg)'],happy:['translateY(-5px) rotate(8deg)','scale(1.12)'],search:['translateX(-3px) rotate(-7deg)','translateX(3px) rotate(7deg)'],oops:['translateX(-3px)','translateX(3px)'],nod:['translateY(3px)','translateY(-2px)']}[mood];
   motion?.cancel();avatar.dataset.mood=mood;
   motion=avatar.animate([{},...pose.map(transform=>({transform})),{}],{duration:mood==='think'?1350:650,iterations:mood==='think'?Infinity:1,easing:'ease-in-out'});
  }

  function state({mode,line,action,method,shared}){
    $('#brain-state').textContent=method;
    $('#model-note').textContent=line;
    aiButton.hidden=!action;aiButton.textContent=action;
    const cloud=mode==='cloud';
    $('#passage-control').hidden=!cloud;$('#share-passage').checked=shared;
    $('#cloud-notice').hidden=!cloud;
    $('#cloud-notice').textContent=shared?'Cloud AI can use matching excerpts in this tab.':'General questions and recent cloud replies go to Cloudflare AI.';
    preferences.hidden=mode!=='cloud'||brain?.service?.preferenceVersion!==1;
    vault?.draw();
  }
  function stats(){
    const count=book.history.length,num=book.history.filter(x=>x.correction).length;
    $('#memory-caption').textContent=(!working?'Session only':saving?'Saved on this device':'Session only')+' · Memory & AI';
    $('#save-chats').setAttribute('aria-pressed',saving);
    $('#save-chats').textContent=saving?'Memory on':'Memory off';
    $('#memory-note').textContent=(working?saving?'Stored in this browser. ':'New turns stay in this tab. Earlier saved chats are hidden. ':'Storage is unavailable. Your session is temporary. ')+
      count+' messages from you · '+num+' corrections';
    const known=$('#known');known.replaceChildren();
    if(book.facts.size){
      known.append(create('h4','','What I remember'));
      for(const [k,v] of book.facts){
        const line=create('div','fact-line'),title=k.split(' · ')[0];
        const forget=btn('Forget',()=>{
          if(busy||kb.waiting||vault?.busy)return;
          if(!confirm('Remove this fact from active memory? The original chat remains in history.'))return;
          const event={id:String(Date.now()).padStart(15,'0')+'-'+String(seq++).padStart(5,'0')+'-forget',time:new Date().toISOString(),kind:'Memory',project:-1,q:'Forget a saved fact',forget:[k],text:'I removed that fact from active memory. The original chat is still in your history.',links:[]};
          book.add(event);persist(event);stats();showHistory();
        },'pill');
        forget.setAttribute('aria-label','Forget '+title);
        line.append(create('p','',title+' — '+v),forget);known.append(line);
      }
    }
    if(num){
      known.append(create('h4','','Replies you taught me'));
      for(const r of book.history.filter(x=>x.correction))known.append(create('p','',r.q+'\n'+r.correction));
    }
    $('#export-chats').disabled=!count;
    vault?.draw();
  }
  function memoryPanel(open){
    panel.hidden=!open;
    $('#brain').setAttribute('aria-expanded',open);
    $('#delete-confirm').hidden=true;
    if(open){kb.close();stats();panel.scrollTop=0}
    else {requestAnimationFrame(scrollEnd)}
  }
  const persist=row=>{
    if(working&&saving)store.put(row).catch(()=>{working=false;stats()});
    if(!row.interrupted&&saving)vault?.change();
  };
  function suggest(options){
    choices.replaceChildren();
    for(const label of [...new Set(options)].slice(0,3)){
      choices.append(btn(label,()=>ask(label)));
    }
  }
  function destinations(row,card){
    const actions=create('div','actions-row');
    for(const [title,to] of row.links||[]){
      if(typeof to==='number'&&library[to])actions.append(btn(title,()=>run(to)));
      else if(typeof to==='string'){
        const a=create('a','',title);
        if(to.startsWith('#')||to==='./classic/')a.onclick=()=>modal.close();
        else if(/^https:\/\/(www\.)?github\.com\/socialmania99(?:\/|$)/i.test(to)){
          a.target='_blank';a.rel='noopener noreferrer';
        }else continue;
        a.href=location.protocol==='file:'&&to==='./classic/'?'./classic/index.html':to;actions.append(a);
      }
    }
    if(actions.childElementCount)card.append(actions);
  }
  function feedback(row,card){
    const line=create('div','feedback-line');
    function vote(k){
      row.vote=row.vote===k?0:k;react(k===1?"happy":"nod");
      persist(row);book.rebuild(book.history);paint();
    }
    const yes=btn('Helpful',()=>vote(1)),no=btn('Skip this answer',()=>vote(-1));
    const teach=btn(row.correction?'Edit correction':'Teach Aero',()=>{
      if(card.querySelector('.correction'))return;
      const editor=create('form','correction'),field=create('input');
      field.placeholder='What should I say instead?';field.setAttribute('aria-label','Better answer');
      field.maxLength=1000;field.required=true;field.value=row.correction||'';
      const save=btn('Save answer',null,'pill');save.type='submit';
      editor.onsubmit=e=>{
        e.preventDefault();if(!field.value.trim())return;
        row.correction=field.value.trim();row.vote=-1;
        persist(row);book.rebuild(book.history);
        teach.textContent='Edit correction';paint();editor.remove();
        let label=card.querySelector('.learned');
        if(!label){label=create('small','learned');card.append(label)}
        label.textContent='Learned for similar questions · '+row.correction;
      };
      editor.append(field,save,btn('Cancel',()=>editor.remove(),'pill'));
      card.append(editor);field.focus();editor.scrollIntoView({block:'nearest'});
    });
    function paint(){
      yes.setAttribute('aria-pressed',row.vote===1);
      no.setAttribute('aria-pressed',row.vote===-1);
    }
    paint();line.append(yes,no,teach);card.append(line);
    // Local votes and corrections stay local. Sharing starts with a blank
    // field and never sends the conversation, source or assistant response.
    const share=btn('Send feedback',()=>{
      if(card.querySelector('.aero-response'))return;
      const form=create('form','aero-response'),pick=create('select'),field=create('textarea');
      pick.setAttribute('aria-label','Feedback type');
      for(const [v,t] of [['missing','Missing answer'],['incorrect','Incorrect answer'],['helpful','Helpful answer']])pick.add(new Option(t,v));
      if(row.vote===1)pick.value='helpful';
      field.placeholder='Write a general question for the owner. Leave out personal details.';field.maxLength=300;field.rows=3;
      field.setAttribute('aria-label','Question for the owner');
      const notice=create('small','learned','Only the category and the text below go to the owner via Cloudflare for up to 30 days. The owner may publish the question as a website lesson. Your chat is excluded.');
      const label=create('label'),check=create('input');check.type='checkbox';check.required=true;
      label.append(check,' I agree to share this feedback for public use.');
      const submit=btn('Send to owner',null,'pill'),cancel=btn('Cancel',()=>form.remove(),'pill');
      submit.type='submit';
      const update=()=>{field.required=pick.value!=='helpful';submit.disabled=!check.checked||field.required&&!field.value.trim()};
      pick.onchange=field.oninput=()=>{check.checked=false;update()};check.onchange=update;
      const report=create('small','learned');report.setAttribute('role','status');
      form.append(notice,pick,field,label,submit,cancel,report);card.append(form);
      update();pick.focus();form.scrollIntoView({block:'nearest'});
      form.onsubmit=async e=>{
       e.preventDefault();if(submit.disabled||!check.checked)return;
       if(ownerState()!=='ready'){report.textContent='Reconnect the online service before sending.';return}
       for(const f of form.elements)f.disabled=true;
       try{
        const result=await brain.post('feedback',{category:pick.value,question:field.value.trim(),consent:true},{timeout:12000});
        if(result.ok!==true)throw Error();
        form.remove();share.disabled=true;share.textContent='Feedback sent';
       }catch(e){
        report.textContent=e.status===400?'Remove email addresses, long numbers and secrets.':e.status===429?'The feedback inbox is busy. Please try later.':'Delivery was not confirmed. Please try later.';
        for(const f of form.elements)f.disabled=false;
        check.checked=false;update();
       }
      };
    });
    brain.checked.then(()=>{if(ownerState()==='ready'&&brain.service?.feedbackVersion===1)line.append(share)});

    if(row.correction)card.append(create('small','learned','Learned for similar questions · '+row.correction));
  }
  function bubble(row,existing){
    const card=existing||create('div','bot');
    card.className='bot';
    const reply=create('p','',row.text);
    card.replaceChildren(create('div','byline','Aero'+(row.kind?' · '+row.kind:'')),reply);
    if(row.generated)card.append(create('small','learned',row.cloud?'Cloud AI · Check important details.':'Generated on this device. Check important details.'));
    kb.decorate(row,card);
    destinations(row,card);
    if(row.q&&!row.interrupted)feedback(row,card);
    return card;
  }
  function showHistory(){
    thread.replaceChildren();
    const visible=book.history.slice(-Math.max(28,shown));
    if(book.history.length>visible.length){
      const older=btn('Load earlier messages',()=>{
        const pos=thread.scrollHeight;shown=visible.length+28;showHistory();thread.scrollTop=thread.scrollHeight-pos;
      },'pill');
      thread.append(older);
    }
    for(const row of visible)thread.append(create('p','human',row.q),bubble(row));
    if(!visible.length){
      const greeting=product>=0?'You’re exploring '+products[product].name+'. Ask me about features or shortcuts.':hello;
      thread.append(bubble({text:greeting}));
    }
    suggest(openedAt>=0?[...topics[openedAt],'Next stop']:visible.length?['What do you remember about me?','Which project fits?','Dance']:first);
  }
  brain=inference(state);
  // Owner credentials are scoped to this deployment, even if a different
  // chat endpoint is accidentally configured during a site update.
  function ownerState(){
    if(location.protocol!=='https:')return 'local';
    if(!brain.enabled)return 'disabled';
    if(!brain.endpoint)return 'config';
    if(brain.endpoint!=='https://socialmania99-aero.socialmania99.workers.dev')return 'address';
    if(!brain.service)return 'offline';
    return brain.service.owner===true?'ready':'secrets';
  }
  const kb=training({input,showMemory:memoryPanel,canEdit:()=>!busy&&!vault?.busy,publisher:{
    async status(action){
      if(action==='enable'&&!brain.enabled)await brain.toggle();
      else if(action==='retry'&&brain.enabled)await brain.retry();
      else await brain.checked;
      return ownerState();
    },
    send(token,data){
      if(ownerState()!=='ready')throw Error('Publishing unavailable');
      return brain.post('publish',data,{token});
    }
  }});
  vault=backupUI({brain,kb,book,saving:()=>saving&&working,canEdit:()=>!busy&&!kb.waiting,
    restore:async({turns,lessons})=>{
      if(!saving||!working||book.history.length||kb.model.local.length)throw Error('Browser changed');
      if(lessons.length)await kb.model.add(lessons);
      await Promise.all(turns.map(row=>store.put({...row,links:[]})));
      loaded=restore();await loaded;showHistory();
    }});
  kb.model.onchange=()=>vault.change();
  $('#share-passage').onchange=e=>brain.share(e.target.checked);

  async function restore(){
    let rows=[];
    try{if(saving)rows=await store.all()}catch{working=false}
    await kb.load(saving);
    book.rebuild(rows);product=rows.at(-1)?.project??-1;
    jokes=rows.filter(r=>/joke|laugh/i.test(r.q)).length;
    stats();return true;
  }
  let loaded=restore();
  async function local(raw){
    const q=key(raw),recall=book.respond(raw,product);
    const direct=/^(?:please )?(?:remember|learn|teach|note|save fact)\b/.test(q);
    const trainingHelp=/^(?:(?:how (?:do i|can i|to)|can i|show me how to) (?:train|teach) (?:you|aero|the bot)|how (?:can|do) you learn|how to import files|how does (?:training|auto learning) work|train aero|teach aero|train you|teach you)$/.test(q);
    if(trainingHelp)return {text:'Open Train Aero to add files, paste notes or save a question and answer. You can also type “Remember that Nova launches in April” or “Teach: When does Nova launch? => In April.” Correct replies with Teach Aero. Sharing excerpts, encrypted backups and website publishing are optional.',kind:'Guide',options:['What do you remember about me?','Which project fits?']};
    if(!recall||direct&&recall.kind!=='Taught reply'){
      const learned=await kb.learn(raw);
      if(learned)return learned;
    }
    if(!recall&&!/^(?:play |show me the projects|tell me a joke|what can you do|what do you remember|dance$|hello$|next stop$|repeat that)/.test(q)){
      const grounded=kb.search(raw,book);
      if(grounded)return grounded;
    }
    if(recall)return {...recall,options:['What do you remember about me?','Explore projects','Tell me a joke']};
    if(/^(?:don t repeat|do not repeat|something else|anything else|more|continue|go on|another feature|tell me more)/.test(q)&&product>=0)raw='Tell me more';
    if(/^(?:repeat that|say that again|repeat your last (?:answer|message))$/.test(q)){
      const previous=book.history.filter(r=>r.text&&!r.refs?.length&&!r.interrupted&&r.vote!==-1).at(-1);
      if(previous)return {text:previous.text,links:previous.links,options:first,kind:'Recap'};
    }
    const [reply,links,options,unknown]=answer(raw);
    const old=book.replies.has(key(reply)),rejected=book.blocked(reply);
    let text=reply;
    const follow=book.neighbors(raw,product).find(n=>n.strength>.68&&n.row.vote===1&&n.row.text&&!book.blocked(n.row.text));
    if(unknown&&follow&&!follow.row.refs?.length&&!follow.exact&&!follow.row.interrupted)return {text:'You marked an earlier answer as helpful. Here’s the relevant part.\n'+follow.row.text.slice(0,400),links:follow.row.links,options:first,kind:'Recall'};
    if((old||rejected)&&!q.includes('repeat that')){
      const p=products[product];
      const related=p?[p.extras,p.keys,p.about]:[
        'Try “Show me Copyit” for clipboard history, or “Archiv AI” for exporting a conversation.',
        'If you need to repeat a sequence on a PC, ask about Click Automator Pro.'
      ];
      const alternative=!unknown&&p&&links.some(l=>l[1]==='#'+p.id)&&related.find(v=>!book.replies.has(key(v))&&!book.blocked(v));
      if(old&&!rejected&&/shortcut|hotkey/.test(q))text='Quick reminder — '+reply;
      else if(alternative&&!/joke|laugh|dance|music|game|classic|feedback|support|github/.test(q))text=alternative;
      else if(unknown||rejected)text='What would you like me to focus on? You can also use Teach Aero to set a better reply.';
      else if(links.some(a=>typeof a[1]==='number'))text='Let’s play that one again. Use the button below when you’re ready.';
      else text='We’ve covered that one. Would you like a specific example or to open the relevant section?';
    }
    if(book.facts.get('Reply style')==='Concise'&&text.length>140)text=text.match(/^.*?[.!?](?: |$)/)?.[0]||text;
    return {text,links,options,kind:'Guide',unknown,base:reply};
  }
  async function ask(question){
    const q=question.trim();if(!q||busy||kb.waiting||vault.restoring)return;
    const controller=new AbortController();busy=controller;
    await loaded;
    react("think");input.value='';input.blur();suggest([]);
    const card=create('div','bot busy'),title=create('div','byline','Aero'),line=create('p','','Checking your question…');
    card.append(title,line);thread.append(create('p','human',q),card);scrollEnd();
    send.setAttribute('aria-label','Stop response');send.textContent='■';
    input.required=false;input.readOnly=true;
    let plan;
    try{plan=await local(q)}
    catch(error){plan={text:'I couldn’t finish that request. '+error.message,kind:'Aero',options:[]}}
    if(controller.signal.reason==='erase'){busy=null;send.innerHTML=arrow;send.setAttribute('aria-label','Ask question');input.required=true;input.readOnly=false;return}
    const row={id:Date.now().toString().padStart(15,'0')+'-'+String(seq++).padStart(5,'0')+'-'+Math.random().toString(36).slice(2,10),time:new Date().toISOString(),q,text:plan.text,kind:plan.kind,project:product,links:plan.links||[],refs:plan.refs,forget:plan.forget};
    let timer;
    if(brain.mode!=='guide')persist({...row,text:'Response interrupted.',interrupted:true,kind:'',links:[]});
    try{
      const action=row.links.some(l=>typeof l[1]==='number'||l[1]==='./classic/');
      const request=plan.unknown||/\b(?:detail|explain|why|compare|example|help me|explanation)\b/i.test(q)||q.length>65;
      const explain=!!plan.grounding&&/\b(explain|rewrite|simplify|translate|paraphrase|summari[sz]e)\b/i.test(q);
      const privateSource=!!plan.refs?.some(ref=>!kb.model.all.find(s=>s.id===ref.id)?.public);
      const eligible=(row.kind==='Guide'&&request||explain)&&!action;
      const visibleCloud=brain.mode==='cloud';
      if(eligible&&brain.mode==='guide')await Promise.race([brain.checked,new Promise(r=>setTimeout(r,1000))]);
      if(!controller.signal.aborted&&eligible&&(brain.mode!=='cloud'||visibleCloud)&&brain.accepts(privateSource)){
        const cloud=brain.mode==='cloud';
        title.textContent=cloud?'Aero · GPT-OSS 120B':'Aero · Browser AI';
        line.textContent=cloud?'Thinking…':'Thinking on this device…';
        timer=setTimeout(()=>controller.abort('timeout'),55000);
        const reference=explain||plan.unknown?'':plan.text+' '+(product>=0?products[product].about+' '+products[product].keys:'');
        const previous=book.history.slice(book.lastForget).filter(t=>t.cloud&&!t.interrupted&&!t.refs?.length&&!t.correction&&t.vote!==-1).slice(-4).map(t=>[t.q.slice(0,320),t.text.slice(0,620)]);
        const result=await brain.generate({question:q,preferences:cloudOptions(),previous,context:explain?{}:book.context(q,product),reference,
          evidence:explain?String(plan.grounding).slice(0,3500):'',privateSource},partial=>{
          if(controller.signal.aborted||book.blocked(partial))return;
          const nearBottom=thread.scrollHeight-thread.scrollTop-thread.clientHeight<95;
          line.textContent=partial;
          if(nearBottom)scrollEnd();
        },controller.signal);
        const normalized=key(result.text);
        if(normalized&&!book.blocked(normalized)){
          row.text=result.text.trim();row.kind=result.method;
          if(plan.unknown)row.links=[];
          row.generated=true;row.cloud=result.mode==='cloud';
          if(result.example?.reply&&!row.refs?.length){
            const found=kb.model.all.find(s=>s.public&&s.title===result.example.title);
            row.refs=[{title:result.example.title||'Website',label:result.example.label||'Approved reply',quote:result.example.reply,id:found?.id}];
          }
        }
      }
    }catch(error){
      if(controller.signal.reason!=='visitor'){
       row.kind=error.status===429?'Guide · AI limit reached':'Guide · AI unavailable';
       if(plan.unknown)row.text=error.status===429?'I’ve reached the cloud AI limit. Try later or ask me about a saved source.':'I couldn’t reach the AI service. I can still use saved sources and answer product questions.';
      }
    }finally{
      clearTimeout(timer);
      if(controller.signal.reason==='visitor'){row.text='Response stopped.';row.kind='';row.links=[];row.refs=[];row.interrupted=true}
      else if(controller.signal.aborted)row.kind='Guide · AI timed out';
      if(controller.signal.reason!=='erase'){
        react(row.interrupted||/limit|unavailable|timed out/.test(row.kind)?'oops':row.refs?.length?'search':/thank|great|awesome|धन्यवाद/i.test(q)?'happy':'nod');
        book.add(row);persist(row);bubble(row,card);
        suggest(plan.options.filter(s=>key(s)!==key(q)));
      }
      busy=null;send.innerHTML=arrow;send.setAttribute('aria-label','Ask question');input.required=true;input.readOnly=false;
      scrollEnd();if(modal.open&&panel.hidden&&matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
    }
  }
  async function open(){
    $('#reactions').close();acts.clear();
    vault.draw();
    openedAt=tour.index;memoryPanel(false);kb.close();modal.showModal();
    await loaded;
    if(openedAt>=1&&openedAt<=3)product=openedAt-1;
    if(!busy)showHistory();requestAnimationFrame(scrollEnd);
  }
  $('#aero-launcher').onclick=$('#ask-stop').onclick=$('#ask-home').onclick=$('#chat-direct').onclick=open;
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const b=modal.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
  });
  $('#brain').onclick=()=>memoryPanel(panel.hidden);
  $('#memory-caption').onclick=()=>memoryPanel(true);
  $('#back-chat').onclick=()=>memoryPanel(false);
  aiButton.onclick=()=>{if(!busy&&!vault.busy)brain.toggle()};
  $('#save-chats').onclick=async()=>{
    if(busy||kb.waiting||vault.busy)return;
    saving=!saving;loadOptions();try{localStorage.setItem('aero-save',saving?'on':'off')}catch{}
    loaded=restore();await loaded;showHistory();
  };
  $('#export-chats').onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify({messages:book.history,remembered:Object.fromEntries(book.facts)},null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='Aero-chat-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  $('#clear-chats').onclick=()=>{$('#delete-confirm').hidden=false};
  $('#keep').onclick=()=>{$('#delete-confirm').hidden=true};
  $('#erase').onclick=async()=>{
    if(vault.busy||kb.waiting)return;
    busy?.abort('erase');motion?.cancel();
    const hadBackup=vault.connected;
    await vault.erase();
    await loaded;
    try{await Promise.all([store.clear(),kb.clear()])}catch{working=false}
    try{localStorage.removeItem(prefsKey)}catch{}loadOptions();
    book.reset();shown=0;jokes=0;product=-1;input.value='';showHistory();stats();
    $('#delete-confirm').hidden=true;
    if(hadBackup&&vault.connected)$('#memory-note').textContent='Local copy cleared. Delete the remaining cloud backup under Encrypted cloud backup.';
    if(!working)$('#memory-note').textContent='Session cleared. Browser storage could not be verified.';
  };
  form.onsubmit=e=>{e.preventDefault();if(busy)busy.abort('visitor');else ask(input.value)};
  modal.querySelector('.round').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{motion?.cancel();busy?.abort('visitor')});
  modal.onclick=e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  };
}
