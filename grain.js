// Render one texture. Track the home coordinates of its samples as they
// separate and rejoin. Pointer movement itself never adds a mark.
export function grainField(canvas,prefs){
  const ctx=canvas.getContext('2d',{alpha:false});
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const seed=tile.getContext('2d'),noise=seed.createImageData(256,256);
  const pixels=new Uint32Array(noise.data.buffer);
  const vx=new Float32Array(65536),vy=new Float32Array(65536);
  for(let i=0;i<pixels.length;i++){
    const level=Math.random()*256|0;
    pixels[i]=0xff000000+level*0x10101;
    vx[i]=(Math.random()-.5)*.38;vy[i]=(Math.random()-.5)*.38;
  }
  seed.putImageData(noise,0,0);
  const base=ctx.createPattern(tile,'repeat');
  let events=[],last=0,shift=0,nextShift=0,dirty=true;
  const dust=document.querySelector('.world');
  function resize(){
    canvas.width=innerWidth;canvas.height=innerHeight;
    events=[];dirty=true;
  }
  addEventListener('resize',resize,{passive:true});resize();
  function scatter(x,y){
    const r=Math.max(1,Math.round(Math.min(169,innerWidth*.32)*prefs.radius/100));
    events=events.filter(p=>Math.hypot(p.x-x,p.y-y)>r*.36).slice(-2);
    const data=ctx.createImageData(2*r,2*r);
    events.push({x:Math.round(x),y:Math.round(y),r,data,buf:new Uint32Array(data.data.buffer),
      start:performance.now(),duration:prefs.settle*1000});
    dirty=true;
  }
  document.addEventListener('click',event=>{
    if(!prefs.scatter||!event.detail||event.button!==0||event.target.closest?.('header,button,a,dialog,input,textarea,select,summary,[role="button"]'))return;
    scatter(event.clientX,event.clientY);
  },{passive:true});
  function frame(time,animate){
    if(animate&&!events.length&&time>=nextShift){
      shift=(shift+1)%256;nextShift=time+130;dirty=true;
    }
    if(!dirty&&(!events.length||time-last<32))return;
    last=time;dirty=false;
    const ox=shift*13&255,oy=shift*31&255;
    ctx.setTransform(1,0,0,1,-ox,-oy);
    ctx.fillStyle=base;ctx.fillRect(ox,oy,canvas.width,canvas.height);
    ctx.resetTransform();
    events=events.filter(e=>time<e.start+e.duration);
    const masks=[],detail=[];
    for(const event of events){
      const {r,x,y,buf,data}=event;
      const t=Math.max(0,(time-event.start)/event.duration);
      const u=Math.min(1,t/.105),fade=Math.max(0,(t-.105)/.895);
      const displacement=(1-(1-u)**3)*(1-fade*fade*(3-2*fade));
      const size=2*r,left=x-r,top=y-r,inv=1/(r*r);
      buf.fill(0xff808080);
      for(let j=0;j<size;j++){
        const dy=j-r,row=((top+oy+j)&255)<<8;
        for(let i=0;i<size;i++){
          const dx=i-r,k=row+((left+ox+i)&255);
          const d=1-(dx*dx+dy*dy)*inv;
          if(d<=0){buf[j*size+i]=pixels[k];continue}
          const band=(((top+oy+j*2)>>4)&255)*256+(((left+ox+i*2)>>4)&255);
          const amount=displacement*d*d;
          const a=Math.round(i+amount*(dx*1.09-dy*.57+(vx[k]+vx[band]*.87)*r));
          const b=Math.round(j+amount*(dy*1.09+dx*.57+(vy[k]+vy[band]*.87)*r));
          if(a<0||b<0||a>=size||b>=size)continue;
          const dest=b*size+a;
          const gain=1+amount*2.9;
          const grey=Math.min(255,Math.max(0,128+((pixels[k]&255)-128)*gain))|0;
          buf[dest]=0xff000000+grey*0x10101;
          if(amount>.52&&grey>199&&a+1<size)buf[dest+1]=buf[dest];
        }
      }
      if(displacement<.46){
        const m=displacement/.46,alpha=m*m*(3-2*m);
        for(let j=0;j<size;j++){
          const row=((top+oy+j)&255)<<8;
          for(let i=0;i<size;i++){
            const origin=pixels[row+((left+ox+i)&255)]&255,n=j*size+i;
            const c=Math.round(origin+((buf[n]&255)-origin)*alpha);
            buf[n]=0xff000000+c*0x10101;
          }
        }
      }
      ctx.putImageData(data,left,top);
      const local='radial-gradient(ellipse '+r+'px '+r+'px at '+x+'px '+y+'px,';
      detail.push(local+'rgba(0,0,0,'+(.68*displacement)+') 0%, rgba(0,0,0,'+(.86*displacement)+') 42%, transparent 97%)');
      const strength=1-displacement*.91*Math.min(1,prefs.grain/100);
      masks.push(local+'rgba(0,0,0,'+strength+') 0%, #000 96%)');
    }
    const active=detail.length>0;
    canvas.classList.toggle('displaced',active);
    canvas.style.maskImage=active?[...detail,'linear-gradient(#0005,#0005)'].join(','):'';
    dust.style.maskImage=masks.join(',');
    dust.style.maskComposite='intersect';
    if(events.length)nextShift=time+230;
  }
  return {frame,scatter,reset(){events=[];dirty=true}};
}
