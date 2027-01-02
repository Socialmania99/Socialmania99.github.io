const hints={
 4:'Move across the curtain to lift the light. Hold still and watch it settle.',
 9:'Move through the campfire to bend the flames and change the view.',
 19:'Move across the beads to start a wave. Hold to press a hollow, or click to send a ripple.',
 24:'Hover to draw the surface into spikes. Hold to sharpen them.',
 31:'Sweep the pointer across the fluid. Press Space inside the scene for a new burst of color.',
 33:'Trace a path across the glass to clear the frost. The crystals grow back over it.',
 35:'Move slowly across the scene to orbit the black hole and reveal the far side of its disk.',
 40:'Wait for the scan to finish. Click the insect to disturb it. Double-click it to change species.',
 41:'Move through the tunnel. Open Customize to switch between the five original passages.',
 44:'Pass the pointer through the lanterns to make them swing and glow.',
 45:'Sweep through the mercury to separate the droplets. Let them flow back together.',
 67:'Move over the glass to attract the filaments. Click to discharge the globe.',
 71:'Move slowly across the glass for parallax. Customize the rain, background and lightning.',
 72:'Open Customize to switch between rain, drizzle, sun and storm.',
 90:'Click beneath the storm to send a bolt to the ground.',
 103:'Brush the water with the pointer and watch the surface deform.'
}
function controls(){
 const box=$('controls');box.replaceChildren()
 const title=t=>{const h=document.createElement('h3');h.textContent=t;box.append(h)}
 const settings=edits.get(chosen.key)||{}
 let group=false
 if(prefs.aeroVisible)title('Aero AI')
 for(const [key,opt] of Object.entries(prefs)){
  if(key==='aeroVisible'||!['checkbox','slider','dropdown','folderDropdown','color'].includes(opt.type))continue
  if(/token|apikey|api_key|password/i.test(key))continue
  const lab=document.createElement('label'),nm=document.createElement('span')
  const initial=settings[key]??(key==='aeroCorner'?chosen.base.profile.corner:key==='aeroSize'?chosen.base.profile.size:valueOf(opt))
  lab.className='set';nm.textContent=opt.text||key;lab.title=opt.help||'';lab.append(nm)
  let inp
  if(opt.type==='dropdown'||opt.type==='folderDropdown'){
   inp=document.createElement('select')
   const folder=opt.type==='folderDropdown'
   const items=folder?[...loaded.z.idx.keys()].filter(k=>k.startsWith(opt.folder+'/')&&/\.(?:png|jpg|webm|jpeg|webp)$/i.test(k)):opt.items
   if(!Array.isArray(items)||!items.length)continue
   items.forEach((x,i)=>inp.add(new Option(folder?x.split('/').pop():x,folder?x:String(i))))
   inp.value=String(initial)
   inp.onchange=()=>option(key,folder?inp.value:Number(inp.value))
  }else{
   inp=document.createElement('input')
   if(opt.type==='checkbox'){inp.type='checkbox';inp.checked=!!initial;inp.onchange=()=>option(key,inp.checked)}
   if(opt.type==='color'){inp.type='color';inp.value=initial;inp.oninput=()=>option(key,inp.value)}
   if(opt.type==='slider'){
    inp.type='range';inp.min=opt.min;inp.max=key==='aeroSize'?48:opt.max;inp.step=opt.step||1;inp.value=initial
    const v=document.createElement('output');v.value=inp.value
    inp.oninput=()=>{v.value=inp.value;option(key,+inp.value)}
    lab.append(inp,v)
   }
  }
  if(opt.type!=='slider')lab.append(inp)
  if(!group&&!key.startsWith('aero')){title('Wallpaper');group=true}
  box.append(lab)
 }
}
