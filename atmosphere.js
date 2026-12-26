import {prefs} from './customize.js?v=6';
import { grainField } from './grain.js?v=8';
// Colour stops are shared by the field, UI, and the robot's two light sources.
const palettes = {
  Prism:  ['#61e6ff','#85a4ff','#ff8bc4','#bfeaff'],
  Arctic: ['#6de6ff','#5e9eff','#effbff','#85d2ff'],
  Cherry: ['#ff91b7','#ff6588','#ffd4ee','#ffb7c2'],
  Chrome: ['#f3f6fa','#acb4c2','#f0f2f6','#acb2be'],
  Lagoon: ['#53e5fa','#3491fb','#bfefff','#4ccfff'],
  Petal: ['#fff4fd','#f1a9c5','#ff608e','#ffbacc'],
  Cobalt: ['#598aff','#c3d1ff','#397fff','#8cbcff'],
  Candy: ['#fc6c9f','#fff1f5','#57dffb','#91ceff']
};
const defaults=['#5ddcff','#86a9ff','#ff79a8'];
const rgb = color => color.match(/../g).map(c=>parseInt(c,16));
const mix = (a,b,t) => a.map((v,k)=>v+(b[k]-v)*t);
const paint = a => 'rgb('+a.map(Math.round).join(' ')+')';
const smooth = v => v*v*(3-2*v);
const clamp = a => Math.min(1,Math.max(0,a));
const bell = x => 1/(1+x*x);

export function createAtmosphere(reduced){
  const $=sel=>document.querySelector(sel);
  const root=document.documentElement;
  const flow=$('#flow'),ctx=flow.getContext('2d',{alpha:false}),back=$('.atmosphere');
  const lightMap=$('#light-map'),trigger=$('#colors'),panel=$('#color-panel');
  const cycle=$('#cycle'),texture=$('#texture'),choices=$('#choices');
  const settings={name:'Prism',custom:defaults.slice(),cycle:!reduced.matches,texture:!reduced.matches,phase:0};
  const store='socialmania-look-v2';
  try{
    const previous=JSON.parse(localStorage.getItem(store));
    if(previous&&(Object.hasOwn(palettes,previous.name)||previous.name==='Custom')){
      if(Array.isArray(previous.custom)&&previous.custom.length===3&&previous.custom.every(c=>/^#[a-f0-9]{6}$/i.test(c)))settings.custom=previous.custom;
      settings.name=previous.name;
      settings.cycle=!!previous.cycle&&!reduced.matches;
      settings.texture=!!previous.texture&&!reduced.matches;
      if(!settings.cycle&&Number.isFinite(previous.phase))settings.phase=previous.phase;
    }
  }catch{}
  const save=()=>{try{localStorage.setItem(store,JSON.stringify(settings))}catch{}};
  let stamps,colors,lastPaint=-1000,lastTime=0,lastFlow=0,phase=0,blending=0,from;
  let w,h,buffer,needsPaint=true,offset=0,view=0;
  const grains=grainField($('.film'),prefs);
  const order=['Prism','Cherry','Arctic','Petal','Cobalt','Candy','Chrome','Lagoon'];
  let deadline=performance.now()+20000,lastCount=0;
  function nextName(){return order[(order.indexOf(settings.name)+1)%order.length]}
  function countdown(now){
    if(prefs['auto-theme']&&now>=deadline){
      const n=Math.floor((now-deadline)/20000)+1;
      choose(order[(order.indexOf(settings.name)+n)%order.length],false,true);
      deadline+=n*20000;
    }
    if(!panel.hidden&&now-lastCount>80){
      const left=clamp((deadline-now)/20000);
      $('.time-bar i').style.transform='scaleX('+(prefs['auto-theme']?1-left:0)+')';
      const text=prefs['auto-theme']?'Next up · '+nextName()+' in '+Math.ceil(left*20)+'s':'Holding '+settings.name;
      if($('#next-color').textContent!==text)$('#next-color').textContent=text;
      lastCount=now;
    }
  }
  const lighting={a:[0,1,1],b:[1,0,1],scroll(y){
    view=y;const fade=smooth(clamp(y*1.26));back.style.opacity=(1-.8*fade).toFixed(3);root.style.setProperty('--film-depth',1-.61*fade);
    back.style.setProperty('--shift',(!prefs.parallax?0:y*4).toFixed(2)+'%');
  }};
  function updateColors(){
    settings.phase=(settings.phase%stamps.length+stamps.length)%stamps.length;
    const index=Math.floor(settings.phase);
    const t=smooth(settings.phase-index);
    const hue=j=>mix(stamps[(index+j)%stamps.length],stamps[(index+j+1)%stamps.length],t);
    colors=[hue(0),hue(2),hue(1)];
    if(blending>0)colors=colors.map((v,i)=>mix(v,from[i],smooth(blending)));
    const [a,b,c]=colors;
    lighting.a=a.map(n=>n/255);lighting.b=b.map(n=>n/255);
    const readable=x=>x[0]*.2126+x[1]*.7152+x[2]*.0722<133?mix(x,[255,255,255],.56):x;
    root.style.setProperty('--accent',paint(readable(a)));
    root.style.setProperty('--accent-2',paint(readable(b)));
    root.style.setProperty('--accent-3',paint(readable(c)));
    // Pre-rendered angles encode the same lights in cyan and magenta.
    // Preserve the neutral axis so the shell and deep black visor stay neutral.
    const map=[];
    for(let i=0;i<3;i++){
      const p=lighting.a[i],q=lighting.b[i];
      map.push(1-p,1-q,p+q-1,0,0);
    }
    lightMap.setAttribute('values',map.join(' ')+' 0 0 0 1 0');
    needsPaint=true;
  }
  function choose(name,first=false,automatic=false){
    if(!automatic)deadline=performance.now()+20000;
    $('#current-color').textContent=name;
    if(!first){
      from=colors;blending=reduced.matches?0:1;
      settings.name=name;settings.phase=0;save();
    }
    stamps=(name==='Custom'?settings.custom:palettes[name]).map(s=>rgb(s.slice(1)));
    $('#use-custom').setAttribute('aria-pressed',name==='Custom');
    for(const el of choices.children)el.setAttribute('aria-pressed',el.textContent===name);
    trigger.title='Customize · '+name;
    updateColors();
  }
  for(const [name,stops] of Object.entries(palettes)){
    const button=document.createElement('button');
    button.type='button';button.textContent=name;
    button.style.setProperty('--stripe','linear-gradient(105deg,'+stops.slice(0,3).join(',')+')');
    button.onclick=()=>choose(name);
    choices.append(button);
  }
  const inputs=Array.from(panel.querySelectorAll('input[type=color]'));
  function showMix(){
    inputs.forEach((el,i)=>{el.value=settings.custom[i];el.parentElement.style.background=el.value});
  }
  function custom(){
    settings.cycle=false;choose('Custom');showMix();apply();
  }
  inputs.forEach((el,i)=>el.oninput=()=>{
    settings.custom[i]=el.value;custom();blending=0;updateColors();
  });
  $('#use-custom').onclick=custom;
  $('#reset-mix').onclick=()=>{settings.custom=defaults.slice();custom()};
  showMix();choose(settings.name,true);
  function apply(){
    cycle.setAttribute('aria-checked',settings.cycle);
    texture.setAttribute('aria-checked',settings.texture);
    root.classList.toggle('stationary',!settings.texture);
    if(!prefs.scatter||!prefs.grain)grains.reset();
    $('#try-grain').disabled=!prefs.scatter||!prefs.grain;
    needsPaint=true;
  }
  apply();
  for(const [button,key] of [[cycle,'cycle'],[texture,'texture']]){
    button.onclick=()=>{
      settings[key]=!settings[key];apply();save();
    };
  }
  lighting.reset=()=>{Object.assign(settings,{cycle:!reduced.matches,texture:!reduced.matches,custom:defaults.slice(),phase:0});showMix();choose('Prism');apply()};
  lighting.close=()=>openPanel(false,true);
  lighting.update=k=>{if(k==='auto-theme')deadline=performance.now()+20000;apply();lastCount=0};
  $('#try-grain').onclick=()=>{
    openPanel(false,true);
    grains.scatter(innerWidth*.48,innerHeight*.46);
  };
  $('#nav-customize').onclick=()=>{openPanel(true);trigger.focus({preventScroll:true})};
  function openPanel(flag,focus=false){
    trigger.setAttribute('aria-expanded',flag);
    panel.hidden=!flag;
    if(focus)trigger.focus({preventScroll:true});
  }
  trigger.onclick=()=>openPanel(panel.hidden);
  $('#close-colors').onclick=()=>openPanel(false,true);
  document.addEventListener('pointerdown',event=>{
    if(!panel.hidden&&!event.target.closest('.color-control'))openPanel(false);
  });
  document.addEventListener('focusin',event=>{
    if(!panel.hidden&&!event.target.closest('.color-control'))openPanel(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden)openPanel(false,true);
  });

  // Low frequency shapes move smoothly while a fine, independent grain
  // texture travels over them. The field needs only a small color buffer.
  function size(){
    const aspect=innerWidth/innerHeight;
    w=Math.round(Math.min(340,Math.max(130,230*aspect)));
    h=Math.min(302,Math.max(100,Math.round(w/aspect)));
    flow.width=w;flow.height=h;
    buffer=ctx.createImageData(w,h);needsPaint=true;
  }
  size();window.addEventListener('resize',size,{passive:true});
  function field(t){
    const pixels=buffer.data;
    const [left,right,center]=colors;
    const mobile=w/h<.86;
    const pulse=Math.cos(t*.73),tide=Math.sin(t*.83),bend=Math.cos(t*1.07);
    const light=root.classList.contains('light');
    for(let i=0;i<w;i++){
      const x=i/(w-1);
      const u=x+.034*Math.cos(t+x*5);
      const crest=(mobile ? .997 : 1.071)-Math.pow(Math.max(0,u),2.1)*(mobile ? .48 : .8)
        +.069*Math.sin(u*7.2-t)+.045*Math.sin(u*11+t*.67)+.03*tide;
      const width=.093+.035*Math.cos(u*6.3+t*.65);
      const hue=smooth(clamp(.49+.46*Math.sin(x*5.6-1.45+.78*tide)));
      const l0=mix(left,center,hue),l1=mix(center,right,hue);
      const high=.69+.28*Math.sin(u*7.43+t*.56);
      const intensity=(.24+.82*smooth(clamp(x*1.5)))*high;
      const glowX=bell((x-.75-.10*bend)*3.15);
      const grainX=bell((u-.24-.14*tide)*3.2);
      const ripple=Math.cos(7*x+t);
      for(let j=0;j<h;j++){
        const y=j/(h-1),k=(j*w+i)*4;
        const d=y-crest+.038*Math.sin(7*y+4*x+t*.47)+.029*ripple;
        const band=bell(d/width)*.55+bell((d-.048)/.25)*.27;
        const shadow=bell((d+.127+.044*pulse)/.066);
        const second=bell((d+.23-.11*ripple)/.117);
        const strength=(band*(1-.56*shadow)+.24*second)*intensity;
        const soft=glowX*bell((y-.48-.15*pulse)*4.65);
        const wave=clamp(.58+.48*Math.sin(3.5*x-3.2*y+.93*pulse));
        const outer=.072*grainX*bell((y-.94-.08*bend)*10.1);
        const zone=mobile?smooth(clamp((y-.31)*3.1)):.23+.77*smooth(clamp(.94*x+.87*y-.38));
        const energy=(prefs.glow/100)*zone*(.87*strength+.19*soft+outer);
        const graphite=8+18*soft+6*second+8*grainX*bell((y-.73-.08*tide)*6.8);
        for(let c=0;c<3;c++){
          const shade=l0[c]+wave*(l1[c]-l0[c]);
          pixels[k+c]=light?252-graphite*.65-energy*(255-shade)*.84:graphite+c*2+energy*shade;
        }
        pixels[k+3]=255;
      }
    }
    ctx.putImageData(buffer,0,0);needsPaint=false;
  }
  new MutationObserver(()=>{needsPaint=true}).observe(root,{attributes:true,attributeFilter:['class']});
  const step=now=>{
    requestAnimationFrame(step);
    const elapsed=lastTime?Math.max(0,Math.min(.1,(now-lastTime)/1000)):0;lastTime=now;
    countdown(now);
    if(settings.cycle)settings.phase=(settings.phase+elapsed/6.2)%stamps.length;
    grains.frame(now,settings.texture);
    if(settings.texture)phase+=elapsed*.38;
    if(blending>0 || (settings.cycle&&now-lastPaint>=85)){
      lastPaint=now;blending=Math.max(0,blending-elapsed*1.12);updateColors();
    }
    if(needsPaint || (settings.texture&&now-lastFlow>(view>.9?82:40))){
      lastFlow=now;field(phase);
    }
  };
  step(performance.now());
  return lighting;
}
