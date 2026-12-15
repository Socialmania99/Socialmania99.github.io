// Local stereo scores. Rhythm positions and all envelopes are measured
// against the duration of the choreography, independent of the display FPS.
import {melody} from './gestures.js?v=6';
const SR=24000,TAU=2*Math.PI;
const {PI,sin,cos,exp,min,max,abs,round}=Math;
const freq=n=>440*2**((n-69)/12);
export const scenes=['Orbit drone','Window rain','Moonlit piano','Glass garden','Quiet tide'];
function render(seconds,seed){
 const n=round(seconds*SR),left=new Float32Array(n),right=new Float32Array(n);
 function random(){seed=(1664525*seed+1013904223)>>>0;return seed/2147483648-1}
 // p pluck, b chime, s pad, k kick, t tick, h clap, w air, n hiss,
 // z spark, l brass, g motor, a chip, v vowel, u rising / d falling chirp
 function note(at,kind,note,len,amp,pan=0){
   const start=round(at*SR),count=round(len*SR),pitch=freq(note);
   const L=amp*Math.sqrt(1-pan),R=amp*Math.sqrt(1+pan);
   let ph=0,lo=0,hi=0;
   for(let i=0;i<count;i++){
     const k=(start+i)%n,x=i/count,t=i/SR,en=sin(PI*x),fall=exp(-5*x)*(1-x);
     const onset=min(1,t*230),noise=random();
     lo+=.031*(noise-lo);hi+=.35*(noise-hi);
     let f=pitch,y;
     switch(kind){
      case 'u':f*=.66+1.02*x;break;
      case 'd':f*=1.35-.92*x;break;
      case 'k':f*=.56+1.5*exp(-16*x);break;
      case 'v':f*=1+.06*sin(19*x)+.18*en;break;
      case 'z':f*=.8+.4*noise+.33*sin(63*x);break;
      case 'g':f*=1+.08*sin(31*x);break;
      case 'p':f*=1+.022*exp(-t*90);break;
     }
     ph+=TAU*f/SR;
     switch(kind){
      case 'b':y=(sin(ph)+.33*sin(ph*2.77)*exp(-3*x)+.14*sin(ph*4.12))*fall*.64;break;
      case 's':y=(sin(ph)+.31*sin(ph*2+.035*sin(t*11))+.2*sin(ph*1.004))*en*en*.48;break;
      case 'p':y=(sin(ph)+.26*sin(2*ph)+.13*sin(3*ph)*exp(-x*8))*fall;break;
      case 't':y=(sin(ph*1.7)*.62+hi*.64)*fall;break;
      case 'h':y=(noise-lo)*(.3+abs(sin(63*x)))*exp(-6*x)*.88;break;
      case 'w':y=(2.45*lo+.09*hi)*en*en;break;
      case 'n':y=(hi-lo)*en*exp(-2*x)*1.45;break;
      case 'g':y=(sin(ph)+.33*sin(ph*3)+.14*sin(ph*5))*(.63+.25*sin(t*124))*en;break;
      case 'l':y=(sin(ph)+.48*sin(2*ph)+.22*sin(3*ph))*en*.49;break;
      case 'z':y=(.65*sin(ph)+hi)*en*(.5+.38*sin(65*x));break;
      case 'a':y=(sin(ph)+.26*sin(3*ph)+.13*sin(5*ph))*en*.57;break;
      case 'k':y=(sin(ph)+.21*hi*exp(-50*x))*fall*1.22;break;
      case 'v':y=sin(ph+.66*sin(ph*2))*en*(1-.59*x);break;
      default:y=(sin(ph)+.11*sin(ph*2.02))*en*(1-.45*x);
     }
     left[k]+=y*L*onset;right[k]+=y*R*onset;
   }
 }
 function finish(air=0,wave=false){
   let slow=0,slowR=0;
   for(let i=0;i<n;i++){
    const j=(i+n-5953)%n,q=(i+n-9292)%n;
    slow+=.018*(random()-slow);slowR+=.021*(random()-slowR);
    const breeze=air*(wave?1+.59*sin(i/n*TAU*3):1)*min(1,i/1200,(n-1-i)/1200);
    const l=left[i]+.139*right[j]+.09*left[q]+slow*breeze;
    const r=right[i]+.139*left[j]+.09*right[q]+slowR*breeze;
    left[i]=l/(1+abs(l));right[i]=r/(1+abs(r));
   }
   return [left,right];
 }
 return {note,finish};
}
const durations={s:6.7,p:3.2,b:5.5,g:2.4,z:1.35,t:.68,h:1.05,w:3.5,k:2,n:2.3,u:2.2,d:2.7,v:2.1,a:1.73,l:3.25};
export function score(entry){
 const r=render(entry.seconds,entry.id.split('').reduce((k,c)=>k*31+c.charCodeAt(0)>>>0,23));
 const unit=entry.seconds/16,calm=entry.group===1;
 const parts=entry.score.split(' ');
 const root=parseInt(parts[0].split(/[a-z]/)[1],10);
 const bass=38+(root-38+60)%12;
 for(let i=0;i<4;i++)r.note(i*unit*4,'s',bass+[0,7,12,7][i],unit*8,.027,i%2?.18:-.18);
 parts.forEach((token,i)=>{
  const [,beat,kind,midi]=token.match(/^([0-9.]+)([a-z])(\d+)$/);
  const length=min(durations[kind]*unit,({k:.32,t:.09,h:.2,b:1.65,a:.25,z:.23})[kind]||1.9);
  r.note(unit*Number(beat),kind,+midi,length,(calm?.096:.17)*(i===0?1:.84),sin(i*2.4)*.35);
 });
 return r.finish();
}
export function ambient(index){
 const seconds=[24,28,32,26,30][index],r=render(seconds,733+index),beat=seconds/32;
 const keys=[[40,40,40,40],[38,34,41,36],[45,41,48,43],[48,52,53,50],[36,43,41,38]][index];
 if(!index){
   [40,47,52,59,64,66,71].forEach((m,i)=>{for(let k=0;k<4;k++)r.note(k*seconds/4+i*.71,'s',m,seconds*.5,i<3?.097:.043,sin(i)*.64)});
 }else for(let i=0;i<4;i++){
   const base=keys[i],start=i*8*beat;
   [0,7,12,16+(i%2?-1:0)].forEach((m,j)=>r.note(start+.17*j,'s',base+m,beat*11,j===0?.112:.059,cos(j*2)*.51));
   if(index===1)for(let j=0;j<44;j++)r.note(start+beat*(j*.183),'n',55,.13+.1*sin(j*8),.014,cos(j*7)*.89);
   if(index===2)[0,1.5,3,5,6.5].forEach((step,j)=>{const n=base+[12,19,24,28,26][(j+i)%5];r.note(start+beat*step,'p',n,4.5,.132,.28*sin(j));r.note(start+beat*step,'s',n,2.6,.042,-.29)});
   if(index===3)[0,1,2.5,4,5.5,6.75].forEach((step,j)=>r.note(start+beat*step,'b',base+[12,19,26,31,24,19][(j+i)%6],3.4,.084,cos(i+j)*.63));
   if(index===4){r.note(start,'w',50,7,.13,-.51);r.note(start+3,'w',44,5,.105,.57);r.note(start+4.8,'s',base+31,5,.044,.12)}
 }
 return r.finish(index===1?.45:index===4?.35:0,index===4);
}
// Render longer ambient scores away from the animation thread.
if(typeof WorkerGlobalScope!=='undefined' && self instanceof WorkerGlobalScope){
 self.onmessage=({data})=>{
  const channels=ambient(data);
  self.postMessage(channels,channels.map(a=>a.buffer));
 };
}
export function setupSound(prefs){
 const $=s=>document.getElementById(s),select=$('soundscape'),level=$('ambient-level'),toggle=$('sound');
 let ctx,master,bg,voices,bed,current,playing=false,booted=false;
 const cache=new Map();
 function setup(){
  if(!ctx){
   ctx=new AudioContext();
   master=ctx.createDynamicsCompressor();master.threshold.value=-13;master.ratio.value=5;master.connect(ctx.destination);
   bg=ctx.createGain();bg.connect(master);voices=ctx.createGain();voices.connect(master);
   bg.gain.value=+level.value/100;voices.gain.value=prefs.voices?prefs['voice-volume']/100:0;
  }
  if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{});
  booted=true;
 }
 function getBuffer(id,create){
   if(cache.has(id))return cache.get(id);
   const channels=create(),buf=ctx.createBuffer(2,channels[0].length,SR);
   channels.forEach((arr,i)=>buf.copyToChannel(arr,i));
   if(cache.size>=7)cache.delete(cache.keys().next().value);
   cache.set(id,buf);return buf;
 }
 function loop(buffer,bus,fade,speed,offset=0){
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=buffer;source.loop=true;source.playbackRate.value=speed;source.connect(gain).connect(bus);
   let start=ctx.currentTime,phase=offset,stopped=false;
   gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(1,start+fade);
   source.start(start,offset%buffer.duration);
   source.onended=()=>{gain.disconnect();source.disconnect()};
   const position=()=>phase+(ctx.currentTime-start)*speed;
   return {position,rate(r){if(r!==speed){phase=position();start=ctx.currentTime;source.playbackRate.value=speed=r}},
    stop(len=.045){if(stopped)return;stopped=true;const t=ctx.currentTime,value=gain.gain.value;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(value,t);gain.gain.linearRampToValueAtTime(0,t+len);source.stop(t+len+.02)}};
 }
 const error=()=>{toggle.title='Sound unavailable. Check browser audio settings.'};
 function robot(entry,auto=false){
   if(auto&&!$('sound-demo').checked)return;
   if(auto&&!booted)return;
   try{
    setup();
    const intro=entry.group===0&&prefs.voices&&prefs['voice-volume']?melody(entry.id,ctx,voices):null;
    const live=loop(getBuffer(entry.id,()=>score(entry)),voices,entry.group===0?.87:.032,prefs.pace/100);
    current=live;
    return ()=>{intro?.();live.stop();if(current===live)current=null};
   }catch{error()}
 }
 function update(){
   if(!ctx)return;
   voices.gain.setTargetAtTime(prefs.voices?prefs['voice-volume']/100:0,ctx.currentTime,.022);
   current?.rate(prefs.pace/100);
 }
 let job=null,generation=0;
 function apply(){
   const request=++generation;
   job?.terminate();job=null;
   if(playing){
    const i=+select.value,key='bg-'+i;
    const start=channels=>{
     if(request!==generation||!playing)return;
     job?.terminate();job=null;
     try{
      const buffer=getBuffer(key,()=>channels||ambient(i));
      bed?.stop(.78);bed=loop(buffer,bg,1.2,1);
     }catch{playing=false;apply();error()}
    };
    try{setup()}catch{playing=false;apply();error();return}
    if(cache.has(key)||location.protocol==='file:'||!window.Worker)start();
    else try{
     job=new Worker(new URL('./sound.js?v=9',import.meta.url),{type:'module'});
     job.onmessage=e=>start(e.data);
     job.onerror=e=>{e.preventDefault();start()};
     job.postMessage(i);
    }catch{start()}
   }
   if(!playing){bed?.stop(.38);bed=null}
   toggle.setAttribute('aria-pressed',playing);
   toggle.title=(playing?'Pause ':'Play ')+scenes[+select.value];
   toggle.setAttribute('aria-label',toggle.title);
   $('sound-label').textContent=playing?'Ambient on':'Ambient off';
 }
 const remember=()=>{try{localStorage.setItem('aero-music-1',JSON.stringify([+select.value,+level.value]))}catch{}};
 scenes.forEach((text,i)=>select.add(new Option(text,String(i))));
 try{const [i,n]=JSON.parse(localStorage.getItem('aero-music-1'));if(scenes[i])select.value=String(i);if(Number.isFinite(n))level.value=n}catch{}
 select.onchange=()=>{remember();playing=true;apply()};
 toggle.onclick=()=>{playing=!playing;apply()};
 level.oninput=()=>{level.previousElementSibling.value=level.value+'%';if(ctx)bg.gain.setTargetAtTime(+level.value/100,ctx.currentTime,.055);remember()};
 $('sound-demo').onchange=()=>{if($('sound-demo').checked){try{setup()}catch{error()}}};
 $('reset-all').addEventListener('click',()=>{select.value='0';level.value='24';level.oninput();$('sound-demo').checked=false});
 document.addEventListener('visibilitychange',()=>{if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})});
 level.oninput();apply();
 return {robot,update,unlock(){try{setup()}catch{}},position:()=>ctx?.state==='running'?current?.position():undefined};
}
