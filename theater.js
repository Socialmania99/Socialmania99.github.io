import {tau,ramp,peak,windowed} from './motion.js?v=9';
const {cos,sin,PI,min,max,abs,floor}=Math;
const white='#f2faff',ink='#0b1424',pink='#ff75a9',gold='#ffd36e',cyan='#75ecff',red='#ff4864';
const mat=['#f9fdff','#d9e4f9','#7a8ba4','#344565','#afbfd7'];
const trim=['#677a9d','#25344f','#101623','#070914','#435974'];
const brass=['#fff6bf','#ffcf61','#ad6417','#ffbd37','#83461b'];
const conf=[gold,cyan,pink,'#8e9bff','#fff','#6dffd2'];
export function paint(c,p,m,A=cyan,B=pink,back=false){
 const {id,u,w,v,d,l,a,fx}=p;
 c.save();c.lineCap=c.lineJoin='round';
 function color(col,g=0){c.fillStyle=c.strokeStyle=col;c.shadowColor=g?col:'transparent';c.shadowBlur=g}
 function metal(x,y,X,Y,list=mat){
   const grad=c.createLinearGradient(x,y,X,Y);list.forEach((t,i)=>grad.addColorStop(i/(list.length-1),t));color(grad);
 }
 function oval(x,y,r,h=r,rot=0){c.beginPath();c.ellipse(x,y,r,h,rot,0,tau);c.fill()}
 function ring(x,y,r,b=3,lo=0,hi=tau){c.lineWidth=b;c.beginPath();c.arc(x,y,r,lo,hi);c.stroke()}
 function box(x,y,b,h,r=0){c.beginPath();c.roundRect(x,y,b,h,r);c.fill()}
 function line(t,...pts){c.lineWidth=t;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()}
 function poly(...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()}
 function curve(x,y,r,h,t=5){c.lineWidth=t;c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y+2*h,x+r,y);c.stroke()}
 function path(s,t=0){const q=new Path2D(s);if(t){c.lineWidth=t;c.stroke(q)}else c.fill(q)}
 function at(x,y,r,k,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()}
 function star(x,y,r,n=4,t=0){c.beginPath();for(let i=0;i<n*2;i++){const b=t+i*PI/n,h=r*(i%2?.38:1);c.lineTo(x+h*sin(b),y-h*cos(b))}c.closePath();c.fill()}
 function heart(x,y,r){at(x,y,0,r,()=>path('M0 .92C-2 -.42 -.55 -1.48 0 -.53C.55 -1.48 2 -.42 0 .92Z'))}
 function glyph(t,x,y,r){c.font='bold '+r+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)}
 function shine(x,y,r,col,alpha=.72){c.save();c.globalAlpha*=alpha;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');color(g);oval(x,y,r);c.restore()}
 function orb(x,y,r,col){color(col,12);oval(x,y,r);color(white);oval(x-r*.28,y-r*.29,r*.28,r*.19,-.52)}
 function drop(x,y,r,col){at(x,y,0,r,()=>{color(col,9);path('M0 -1.8Q-.25 -1 -1 .1C-1.65 1.9 1.65 1.9 1 .1Q.25 -1 0 -1.8');color(white);oval(-.44,.18,.18,.4,.32)})}
 function sparks(x,y,t,n=12){c.save();c.globalAlpha*=sin(PI*t);for(let j=0;j<n;j++){const b=j*tau/n,r=15+65*t; color(conf[j%6],6);line(3,x+r*cos(b),y+r*sin(b),x+(r+11)*cos(b),y+(r+11)*sin(b))}c.restore()}
 function fog(x,y,r,col,n=5){for(let j=0;j<n;j++){const t=(u+j/n)%1;c.save();c.globalAlpha*=sin(PI*t)*.67;color(col,9);oval(x+14*sin(8*t+j),y-r*t,5+18*t,9+14*t);c.restore()}}
 function clouds(x,y,col){color(col,7);oval(x,y,86,25);oval(x+36,y-17,37);oval(x-16,y-21,43);oval(x-52,y-13,26)}
 const twice=fn=>{fn(-1);fn(1)};
 const H=500*m[4],Y=500*m[5],col=p.color||A;
 const f=(t,k)=>ramp((u-t)/k);
 if(back){
  if(id==='cape'){
    const sway=32*sin(2*a);
    metal(118,295,308,403,['#661538','#fc4666','#b61348','#ff5371','#770c2d']);
    path('M169 266 Q75 300 46 '+(395+sway)+' Q98 '+(374+sway)+' 119 '+(462+sway/2)+' Q149 403 234 485 L325 466 L319 246 Z');
    color('#ffb8b795');line(5,177,295,138,343,111,388+sway*.5);
  }
  if(id==='party'){
   const t=f(.15,.85);
   for(let j=0;j<50;j++){const k=j*5.12,r=(166+98*(j%7)/7)*t;
    at(250+sin(k)*r,220-(240+162*(j%6)/6)*t+410*t*t+cos(k)*r,k+10*t,1,()=>{
     c.globalAlpha*=sin(PI*t);color(conf[j%6],4);box(-3,-8,7,16,2)
    })}
  }
  if(id==='doors'){
    twice(s=>at(250+s*(93+112*fx),289,0,1,()=>{color('#64d7ff38');box(-90,-143,180,286,7);color(A,7);c.lineWidth=4;c.strokeRect(-90,-143,180,286);orb(-s*70,10,6,gold)}))
  }
  if(id==='spin'){c.save();c.globalAlpha=l;color(A,18);c.lineWidth=8;c.beginPath();c.ellipse(250,274,233,82,-.17,a,a+4.9);c.stroke();c.restore()}
  if(id==='lantern')shine(408,172,196,'#ffc054',.77);
  if(id==='hang'){color('#7895ad');line(5,250,410,250,570);color(cyan,12);line(2,250,400,250,570)}
  if(id==='boost'){twice(s=>{metal(232,410,238,551,[white,cyan,'#847bff','#5a92ff00']);oval(250+17*s,417+52*fx,17,13+78*fx*(1+.12*sin(11*a)))})}
  c.restore();return;
 }
 // Face drawing in the projected coordinates of the visor.
 const glancing=cos(p.turn)<.23;
 c.save();c.globalAlpha=p.opacity;
 if(!glancing){
  c.save();c.transform(m[0]*5,m[1]*5,m[2]*5,m[3]*5,H,Y);
  c.beginPath();c.roundRect(-88,-51,176,103,42);c.clip();
  color(col,12);
  const mouth=p.mouth;
  function eye(s){
    const x=s*38+p.gazeX,y=-6+p.gazeY;
    oval(x,y,8*p.size,18*p.size*p.squash);
  }
  switch(p.eyes){
   case 'closed':twice(s=>curve(39*s,-4,15,7,7));break;
   case 'happy':twice(s=>curve(39*s,0,15,-15,8));break;
   case 'shut':twice(s=>line(7,54*s,-20,31*s,-5,54*s,6));break;
   case 'sad':twice(s=>{oval(39*s,0,7,12);line(5,23*s,-23,56*s,-13)});break;
   case 'hot':color('#ff334b6b');box(-87,-48,174,97,38);color('#ffbba5',16);twice(s=>line(9,55*s,-23,26*s,2,56*s,3));break;
   case 'angry':color(red,13);twice(s=>{line(9,22*s,-4,57*s,-22);oval(40*s,-3,9)});break;
   case 'sharp':twice(s=>line(9,s*26,-5,s*53,-13));break;
   case 'blink':case 'normal':twice(eye);break;
   case 'watch':case 'tracking':case 'o':case 'wide':
    twice(s=>{const x=38*s+(p.eyes==='o'?0:p.gazeX*.7),y=-5+p.gazeY*.6;
      color(col,11);oval(x,y,15*p.size,18*p.size);color(ink);oval(x+p.gazeX*.34,y+p.gazeY*.4,9*p.size,11*p.size);
      color(white,3);oval(x-3+p.gazeX*.3,y-5+p.gazeY*.3,3.1*p.size)});break;
   case 'glass':
    twice(eye);c.save();c.translate(280*u-140,0);c.rotate(.45);color('#edffff80',12);box(-10,-110,21,220);color(white,8);box(17,-110,3,220);c.restore();break;
   case 'rings':twice(s=>{color('#548cbb77');ring(s*38,0,22,5);color(s<0?A:B,11);ring(s*38,0,22,7,2*a+s,2*a+s+3.9);color(white,6);oval(s*38+22*cos(2*a+s),22*sin(2*a+s),4)});break;
   case 'cogs':twice(s=>at(s*29,0,s*a+(s>0?.2:0),1,()=>{
     color(s>0?B:A,6);ring(0,0,21,7);ring(0,0,8,3);
     for(let i=0;i<8;i++){c.rotate(PI/4);box(-5,21,10,8,1)}}));break;
   case 'bolt':twice(s=>{color(fx>.5?white:gold,16);at(s*38,-6,.13,1+.2*fx,()=>poly(4,-26,-17,3,-2,1,-7,23,17,-6,4,-5))});break;
   case 'binary':
    for(let j=0;j<13;j++)for(let i=0;i<6;i++){const y=(i*18+u*108*(1+j%3)+j*13)%108-54;color(i===0?white:i%3?A:'#63bacc80',i===0?6:0);glyph((j*5+i+floor(u*12))%2,-72+j*12,y,14)}break;
   case 'lens':eye(-1);color(A,12);oval(37,-3,17+9*l,21+9*l);color(ink);oval(39,-3,12+7*l);color(white,6);oval(30,-10,6);ring(37,-3,26+8*l,3);line(6,58,17,76,36);break;
   case 'timer':color(gold,5);line(5,-26,-33,26,-33,-21,30,21,30,-26,-33);poly(-15,-25,15,-25,0,-25+22*(2*u%1));poly(-14,26,14,26,0,23-18*(2*u%1));color(white);oval(0,(u*9%1)*23,2);break;
   case 'symbols':twice(s=>{const q=floor(4*u);glyph(['+','−','%','×'][(q+(s>0?1:0))%4],s*36,-8,40+5*cos(a*4))});break;
   case 'upload':twice(s=>{line(7,39*s-14,1+4*d,39*s,-14+4*d,39*s+14,1+4*d)});break;
   case 'target':ring(0,0,32,2);ring(0,0,16,2);line(4,0,0,32*cos(2*a),32*sin(2*a));twice(s=>{color(B,9);oval(17*s,8*s,4)});break;
   case 'bigheart':twice(s=>{color(pink,18);heart(40*s,-6,24+5*cos(2*a));color(white,6);oval(40*s-11,-14,3,2)});break;
   case 'stars':case 'diamond':twice(s=>{color(p.eyes==='stars'?gold:col,14);star(39*s,-6,23+4*d,p.eyes==='stars'?5:4,a*s)});break;
   case 'shy':twice(s=>{color('#ff649ea5',12);oval(54*s,14,12+6*l,6+2*l);color(A,9);eye(s)});break;
   case 'wink':eye(1);if(fx<.4){oval(-38,-6,8,18*(1-2*fx))}else curve(-39,-4,15,-6,7);break;
   case 'groove':twice(s=>{color(s>0?B:A,11);curve(s*39,-3+s*5*d,14,-10,9)});break;
   case 'victory':twice(s=>line(9,s*38-15,4,s*38,-15,s*38+15,4));break;
   case 'rocket':twice(s=>{line(6,s*37-13,6,s*37,-7,s*37+13,6);line(5,s*37-13,-9,s*37,-22,s*37+13,-9)});break;
   case 'needle':ring(0,0,36,3);at(0,0,tau*ramp(u/.62)+.9,1,()=>{color(red,6);poly(-7,0,0,-32,7,0);color(white);poly(7,0,0,32,-7,0)});break;
   case 'unequal':oval(-37,-7,11,20);oval(37,-3,8,9);line(4,25,-18,56,-16);break;
   case 'brow':oval(-37,-4,8,18-15*fx);oval(37,-4,9+4*fx,15+5*fx);curve(38,-24-6*fx,19,-7*fx,4);break;
   case 'spiral':twice(s=>at(38*s,-7,s*3*a,1,()=>{c.beginPath();c.lineWidth=4;for(let j=0;j<16;j+=.22)c.lineTo(1.4*j*cos(j),1.4*j*sin(j));c.stroke()}));break;
   case 'pause':twice(s=>{line(7,37*s-7,-18,37*s-7,7);line(7,37*s+7,-18,37*s+7,7)});break;
   case 'missing':twice(s=>{const r=abs(sin(a+(s<0?0:PI/2)));oval(39*s,-10,7+5*r,1+18*r)});break;
   case 'static':twice(eye);c.globalAlpha*=fx;for(let j=0;j<27;j++)for(let i=0;i<45;i++){let k=floor(128+127*sin(i*27+j*19+u*319));color('rgb('+k+' '+k+' '+k+')');box(i*4-90,j*4-54,4,4)}break;
   case 'glitch':for(const [dx,q] of [[-8*fx,red],[8*fx,cyan],[0,white]]){color(q,8);twice(s=>{for(let i=0;i<5;i++)box(s*37+dx+sin(53*a+i)*8*fx-9,7*i-22,18,6)})}break;
   case 'crt':twice(eye);color('#040811');box(-91,-55,182,111*fx);if(fx>.03&&fx<.97){color(white,8);line(4,-77,111*fx-55,77,111*fx-55)}break;
   case 'split':twice(s=>{c.save();c.translate(16*fx*s,13*fx);c.globalAlpha*=1-.92*fx; color(red,11);for(let y=0;y<10;y++)for(let x=-6;x<6;x++){const k=x+.5;
    if((k<((y%4<2)?0:-1))===(s<0)&&((y<4&&abs(k)>1-y&&abs(k)<5+y)||(y>=3&&abs(k)<10-y)))box(x*7,(y-5)*7,6.8,6.8)}c.restore()});break;
   case 'alarm':color(red,14);line(5,0,-35,-45,31,45,31,0,-35);color(white,9);line(8,0,-12,0,5);oval(0,18,4);break;
   case 'shades':case 'cool':twice(eye);at(0,p.eyes==='cool'?-8:-82+74*fx,0,1,()=>{color('#060711');box(-73,-17,64,37,5);box(9,-17,64,37,5);line(8,-77,-15,77,-15);color('#bed4ff');twice(s=>{for(let i=0;i<2;i++)line(4,38*s+10*i,8,38*s+12+10*i,-8)})});break;
   case 'coffee':if(u<.66)twice(eye);else twice(s=>{color(gold,12);star(39*s,-8,18+6*sin(9*a),6,a)});break;
   case 'bars':for(let j=-8;j<=8;j++){color(j%2?A:B,8);const h=5+abs(sin(j*5+a*4))*23;line(6,9*j,-h,9*j,h)}break;
  }
  color(white,7);
  switch(mouth){
   case 'smile':curve(0,17,14,6,4);break;
   case 'soft':curve(0,13,19,8,4);break;
   case 'beam':color(pink,10);path('M-20 13Q0 16 20 13Q0 44 -20 13');color(white);curve(0,13,20,2,4);break;
   case 'tiny':oval(0,20,5,6);break;
   case 'hmm':line(5,-10,22,8,19);break;
   case 'O':oval(0,23,11,13);color(ink);oval(0,23,6,8);break;
   case 'yawn':color(pink,12);oval(0,19,8+8*fx,3+16*fx);break;
   case 'line':line(4,-12,20,12,20);break;
   case 'dots':for(let i=0;i<3;i++)oval(i*16-16,21,4+1.7*cos(2*a-i*2));break;
   case 'snore':oval(0,23,5,5+3*d);break;
   case 'crooked':line(4,-15,22,3,19,15,23);break;
   case '404':glyph('404',0,24,18);break;
   case 'wavy':line(4,-17,22,-8,17,0,22,9,17,17,22);break;
   case 'frown':curve(0,26,16,-7,5);break;
   case 'cat':twice(s=>curve(s*8,17,8,6,4));break;
  }
  c.restore();
 }
 // Extend the body sockets towards the gesture targets, in camera space.
 function glove(s,arm){
  const [x,y,kind,rot,k]=arm,ox=250+77*s,oy=346+9*s*p.body;
  const ex=(ox+x)/2+26*s,ey=(oy+y)/2+21;
  metal(ox-20,oy-8,ox+20,oy+8,trim);oval(ox,oy,23);
  color(A,6);ring(ox,oy,17,3);
  function limb(x1,y1,x2,y2,r){
   at(x1,y1,Math.atan2(y2-y1,x2-x1),1,()=>{const len=Math.hypot(x2-x1,y2-y1);
    metal(0,-r,0,r,trim);box(-r*.6,-r,len+r*.9,2*r,r);
    metal(0,-r,0,r);box(-r*.45,-r*.91,len,1.84*r,r*.8);color(A,4);line(3,len*.78,-r*.76,len*.78,r*.67)})
  }
  limb(ox,oy,ex,ey,19);limb(ex,ey,x,y,23);
  at(x,y,rot,k,()=>{
   c.scale(s,1);metal(-25,-25,26,25,trim);oval(0,0,28,30);metal(-19,-24,20,27);oval(0,-2,25,27);
   function finger(x,y,r,h){at(x,y,r,1,()=>{color(ink);box(-7,-h,14,h+5,7);metal(-6,-h,6,2);box(-5.7,-h+1,11.4,h+1,6);color('#344566');line(1.5,-4,-h*.42,4,-h*.42)})}
   if(['open','salute','clap','cup','shake','scratch','shrug'].includes(kind)){
    if(kind==='shrug')c.rotate(1.38);
    for(let j=-1.5;j<=1.5;j++)finger(j*12,-13,j*(kind==='open'?.19:.035),kind==='scratch'?18:34-abs(j)*5);
    finger(-17,4,-.98,25);
   }
   if(kind==='thumb'){finger(-7,-17,.12,39);for(let j=0;j<3;j++)finger(18,-10+12*j,-1.6,25);color(cyan,12);ring(0,0,38,3,-1.1,1.6)}
   if(kind==='point'||kind==='finger'){finger(-6,-15,0,38);if(kind==='finger')finger(-18,0,-1.14,30)}
   if(kind==='grip')for(let j=-1;j<=1;j++)finger(15,j*11-4,-1.55,26);
   if(!['thumb','grip'].includes(kind)){color(ink);oval(0,1,12);color(A,7);ring(0,1,8,3)}
  });
 }
 p.arms.forEach((arm,i)=>{if(arm)glove(i===0?-1:1,arm)});
 c.restore();
 function mastPoint(){return p.tip||[339,52]}
 const [bx,by]=mastPoint();
 if(['beacon','alarm','wake','spark','focus'].includes(id))shine(bx,by,20+p.antenna*27,id==='alarm'?red:cyan,min(.94,.8*p.antenna));
 if(id==='alarm'){color(red,16);oval(bx,by,7+p.antenna*5)}
 if(p.light)shine(250,371,85,cyan,p.light*.87);
 switch(id){
  case 'ears':twice(s=>{color(A,7);for(let i=0;i<2;i++){c.globalAlpha=fx;ring(250+s*145,187,55+15*i,4,(s<0?PI:0)-.57,(s<0?PI:0)+.57)}});break;
  case 'zzz':for(let j=0;j<3;j++){const k=(u+j/3)%1;c.globalAlpha=sin(PI*k);color(j===0?B:A,10);glyph('Z',410+20*sin(k*6),187-190*k,23+26*k)}break;
  case 'wake':sparks(240,91,ramp((u-.19)/.27),10);break;
  case 'dream':for(let j=0;j<3;j++){color('#e3f6ffb0',6);oval(106-j*15,86-18*j+7*v,4+3*j)}clouds(59,12+7*v,'#e2efffb3');color(pink,7);heart(61,2+6*v,20);break;
  case 'data':for(let j=0;j<5;j++){const b=a*2+tau*j/5;
    at(248+158*sin(b),40+43*cos(b),a*3,1+.19*cos(b),()=>{color(conf[j],10);if(j%3===0)box(-13,-13,26,26,4);else if(j%3===1)poly(0,-19,-17,12,17,12);else ring(0,0,14,6)})}break;
  case 'spark':color(ink);line(7,155,125,142,58);orb(142,58,9,B);
    if(p.light>.02){c.globalAlpha=p.light;for(let j=0;j<2;j++){let pts=[142,58];
    for(let i=1;i<=12;i++)pts.push(142+(bx-142)*i/13,58+(by-58)*i/13+17*sin(i*7+29*a+j*8)-30*sin(PI*i/13));
    color(j?white:A,16);line(j?3:6,...pts,bx,by)}}break;
  case 'idea':at(144,39-29*fx+6*d,.13*w,fx,()=>{shine(0,0,86,gold);color(gold,16);oval(0,-7,31);box(-14,6,28,30,6);metal(-15,28,15,39);box(-14,26,28,15,4);color(white);line(5,-11,-4,0,8,11,-4);for(let i=0;i<8;i++){c.rotate(PI/4);line(4,0,-49,0,-60)}});break;
  case 'files':for(let j=0;j<4;j++){let t=(u*4+j*.25)%1;
    at(429-355*t,279+51*(t-.5)**2,.42-t,.95,()=>{c.globalAlpha=sin(t*PI);color('#132133');box(-39,-47,78,94,7);color(white);box(-36,-44,72,88,6);color('#24789c');for(let k=0;k<4;k++)box(-23,k*14-24,36+8*sin(k),5,2);color(A);poly(17,-44,36,-44,36,-27)})}break;
  case 'cloud':for(let j=0;j<5;j++){let k=(u+j*.2)%1;
    at(250+120*sin(5*j),108-166*k,0,1,()=>{c.globalAlpha=sin(k*PI);color(j%2?A:B,9);line(6,-14,0,0,-14,14,0);line(6,0,-14,0,23)})}break;
  case 'radar':for(let j=0;j<2;j++){let t=(2*u+j*.5)%1;c.globalAlpha=1-t;color(A,8);ring(250,365,16+166*t,5-4*t)}break;
  case 'five':sparks(127,188,f(.42,.25),16);break;
  case 'wink':sparks(344,209,f(.355,.28),7);break;
  case 'cup':at(250,343-338*fx,.05*d,.93,()=>{
    metal(-78,-45,63,51,brass);twice(s=>ring(60*s,-16,27,10));path('M-62 -49L62 -49Q60 24 10 28L10 47L36 54L36 62L-36 62L-36 54L-10 47L-10 28Q-60 24 -62 -49');
    color(ink);box(-45,61,90,17,5);color(white,7);star(0,-14,23,5)});break;
  case 'aura':for(let j=0;j<15;j++){const t=tau*(j/15)+.14*w; color(conf[j%6],12);star(250+214*cos(t),241+232*sin(t),4+16*(.5+.5*sin(a*2+j*4)),4,.23*d)}break;
  case 'hat':at(231-42*fx,88-72*fx,-.39*fx,1,()=>{metal(-70,-70,80,0,trim);box(-76,-71,152,80,23);color(B);box(-76,-20,152,18,3);metal(-100,-6,96,13,trim);oval(0,4,106,14);color(gold);box(-48,-23,25,20,3)});break;
  case 'guide':color(A,9);line(6,367,431+10*d,367,482+10*d);line(6,350,468+10*d,367,485+10*d,384,468+10*d);break;
  case 'gift':at(250,342+19*fx,-.06*d,1,()=>{metal(-60,-60,74,40,['#5392ff','#254fcd','#101c5f']);box(-70,-42,140,100,9);color('#56aaff');box(-77,-54,154,25,6);metal(-8,-40,13,50,brass);box(-11,-55,22,113,1);twice(s=>{ring(18*s,-68,17,9)});color(gold,6);star(48,-10,11)});break;
  case 'call':at(137,229+7*w,-.13,1,()=>{metal(0,-36,0,41);poly(-61,-55,56,-19,56,19,-61,55);color(red);oval(-62,0,14,59);color(ink);oval(-64,0,8,47);for(let j=1;j<4;j++){color(A,10);ring(-65,0,21*j+8*sin(3*a),5,2.51,3.77)}});break;
  case 'list':at(176,345,0,1,()=>{metal(-55,-70,69,75,trim);box(-71,-62,142,130,9);color(white);box(-64,-56,128,116,6);color(B);box(-32,-67,64,20,5);
    for(let j=0;j<3;j++){const y=j*28-28;color('#8899b4');box(-15,y-3,58,6,3);ring(-40,y,10,2);if(u>.18+.25*j){color('#09b77f',7);line(5,-48,y-1,-41,y+5,-29,y-9)}}});break;
  case 'shield':at(250,298,0,.74+.26*fx,()=>{c.globalAlpha=fx;color('#3eefff44');poly(0,-151,126,-71,126,69,0,158,-126,69,-126,-71);color(cyan,13);line(6,0,-151,126,-71,126,69,0,158,-126,69,-126,-71,0,-151);line(11,-52,-8,-14,31,57,-42)});break;
  case 'lantern':shine(406+10*w,181+25*d,116,gold,.88);orb(406+10*w,181+25*d,39,gold);break;
  case 'bell':at(399+19*sin(4*a),303+13*cos(4*a),.5*sin(4*a),1,()=>{color('#c58224');oval(3,46,12);metal(-38,0,38,19,brass);path('M-50 39Q-30 22 -32 -2C-32 -53 32 -53 32 -2Q31 21 50 39Z');box(-50,37,100,10,4);color(gold,8);twice(s=>{for(let j=0;j<2;j++)ring(0,0,62+15*j,4,(s<0?PI:0)-.41,(s<0?PI:0)+.41)})});break;
  case 'question':at(100,67-34*fx+7*d,-.27,fx,()=>{color(gold,15);glyph('?',0,0,108)});break;
  case 'map':at(248,357,.15*w,1,()=>{color('#ffeab3');poly(-90,-40,-36,-52,22,-36,90,-54,90,40,22,58,-36,42,-90,55);color('#7797ba');line(3,-36,-50,-36,40);line(3,22,-33,22,55);color('#3e7898');line(5,-70,26,-18,-13,22,17,60,-21);color(red);line(6,46,-33,70,-9);line(6,70,-33,46,-9)});break;
  case 'knot':at(bx,by,.23*d,fx,()=>{color(ink);path('M0 38 C-70 -10 7 -77 18 -18 S-68 22 -23 -12 S49 -65 38 12',12);color(A,6);path('M0 38 C-70 -10 7 -77 18 -18 S-68 22 -23 -12 S49 -65 38 12',4);orb(38,12,9,B)});break;
  case 'choice':twice(s=>{c.globalAlpha=s*d>0?1:.35;color(A,9);ring(250+s*217,205,29,4);glyph(s===1?'B':'A',250+s*217,206,30)});break;
  case 'echo':for(let j=0;j<3;j++){const k=(u+j/3)%1;c.globalAlpha=sin(k*PI);color(A,10);ring(100,191,57+103*(1-k),4,2.7,3.6)}break;
  case 'orbit':{let b=tau*min(1,u/.55);c.globalAlpha=1-f(.86,.12);orb(250+172*sin(b),41+24*cos(b)+396*f(.62,.2),13,cyan)}break;
  case 'tear':c.globalAlpha=fx;drop(H+55,Y+18+208*f(.24,.65),8+7*fx,'#28bfff');break;
  case 'hot':twice(s=>fog(250+171*s,176,148,white,6));break;
  case 'alarm':twice(s=>{color(red,12);line(5,bx+20*s,by,bx+(36+16*d)*s,by)});break;
  case 'sweat':c.globalAlpha=fx;drop(H+119,102+157*f(.2,.71),16+7*fx,'#76deff');break;
  case 'cold':for(let j=0;j<12;j++){let t=(u+j*.12)%1;c.globalAlpha=sin(PI*t);color('#dbfaff',5);glyph('❄',250+(185+23*cos(j))*(j%2?1:-1),75+353*t,24)}break;
  case 'bonk':color('#e5f1ff99',6);line(6,141,10,363,10);sparks(289,29,f(.24,.22),9);break;
  case 'rain':clouds(250+24*w,24,'#56637e');for(let j=0;j<17;j++){const t=(u*3+j*.317)%1;c.globalAlpha=sin(t*PI);color('#87d8ff',4);line(3,151+13*j+16*w,44+139*t,146+13*j+16*w,61+139*t)}break;
  case 'coffee':at(p.arms[1][0]-34,p.arms[1][1]-12,-.38*fx,1,()=>{fog(0,-38,64,white,3);color(white);ring(40,0,23,9);metal(-46,-34,51,48);box(-44,-39,88,85,19);color('#633718');oval(0,-32,40,9);color('#326684');glyph('</>',0,7,23)});break;
  case 'juggle':for(let j=0;j<3;j++){const b=a+tau*j/3;orb(250+162*sin(b),179+124*sin(2*b),18,conf[j])}break;
  case 'phones':metal(211,8,270,86,trim);ring(H,Y-5,178,22,PI,2*PI);color(B,6);ring(H,Y-5,181,4,PI,2*PI);
    twice(s=>{metal(H+157*s,Y-20,H+198*s,Y+8,trim);box(H+169*s-26,Y-54,52,124,22);color(A,10);box(H+177*s-3,Y-26,6,71,3)});break;
  case 'vanish':for(const t of [.16,.55]){const k=f(t,.32);c.save();c.globalAlpha=sin(k*PI)*.85;for(let j=0;j<15;j++)clouds(250+(47+113*k)*cos(j*5),260+(70+130*k)*sin(j*5),'#b5c6da');c.restore()}break;
  case 'sneeze':sparks(H,Y+55,f(.43,.25),16);break;
  case 'moon':twice(s=>{metal(210,436,233,474,trim);oval(250+56*s+30*s*sin(4*a),456-21*max(0,s*cos(4*a)),44,18,s*.17*sin(4*a));color(A,7);line(4,250+s*83,478,250+s*117,478)});break;
  case 'corn':at(164,354,-.12,1,()=>{color(white);poly(-42,-42,42,-42,32,45,-32,45);color(red);for(let j=-1;j<=1;j++)box(23*j-6,-40,12,84,2);for(let j=0;j<12;j++)orb(36*cos(4*j),-42+9*sin(7*j),9,gold)});
    {let t=(u*2)%1;c.globalAlpha=1-fraction(t,.74,.93);orb(361-113*t,336-113*sin(PI*t)-79*t,12,gold)}break;
  case 'plane':if(p.flying)break;at(220-283*fx,340-247*fx-42*sin(fx*PI),.37-.18*d,1,()=>{c.scale(-1,1);c.globalAlpha=1-f(.9,.1);color(white,10);const h=54*(1-f(.09,.28));poly(-62,-41,74,-h,-30,43,-61,24);color('#69bcff');poly(-60,25,74,-h,-23,8);color(ink);line(2,-31,40,-22,9,74,-h)});break;
  case 'balloon':{let x=421+17*w,y=56+12*d;color(white);path('M412 '+(249+8*w)+' Q457 174 '+x+' '+y,3);color(red,9);oval(x,y,56,68,.13*w);color('#ffdede');oval(x-26,y-25,8,17,.32)}break;
  case 'ghost':at(H,Y,.07*d,1,()=>{color('#f5fbffd6',8);c.beginPath();c.moveTo(-183,32);c.bezierCurveTo(-190,-192,190,-192,183,32);for(let j=0;j<=32;j++)c.lineTo(194-388*j/32,187+24*cos(j*.79+2*a));c.closePath();c.fill();color(ink);twice(s=>oval(46*s,-4,16,27));oval(0,44,14,18)});break;
  case 'selfie':at(70+13*w,201+12*d,.17,1,()=>{metal(-40,-35,46,38,trim);box(-53,-33,106,69,10);box(-32,-42,51,14,5);color(A);ring(0,1,24,5);color(ink);oval(0,0,19);color(white);oval(-6,-6,6);box(27,-24,17,11,2);shine(35,-18,180,'#ffffff',fx);color('#ffffff');c.globalAlpha=fx*.56;oval(35,-18,41+55*fx)});break;
  case 'bubble':at(H+54+31*fx,Y+34+21*fx,0,.15+fx,()=>{color('#9feaff5c');oval(0,0,47);color('#d3f6ff',9);ring(0,0,47,3);ring(0,0,37,6,3.7,4.4)});break;
  case 'cape':color(gold,8);star(250,350,26,5);break;
  case 'cat':twice(s=>at(H+103*s,Y-88-.11*s*H*.12,.28*s,.06+.94*windowed(u,.025,.975,.14),()=>{metal(-51,-87,38,2);poly(-47,0,0,-91,44,0);color(pink,12);poly(-29,-11,0,-69,27,-11)}));break;
  case 'mic':at(392,274+252*fx,1.4*fx-.18,1,()=>{c.globalAlpha=1-f(.65,.16);metal(-14,0,14,0,trim);box(-12,-19,24,81,8);metal(-26,-47,26,1);oval(0,-22,26);color(ink);for(let j=-2;j<=2;j++)line(2,-19,-22+6*j,19,-22+6*j);color(A,7);box(-11,6,22,5,2)});break;
 }
 c.restore();
}
const fraction=(t,a,b)=>ramp((t-a)/(b-a));
