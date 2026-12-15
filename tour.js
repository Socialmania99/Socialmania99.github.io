// Each stop has a first visit, a reverse direction tip, and a detail.
import {prefs} from './customize.js?v=6';
const stops=[
  ['#about','About us',
    'I’m Aero. I’ll show you how our tools capture text, save AI chats, and automate clicks.',
    'We build tools for Chrome, Windows, and Android. Scroll down to find one for your workflow.',
    'Drag me to pin a spot. Select a side in Customize → Guide to follow the page again.'],
  ['#copyit','Copyit',
    'Ever lose something you copied? Copyit keeps text, links and media on your device.',
    'Try the dashboard preview to see how Copyit sorts clips by type.',
    'In Copyit, use Ctrl + Shift + Y to save a clip. On Mac, use Cmd instead of Ctrl.'],
  ['#archiv-ai','Archiv AI',
    'Archiv AI turns scattered AI chats into a searchable library. Open the preview to see it.',
    'Taking notes? Archiv AI can send conversations to Notion or Obsidian.',
    'Before exporting, Archiv AI can redact emails, phone numbers and secret keys.'],
  ['#click-automator-pro','Automation',
    'Doing the same clicks again? This Python tool records mouse and keyboard actions for replay.',
    'Click Automator Pro lets you change the speed of a recorded sequence.',
    'View repository opens the project on GitHub, where you can explore the Python code.'],
  ['#skills','Technology',
    'Here’s our technology stack. Try Languages or Tools & platforms to narrow the list.',
    'JavaScript powers the extensions. Python handles the click automation.',
    'Want the full toolkit again? Choose All to bring back all 22 technologies.'],
  ['.support','Support',
    'You can help us improve these tools by sharing feedback, starring a project, or buying us a coffee.',
    'Sharing an idea helps too. You’ll find the feedback form just below.',
    'You can explore the code for all three tools on GitHub.'],
  ['#contact','Contact',
    'Have an idea or found a bug? Choose a project and review your draft on GitHub before posting.',
    'GitHub issues are public. Leave private details out of your message.',
    'You can also visit Socialmania99 on GitHub to browse the other repositories.']
];

function narration(button){
  const synth=window.speechSynthesis;
  let voice,on=false,timer,phrase='',speaking;
  function cancel(){
    clearTimeout(timer);
    if(speaking){synth.cancel();speaking=null}
  }
  function say(str){
    cancel();phrase=str;
    if(!on||!voice||!str||document.hidden)return;
    timer=setTimeout(()=>{
      if(!on||document.hidden)return;
      const line=new SpeechSynthesisUtterance(str);
      speaking=line;line.voice=voice;line.lang=voice.lang;line.rate=1.02;line.pitch=1.09;
      line.onend=()=>{if(speaking===line)speaking=null};
      line.onerror=()=>{if(speaking===line){speaking=null;switchTo(false)}};
      synth.speak(line);
    },380);
  }
  function switchTo(value){
    on=value;button.setAttribute('aria-pressed',on);
    button.title=on?'Mute tour voice':'Read tour aloud';
    button.setAttribute('aria-label',button.title);say(phrase);
  }
  if(synth&&window.SpeechSynthesisUtterance){
    function find(){
      voice=synth.getVoices().find(v=>v.localService&&/^en\b/i.test(v.lang));
      button.hidden=!voice;
      if(!voice)switchTo(false);
    }
    find();synth.addEventListener('voiceschanged',find);
    button.onclick=()=>switchTo(!on);
    document.addEventListener('visibilitychange',cancel);
  }
  return {say,cancel};
}

const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const blend=(a,b,t)=>a+(b-a)*t;
export function guide({scene,rig,control,reduced,greet,refresh}){
  const $=s=>document.querySelector(s),tip=$('#tour-tip'),flight=$('#flight');
  const label=$('#stop'),speech=$('#guide-text'),switcher=$('#tour-switch');
  const playbar=$('#playbar'),home=$('#home'),fold=$('#fold'),more=$('#more-tip');
  const voice=narration($('#speak')),homeLabel=control.getAttribute('aria-label');
  const markers=stops.map(([sel])=>$(sel));
  flight.append(rig);
  let enabled=true,folded=false,last=window.scrollY,dir=1,index=-1,step=0,compact=false,first=true;
  let destX=0,destY=0,destSize=0,base=1,cx=0,cy=0,size=0,bx=0,by=0;
  let right=false,hide=true,mix=0,flying=false,lean=0,delta=0;
  let docking=0,turnTime=0;
  let bubbleW=0,bubbleH=0,ready=false,wasAway=true;
  try{enabled=localStorage.getItem('aero-tour')!=='off'}catch{}
  function preference(){
    switcher.setAttribute('aria-checked',enabled);
    document.body.classList.toggle('has-guide',enabled);
  }
  preference();
  switcher.onclick=()=>{
    enabled=!enabled;folded=false;
    try{localStorage.setItem('aero-tour',enabled?'on':'off')}catch{}
    preference();refresh();
  };
  function showLine(text){
    const str=text||stops[index][step+2];
    label.textContent='Aero · '+stops[index][1];
    if(str!==speech.textContent){
      speech.textContent=str;ready=false;docking=1;
      if(!reduced.matches)speech.animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240});
    }
    refresh();
  }
  function advance(){
    if(index<0)return;
    manual=true;
    if(folded||tip.hidden){folded=false;ready=false}
    else {step=(step+1)%3;showLine()}
    greet();refresh();
  }
  fold.onclick=()=>{folded=true;manual=preview=false;ready=false;voice.cancel();control.focus({preventScroll:true});refresh()};
  more.onclick=advance;
  function context(i,text){
    if(index===i&&!folded){showLine(text);brief();greet()}
  }
  document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
    context(4,{
      languages:'Just the 10 languages now. The extensions here are built in JavaScript.',
      tools:'Here are the 12 tools and platforms, from editors to databases.',
      all:'All 22 technologies are back. Pick a filter to see a smaller group.'
    }[b.dataset.filter]);
  }));
  document.querySelectorAll('.info details').forEach((d,i)=>d.addEventListener('toggle',()=>{
    if(d.open)context(i+1,i?'Alt + Shift + E opens the Archiv AI export menu.':'Try filtering by Links, Code or Multimedia when your clipboard gets busy.');
    refresh();
  }));
  $('#feedback').addEventListener('change',e=>{
    if(e.target.name==='type'&&e.target.value==='Bug report')context(6,'For a bug report, include what you tried and what happened. Leave out personal data.');
    if(e.target.name==='project')context(6,'Your draft will open in the '+({general:'Copyit',copyit:'Copyit',archiv:'Archiv AI',click:'Click Automator Pro'})[e.target.value]+' repository on GitHub.');
  });
  document.addEventListener('focusin',refresh);document.addEventListener('focusout',refresh);
  const observer=new MutationObserver(refresh);
  document.querySelectorAll('dialog').forEach(d=>observer.observe(d,{attributes:true,attributeFilter:['open']}));
  const resize=new ResizeObserver(refresh);resize.observe(scene);resize.observe(tip);
  // One guide, with a home chosen by the visitor. Positions are fractions
  // of the viewport so a pin also survives a resize or phone rotation.
  let mode='left',pin=null,cursor=null,held=null,dragged=false,scrolling=false;
  let preview=false,manual=false,settled,expiry,liftPulse=0;
  const dockChoices=[...document.querySelectorAll('[data-dock]')];
  const interactive=[...document.querySelectorAll('main a,main button,main summary,main label,footer a')];
  const captions=[...document.querySelectorAll('main p,main h2,main h3,.meta,.tags li,.skills-grid li,.traits li,footer p')];
  const dockKey='aero-dock-v1',panel=$('#color-panel'),originalTitle=control.title;
  observer.observe(panel,{attributes:true,attributeFilter:['hidden']});
  try{
    const saved=JSON.parse(localStorage.getItem(dockKey));
    if(dockChoices.some(b=>b.dataset.dock===saved?.mode))mode=saved.mode;
    if(Number.isFinite(saved?.pin?.x)&&Number.isFinite(saved.pin.y))pin=saved.pin;
  }catch{}
  function saveDock(){
    document.body.dataset.guideSide=pin?'pinned':mode;
    for(const b of dockChoices)b.setAttribute('aria-pressed',!pin&&mode===b.dataset.dock);
    $('#dock-help').textContent=pin?'Position pinned. Drag to move, or choose a side to follow scrolling again.':
      mode==='cursor'?'Move your mouse to lead Aero. Drag to pin. Touch screens use the left edge.':
      'Drag Aero to pin a spot. Choose a side to follow scrolling again.';
    try{localStorage.setItem(dockKey,JSON.stringify({mode,pin}))}catch{}
  }
  saveDock();
  function choose(next='left'){
    mode=next;pin=null;cursor=null;manual=false;saveDock();refresh();
  }
  dockChoices.forEach(b=>b.onclick=()=>choose(b.dataset.dock));
  function reset(){choose();folded=false;preview=false}
  function brief(){
    clearTimeout(expiry);preview=true;
    function expire(){
      if(tip.matches(':hover,:focus-within')||$('#speak').getAttribute('aria-pressed')==='true'){
        expiry=setTimeout(expire,1400);return;
      }
      preview=false;refresh();
    }
    expiry=setTimeout(expire,5200);
  }
  window.addEventListener('scroll',()=>{
    clearTimeout(settled);scrolling=true;manual=false;
    settled=setTimeout(()=>{scrolling=false;if(preview)brief();refresh()},360);
    refresh();
  },{passive:true});
  window.addEventListener('pointermove',e=>{
    if(mode!=='cursor'||pin||held||manual||index<0||e.pointerType==='touch'||!panel.hidden||
      e.target.closest?.('header,dialog,#flight,#tour-tip')||Math.hypot(e.clientX-cx,e.clientY-cy)<size*.79)return;
    cursor={x:e.clientX,y:e.clientY};refresh();
  },{passive:true});
  function place(x,y){
    pin={x:clamp(x/document.documentElement.clientWidth,0,1),y:clamp(y/window.innerHeight,0,1)};
    preview=false;manual=false;liftPulse=docking=0;refresh();
  }
  control.addEventListener('pointerdown',e=>{
    dragged=false;
    if(index<0||e.button!==0||!e.isPrimary)return;
    held={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy};control.setPointerCapture(e.pointerId);
    flight.classList.add('holding');
  });
  control.addEventListener('pointermove',e=>{
    if(held?.id!==e.pointerId)return;
    const dx=e.clientX-held.x,dy=e.clientY-held.y;
    if(!dragged&&Math.hypot(dx,dy)<5)return;
    dragged=true;place(held.cx+dx,held.cy+dy);
  });
  function release(e){
    if(held?.id!==e.pointerId)return;
    held=null;flight.classList.remove('holding');
    if(dragged)saveDock();
    refresh();
  }
  for(const event of ['lostpointercapture','pointerup','pointercancel'])control.addEventListener(event,release);
  control.addEventListener('click',e=>{
    if(dragged&&e.detail){e.preventDefault();e.stopImmediatePropagation();dragged=false}
  },true);
  control.addEventListener('keydown',e=>{
    if(index<0)return;
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(e.key==='Home'){e.preventDefault();choose();return}
    if(!dir)return;
    e.preventDefault();place(destX+dir[0]*24,destY+dir[1]*24);saveDock();
  });
  function dock(w,h){
    const side=(compact?clamp(w*.16,55,72):clamp(w*.065,68,98))*prefs['tour-size']/100;
    const edge=side*.54+4,top=edge+(compact?65:74),bottom=Math.max(top,h-edge-7);
    const depth=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-h),0,1);
    let x=mode==='right'?w-edge:edge;
    let y=compact?bottom-12-32*(1-depth):top+(bottom-top)*(.17+.66*depth);
    if(mode==='cursor'&&cursor){
      x=cursor.x+(cursor.x>w*.5?-1:1)*(edge+38);
      y=cursor.y+side*.57;
    }
    if(pin){x=w*pin.x;y=h*pin.y}
    destX=clamp(x,edge,w-edge);
    const nearChat=prefs.floating&&destX>w-edge-76;
    destY=clamp(y,top,Math.max(top,bottom-(nearChat?77:0)));
    if(compact&&!pin&&!(mode==='cursor'&&cursor)){
      const boxes=list=>list.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.right>destX-side*.44&&r.left<destX+side*.44&&r.bottom>0&&r.top<h);
      const targets=boxes(interactive),words=scrolling?[]:boxes(captions);
      const stop=destY,clearance=side*.49;
      let cost=Infinity;
      const candidates=[stop,bottom-(nearChat?77:0)];
      for(const r of [...targets,...words])candidates.push(r.top-clearance,r.bottom+clearance);
      for(const test of candidates){
        if(test<top||test>bottom-(nearChat?77:0))continue;
        const covers=r=>test+clearance>r.top&&test-clearance<r.bottom;
        const score=Math.abs(test-stop)+(targets.some(covers)?h:0)+(words.some(covers)?side*3.4:0);
        if(score<cost){cost=score;destY=test}
      }
    }
    destSize=side;right=destX>w/2;
    const left=right?destX-edge-bubbleW:destX+edge;
    const fit=left>=10&&left+bubbleW<=w-10;
    bx=clamp(fit?left:destX-bubbleW/2,10,w-bubbleW-10);
    const under=destY+edge;
    by=fit?destY-bubbleH/2:under+bubbleH<h-20?under:destY-edge-bubbleH;
    by=clamp(by,compact?68:78,h-bubbleH-10-(prefs.floating&&bx+bubbleW>w-100?73:0));
  }
  function sync(){
    const w=document.documentElement.clientWidth,h=window.innerHeight,scroll=Math.max(0,window.scrollY);
    const hero=scene.getBoundingClientRect(),hh=home.offsetHeight,dy=scroll-last;
    if(Math.abs(dy)>1){dir=Math.sign(dy);delta=clamp(dy/65,-1,1);if(!pin)liftPulse=clamp(liftPulse+dy*.23,-36,compact?21:36)}
    last=scroll;compact=w<=800;
    if(base!==hero.width){
      base=hero.width;
      flight.style.width=flight.style.height=base+'px';
    }
    const anchor=hh-h*.46;
    const start=Math.max(34,anchor-Math.min(h*.38,hh*.49));
    let k=clamp((scroll-start)/Math.max(1,anchor-start),0,1);
    if(!enabled)k=0;
    mix=!prefs['flight-motion']?+(k>=1):k*k*(3-2*k);
    const rects=markers.map(el=>el.getBoundingClientRect());
    let next=-1;
    if(mix>=.99){
      next=0;
      const mid=h*.53;
      for(let j=1;j<rects.length;j++){
        let top=rects[j].top;
        if(j===1)top=$('#projects').getBoundingClientRect().top;
        if(j===3)top-=36;
        if(top<=mid+(j===index?22:0))next=j;
      }
      if(scroll+h>=document.documentElement.scrollHeight-8)next=6;
    }
    if(next!==index){
      index=next;voice.cancel();ready=preview=manual=false;
      if(index>=0){step=dir<0?1:0;showLine();brief();greet()}
    }
    const form=$('#feedback'),formRect=form.getBoundingClientRect();
    const editing=compact&&form.contains(document.activeElement)&&document.activeElement.matches('textarea,input,select')&&formRect.bottom>68&&formRect.top<h;
    hide=editing||(!enabled&&hero.bottom<0);
    flight.hidden=hide;
    const inTour=index>=0;
    const muted=!inTour||folded||hide||scrolling||!!held&&dragged||(!manual&&(!prefs.tips||!preview))||!!$('dialog[open]')||!panel.hidden;
    if(muted){tip.classList.add('away');wasAway=true}
    tip.hidden=muted;
    if(muted&&ready){voice.cancel();ready=false}
    if(!muted){
      const tipWidth=Math.min(w-24,compact?244:269);
      if(tipWidth!==bubbleW){bubbleW=tipWidth;tip.style.setProperty('--tip-width',bubbleW+'px')}
      bubbleH=tip.offsetHeight;
    }
    playbar.style.opacity=1-clamp(mix*4,0,1);
    playbar.inert=mix>.18;
    control.setAttribute('aria-label',inTour?'Aero · '+stops[index][1]+(muted?'. Show tip':'. Next tip')+'. Drag or use arrow keys to move. Home resets position.':homeLabel);
    control.title=inTour?'Drag to pin Aero · Tap for a tip':originalTitle;
    flight.classList.toggle('touring',inTour);
    if(mix>0){
      dock(w,h);
      // Cross to the first section on a shallow arc as the hero shrinks.
      const scale=1-(1-mix)**2;
      destX=blend(hero.left+base*.5,destX,mix);
      destY=blend(hero.top+base*.5,destY,mix)+Math.sin(mix*Math.PI)*Math.min(88,h*.12);
      destSize=blend(base,destSize,scale);
      tip.classList.toggle('right',right);
      tip.style.transform='translate3d('+Math.round(bx)+'px,'+Math.round(by)+'px,0)';
    }else{
      destX=hero.left+base*.5;destY=hero.top+base*.5;destSize=base;
    }
    if(first||!prefs['flight-motion']||(!enabled&&hide)){cx=destX;cy=destY;size=destSize;first=false}
  }
  function tick(dt,still){
    still=!prefs['flight-motion'];
    const dx=destX-cx,dy=destY-cy;
    const smooth=still||held&&dragged?1:1-Math.exp(-dt*(mix===1?9:17));
    cx+=dx*smooth;cy+=dy*smooth;size+=(destSize-size)*smooth;
    lean+=((still?0:clamp(dx/650+delta*.18,-.42,.42))-lean)*smooth;
    delta*=Math.exp(-dt*6);
    if(!still)turnTime+=dt;
    liftPulse*=Math.exp(-dt*3.2);
    const sway=still||held?0:mix*size*(pin?.026:.053);
    const glide=sway*(Math.sin(turnTime*1.6)+.34*Math.sin(turnTime*3.2))*(right?1:-1);
    const lift=still||held?0:clamp(Math.abs(dx)*.12,0,38)+sway*(Math.sin(turnTime*2.2)+docking*1.6*Math.sin(docking*7))-liftPulse*mix;
    docking=Math.max(0,docking-dt*.73);
    flight.style.transform='translate3d('+(cx+glide-size/2).toFixed(2)+'px,'+(cy-size/2-lift).toFixed(2)+'px,0) scale('+(size/base).toFixed(5)+')';
    const absent=tip.hidden||(!still&&(Math.abs(dx)+Math.abs(dy)>45||Math.abs(size-destSize)>25));
    if(absent!==wasAway){tip.classList.toggle('away',absent);wasAway=absent}
    if(!absent&&!ready){ready=true;voice.say(speech.textContent)}
    const moving=mix>.23&&index<0;
    if(flying!==moving){flying=moving;flight.classList.toggle('travelling',moving);control.inert=moving}
    return {mix,lean,right,hidden:hide,docking:still?0:docking};
  }
  tip.classList.add('away');
  return {sync,tick,advance,reset,enable(){if(!enabled)switcher.click();folded=false;brief();refresh()},get index(){return index},get active(){return index>=0},get leaving(){return mix>.23}};
}
