import * as T from './vendor/three.module.js';

// All geometry is built locally. A single analytic studio shader keeps the
// lacquer, visor glass and machined rings consistent as the model turns.
export const vertexShader = `
varying vec3 vN, vP, vLocal;
void main(){
  vLocal=position;
  vN=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  vP=p.xyz;
  gl_Position=projectionMatrix*p;
}`;
export const fragmentShader = `
varying vec3 vN,vP,vLocal;
uniform int part;
uniform float blink,joy,heat,customDisplay;
uniform vec2 gaze;
uniform vec3 glowA,glowB;
const vec3 cool=vec3(.92,.955,1.);
float sq(float a){return a*a;}
float sun(vec3 v, vec3 l,float p){return pow(max(dot(v,normalize(l)),0.),p);}
float noise2(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float seg(vec2 p, vec2 a, vec2 b){
  vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
}
void main(){
  vec3 n=normalize(vN),v=normalize(-vP);
  vec3 r=reflect(-v,n),p=vLocal;
  float f=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float key=sun(n,vec3(-.85,1.,.53),1.25);
  float fill=sun(n,vec3(1.,.15,.42),2.);
  float back=sun(n,vec3(.9,.75,-.73),2.);
  float bounce=sun(n,vec3(-.5,-1.,-.25),4.);
  float spot=sun(r,vec3(-1.,1.,.4),12.);
  float gloss=sun(r,vec3(-.9,.95,.3),110.);
  float edge=sun(n,vec3(-1.,.4,-.7),4.);
  float rim=sun(r,vec3(.78,.48,-.9),20.);
  float low=sun(r,vec3(-.4,-.87,-.7),16.);
  float strip=exp(-sq((r.y-.51+r.x*.17)*25.))*smoothstep(.28,.68,abs(r.x));
  float l=.22+.62*key+.265*fill+.19*max(0.,n.y)+1.14*back+.8*edge;
  float roughlight=spot*.19+gloss*.26+rim*.64+strip*.08;
  vec3 accent=mix(glowA,glowB,smoothstep(.0,1.,.25+.70*n.x));
  vec3 ambient=mix(glowA,glowB,smoothstep(-.55,.45,n.x));
  vec3 white=cool*l+vec3(roughlight)+mix(glowA,cool,.12)*(bounce*.73+low*.74)+f*.21;
  white+=glowB*(.22*fill+.38*rim+.17*pow(abs(n.x),3.))+.12*glowA*edge;
  vec3 refl=cool*(.022+.55*spot+.26*gloss+rim+.34*back+.6*edge+.23*strip)
            +mix(glowA,cool,.15)*(low+.22*bounce)+glowB*(.32*rim+.27*fill)+f*.25;
  vec3 brushed=cool*(.08+.19*l)+refl*.9+cool*.5*smoothstep(.0,.4,r.y)*(1.-smoothstep(.6,1.,r.y));
  vec3 carbon=.087*white+.36*refl;
  vec3 c=white;
  if(part==1) c=carbon;
  if(part==2) c=brushed;
  if(part==3) c=accent*(.62+l*.69)+refl*.42;
  if(part==4) c=mix(glowB,cool,.12+.25*heat)+refl*.43;
  // A continuous curved OLED under smoked glass.
  if(part==5){
    float sky=smoothstep(.22,.95,r.y);
    float horizon=r.y+.44-.065*sin(12.*r.x)-.032*sin(39.*r.x)-.015*sin(81.*r.x);
    float land=exp(-abs(horizon)*10.)*.156*smoothstep(.12,.85,abs(r.x));
    c=vec3(.023,.03,.044)+cool*sky*.135+refl*.34+cool*(land+.14*f);
    c+=cool*(.23*exp(-2800.*sq(r.y-.5+r.x*.35))*smoothstep(.35,.65,-r.x)+.08*smoothstep(.8,.98,r.y)+.16*exp(-1800.*sq(r.y-.7+.24*r.x))*smoothstep(.6,.91,-r.x));
    c+=ambient*(.42*low+.31*sun(r,vec3(-.93,-.45,.3),50.)+.35*rim+.09*fill);
    if (customDisplay < .5) {
    vec2 q=p.xy-gaze;
    q.x=abs(q.x)-.416;
    q.y-=.008;
    q.y-=joy*(.07-2.8*q.x*q.x);
    float ht=.15*blink*(1.-.9*joy);
    float d=length(vec2(q.x,max(0.,abs(q.y)-ht)))-.086;
    d=mix(abs(q.y)*.92+pow(abs(q.x)*5.6,4.)*.025-.024,d,blink);
    d=max(d,abs(q.x)-.19);
    d=mix(d,length(vec2(max(abs(q.x)-.146,0.),q.y))-.034,joy);
    float led=1.-smoothstep(-.008,.004,d);
    float inner=1.-smoothstep(-.065,.003,d);
    float halo=exp(-max(d,0.)*12.)+.35*exp(-max(d,0.)*5.);
    vec3 emit=mix(glowA,glowB,.12*smoothstep(-.44,.44,p.x));
    c+=emit*halo*(.52+.16*heat);
    c=mix(c,mix(emit,vec3(1.),.13+.4*inner),led*.99);
    c*=1.-.075*led*smoothstep(.08,.48,abs(fract(q.y*65.)-.5));
    }
    c*=1.-.6*smoothstep(.66,.71,abs(p.y));
  }
  if(part==6){
    float ao=1.-.79*smoothstep(-.01,.61,p.y);
    c=white*ao*(1.+.44*max(0.,n.z));
    vec2 q=vec2(abs(p.x),p.y-.04);
    float code=min(seg(q,vec2(.128,.093),vec2(.23,.012)),seg(q,vec2(.23,.012),vec2(.128,-.069)));
    float slash=seg(p.xy,vec2(-.052,-.085),vec2(.052,.186));
    if(p.z>.3){
      c=mix(c,carbon,1.-smoothstep(.016,.024,code));
      c=mix(c,glowB*.98,1.-smoothstep(.018,.026,slash));
    }
    if(p.z<-.47) c=mix(c,carbon,step(abs(p.x),.24)*step(abs(p.y),.12)*smoothstep(.019,.022,mod(p.y+.5,.055)));
  }
  if(part==7){
    c*=.72+.28*smoothstep(-.28,.5,p.z);
    float cut=abs(p.x-.64);
    if(p.y>.5 && p.z<.04) c*=1.-.74*step(cut,.063)*step(abs(p.z+.16),.165)*smoothstep(.035,.046,mod(p.z,.071));
    if(p.z<-.78) c*=1.-.82*step(abs(p.y+.24),.06)*step(abs(p.x),.42)*smoothstep(.022,.027,mod(p.x,.065));
  }
  if(part==8) c=white*(.67+.33*smoothstep(-.43,.04,p.y));
  if(part==9) c=white*.5+refl*.7;
  c+=(noise2(gl_FragCoord.xy)-.5)*.023;
  gl_FragColor=vec4(c,1.);
}`;

export function createAero(){
  const shared={customDisplay:{value:0},glowA:{value:new T.Vector3(0,1,1)},glowB:{value:new T.Vector3(1,0,1)},blink:{value:1},joy:{value:0},heat:{value:0},gaze:{value:new T.Vector2()}};
  const mats=Array.from({length:10},(_,part)=>new T.ShaderMaterial({
    vertexShader,fragmentShader,uniforms:{...shared,part:{value:part}},side:T.DoubleSide
  }));
  const root=new T.Group();
  function group(parent,x=0,y=0,z=0){
    const m=new T.Group(); parent.add(m); m.position.set(x,y,z);return m;
  }
  function add(parent,g,mat,x=0,y=0,z=0){
    const m=new T.Mesh(g,mats[mat]);m.position.set(x,y,z);parent.add(m);return m;
  }
  // From back to front along z. The profile is a set of elliptical cross sections.
  function shell(parent,profile,mat,power=.76,num=80){
    const geo=new T.BufferGeometry(),pts=[],idx=[];
    const spow=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
    profile.forEach(([z,w,h=w],j)=>{
      for(let i=0;i<num;i++){
        const a=2*Math.PI*i/num;
        pts.push(w*spow(Math.cos(a)),h*spow(Math.sin(a)),z);
        const s=j*num+i,t=j*num+(i+1)%num;
        if(j) idx.push(s-num,t-num,s,t-num,t,s);
      }
    });
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();
    return add(parent,geo,mat);
  }
  function ball(parent,mat,x,y,z,w,h=w,d=w){
    const m=add(parent,new T.SphereGeometry(1,32,20),mat,x,y,z);
    m.scale.set(w,h,d);return m;
  }
  function disk(parent,mat,r,z,h,bevel=.008){
    const b=Math.min(h*.46,bevel),a=z-h/2,e=z+h/2;
    return shell(parent,[[a,.001],[a,r-b],[a+b*.3,r-b*.3],[a+b,r],[e-b,r],[e-b*.3,r-b*.3],[e,r-b],[e,.001]],mat,1,48)
  }
  function hoop(parent,mat,r,z,t){
    return add(parent,new T.TorusGeometry(r,t,9,64),mat,0,0,z)
  }
  const body=group(root,0,-.94,-.02), head=group(root,0,.47,0);
  shell(head,[[-.89,.001,.001],[-.886,.24,.18],[-.87,.43,.31],[-.835,.63,.48],[-.79,.78,.59],
    [-.734,.91,.678],[-.665,1.022,.75],[-.59,1.118,.803],[-.5,1.191,.858],[-.4,1.247,.9],
    [-.295,1.28,.927],[-.19,1.297,.943],[-.13,1.302,.947],[-.121,1.299,.943],[-.116,1.29,.934]],7);
  shell(head,[[-.122,1.29,.935],[-.088,1.293,.935]],1);
  shell(head,[[-.1,1.29,.937],[-.096,1.3,.946],[-.087,1.305,.949],[.01,1.308,.954],
    [.11,1.305,.953],[.22,1.297,.946],[.32,1.274,.93],[.4,1.245,.91],
    [.47,1.207,.885],[.533,1.166,.853],[.569,1.13,.823],[.6,1.093,.79],[.607,1.081,.774],[.6,1.069,.766]],7);
  shell(head,[[.576,1.082,.773],[.613,1.083,.769],[.622,1.076,.759],[.625,1.052,.744]],1);
  shell(head,[[.621,1.075,.758],[.631,1.07,.754],[.639,1.061,.745],[.639,1.045,.733]],2);
  shell(head,[[.633,1.063,.745],[.648,1.056,.74],[.652,1.043,.73],[.657,1.03,.71]],1);
  const visor=[];
  for(let j=0;j<=36;j++){
    const a=(.5*Math.PI-.0001)*j/36;
    const rad=Math.cos(a);
    visor.push([.64+.415*Math.sin(a),1.043*rad,.72*rad])
  }
  shell(head,visor,5,.805,112);
  const arms=[],ears=[];
  for(const s of [-1,1]){
    const ear=group(head,s*1.224,-.024,-.014);ear.rotation.y=s*Math.PI/2;ears.push(ear);
    disk(ear,1,.458,.021,.192,.04);
    disk(ear,2,.433,.122,.055);
    disk(ear,1,.42,.159,.065);
    disk(ear,3,.401,.2,.043);
    disk(ear,9,.39,.228,.04);
    disk(ear,1,.367,.26,.07,.023);
    hoop(ear,4,.323,.295,.015);
    disk(ear,9,.295,.284,.081,.034);
    disk(ear,2,.179,.328,.012);
    disk(ear,1,.162,.337,.012);
    disk(ear,2,.135,.347,.021);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      const pin=group(ear,.398*Math.cos(a),.398*Math.sin(a),.154);
      disk(pin,1,.017,.0,.012);disk(pin,2,.009,.006,.008);
    }
    for(let i=0;i<3;i++){
      const port=group(head,s*(.57+i*.065),-.863+i*.012,.424-i*.009);
      port.rotation.x=.94;
      ball(port,1,0,0,0,.014,.04,.011)
    }
    const arm=group(body,s*.655,.131,-.02);
    arms.push(arm);
    const ballJoint=group(arm,s*.04,0,0);ballJoint.rotation.y=s*Math.PI/2;
    disk(ballJoint,2,.207,0,.31);
    disk(ballJoint,1,.234,.078,.165,.04);
    disk(ballJoint,3,.238,.121,.043);
    const wing=group(arm,s*.255,-.227,.018);
    wing.rotation.x=-Math.PI/2;
    shell(wing,[[-.564,.015,.02],[-.557,.066,.10],[-.534,.128,.174],[-.474,.175,.244],
      [-.375,.204,.279],[-.228,.23,.305],[-.075,.248,.323],[.048,.249,.327],[.082,.247,.324]],8,.9,52);
    shell(wing,[[.081,.247,.324],[.125,.246,.319]],1,.9,52);
    shell(wing,[[.083,.249,.326],[.107,.248,.323]],3,.9,52);
    shell(wing,[[.124,.246,.32],[.181,.234,.306],[.229,.213,.283],[.28,.167,.223],[.317,.111,.137],[.333,.023,.036],[.334,0,0]],0,.9,52);
    const inset=group(wing,s*.237,.01,-.035);inset.rotation.y=s*Math.PI/2;
    disk(inset,1,.114,0,.027);disk(inset,2,.09,.015,.021);
    disk(inset,1,.067,.028,.012);hoop(inset,3,.046,.036,.007);
    for(let i=0;i<3;i++)ball(wing,1,s*.199,-.055,-.24-i*.047,.024,.058,.011);
  }
  // Radio mast and beacon
  const mast=group(head,.828,.58,-.26);mast.rotation.z=-.36;mast.rotation.x=-Math.PI/2;
  disk(mast,1,.122,.194,.2);disk(mast,2,.095,.3,.112);
  disk(mast,1,.041,.486,.35);disk(mast,2,.055,.647,.045);
  const tip=ball(mast,4,0,0,.698,.076);
  const spine=group(body);spine.rotation.x=-Math.PI/2;
  disk(spine,1,.404,.525,.4,.05);
  disk(spine,2,.421,.463,.096);
  disk(spine,3,.423,.44,.028);
  const suit=shell(body,[[-.476,.331,.33],[-.46,.406,.381],[-.417,.486,.439],[-.343,.554,.512],
    [-.241,.611,.563],[-.12,.656,.606],[.011,.683,.62],[.15,.69,.624],[.244,.664,.606],[.323,.61,.555],
    [.382,.532,.49],[.409,.43,.403],[.415,.316,.31]],6,.95,72);
  // Bake the body axis so the insignia stays in torso coordinates.
  suit.geometry.rotateX(-Math.PI/2);
  disk(spine,1,.383,-.483,.066);
  disk(spine,2,.362,-.531,.05);
  disk(spine,1,.324,-.568,.069);
  disk(spine,4,.332,-.602,.035);
  disk(spine,1,.288,-.623,.065,.029);
  disk(spine,4,.233,-.656,.023);
  const badge=group(body,0,-.23,.569);badge.rotation.x=.39;
  for(let i=-1;i<=1;i++)ball(badge,i===0?4:1,i*.062,0,0,.014);
  function pose(yaw=-.41,pitch=-.06,roll=.165,t=0,smile=0,blink=1,heat=0,x=0,y=0){
    shared.customDisplay.value=0;
    root.rotation.set(pitch,yaw,roll,'ZXY');
    head.rotation.set(.014+pitch*.23,Math.sin(yaw)*.11+.03,Math.sin(t*.95)*.04+roll*.3,'YXZ');
    body.rotation.set(.08,.14,-.086+.045*Math.sin(t*.85));
    for(let i=0;i<2;i++){
      arms[i].rotation.z=(i?1:-1)*(.29+.109*Math.sin(t*1.7+i*.94)+heat*.24+(i?0:smile*.75));
      arms[i].rotation.x=-.21+Math.cos(t*1.65+i)*.08;
    }
    shared.gaze.value.set(x,y);shared.joy.value=smile;shared.blink.value=blink;shared.heat.value=heat;
  }
  const lightPosition=new T.Vector3();
  function beacon(camera){return lightPosition.setFromMatrixPosition(tip.matrixWorld).project(camera);}
  function lights(a,b){shared.glowA.value.fromArray(a);shared.glowB.value.fromArray(b)}
  // Gesture parameters use shoulder abduction, reach and head pitch in radians.
  function gesture([azimuth,bank,left,right,reach,nod],phase=0,amp=0){
    pose(azimuth,nod*.45,bank,phase);
    shared.customDisplay.value=1;
    head.rotation.set(nod+.026*amp*Math.sin(phase*2),.035*Math.sin(phase)*amp,bank*.2);
    body.rotation.z=-.07+.022*amp*Math.cos(phase*2);
    arms.forEach((arm,i)=>{
      const side=i?1:-1;
      arm.rotation.z=side*((i?right:left)+amp*.10*Math.sin(phase*4+i*2.6));
      arm.rotation.x=-reach+amp*.15*Math.sin(phase*4+Math.PI*i);
    });
  }
  // Screen-space basis for the animated OLED. The display plane follows the head,
  // including when a pointer changes its pitch, roll or viewing angle.
  const pt=new T.Vector3();
  function screen(cam){
    const project=(x,y)=>{
      pt.set(x,y,1.008).applyMatrix4(head.matrixWorld).project(cam);
      return [(1+pt.x)*.5,(1-pt.y)*.5];
    };
    const [cx,cy]=project(0,0),[rx,ry]=project(1,0),[bx,by]=project(0,-1);
    return [rx-cx,ry-cy,bx-cx,by-cy,cx,cy];
  }
  pose();return {root,pose,beacon,lights,gesture,screen,joints:{head,body,arms,ears,mast,tip}};
}
export function camera(){
  const camera=new T.PerspectiveCamera(25,1,.1,30);camera.position.z=9.79;camera.updateMatrixWorld();return camera;
}
