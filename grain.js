// The original click simulation owns the disturbed area. A separate pointer
// sampler bends the same grain texture as the mouse passes over the page.
export function grainField(canvas,prefs){
  const ctx=canvas.getContext('2d');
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

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const skip='header,button,a,dialog,input,textarea,select,summary,label,form,[role="button"],[contenteditable],#tour-tip,#flight,#playbar';
  const enabled=()=>prefs.scatter&&prefs.grain>0;
  const canvasPoint=e=>!e.target.closest?.(skip)&&e.clientX>=0&&e.clientY>=0;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>t*t*(3-2*t);
  let hover=null;
  function reset(){events=[];hover=null;dirty=true}
  function resize(){canvas.width=innerWidth;canvas.height=innerHeight;reset()}
  addEventListener('resize',resize,{passive:true});resize();
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);

  function scatter(x,y){
    if(!enabled())return;
    hover=null;
    const r=Math.max(1,Math.round(Math.min(169,innerWidth*.32)*prefs.radius/100*(reduce.matches ? .45 : 1)));
    events=events.filter(p=>Math.hypot(p.x-x,p.y-y)>r*.36).slice(-2);
    const data=ctx.createImageData(2*r,2*r);
    events.push({x:Math.round(x),y:Math.round(y),r,data,buf:new Uint32Array(data.data.buffer),
      start:performance.now(),duration:prefs.settle*1000});
    dirty=true;
  }
  document.addEventListener('click',e=>{
    if(e.detail>0 && e.button===0 && canvasPoint(e) && !window.getSelection()?.toString())scatter(e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(!enabled()||reduce.matches||e.pointerType==='touch'||e.buttons||!canvasPoint(e))return;
    const x=e.clientX,y=e.clientY,now=performance.now();
    if(!hover||now-hover.seen>310){
      hover={x,y,px:x,py:y,vx:0,vy:0,speed:.15,seen:now,level:0};
    }else{
      hover.x=x;hover.y=y;hover.seen=now;
    }
  },{passive:true});
  function release(){
    if(hover)hover.seen=Math.min(hover.seen,performance.now()-140);
  }
  document.documentElement.addEventListener('pointerleave',release);
  window.addEventListener('blur',release);

  function pointer(now,dt){
    if(!hover)return null;
    const m=hover,age=Math.max(0,now-m.seen);
    if(reduce.matches||age>=720||!enabled()){hover=null;return null}
    // Use a single velocity-sensitive brush, with no trail or cursor overlay.
    const follow=1-Math.exp(-dt/34),damp=1-Math.exp(-dt/78);
    const vx=(m.x-m.px)*follow,vy=(m.y-m.py)*follow;
    m.px+=vx;m.py+=vy;
    m.vx+=(vx/dt-m.vx)*damp;m.vy+=(vy/dt-m.vy)*damp;
    m.speed=clamp(Math.hypot(m.vx,m.vy)*.91);
    m.level+=(1-m.level)*follow;
    const amount=m.level*(.60+.3*m.speed)*(1-smooth(clamp((age-52)/668)));
    const radius=Math.min(158,innerWidth*.26)*(1+.24*m.speed)*Math.sqrt(prefs.radius/100);
    const tilt=radius*.28/(1+Math.hypot(m.vx,m.vy));
    return {x:m.px,y:m.py,r:radius,strength:amount,dx:m.vx*tilt,dy:m.vy*tilt};
  }
  const cell=8;
  const samples=Uint8Array.from(pixels,n=>n&255);
  function paintHover(f,ox,oy,clicking){
    const left=Math.max(0,Math.floor((f.x-f.r)/cell)*cell);
    const top=Math.max(0,Math.floor((f.y-f.r)/cell)*cell);
    const right=Math.min(canvas.width,Math.ceil((f.x+f.r)/cell)*cell);
    const bottom=Math.min(canvas.height,Math.ceil((f.y+f.r)/cell)*cell);
    for(let y=top;y<bottom;y+=side)for(let x=left;x<right;x+=side){
      draw(x,y,Math.min(side,right-x),Math.min(side,bottom-y),f,ox,oy,clicking);
    }
  }
  // Evaluate pressure on a coarse grid. Interpolate the displacement (not
  // the noise) at pixel resolution, preserving the grain's fine structure.
  const side=192,patch=ctx.createImageData(side,side),rgba=patch.data;
  const pitch=side/cell+1,grid=new Float32Array(pitch*pitch*4);
  function draw(x0,y0,w,h,f,ox,oy,clicking){
    const cols=Math.ceil(w/cell),rows=Math.ceil(h/cell);
    for(let j=0;j<=rows;j++){
      const y=y0+j*cell;
      for(let i=0;i<=cols;i++){
        const x=x0+i*cell;
        const rx=x-f.x,ry=y-f.y,k=(j*pitch+i)*4;
        const d=Math.hypot(rx,ry)/f.r;
        if(d>=1){
          grid[k]=grid[k+1]=0;grid[k+2]=85;grid[k+3]=1;
          continue;
        }
        const curl=Math.sin(x*.033+y*.017)*Math.cos(y*.043-x*.012);
        const sweep=Math.cos(x*.019-y*.036)*Math.sin(y*.021+x*.056);
        const a=f.strength*smooth(clamp((1-d)*2.22));
        const crest=smooth(clamp((d+.065*sweep)*2.15));
        const radial=a*.37*(1+.028*sweep),twist=a*(.09+.021*curl);
        const eddy=Math.min(4.6,f.r*.018)*a*crest;
        grid[k]=rx*radial-ry*twist+f.dx*a+eddy*curl;
        grid[k+1]=ry*radial+rx*twist+f.dy*a+eddy*sweep;
        grid[k+2]=Math.max(8,Math.min(218,85+a*(-65+crest*197+16*curl)));
        grid[k+3]=1+Math.min(.92,a*crest*(.79+.15*sweep));
      }
    }
    for(let j=0;j<h;j++){
      const y=y0+j+oy,py=(j%cell)/cell;
      let k=Math.floor(j/cell)*pitch*4,n=j*side*4;
      let u=grid[k]*(1-py)+grid[k+pitch*4]*py;
      let v=grid[k+1]*(1-py)+grid[k+pitch*4+1]*py;
      let a=grid[k+2]*(1-py)+grid[k+pitch*4+2]*py;
      let g=grid[k+3]*(1-py)+grid[k+pitch*4+3]*py;
      for(let i=0;i<w;i+=cell){
        k+=4;
        const du=(grid[k]*(1-py)+grid[k+pitch*4]*py-u)/cell;
        const dv=(grid[k+1]*(1-py)+grid[k+pitch*4+1]*py-v)/cell;
        const da=(grid[k+2]*(1-py)+grid[k+pitch*4+2]*py-a)/cell;
        const dg=(grid[k+3]*(1-py)+grid[k+pitch*4+3]*py-g)/cell;
        const end=Math.min(i+cell,w);
        for(let x=i;x<end;x++){
          // Subpixel sampling keeps slow motion smooth all the way back to rest.
          const sx=x+x0+ox-u,sy=y-v,ix=Math.floor(sx),iy=Math.floor(sy);
          const left=ix&255,right=(ix+1)&255,top=(iy&255)<<8,bottom=((iy+1)&255)<<8;
          const tx=sx-ix,ty=sy-iy;
          const v0=samples[top+left]*(1-tx)+samples[top+right]*tx;
          const v1=samples[bottom+left]*(1-tx)+samples[bottom+right]*tx;
          const value=128+(v0*(1-ty)+v1*ty-128)*g*(clicking ? a/85 : 1);
          rgba[n++]=value;rgba[n++]=value;rgba[n++]=value;rgba[n++]=clicking ? 255 : a;
          u+=du;v+=dv;a+=da;g+=dg;
        }
      }
    }
    ctx.putImageData(patch,x0,y0,0,0,w,h);
  }

  function frame(time,animate){
    if(!dirty&&time-last<(events.length ? 32 : 16))return;
    if(animate&&!events.length&&!hover&&time>=nextShift){
      shift=(shift+1)%256;nextShift=time+130;dirty=true;
    }
    if(!dirty&&!events.length&&!hover)return;
    const brush=pointer(time,Math.min(65,Math.max(1,time-last)));
    last=time;dirty=false;
    events=events.filter(e=>time<e.start+e.duration);
    const ox=shift*13&255,oy=shift*31&255;
    // The click mask sets contrast across the film. Hover alone uses per-pixel alpha.
    const soft=!!brush&&!events.length;
    if(soft){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.globalAlpha=1/3}
    ctx.setTransform(1,0,0,1,-ox,-oy);
    ctx.fillStyle=base;ctx.fillRect(ox,oy,canvas.width,canvas.height);
    ctx.resetTransform();
    if(soft)ctx.globalAlpha=1;
    if(brush)paintHover(brush,ox,oy,events.length>0);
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
    canvas.classList.toggle('displaced',active||!!brush);
    canvas.style.maskImage=active?[...detail,'linear-gradient(#0005,#0005)'].join(','):'';
    dust.style.maskImage=masks.join(',');
    dust.style.maskComposite='intersect';
    if(events.length||brush)nextShift=time+230;
  }
  return {frame,scatter,reset};
}
