// Camera-facing angle, lean, left and right arm spread, reach, and nod.
export const poses={
  funny:[-.22,.18,1.07,.52,.3,-.08],
  angry:[-.15,-.055,.54,.54,.61,.12],
  hungry:[-.24,.08,.22,.34,1.08,.08],
  code:[-.14,.025,.05,.05,1.04,.17],
  music:[-.25,.14,.41,.83,.32,-.12],
  game:[-.115,.04,.032,.04,1.17,.12],
  love:[-.23,-.1,.84,.84,.42,-.06],
  scan:[-.27,.05,.84,.38,.56,.01],
  dance:[-.14,-.13,.41,1.06,.37,-.08],
  dizzy:[-.17,.21,.76,.56,.31,-.045],
  sleep:[-.22,-.12,.16,.16,.06,.23],
  launch:[-.125,.04,.16,.16,.095,-.04],
  wave:[-.2,.16,1.13,.21,.38,-.075],
  think:[-.29,.115,.18,.62,.72,.03]
};
export const tricks=[
  ['funny','Goofy','I installed a sense of humor. It came with bugs.'],
  ['angry','Angry','Who closed my 47 tabs?!'],
  ['hungry','Hungry','Just one more byte…'],
  ['code','Coding','Shh. I’m fixing a bug before it sees me.'],
  ['music','Music','This beat runs at 128 bits per minute.'],
  ['game','Arcade','The computer always wins. I’m both players.'],
  ['love','Love','You’re my favorite human today.'],
  ['scan','Research','Scanning the web for the perfect shortcut…'],
  ['dance','Dance','Look, no legs!'],
  ['dizzy','Dizzy','I think my gyroscope needs a minute.'],
  ['sleep','Nap','Compiling dreams…'],
  ['launch','Blast off','Jet test in 3… 2… 1…'],
  ['wave','Hello','Hi, I’m Aero! Scroll down for the tour.'],
  ['think','Thinking','If I delete a cookie, where do the crumbs go?']
];
export const encore=[
  'Try turning me off and on. Actually, please don’t.',
  'The missing semicolon was right there!',
  'A cookie I can finally accept.',
  'One tiny fix. Twelve new features.',
  'My fans are doing backing vocals.',
  'I challenged myself to a rematch.',
  'My circuits are blushing.',
  'Research update. I need more tabs.',
  'The robot is my signature move.',
  'Which way is up again?',
  'Five more milliseconds…',
  'My top speed is one page per scroll.',
  'We meet again, fellow explorer.',
  'Do humans go into sleep mode too?'
];

// Single-stroke icons drawn on the same 24-unit grid as the site.
const icons=[
'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M7 10l2-1 1 1m5-1v1M7 14q5 5 10 0M13 16q1 5 3 0',
'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M7 9l3 2m7-2-3 2M9 16q3-3 6 0',
'M14 3a9 9 0 1 0 7 8q-5 0-4-4-4 0-3-4M8 10h1m3 6h1m3-4h1M8 15h.5',
'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
'M9 17V6l11-3v12M9 17a3 3 0 1 0 0 .1M20 15a3 3 0 1 0 0 .1M9 10l11-3',
'M8 6h8q4 0 5 7l1 4q0 4-3 2l-4-4H9l-4 4q-3 2-3-2l1-4Q4 6 8 6M6 11h4m-2-2v4m7-1h.3m2-2h.3',
'M12 21C9 18 2 14 2 9 2 3 9 2 12 7 15 2 22 3 22 9c0 5-7 9-10 12Z',
'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6M10 7v6',
'M10 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z M19 2v6m-3-3h6m-3 12v5m-2.5-2.5h5',
'M12 12q3-2 3 1 0 4-5 3-6-2-2-8 6-7 11 0 6 10-6 13Q2 22 2 11q0-7 7-9',
'M20 15a9 9 0 0 1-11-12A9.5 9.5 0 1 0 20 15ZM15 4h6l-6 6h6',
'M9 16l-2-2q3-10 14-11-1 11-11 14Zm6-8h.1M8 10l-5 1 4-5 5-1M14 16l-1 5 5-4 1-6M6 17l-3 4',
'M6 13l-3-3q-3 2 2 8t12 2q4-2 4-10-2-1-4 3V5q-2-2-3 1v4-7q-2-2-3 0v7-6q-2-2-3 0v7-4q-3-2-2 1Z',
'M9 18h6m-5 3h4M8 15c0-3-3-3-3-7a7 7 0 0 1 14 0c0 4-3 4-3 7Z'
];
export function reactions(audio,prefs,adjust){
  const bar=document.querySelector('#playbar'),quip=document.querySelector('#quip');
  const modal=document.querySelector('#reactions'),grid=modal.querySelector('#tricks');
  const idle=matchMedia('(pointer:coarse)').matches?'Tap me':'Click me';
  let current=null,idx=-1,count=tricks.map(()=>0),stop;
  function halt(){if(prefs.demo)adjust('demo',false);clear()}
  document.querySelector('#end-act').onclick=()=>{halt();document.querySelector('#react').focus({preventScroll:true})};
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current&&!document.querySelector('dialog[open]'))halt()});
  quip.textContent=idle;
  function clear(){
    stop?.();stop=null;current=null;
    bar.classList.remove('playing');quip.textContent=prefs.moving?idle:'Play motion';
  }
  function play(i=(idx+1)%tricks.length,automatic=false){
    if(!automatic&&prefs.demo)adjust('demo',false);
    if(!automatic&&!prefs.moving)adjust('moving',true);
    clear();
    const [id,label,joke]=tricks[i];
    idx=i;
    current={id,began:performance.now(),label,automatic};
    bar.classList.add('playing');
    quip.textContent=count[i]++%2?encore[i]:joke;
    if(!automatic)stop=audio(id);

  }
  tricks.forEach(([id,label],i)=>{
    const button=document.createElement('button');button.type='button';
    button.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+label;
    button.onclick=()=>{modal.close();play(i)};
    grid.append(button);
  });
  const random=document.createElement('button');
  random.type='button';random.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3m0-18 3 3-3 3M3 18h3c2 0 3-2 4-3m4-6c1-2 2-3 4-3h3"/></svg>Surprise';
  random.onclick=()=>{modal.close();play((idx+1+Math.floor(Math.random()*(tricks.length-1)))%tricks.length)};
  grid.append(random);
  document.querySelector('#react').onclick=()=>play();
  document.querySelector('#pick').onclick=()=>{
    for(let k=0;k<tricks.length;k++)grid.children[k].classList.toggle('selected',tricks[k][0]===current?.id);
    modal.showModal();
  };
  modal.querySelector('.round').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const box=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))modal.close();
  });
  return {get current(){return current},play,clear};
}

export function movement(id,t){
  const {sin,cos,abs,PI}=Math;
  switch(id){
    case 'angry':return [sin(27*t)*(.44+.58*abs(sin(3*t))),-2*abs(sin(t*3)),sin(t*16)*1.5];
    case 'funny':return [0,-abs(sin(10*t))*2.1,sin(t*11)*3];
    case 'hungry':return [0,-cos(3*t)*1.7,sin(3*t)*2];
    case 'music':return [sin(t*3.35)*3,sin(t*6.7)*2,cos(t*3.35)*6];
    case 'dance':return [sin(t*5)*7,-abs(sin(t*5))*5,sin(t*5+.45)*10];
    case 'game':return [sin(t*5)*1.5,0,cos(t*5)*3];
    case 'dizzy':return [sin(t*4)*3,cos(t*4)*3,sin(t*4)*19];
    case 'sleep':return [0,1+sin(t*2)*1.7,cos(t*2)*2];
    case 'launch':{
      t%=6.2;
      const lift=t<3?0:Math.pow(sin((t-3)*PI/3.2),.62);
      return t<3?[sin(t*21)*t*.2,0,0]:[sin(t*4)*lift*2,-10*lift,4*lift*cos(t*5)];
    }
    case 'code':return [cos(t*2)*.85,-Math.abs(sin(t*9))*.75+cos(t*3),sin(t*4)*1.6];
    case 'love':return [sin(t*2)*2,-abs(sin(t*4))*2,cos(t*2)*5];
    case 'think':return [cos(t*1.65)*1.8,sin(3.3*t)*1.3,cos(t*1.65)*6];
    case 'scan':return [sin(t*2)*4,0,sin(t*2)*3];
    case 'wave':return [sin(3*t)*1.55,-abs(sin(3*t))*2,sin(t*6)*6];
    default:return [0,sin(t*3),sin(t*3)*1.5];
  }
}
// Each score describes short pitch envelopes in seconds and Hz. The click
// channel is independent of ambient audio. No network samples are needed.
export function melody(id,ctx,bus){
  if(!ctx||!bus)return;
  const start=ctx.currentTime+.015,track=ctx.createGain(),nodes=[];
  const tone=(at,from,to,len=.15,level=.23,type='sine')=>{
    const t=start+at,voice=ctx.createOscillator(),amp=ctx.createGain();
    voice.type=type;voice.frequency.setValueAtTime(from,t);
    voice.frequency.exponentialRampToValueAtTime(to,t+len*.86);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(level,t+Math.min(.011,len*.19));
    amp.gain.exponentialRampToValueAtTime(.0001,t+len);
    voice.connect(amp).connect(track);
    voice.start(t);voice.stop(t+len+.02);nodes.push(voice);
  };
  const notes=(pitches,step,wave='sine',power=.205)=>pitches.forEach((f,i)=>{
    if(f)tone(i*step,f*1.025,f,step*2.05,power,wave);
  });
  const chirp=(t,f,end,len)=>{tone(t,f,end,len,.245);tone(t,f*2,end*2,len*.72,.06)};
  switch(id){
    case 'funny': chirp(0,282,917,.19);chirp(.125,936,316,.19);chirp(.26,378,1250,.25);break;
    case 'angry': for(let i=0;i<3;i++){tone(i*.12,192-i*22,78,.23,.23,'triangle');tone(i*.12,412,134,.15,.061,'sawtooth')}break;
    case 'hungry': for(let i=0;i<3;i++){const t=i*.19;tone(t,735,182,.064,.085,'square');tone(t+.03,240,78,.12,.32,'triangle')}chirp(.57,420,708,.15);break;
    case 'code': [0,.072,.167,.208,.34,.403].forEach((t,i)=>{tone(t,1600+90*i,370,.04,.19,'triangle');tone(t+.006,410,260,.07,.14)});notes([0,0,0,0,0,0,0,784,1046],.077);break;
    case 'music': notes([330,494,659,784,0,622,659,494,587,659,988,784],.125);notes([165,0,247,0,147,0],.25,'triangle',.21);break;
    case 'game': notes([392,523,659,784,0,784,1046,1318],.086,'square',.085);break;
    case 'love': for(const t of [0,.41]){tone(t,156,76,.2,.32);tone(t+.14,130,66,.18,.23)}tone(.22,658,659,.75,.15);tone(.39,986,988,.66,.15);break;
    case 'scan': for(let k=0;k<3;k++){chirp(k*.25,920,934,.28);tone(k*.25+.09,1830,1820,.15,.033)}tone(.71,358,983,.21,.13);break;
    case 'dance': notes([294,0,587,440,554,0,659,440,784,0],.118,'triangle',.18);for(let i=0;i<5;i++)tone(.236*i,188,55,.16,.29);break;
    case 'dizzy': for(let i=0;i<5;i++)chirp(.117*i,i%2?984:355,i%2?316:992,.188);chirp(.62,977,130,.34);break;
    case 'sleep': [587,440,370,294].forEach((f,i)=>{tone(.238*i,f,f*.98,.62,.132);tone(.238*i,f*2,f*1.98,.5,.03)});break;
    case 'launch': [0,.145,.29].forEach(t=>tone(t,480,480,.115,.19));tone(.443,133,1580,.9,.26,'triangle');tone(.45,214,1760,1.02,.12);break;
    case 'wave': chirp(0,453,841,.235);chirp(.169,624,1260,.29);break;
    case 'think': notes([392,0,494,0,587,0,0,880],.136);tone(.948,1108,1108,.42,.10);break;
    default:return;
  }
  track.connect(bus);
  let pending=nodes.length;
  nodes.forEach(node=>node.onended=()=>{if(!--pending)track.disconnect()});
  return ()=>{track.gain.setTargetAtTime(0,ctx.currentTime,.008);for(const n of nodes)n.stop(ctx.currentTime+.05)};
}


// Periodic joint choreography. Live geometry and the 36-frame software
// sequences use the same angles, including across the last-to-first seam.
export const periods={idle:3.6,funny:2.35,angry:2.15,hungry:2.35,code:2.15,music:2.8,game:2.4,love:2.6,scan:3.5,dance:2.55,dizzy:2.55,sleep:3.95,launch:3.1,wave:2.5,think:3.6};
export function rest(t){
  const a=t*2*Math.PI/periods.idle,{sin,cos}=Math;
  const wave=Math.pow(.5+.5*cos(a),5);
  return [-.4+.22*sin(a),-.055+.085*cos(2*a),.13+.098*cos(a),1.7*sin(a),
          wave*.85,Math.min(1,.06+7*Math.abs(t%periods.idle-1.7)),.25,.045*sin(a),.034*cos(a)];
}
export function articulate(id,t){
  const p=poses[id].slice(),{sin,cos,PI}=Math;
  const a=t*2*PI/periods[id],w=sin(a),v=cos(a),s=sin(2*a),u=cos(2*a);
  const lift=.5-.5*v;
  switch(id){
    case 'funny': p[2]+=.51*s;p[3]+=.31*v;p[1]+=.13*w;p[5]-=.13*sin(3*a);break;
    case 'angry': p[2]+=.32*s;p[3]-=.32*s;p[4]+=.32*v;p[0]+=.18*sin(3*a);p[5]+=.11*u;break;
    case 'hungry': p[4]+=.42*v;p[2]+=.17*s;p[3]+=.22*s;p[5]-=.16*v;p[0]+=.14*w;break;
    case 'code': p[5]+=.115*s;p[2]+=.16*sin(4*a);p[3]-=.16*sin(4*a);p[4]+=.20*u;p[0]+=.22*w;break;
    case 'music': p[2]+=.25+.37*w;p[3]-=.51*w;p[5]+=.16*s;p[0]+=.24*v;p[1]+=.065*w;break;
    case 'game': p[4]+=.21*s;p[2]+=.12*v;p[3]-=.12*v;p[0]+=.25*w;p[1]+=.105*s;break;
    case 'love': p[2]+=.54*v;p[3]+=.54*v;p[1]+=.095*w;p[5]+=.1*u;break;
    case 'scan': p[0]+=.43*w;p[2]-=.37*u;p[3]+=.23*v;p[5]+=.13*s;break;
    case 'dance': p[2]+=.36+.7*s;p[3]-=.16+.68*s;p[0]+=.35*w;p[1]+=.13*v;p[4]+=.28*u;break;
    case 'dizzy': p[0]+=.34*v;p[5]+=.14*w;p[2]+=.36*s;p[3]+=.38*u;break;
    case 'sleep': p[5]+=.17*w;p[4]+=.19*v;p[1]-=.09*s;p[2]+=.21*lift;p[3]+=.21*lift;break;
    case 'launch': p[5]-=.22*lift;p[2]+=.51*lift;p[3]+=.51*lift;p[0]+=.125*w;break;
    case 'wave': p[2]+=.64*sin(3*a);p[3]+=.27*lift;p[0]+=.21*w;p[5]+=.08*s;break;
    case 'think': p[3]+=.47*w;p[0]-=.28*v;p[5]+=.14*s;p[4]+=.25*v;break;
  }
  return p;
}
export const jointPhase=(id,t)=>t*2*Math.PI/periods[id];
