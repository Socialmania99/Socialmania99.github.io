import {library,groups} from './repertoire.js?v=9';
import {encore} from './gestures.js?v=6';
import {anchors} from './anchors.js?v=6';
import {createDisplay} from './expressions.js';
import {action} from './motion.js?v=9';
import {paint} from './theater.js?v=9';
import {software} from './stage.js?v=9';
const $=s=>document.getElementById(s);
const iconPaths=[
 'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z',
 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
 'M9 18h6m-5 3h4M8 15c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7Z',
 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 14q4 5 8 0M8 9h.5m6.5 0h.5',
 'M4 9l4 4V5a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v8-5a2 2 0 0 1 4 0v8c0 9-10 10-14 5l-4-7q-1-3 2-3Z',
 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.1',
 'M12 20C-9 7 6 0 12 7 18 0 33 7 12 20Zm1-13-3 5 4 1-2 5',
 'M7 5h10q3 0 5 13 0 3-3 1l-4-4H9l-4 4q-3 2-3-1Q4 5 7 5Zm-2 6h5m-2.5-2.5v5m7-2h.4m2.6-2h.4'
];
export function player(sound,prefs,adjust){
 const bar=$('playbar'),quip=$('quip'),modal=$('reactions'),grid=$('tricks'),tabs=$('families'),search=$('find-act'),total=$('act-total');
 const idle=matchMedia('(pointer:coarse)').matches?'Tap me':'Click me';
 let current=null,idx=-1,stop=null,group=0,counts=library.map(()=>0);
 function clear(){
  stop?.();stop=null;current=null;delete bar.dataset.routine;
  $('react').title='Next reaction';$('react').setAttribute('aria-label','Next reaction');
  bar.classList.remove('playing');quip.textContent=prefs.moving?idle:'Play motion';
 }
 function play(i=(idx+1)%library.length,automatic=false){
  if(!automatic&&prefs.demo)adjust('demo',false);
  if(!automatic&&!prefs.moving)adjust('moving',true);
  clear();const item=library[i];if(!item)return;
  idx=i;current={...item,idx:i,automatic,began:performance.now()};
  bar.dataset.routine=item.id;bar.classList.add('playing');
  quip.textContent=counts[i]++%2&&encore[i]?encore[i]:item.quip;
  $('react').title=item.label+' · Next reaction';$('react').setAttribute('aria-label',item.label+'. Next reaction');
  stop=sound.robot(item,automatic);
 }
 function halt(){if(prefs.demo)adjust('demo',false);clear()}
 $('end-act').onclick=()=>{halt();$('react').focus({preventScroll:true})};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current&&!document.querySelector('dialog[open]'))halt()});
 quip.textContent=idle;
 const image=new Image();image.src='aero-parts.webp?v=9';
 const pos=new Map(),thumbs=[],drawn=new Set();
 const miniature=document.createElement('canvas');
 const mimic=createDisplay(miniature,{a:[.31,.84,1],b:[1,.41,.69]});
 function icon(i,u){
  const item=library[i],c=thumbs[i].getContext('2d');
  c.resetTransform();c.clearRect(0,0,168,168);
  if(!item.group){
    const img=pos.get(i);
    if(!img||!img.naturalWidth)return;
    c.drawImage(img,0,0,168,168);mimic(item.id,u*item.seconds,anchors[item.id]);c.drawImage(miniature,0,0,168,168);
  }else if(image.naturalWidth){
    const p=action(item,u*item.seconds);
    const matrix=software(c,image,p);
    c.setTransform(168/500,0,0,168/500,0,0);c.globalCompositeOperation='destination-over';paint(c,p,matrix,undefined,undefined,true);
    c.globalCompositeOperation='source-over';paint(c,p,matrix);
  }
 }
 function prepare(i){
   if(drawn.has(i))return;drawn.add(i);
   const entry=library[i],u=({vanish:.1,spin:.08,compass:.78,off:.21,glitch:.19,knot:.52,bell:.27,plane:.54,shades:.55,blink:.63,double:.44,party:.61,cat:.5,gift:.47,hang:.25,zzz:.13,timer:.07,bonk:.51})[entry.id]??.38;
   if(!entry.group){
    const img=new Image();pos.set(i,img);img.onload=()=>icon(i,u);img.src='assets/poses/'+entry.id+'.webp';
   }else if(image.naturalWidth)icon(i,u);else image.addEventListener('load',()=>icon(i,u),{once:true});
 }
 const watch=new IntersectionObserver(entries=>entries.forEach(o=>{if(o.isIntersecting)prepare(+o.target.dataset.index)}),{root:grid,rootMargin:'120px'});
 const tiles=library.map((item,i)=>{
   const button=document.createElement('button');button.type='button';button.dataset.index=i;button.dataset.id=item.id;button.title=item.quip;
   const preview=document.createElement('canvas');preview.width=preview.height=168;preview.setAttribute('aria-hidden','true');thumbs.push(preview);
   const name=document.createElement('span');name.textContent=item.label;
   button.append(preview,name);button.onclick=()=>{modal.close();play(i)};
   grid.append(button);watch.observe(button);return button;
 });
 const filters=groups.map((title,i)=>{
  const button=document.createElement('button');button.type='button';
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+iconPaths[i]+'"/></svg><span></span><small></small>';
  button.querySelector('span').textContent=title;
  button.querySelector('small').textContent=library.filter(r=>r.group===i).length;
  button.onclick=()=>{group=i;search.value='';show();button.scrollIntoView({block:'nearest',inline:'nearest'})};
  tabs.append(button);return button;
 });
 const norm=s=>s.toLowerCase().replace(/[^0-9a-z ]/g,' ').replace(/ +/g,' ').trim();
 function show(){
   const q=norm(search.value);let n=0;
   filters.forEach((b,i)=>b.setAttribute('aria-pressed',!q&&i===group));
   tiles.forEach((b,i)=>{
    const item=library[i];
    const visible=q?q.split(' ').every(k=>norm(item.label+' '+item.id+' '+groups[item.group]).includes(k)):item.group===group;
    b.hidden=!visible;b.classList.toggle('selected',i===current?.idx);b.setAttribute('aria-pressed',i===current?.idx);
    if(visible)n++;
   });
   total.textContent=n+' of '+library.length;
   $('no-acts').hidden=!!n;grid.scrollTop=0;
 }
 search.oninput=show;
 search.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  e.preventDefault();e.stopPropagation();
  tiles.find(t=>!t.hidden)?.click();
 };
 $('random-act').onclick=()=>{modal.close();play((idx+1+Math.floor(Math.random()*(library.length-(idx<0?0:1))))%library.length)};
 $('react').onclick=()=>play();
 $('pick').onclick=()=>{
   group=current?.group??group;search.value='';show();modal.showModal();
   filters[group].scrollIntoView({block:'nearest',inline:'nearest'});
   if(current)tiles[current.idx].scrollIntoView({block:'nearest'});
 };
 $('mute-loop').onclick=()=>$('robot-audio').click();
 const sync=()=>{const on=$('robot-audio').getAttribute('aria-pressed')==='true';$('mute-loop').textContent=on?'Sound on':'Sound off';$('mute-loop').setAttribute('aria-pressed',on)};
 new MutationObserver(sync).observe($('robot-audio'),{attributes:true,attributeFilter:['aria-pressed']});sync();
 modal.querySelector('.round').onclick=()=>modal.close();
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const box=modal.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
 });
 $('sound-demo').addEventListener('change',()=>{if(current?.automatic){stop?.();stop=sound.robot(current,true)}});
 show();
 return {get current(){return current},play,clear,unlock:sound.unlock};
}
