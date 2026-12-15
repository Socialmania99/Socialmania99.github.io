import {prefs,reduced,controls,adjust} from './customize.js?v=6';
import { setupAnswers } from './ask.js?v=7';
import { guide } from './tour.js?v=7';
import { reactions, poses, movement, melody, articulate, jointPhase, periods, rest } from './gestures.js?v=6';
import { anchors, filmAxes } from './anchors.js?v=6';
import { createDisplay } from './expressions.js';
import { createAtmosphere } from './atmosphere.js?v=7';
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const html = document.documentElement;

const cap = (x,min,max) => Math.min(max,Math.max(min,x));
const header=$('header'), menu=$('#mobile'), sections=$$('main>section'), links=$$('nav a');
function navigation(open) {
  menu.setAttribute('aria-expanded',open);
  header.classList.toggle('open',open);
}
menu.onclick=()=>navigation(!header.classList.contains('open'));
document.addEventListener('click', e=>{
  if(!e.target.closest('#mobile')) navigation(false);
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && header.classList.contains('open')){navigation(false);menu.focus()}
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))navigation(false)});
function setTheme(){
  const dark=!html.classList.contains('light');
  const label='Switch to '+(dark?'light':'dark')+' mode';
  $('#theme').setAttribute('aria-label',label);
  $('#theme').title=label;
  $('meta[name=theme-color]').content=dark?'#070708':'#f6f6f6';
}
setTheme();
const atmosphere=createAtmosphere(reduced);
$('#theme').onclick=()=>{
  const light=html.classList.toggle('light');setTheme();
  try{localStorage.setItem('sm-theme',light?'light':'dark')}catch{}
};

// An optional local soundscape. Audio starts only after the user opts in.
let context,bus,voiceBus;
const sound=$('#sound');
sound.onclick=async()=>{
  try{
    if(!context)context=new AudioContext();
    if(!bus){
      bus=context.createGain();bus.gain.value=0;bus.connect(context.destination);
      [82.407,123.471,164.814,246.942,329.628,369.994,493.88].forEach((hz,i)=>{
        const tone=context.createOscillator(),amp=context.createGain();
        const mod=context.createOscillator(),depth=context.createGain();
        tone.frequency.value=hz;tone.detune.value=i%2?3:-3;
        amp.gain.value=.09/(1+i*.7);depth.gain.value=amp.gain.value*.83;
        mod.frequency.value=.024+i*.012;
        mod.connect(depth).connect(amp.gain);tone.connect(amp).connect(bus);
        mod.start();tone.start();
      });
    }
    if(context.state==='suspended')await context.resume();
    const enabled=sound.getAttribute('aria-pressed')!=='true';
    bus.gain.setTargetAtTime(enabled?.52:0,context.currentTime,enabled?.5:.09);
    sound.setAttribute('aria-pressed',enabled);$('#sound-label').textContent=enabled?'Ambient on':'Ambient off';
    sound.title=enabled?'Mute ambient sound':'Play ambient sound';
  }catch{sound.hidden=true;sound.style.display='none'}
};
document.addEventListener('visibilitychange',()=>{
  if(context) (document.hidden?context.suspend():context.resume()).catch(()=>{});
});
const filters=$$('.filters button');
filters.forEach(btn=>btn.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',b===btn));
  $$('.skills-grid li').forEach((li,i)=>{
    li.hidden=btn.dataset.filter!=='all'&&li.dataset.category!==btn.dataset.filter;
    if(!li.hidden&&!reduced.matches)li.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:300,delay:i*11,fill:'backwards'});
  });
});

// Real interface previews, opened with a native, keyboard-dismissible dialog.
const dialog=document.createElement('dialog');
dialog.setAttribute('aria-labelledby','preview-title');
dialog.innerHTML='<div class="heading"><div class="product-title"><img id="app-logo" width="33" height="33" alt=""><h3 id="preview-title"></h3></div><button type="button" class="round" aria-label="Close preview"><svg class="icon" aria-hidden="true"><use href="#plus"/></svg></button></div><img class="dashboard" alt="">';
document.body.append(dialog);
$('button',dialog).onclick=()=>dialog.close();
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
};
$$('.showcase').forEach((show,i)=>{
  const label=i?'Archiv AI':'Copyit';
  const button=document.createElement('button');
  button.className='preview';button.type='button';
  button.setAttribute('aria-label','Preview '+label+' dashboard');
  button.innerHTML='<span><svg class="icon" aria-hidden="true"><use href="#focus"/></svg> Preview dashboard</span>';
  show.removeAttribute('aria-hidden');$('.object',show).setAttribute('aria-hidden','true');show.append(button);
  button.onclick=()=>{
    $('#preview-title').textContent=label+' dashboard';$('#app-logo').src=i?'assets/archiv.png':'assets/copyit.png';
    const photo=$('.dashboard',dialog);photo.src=i?'assets/archiv-view.webp':'assets/copyit-view.jpg';
    photo.alt=i?'Archiv AI inbox with saved conversations and folders':'Copyit clipboard dashboard with clip filters and storage summary';
    dialog.showModal();
  };
  show.addEventListener('pointermove',e=>{
    if(!prefs.parallax||e.pointerType==='touch')return;
    const r=show.getBoundingClientRect();
    show.style.setProperty('--mx',((.5-(e.clientY-r.top)/r.height)*35)+'deg');
    show.style.setProperty('--my',(((e.clientX-r.left)/r.width-.5)*38)+'deg');
  });
  show.onpointerleave=()=>{show.style.removeProperty('--mx');show.style.removeProperty('--my')};
});
// Keep the portfolio's original issue routing. No email is put into a public URL.
const feedback=$('#feedback'),status=$('#status');
feedback.onsubmit=e=>{
  e.preventDefault();
  const controls=feedback.elements,values=new FormData(feedback);
  const message=values.get('message').trim(),name=values.get('name').trim();
  if(message.length<5){status.textContent='Please enter at least five characters.';controls.message.focus();return}
  const repo={general:'Copyit',copyit:'Copyit',archiv:'archiv-ai',click:'Click-Automator-Pro'}[values.get('project')];
  const url=new URL('https://github.com/Socialmania99/'+repo+'/issues/new');
  url.searchParams.set('title','['+values.get('type')+'] '+message.slice(0,60).replace(/\s+/g,' '));
  url.searchParams.set('body',message+'\n\n---\nFrom: '+(name||'anonymous')+'\nAbout: '+controls.project.selectedOptions[0].textContent+'\nSent from the Socialmania99 website');
  const anchor=document.createElement('a');
  anchor.href=url;anchor.target='_blank';anchor.rel='noopener noreferrer';
  anchor.textContent='Review your draft on GitHub';
  status.replaceChildren(anchor,'. Post it there when ready.');anchor.click();
};
feedback.oninput=()=>status.replaceChildren();

// Keep the native scroll feel. Separate depth layers advance at different rates.
const hero=$('#home'),copy=$('.hero-copy'),field=$('.field'),scene=$('.scene');
const keyPhoto=$('.key-photo'),products=$$('.showcase'),satellites=$$('.satellite');
const revealer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.remove('motion');revealer.unobserve(entry.target)}
}),{rootMargin:'0px 0px 16% 0px'});
$$('.reveal').forEach(el=>{
  if(!reduced.matches && el.getBoundingClientRect().top>innerHeight){el.classList.add('motion');revealer.observe(el)}
});
let width,height,scrollY=0,progress=0,scheduled=false,current='';
function sync(){
  scheduled=false;scrollY=Math.max(0,window.scrollY);progress=cap(scrollY/height,0,1);
  atmosphere.scroll(progress);
  tour.sync();
  if(tour.leaving&&acts.current)acts.clear();
  if(small!==tour.active){small=tour.active;sizeRenderer()}
  header.classList.toggle('solid',scrollY>24);
  const pos=scrollY+window.innerHeight*.39;
  let active='home';
  for(const el of sections)if(el.offsetTop<=pos)active=el.id;
  if(innerHeight+scrollY>=html.scrollHeight-4)active='contact';
  if(active!==current){
    current=active;
    links.forEach(link=>{if(link.hash==='#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  }
  if(scrollY<=height)copy.style.transform='translate3d(0,'+(!prefs.parallax?0:scrollY*.086)+'px,0)';
  function drift(el,scale){
    const rect=el.getBoundingClientRect();
    const k=(innerHeight*.5-rect.top-rect.height/2)/(innerHeight+rect.height);
    return !prefs.parallax?0:cap(k,-.5,.5)*rect.height*scale;
  }
  $('img',keyPhoto).style.transform='translateY('+drift(keyPhoto,.18)+'px)';
  for(const p of products)p.style.setProperty('--lift',drift(p,.108)+'px');
}
function layout(){
  width=hero.clientWidth;height=hero.clientHeight;
  sync();sizeRenderer();
}
function requestSync(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
window.addEventListener('scroll',requestSync,{passive:true});
window.addEventListener('resize',layout);document.fonts.ready.then(layout);
new ResizeObserver(requestSync).observe(document.body);
// Live geometry, with a matched set of pre-rendered angles for non-WebGL devices.
const halo=$('.beacon'),rig=$('#rig'),poster=$('.poster'),aero=$('#aero'),control=$('#companion'),modes=$$('.modes button');
let webgl,model,cam,stage,mode='orbit',targetYaw=0,drag=null,moved=false;
let pointerX=0,pointerY=0,yaw=0,x=0,y=0,smileUntil=-1,lastInput=-1,frameSrc='assets/aero.webp';
let heat=0,focus=0,smile=0,tilt=0,velocity=0,clock=0,before=0,small=false;
function voiceLevel(){
  if(voiceBus)voiceBus.gain.setTargetAtTime(prefs.voices?prefs['voice-volume']/100:0,context.currentTime,.012);
}
function playSound(id){
  if(!prefs.voices||!prefs['voice-volume'])return;
  try{
    context??=new AudioContext();
    if(!voiceBus){
      voiceBus=context.createGain();voiceBus.gain.value=prefs['voice-volume']/100;
      voiceBus.connect(context.destination);
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
    voiceLevel();return melody(id,context,voiceBus);
  }catch{
    $('#robot-audio').title='Audio is unavailable in this browser';
  }
}
const acts=reactions(playSound,prefs,adjust);
const draw=createDisplay($('#display'),atmosphere);
const tour=guide({scene,rig,control,reduced,greet,refresh:requestSync});
setupAnswers(tour,acts);
controls(atmosphere,tour,acts,()=>{voiceLevel();requestSync()});
const frames=new Map([[frameSrc,poster]]);
let visiblePoster=poster;
function warm(path){
  if(!frames.has(path)){
    const img=new Image();
    img.className='poster';img.alt='';img.draggable=false;img.decoding='sync';
    img.src=path;frames.set(path,img);
  }
  return frames.get(path);
}
Object.keys(poses).forEach(id=>warm('assets/poses/'+id+'.webp'));
for(const index of [4,5,36])warm('assets/turn/'+index+'.webp');
let shown='',lastAct=null;
function sizeRenderer(){
  if(!webgl)return;
  const side=small?315:Math.min(Math.round(rig.offsetWidth*Math.min(devicePixelRatio*1.16,2)),1060);
  webgl.setSize(side,side,false);
}
async function init3D(){
  try{
    const gl=aero.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return;
    const [T,A]=await Promise.all([import('./vendor/three.module.js'),import('./aero.js')]);
    webgl=new T.WebGLRenderer({canvas:aero,context:gl,alpha:true,antialias:true});
    let failed=false;
    webgl.debug.onShaderError=()=>{failed=true};
    model=A.createAero();stage=new T.Scene();stage.add(model.root);cam=A.camera();
    model.lights(atmosphere.a,atmosphere.b);sizeRenderer();webgl.render(stage,cam);
    if(failed||gl.isContextLost())throw Error('Fallback renderer');
    rig.classList.add('live');
    aero.addEventListener('webglcontextlost',e=>{e.preventDefault();rig.classList.remove('live');webgl=null});
  }catch{webgl=null;rig.classList.remove('live')}
}
// One active atlas at a time. Keep instant single poses while a strip
// arrives or during manual 360° rotation. The screen tracks every frame.
const seq=$('#sequence'),ctxSeq=seq.getContext('2d');
let sheet,clip='',lastFrame=-1,axes=null;
function useClip(id,phase){
  const name=id||'idle';
  if(!ctxSeq)return false;
  if(clip!==name){
    clip=name;sheet=new Image();sheet.decoding='async';
    sheet.src='assets/motion/'+name+'.webp';
    lastFrame=-1;
  }
  if(!sheet.complete||!sheet.naturalWidth)return false;
  const index=Math.floor(36*(phase%periods[name])/periods[name])%36;
  if(lastFrame!==index||!rig.classList.contains('sequence')){
    const n=seq.width;
    ctxSeq.clearRect(0,0,n,n);
    ctxSeq.drawImage(sheet,index%6*n,Math.floor(index/6)*n,n,n,0,0,n,n);
    axes=id?filmAxes[id][index]:null;
    lastFrame=index;
    rig.classList.add('sequence');
  }
  return true;
}
const angles=[];
function fallback(turn,id){
  rig.classList.remove('sequence');axes=null;
  let index=((Math.round(turn*18/Math.PI)%36)+36)%36;
  if((index===0||tour.active)&&smile>.42)index=36;
  const path=id?'assets/poses/'+id+'.webp':index===0?'assets/aero.webp':'assets/turn/'+index+'.webp';
  if(path!==frameSrc){
    const img=warm(path);
    if(!img.complete||!img.naturalWidth)return false;
    // Swap a ready frame at the same paint as the visor, so the old eyes
    // never show through the animation while a src change is decoding.
    frameSrc=path;visiblePoster.replaceWith(img);visiblePoster=img;
  }
  return true;
}
function returnHome(){
  targetYaw=0;yaw=yaw-Math.round(yaw/(2*Math.PI))*2*Math.PI;velocity=tilt=0;
}
function greet(){smileUntil=performance.now()+1200;returnHome()}
modes.forEach(btn=>btn.onclick=()=>{
  modes.forEach(b=>b.setAttribute('aria-pressed',btn===b));
  scene.dataset.mode=mode=btn.dataset.mode;
  acts.clear();returnHome();if(prefs.demo)adjust('demo',false);if(mode==='pulse')greet();
});
let wake;
control.addEventListener('pointerenter',e=>{
  if(e.pointerType==='touch'||tour.leaving||acts.current||reduced.matches)return;
  wake=setTimeout(()=>{if(!acts.current&&!tour.leaving&&!drag)smileUntil=performance.now()+980},820);
});
control.addEventListener('pointerleave',()=>clearTimeout(wake));
window.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||tour.leaving)return;
  pointerX=cap(e.clientX/width*2-1,-1,1);pointerY=cap((e.clientY+scrollY)/height*2-1,-1,1);
});
hero.onpointerleave=()=>{pointerX=pointerY=0};
control.onpointerdown=e=>{
  clearTimeout(wake);
  if(tour.leaving||e.button!==0||!e.isPrimary)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:targetYaw,last:e.clientX};
  control.setPointerCapture(e.pointerId);moved=false;velocity=0;
  if(!webgl && !angles.length)for(let i=1;i<=36;i++){angles.push(warm('assets/turn/'+i+'.webp'))}
};
control.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>5)moved=true;
  if(!moved)return;
  if(prefs.demo)adjust('demo',false);
  if(acts.current)acts.clear();
  velocity=cap((e.clientX-drag.last)*.009,-.11,.11);drag.last=e.clientX;
  targetYaw=drag.yaw+dx*7.4/rig.clientWidth;tilt=cap(dy/290,-.29,.29);
  lastInput=performance.now();
};
control.onlostpointercapture=()=>{
  if(drag&&moved&&!tour.leaving&&!reduced.matches&&Math.abs(targetYaw-drag.yaw)>4.3){returnHome();acts.play(9,true)}
  drag=null;lastInput=performance.now();
};
control.onclick=e=>{
  if(tour.active)tour.advance();
  else if(!tour.leaving&&(!moved||!e.detail)){returnHome();acts.play()}
};
control.onkeydown=e=>{
  if(!tour.leaving&&['ArrowLeft','ArrowRight','Home'].includes(e.key)){
    if(prefs.demo)adjust('demo',false);acts.clear();
    e.preventDefault();lastInput=performance.now();
    if(e.key==='Home')returnHome();else targetYaw+=e.key==='ArrowRight'?.35:-.35;
  }
};
let elapsedAct=0,autoAt=performance.now()+7200,autoIndex=0;
function animate(now){
  requestAnimationFrame(animate);
  const still=tour.active?!prefs['flight-motion']:reduced.matches;
  if(now-before<(still&&!drag?48:small?30:15))return;
  const dt=Math.min((now-before)/1000,.075);before=now;
  const travel=tour.tick(dt,still);
  if(tour.leaving||drag||document.querySelector('dialog[open]')||!$('#color-panel').hidden)autoAt=now+7200;
  else if(prefs.demo&&!still&&now>autoAt&&!document.hidden){acts.play(autoIndex++%14,true);autoAt=now+8000}
  if(travel.hidden)return;
  const ease=1-Math.exp(-dt*8);
  if(!drag){
    velocity*=still?0:Math.exp(-dt*9);
    targetYaw+=velocity*dt*60;tilt*=1-ease;
    if(!still && (now-lastInput)>3300 && targetYaw!==0)returnHome();
  }
  yaw+=(targetYaw-yaw)*(drag?.48:ease);x+=((still||!prefs.parallax?0:pointerX)-x)*ease;y+=((still||!prefs.parallax?0:pointerY)-y)*ease;
  heat+=((mode==='pulse'?1:0)-heat)*ease;focus+=((mode==='focus'?1:0)-focus)*ease;
  smile+=((now<smileUntil?1:0)-smile)*ease;
  const rate=prefs.pace/100;
  if(!still)clock+=dt*(1+.55*heat-.28*focus)*rate;
  const t=still?0:clock,k=!prefs.parallax?0:progress;
  const bob=still?0:Math.sin(t*2.25)*(4.45+heat*1.2-1.4*focus)*prefs.drift/100;
  const orbitYaw=still?0:.086*Math.sin(t*.8)*(1-focus)+x*.132;
  const f=travel.mix,home=1-f;
  const turn=(yaw+.34*focus+orbitYaw)*home+f*(travel.right?0:.78)+travel.lean;
  const pitch=-.06+(tilt+y*.12)*home+f*(.067+.074*Math.sin(t*2.55)+.12*travel.docking*Math.sin(travel.docking*10));
  const roll=.165+.032*Math.sin(t*.84)+(.028*x-.14*focus)*home-(travel.right?.07:.28)*f-travel.lean*.44;
  const blink=still||smile>.05?1:cap(Math.abs((t%4.55)-3.4)*8.4,.04,1);
  const act=acts.current,id=act?.id||'';
  if(act!==lastAct)elapsedAct=0;
  if(act&&!still)elapsedAct+=dt*rate;
  const phase=act?(still?.65:elapsedAct):0;
  if(lastAct!==act){
    if(act?.automatic){autoAt=now+8000;autoIndex=(Object.keys(poses).indexOf(id)+1)%14}
    if(act&&!still)rig.animate([{opacity:.83},{opacity:1}],{duration:165});
    lastAct=act;
  }
  let ready=true;
  if(webgl){
    model.lights(atmosphere.a,atmosphere.b);
    if(id)model.gesture(still?poses[id]:articulate(id,phase),jointPhase(id,phase),still?0:1);
    else {
      const r=rest(t),gain=still||drag?0:home*(1-focus*.73);
      model.pose(-.41+turn+gain*(r[0]+.4),pitch+gain*(r[1]+.055),roll+gain*(r[2]-.13),t,Math.max(smile,r[4]*gain),blink,heat*home,x*.072*home,y*-.06*home);
    }
    webgl.render(stage,cam);
  }else if(still||drag||Math.abs(yaw)>.07||!useClip(id,id?phase:t)){
    ready=fallback(turn-orbitYaw*home,id);
  }
  if(ready&&(id||shown)){
    draw(id,phase,webgl?model.screen(cam):(axes||anchors[id]));shown=id;
  }
  const [offsetX,offsetY,bank]=id&&!still?movement(id,phase):[0,0,0];
  const roll2=(webgl||id?0:(.165-roll)*57)+bank+home*(still?0:Math.sin(1.9*t)*4.3)+f*(Math.sin(t*2.2)*7+travel.docking*10*Math.cos(travel.docking*9));
  const pulse=!still&&id?(id==='love'?.047:id==='sleep'?.024:.013)*Math.sin(phase*(id==='sleep'?2:id==='music'?6.7:4)):0;
  const scale=id?.904+pulse:.97+home*(focus*.081+heat*.038)+smile*.033+travel.docking*.04;
  rig.style.transform='translate3d('+(-x*2.7*home+offsetX+(still?0:Math.sin(1.39*t)*2.65*home*prefs.drift/100))+'%,'+(bob*(id?.62:1)-y*1.8*home+offsetY)+'%,0) rotate('+roll2+'deg) scale('+scale+')';
  if(progress<1){
    field.style.transform='translate3d('+(x*1.8)+'%,calc('+(y*1.4)+'% + '+(k*height*.28)+'px),0) rotate('+(-k*22)+'deg)';
    field.style.opacity=(1-.85*focus)*home;
    satellites.forEach((el,i)=>{
      const angle=t*(.56+.07*i)+i*2.15,delta=(still?0:1)*(1+heat*1.25-.85*focus);
      const depth=[-1,.86,-.62][i];
      el.style.transform='translate3d('+((Math.cos(angle)*14*delta)+x*depth*24)+'%,'+((Math.sin(angle)*23*delta)+y*depth*22+k*depth*230)+'%,0) rotate('+(Math.sin(angle)*10*delta+k*depth*80)+'deg)';
    });
  }
  const light=webgl?model.beacon(cam):null;
  const lx=light?(light.x+1)*50:61.5,ly=light?(1-light.y)*50:6.3;
  halo.style.transform='translate3d('+((lx-8.5)*100/17)+'%,'+((ly-8.5)*100/17)+'%,0)';
  halo.style.opacity=rig.classList.contains('sequence')&&!webgl?0:(light?cap(1-Math.abs(turn)*.35,0,1):id?0:cap(1-Math.abs(turn)*8,0,1))*(.7+.2*Math.cos(t*2));
}
layout();init3D();requestAnimationFrame(animate);
