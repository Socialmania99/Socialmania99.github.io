(()=>{
'use strict';
const $=s=>document.querySelector(s),body=document.body,stage=$('#stage'),gate=$('#gate'),world=$('#world'),ctx=world.getContext('2d',{alpha:false});
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mobile=()=>innerWidth<700;
const {sin,cos,PI,exp,min,max,abs,sqrt,floor,round}=Math,TAU=PI*2,clamp=x=>max(0,min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
const stops=[0,.84,3.1,5.5,8.6,12,14.5,16.5];
const chapters=[
 ['About us','One independent studio','Based in India, we make productivity tools for Chrome, Windows and Android.','About Socialmania99','about'],
 ['The problem','Lost in the tabs','A paused tutorial shouldn’t mean retyping a command. A useful answer shouldn’t get lost in a long chat.','Our approach','about'],
 ['A new workflow','Simpler workflows','Capture text, organize conversations and automate repetitive tasks.','Explore the tools','projects'],
 ['The work','Our products','Copyit, Archiv AI and Click Automator Pro. Select a project to explore it.','All products','projects'],
 ['Technology','The toolkit','The languages and platforms behind our open-source projects.','Explore the stack','skills',[['10','Languages'],['12','Tools & platforms']]],
 ['What’s next','What’s next','Which task would you like to automate? Tell us how you work.','Send feedback','contact'],
 ['Contact','Simplify work. Amplify productivity.','','Support our work','support']
];
const items=[
 ['Copyit','Save text, links, code, images and videos on your device. No account, tracking or server.','assets/copyit-view.jpg','copyit'],
 ['Archiv AI','Organize and export conversations from ChatGPT, Claude, Gemini and 230+ AI tools.','assets/archiv-view.webp','archiv-ai'],
 ['Click Automator Pro','Record and replay mouse and keyboard sequences with speed control on Windows and Chrome.','assets/keys.webp','click-automator-pro']
];
let width,height,unit,ratio,maxScroll,progress=0,goal=0,chapter=-1,entered=false,theme=0,time=0,px=0,py=0,mx=0,my=0,lastDraw=-Infinity;
let seed=98215;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const red=[255,47,21],cyan=[53,207,255],pink=[255,105,182],palettes=[red,cyan,pink,[143,134,255],[220,229,255]];
let beam=red;
const rgba=(a,v=1)=>'rgba('+a.join(',')+','+clamp(v)+')';
const create=(tag,parent,txt='')=>{const n=document.createElement(tag);n.textContent=txt;parent.append(n);return n};
const num=v=>('0'+v).slice(-2);
const jump=i=>scrollTo({top:stops[i]*maxScroll/stops[7],behavior:reduce.matches?'instant':'smooth'});
const links=[],rail=[],caption=$('#caption'),viewer=$('#viewer'),menu=$('#index');
function setIndex(open){$('#toggle').setAttribute('aria-expanded',String(open));menu.classList.toggle('fold',!open)}
function go(i){jump(i);if(mobile())setIndex(false)}
chapters.slice(0,6).forEach(([title],i)=>{
 const a=create('a',menu),r=create('a',$('#meter'));
 create('small',a,num(i+1));a.append(title);
 create('span',r,num(i+1)+'  '+title);
 r.style.top=stops[i+1]/stops[7]*100+'%';
 for(const l of [a,r]){
  l.href='#chapter-'+(i+1);l.onclick=e=>{e.preventDefault();go(i+1)}
 }
 links.push(a);rail.push(r)
});
$('#toggle').onclick=()=>setIndex(menu.classList.contains('fold'));
$('#scroll').onclick=()=>go(1);
document.querySelectorAll('[href="#start"]').forEach(a=>a.onclick=e=>{e.preventDefault();jump(0)});
const palette=$('#palette');
body.append(palette);
palette.onclick=()=>{
 theme=(theme+1)%palettes.length;beam=palettes[theme];document.documentElement.style.setProperty('--beam',rgba(beam));
 palette.querySelector('span').textContent=['Color theme','Arctic','Cherry','Cobalt','Chrome'][theme];
 lastDraw=-Infinity
};
let project=0;
function show(i){
 project=(i+items.length)%items.length;
 const [name,desc,src,id]=items[project];
 $('#viewer h2').textContent=name;$('#viewer p').textContent=desc;
 $('#viewer img').src=src;$('#viewer img').alt=name;$('#viewer a').href='portfolio.html#'+id;
 if(!viewer.open)viewer.showModal()
}
const cards=items.map(([name,desc,src],i)=>{
 const b=create('button',$('#showcase'));const img=create('img',b);img.src=src;img.alt='';create('span',b,num(i+1)+'   '+name+'   →');b.onclick=()=>show(i);return b
});
$('#prev').onclick=()=>show(project-1);$('#next').onclick=()=>show(project+1);
$('#close').onclick=()=>viewer.close();viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
function display(i){
 chapter=i;$('#count span').textContent=num(min(i,6));
 $('h1').hidden=i!==0;caption.hidden=!i;$('#scroll').hidden=!!i;
 $('#showcase').hidden=i!==4;
 [...links,...rail].forEach((a,j)=>{a.classList.toggle('current',j%6===min(i,6)-1);if(a.classList.contains('current'))a.setAttribute('aria-current','step');else a.removeAttribute('aria-current')});
 if(!i)return;
 const [,title,description,cta,anchor,stats]=chapters[i-1];
 $('#caption .label span').textContent=num(min(i,6));$('.label').hidden=i===7;
 const h=$('#caption h2');h.replaceChildren();
 let j=0;
 for(const word of title.split(' ')){
  const line=create('span',h);line.className='word';
  for(const letter of word){const node=create('span',line,letter);node.className='letter';node.style.animationDelay=j++*19+'ms'}
  h.append(' ')
 }
 $('#caption p').textContent=description;$('#facts').replaceChildren();
 for(const [n,label] of stats||[]){const row=create('div',$('#facts'));create('strong',row,n);row.append(label)}
 $('#details').textContent=cta+' →';$('#details').href='portfolio.html#'+anchor
}
function layout(){
 width=innerWidth;height=innerHeight;unit=min(width*1.1,height);
 ratio=min(devicePixelRatio||1,1.7,1900/width);
 world.width=round(width*ratio);world.height=round(height*ratio);
 maxScroll=height*stops[7];$('#path').style.height=(maxScroll+height)+'px';
 ctx.setTransform(ratio,0,0,ratio,0,0);lastDraw=-Infinity;readScroll()
}
function readScroll(){
 goal=clamp(scrollY/maxScroll)*stops[7];
 const bottom=max(0,scrollY-maxScroll);
 stage.style.transform='translateY('+-bottom+'px)';
 palette.style.opacity=1-clamp(bottom/height*3);
 palette.hidden=bottom>height*.34
}
addEventListener('resize',layout);addEventListener('scroll',readScroll,{passive:true});
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 mx=e.clientX/width-.5;my=e.clientY/height-.5;
 body.classList.add('tracking');$('#cursor').style.transform='translate('+(e.clientX+55)+'px,'+(e.clientY+55)+'px)'
});
document.addEventListener('pointerleave',()=>{body.classList.remove('tracking');$('#cursor').style.transform='none'});
addEventListener('keydown',e=>{
 if(viewer.open){if(e.key==='ArrowLeft')show(project-1);if(e.key==='ArrowRight')show(project+1);return}
 if(!entered)return;
 if(e.key==='Escape')setIndex(false);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(max(0,min(7,chapter+(e.key==='ArrowRight'?1:-1))))}
});
// A filtered noise bed responds to camera speed. No audio until an explicit choice.
let audio,gain,filter;
function sound(on){
 try{
  if(on&&!audio){
   audio=new AudioContext();gain=audio.createGain();filter=audio.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=170;
   const buf=audio.createBuffer(2,audio.sampleRate*5,audio.sampleRate);
   for(let k=0;k<2;k++){let z=0;const row=buf.getChannelData(k);for(let j=0;j<row.length;j++){z=.986*z+.06*(Math.random()-.5);row[j]=z}}
   const s=audio.createBufferSource();s.buffer=buf;s.loop=true;s.connect(filter).connect(gain).connect(audio.destination);gain.gain.value=0;s.start()
  }
  if(audio){if(on)audio.resume();gain.gain.setTargetAtTime(on?.32:0,audio.currentTime,.18)}
 }catch{on=false}
 $('#audio').setAttribute('aria-pressed',String(on));$('#audio span').textContent=on?'on':'off'
}
$('#audio').onclick=()=>sound($('#audio').getAttribute('aria-pressed')!=='true');
function enter(on){
 if(entered)return;entered=true;sound(on);stage.inert=false;$('footer').inert=false;gate.inert=true;body.classList.remove('locked');
 if(mobile())setIndex(false);
 const hash=location.hash.slice(1);
 if(/^chapter-[1-6]$/.test(hash))jump(Number(hash.at(-1)));
 $('#brand').focus({preventScroll:true});$('#brand').blur()
}
$('#yes').onclick=()=>enter(true);$('#no').onclick=()=>enter(false);
stage.inert=true;$('footer').inert=true;
if(['home','about','projects','copyit','archiv-ai','click-automator-pro','skills','support','contact'].includes(location.hash.slice(1)))location.replace('portfolio.html'+location.hash);
layout();
// Stone atlas. Irregular rounded solids are lit from height-field normals.
// The advancing camera projects the near and far layers independently.
const surface=n=>{const a=document.createElement('canvas');a.width=a.height=n;return a};
const grain=surface(320),gc=grain.getContext('2d'),gi=gc.createImageData(320,320);
for(let i=0;i<gi.data.length;i+=4){
 const v=random()*255;gi.data.set([v,v,v,255],i)
}
gc.putImageData(gi,0,0);$('#grain').style.backgroundImage='url('+grain.toDataURL()+')';
const grid=Float32Array.from({length:65536},()=>random()*2-1);
function noise(x,y){
 const a=floor(x),b=floor(y),i=a+256*b,f=ease(x-a),g=ease(y-b);
 return mix(mix(grid[i&65535],grid[i+1&65535],f),mix(grid[i+256&65535],grid[i+257&65535],f),g)
}
function stone(offset){
 const n=224,a=surface(n),c=a.getContext('2d'),img=c.createImageData(n,n),p=img.data,z=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x-112)/91,v=(y-112)/84;
  let d=0;
  for(let k=1;k<=64;k*=2)d+=noise(u*k+offset,v*k+34)*.22/k;
  const l=1-abs(u)**3.1-abs(v)**3.1+d;
  if(l>0)z[y*n+x]=l**.37+d*.85
 }
 for(let i=n+1;i<n*n-n-1;i++){
  const t=z[i];if(!t)continue;
  const x=(z[i-1]-z[i+1])*41,y=(z[i-n]-z[i+n])*41,inv=1/sqrt(1+x*x+y*y);
  const light=clamp((.25*x-.88*y+.12)*inv),rim=clamp((.52*y-x-.27)*inv);
  const f=(.63+random()*.37)*(.74+min(1,t)*.26),v=(9+52*light**1.4+11*t)*f;
  p[i*4]=v*.91+67*rim**3;p[i*4+1]=v*.95+6*rim;p[i*4+2]=v*1.13+6;p[i*4+3]=255
 }
 c.putImageData(img,0,0);return a
}
const stones=Array.from({length:7},(_,i)=>stone(26*i+7));
const particles=Array.from({length:3350},()=>[random()*2-1,random()*2-1,random(),random(),random()]);
const debris=Array.from({length:165},()=>[random()*2-1,random()*2-1,random(),random(),random()]);
const stars=Array.from({length:96},()=>[random()*2-1,random()*2-1,random(),random()]);
const fog=surface(320),fg=fog.getContext('2d'),fogImage=fg.createImageData(320,320);
for(let i=0;i<320*320;i++){
 let x=i%320/320,y=floor(i/320)/320,h=0;
 for(let k=3;k<300;k*=2)h+=noise(45+x*k,37+y*k)*1.6/k**.8;
 fogImage.data.set([255,230,230,clamp(.5+h)*255],4*i)
}
fg.putImageData(fogImage,0,0);
function glow(x,y,rx,ry,color,power=1){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 for(const [a,v] of [[0,1],[.12,.64],[.37,.23],[.7,.055],[1,0]])g.addColorStop(a,rgba(color,v*power));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function stroke(path,size,color,amount){
 ctx.lineWidth=size;ctx.strokeStyle=rgba(color,amount);ctx.stroke(path)
}
function filament(path,scale=1,color=beam){
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
 const k=unit/760*scale;
 for(const [size,power] of [[95,.022],[56,.048],[33,.09],[21,.14],[13,.28],[8,.54],[5,.89]])stroke(path,max(.45,size*k),color,power);
 stroke(path,max(.75,2.4*k),[255,204,160],.95);
 ctx.restore()
}
function rock(x,y,d,theta,i,light=1){
 if(d<.5)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(theta);ctx.globalAlpha=clamp(light);ctx.drawImage(stones[i%7],-d/2,-d/2,d,d);ctx.restore()
}
const ring=[[-.345,.01,.23],[-.197,-.34,.218],[-.016,-.386,.21],[.253,-.258,.205],[.381,-.007,.24],[.244,.314,.25],[-.028,.39,.22],[-.23,.294,.19]];
function core(f){
 const zoom=1/(1.09-.21*min(f,1)-.67*max(0,f-1)),s=unit*zoom;
 ctx.save();ctx.translate(width*.5+px*unit*.067,height*.5+py*unit*.067);
 ctx.rotate(.012*sin(time*.32)+.2*max(0,f-1));
 glow(0,0,s*.91,s*.83,beam,.51);
 for(let i=0;i<debris.length;i++){
  const [x,y,z,u,v]=debris[i],k=1/(1.8-z*.66-f*.3);
  rock((x*.67+px*.06*z)*s*k,(y*.68+py*.08*z)*s*k,s*k*(.005+u**5*.049),v*6+time*.03,i,.15+.57*v)
 }
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<470;i++){
  const [u,v,z,b]=particles[i],r=s*(.0017+z**4*.007);
  const dx=u*s*.57,dy=v*s*.58;ctx.fillStyle=rgba(beam,.41*b);
  ctx.fillRect(dx,dy,r*1.4,r)
 }
 ctx.restore();
 const path=new Path2D();path.moveTo(-.355*s,0);path.lineTo(.38*s,0);path.moveTo(0,-.4*s);path.lineTo(0,.39*s);filament(path,zoom);
 ctx.globalCompositeOperation='lighter';
 glow(0,0,.52*s,.053*s,beam,.48);glow(0,0,.05*s,.54*s,beam,.45);
 for(let i=0;i<60;i++){
  const x=.66*s*((i*.618+time*.008)%1-.5);
  glow(x,0,s*.006,s*.008*(1+sin(i*34+time*.5)),beam,.8)
 }
 glow(0,0,s*.12,s*.12,beam,1);glow(0,0,s*.05,s*.05,[255,139,73],1);
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<ring.length;i++){
  const [x,y,d]=ring[i],k=.92+.12*sin(time*.19+i*3.63);
  rock(s*(x+.012*sin(time*.31+i)+px*.025*k),s*(y+.012*cos(time*.27+i)+py*.02*k),s*d*k,.14+sin(i*2.55+time*.16)*.67,i)
 }
 ctx.restore()
}
function horizon(color,level){
 const y=height*level;
 glow(width*.53,y,width*1.05,unit*.55,color,.87);
 for(let i=0;i<debris.length;i++){
  const [a,b,z,u,v]=debris[i],scale=.025+.14*z**4;
  rock(width*(.5+a*.6)+px*z*unit*.16,y+unit*(z*.24+b*.045),unit*scale*(.6+u),v*3,i,.84)
 }
}
function ruins(f){
 horizon([9,139,77],.49);
 ctx.save();ctx.translate(width*.55+px*unit*.09,height*.475+py*unit*.055);ctx.scale(unit,unit);
 glow(-.39,-.05,.32,.25,[40,250,129],.74);
 ctx.shadowBlur=22;ctx.shadowColor='#b1ffbe';ctx.fillStyle='#d9ffe9';ctx.fillRect(-.412,-.12,.06,.112);
 ctx.shadowBlur=0;ctx.save();ctx.rotate(.58-.09*f);
 const stone=ctx.createLinearGradient(-.12,0,.13,0);
 stone.addColorStop(0,'#313731');stone.addColorStop(.22,'#879583');stone.addColorStop(.73,'#586657');stone.addColorStop(1,'#17251f');
 ctx.fillStyle=stone;ctx.fillRect(-.118,-.26,.236,.46);ctx.globalAlpha=.29;ctx.drawImage(fog,-.118,-.26,.236,.46);
 for(let i=0;i<15;i++){ctx.fillStyle='#14211b';ctx.fillRect(-.11+i*.015,-.25,.004,.44)}
 ctx.globalAlpha=1;
 for(const y of [-.273,-.244,.162,.191]){ctx.fillStyle=stone;ctx.fillRect(-.145,y,.29,.026)}
 ctx.restore();ctx.restore();
 for(let i=0;i<18;i++)rock(width*(i/17),height*(.67+.04*sin(i*4)),unit*(.12+.13*sin(i*18)**2),i*.4,i);
}
function frame(f){
 horizon([222,43,9],.56);
 const x=width*.5+px*.08*unit,y=height*.415+py*.09*unit;
 const s=unit*(.16+f*.09);
 ctx.save();ctx.translate(x,y);ctx.rotate(.17+.08*sin(time*.65));ctx.transform(1,0,.035,1,0,0);
 const path=new Path2D();path.rect(-s/2,-s/2,s,s);
 stroke(path,s*.142,[43,15,15],1);
 const g=ctx.createLinearGradient(-s*.5,-s*.5,s*.5,s*.5);g.addColorStop(0,'#f1c3b5');g.addColorStop(.36,'#916564');g.addColorStop(.7,'#290e12');g.addColorStop(1,'#ff785e');
 ctx.strokeStyle=g;ctx.lineWidth=s*.103;ctx.stroke(path);ctx.restore();
 for(let i=0;i<950;i++){
  const [u,v,z,r]=particles[i],k=unit*(.5+.58*z),a=width*.5+u*k*.52,b=height*.68+v*k*.08;
  const h=(.09+r*.19)*(1-.52*abs(u))*k;
  ctx.strokeStyle=i%16===0?'#ff8c36':'rgba('+(42+round(107*r))+',31,13,.81)';
  ctx.lineWidth=1.1+z*1.8;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+(v*.057+.016*sin(time+u*16))*k,b-h);ctx.stroke()
 }
 glow(x,y+s*.43,s*.66,s*.55,[255,86,15],.95)
}
function work(f){
 const a=f*TAU*.72-.6;
 glow(width*.5,height*.48,unit*.64,unit*.72,[104,73,122],.56);
 for(let i=0;i<145;i++){
  const [u,v,z,s]=debris[i],k=.38/(1.28-z*.8);
  rock(width*(.5+u*k),height*.45+unit*v*k,unit*(.01+s**4*.15)*k,i+time*.05,i,.68)
 }
 ctx.save();ctx.translate(width*.5,height*.46);
 const path=new Path2D();
 for(let j=0;j<=160;j++){
  const angle=j*.103+a*.23,y=j/160;
  const k=unit*(.08+y*.44);
  path.lineTo(k*cos(angle),unit*(y-.5)*1.15+sin(angle)*k*.31)
 }
 filament(path,.39);ctx.restore();
 cards.forEach((card,i)=>{
  const theta=a-i*TAU/3,z=cos(theta),k=1/(1.65-.71*z);
  const drift=sin(theta)*unit*.41*k;
  card.style.transform='translate(-50%,-50%) translate('+drift+'px,'+(unit*(.069*z+py*.065))+'px) scale('+k+') rotateY('+(-sin(theta)*51)+'deg)';
  card.style.opacity=clamp(.6+.48*z);card.style.zIndex=String(round(20+z*10));
 })
}
const aero=new Image();aero.src='assets/turn/18.webp';aero.onload=()=>lastDraw=-Infinity;
function flight(scene,f){
 const x=width*.5,y=height*.485,s=unit;
 if(scene===5){
  glow(x,y,s*.48,s*.59,[48,51,90],.31);
  for(let i=0;i<900;i++){
   const [a,b,c,r,v]=particles[i],k=.18/((c+12-f*.3)%1+.09);
   ctx.fillStyle=rgba([230,224,241],.36+.6*r);
   ctx.fillRect(x+a*k*width,y+b*k*height,1.6*k+.7,k*1.5+.6)
  }
 }else{
  glow(x,y,s*.87,s*.8,beam,.46);
  for(let i=0;i<160;i++){
   const [a,b,c,r,v]=particles[i],k=.29/((c+14-f*.3)%1+.075);
   const dx=x+a*k*width,dy=y+b*k*height;
   if(abs(dx-x)<.14*s)continue;
   ctx.fillStyle=i%5===0?'#0e080b':'#050407';
   ctx.fillRect(dx,dy-s*k,.015*s*k,2*s*k);
   if(i%3===0)for(let j=0;j<24;j++){
    ctx.fillStyle=rgba(beam,.6*r);ctx.fillRect(dx,dy+j*s*k*.026,2*k,4*k)
   }
  }
 }
 ctx.save();
 const tx=x+s*(.06+.05*sin(time*.2+f*2)),ty=y-.024*s;
 const path=new Path2D();path.moveTo(x-.16*s,-.1*s);
 path.bezierCurveTo(x+.25*s*sin(f*5+time*.2),y-.1*s,tx-.25*s,ty-.03*s,tx,ty);
 path.bezierCurveTo(tx+.08*s,ty+.06*s,x-.05*s,y+.12*s,x-.14*s,height*1.06);
 filament(path,.54);glow(tx,ty,.11*s,.11*s,[255,137,69],.66);
 if(aero.naturalWidth){
  const size=s*(.62+f*.16),cx=x-s*(.16+sin(time*.32+f)*.06),cy=y+s*(.38+.03*cos(time*.6+f));
  ctx.translate(cx,cy);ctx.rotate(-.21+f*.21+sin(time*.42)*.06);
  ctx.filter='brightness(.7) saturate(.7)';
  ctx.drawImage(aero,-size/2,-size/2,size,size);ctx.filter='none';
 }
 ctx.restore()
}
function trail(scene,f){
 const p=new Path2D(),x=width*.5,y=height*.5,s=unit;
 if(scene===2){
  p.moveTo(x-s*.51,-s*.2);p.bezierCurveTo(x-s*.23,y,x-s*.66,y+s*.21,x,y+s*.27);p.bezierCurveTo(x+s*.34,y+s*.31,width,y+s*.15,width+s*.1,y-.07*s)
 }else{
  const q=sin(f*3+scene)*s*.43;
  p.moveTo(-.1*width,y+q);p.bezierCurveTo(x-s*.37,y+q,x-s*.1,y-.1*s,x,y);p.bezierCurveTo(x+s*.32,y+s*.24,x+s*.5,y-q,width*1.2,y-q)
 }
 filament(p,.37)
}
function draw(scene,f,zoom){
 const x=width*.5,y=height*.5;
 ctx.fillStyle='#030205';ctx.fillRect(0,0,width,height);
 ctx.save();ctx.translate(x,y);ctx.scale(zoom,zoom);ctx.translate(-x,-y);
 const fogColor=[beam,beam,[10,110,53],[185,28,6],[99,47,61],[109,35,16],beam,beam][scene];
 glow(x,y,width*.93,unit*.96,fogColor,scene===2?.69:.14);
 if(scene<2)core(min(progress,1.49));
 if(scene===2)ruins(f);
 if(scene===3)frame(f);
 if(scene===4)work(f);
 if(scene===5||scene===6)flight(scene,f);
 if(scene===7)core(.04);
 if(scene===2||scene===3)trail(scene,f);
 ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=.022;ctx.drawImage(fog,-width*.27+sin(time*.09)*width*.1,-height*.18,width*1.55,height*1.6);ctx.globalAlpha=1;
 const speed=min(.15,abs(goal-progress)*.055);
 for(let i=0;i<particles.length;i++){
  const [a,b,z,u,v]=particles[i],depth=.12+((z+20-progress*.22-time*.009)%1),k=.46/depth;
  const vx=(a+.021*sin(time*.15+i)+px*.028)*k*width,vy=(b+.017*cos(time*.12+i)+py*.023)*k*height;
  if(abs(vx)>x||abs(vy)>y)continue;
  const r=(.83+3.8*u**8)*k;
  ctx.fillStyle=v>.65?rgba(beam,.39+.58*u):rgba([220,202,191],.21+.3*v);
  if(speed>.001){
   const l=new Path2D();l.moveTo(x+vx,y+vy);l.lineTo(x+vx*(1+speed),y+vy*(1+speed));ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=r;ctx.stroke(l)
  }else ctx.fillRect(x+vx,y+vy,r,r*.84)
 }
 ctx.restore()
}
// A continuous path bridges the chapter cuts as the camera passes the light.
function passage(t){
 const q=ease((.23-abs(t-.52))/.205);
 if(!q)return;
 const s=unit,cx=width*.5+sin(t*TAU)*s*.12,cy=height*.5+sin(t*TAU)*s*.17;
 ctx.save();
 ctx.fillStyle='rgba(6,3,7,'+q+')';ctx.fillRect(0,0,width,height);
 ctx.globalAlpha=q;
 glow(cx,cy,s*.87,s*.83,beam,.64);
 const orbit=new Path2D();
 for(let j=0;j<125;j++){
  const a=j/124,k=a**2*s*1.25,theta=10*a+8*t;
  orbit.lineTo(cx+cos(theta)*k,cy+sin(theta)*k)
 }
 filament(orbit,.82);
 for(let i=0;i<250;i++){
  const [a,b,z,v]=particles[i],k=.31/((z+5-t*1.7)%1+.05);
  const x=a*k*s,y=b*k*s;
  if(i<45)rock(cx+x,cy+y,v*k*s*.17,i+t*1.5,i);
  ctx.beginPath();ctx.moveTo(cx+x,cy+y);ctx.lineTo(cx+x*1.21,cy+y*1.21);
  ctx.lineWidth=k;ctx.strokeStyle=rgba(beam,.47);ctx.stroke()
 }
 ctx.restore()
}
function tick(now){
 
 if((!entered&&lastDraw>=0)||viewer.open||document.hidden){requestAnimationFrame(tick);return}
 const still=reduce.matches;
 if(still&&progress===goal&&lastDraw>=0||now-lastDraw<1000/45){requestAnimationFrame(tick);return}
 const delta=min(.1,(now-lastDraw)/1000);lastDraw=now;
 if(!still)time+=delta;
 const k=still?1:1-exp(-delta*8.2);
 progress=mix(progress,goal,k);if(abs(goal-progress)<.001)progress=goal;
 px=mix(px,still?0:mx,k*.68);py=mix(py,still?0:my,k*.68);
 if(filter)filter.frequency.setTargetAtTime(150+min(800,abs(goal-progress)*670),audio.currentTime,.2);
 let n=0;
 while(n<7&&progress>mix(stops[n],stops[n+1],.52))n++;
 if(n!==chapter)display(n);
 const before=n===0?0:(progress-stops[n])/(stops[n]-stops[n-1]);
 const after=n===7?0:(progress-stops[n])/(stops[n+1]-stops[n]);
 const f=after>0?after:before;
 const trans=still?0:ease((abs(f)-.31)*5);
 $('main').style.opacity=1-trans;
 $('#meter i').style.transform='scaleY('+progress/stops[7]+')';
 $('#showcase').style.opacity=1-trans;
 draw(n,f,n<2&&progress<stops[1]?1:1+trans*(f<0?.08:.53));
 if(!still&&progress>stops[1])passage(f<0?f+1:f);
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
})();
