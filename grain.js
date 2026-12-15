// One film texture. Pressure and pointer motion bend the texture's sampling
// coordinates, so the same grains return home when the disturbances decay.
export function grainField(canvas,prefs){
  const ctx=canvas.getContext('2d'), tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const seed=tile.getContext('2d'), noise=seed.createImageData(256,256);
  const samples=new Uint8Array(65536);
  for(let i=0;i<samples.length;i++){
    const v=Math.random()*256|0;
    samples[i]=noise.data[i*4]=noise.data[i*4+1]=noise.data[i*4+2]=v;
    noise.data[i*4+3]=85; // one third of the film's available contrast at rest
  }
  seed.putImageData(noise,0,0);
  const base=ctx.createPattern(tile,'repeat');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const skip='header,button,a,dialog,input,textarea,select,summary,label,form,[role="button"],[contenteditable],#tour-tip,#flight,#playbar';
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>t*t*(3-2*t);
  const cell=8;
  let clicks=[],hover=null,last=0,shift=0,nextShift=0,dirty=true,ambient=true;
  let active=[],ox=0,oy=0,step=16;
  const enabled=()=>prefs.scatter&&prefs.grain>0;
  const canvasPoint=e=>!e.target.closest?.(skip)&&e.clientX>=0&&e.clientY>=0;
  function reset(){clicks=[];hover=null;dirty=true}
  function resize(){
    canvas.width=innerWidth;canvas.height=innerHeight;
    active=[];reset();
  }
  function scatter(x,y){
    if(!enabled())return;
    const now=performance.now();
    const quiet=reduce.matches;
    const spread=Math.min(420,innerWidth*.50,innerHeight*.51);
    const r=spread*prefs.radius/100*(quiet ? .45 : 1);
    // Successive nearby presses reinforce each other without an unbounded queue.
    let force=quiet ? .38 : 1;
    for(const old of clicks){
      if(now-old.start<700 && Math.hypot(old.x-x,old.y-y)<r*.28)force=Math.min(1.28,force*1.15);
    }
    clicks=clicks.filter(o=>now-o.start>140||Math.hypot(o.x-x,o.y-y)>r*.09).slice(-2);
    clicks.push({x,y,r:r*Math.sqrt(force),force,start:now,quiet,duration:prefs.settle*1000});
    dirty=true;
  }
  addEventListener('resize',resize,{passive:true});resize();
  document.addEventListener('visibilitychange',reset);
  reduce.addEventListener('change',reset);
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
  function area(x,y,r,strength,turn,dx,dy,hovering){
    const l=Math.max(0,Math.floor((x-r)/cell)*cell),t=Math.max(0,Math.floor((y-r)/cell)*cell);
    const w=Math.min(canvas.width,Math.ceil((x+r)/cell)*cell)-l;
    const h=Math.min(canvas.height,Math.ceil((y+r)/cell)*cell)-t;
    return {l,t,w,h,x,y,r,strength,turn,dx,dy,hovering};
  }
  function forces(now,dt){
    const result=[];
    if(!enabled()){hover=null;clicks=[];return result}
    clicks=clicks.filter(o=>now-o.start<o.duration);
    for(const o of clicks){
      const age=Math.max(0,now-o.start),life=age/o.duration;
      const advance=clamp(age/Math.min(1550,o.duration*.42));
      const reach=o.quiet?1:.115+.885*(1-(1-advance)**2.6);
      const energy=(o.quiet?smooth(clamp(age/250)):.45+.55*smooth(clamp(age/155)))*
        (1-smooth(clamp((life-.21)/.79)))*o.force;
      result.push(area(o.x,o.y,o.r*reach,energy,.085+.108*Math.sin(life*4.3),0,0,false));
    }
    if(hover){
      const m=hover,age=Math.max(0,now-m.seen);
      if(reduce.matches||age>=720){hover=null;return result}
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
      result.push(area(m.px,m.py,radius,amount,.09,m.vx*tilt,m.vy*tilt,true));
    }
    return result;
  }
  // Combine intersecting patches before rendering so one click cannot erase another.
  function regions(list){
    const boxes=[];
    for(const a of list){
      let {l,t,w,h}=a;
      if(w<=0||h<=0)continue;
      let r=l+w,b=t+h;
      for(let i=0;i<boxes.length;){
        const other=boxes[i];
        if(other.r<l||r<other.l||other.b<t||b<other.t){i++;continue}
        l=Math.min(l,other.l);t=Math.min(t,other.t);
        r=Math.max(r,other.r);b=Math.max(b,other.b);boxes.splice(i,1);i=0;
      }
      boxes.push({l,t,r,b});
    }
    return boxes;
  }
  function restore({l,t,r,b}){
    ctx.clearRect(l,t,r-l,b-t);
    ctx.setTransform(1,0,0,1,-ox,-oy);
    ctx.fillStyle=base;
    ctx.fillRect(l+ox,t+oy,r-l,b-t);
    ctx.resetTransform();
  }
  // Evaluate pressure on a coarse grid. Interpolate the displacement (not
  // the noise) at pixel resolution, preserving the grain's fine structure.
  const side=192,patch=ctx.createImageData(side,side),rgba=patch.data;
  const pitch=side/cell+1,grid=new Float32Array(pitch*pitch*4);
  function draw(x0,y0,w,h,list){
    const cols=Math.ceil(w/cell),rows=Math.ceil(h/cell);
    for(let j=0;j<=rows;j++){
      const y=y0+j*cell;
      for(let i=0;i<=cols;i++){
        const x=x0+i*cell;
        let dx=0,dy=0,alpha=85,boost=0,total=0;
        // Smoothly varying turbulence instead of a geometric ripple outline.
        const angle=x*.033+y*.017;
        const curl=Math.sin(angle)*Math.cos(y*.043-x*.012);
        const sweep=Math.cos(x*.019-y*.036)*Math.sin(y*.021+x*.056);
        for(const f of list){
          const rx=x-f.x,ry=y-f.y;
          const d2=(rx*rx+ry*ry)/(f.r*f.r);
          if(d2>=1)continue;
          const d=Math.sqrt(d2);
          const edge=smooth(clamp((1-d)*2.22));
          const a=f.strength*edge;total+=a;
          const crest=smooth(clamp((d+.065*sweep)*2.15));
          const radial=a*(f.hovering ? .37 : .49)*(1+.028*sweep);
          const twist=a*(f.turn+.021*curl);
          const eddy=Math.min(4.6,f.r*.018)*a*crest;
          dx+=rx*radial-ry*twist+f.dx*a+eddy*curl;
          dy+=ry*radial+rx*twist+f.dy*a+eddy*sweep;
          alpha+=a*((f.hovering ? -65 : -87)+crest*(f.hovering ? 197 : 202)+16*curl);
          boost+=a*crest*(.79+.15*sweep);
        }
        const k=(j*pitch+i)*4;
        // Keep overlapping clicks fluid and preserve the fine texture at high pressure.
        const scale=1/(1+.76*Math.max(0,total-1));
        grid[k]=dx*scale;grid[k+1]=dy*scale;
        grid[k+2]=Math.max(8,Math.min(218,alpha));
        grid[k+3]=1+Math.min(.92,boost);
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
          const value=128+(v0*(1-ty)+v1*ty-128)*g;
          rgba[n++]=value;rgba[n++]=value;rgba[n++]=value;rgba[n++]=a;
          u+=du;v+=dv;a+=da;g+=dg;
        }
      }
    }
    ctx.putImageData(patch,x0,y0,0,0,w,h);
  }
  function frame(now,animate){
    ambient=animate;
    if(!dirty&&now-last<step)return;
    const dt=Math.min(65,Math.max(1,now-last));
    const fields=forces(now,dt);
    const drift=ambient&&!fields.length&&now>=nextShift;
    if(!dirty&&!fields.length&&!active.length&&!drift)return;
    const started=performance.now();
    last=now;
    if(drift){shift=(shift+1)&255;ox=shift*13&255;oy=shift*31&255;nextShift=now+130}
    const next=regions(fields);
    if(drift||dirty)restore({l:0,t:0,r:canvas.width,b:canvas.height});
    else for(const old of active){
      if(!next.some(n=>n.l<=old.l && n.t<=old.t && n.r>=old.r && n.b>=old.b))restore(old);
    }
    dirty=false;
    active=next;
    canvas.classList.toggle('displaced',!!active.length);
    for(const {l,t,r,b} of active){
      for(let y=t;y<b;y+=side)for(let x=l;x<r;x+=side){
        const w=Math.min(side,r-x),h=Math.min(side,b-y);
        if(fields.some(f=>x<f.l+f.w&&x+w>f.l&&y<f.t+f.h&&y+h>f.t))draw(x,y,w,h,fields);
        else restore({l:x,t:y,r:x+w,b:y+h});
      }
    }
    if(active.length)nextShift=now+235;
    step=performance.now()-started>13?32:16;
  }
  return {frame,scatter,reset};
}
