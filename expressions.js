// The canvas uses the head's projected coordinates for the OLED, then camera
// coordinates for the objects in front of the robot.
export function createDisplay(canvas, lights) {
  const s=canvas.width=canvas.height=900,c=canvas.getContext('2d');
  const {PI,sin,cos,abs,max,min}=Math, tau=PI*2;
  const white='#effcff',rose='#ff7da6',ink='#090d1b';
  let a,b;
  function set(color,glow=0){
    c.fillStyle=c.strokeStyle=c.shadowColor=color;
    c.shadowBlur=glow;
  }
  function gradient(x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((stop,i)=>g.addColorStop(i/(stops.length-1),stop));
    return g;
  }
  function line(w,...p){
    c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.stroke();
  }
  function oval(x,y,r,h=r,tilt=0){
    c.beginPath();c.ellipse(x,y,r,h,tilt,0,tau);c.fill();
  }
  function box(x,y,w,h,r=0){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function curve(x,y,w,h,stroke=5){
    c.lineWidth=stroke;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+h*2,x+w,y);c.stroke();
  }
  function star(x,y,r,n=4){
    c.beginPath();
    for(let j=0;j<n*2;j++){
      const t=PI*j/n,rr=j%2?r*.39:r;
      c.lineTo(x+rr*sin(t),y-rr*cos(t));
    }
    c.closePath();c.fill();
  }
  function heart(x,y,r){
    c.save();c.translate(x,y);c.scale(r,r);
    c.fill(new Path2D('M0 .92C-2 -.42 -.55 -1.48 0 -.53C.55 -1.48 2 -.42 0 .92Z'));c.restore();
  }
  function glyph(txt,x,y,size){
    c.font='bold '+size+'px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y);
  }
  function face(id,t){
    const both=fn=>{fn(-1);fn(1)};
    const beat=sin(t*7);
    set(a,14);
    switch(id){
      case 'funny':
        both(d=>line(10,54*d,-22,32*d,-7,54*d,5));
        set(rose,11);box(-4,19,20,17+4*beat,10);
        set(white,8);curve(0,12,20,9,5);break;
      case 'angry':
        set('#ff5c74',22);
        both(d=>{line(10,62*d,-22,23*d,-4);oval(39*d,-3,10,11)});
        curve(0,28,14,-6);break;
      case 'hungry':
        both(d=>{
          const x=d*42+3*sin(t*3);
          set(a,16);oval(x,-6,17,20);set(ink);oval(x,-3,11,14);
          set(white,7);star(x-3,-8,7);oval(x+4,0,2.5);
        });
        set(rose,13);oval(0,21,13,4+10*abs(sin(t*3)));break;
      case 'code':
        both(d=>line(8,d*26,-21,d*49,-3,d*26,15));
        set(b,14);line(7,10,-29,-9,24);
        set(white,8);if(cos(t*7)>-.25)line(5,53,19,68,19);break;
      case 'music':
        for(let j=-7;j<=7;j++){
          set(j%3===0?b:a,13);
          const h=4+abs(sin(j*7.2+t*6)*cos(j*.7-t*3))*27;
          line(5.8,j*9,-h,j*9,h);
        }break;
      case 'game':{
        const x=(1-2*abs(t%2-1))*53,y=23*sin(t*4.5);
        set('#aecbff66');for(let i=-30;i<31;i+=10)box(-1,i,2,5);
        both(d=>{
          set(d>0?b:a,9);
          const pos=y*(.68+d*x/172);
          line(6,d*61,pos-10,d*61,pos+10);
        });
        set(white,12);oval(x,y,4.8);break;
      }
      case 'love':
        set(rose,20);both(d=>heart(d*41,-8,21+beat*2));
        set(white,11);curve(0,16,14,8);break;
      case 'scan':
        c.save();c.translate(-23,0);c.lineWidth=1.7;
        for(let r=10;r<=34;r+=11){
          c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
        }
        c.rotate(t*3);line(3,0,0,32,0);c.restore();
        set(b,10);oval(-11,11,4);oval(-37,-6,2);
        for(let j=0;j<5;j++){set(j%2?a:white,8);line(3.2,23,j*10-21,47+10*sin(t*5+j),j*10-21)}
        break;
      case 'dance':
        both(d=>{set(d>0?a:b,16);star(d*40,-7,21+beat*2,5)});
        curve(0,15,12,7);break;
      case 'dizzy':
        both(d=>{
          c.save();c.translate(d*40,-6);c.rotate(4*t);
          c.beginPath();c.lineWidth=4.5;
          for(let i=0;i<14;i+=.19)c.lineTo(i*1.4*cos(i),i*1.4*sin(i));c.stroke();c.restore();
        });line(4,-14,23,-7,18,0,23,7,18,14,23);break;
      case 'sleep':
        both(d=>curve(41*d,1,15,7,7));oval(0,20,5,5+3*cos(t*3));break;
      case 'launch':
        if(t<3){glyph(String(3-Math.floor(t)),0,1,62)}
        else both(d=>line(9,d*40-15,3,d*40,-16,d*40+15,3));break;
      case 'wave':
        both(d=>curve(d*40,0,14,-15,10));curve(0,15,14,8);break;
      case 'think':
        both(d=>box(d*38-7+sin(t*2)*9,-26,14,27,7));
        for(let i=-1;i<=1;i++){set(b,10);oval(i*15,24,4.7+2*cos(t*5-i*2))}
    }
  }
  function prop(id,t){
    const beat=sin(t*6.7);
    if(id==='code'){
      c.translate(246,362+2*beat);c.rotate(-.032);
      c.shadowColor='#000a';c.shadowBlur=25;c.shadowOffsetY=9;
      c.fillStyle=gradient(-94,-45,80,43,white,'#8e98ad','#404555','#dfe2f0');box(-85,-52,170,101,9);
      c.shadowOffsetY=0;set('#151829');box(-83,-50,166,97,8);
      c.fillStyle=gradient(-71,-49,67,41,'#323747',ink,'#1d2334');box(-80,-47,160,92,6);
      for(let j=0;j<3;j++){set([rose,b,a][j]);oval(j*7-69,-38,2)}
      for(let j=0;j<6;j++){
        let x=-68+[0,12,24,24,12,0][j],y=-25+j*11;
        for(let i=0;i<3;i++){
          const width=11+(i*15+j*5)%22;
          if(j===5&&i*3>t*9%10)break;
          set([a,white,b][(i+j)%3],5);box(x,y,width,4,2);x+=width+5;
        }
        if(j===5){set(white,6);box(x,y-2,2.5,8)}
      }
      c.shadowBlur=0;c.fillStyle=gradient(0,44,0,56,white,'#a0abbd','#4a5060');box(-97,44,194,12,[3,3,12,12]);
      set('#575e6d');box(-14,44,28,4,3);
    }
    if(id==='game'){
      c.translate(246,361+beat*4);c.rotate(beat*.09);
      const pad=new Path2D('M-80 -9 Q-75 -44 -42 -36 Q0 -29 42 -36 Q75 -44 80 -9 L90 25 C95 55 68 60 49 37 L34 18 H-34 L-49 37 C-68 60 -95 55 -90 25 Z');
      c.shadowColor='#000b';c.shadowBlur=17;c.shadowOffsetY=8;
      c.fillStyle=gradient(0,-38,0,56,white,'#959fb1','#464c5e');c.fill(pad);
      c.shadowOffsetY=0;set(ink);c.translate(0,-5);c.scale(.966,.966);c.fill(pad);
      set(a,6);line(3,-18,-24,18,-24);
      set('#d4ddee');line(9,-65,-6,-40,-6);line(9,-52,-18,-52,6);
      for(let j=0;j<4;j++){
        set([a,white,rose,b][j],Math.floor(t*7)%4===j?20:0);
        oval(52+sin(j*PI/2)*13,-6+cos(j*PI/2)*13,5);
      }
      for(const d of [-1,1]){set('#434c63');oval(d*24,4,12);set('#1b2030');oval(d*24+3*beat,3,9)}
    }
    if(id==='hungry'){
      const bite=(1-cos(3*t))*.5;
      c.translate(249-31*bite,351-70*bite);c.rotate(.13*sin(t*3));
      c.save();
      const holes=new Path2D();holes.rect(-64,-64,128,128);
      for(let j=0;j<min(3,Math.round(t*.48));j++){
        const u=[-.48,.49,1.47][j],x=51*sin(u),y=-51*cos(u);
        holes.moveTo(x+22,y);holes.arc(x,y,22,0,tau);
      }
      c.clip(holes,'evenodd');set('#56311f',14);oval(0,4,52);
      c.fillStyle=gradient(-32,-49,20,45,'#fff0cb','#dfb37b','#aa7852');oval(0,0,51);
      for(let j=0;j<27;j++){
        const r=Math.sqrt(j)*8;
        set(j%2?'#613d2b':'#976443');oval(cos(j*2.4)*r,sin(j*2.4)*r,j%2?5.5:2.4,j%2?5:2);
      }c.restore();
    }
    if(id==='launch'&&t>=3){
      c.fillStyle=gradient(0,401,0,500,white,a,'#81afff00');
      for(let j=-1;j<2;j++)oval(248+j*17,430,14,42+beat*7);
    }
    for(let j=0;j<3;j++){
      const u=(t*.58+j/3)%1;
      c.save();c.globalAlpha=sin(u*PI);
      c.translate(420+24*sin(u*6+j),289-213*u);
      set(j%2?a:b,11);
      if(id==='music'){
        c.rotate(.09+u*.3);line(5,0,0,0,-30,19,-36,19,-7);
        oval(-5,0,9,6,-.4);oval(14,-7,9,6,-.4);
      }
      if(id==='sleep')glyph('Z',0,0,23+u*17);
      if(id==='love'){set(rose,14);heart(0,0,11+u*9)}
      if(id==='wave'||id==='dance')star(0,0,14+6*sin(t*6));
      if(id==='angry'){set('#ff7090',9);line(5,-14,-14,1,-6,-9,3,10,14)}
      c.restore();
    }
  }
  const glow=rgb=>'rgb('+rgb.map(k=>Math.round((k*.82+.18)*255)).join(',')+')';
  return function draw(id,t,matrix){
    c.resetTransform();c.clearRect(0,0,s,s);
    if(!id)return;
    if(id==='launch')t%=6.2;
    if(id==='hungry')t%=2*Math.PI;
    a=glow(lights.a);b=glow(lights.b);
    c.save();c.lineCap=c.lineJoin='round';
    c.setTransform(...matrix.map((v,i)=>s*v/(i<4?100:1)));
    face(id,t);c.restore();
    c.save();c.setTransform(s/500,0,0,s/500,0,0);c.lineCap=c.lineJoin='round';
    prop(id,t);c.restore();
  };
}

