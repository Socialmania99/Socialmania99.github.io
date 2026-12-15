import {action} from './motion.js?v=9';
import {paint} from './theater.js?v=9';
const {PI,sin,cos,abs,max,min}=Math;
const glow=rgb=>'rgb('+rgb.map(k=>Math.round((k*.82+.18)*255)).join(',')+')';
const behind=new Set(['cape','party','doors','spin','lantern','hang','boost']);
// One locally rendered parts sheet. Each joint has its own pivot for browsers
// with no active WebGL context. Coordinates correspond to the 3D camera.
export function software(c,img,p){
 const n=c.canvas.width;
 c.setTransform(n/500,0,0,n/500,0,0);c.clearRect(0,0,500,500);
 function sprite(i,x=0,y=0,r=0,sx=1,sy=1){
  c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);
  c.drawImage(img,(i%4)*680,Math.floor(i/4)*680,680,680,-x,-y,500,500);c.restore();
 }
 const facing=cos(p.turn),side=sin(p.turn);
 const cx=250+side*33,cy=196-p.neck*115+15*p.pitch;
 const th=-p.tilt,scale=max(.75,1-.28*abs(side)),foreshorten=1-.31*abs(p.pitch);
 if(facing<0){sprite(7,250,250,0,.64+.36*abs(facing));return [0,0,0,0,.5,.4]}
 sprite(1,250,358,-p.body,1-.28*abs(side));
 for(let i=0;i<2;i++){
  const s=i?1:-1;if(p.arms[i])continue;
  sprite(2+i,250+s*75,342,-s*((i?p.right:p.left)-.32),1,1-.22*p.reach);
 }
 c.save();c.translate(cx,cy);c.rotate(th);c.scale(scale,foreshorten);c.translate(-250,-196);
 if(p.antenna>.08)sprite(6,343,132,p.mast,1,1);
 for(let i=0;i<2;i++){const s=i?1:-1;
   c.save();c.translate(-s*5, -p.ear*41);sprite(4+i,250+s*141,198,s*p.ear,1+.8*p.ear,1);c.restore()}
 sprite(0);
 const tr=c.getTransform(),tip=tr.transformPoint({x:343+80*sin(p.mast),y:52});
 p.tip=[tip.x*500/n,tip.y*500/n];
 const origin=tr.transformPoint({x:250+38*side,y:190+66*p.pitch});
 c.restore();
 return [tr.a*128/n,tr.b*128/n,tr.c*128/n,tr.d*128/n,origin.x/n,origin.y/n];
}
export function stagePlayer(rig,lights){
 const sheet=new Image();sheet.src='aero-parts.webp?v=9';
 const layers=['rear','shell','front'].map(kind=>{
   const el=document.createElement('canvas');
   el.className='performance '+kind;el.setAttribute('aria-hidden','true');
   el.width=el.height=kind==='shell'?680:990;
   if(kind==='rear')rig.prepend(el);else rig.insertBefore(el,rig.querySelector('#companion'));
   return el.getContext('2d');
 });
 const [rear,shell,front]=layers,fly=document.createElement('canvas');
 const W=990,K=1.5;
 fly.width=fly.height=W;
 const mix=fly.getContext('2d');
 // Launch from the hand into viewport space and release when the act changes.
 const plane=document.createElement('canvas');
 plane.width=320;plane.height=210;plane.setAttribute('aria-hidden','true');
 plane.style.cssText='position:fixed;top:0;left:0;pointer-events:none;z-index:8;transform-origin:center;display:none';
 const paper=plane.getContext('2d');
 paper.translate(160,105);paper.scale(-2,2);
 paper.shadowColor='#c9f8ff';paper.shadowBlur=16;
 paper.fillStyle='#f2faff';paper.fill(new Path2D('M-62 -41 L74 0 -30 43 -61 24 Z'));
 paper.shadowBlur=0;paper.fillStyle='#69bcff';paper.fill(new Path2D('M-60 25 L74 0 -23 8 Z'));
 paper.strokeStyle='#0b1424';paper.lineWidth=2;paper.stroke(new Path2D('M-31 40 L-22 9 74 0'));
 document.body.append(plane);
 function launch(p){
  if(p.id!=='plane'||p.fx<=0){if(plane.style.display!=='none')plane.style.display='none';return}
  const rect=rig.getBoundingClientRect(),t=p.fx;
  const width=rect.width*.32,start=rect.left+rect.width*.44;
  const x=start-(start+width)*t,y=rect.top+.68*rect.height-rect.height*(.24*t+.32*sin(t*PI));
  p.flying=true;
  plane.style.width=width+'px';plane.style.display='block';
  plane.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+(.23+.32*cos(t*PI))+'rad)';
 }
 let operating=false,hadBack=false;
 const reset=c=>{c.resetTransform();c.clearRect(0,0,W,W);c.setTransform(K,0,0,K,120,120)};
 function cleanup(model){
  if(!operating)return;operating=false;plane.style.display='none';
  rig.classList.remove('performing');
  for(const c of layers)c.canvas.style.opacity='';
  const live=rig.querySelector('#aero');live.style.opacity='';live.style.filter='';
  if(model){
   const {head,mast,arms,ears,tip}=model.joints;
   mast.visible=true;mast.rotation.y=0;tip.scale.setScalar(.076);head.position.y=.47;
   arms.forEach(o=>o.visible=true);
   ears.forEach((ear,i)=>{ear.position.y=-.024;ear.rotation.set(0,(i?1:-1)*PI/2,0)});
  }
 }
 function draw(item,time,x,y,model,gl,scene,cam){
  if(!sheet.naturalWidth&&!gl)return false;
  const p=action(item,time,x,y,rig.clientWidth||500);
  if(!operating){rig.classList.add('performing');operating=true}
  let m;
  const pixels=p.id==='pixels',glitch=p.id==='glitch';
  const live=rig.querySelector('#aero');
  const img=gl?live:shell.canvas;
  if(gl){
    model.lights(lights.a,lights.b);
    model.gesture([p.turn,0,p.left,p.right,p.reach,0],p.a,0);
    const {head,body,arms,ears,mast,tip}=model.joints;
    head.position.y=.47+p.neck;
    head.rotation.set(p.pitch,0,p.tilt,'YXZ');body.rotation.z=p.body;
    if(p.id==='bow'){body.rotation.x+=p.pitch*.59}
    arms.forEach((arm,i)=>{arm.visible=!p.arms[i]});
    ears.forEach((ear,i)=>{const s=i?1:-1;ear.position.y=-.024+.32*p.ear;ear.rotation.set(0,s*(PI/2-p.ear),s*.27*p.ear)});
    mast.rotation.y=p.mast;mast.visible=p.id!=='knot'||p.fx<.4;tip.scale.setScalar(.076*p.antenna);
    gl.render(scene,cam);
    m=model.screen(cam);
    const pos=model.beacon(cam);p.tip=[(1+pos.x)*250,(1-pos.y)*250];
  }else m=software(shell,sheet,p);
  const A=glow(lights.a),B=glow(lights.b);
  rear.canvas.style.display=behind.has(p.id)?"":"none";
  if(hadBack||behind.has(p.id)){reset(rear);hadBack=behind.has(p.id);if(hadBack)paint(rear,p,m,A,B,true)}
  reset(front);
  launch(p);paint(front,p,m,A,B);
  // Break the rendered shell itself into tiles, including the projected face.
  if(pixels||glitch){
    mix.clearRect(0,0,W,W);mix.drawImage(img,120,120,750,750);mix.drawImage(front.canvas,0,0);
    reset(front);front.resetTransform();
    if(pixels){
      for(let j=0;j<32;j++)for(let i=0;i<32;i++){
       const xx=120+i*24,yy=120+j*24,s=Math.sin(975*i+j*672);
       const amount=min(1,max(0,p.fx*1.4-.38*abs(s))),size=24*(1-.74*amount);
       const dx=(i-16)*7+169*s,dy=(j-16)*8+137*Math.sin(j*32+i*5);
       front.globalAlpha=1-.57*amount;
       front.drawImage(fly,xx,yy,24,24,xx+amount*dx,yy+amount*dy,size,size);
      }
    }else{
      for(let y=0;y<W;y+=22){
       const shift=sin(y*389+p.a*13)*p.fx*16;
       front.drawImage(fly,0,y,W,22,shift,y,W,22);
      }
      front.globalCompositeOperation='screen';front.globalAlpha=.35*p.fx;
      front.filter='sepia(100%) saturate(8) hue-rotate(306deg)';front.drawImage(fly,-15,0);
      front.filter='sepia(100%) saturate(9) hue-rotate(142deg)';front.drawImage(fly,13,0);
      front.filter='none';front.globalCompositeOperation='source-over';
    }
    front.globalAlpha=1;
  }
  img.style.opacity=(pixels||glitch)?'0':String(p.opacity);
  live.style.filter=p.filter;
  shell.canvas.style.filter=p.filter||'';
  shell.canvas.style.display=gl?'none':'';
  rig.style.transform='translate3d('+p.dx/5+'%,'+p.dy/5+'%,0) rotate('+p.roll+'deg) scale('+(p.z*p.sx)+','+(p.z*p.sy)+')';
  return true;
 }
 return {draw,cleanup};
}
