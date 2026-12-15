import {library,groups} from './repertoire.js?v=10';
import {encore} from './gestures.js?v=6';
import {anchors} from './anchors.js?v=6';
import {createDisplay} from './expressions.js';
const $=s=>document.getElementById(s);
export function player(sound,prefs,adjust){
 const bar=$('playbar'),quip=$('quip'),modal=$('reactions'),grid=$('tricks'),search=$('find-act'),total=$('act-total');
 const idle=matchMedia('(pointer:coarse)').matches?'Tap me':'Click me';
 let current=null,idx=-1,stop=null,counts=library.map(()=>0);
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
 const pos=new Map(),thumbs=[],drawn=new Set();
 const miniature=document.createElement('canvas');
 const mimic=createDisplay(miniature,{a:[.31,.84,1],b:[1,.41,.69]});
 function icon(i,u){
  const item=library[i],c=thumbs[i].getContext('2d');
  c.resetTransform();c.clearRect(0,0,168,168);
    const img=pos.get(i);
    if(!img||!img.naturalWidth)return;
    c.drawImage(img,0,0,168,168);mimic(item.id,u*item.seconds,anchors[item.id]);c.drawImage(miniature,0,0,168,168);
 }
 function prepare(i){
   if(drawn.has(i))return;drawn.add(i);
   const entry=library[i],u=.38;
    const img=new Image();pos.set(i,img);img.onload=()=>icon(i,u);img.src='assets/poses/'+entry.id+'.webp';
 }
 const watch=new IntersectionObserver(entries=>entries.forEach(o=>{if(o.isIntersecting)prepare(+o.target.dataset.index)}),{root:grid,rootMargin:'120px'});
 const tiles=library.map((item,i)=>{
   const button=document.createElement('button');button.type='button';button.dataset.index=i;button.dataset.id=item.id;button.title=item.quip;
   const preview=document.createElement('canvas');preview.width=preview.height=168;preview.setAttribute('aria-hidden','true');thumbs.push(preview);
   const name=document.createElement('span');name.textContent=item.label;
   button.append(preview,name);button.onclick=()=>{modal.close();play(i)};
   grid.append(button);watch.observe(button);return button;
 });
 const norm=s=>s.toLowerCase().replace(/[^0-9a-z ]/g,' ').replace(/ +/g,' ').trim();
 function show(){
   const q=norm(search.value);let n=0;
   tiles.forEach((b,i)=>{
    const item=library[i];
    const visible=q?q.split(' ').every(k=>norm(item.label+' '+item.id+' '+groups[item.group]).includes(k)):true;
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
   search.value='';show();modal.showModal();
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
