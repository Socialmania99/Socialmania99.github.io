const $=id=>document.getElementById(id);
const os=matchMedia('(prefers-reduced-motion: reduce)');
const initial=()=>({moving:!os.matches,pace:100,drift:100,demo:!os.matches,parallax:!os.matches,satellites:true,scatter:true,radius:100,settle:5,voices:true,'voice-volume':60,tips:!os.matches,grain:100,glow:100,'flight-motion':!os.matches,'tour-size':100,floating:true,'auto-theme':true});
const tag='aero-custom-5';
export const prefs=initial();
try{
  const old=JSON.parse(localStorage.getItem(tag));
  for(const [k,v] of Object.entries(prefs)){
    const saved=old?.[k];
    if(typeof saved===typeof v&&(typeof v==='boolean'||(Number.isFinite(saved)&&saved>=+$(k).min&&saved<=+$(k).max)))prefs[k]=saved;
  }
}catch{}
export const reduced={get matches(){return !prefs.moving}};
let onChange=()=>{};
export function adjust(name,value){
  prefs[name]=value;
  if(name==='demo'&&value)prefs.moving=true;
  if(name==='moving'&&!value)prefs.demo=false;
  apply(name);
}
function apply(which){
  for(const [k,v] of Object.entries(prefs)){
    const el=$(k);
    if(typeof v==='boolean')el.setAttribute('aria-checked',v);
    else{el.value=v;el.previousElementSibling.value=v+(k==='settle'?'s':'%')}
  }
  const root=document.documentElement;
  root.style.setProperty('--grain',prefs.grain/100);
  root.classList.toggle('hide-icons',!prefs.satellites);
  root.classList.toggle('quiet-tour',!prefs['flight-motion']);
  $('aero-launcher').hidden=!prefs.floating;
  const audible=prefs.voices&&prefs['voice-volume']>0;
  const soundButton=$('robot-audio');
  soundButton.setAttribute('aria-pressed',audible);
  soundButton.title=audible?'Mute robot sounds':'Enable robot sounds';
  try{localStorage.setItem(tag,JSON.stringify(prefs))}catch{}
  onChange(which);
}
export function controls(air,tour,acts,refresh){
  const tabs=[...document.querySelectorAll('[data-pane]')];
  for(const tab of tabs)tab.onclick=()=>{
    for(const b of tabs){
      b.setAttribute('aria-pressed',b===tab);
      $('pane-'+b.dataset.pane).hidden=b!==tab;
    }
    $('color-panel').scrollTop=0;
  };
  for(const [name,v] of Object.entries(prefs)){
    const el=$(name);
    if(typeof v==='boolean')el.onclick=()=>adjust(name,!prefs[name]);
    else el.oninput=()=>adjust(name,Number(el.value));
  }
  onChange=which=>{
    if(which==='demo'||which==='moving'||which==='reset')acts.clear();
    if(which==='demo'&&prefs.demo){air.close();$('home').scrollIntoView({behavior:'instant'});acts.play(0,true)}
    if(!prefs.moving)$('quip').textContent='Play motion';
    if(which==='moving'&&prefs.moving&&!$('color-panel').hidden)air.close();
    air.update(which);refresh();
  };
  $('robot-audio').onclick=()=>{
    if(!prefs['voice-volume']){prefs['voice-volume']=60;adjust('voices',true)}
    else adjust('voices',!prefs.voices);
  };
  const syncTheme=()=>$('light-theme').setAttribute('aria-checked',document.documentElement.classList.contains('light'));
  const syncSound=()=>$('ambience').setAttribute('aria-checked',$('sound').getAttribute('aria-pressed'));
  new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  new MutationObserver(syncSound).observe($('sound'),{attributes:true,attributeFilter:['aria-pressed']});
  syncTheme();syncSound();
  $('ambience').onclick=()=>$('sound').click();
  $('light-theme').onclick=()=>$('theme').click();
  $('play-all').onclick=()=>{
    air.close();$('home').scrollIntoView({behavior:'instant'});
    $('pick').click();
  };
  $('start-tour').onclick=()=>{
    air.close();tour.enable();$('about').scrollIntoView({block:'center'});
  };
  $('open-brain').onclick=()=>{air.close();$('aero-launcher').click();$('brain').click()};
  $('reset-all').onclick=()=>{
    Object.assign(prefs,initial());
    if($('sound').getAttribute('aria-pressed')==='true')$('sound').click();
    if(document.documentElement.classList.contains('light'))$('theme').click();
    tour.reset();tour.enable();air.reset();apply('reset');tabs[0].click();
  };
  os.addEventListener('change',()=>{
    prefs.demo=prefs.moving=prefs['flight-motion']=prefs.parallax=prefs.tips=!os.matches;apply('moving');
  });
  apply('initial');
}
