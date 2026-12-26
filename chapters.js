// Shared chapter navigation and scroll-driven filament field.
(()=>{
 const edition=document.body.dataset.edition,story=edition==='storyline',classic=edition==='archive';
 const root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const el=(tag,cls,parent)=>{const node=document.createElement(tag);node.className=cls;parent.append(node);return node};
 const sections=(story||classic)?[...document.querySelectorAll('main > section,main > #support')]:[];
 const titles=['Introduction','About','Products','Technology','Support','Contact'];
 const num=i=>String(i+1).padStart(2,'0');
 const nav=document.getElementById('menu');
 const menu=story?document.querySelector('#mobile'):null;
 const rail=sections.length?el('div','chapter-rail',document.body):null;
 const local=story?[...nav.querySelectorAll('a[href^="#"]')]:[];
 const links=sections.map((s,i)=>{
  const a=el('a','chapter-link',rail);a.href='#'+s.id;a.title=titles[i];a.setAttribute('aria-label',num(i)+' '+titles[i]);
  if(local[i])local[i].dataset.num=num(i);
  if(i||classic){
   const cap=document.createElement('div');cap.className='cap';
   cap.innerHTML=num(i)+' <i></i> '+titles[i];
   const target=classic?s.firstElementChild:document.querySelector(['','#about .story','#projects','#skills','#support .wrap > div','#contact > div'][i]);
   if(target)target.prepend(cap)
  }
  return a
 });
 if(menu){
  // Place menu links after the toggle in the keyboard tab order.
  menu.after(nav);
  menu.addEventListener('click',()=>requestAnimationFrame(()=>{
   if(menu.getAttribute('aria-expanded')==='true')nav.querySelector('[aria-current]')?.focus({preventScroll:true})
  }));
  nav.addEventListener('click',e=>{const a=e.target.closest('a');if(a?.hash)document.querySelector(a.hash)?.scrollIntoView()});
 }
 // Keep the original preview dialog, assets and focus return.
 if(story){
  document.addEventListener('click',e=>{
   if(!e.target.closest('.preview'))return;
   const dlg=document.querySelector('dialog[aria-labelledby="preview-title"]');
   if(!dlg||dlg.querySelector('.gallery-controls'))return;
   const bar=el('div','gallery-controls',dlg);
   const prev=el('button','',bar),counter=el('span','',bar),next=el('button','',bar);
   prev.textContent='←';next.textContent='→';counter.setAttribute('aria-live','polite');
   prev.setAttribute('aria-label','Previous dashboard');next.setAttribute('aria-label','Next dashboard');
   const buttons=[...document.querySelectorAll('.showcase .preview')];
   function step(dir){
    const i=dlg.querySelector('#preview-title').textContent.includes('Copyit')?0:1;
    const pos=(i+dir+buttons.length)%buttons.length;
    if(dir)buttons[pos].click();
    counter.textContent=num(pos)+' / '+String(buttons.length).padStart(2,'0')
   }
   prev.onclick=()=>step(-1);next.onclick=()=>step(1);
   dlg.addEventListener('keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();step(ev.key==='ArrowLeft'?-1:1)}
   });
   dlg.addEventListener('close',()=>step(0));
   new MutationObserver(()=>step(0)).observe(dlg.querySelector('#preview-title'),{childList:true});
   step(0)
  })
 }
 const canvas=el('canvas','silk-flow',document.body);
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 let w,h,phase=0,prev=0,dirty=true,active=-1,colors,aim=0,x=0,progress=0,scrollPending=true;
 const resize=()=>{
  w=innerWidth;h=innerHeight;
  const d=Math.min(1.55,devicePixelRatio,1800/w);
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);dirty=scrollPending=true
 };
 resize();addEventListener('resize',resize);
 const read=()=>{
  const style=getComputedStyle(root);
  colors=story?['--accent','--accent-3','--accent-2'].map(k=>style.getPropertyValue(k).trim()):['#52ddff','#6988ff','#f895cf'];
  dirty=true
 };
 read();
 new MutationObserver(read).observe(root,{attributes:true,attributeFilter:['class','style']});
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim=e.clientX/w-.5},{passive:true});
 addEventListener('scroll',()=>scrollPending=true,{passive:true});
 const sync=()=>{
  scrollPending=false;
  if(!sections.length)return;
  let i=0;
  sections.forEach((s,n)=>{if(s.getBoundingClientRect().top<=h*.42)i=n});
  if(scrollY+h>=root.scrollHeight-3)i=sections.length-1;
  const s=sections[i].getBoundingClientRect();
  progress=i+Math.max(0,Math.min(1,(h*.42-s.top)/s.height));
  if(active!==i){
   active=i;
   links.forEach((a,j)=>{
    for(const link of [a,local[j]])if(link){
     if(j===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')
    }
   });
   if(story)document.querySelector('.folio span').textContent=num(i);
   document.body.dataset.chapter=i;
  }
  dirty=true
 };
 const moving=()=>!reduce.matches&&(!story||document.getElementById('moving')?.getAttribute('aria-checked')!=='false');
 // Sweep a twisted band through two cubic curves. Each strand has its own
 // cross-section offset so the band folds as the viewer turns the page.
 function paint(){
  ctx.clearRect(0,0,w,h);
  const narrow=w<741,front=active===0&&story;
  const t=phase+progress*1.28+x*.8, wave=Math.sin(t),twist=Math.cos(t*.81);
  let gradient=ctx.createLinearGradient(w*.15,h*.82,w,h*.18);
  gradient.addColorStop(0,colors[0]);gradient.addColorStop(.53,colors[1]);gradient.addColorStop(1,colors[2]);
  ctx.strokeStyle=gradient;
  const center=front?(narrow?.53:.48):.48+.18*wave;
  const rise=front?(narrow?.33:.48):.31*twist;
  const depth=narrow?.58:1;
  for(let i=0;i<=64;i++){
   const a=i/32-1,edge=Math.abs(a),m=Math.sin(a*2.4+t*.6);
   ctx.beginPath();
   ctx.moveTo(-.08*w,h*(center+rise-.1+a*.13));
   ctx.bezierCurveTo(.22*w,h*(center+rise-.27*depth+.16*m),.41*w,h*(center+rise+.28*depth-.17*a),.58*w,h*(center+.05+.08*wave-.059*m));
   ctx.bezierCurveTo(.78*w,h*(center-.46*depth+.1*wave+.32*a),.82*w,h*(center-rise+.33*depth+.23*m),1.12*w,h*(center-rise-.02+.28*a));
   ctx.lineWidth=edge===1?1.55:.72;
   ctx.globalAlpha=edge===1?.9:.18+.45*edge**3+.08*Math.sin(i*.5+t);
   ctx.stroke()
  }
  // A luminous spine, surrounded by flecks in perspective.
  if(story||classic){
   ctx.save();
   ctx.globalCompositeOperation=root.classList.contains('light')?'source-over':'lighter';
   for(const [size,alpha] of [[23,.025],[10,.06],[4,.2],[1.4,.9]]){
    ctx.lineWidth=size;ctx.globalAlpha=alpha;ctx.stroke()
   }
   const cx=w*(narrow?.5:.7),cy=h*(narrow?.25:center);
   const r=Math.min(w,h)*.55;
   for(let j=1;j<100;j++){
    const z=((j*.618+phase*.09+progress*.27)%1)+.12;
    const angle=j*2.4+t*.11;
    const px=cx+Math.cos(angle)*r*.69/z,py=cy+Math.sin(angle)*r*.52/z;
    if(px<0||px>w||py<0||py>h)continue;
    ctx.globalAlpha=Math.min(.7,z*.46);
    ctx.fillStyle=colors[j%3];ctx.beginPath();ctx.arc(px,py,(j%5===0?1.3:.6)/z,0,Math.PI*2);ctx.fill()
   }
   ctx.restore()
  }
  ctx.globalAlpha=1;
 }
 function frame(now){
  if(scrollPending)sync();
  const run=moving()&&(story||classic||edition==='operations'&&!document.querySelector('#login')?.hidden);
  if(dirty||run&&now-prev>40){
   if(run){
    phase+=Math.min(100,now-prev)*.00033;
    x+=((story&&document.getElementById('parallax')?.getAttribute('aria-checked')==='false'?0:aim)-x)*.06
   }
   prev=now;dirty=false;paint()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 if(sections.length){
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('in-frame',entry.isIntersecting&&moving())
  },{rootMargin:'0px 0px -6%'});
  document.querySelectorAll('.cap, .heading h2,.statement,.info h3,#contact h2, .metallic-heading').forEach(n=>observer.observe(n))
 }
})();
