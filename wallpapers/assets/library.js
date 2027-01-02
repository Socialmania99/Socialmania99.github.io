
// Native adapters for the three pre-existing SocialMania99 collections.
// These functions return one scene at a time, never an entire gallery inside another.
const Motion=(()=>{
const crcTable=new Uint32Array(256)
for(let i=0;i<256;i++){let a=i;for(let j=0;j<8;j++)a=a&1?0xedb88320^(a>>>1):a>>>1;crcTable[i]=a}
function digest(bytes){let a=0xffffffff;for(let z=0;z<bytes.length;z++)a=crcTable[(a^bytes[z])&255]^(a>>>8);return (a^0xffffffff)>>>0}
function little(...args){let b=new Uint8Array(args.reduce((n,p)=>n+p[0],0)),d=new DataView(b.buffer),i=0;for(let [len,n] of args){if(len===2)d.setUint16(i,n,true);else d.setUint32(i,n,true);i+=len}return b}
function archive(){
 const parts=[],end=[],enc=new TextEncoder();let offset=0,dsize=0,count=0
 const t=new Date(),time=t.getHours()*2048+t.getMinutes()*32+Math.floor(t.getSeconds()/2),date=(t.getFullYear()-1980)*512+(t.getMonth()+1)*32+t.getDate()
 return {add(filename,bytes){
  let name=enc.encode(filename),a=little([2,20],[2,2048],[2,0],[2,time],[2,date],[4,digest(bytes)],[4,bytes.length],[4,bytes.length],[2,name.length],[2,0])
  parts.push(little([4,0x04034b50]),a,name,bytes)
  end.push(little([4,0x02014b50],[2,20]),a,little([2,0],[2,0],[2,0],[4,0],[4,offset]),name)
  offset+=30+name.length+bytes.length;dsize+=46+name.length;count++
 },finish(){
  return new Blob([...parts,...end,little([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,dsize],[4,offset],[2,0])],{type:'application/zip'})
 }}
}

function livelyFile(title,desc,html,thumb,prefs={},mode='',extras={}){
 const zip=archive(),enc=new TextEncoder()
 const info={Title:title,Author:"SocialMania99",Desc:desc,Contact:"https://www.socialmania99.com/wallpapers/engine/",Type:mode==='audio'?2:1,FileName:"index.html",Thumbnail:"thumbnail.jpg",Preview:null,Arguments:"--pause-event true"+(mode==='cpu'?" --system-information true":""),IsAbsolutePath:false,Tags:["Aero AI","Interactive"],Version:1}
 let props={}
 function slider(k,text,min,max,value){props[k]={type:'slider',text,min,max,value:prefs[k]??value,step:1}}
 function box(k,text,value){props[k]={type:'checkbox',text,value:prefs[k]??value}}
 slider('speed','Motion speed (%)',20,200,100);slider('brightness','Brightness (%)',20,120,100)
 if(mode!=='legacy'){slider('scale','Aero size (%)',55,145,100);slider('density','Effect density (%)',25,150,100);if(prefs.accent)props.accent={type:"color",text:"Accent light",value:prefs.accent}}
 if(prefs.inputAllowed)box('interact','Pointer interaction',true);box('eco','Low power mode',false)
 const put=(n,b)=>zip.add(n,typeof b==='string'?enc.encode(b):b)
 put("LivelyInfo.json",JSON.stringify(info,null,2));put("LivelyProperties.json",JSON.stringify(props,null,2))
 put("index.html",html);put("thumbnail.jpg",thumb)
 for(let [k,v] of Object.entries(extras))put(k,v)
 return zip.finish()
}
function thumbnail(canvas){
 const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(canvas,0,0,480,270)
 return Uint8Array.from(atob(c.toDataURL('image/jpeg',.88).split(',')[1]),x=>x.charCodeAt(0))
}
function wrapLegacy(html){
 function bridge(p){
  let pause=false,wal=document.getElementById('screen')
  window.livelyPropertyListener=function(k,v){
   if(k==='speed')p.speed(+v/100)
   if(k==='brightness')wal.style.filter=+v===100?'':'brightness('+v+'%)'
   if(k==='eco')p.quality(!!v)
   if(k==='interact')wal.style.pointerEvents=v?'auto':'none'
  }
  window.livelyWallpaperPlaybackChanged=function(v){
   try{let s=typeof v==='string'?JSON.parse(v):v
   if(s.IsPaused&&p.playing){pause=true;p.toggle()}else if(!s.IsPaused&&pause){pause=false;if(!p.playing)p.toggle()}}catch{}
  }
 }
 if(!html.includes('p.show(q);'))throw Error('Missing player')
 return html.replace('p.show(q);',()=> '('+bridge.toString()+')(p);p.show(q);')
}

;
const D={"scenes":{"r1":{"id":"r1","name":"Prism Pool","mood":"Curious","sub":"Aero","color":"a8bcff"},"r2":{"id":"r2","name":"Magnetic Tide","mood":"Focused","sub":"Aero","color":"a0c997"},"r3":{"id":"r3","name":"Vermilion Fold","mood":"Energetic","sub":"Aero","color":"80cbb9"},"r4":{"id":"r4","name":"Mirror Bloom","mood":"Dreamy","sub":"Aero","color":"f6be73"},"r114":{"id":"r114","name":"Polarized","mood":"Curious","sub":"Aero","color":"a0c997"},"r63":{"id":"r63","name":"Paint Sky","mood":"Energetic","sub":"Aero","color":"ffc97a"},"r154":{"id":"r154","name":"Light Sail","mood":"Dreamy","sub":"Aero","color":"80cbb9"},"r132":{"id":"r132","name":"Packet Rush","mood":"Electric","sub":"Aero","color":"75acd9"},"r139":{"id":"r139","name":"Cosmic Dust","mood":"Awe","sub":"Aero","color":"ffc997"},"x1":{"id":"x1","name":"Chrome Sea","mood":"Dreamy","sub":"Aero","color":"d7b4e9"},"x2":{"id":"x2","name":"Prism House","mood":"Curious","sub":"Aero","color":"ffb68d"},"x3":{"id":"x3","name":"Color Field","mood":"Playful","sub":"Aero","color":"a8bcff"},"r5":{"id":"r5","name":"First Principles","mood":"Focused","sub":"Aero","color":"e4e688"},"r6":{"id":"r6","name":"One Last Page","mood":"Peaceful","sub":"Aero","color":"68daef"},"r7":{"id":"r7","name":"Degree Day","mood":"Proud","sub":"Aero","color":"ffc97a"},"r8":{"id":"r8","name":"Open Class","mood":"Curious","sub":"Aero","color":"dbb484"},"r23":{"id":"r23","name":"Book Exchange","mood":"Generous","sub":"Aero","color":"68daef"},"r113":{"id":"r113","name":"Small Worlds","mood":"Curious","sub":"Aero","color":"a8bcff"},"r115":{"id":"r115","name":"Raptor","mood":"Awe","sub":"Aero","color":"80cbb9"},"r116":{"id":"r116","name":"Geode","mood":"Awe","sub":"Aero","color":"f6be73"},"e60":{"id":"e60","name":"World Book Day","mood":"Inspired","sub":"London  /  England","color":"80cbb9"},"r57":{"id":"r57","name":"Brass Meridian","mood":"Reflective","sub":"Aero","color":"a8bcff"},"r29":{"id":"r29","name":"Scale Study","mood":"Focused","sub":"Aero","color":"a8bcff"},"r60":{"id":"r60","name":"Silent Era","mood":"Nostalgic","sub":"Aero","color":"f6be73"},"r9":{"id":"r9","name":"Rain Check","mood":"Cozy","sub":"Aero","color":"75acd9"},"r10":{"id":"r10","name":"Ember Room","mood":"Cozy","sub":"Aero","color":"d7b4e9"},"r11":{"id":"r11","name":"Lavender Hour","mood":"Dreamy","sub":"Aero","color":"ffb68d"},"r12":{"id":"r12","name":"Night Service","mood":"Quiet","sub":"Aero","color":"a8bcff"},"r121":{"id":"r121","name":"Bay Window","mood":"Cozy","sub":"Aero","color":"75acd9"},"r124":{"id":"r124","name":"Sleeper Car","mood":"Wistful","sub":"Aero","color":"a8bcff"},"r152":{"id":"r152","name":"Under the Stars","mood":"Dreamy","sub":"Aero","color":"a8bcff"},"r156":{"id":"r156","name":"Bus Stop","mood":"Peaceful","sub":"Aero","color":"ffc997"},"r90":{"id":"r90","name":"Filament","mood":"Curious","sub":"Aero","color":"68daef"},"x4":{"id":"x4","name":"Soft Corners","mood":"Cozy","sub":"Aero","color":"a0c997"},"x25":{"id":"x25","name":"Raindrops","mood":"Dreamy","sub":"Aero","color":"68daef"},"x27":{"id":"x27","name":"Lantern Haze","mood":"Peaceful","sub":"Aero","color":"d9adc5"},"r13":{"id":"r13","name":"Last Train","mood":"Joyful","sub":"Aero","color":"a0c997"},"r14":{"id":"r14","name":"Wind Courier","mood":"Adventurous","sub":"Aero","color":"80cbb9"},"r15":{"id":"r15","name":"Ink Storm","mood":"Bold","sub":"Aero","color":"f6a4a4"},"r16":{"id":"r16","name":"Blade Garden","mood":"Brave","sub":"Aero","color":"ffc997"},"r41":{"id":"r41","name":"Cloud Dragon","mood":"Awe","sub":"Aero","color":"a0c997"},"r62":{"id":"r62","name":"Paper City","mood":"Playful","sub":"Aero","color":"68daef"},"r54":{"id":"r54","name":"Insert Coin","mood":"Electric","sub":"Aero","color":"f6a4a4"},"x7":{"id":"x7","name":"Watercolor Wind","mood":"Dreamy","sub":"Aero","color":"e4e688"},"x28":{"id":"x28","name":"Bubble Trouble","mood":"Playful","sub":"Aero","color":"f6a4a4"},"x29":{"id":"x29","name":"Halftone","mood":"Bold","sub":"Aero","color":"d7b4e9"},"b1":{"id":"b1","name":"Light Studio","brand":"Apple","sub":"Photography","mood":"Focused","promise":"A pocket lighting coach for a first portrait.","body":"Move a virtual softbox and watch the shadows change before taking the photo.","color":"e1e6ed"},"b2":{"id":"b2","name":"Room for ideas","brand":"Microsoft","sub":"Workplace","mood":"Inspired","promise":"A shared canvas for people joining from anywhere.","body":"Aero gathers scattered notes into a single board and highlights the next team decision.","color":"55d0fb"},"b3":{"id":"b3","name":"A different route","brand":"Google","sub":"Maps","mood":"Curious","promise":"A walking guide for the way you like to travel.","body":"Compare routes through shaded streets, parks and quiet courtyards on a miniature city.","color":"53d989"},"b4":{"id":"b4","name":"Inside the engine","brand":"NVIDIA","sub":"Computing","mood":"Electric","promise":"An interactive tour of a graphics processor.","body":"Trace a ray of light across the chip as it becomes a reflection in a rendered scene.","color":"a7e73c"},"b5":{"id":"b5","name":"Color in motion","brand":"Adobe","sub":"Creative tools","mood":"Focused","promise":"A color study that starts with a single gesture.","body":"Aero turns a brush movement into a ribbon of color that changes with its speed.","color":"ff6664"},"b6":{"id":"b6","name":"Follow the sound","brand":"Sony","sub":"Audio","mood":"Inspired","promise":"A listening room you can explore.","body":"Move between instruments to hear how their positions change a live recording.","color":"afa5ff"},"b7":{"id":"b7","name":"Open the sky","brand":"Samsung","sub":"Foldable displays","mood":"Curious","promise":"A night sky that unfolds on a pocket screen.","body":"Open the display to turn a single star into a guided tour of its constellation.","color":"619cff"},"b8":{"id":"b8","name":"The silicon tour","brand":"Intel","sub":"Chip design","mood":"Electric","promise":"A closer look at how a processor takes shape.","body":"Follow one circuit from an iridescent wafer to its place inside a laptop.","color":"51d8fa"},"b9":{"id":"b9","name":"Draw the line","brand":"BMW","sub":"Mobility","mood":"Focused","promise":"See the airflow around a virtual coupe.","body":"Change the shape of a model coupe and watch the airflow bend around it.","color":"67baff"},"b25":{"id":"b25","alias":"r129","name":"Copper roads","brand":"AMD","sub":"Processors","mood":"Focused","promise":"A closer look at the paths inside a chip.","body":"Follow one signal from a processor socket through a landscape of copper tracks.","color":"ff764c"},"b26":{"id":"b26","alias":"r65","name":"Behind the mic","brand":"Shure","sub":"Broadcasting","mood":"Inspired","promise":"A sound check for a first recording.","body":"Hear how proximity and room reflections affect the warmth of a speaking voice.","color":"bcee66"},"b27":{"id":"b27","alias":"r35","name":"One good frame","brand":"Fujifilm","sub":"Instant cameras","mood":"Curious","promise":"A portrait lesson in a single exposure.","body":"Aero finds a patch of natural light, frames the subject and waits for the print.","color":"56e0b0"},"r17":{"id":"r17","name":"Copper Detective","mood":"Curious","sub":"Aero","color":"9dccc6"},"r18":{"id":"r18","name":"Pearl Captain","mood":"Bold","sub":"Aero","color":"f29777"},"r19":{"id":"r19","name":"Stage Magic","mood":"Playful","sub":"Aero","color":"dbb484"},"r20":{"id":"r20","name":"Tiny Knight","mood":"Noble","sub":"Aero","color":"75acd9"},"r44":{"id":"r44","name":"Clockwork Owl","mood":"Curious","sub":"Aero","color":"ffc997"},"r77":{"id":"r77","name":"Desert Reel","mood":"Bold","sub":"Aero","color":"d7b4e9"},"r51":{"id":"r51","name":"Azure Key","mood":"Curious","sub":"Aero","color":"68daef"},"r49":{"id":"r49","name":"Sun Guild","mood":"Proud","sub":"Aero","color":"d7b4e9"},"r79":{"id":"r79","name":"Night Detective","mood":"Mysterious","sub":"Aero","color":"68daef"},"x37":{"id":"x37","name":"Signal Cape","mood":"Brave","sub":"Aero","color":"f29777"},"x39":{"id":"x39","name":"Solar Guardian","mood":"Brave","sub":"Aero","color":"75acd9"},"x40":{"id":"x40","name":"Rescue Race","mood":"Gentle","sub":"Aero","color":"d7b4e9"},"r21":{"id":"r21","name":"First Seed","mood":"Hopeful","sub":"Aero","color":"d7b4e9"},"r22":{"id":"r22","name":"Clean Beach","mood":"Determined","sub":"Aero","color":"e4e688"},"r24":{"id":"r24","name":"Shelter Friend","mood":"Gentle","sub":"Aero","color":"ffc97a"},"r74":{"id":"r74","name":"Tree Line","mood":"Hopeful","sub":"Aero","color":"f29777"},"r94":{"id":"r94","name":"Ward Round","mood":"Gentle","sub":"Aero","color":"d7b4e9"},"e56":{"id":"e56","name":"Earth Day","mood":"Hopeful","sub":"Nairobi  /  Kenya","color":"ffc997"},"e57":{"id":"e57","name":"Pride Parade","mood":"Joyful","sub":"São Paulo  /  Brazil","color":"ffb68d"},"e61":{"id":"e61","name":"World Environment Day","mood":"Renewal","sub":"San José  /  Costa Rica","color":"f6be73"},"e58":{"id":"e58","name":"International Day of Yoga","mood":"Peaceful","sub":"Rishikesh  /  India","color":"a8bcff"},"e59":{"id":"e59","name":"World Oceans Day","mood":"Curious","sub":"Bali  /  Indonesia","color":"a0c997"},"r25":{"id":"r25","name":"Loom Song","mood":"Reflective","sub":"Aero","color":"d9adc5"},"r26":{"id":"r26","name":"Pattern Maker","mood":"Joyful","sub":"Aero","color":"f6a4a4"},"r27":{"id":"r27","name":"Drum Lesson","mood":"Playful","sub":"Aero","color":"ffc997"},"r28":{"id":"r28","name":"Indigo Dye","mood":"Focused","sub":"Aero","color":"9dccc6"},"h5":{"id":"h5","name":"At the Wheel","sub":"Ceramics","mood":"Focused","color":"80cbb9"},"h3":{"id":"h3","name":"Flower Market","sub":"Kolkata","mood":"Gentle","color":"a8bcff"},"e70":{"id":"e70","name":"Gion Matsuri","mood":"Awe","sub":"Kyoto  /  Japan","color":"a0c997"},"e97":{"id":"e97","name":"Estonian Song Festival","mood":"Community","sub":"Tallinn  /  Estonia","color":"a8bcff"},"e103":{"id":"e103","name":"Silk and Spices Festival","mood":"Curious","sub":"Bukhara  /  Uzbekistan","color":"f29777"},"e11":{"id":"e11","name":"Día de Muertos","mood":"Remembrance","sub":"Oaxaca  /  Mexico","color":"d7b4e9"},"e93":{"id":"e93","name":"Flower Carpet","mood":"Joyful","sub":"Brussels  /  Belgium","color":"dbb484"},"e78":{"id":"e78","name":"Navratri","mood":"Electric","sub":"Vadodara  /  India","color":"f6be73"},"r30":{"id":"r30","name":"Ink House","mood":"Bold","sub":"Aero","color":"a0c997"},"r31":{"id":"r31","name":"Chair Study","mood":"Curious","sub":"Aero","color":"80cbb9"},"r32":{"id":"r32","name":"Glass Works","mood":"Curious","sub":"Aero","color":"f6be73"},"r155":{"id":"r155","name":"Mural","mood":"Bold","sub":"Aero","color":"f6a4a4"},"b15":{"id":"b15","name":"Make room","brand":"IKEA","sub":"Interiors","mood":"Curious","promise":"One small room with three ways to use it.","body":"Slide the desk, fold away a bed and turn a reading corner into space for guests.","color":"f5d133"},"x60":{"id":"x60","name":"Tessellation","mood":"Curious","sub":"Aero","color":"a0c997"},"x61":{"id":"x61","name":"Kaleidoscope","mood":"Playful","sub":"Aero","color":"80cbb9"},"x6":{"id":"x6","name":"Brush & Ink","mood":"Focused","sub":"Aero","color":"f6be73"},"r33":{"id":"r33","name":"Pocket Sound","mood":"Nostalgic","sub":"Aero","color":"e4e688"},"r34":{"id":"r34","name":"Clock Bench","mood":"Focused","sub":"Aero","color":"68daef"},"r35":{"id":"r35","name":"Flashback","mood":"Playful","sub":"Aero","color":"ffc97a"},"r36":{"id":"r36","name":"Transistor","mood":"Nostalgic","sub":"Aero","color":"dbb484"},"r68":{"id":"r68","name":"Playback","mood":"Electric","sub":"Aero","color":"a8bcff"},"r117":{"id":"r117","name":"Off Air","mood":"Nostalgic","sub":"Aero","color":"e4e688"},"r118":{"id":"r118","name":"After Dark","mood":"Focused","sub":"Aero","color":"68daef"},"r143":{"id":"r143","name":"Tuning Fork","mood":"Curious","sub":"Aero","color":"80cbb9"},"r65":{"id":"r65","name":"On Air","mood":"Focused","sub":"Aero","color":"75acd9"},"r141":{"id":"r141","name":"Battery Swap","mood":"Focused","sub":"Aero","color":"a8bcff"},"r120":{"id":"r120","name":"Amber Radar","mood":"Focused","sub":"Aero","color":"dbb484"},"r37":{"id":"r37","name":"Goodbye","mood":"Wistful","sub":"Aero","color":"75acd9"},"r38":{"id":"r38","name":"A Quiet Friend","mood":"Gentle","sub":"Aero","color":"d7b4e9"},"r39":{"id":"r39","name":"Breakthrough","mood":"Joyful","sub":"Aero","color":"ffb68d"},"r40":{"id":"r40","name":"Wonder","mood":"Curious","sub":"Aero","color":"a8bcff"},"r85":{"id":"r85","name":"Fine Landing","mood":"Gentle","sub":"Aero","color":"a8bcff"},"r86":{"id":"r86","name":"Red Tail","mood":"Peaceful","sub":"Aero","color":"a0c997"},"e55":{"id":"e55","name":"New Year’s Eve","mood":"Energetic","sub":"New York City  /  United States","color":"f6a4a4"},"e62":{"id":"e62","name":"International Jazz Day","mood":"Energetic","sub":"New Orleans  /  United States","color":"e4e688"},"e63":{"id":"e63","name":"Earth Hour","mood":"Reflective","sub":"Singapore  /  Singapore","color":"68daef"},"e71":{"id":"e71","name":"Mardi Gras","mood":"Mischief","sub":"New Orleans  /  United States","color":"d9adc5"},"e72":{"id":"e72","name":"Hogmanay","mood":"Joyful","sub":"Edinburgh  /  Scotland","color":"f6a4a4"},"e68":{"id":"e68","name":"Cannes Film Festival","mood":"Glamour","sub":"Cannes  /  France","color":"ffb68d"},"r42":{"id":"r42","name":"Sporelight","mood":"Dreamy","sub":"Aero","color":"80cbb9"},"r43":{"id":"r43","name":"Gatekeeper","mood":"Adventurous","sub":"Aero","color":"f6a4a4"},"x46":{"id":"x46","name":"Phoenix Fire","mood":"Brave","sub":"Aero","color":"ffc997"},"x47":{"id":"x47","name":"Lotus Throne","mood":"Awe","sub":"Aero","color":"9dccc6"},"x48":{"id":"x48","name":"Basilisk","mood":"Adventurous","sub":"Aero","color":"f29777"},"r45":{"id":"r45","name":"Flour Hour","mood":"Playful","sub":"Aero","color":"9dccc6"},"r46":{"id":"r46","name":"Chai Steam","mood":"Cozy","sub":"Aero","color":"f29777"},"r47":{"id":"r47","name":"Red Counter","mood":"Cozy","sub":"Aero","color":"dbb484"},"r48":{"id":"r48","name":"Pink Confection","mood":"Joyful","sub":"Aero","color":"75acd9"},"r91":{"id":"r91","name":"Porcelain Tea","mood":"Cozy","sub":"Aero","color":"ffc97a"},"r133":{"id":"r133","name":"Morning Cook","mood":"Joyful","sub":"Aero","color":"d7b4e9"},"e76":{"id":"e76","name":"Pongal","mood":"Gratitude","sub":"Madurai  /  India","color":"dbb484"},"b23":{"id":"b23","name":"Notes of origin","brand":"Starbucks","sub":"Coffee","mood":"Curious","promise":"A tasting table for the first cup of the day.","body":"Compare two brewing methods and collect the aromas you notice in each cup.","color":"53d79f"},"x5":{"id":"x5","name":"Lemon & Stone","mood":"Joyful","sub":"Aero","color":"80cbb9"},"x69":{"id":"x69","name":"Spring Basket","mood":"Gentle","sub":"Aero","color":"ffb68d"},"x82":{"id":"x82","name":"Soft Serve","mood":"Joyful","sub":"Aero","color":"ffc97a"},"r50":{"id":"r50","name":"Canyon Express","mood":"Adventurous","sub":"Aero","color":"e4e688"},"r52":{"id":"r52","name":"Lunar Patrol","mood":"Determined","sub":"Aero","color":"ffc97a"},"x38":{"id":"x38","name":"Ice Defender","mood":"Determined","sub":"Aero","color":"dbb484"},"x59":{"id":"x59","name":"Puzzle Vault","mood":"Mysterious","sub":"Aero","color":"a8bcff"},"r53":{"id":"r53","name":"Final Move","mood":"Focused","sub":"Aero","color":"d9adc5"},"r55":{"id":"r55","name":"Tiny Kart","mood":"Playful","sub":"Aero","color":"ffc997"},"r56":{"id":"r56","name":"Sand Castle","mood":"Playful","sub":"Aero","color":"9dccc6"},"r128":{"id":"r128","name":"Street Court","mood":"Energetic","sub":"Aero","color":"ffc997"},"b16":{"id":"b16","name":"Bridge builders","brand":"LEGO","sub":"Creative play","mood":"Electric","promise":"A bridge challenge for a pair of curious builders.","body":"Take turns adding colorful pieces until a little train can cross the gap.","color":"ff5c4d"},"x57":{"id":"x57","name":"Pixel Dash","mood":"Playful","sub":"Aero","color":"d7b4e9"},"x58":{"id":"x58","name":"Game Night","mood":"Electric","sub":"Aero","color":"ffb68d"},"r58":{"id":"r58","name":"First Flight","mood":"Brave","sub":"Aero","color":"a0c997"},"r59":{"id":"r59","name":"Bronze Age","mood":"Curious","sub":"Aero","color":"80cbb9"},"r92":{"id":"r92","name":"The Gear","mood":"Curious","sub":"Aero","color":"dbb484"},"r107":{"id":"r107","name":"Red Dunes","mood":"Adventurous","sub":"Aero","color":"68daef"},"e12":{"id":"e12","name":"Balloon Fiesta","mood":"Awe","sub":"Cusco  /  Peru","color":"ffb68d"},"x10":{"id":"x10","name":"Legacy Racer","mood":"Nostalgic","sub":"Aero","color":"dbb484"},"x105":{"id":"x105","name":"Globe Room","mood":"Inspired","sub":"Aero","color":"dbb484"},"x84":{"id":"x84","name":"Contact Print","mood":"Focused","sub":"Aero","color":"f6a4a4"},"e3":{"id":"e3","name":"Lunar New Year","mood":"Energetic","sub":"Hong Kong  /  China","color":"a0c997"},"e37":{"id":"e37","name":"Diwali","mood":"Warmth","sub":"Jaipur  /  India","color":"dbb484"},"e38":{"id":"e38","name":"Eid al-Fitr","mood":"Community","sub":"Kuala Lumpur  /  Malaysia","color":"75acd9"},"e39":{"id":"e39","name":"Nowruz","mood":"Renewal","sub":"Tehran  /  Iran","color":"d7b4e9"},"e42":{"id":"e42","name":"Hanukkah","mood":"Peaceful","sub":"Old City  /  Jerusalem","color":"a0c997"},"e43":{"id":"e43","name":"Christmas Markets","mood":"Cozy","sub":"Strasbourg  /  France","color":"d9adc5"},"e44":{"id":"e44","name":"Ramadan Nights","mood":"Reflective","sub":"Cairo  /  Egypt","color":"f6a4a4"},"h2":{"id":"h2","name":"Festival of Light","sub":"Diwali","mood":"Peaceful","color":"ffb68d"},"e106":{"id":"e106","name":"Tết","mood":"Joyful","sub":"Hồ Chí Minh City  /  Vietnam","color":"f6be73"},"x67":{"id":"x67","name":"Winter Mail","mood":"Cozy","sub":"Aero","color":"75acd9"},"x68":{"id":"x68","name":"Pumpkin Patch","mood":"Playful","sub":"Aero","color":"d7b4e9"},"r61":{"id":"r61","name":"Wool World","mood":"Cozy","sub":"Aero","color":"e4e688"},"r64":{"id":"r64","name":"Porcelain","mood":"Peaceful","sub":"Aero","color":"dbb484"},"x24":{"id":"x24","name":"Shadow Play","mood":"Mysterious","sub":"Aero","color":"e4e688"},"r66":{"id":"r66","name":"Follow Spot","mood":"Dramatic","sub":"Aero","color":"d7b4e9"},"r67":{"id":"r67","name":"Rushes","mood":"Reflective","sub":"Aero","color":"ffb68d"},"r78":{"id":"r78","name":"Backlot","mood":"Focused","sub":"Aero","color":"e4e688"},"r80":{"id":"r80","name":"Hidden Reel","mood":"Dreamy","sub":"Aero","color":"ffc97a"},"r135":{"id":"r135","name":"Live Desk","mood":"Curious","sub":"Aero","color":"68daef"},"b20":{"id":"b20","name":"Behind the frame","brand":"Netflix","sub":"Cinema","mood":"Electric","promise":"A film set where the audience chooses the light.","body":"Revisit one scene in three moods by shifting the color and direction of the lamps.","color":"ff4a52"},"x32":{"id":"x32","name":"Red Carpet","mood":"Proud","sub":"Aero","color":"a0c997"},"x33":{"id":"x33","name":"Movie Flash","mood":"Focused","sub":"Aero","color":"80cbb9"},"x34":{"id":"x34","name":"Encore","mood":"Electric","sub":"Aero","color":"f6be73"},"r69":{"id":"r69","name":"Air Mail","mood":"Playful","sub":"Aero","color":"a0c997"},"r70":{"id":"r70","name":"Postscript","mood":"Gentle","sub":"Aero","color":"80cbb9"},"r71":{"id":"r71","name":"Salt Letter","mood":"Wistful","sub":"Aero","color":"f6a4a4"},"r72":{"id":"r72","name":"First Post","mood":"Hopeful","sub":"Aero","color":"ffc997"},"r102":{"id":"r102","name":"Side by Side","mood":"Peaceful","sub":"Aero","color":"f29777"},"x108":{"id":"x108","name":"Pin Drop","mood":"Wistful","sub":"Aero","color":"e4e688"},"e82":{"id":"e82","name":"Day of the Little Candles","mood":"Warmth","sub":"Bogotá  /  Colombia","color":"d9adc5"},"r73":{"id":"r73","name":"Coast Watch","mood":"Brave","sub":"Aero","color":"9dccc6"},"r75":{"id":"r75","name":"Relief Flight","mood":"Brave","sub":"Aero","color":"dbb484"},"r76":{"id":"r76","name":"Map Room","mood":"Focused","sub":"Aero","color":"75acd9"},"r93":{"id":"r93","name":"Fire Watch","mood":"Brave","sub":"Aero","color":"75acd9"},"r134":{"id":"r134","name":"Eye of the Storm","mood":"Alert","sub":"Aero","color":"e4e688"},"x18":{"id":"x18","name":"Sunset Tower","mood":"Quiet","sub":"Aero","color":"ffc997"},"r130":{"id":"r130","name":"Last Light","mood":"Hopeful","sub":"Aero","color":"f29777"},"r81":{"id":"r81","name":"Cello Suite","mood":"Reflective","sub":"Aero","color":"d9adc5"},"r82":{"id":"r82","name":"Blue Note","mood":"Soulful","sub":"Aero","color":"f6a4a4"},"r83":{"id":"r83","name":"Backbeat","mood":"Energetic","sub":"Aero","color":"ffc997"},"r84":{"id":"r84","name":"Guitar Hero","mood":"Electric","sub":"Aero","color":"9dccc6"},"r104":{"id":"r104","name":"Shared Tune","mood":"Joyful","sub":"Aero","color":"75acd9"},"h8":{"id":"h8","name":"After Hours","sub":"Sound studio","mood":"Soulful","color":"9dccc6"},"e98":{"id":"e98","name":"Fête de la Musique","mood":"Energetic","sub":"Paris  /  France","color":"a0c997"},"x77":{"id":"x77","name":"Bass Line","mood":"Electric","sub":"Aero","color":"dbb484"},"x78":{"id":"x78","name":"Fret","mood":"Inspired","sub":"Aero","color":"80cbb9"},"r87":{"id":"r87","name":"Blue Planet","mood":"Playful","sub":"Aero","color":"80cbb9"},"r88":{"id":"r88","name":"Quiet Rain","mood":"Quiet","sub":"Aero","color":"f6be73"},"r122":{"id":"r122","name":"Glass Garden","mood":"Peaceful","sub":"Aero","color":"d7b4e9"},"r159":{"id":"r159","name":"The Mist","mood":"Quiet","sub":"Aero","color":"dbb484"},"r162":{"id":"r162","name":"Mangrove","mood":"Curious","sub":"Aero","color":"e4e688"},"x52":{"id":"x52","name":"Cedar Giants","mood":"Awe","sub":"Aero","color":"e4e688"},"x51":{"id":"x51","name":"Dandelion","mood":"Hopeful","sub":"Aero","color":"f6be73"},"x54":{"id":"x54","name":"Moss Carpet","mood":"Curious","sub":"Aero","color":"ffc97a"},"r89":{"id":"r89","name":"True North","mood":"Adventurous","sub":"Aero","color":"e4e688"},"x73":{"id":"x73","name":"Sapphire Eye","mood":"Focused","sub":"Aero","color":"f6a4a4"},"x74":{"id":"x74","name":"Busy Bee","mood":"Gentle","sub":"Aero","color":"ffc997"},"r95":{"id":"r95","name":"Cabinetmaker","mood":"Focused","sub":"Aero","color":"ffb68d"},"r96":{"id":"r96","name":"Takeoff","mood":"Adventurous","sub":"Aero","color":"a8bcff"},"r136":{"id":"r136","name":"Wild Lens","mood":"Adventurous","sub":"Aero","color":"ffc97a"},"x15":{"id":"x15","name":"Hangar Nine","mood":"Focused","sub":"Aero","color":"ffc97a"},"x50":{"id":"x50","name":"Peony Lab","mood":"Curious","sub":"Aero","color":"80cbb9"},"r97":{"id":"r97","name":"Window Garden","mood":"Dreamy","sub":"Aero","color":"a0c997"},"r98":{"id":"r98","name":"Recycle Room","mood":"Playful","sub":"Aero","color":"80cbb9"},"r99":{"id":"r99","name":"Cursor","mood":"Electric","sub":"Aero","color":"f6a4a4"},"r100":{"id":"r100","name":"Docklands","mood":"Quiet","sub":"Aero","color":"ffc997"},"r119":{"id":"r119","name":"Projection","mood":"Curious","sub":"Aero","color":"ffc97a"},"r129":{"id":"r129","name":"Copper Line","mood":"Focused","sub":"Aero","color":"9dccc6"},"x55":{"id":"x55","name":"Server Dawn","mood":"Focused","sub":"Aero","color":"d9adc5"},"x56":{"id":"x56","name":"Neural Garden","mood":"Dreamy","sub":"Aero","color":"f6a4a4"},"r101":{"id":"r101","name":"In Step","mood":"Energetic","sub":"Aero","color":"9dccc6"},"r103":{"id":"r103","name":"Hand Off","mood":"Energetic","sub":"Aero","color":"dbb484"},"r105":{"id":"r105","name":"Paris Morning","mood":"Romantic","sub":"Aero","color":"d7b4e9"},"r106":{"id":"r106","name":"Stone Light","mood":"Quiet","sub":"Aero","color":"e4e688"},"r108":{"id":"r108","name":"Night Crossing","mood":"Electric","sub":"Aero","color":"ffc97a"},"r112":{"id":"r112","name":"White Marble","mood":"Reverent","sub":"Aero","color":"9dccc6"},"r157":{"id":"r157","name":"Red Canyon","mood":"Adventurous","sub":"Aero","color":"9dccc6"},"r160":{"id":"r160","name":"Sand Rider","mood":"Adventurous","sub":"Aero","color":"75acd9"},"x35":{"id":"x35","name":"High Line","mood":"Adventurous","sub":"Aero","color":"e4e688"},"x36":{"id":"x36","name":"Night Signs","mood":"Dramatic","sub":"Aero","color":"9dccc6"},"r109":{"id":"r109","name":"Candle Row","mood":"Quiet","sub":"Aero","color":"d9adc5"},"r110":{"id":"r110","name":"Temple Path","mood":"Reflective","sub":"Aero","color":"f6a4a4"},"r111":{"id":"r111","name":"Blue Arch","mood":"Peaceful","sub":"Aero","color":"ffc997"},"e8":{"id":"e8","name":"Vesak","mood":"Reflective","sub":"Colombo  /  Sri Lanka","color":"f29777"},"e28":{"id":"e28","name":"Timkat","mood":"Reverent","sub":"Gondar  /  Ethiopia","color":"ffc997"},"e105":{"id":"e105","name":"Thaipusam","mood":"Reverent","sub":"Batu Caves  /  Malaysia","color":"75acd9"},"e79":{"id":"e79","name":"Hemis Festival","mood":"Awe","sub":"Ladakh  /  India","color":"e4e688"},"h7":{"id":"h7","name":"First Light","sub":"Astronomy","mood":"Curious","color":"e4e688"},"x9":{"id":"x9","name":"Moonlight Lab","mood":"Quiet","sub":"Aero","color":"f29777"},"x107":{"id":"x107","name":"Topographic","mood":"Focused","sub":"Aero","color":"f6be73"},"x88":{"id":"x88","name":"Arcade Glow","mood":"Playful","sub":"Aero","color":"a0c997"},"x106":{"id":"x106","name":"Blue Atlas","mood":"Curious","sub":"Aero","color":"80cbb9"},"r123":{"id":"r123","name":"Still House","mood":"Quiet","sub":"Aero","color":"ffb68d"},"x75":{"id":"x75","name":"Still White","mood":"Quiet","sub":"Aero","color":"9dccc6"},"r125":{"id":"r125","name":"Night Match","mood":"Focused","sub":"Aero","color":"a0c997"},"r126":{"id":"r126","name":"Breakaway","mood":"Energetic","sub":"Aero","color":"80cbb9"},"r127":{"id":"r127","name":"Powder Run","mood":"Adventurous","sub":"Aero","color":"f6a4a4"},"e67":{"id":"e67","name":"Berlin Marathon","mood":"Determined","sub":"Berlin  /  Germany","color":"d7b4e9"},"b17":{"id":"b17","name":"Find your pace","brand":"Nike","sub":"Running","mood":"Focused","promise":"A running partner for a first lap.","body":"Choose a comfortable rhythm and follow Aero’s light along the track.","color":"ff7042"},"b18":{"id":"b18","name":"First touch","brand":"adidas","sub":"Football","mood":"Inspired","promise":"A practice wall that sends the ball back.","body":"Light up a target, play a pass and try a new angle on the rebound.","color":"82f3ca"},"h1":{"id":"h1","name":"Regatta","sub":"Open water","mood":"Brave","color":"d7b4e9"},"x89":{"id":"x89","name":"Half Court","mood":"Energetic","sub":"Aero","color":"80cbb9"},"x90":{"id":"x90","name":"Iron","mood":"Determined","sub":"Aero","color":"f6be73"},"x20":{"id":"x20","name":"Shore Break","mood":"Playful","sub":"Aero","color":"f29777"},"r131":{"id":"r131","name":"Build Plate","mood":"Curious","sub":"Aero","color":"dbb484"},"x45":{"id":"x45","name":"Woven Steel","mood":"Curious","sub":"Aero","color":"f6a4a4"},"x85":{"id":"x85","name":"Field Lens","mood":"Curious","sub":"Aero","color":"d7b4e9"},"r137":{"id":"r137","name":"Saturn Return","mood":"Dreamy","sub":"Aero","color":"d9adc5"},"r138":{"id":"r138","name":"Quiet Orbit","mood":"Quiet","sub":"Aero","color":"f6a4a4"},"r140":{"id":"r140","name":"Ignition","mood":"Energetic","sub":"Aero","color":"9dccc6"},"e47":{"id":"e47","name":"Matariki","mood":"Reflective","sub":"Auckland  /  New Zealand","color":"f29777"},"x8":{"id":"x8","name":"Red Planet","mood":"Adventurous","sub":"Aero","color":"9dccc6"},"r142":{"id":"r142","name":"Measure Twice","mood":"Focused","sub":"Aero","color":"a0c997"},"r144":{"id":"r144","name":"Service Bay","mood":"Determined","sub":"Aero","color":"f6be73"},"x65":{"id":"x65","name":"Scrapyard","mood":"Determined","sub":"Aero","color":"f29777"},"r145":{"id":"r145","name":"Apex","mood":"Energetic","sub":"Aero","color":"e4e688"},"r146":{"id":"r146","name":"Two Wheels","mood":"Adventurous","sub":"Aero","color":"68daef"},"r147":{"id":"r147","name":"Steam Valley","mood":"Nostalgic","sub":"Aero","color":"ffc97a"},"r148":{"id":"r148","name":"Deep Dive","mood":"Curious","sub":"Aero","color":"dbb484"},"b10":{"id":"b10","name":"A quieter block","brand":"Toyota","sub":"Urban design","mood":"Inspired","promise":"A neighborhood designed around less traffic.","body":"Test where to place a small shared shuttle stop on a street filled with pedestrians.","color":"ff6059"},"b11":{"id":"b11","name":"The last mile","brand":"Tata Motors","sub":"Electric transport","mood":"Curious","promise":"A charging stop designed for a working day.","body":"Choose a stop that fits a delivery driver’s route and leaves time for a tea break.","color":"46b3fa"},"x11":{"id":"x11","name":"Alpine Curve","mood":"Energetic","sub":"Aero","color":"75acd9"},"x14":{"id":"x14","name":"Floatplane","mood":"Adventurous","sub":"Aero","color":"a8bcff"},"e1":{"id":"e1","name":"Holi","mood":"Joyful","sub":"Mathura  /  India","color":"ffb68d"},"e2":{"id":"e2","name":"Songkran","mood":"Playful","sub":"Chiang Mai  /  Thailand","color":"a8bcff"},"e4":{"id":"e4","name":"Hanami","mood":"Peaceful","sub":"Tokyo  /  Japan","color":"80cbb9"},"e5":{"id":"e5","name":"Dashain","mood":"Awe","sub":"Kathmandu  /  Nepal","color":"f6be73"},"e6":{"id":"e6","name":"Mid-Autumn Festival","mood":"Warmth","sub":"Hội An  /  Vietnam","color":"e4e688"},"e7":{"id":"e7","name":"Naadam","mood":"Proud","sub":"Ulaanbaatar  /  Mongolia","color":"68daef"},"e9":{"id":"e9","name":"Chuseok","mood":"Gratitude","sub":"Seoul  /  South Korea","color":"dbb484"},"e108":{"id":"e108","name":"Bun Pi Mai","mood":"Playful","sub":"Luang Prabang  /  Laos","color":"68daef"},"e10":{"id":"e10","name":"Rio Carnival","mood":"Electric","sub":"Rio de Janeiro  /  Brazil","color":"75acd9"},"e13":{"id":"e13","name":"Québec Winter Carnival","mood":"Adventurous","sub":"Albuquerque  /  United States","color":"a8bcff"},"e14":{"id":"e14","name":"Trinidad Carnival","mood":"Playful","sub":"Québec City  /  Canada","color":"a0c997"},"e15":{"id":"e15","name":"Carnival","mood":"Energetic","sub":"Port of Spain  /  Trinidad and Tobago","color":"d9adc5"},"e16":{"id":"e16","name":"Festival of the Flowers","mood":"Joyful","sub":"Medellín  /  Colombia","color":"f6a4a4"},"e17":{"id":"e17","name":"Tango Festival","mood":"Romantic","sub":"Buenos Aires  /  Argentina","color":"ffc997"},"e18":{"id":"e18","name":"Kite Festival","mood":"Awe","sub":"Sumpango  /  Guatemala","color":"9dccc6"},"e89":{"id":"e89","name":"Calgary Stampede","mood":"Adventurous","sub":"Calgary  /  Canada","color":"f6be73"},"e85":{"id":"e85","name":"Barranquilla Carnival","mood":"Playful","sub":"Barranquilla  /  Colombia","color":"ffb68d"},"e84":{"id":"e84","name":"Crop Over","mood":"Joyful","sub":"Bridgetown  /  Barbados","color":"ffc997"},"e19":{"id":"e19","name":"Carnival of Venice","mood":"Mysterious","sub":"Venice  /  Italy","color":"f29777"},"e20":{"id":"e20","name":"Tulip Festival","mood":"Joyful","sub":"Amsterdam  /  Netherlands","color":"dbb484"},"e21":{"id":"e21","name":"La Tomatina","mood":"Mischief","sub":"Buñol  /  Spain","color":"75acd9"},"e22":{"id":"e22","name":"Bastille Day","mood":"Proud","sub":"Paris  /  France","color":"f6be73"},"e23":{"id":"e23","name":"Up Helly Aa","mood":"Awe","sub":"Lerwick  /  Scotland","color":"e4e688"},"e24":{"id":"e24","name":"Midsummer","mood":"Peaceful","sub":"Dalarna  /  Sweden","color":"68daef"},"e25":{"id":"e25","name":"Oktoberfest","mood":"Joyful","sub":"Munich  /  Germany","color":"ffc97a"},"e26":{"id":"e26","name":"St Patrick’s Day","mood":"Joyful","sub":"Dublin  /  Ireland","color":"d9adc5"},"e27":{"id":"e27","name":"Fête des Lumières","mood":"Awe","sub":"Lyon  /  France","color":"f6a4a4"},"e91":{"id":"e91","name":"Fallas","mood":"Awe","sub":"València  /  Spain","color":"68daef"},"e96":{"id":"e96","name":"Vienna Opera Ball","mood":"Elegance","sub":"Vienna  /  Austria","color":"ffb68d"},"e94":{"id":"e94","name":"Bonfires of Saint John","mood":"Warmth","sub":"Alicante  /  Spain","color":"75acd9"},"e29":{"id":"e29","name":"Durbar Festival","mood":"Proud","sub":"Kano  /  Nigeria","color":"ffb68d"},"e30":{"id":"e30","name":"Cape Town Jazz Festival","mood":"Energetic","sub":"Cape Town  /  South Africa","color":"a8bcff"},"e31":{"id":"e31","name":"Rose Festival","mood":"Joyful","sub":"Kalaat M’Gouna  /  Morocco","color":"a0c997"},"e32":{"id":"e32","name":"Gnaoua Festival","mood":"Electric","sub":"Essaouira  /  Morocco","color":"80cbb9"},"e33":{"id":"e33","name":"Homowo","mood":"Community","sub":"Accra  /  Ghana","color":"f6be73"},"e34":{"id":"e34","name":"Mombasa Carnival","mood":"Playful","sub":"Mombasa  /  Kenya","color":"e4e688"},"e35":{"id":"e35","name":"Lake of Stars","mood":"Dreamy","sub":"Lake Malawi  /  Malawi","color":"68daef"},"e36":{"id":"e36","name":"Carthage Festival","mood":"Awe","sub":"Carthage  /  Tunisia","color":"f29777"},"r150":{"id":"r150","name":"Low Light","mood":"Awe","sub":"Aero","color":"d7b4e9"},"e40":{"id":"e40","name":"Sky Lantern Festival","mood":"Awe","sub":"Pingxi  /  Taiwan","color":"ffb68d"},"e41":{"id":"e41","name":"Ganesh Chaturthi","mood":"Electric","sub":"Mumbai  /  India","color":"a8bcff"},"e45":{"id":"e45","name":"Loy Krathong","mood":"Peaceful","sub":"Sukhothai  /  Thailand","color":"ffc997"},"e54":{"id":"e54","name":"Yi Peng","mood":"Dreamy","sub":"Chiang Mai  /  Thailand","color":"d9adc5"},"e95":{"id":"e95","name":"Lucia Day","mood":"Peaceful","sub":"Stockholm  /  Sweden","color":"d7b4e9"},"e46":{"id":"e46","name":"Vivid Sydney","mood":"Electric","sub":"Sydney  /  Australia","color":"9dccc6"},"e48":{"id":"e48","name":"Boryeong Mud Festival","mood":"Playful","sub":"Boryeong  /  South Korea","color":"dbb484"},"e49":{"id":"e49","name":"Sinulog Festival","mood":"Energetic","sub":"Cebu  /  Philippines","color":"75acd9"},"e50":{"id":"e50","name":"Bali Kite Festival","mood":"Adventurous","sub":"Bali  /  Indonesia","color":"f6be73"},"e51":{"id":"e51","name":"Hibiscus Festival","mood":"Joyful","sub":"Suva  /  Fiji","color":"e4e688"},"e52":{"id":"e52","name":"Sapporo Snow Festival","mood":"Awe","sub":"Sapporo  /  Japan","color":"68daef"},"e53":{"id":"e53","name":"Dragon Boat Festival","mood":"Determined","sub":"Kaohsiung  /  Taiwan","color":"ffc97a"},"e104":{"id":"e104","name":"Chingay Parade","mood":"Electric","sub":"Singapore  /  Singapore","color":"dbb484"},"e107":{"id":"e107","name":"Bon Om Touk","mood":"Energetic","sub":"Phnom Penh  /  Cambodia","color":"e4e688"},"e64":{"id":"e64","name":"Pushkar Camel Fair","mood":"Adventurous","sub":"Pushkar  /  India","color":"f29777"},"e65":{"id":"e65","name":"Montréal Jazz Festival","mood":"Electric","sub":"Montréal  /  Canada","color":"dbb484"},"e66":{"id":"e66","name":"King’s Day","mood":"Joyful","sub":"Utrecht  /  Netherlands","color":"75acd9"},"e69":{"id":"e69","name":"Uttarayan","mood":"Playful","sub":"Ahmedabad  /  India","color":"a8bcff"},"e100":{"id":"e100","name":"Dubai Shopping Festival","mood":"Electric","sub":"Dubai  /  United Arab Emirates","color":"f6a4a4"},"e73":{"id":"e73","name":"Durga Puja","mood":"Awe","sub":"Kolkata  /  India","color":"ffc997"},"e74":{"id":"e74","name":"Onam","mood":"Joyful","sub":"Kochi  /  India","color":"9dccc6"},"e75":{"id":"e75","name":"Lohri","mood":"Community","sub":"Amritsar  /  India","color":"f29777"},"e77":{"id":"e77","name":"Hornbill Festival","mood":"Energetic","sub":"Kisama  /  India","color":"75acd9"},"e80":{"id":"e80","name":"Rann Utsav","mood":"Dreamy","sub":"Kutch  /  India","color":"68daef"},"e81":{"id":"e81","name":"Rongali Bihu","mood":"Joyful","sub":"Guwahati  /  India","color":"ffc97a"},"e83":{"id":"e83","name":"Junkanoo","mood":"Energetic","sub":"Nassau  /  Bahamas","color":"f6a4a4"},"e86":{"id":"e86","name":"Carnival of Oruro","mood":"Awe","sub":"Oruro  /  Bolivia","color":"a8bcff"},"e87":{"id":"e87","name":"Rose Parade","mood":"Joyful","sub":"Pasadena  /  United States","color":"a0c997"},"e88":{"id":"e88","name":"Thanksgiving Parade","mood":"Joyful","sub":"New York City  /  United States","color":"80cbb9"},"e90":{"id":"e90","name":"Fiestas Patrias","mood":"Proud","sub":"Santiago  /  Chile","color":"e4e688"},"e92":{"id":"e92","name":"Sanremo Music Festival","mood":"Glamour","sub":"Sanremo  /  Italy","color":"f29777"},"e99":{"id":"e99","name":"Edinburgh Festival Fringe","mood":"Mischief","sub":"Edinburgh  /  Scotland","color":"d9adc5"},"e101":{"id":"e101","name":"Qatar National Day","mood":"Proud","sub":"Doha  /  Qatar","color":"ffc997"},"e102":{"id":"e102","name":"Nauryz","mood":"Renewal","sub":"Almaty  /  Kazakhstan","color":"9dccc6"},"b12":{"id":"b12","name":"The wing lab","brand":"Airbus","sub":"Aviation","mood":"Electric","promise":"A small flight lesson at the edge of a wing.","body":"Aero moves a wing flap to reveal how it changes the flow of air.","color":"63d4fe"},"b13":{"id":"b13","name":"Inside the box","brand":"Amazon","sub":"Packaging","mood":"Focused","promise":"A packing puzzle that measures empty space.","body":"Fit three objects into one carton and see how much packing material each layout uses.","color":"ffb63f"},"b14":{"id":"b14","name":"Across the city","brand":"DHL","sub":"Logistics","mood":"Inspired","promise":"A street-level view of a parcel’s journey.","body":"Route a package from a neighborhood hub to its final stop by cargo bicycle.","color":"ffd136"},"b28":{"id":"b28","alias":"r130","name":"Facing the sun","brand":"Panasonic","sub":"Solar energy","mood":"Electric","promise":"A small solar field that follows the light.","body":"Change a module’s angle to see how shade and reflected light move across the glass.","color":"6ccaf3"},"b29":{"id":"b29","alias":"r146","name":"The long bend","brand":"Honda","sub":"Motorcycles","mood":"Focused","promise":"A rider’s view of the road through a pass.","body":"Study the changing outline of an alpine road from the saddle of a miniature touring bike.","color":"fd806d"},"b30":{"id":"b30","alias":"r147","name":"Steel and steam","brand":"Alstom","sub":"Railways","mood":"Inspired","promise":"A journey through the age of steam.","body":"Explore how a railway bridge carries the weight of a locomotive across a valley.","color":"f99b8b"},"b19":{"id":"b19","name":"The listening garden","brand":"Spotify","sub":"Music","mood":"Curious","promise":"A garden that grows with a listening session.","body":"Each new sound adds a leaf or a bloom to a shared musical landscape.","color":"4fe48a"},"b21":{"id":"b21","name":"A second factory","brand":"Siemens","sub":"Industrial design","mood":"Focused","promise":"A miniature factory for testing a new layout.","body":"Rearrange a virtual assembly line and spot the station holding up the rest.","color":"26e5ce"},"b22":{"id":"b22","name":"A closer look","brand":"Canon","sub":"Imaging","mood":"Inspired","promise":"A macro safari for the smallest details.","body":"Aero guides a first-time photographer from a garden view to a single drop of dew.","color":"ff625b"},"b24":{"id":"b24","name":"Travel wallet","brand":"Visa","sub":"Travel","mood":"Electric","promise":"A currency display for the market stall.","body":"Preview a sample purchase in two currencies before choosing a payment method.","color":"8aa7ff"},"b34":{"id":"b34","alias":"r125","name":"Under lights","brand":"PUMA","sub":"Cricket","mood":"Inspired","promise":"A fielding session under the floodlights.","body":"Aero watches the flight of a cricket ball and practices a catch on the boundary.","color":"ff995a"},"b35":{"id":"b35","alias":"r45","name":"The first toss","brand":"Domino’s","sub":"Food","mood":"Curious","promise":"A playful introduction to shaping dough.","body":"Aero visits a busy kitchen to learn how a ball of dough becomes a thin pizza base.","color":"76cbfa"},"b36":{"id":"b36","alias":"r136","name":"Beyond the lens","brand":"Nikon","sub":"Wildlife","mood":"Electric","promise":"A field guide to framing wildlife.","body":"Follow the movement of a giraffe as Aero changes focus from the foreground to the horizon.","color":"ffdd43"},"b31":{"id":"b31","alias":"r84","name":"Sound check","brand":"Fender","sub":"Instruments","mood":"Curious","promise":"An electric guitar in a neighborhood garage.","body":"Aero tests a series of pickup settings to find a bright tone for rehearsal.","color":"ff9083"},"b32":{"id":"b32","alias":"r68","name":"Drop the needle","brand":"Pioneer DJ","sub":"Turntables","mood":"Electric","promise":"A first set on a pair of turntables.","body":"Aero looks for the first beat in the grooves of a spinning vinyl record.","color":"f890c3"},"b33":{"id":"b33","alias":"r78","name":"Take one","brand":"Warner Bros.","sub":"Production","mood":"Focused","promise":"A day on a working film set.","body":"Track one shot from the clap of the slate to the moment a director calls cut.","color":"ffe66e"},"r149":{"id":"r149","name":"Kingfisher","mood":"Quiet","sub":"Aero","color":"75acd9"},"r151":{"id":"r151","name":"Panda Keeper","mood":"Gentle","sub":"Aero","color":"ffb68d"},"x72":{"id":"x72","name":"Dew Point","mood":"Curious","sub":"Aero","color":"d9adc5"},"x96":{"id":"x96","name":"Whale Song","mood":"Awe","sub":"Aero","color":"d7b4e9"},"r153":{"id":"r153","name":"Cloud Burst","mood":"Dramatic","sub":"Aero","color":"a0c997"},"r158":{"id":"r158","name":"Outpost","mood":"Brave","sub":"Aero","color":"f29777"},"h4":{"id":"h4","name":"Balloon Fiesta","sub":"Albuquerque","mood":"Joyful","color":"a0c997"},"x104":{"id":"x104","name":"North Star","mood":"Awe","sub":"Aero","color":"f29777"},"x70":{"id":"x70","name":"Thin Air","mood":"Proud","sub":"Aero","color":"a8bcff"},"r161":{"id":"r161","name":"The Crossing","mood":"Dreamy","sub":"Aero","color":"d7b4e9"},"x71":{"id":"x71","name":"River Bend","mood":"Peaceful","sub":"Aero","color":"ffc97a"},"x93":{"id":"x93","name":"Golden Ridge","mood":"Adventurous","sub":"Aero","color":"f29777"},"x95":{"id":"x95","name":"Reef Patrol","mood":"Adventurous","sub":"Aero","color":"75acd9"},"x97":{"id":"x97","name":"Midnight Dive","mood":"Dreamy","sub":"Aero","color":"ffb68d"},"x91":{"id":"x91","name":"Paint Yard","mood":"Bold","sub":"Aero","color":"e4e688"},"x92":{"id":"x92","name":"Metro Piece","mood":"Playful","sub":"Aero","color":"9dccc6"},"h6":{"id":"h6","name":"Glacier Patrol","sub":"Exploration","mood":"Adventurous","color":"f6be73"},"x62":{"id":"x62","name":"Silk Cloud","mood":"Dreamy","sub":"Aero","color":"f6be73"},"x63":{"id":"x63","name":"Blue Drift","mood":"Quiet","sub":"Aero","color":"e4e688"},"x76":{"id":"x76","name":"Coral Void","mood":"Playful","sub":"Aero","color":"f29777"},"x83":{"id":"x83","name":"Dawn Cotton","mood":"Dreamy","sub":"Aero","color":"d9adc5"},"x49":{"id":"x49","name":"Wisteria","mood":"Peaceful","sub":"Aero","color":"dbb484"},"x94":{"id":"x94","name":"Rose Pier","mood":"Reflective","sub":"Aero","color":"dbb484"},"x30":{"id":"x30","name":"Pencil Dash","mood":"Playful","sub":"Aero","color":"ffb68d"},"x66":{"id":"x66","name":"Ink Print","mood":"Brave","sub":"Aero","color":"dbb484"},"x12":{"id":"x12","name":"Wake Line","mood":"Focused","sub":"Aero","color":"d7b4e9"},"x13":{"id":"x13","name":"Electric Blue","mood":"Inspired","sub":"Aero","color":"ffb68d"},"x99":{"id":"x99","name":"Cafe Racer","mood":"Focused","sub":"Aero","color":"ffc97a"},"x16":{"id":"x16","name":"Cloud Pilot","mood":"Determined","sub":"Aero","color":"d9adc5"},"x17":{"id":"x17","name":"Air Show","mood":"Proud","sub":"Aero","color":"f6a4a4"},"x19":{"id":"x19","name":"Palm Cove","mood":"Peaceful","sub":"Aero","color":"9dccc6"},"x21":{"id":"x21","name":"Light Tower","mood":"Dramatic","sub":"Aero","color":"dbb484"},"x22":{"id":"x22","name":"Boardwalk","mood":"Joyful","sub":"Aero","color":"80cbb9"},"x23":{"id":"x23","name":"Silver Rain","mood":"Nostalgic","sub":"Aero","color":"f6be73"},"x43":{"id":"x43","name":"Night Watch","mood":"Mysterious","sub":"Aero","color":"ffc97a"},"x44":{"id":"x44","name":"Dark Mirror","mood":"Reflective","sub":"Aero","color":"d9adc5"},"x26":{"id":"x26","name":"Fairground","mood":"Joyful","sub":"Aero","color":"ffc97a"},"x31":{"id":"x31","name":"Rocket Club","mood":"Adventurous","sub":"Aero","color":"a8bcff"},"x41":{"id":"x41","name":"Night Runner","mood":"Electric","sub":"Aero","color":"ffb68d"},"x42":{"id":"x42","name":"Wire District","mood":"Alert","sub":"Aero","color":"a8bcff"},"x81":{"id":"x81","name":"Laser Room","mood":"Electric","sub":"Aero","color":"68daef"},"x87":{"id":"x87","name":"Data Coast","mood":"Nostalgic","sub":"Aero","color":"a8bcff"},"x53":{"id":"x53","name":"Autumn Canopy","mood":"Quiet","sub":"Aero","color":"68daef"},"x80":{"id":"x80","name":"Pink Horizon","mood":"Dreamy","sub":"Aero","color":"e4e688"},"x64":{"id":"x64","name":"Ochre Wall","mood":"Bold","sub":"Aero","color":"9dccc6"},"x102":{"id":"x102","name":"Blue Gorge","mood":"Peaceful","sub":"Aero","color":"ffc997"},"x79":{"id":"x79","name":"Synth City","mood":"Electric","sub":"Aero","color":"f6be73"},"x86":{"id":"x86","name":"Poolside","mood":"Nostalgic","sub":"Aero","color":"ffb68d"},"x98":{"id":"x98","name":"Desert Rider","mood":"Adventurous","sub":"Aero","color":"a8bcff"},"x100":{"id":"x100","name":"City Scooter","mood":"Joyful","sub":"Aero","color":"d9adc5"},"x101":{"id":"x101","name":"Falls Trail","mood":"Adventurous","sub":"Aero","color":"f6a4a4"},"x103":{"id":"x103","name":"White Out","mood":"Playful","sub":"Aero","color":"9dccc6"}},"groups":[{"name":"Abstract Topics","brand":false,"ids":["r1","r2","r3","r4","r114","r63","r154","r132","r139","x1","x2","x3"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Academic","brand":false,"ids":["r5","r6","r7","r8","r23","r113","r115","r116","e60","r57","r29","r60"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Ambience","brand":false,"ids":["r9","r10","r11","r12","r121","r124","r152","r156","r90","x4","x25","x27"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Anime & Manga","brand":false,"ids":["r13","r14","r15","r16","r41","r62","r54","r156","r11","x7","x28","x29"],"rep":[0,0,0,0,0,0,0,1,1,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Brands","brand":true,"ids":["b1","b2","b3","b4","b5","b6","b7","b8","b9","b25","b26","b27"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Premiere","Keynote","Swiss","Editorial","Blueprint","Gallery","Spotlight","Diptych","Contact sheet","Studio","Field notes","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Characters","brand":false,"ids":["r17","r18","r19","r20","r44","r77","r51","r49","r79","x37","x39","x40"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Community","brand":false,"ids":["r21","r22","r23","r24","r74","r94","e56","e57","e61","e58","e60","e59"],"rep":[0,0,1,0,0,0,0,0,0,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Culture","brand":false,"ids":["r25","r26","r27","r28","h5","h3","e70","e97","e103","e11","e93","e78"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Design","brand":false,"ids":["r29","r30","r31","r32","r25","r63","r3","r155","b15","x60","x61","x6"],"rep":[1,0,0,0,1,1,1,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Devices","brand":false,"ids":["r33","r34","r35","r36","r68","r117","r118","b7","r143","r65","r141","r120"],"rep":[0,0,0,0,0,0,0,1,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Emotions","brand":false,"ids":["r37","r38","r39","r40","r11","r24","r85","r7","r86","r12","e57","e58"],"rep":[0,0,0,0,2,1,0,1,0,1,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Events & Celebrations","brand":false,"ids":["e55","e56","e57","e58","e59","e60","e61","e62","e63","e71","e72","e68"],"rep":[0,1,2,2,1,2,1,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Fantasy","brand":false,"ids":["r41","r42","r43","r44","r49","r51","r20","r16","r19","x46","x47","x48"],"rep":[1,0,0,1,1,1,1,1,1,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Food & Drinks","brand":false,"ids":["r45","r46","r47","r48","r91","r133","e76","b23","r9","x5","x69","x82"],"rep":[0,0,0,0,0,0,0,0,1,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Franchises","brand":false,"ids":["r49","r50","r51","r52","r41","r43","r44","r17","r18","x38","x46","x59"],"rep":[2,0,2,0,2,1,2,1,1,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Games","brand":false,"ids":["r53","r54","r55","r56","r16","r20","r39","r128","b16","x57","x58","x59"],"rep":[0,1,0,0,2,2,1,0,0,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"History","brand":false,"ids":["r57","r58","r59","r60","r30","r92","r107","r115","e12","x10","x105","x84"],"rep":[1,0,0,1,1,0,0,1,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Holidays","brand":false,"ids":["e3","e37","e38","e39","e42","e43","e44","h2","e106","x67","x68","x69"],"rep":[0,0,0,0,0,0,0,0,0,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Image Types","brand":false,"ids":["r61","r62","r63","r64","r60","r15","r35","r1","r2","x6","x7","x24"],"rep":[0,1,2,0,2,1,1,1,1,1,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Media & Entertainment","brand":false,"ids":["r65","r66","r67","r68","r78","r80","r117","r135","b20","x32","x33","x34"],"rep":[1,0,0,1,0,0,1,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Messages","brand":false,"ids":["r69","r70","r71","r72","r37","r40","r38","r39","r23","r102","x108","e82"],"rep":[0,0,0,0,1,1,1,2,2,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Military & Government Agencies","brand":false,"ids":["r73","r74","r75","r76","r93","r94","r134","r120","r72","r21","x18","r130"],"rep":[0,1,0,0,0,1,0,1,1,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Movies","brand":false,"ids":["r77","r78","r79","r80","r60","r67","r50","e68","b20","x32","x33","x24"],"rep":[1,1,1,1,3,1,1,1,1,1,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Music","brand":false,"ids":["r81","r82","r83","r84","r104","r27","r68","h8","e98","x34","x77","x78"],"rep":[0,0,0,0,0,1,2,0,0,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Nature","brand":false,"ids":["r85","r86","r87","r88","r122","r21","r152","r159","r162","x52","x51","x54"],"rep":[1,1,0,0,0,2,1,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Objects","brand":false,"ids":["r89","r90","r91","r92","r34","r36","r44","r57","r70","x73","x74","x105"],"rep":[0,1,1,1,1,1,3,2,1,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Occupations","brand":false,"ids":["r93","r94","r95","r96","r75","r65","r102","r136","h5","x15","x84","x50"],"rep":[1,2,0,0,1,2,1,0,1,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Operating Systems","brand":false,"ids":["r97","r98","r99","r100","r118","r119","r117","r129","b2","x55","x56","r132"],"rep":[0,0,0,0,1,0,2,0,1,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"People","brand":false,"ids":["r101","r102","r103","r104","r7","r8","r74","r135","h5","x32","x33","x34"],"rep":[0,2,0,1,2,1,2,1,2,2,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Places","brand":false,"ids":["r105","r106","r107","r108","r112","r13","r124","r157","r160","x35","x36","x5"],"rep":[0,0,1,0,0,1,1,0,0,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Religion","brand":false,"ids":["r109","r110","r111","r112","e8","e28","e38","e42","e105","e37","e44","e79"],"rep":[0,0,0,1,0,0,1,1,0,1,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Science","brand":false,"ids":["r113","r114","r115","r116","r2","r8","r129","r5","h7","x9","x55","x107"],"rep":[1,1,2,1,2,2,1,1,0,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Screen","brand":false,"ids":["r117","r118","r119","r120","r135","r134","r99","r97","b7","x58","x88","x106"],"rep":[3,2,1,2,2,1,1,1,2,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Spaces","brand":false,"ids":["r121","r122","r123","r124","r6","r10","r12","r31","b15","x4","x15","x75"],"rep":[1,1,0,2,1,1,2,1,1,1,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Sports","brand":false,"ids":["r125","r126","r127","r128","r103","e67","b17","b18","h1","x89","x90","x20"],"rep":[0,0,0,1,1,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Technology","brand":false,"ids":["r129","r130","r131","r132","r119","r143","r98","r141","b4","x55","x56","x45"],"rep":[2,1,0,2,2,1,1,1,1,2,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"TV Shows","brand":false,"ids":["r133","r134","r135","r136","r65","r66","r78","r80","b20","x32","x34","x85"],"rep":[1,2,3,1,3,1,2,2,2,3,3,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Universe","brand":false,"ids":["r137","r138","r139","r140","r52","r119","r152","h7","e47","x8","x9","x106"],"rep":[0,0,1,0,1,3,2,1,0,0,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Utilities","brand":false,"ids":["r141","r142","r143","r144","r95","r34","r76","r89","r131","r129","r98","x65"],"rep":[2,0,2,0,1,2,1,1,1,3,2,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Vehicles","brand":false,"ids":["r145","r146","r147","r148","r96","r55","r58","b10","b11","x10","x11","x14"],"rep":[0,0,0,0,1,1,1,0,0,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Asian Festivals","brand":false,"ids":["e1","e2","e3","e4","e5","e6","e7","e8","e9","e70","e106","e108"],"rep":[0,0,1,0,0,0,0,1,0,1,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Festivals of the Americas","brand":false,"ids":["e10","e11","e12","e13","e14","e15","e16","e17","e18","e89","e85","e84"],"rep":[0,1,1,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"European Traditions","brand":false,"ids":["e19","e20","e21","e22","e23","e24","e25","e26","e27","e91","e96","e94"],"rep":[0,0,0,0,0,0,0,0,0,0,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Festivals of Africa","brand":false,"ids":["e28","e29","e30","e31","e32","e33","e34","e35","e36","r150","r136","r107"],"rep":[1,0,0,0,0,0,0,0,0,0,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Lanterns & Light","brand":false,"ids":["e37","e38","e39","e40","e41","e42","e43","e44","e45","h2","e54","e95"],"rep":[2,2,1,0,0,2,1,2,0,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Pacific Journeys","brand":false,"ids":["e46","e47","e48","e49","e50","e51","e52","e53","e54","e104","e107","e108"],"rep":[0,1,0,0,0,0,0,0,1,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Public Gatherings","brand":false,"ids":["e64","e65","e66","e67","e68","e69","e70","e71","e72","e91","e100","e46"],"rep":[0,0,0,1,2,0,2,1,1,1,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Festivals of India","brand":false,"ids":["e73","e74","e75","e76","e77","e78","e79","e80","e81","e1","e41","h2"],"rep":[0,0,0,1,0,1,1,0,0,1,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Parades & Carnivals","brand":false,"ids":["e82","e83","e84","e85","e86","e87","e88","e89","e90","e10","e71","e26"],"rep":[1,0,1,1,0,0,0,1,0,1,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"European Arts & Festivals","brand":false,"ids":["e91","e92","e93","e94","e95","e96","e97","e98","e99","e65","e30","e17"],"rep":[2,0,1,1,1,1,1,1,0,1,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"From Dubai to the Mekong","brand":false,"ids":["e100","e101","e102","e103","e104","e105","e106","e107","e108","e6","e45","e54"],"rep":[1,0,0,1,1,1,2,1,2,1,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Industry & Mobility","brand":true,"ids":["b10","b11","b12","b13","b14","b15","b16","b17","b18","b28","b29","b30"],"rep":[1,1,0,0,0,2,1,1,1,0,0,0],"styles":["Premiere","Keynote","Swiss","Editorial","Blueprint","Gallery","Spotlight","Diptych","Contact sheet","Studio","Field notes","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Creative Brand Concepts","brand":true,"ids":["b19","b20","b21","b22","b23","b24","b34","b35","b36","b31","b32","b33"],"rep":[0,3,0,0,1,0,0,0,0,0,0,0],"styles":["Premiere","Keynote","Swiss","Editorial","Blueprint","Gallery","Spotlight","Diptych","Contact sheet","Studio","Field notes","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Animals & Wildlife","brand":false,"ids":["r149","r150","r151","r85","r86","r87","r159","r162","r136","x72","x74","x96"],"rep":[0,1,0,2,2,1,1,1,3,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Weather & Sky","brand":false,"ids":["r153","r152","r158","r156","r134","r73","r38","h1","h4","x104","x70","x18"],"rep":[0,3,0,2,3,1,2,1,0,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Travel & Landscapes","brand":false,"ids":["r154","r157","r159","r160","r161","r89","h4","e64","r107","x70","x71","x93"],"rep":[1,1,2,1,0,2,1,1,3,1,0,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Oceans & Rivers","brand":false,"ids":["r162","r87","r148","r22","r88","r71","r73","h1","e59","x95","x96","x97"],"rep":[2,2,1,1,1,1,2,2,2,0,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Architecture & Buildings","brand":false,"ids":["r123","r111","r29","r105","r106","r122","r109","r112","r31","r6","r80","r110"],"rep":[1,1,2,1,1,2,1,2,2,2,3,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Urban & Street Art","brand":false,"ids":["r155","r108","r156","r128","r104","r79","r37","r72","r15","x91","x92","x35"],"rep":[1,1,3,2,2,2,2,2,2,0,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Night & Stars","brand":false,"ids":["h7","h6","r139","r137","r152","r158","e47","e54","e63","x8","x9","x104"],"rep":[2,0,2,1,4,1,2,3,1,1,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Abstract","brand":false,"ids":["x1","x2","x3","x45","x60","x61","x62","x63","r1","r3","r4","r154"],"rep":[1,1,1,1,1,1,0,0,2,2,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Aesthetic","brand":false,"ids":["x4","x5","x62","x76","x83","x49","r11","r121","r9","e4","x94","x51"],"rep":[2,2,1,0,0,0,3,2,2,1,0,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Art & Illustrations","brand":false,"ids":["x6","x7","x29","x30","r15","r61","r62","r63","r64","x66","r102","x91"],"rep":[2,2,1,0,3,1,2,3,1,0,3,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Astronomy & Space","brand":false,"ids":["x8","x9","h7","r137","r138","r139","r140","r52","r119","e47","x106","r152"],"rep":[2,3,3,2,1,3,1,2,4,3,2,5],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Automotive & Cars","brand":false,"ids":["x10","x11","x12","x13","b9","b10","b11","r145","r55","r144","x65","x99"],"rep":[2,1,0,0,1,2,2,1,2,1,1,0],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Aviation & Aircraft","brand":false,"ids":["x14","x15","x16","x17","x18","b12","r96","r58","r75","r161","r140","h4"],"rep":[1,2,0,0,2,1,2,2,2,1,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Beach & Ocean","brand":false,"ids":["x19","x20","x21","x22","h1","r22","r71","r87","r73","x95","x96","x94"],"rep":[0,1,0,0,3,2,2,3,3,1,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Black & White (Monochrome)","brand":false,"ids":["x23","x24","r60","r79","x43","x44","r15","h5","r17","r81","r93","x84"],"rep":[0,2,4,3,0,0,4,3,2,1,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Bokeh & Blur","brand":false,"ids":["x25","x26","x27","x51","r9","r11","r12","r90","h2","h3","e40","e54"],"rep":[1,0,1,2,3,4,3,2,3,1,1,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Cartoons & Comics","brand":false,"ids":["x28","x29","x30","x31","r15","r61","r56","r16","x57","r62","x39","x37"],"rep":[1,2,1,0,5,2,1,3,1,3,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Celebrities & People","brand":false,"ids":["x32","x33","x34","r101","r104","r135","r102","e68","e92","e96","e99","r78"],"rep":[4,3,4,1,3,4,4,3,1,2,1,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Cityscapes & Urban","brand":false,"ids":["x35","x36","r108","r105","r79","x23","r128","x92","r37","b10","e46","e55"],"rep":[2,1,2,2,4,1,3,1,3,3,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Comics & Superheroes","brand":false,"ids":["x37","x38","x39","x40","x29","x31","r16","r20","r49","r52","r41","x46"],"rep":[2,1,2,1,3,1,4,3,3,3,3,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Cyberpunk & Sci-Fi","brand":false,"ids":["x41","x42","x43","x56","x81","r50","r52","r99","r132","r119","x87","r108"],"rep":[0,0,1,2,0,2,4,2,3,5,0,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Dark & Amoled","brand":false,"ids":["x43","x44","x24","r90","r139","r152","r118","h7","r79","r132","x97","h6"],"rep":[2,1,3,3,4,6,3,4,5,4,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Digital Art & 3D Renders","brand":false,"ids":["x45","x1","x2","x3","x57","x62","x63","r2","r4","r56","r119","r131"],"rep":[2,2,2,2,2,2,1,3,2,2,6,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Fantasy & Mythology","brand":false,"ids":["x46","x47","x48","r41","r42","r43","r44","r49","r51","r20","x59","x38"],"rep":[3,1,1,4,1,2,4,4,3,4,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Flowers & Botanical","brand":false,"ids":["x49","x50","x51","x74","r85","r122","h3","e4","e20","e31","e74","e93"],"rep":[1,1,3,2,3,3,2,2,1,1,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Forest & Trees","brand":false,"ids":["x52","x53","x54","r86","r88","r42","r74","r43","r21","r110","x48","r151"],"rep":[1,0,1,3,2,2,3,3,3,2,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Futuristic & Tech","brand":false,"ids":["x55","x56","x45","b4","b8","r129","r130","r131","r132","r119","x13","x42"],"rep":[3,3,3,2,1,4,2,3,5,7,1,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Gaming & Video Games","brand":false,"ids":["x57","x58","x59","x88","x31","r53","r54","r55","r56","b16","x29","r16"],"rep":[3,2,3,1,2,1,2,3,3,2,4,5],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Geometric & Patterns","brand":false,"ids":["x60","x61","x3","r3","r1","r29","r26","r25","x107","r111","e93","r62"],"rep":[2,2,3,3,3,3,1,2,1,2,3,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Gradient & Color Mesh","brand":false,"ids":["x62","x63","x83","x80","r154","x76","x45","x1","r97","r100","r139","x2"],"rep":[3,2,1,0,3,1,4,3,2,1,5,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Grunge & Textures","brand":false,"ids":["x64","x65","x66","x91","x92","r155","r30","r95","x99","r144","r92","r147"],"rep":[0,2,1,2,2,2,2,2,1,2,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Historical & Vintage","brand":false,"ids":["x10","x105","r57","r58","r59","r60","r92","r36","r117","r17","r18","r147"],"rep":[3,2,3,3,1,5,3,2,4,3,2,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Holidays & Seasonal","brand":false,"ids":["x67","x68","x69","e37","e43","e3","e42","e38","e55","e106","e39","e52"],"rep":[1,1,2,3,2,2,3,3,2,3,2,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Inspirational & Quotes","brand":false,"ids":["x70","r21","r7","x40","r103","h1","r89","r38","r39","r5","x93","h7"],"rep":[2,4,3,2,2,4,3,3,3,2,1,5],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Landscapes & Scenery","brand":false,"ids":["x71","x70","x93","x94","r157","r159","r158","r160","r161","h4","x102","r88"],"rep":[1,3,2,2,2,3,2,2,2,3,0,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Macro & Close-Up","brand":false,"ids":["x72","x73","x74","r113","r34","r85","r116","r95","r143","r162","h5","r2"],"rep":[1,1,3,2,3,4,2,3,3,3,4,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Minimalist","brand":false,"ids":["x75","x76","x44","x4","x62","x63","x3","r31","r123","r97","r90","r91"],"rep":[1,2,2,3,4,3,4,3,2,3,4,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Movies & TV Shows","brand":false,"ids":["x33","r78","r79","r80","r133","r134","r135","r136","e68","r67","r60","b20"],"rep":[4,4,6,4,2,4,5,4,4,2,6,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Music & Instruments","brand":false,"ids":["x77","x78","r81","r82","r83","r84","r27","r104","h8","r65","e62","e65"],"rep":[1,1,2,1,1,1,2,4,1,4,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Neon & Synthwave","brand":false,"ids":["x79","x80","x81","x88","x41","x42","x86","x87","r54","r108","r132","e46"],"rep":[0,1,1,2,1,2,0,1,3,4,6,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Pastel & Soft","brand":false,"ids":["x82","x83","x4","x5","x7","x62","x69","x76","r11","r97","r100","e4"],"rep":[1,2,4,3,3,5,3,3,5,4,2,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Photography","brand":false,"ids":["x84","x85","x73","r35","r136","b1","b22","x33","r60","r78","x72","r105"],"rep":[3,1,2,2,5,1,1,5,7,5,2,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Retro & Vaporwave","brand":false,"ids":["x86","x87","x88","x79","x80","r33","r117","r54","r35","r68","r36","r12"],"rep":[1,2,3,1,2,1,5,4,3,3,3,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Space & Galaxy","brand":false,"ids":["r139","r137","r138","x8","x9","e47","h7","r140","x31","r52","x106","r152"],"rep":[6,3,2,3,4,4,6,3,3,5,3,7],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Sports & Fitness","brand":false,"ids":["x89","x90","r103","r125","r126","r127","r128","b17","b18","h1","e58","e67"],"rep":[1,1,3,1,1,1,4,2,2,5,3,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Street Art & Graffiti","brand":false,"ids":["x91","x92","x64","x66","r155","r15","r30","r63","r102","x29","x30","r128"],"rep":[3,3,1,2,3,6,3,4,5,5,2,5],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Sunset & Sunrise","brand":false,"ids":["x93","x94","x18","x14","h4","h1","x70","x80","r106","r130","r152","r160"],"rep":[3,3,3,2,4,6,4,3,2,3,8,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Travel & Landmarks","brand":false,"ids":["r105","r106","r107","r108","r112","x5","r147","h4","x35","r124","e46","r161"],"rep":[4,3,4,5,3,4,3,5,3,3,4,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Typography & Text","brand":false,"ids":["r30","r70","r6","r69","r72","r15","x6","x66","r63","x91","r23","e60"],"rep":[4,2,3,1,3,7,3,3,5,4,3,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Underwater & Marine","brand":false,"ids":["x95","x96","x97","r87","r148","r162","e59","r73","x19","x20","h1","x21"],"rep":[2,3,2,4,2,4,3,4,1,2,7,1],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Vehicles & Motorcycles","brand":false,"ids":["x98","x99","x100","r146","r145","r147","r55","x10","x11","b11","b14","x82"],"rep":[0,2,0,1,2,4,4,4,2,3,1,2],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Waterfalls & Rivers","brand":false,"ids":["x101","x102","x71","r88","r159","r162","x94","x14","e107","e45","e53","e108"],"rep":[0,1,2,4,4,5,4,3,2,2,1,3],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Winter & Snow","brand":false,"ids":["x103","x104","h6","r127","r158","x38","x67","r124","e14","e52","x70","r152"],"rep":[0,2,2,2,3,3,2,4,1,2,5,9],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"World & Maps","brand":false,"ids":["x105","x106","x107","x108","b3","r76","r57","r119","r89","r138","r120","r161"],"rep":[3,4,2,1,1,2,4,8,4,3,3,4],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]},{"name":"Aero on Location","brand":false,"ids":["h1","h2","h3","h4","h5","h6","h7","h8","r86","r89","r149","r162"],"rep":[8,4,3,6,5,3,7,2,4,5,1,6],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"]}],"styles":["Cinema","Daybreak","Exhibition","Panorama","Orbit","Field notes","Silver print","Split negative","Cut paper","Studio","Contact sheet","Afterglow","Vista","Spectrum","Journal","Nightfall"],"alt":["Premiere","Keynote","Swiss","Editorial","Blueprint","Gallery","Spotlight","Diptych","Contact sheet","Studio","Field notes","Afterglow","Vista","Spectrum","Journal","Nightfall"],"brands":[["Apple","Light Studio","Photography","e1e6ed","A pocket lighting coach for a first portrait.","Move a virtual softbox and watch the shadows change before taking the photo."],["Microsoft","Room for ideas","Workplace","55d0fb","A shared canvas for people joining from anywhere.","Aero gathers scattered notes into a single board and highlights the next team decision."],["Google","A different route","Maps","53d989","A walking guide for the way you like to travel.","Compare routes through shaded streets, parks and quiet courtyards on a miniature city."],["NVIDIA","Inside the engine","Computing","a7e73c","An interactive tour of a graphics processor.","Trace a ray of light across the chip as it becomes a reflection in a rendered scene."],["Adobe","Color in motion","Creative tools","ff6664","A color study that starts with a single gesture.","Aero turns a brush movement into a ribbon of color that changes with its speed."],["Sony","Follow the sound","Audio","afa5ff","A listening room you can explore.","Move between instruments to hear how their positions change a live recording."],["Samsung","Open the sky","Foldable displays","619cff","A night sky that unfolds on a pocket screen.","Open the display to turn a single star into a guided tour of its constellation."],["Intel","The silicon tour","Chip design","51d8fa","A closer look at how a processor takes shape.","Follow one circuit from an iridescent wafer to its place inside a laptop."],["BMW","Draw the line","Mobility","67baff","See the airflow around a virtual coupe.","Change the shape of a model coupe and watch the airflow bend around it."],["Toyota","A quieter block","Urban design","ff6059","A neighborhood designed around less traffic.","Test where to place a small shared shuttle stop on a street filled with pedestrians."],["Tata Motors","The last mile","Electric transport","46b3fa","A charging stop designed for a working day.","Choose a stop that fits a delivery driver’s route and leaves time for a tea break."],["Airbus","The wing lab","Aviation","63d4fe","A small flight lesson at the edge of a wing.","Aero moves a wing flap to reveal how it changes the flow of air."],["Amazon","Inside the box","Packaging","ffb63f","A packing puzzle that measures empty space.","Fit three objects into one carton and see how much packing material each layout uses."],["DHL","Across the city","Logistics","ffd136","A street-level view of a parcel’s journey.","Route a package from a neighborhood hub to its final stop by cargo bicycle."],["IKEA","Make room","Interiors","f5d133","One small room with three ways to use it.","Slide the desk, fold away a bed and turn a reading corner into space for guests."],["LEGO","Bridge builders","Creative play","ff5c4d","A bridge challenge for a pair of curious builders.","Take turns adding colorful pieces until a little train can cross the gap."],["Nike","Find your pace","Running","ff7042","A running partner for a first lap.","Choose a comfortable rhythm and follow Aero’s light along the track."],["adidas","First touch","Football","82f3ca","A practice wall that sends the ball back.","Light up a target, play a pass and try a new angle on the rebound."],["Spotify","The listening garden","Music","4fe48a","A garden that grows with a listening session.","Each new sound adds a leaf or a bloom to a shared musical landscape."],["Netflix","Behind the frame","Cinema","ff4a52","A film set where the audience chooses the light.","Revisit one scene in three moods by shifting the color and direction of the lamps."],["Siemens","A second factory","Industrial design","26e5ce","A miniature factory for testing a new layout.","Rearrange a virtual assembly line and spot the station holding up the rest."],["Canon","A closer look","Imaging","ff625b","A macro safari for the smallest details.","Aero guides a first-time photographer from a garden view to a single drop of dew."],["Starbucks","Notes of origin","Coffee","53d79f","A tasting table for the first cup of the day.","Compare two brewing methods and collect the aromas you notice in each cup."],["Visa","Travel wallet","Travel","8aa7ff","A currency display for the market stall.","Preview a sample purchase in two currencies before choosing a payment method."],["AMD","Copper roads","Processors","ff764c","A closer look at the paths inside a chip.","Follow one signal from a processor socket through a landscape of copper tracks."],["Shure","Behind the mic","Broadcasting","bcee66","A sound check for a first recording.","Hear how proximity and room reflections affect the warmth of a speaking voice."],["Fujifilm","One good frame","Instant cameras","56e0b0","A portrait lesson in a single exposure.","Aero finds a patch of natural light, frames the subject and waits for the print."],["Panasonic","Facing the sun","Solar energy","6ccaf3","A small solar field that follows the light.","Change a module’s angle to see how shade and reflected light move across the glass."],["Honda","The long bend","Motorcycles","fd806d","A rider’s view of the road through a pass.","Study the changing outline of an alpine road from the saddle of a miniature touring bike."],["Alstom","Steel and steam","Railways","f99b8b","A journey through the age of steam.","Explore how a railway bridge carries the weight of a locomotive across a valley."],["Fender","Sound check","Instruments","ff9083","An electric guitar in a neighborhood garage.","Aero tests a series of pickup settings to find a bright tone for rehearsal."],["Pioneer DJ","Drop the needle","Turntables","f890c3","A first set on a pair of turntables.","Aero looks for the first beat in the grooves of a spinning vinyl record."],["Warner Bros.","Take one","Production","ffe66e","A day on a working film set.","Track one shot from the clap of the slate to the moment a director calls cut."],["PUMA","Under lights","Cricket","ff995a","A fielding session under the floodlights.","Aero watches the flight of a cricket ball and practices a catch on the boundary."],["Domino’s","The first toss","Food","76cbfa","A playful introduction to shaping dough.","Aero visits a busy kitchen to learn how a ball of dough becomes a thin pizza base."],["Nikon","Beyond the lens","Wildlife","ffdd43","A field guide to framing wildlife.","Follow the movement of a giraffe as Aero changes focus from the foreground to the horizon."]],"focus":[0,1,1,0,1,1,0,1,1,0,1,0.13,0,0.48,0.55,0,0.85,0.08,0.16,0.48,0.49,0.32,0.72,0.24,0.55,0.64,0.18,0.99,0.08,0.37,0.45,0,0.12,0,0.71,0.15]},VIDEOS=[3,1,2,1,1,4,1,2,1,4,1,1,1],MAP={"t0":["a1.bin",0,66678],"t1":["a1.bin",66678,66196],"t2":["a1.bin",132874,27782],"t3":["a1.bin",160656,12174],"t4":["a1.bin",172830,18006],"t5":["a1.bin",190836,65222],"t6":["a1.bin",256058,8374],"t7":["a1.bin",264432,61174],"t8":["a1.bin",325606,24142],"t9":["a1.bin",349748,25542],"t10":["a1.bin",375290,23412],"t11":["a1.bin",398702,17680],"t12":["a1.bin",416382,47686],"mark":["a1.bin",464068,19629],"rain":["rain.webp",0,321270],"sky":["a2.bin",0,315174],"h1":["a3.bin",0,482432],"h2":["a4.bin",0,350894],"h3":["a5.bin",0,394068],"h4":["a6.bin",0,419762],"h5":["a7.bin",0,279908],"h6":["a8.bin",0,516238],"h7":["a9.bin",0,379758],"h8":["a9.bin",379758,236708],"b1":["b1.bin",0,32040],"b2":["b1.bin",32040,47116],"b3":["b1.bin",79156,55742],"b4":["b1.bin",134898,58390],"b5":["b1.bin",193288,66102],"b6":["b1.bin",259390,53964],"b7":["b1.bin",313354,60746],"b8":["b1.bin",374100,72116],"b9":["b1.bin",446216,52356],"b10":["b1.bin",498572,75900],"b11":["b2.bin",0,76420],"b12":["b2.bin",76420,52076],"b13":["b2.bin",128496,46580],"b14":["b2.bin",175076,67982],"b15":["b2.bin",243058,58630],"b16":["b2.bin",301688,54622],"b17":["b2.bin",356310,65054],"b18":["b2.bin",421364,56212],"b19":["b2.bin",477576,86010],"b20":["b2.bin",563586,48074],"b21":["b3.bin",0,64764],"b22":["b3.bin",64764,51646],"b23":["b3.bin",116410,52270],"b24":["b3.bin",168680,60406],"e1":["b3.bin",229086,40468],"e2":["b3.bin",269554,52050],"e3":["b3.bin",321604,41094],"e4":["b3.bin",362698,40092],"e5":["b3.bin",402790,25144],"e6":["b3.bin",427934,35328],"e7":["b3.bin",463262,34654],"e8":["b3.bin",497916,38542],"e9":["b3.bin",536458,40536],"e10":["b3.bin",576994,45996],"e11":["b4.bin",0,40330],"e12":["b4.bin",40330,35820],"e13":["b4.bin",76150,33566],"e14":["b4.bin",109716,42714],"e15":["b4.bin",152430,41806],"e16":["b4.bin",194236,58790],"e17":["b4.bin",253026,26914],"e18":["b4.bin",279940,44770],"e19":["b4.bin",324710,29176],"e20":["b4.bin",353886,47404],"e21":["b4.bin",401290,37670],"e22":["b4.bin",438960,38998],"e23":["b4.bin",477958,25850],"e24":["b4.bin",503808,43410],"e25":["b4.bin",547218,39082],"e26":["b4.bin",586300,31200],"e27":["b5.bin",0,39912],"e28":["b5.bin",39912,37392],"e29":["b5.bin",77304,43426],"e30":["b5.bin",120730,29318],"e31":["b5.bin",150048,40724],"e32":["b5.bin",190772,33736],"e33":["b5.bin",224508,42984],"e34":["b5.bin",267492,39618],"e35":["b5.bin",307110,37058],"e36":["b5.bin",344168,29868],"e37":["b5.bin",374036,44474],"e38":["b5.bin",418510,35826],"e39":["b5.bin",454336,53032],"e40":["b5.bin",507368,32168],"e41":["b5.bin",539536,42710],"e42":["b5.bin",582246,36792],"e43":["b6.bin",0,50784],"e44":["b6.bin",50784,32316],"e45":["b6.bin",83100,37638],"e46":["b6.bin",120738,43084],"e47":["b6.bin",163822,24108],"e48":["b6.bin",187930,40762],"e49":["b6.bin",228692,54316],"e50":["b6.bin",283008,39656],"e51":["b6.bin",322664,41800],"e52":["b6.bin",364464,37014],"e53":["b6.bin",401478,41466],"e54":["b6.bin",442944,42612],"e55":["b6.bin",485556,46068],"e56":["b6.bin",531624,44808],"e57":["b6.bin",576432,43838],"e58":["b6.bin",620270,26830],"e59":["b7.bin",0,44872],"e60":["b7.bin",44872,39978],"e61":["b7.bin",84850,41756],"e62":["b7.bin",126606,47774],"e63":["b7.bin",174380,21204],"e64":["b7.bin",195584,40458],"e65":["b7.bin",236042,29438],"e66":["b7.bin",265480,47536],"e67":["b7.bin",313016,39024],"e68":["b7.bin",352040,30980],"e69":["b7.bin",383020,29994],"e70":["b7.bin",413014,44442],"e71":["b7.bin",457456,43840],"e72":["b7.bin",501296,37082],"e73":["b7.bin",538378,40240],"e74":["b7.bin",578618,41590],"e75":["b8.bin",0,35600],"e76":["b8.bin",35600,37510],"e77":["b8.bin",73110,36600],"e78":["b8.bin",109710,33982],"e79":["b8.bin",143692,38266],"e80":["b8.bin",181958,35638],"e81":["b8.bin",217596,32782],"e82":["b8.bin",250378,39910],"e83":["b8.bin",290288,39844],"e84":["b8.bin",330132,36974],"e85":["b8.bin",367106,32248],"e86":["b8.bin",399354,51846],"e87":["b8.bin",451200,42138],"e88":["b8.bin",493338,41584],"e89":["b8.bin",534922,33244],"e90":["b8.bin",568166,33564],"e91":["b8.bin",601730,39074],"e92":["b9.bin",0,37790],"e93":["b9.bin",37790,53426],"e94":["b9.bin",91216,31468],"e95":["b9.bin",122684,24306],"e96":["b9.bin",146990,33748],"e97":["b9.bin",180738,38584],"e98":["b9.bin",219322,38350],"e99":["b9.bin",257672,31858],"e100":["b9.bin",289530,40648],"e101":["b9.bin",330178,29348],"e102":["b9.bin",359526,44960],"e103":["b9.bin",404486,41894],"e104":["b9.bin",446380,50576],"e105":["b9.bin",496956,42624],"e106":["b9.bin",539580,41794],"e107":["b9.bin",581374,39158],"e108":["b10.bin",0,39266],"r1":["b10.bin",39266,25842],"r2":["b10.bin",65108,28484],"r3":["b10.bin",93592,24712],"r4":["b10.bin",118304,29014],"r5":["b10.bin",147318,26642],"r6":["b10.bin",173960,27656],"r7":["b10.bin",201616,29200],"r8":["b10.bin",230816,31552],"r9":["b10.bin",262368,35990],"r10":["b10.bin",298358,27638],"r11":["b10.bin",325996,24946],"r12":["b10.bin",350942,25182],"r13":["b10.bin",376124,33078],"r14":["b10.bin",409202,39562],"r15":["b10.bin",448764,39908],"r16":["b10.bin",488672,31746],"r17":["b10.bin",520418,39042],"r18":["b10.bin",559460,39738],"r19":["b10.bin",599198,33890],"r20":["b11.bin",0,48374],"r21":["b11.bin",48374,45666],"r22":["b11.bin",94040,39208],"r23":["b11.bin",133248,40484],"r24":["b11.bin",173732,37198],"r25":["b11.bin",210930,42650],"r26":["b11.bin",253580,46442],"r27":["b11.bin",300022,30636],"r28":["b11.bin",330658,38946],"r29":["b11.bin",369604,29648],"r30":["b11.bin",399252,36864],"r31":["b11.bin",436116,24122],"r32":["b11.bin",460238,21550],"r33":["b11.bin",481788,25338],"r34":["b11.bin",507126,32546],"r35":["b11.bin",539672,18402],"r36":["b11.bin",558074,36058],"r37":["b11.bin",594132,25930],"r38":["b12.bin",0,44562],"r39":["b12.bin",44562,43160],"r40":["b12.bin",87722,30418],"r41":["b12.bin",118140,38304],"r42":["b12.bin",156444,37696],"r43":["b12.bin",194140,48398],"r44":["b12.bin",242538,34076],"r45":["b12.bin",276614,38516],"r46":["b12.bin",315130,38706],"r47":["b12.bin",353836,32386],"r48":["b12.bin",386222,29454],"r49":["b12.bin",415676,39064],"r50":["b12.bin",454740,29446],"r51":["b12.bin",484186,34106],"r52":["b12.bin",518292,40778],"r53":["b12.bin",559070,30584],"r54":["b12.bin",589654,31118],"r55":["b13.bin",0,33184],"r56":["b13.bin",33184,25646],"r57":["b13.bin",58830,29558],"r58":["b13.bin",88388,26678],"r59":["b13.bin",115066,35432],"r60":["b13.bin",150498,23036],"r61":["b13.bin",173534,34548],"r62":["b13.bin",208082,32598],"r63":["b13.bin",240680,43614],"r64":["b13.bin",284294,39500],"r65":["b13.bin",323794,25948],"r66":["b13.bin",349742,28350],"r67":["b13.bin",378092,33938],"r68":["b13.bin",412030,27052],"r69":["b13.bin",439082,29606],"r70":["b13.bin",468688,31598],"r71":["b13.bin",500286,35314],"r72":["b13.bin",535600,23440],"r73":["b13.bin",559040,43198],"r74":["b13.bin",602238,36838],"r75":["b14.bin",0,30878],"r76":["b14.bin",30878,37570],"r77":["b14.bin",68448,32228],"r78":["b14.bin",100676,20604],"r79":["b14.bin",121280,27894],"r80":["b14.bin",149174,31112],"r81":["b14.bin",180286,27222],"r82":["b14.bin",207508,25918],"r83":["b14.bin",233426,34820],"r84":["b14.bin",268246,33690],"r85":["b14.bin",301936,31930],"r86":["b14.bin",333866,39968],"r87":["b14.bin",373834,42888],"r88":["b14.bin",416722,37158],"r89":["b14.bin",453880,35304],"r90":["b14.bin",489184,22366],"r91":["b14.bin",511550,34864],"r92":["b14.bin",546414,28470],"r93":["b14.bin",574884,37068],"r94":["b14.bin",611952,26536],"r95":["b15.bin",0,27780],"r96":["b15.bin",27780,32386],"r97":["b15.bin",60166,25818],"r98":["b15.bin",85984,29220],"r99":["b15.bin",115204,34396],"r100":["b15.bin",149600,32686],"r101":["b15.bin",182286,34824],"r102":["b15.bin",217110,42146],"r103":["b15.bin",259256,26468],"r104":["b15.bin",285724,34250],"r105":["b15.bin",319974,26758],"r106":["b15.bin",346732,32898],"r107":["b15.bin",379630,32258],"r108":["b15.bin",411888,35088],"r109":["b15.bin",446976,25444],"r110":["b15.bin",472420,35218],"r111":["b15.bin",507638,46052],"r112":["b15.bin",553690,34126],"r113":["b15.bin",587816,26496],"r114":["b15.bin",614312,28934],"r115":["b16.bin",0,33758],"r116":["b16.bin",33758,37650],"r117":["b16.bin",71408,30810],"r118":["b16.bin",102218,41408],"r119":["b16.bin",143626,45762],"r120":["b16.bin",189388,43166],"r121":["b16.bin",232554,32364],"r122":["b16.bin",264918,43464],"r123":["b16.bin",308382,41554],"r124":["b16.bin",349936,37228],"r125":["b16.bin",387164,27716],"r126":["b16.bin",414880,38558],"r127":["b16.bin",453438,37058],"r128":["b16.bin",490496,39900],"r129":["b16.bin",530396,28880],"r130":["b16.bin",559276,35954],"r131":["b16.bin",595230,25086],"r132":["b17.bin",0,36694],"r133":["b17.bin",36694,30680],"r134":["b17.bin",67374,43224],"r135":["b17.bin",110598,27016],"r136":["b17.bin",137614,34114],"r137":["b17.bin",171728,29690],"r138":["b17.bin",201418,38296],"r139":["b17.bin",239714,29500],"r140":["b17.bin",269214,27360],"r141":["b17.bin",296574,32790],"r142":["b17.bin",329364,29660],"r143":["b17.bin",359024,36692],"r144":["b17.bin",395716,33436],"r145":["b17.bin",429152,37290],"r146":["b17.bin",466442,35648],"r147":["b17.bin",502090,37732],"r148":["b17.bin",539822,37030],"r149":["b17.bin",576852,35444],"r150":["b18.bin",0,51562],"r151":["b18.bin",51562,38288],"r152":["b18.bin",89850,29558],"r153":["b18.bin",119408,30600],"r154":["b18.bin",150008,43596],"r155":["b18.bin",193604,48996],"r156":["b18.bin",242600,41738],"r157":["b18.bin",284338,30512],"r158":["b18.bin",314850,30942],"r159":["b18.bin",345792,38004],"r160":["b18.bin",383796,25776],"r161":["b18.bin",409572,37454],"r162":["b18.bin",447026,42488],"x1":["b18.bin",489514,34954],"x2":["b18.bin",524468,39110],"x3":["b18.bin",563578,23954],"x4":["b18.bin",587532,31054],"x5":["b19.bin",0,42734],"x6":["b19.bin",42734,33816],"x7":["b19.bin",76550,27300],"x8":["b19.bin",103850,33456],"x9":["b19.bin",137306,28398],"x10":["b19.bin",165704,35664],"x11":["b19.bin",201368,31128],"x12":["b19.bin",232496,22932],"x13":["b19.bin",255428,34200],"x14":["b19.bin",289628,41882],"x15":["b19.bin",331510,31396],"x16":["b19.bin",362906,37458],"x17":["b19.bin",400364,28316],"x18":["b19.bin",428680,29506],"x19":["b19.bin",458186,38376],"x20":["b19.bin",496562,49140],"x21":["b19.bin",545702,34434],"x22":["b19.bin",580136,35446],"x23":["b20.bin",0,39286],"x24":["b20.bin",39286,15696],"x25":["b20.bin",54982,52140],"x26":["b20.bin",107122,33346],"x27":["b20.bin",140468,22400],"x28":["b20.bin",162868,27486],"x29":["b20.bin",190354,59602],"x30":["b20.bin",249956,64770],"x31":["b20.bin",314726,32150],"x32":["b20.bin",346876,24644],"x33":["b20.bin",371520,27766],"x34":["b20.bin",399286,40704],"x35":["b20.bin",439990,28906],"x36":["b20.bin",468896,40456],"x37":["b20.bin",509352,27334],"x38":["b20.bin",536686,38950],"x39":["b20.bin",575636,29360],"x40":["b20.bin",604996,26582],"x41":["b21.bin",0,24732],"x42":["b21.bin",24732,22374],"x43":["b21.bin",47106,13520],"x44":["b21.bin",60626,5176],"x45":["b21.bin",65802,31268],"x46":["b21.bin",97070,40480],"x47":["b21.bin",137550,34906],"x48":["b21.bin",172456,38122],"x49":["b21.bin",210578,37410],"x50":["b21.bin",247988,34164],"x51":["b21.bin",282152,22054],"x52":["b21.bin",304206,34282],"x53":["b21.bin",338488,38956],"x54":["b21.bin",377444,25374],"x55":["b21.bin",402818,24076],"x56":["b21.bin",426894,32858],"x57":["b21.bin",459752,23332],"x58":["b21.bin",483084,20034],"x59":["b21.bin",503118,33098],"x60":["b21.bin",536216,33154],"x61":["b21.bin",569370,29270],"x62":["b21.bin",598640,25210],"x63":["b21.bin",623850,22530],"x64":["b22.bin",0,52038],"x65":["b22.bin",52038,34534],"x66":["b22.bin",86572,35882],"x67":["b22.bin",122454,42712],"x68":["b22.bin",165166,34602],"x69":["b22.bin",199768,45496],"x70":["b22.bin",245264,43692],"x71":["b22.bin",288956,28702],"x72":["b22.bin",317658,32754],"x73":["b22.bin",350412,22556],"x74":["b22.bin",372968,31226],"x75":["b22.bin",404194,13166],"x76":["b22.bin",417360,24138],"x77":["b22.bin",441498,22446],"x78":["b22.bin",463944,18186],"x79":["b22.bin",482130,25362],"x80":["b22.bin",507492,28960],"x81":["b22.bin",536452,12006],"x82":["b22.bin",548458,32976],"x83":["b22.bin",581434,23324],"x84":["b22.bin",604758,24842],"x85":["b23.bin",0,37176],"x86":["b23.bin",37176,28522],"x87":["b23.bin",65698,28096],"x88":["b23.bin",93794,24872],"x89":["b23.bin",118666,28668],"x90":["b23.bin",147334,24776],"x91":["b23.bin",172110,41828],"x92":["b23.bin",213938,34750],"x93":["b23.bin",248688,21794],"x94":["b23.bin",270482,27030],"x95":["b23.bin",297512,42348],"x96":["b23.bin",339860,36882],"x97":["b23.bin",376742,35644],"x98":["b23.bin",412386,37436],"x99":["b23.bin",449822,31918],"x100":["b23.bin",481740,45690],"x101":["b23.bin",527430,52006],"x102":["b23.bin",579436,50262],"x103":["b24.bin",0,42864],"x104":["b24.bin",42864,40622],"x105":["b24.bin",83486,37910],"x106":["b24.bin",121396,48304],"x107":["b24.bin",169700,43328],"x108":["b24.bin",213028,35378],"botr000":["m1.bin",0,24400],"botr001":["m1.bin",24400,24320],"botr002":["m1.bin",48720,24100],"botr003":["m1.bin",72820,24546],"botr004":["m1.bin",97366,24618],"botr005":["m1.bin",121984,24366],"botr006":["m1.bin",146350,24256],"botr007":["m1.bin",170606,24238],"botr008":["m1.bin",194844,24304],"botr009":["m1.bin",219148,24058],"botr010":["m1.bin",243206,24358],"botr011":["m1.bin",267564,24422],"botr012":["m1.bin",291986,24296],"botr013":["m1.bin",316282,23850],"botr014":["m1.bin",340132,24470],"botr015":["m1.bin",364602,24132],"botr016":["m1.bin",388734,24482],"botr017":["m1.bin",413216,24554],"botr018":["m1.bin",437770,24504],"botr019":["m1.bin",462274,24620],"botr020":["m1.bin",486894,24252],"botr021":["m1.bin",511146,24496],"botr022":["m1.bin",535642,24618],"botr023":["m1.bin",560260,24130],"botr024":["m1.bin",584390,24456],"botr025":["m1.bin",608846,24192],"botr026":["m2.bin",0,24264],"botr027":["m2.bin",24264,24118],"botr028":["m2.bin",48382,23926],"botr029":["m2.bin",72308,23864],"botr030":["m2.bin",96172,23656],"botr031":["m2.bin",119828,23948],"botr032":["m2.bin",143776,24508],"botr033":["m2.bin",168284,23912],"botr034":["m2.bin",192196,24008],"botr035":["m2.bin",216204,24124],"botr036":["m2.bin",240328,24450],"botr037":["m2.bin",264778,24814],"botr038":["m2.bin",289592,24778],"botr039":["m2.bin",314370,24662],"botr040":["m2.bin",339032,24458],"botr041":["m2.bin",363490,24256],"botr042":["m2.bin",387746,24468],"botr043":["m2.bin",412214,24108],"botr044":["m2.bin",436322,24126],"botr045":["m2.bin",460448,24226],"botr046":["m2.bin",484674,24282],"botr047":["m2.bin",508956,23968],"botr048":["m2.bin",532924,23898],"botr049":["m2.bin",556822,23902],"botr050":["m2.bin",580724,23916],"botr051":["m2.bin",604640,23886],"botr052":["m3.bin",0,23854],"botr053":["m3.bin",23854,23742],"botr054":["m3.bin",47596,23740],"botr055":["m3.bin",71336,23728],"botr056":["m3.bin",95064,24250],"botr057":["m3.bin",119314,24200],"botr058":["m3.bin",143514,24394],"botr059":["m3.bin",167908,24010],"botr060":["m3.bin",191918,23932],"botr061":["m3.bin",215850,24000],"botr062":["m3.bin",239850,23762],"botr063":["m3.bin",263612,24064],"botr064":["m3.bin",287676,23644],"botr065":["m3.bin",311320,23710],"botr066":["m3.bin",335030,23570],"botr067":["m3.bin",358600,23650],"botr068":["m3.bin",382250,23484],"botr069":["m3.bin",405734,23568],"botr070":["m3.bin",429302,23452],"botr071":["m3.bin",452754,23428],"botr072":["m3.bin",476182,23538],"botr073":["m3.bin",499720,23486],"botr074":["m3.bin",523206,23646],"botr075":["m3.bin",546852,23694],"botr076":["m3.bin",570546,23890],"botr077":["m3.bin",594436,23592],"botr078":["m3.bin",618028,23622],"botr079":["m4.bin",0,23642],"botr080":["m4.bin",23642,24056],"botr081":["m4.bin",47698,23920],"botr082":["m4.bin",71618,23452],"botr083":["m4.bin",95070,23766],"botr084":["m4.bin",118836,23712],"botr085":["m4.bin",142548,23704],"botr086":["m4.bin",166252,23548],"botr087":["m4.bin",189800,23576],"botr088":["m4.bin",213376,23624],"botr089":["m4.bin",237000,23378],"botr090":["m4.bin",260378,23880],"botr091":["m4.bin",284258,23946],"botr092":["m4.bin",308204,23408],"botr093":["m4.bin",331612,23358],"botr094":["m4.bin",354970,23298],"botr095":["m4.bin",378268,23764],"botr096":["m4.bin",402032,23508],"botr097":["m4.bin",425540,23310],"botr098":["m4.bin",448850,23370],"botr099":["m4.bin",472220,23262],"botr100":["m4.bin",495482,23276],"botr101":["m4.bin",518758,23204],"botr102":["m4.bin",541962,23276],"botr103":["m4.bin",565238,23330],"botr104":["m4.bin",588568,23298],"botr105":["m4.bin",611866,23510],"botr106":["m5.bin",0,23458],"botr107":["m5.bin",23458,23548],"botr108":["m5.bin",47006,23484],"botr109":["m5.bin",70490,23804],"botr110":["m5.bin",94294,23962],"botr111":["m5.bin",118256,24076],"botr112":["m5.bin",142332,24014],"botr113":["m5.bin",166346,24186],"botr114":["m5.bin",190532,23736],"botr115":["m5.bin",214268,23690],"botr116":["m5.bin",237958,23792],"botr117":["m5.bin",261750,23732],"botr118":["m5.bin",285482,23308],"botr119":["m5.bin",308790,23480],"botr120":["m5.bin",332270,23664],"botr121":["m5.bin",355934,23668],"botr122":["m5.bin",379602,23570],"botr123":["m5.bin",403172,23564],"botr124":["m5.bin",426736,23630],"botr125":["m5.bin",450366,23370],"botr126":["m5.bin",473736,23388],"botr127":["m5.bin",497124,23096],"botr128":["m5.bin",520220,22830],"botr129":["m5.bin",543050,22726],"botr130":["m5.bin",565776,22468],"botr131":["m5.bin",588244,22640],"botr132":["m5.bin",610884,22886],"botr133":["m6.bin",0,22854],"botr134":["m6.bin",22854,22954],"botr135":["m6.bin",45808,23064],"botr136":["m6.bin",68872,23158],"botr137":["m6.bin",92030,23406],"botr138":["m6.bin",115436,23230],"botr139":["m6.bin",138666,23440],"botr140":["m6.bin",162106,23706],"botr141":["m6.bin",185812,23530],"botr142":["m6.bin",209342,24088],"botr143":["m6.bin",233430,24300],"bots000":["m7.bin",0,29786],"bots001":["m7.bin",29786,29918],"bots002":["m7.bin",59704,29488],"bots003":["m7.bin",89192,29738],"bots004":["m7.bin",118930,29642],"bots005":["m7.bin",148572,29246],"bots006":["m7.bin",177818,29492],"bots007":["m7.bin",207310,29064],"bots008":["m7.bin",236374,29434],"bots009":["m7.bin",265808,29114],"bots010":["m7.bin",294922,28446],"bots011":["m7.bin",323368,28144],"bots012":["m7.bin",351512,28174],"bots013":["m7.bin",379686,27982],"bots014":["m7.bin",407668,27886],"bots015":["m7.bin",435554,27992],"bots016":["m7.bin",463546,27598],"bots017":["m7.bin",491144,27728],"bots018":["m7.bin",518872,27514],"bots019":["m7.bin",546386,27372],"bots020":["m7.bin",573758,27412],"bots021":["m7.bin",601170,27106],"bots022":["m8.bin",0,27030],"bots023":["m8.bin",27030,27104],"bots024":["m8.bin",54134,26764],"bots025":["m8.bin",80898,27176],"bots026":["m8.bin",108074,27146],"bots027":["m8.bin",135220,26638],"bots028":["m8.bin",161858,26568],"bots029":["m8.bin",188426,26566],"bots030":["m8.bin",214992,26274],"bots031":["m8.bin",241266,26390],"bots032":["m8.bin",267656,26084],"bots033":["m8.bin",293740,26256],"bots034":["m8.bin",319996,26362],"bots035":["m8.bin",346358,26316],"bots036":["m8.bin",372674,26196],"bots037":["m8.bin",398870,26232],"bots038":["m8.bin",425102,26074],"bots039":["m8.bin",451176,25776],"bots040":["m8.bin",476952,25756],"bots041":["m8.bin",502708,26166],"bots042":["m8.bin",528874,25788],"bots043":["m8.bin",554662,25826],"bots044":["m8.bin",580488,26238],"bots045":["m8.bin",606726,26174],"bots046":["m9.bin",0,26276],"bots047":["m9.bin",26276,26376],"bots048":["m9.bin",52652,26376],"bots049":["m9.bin",79028,26398],"bots050":["m9.bin",105426,26444],"bots051":["m9.bin",131870,26514],"bots052":["m9.bin",158384,26700],"bots053":["m9.bin",185084,26820],"bots054":["m9.bin",211904,26966],"bots055":["m9.bin",238870,27530],"bots056":["m9.bin",266400,27762],"bots057":["m9.bin",294162,28030],"bots058":["m9.bin",322192,28082],"bots059":["m9.bin",350274,27932],"bots060":["m9.bin",378206,28692],"bots061":["m9.bin",406898,28812],"bots062":["m9.bin",435710,29080],"bots063":["m9.bin",464790,28894],"bots064":["m9.bin",493684,29304],"bots065":["m9.bin",522988,28964],"bots066":["m9.bin",551952,29054],"bots067":["m9.bin",581006,29198],"bots068":["m9.bin",610204,28998],"bots069":["m10.bin",0,28788],"bots070":["m10.bin",28788,28946],"bots071":["m10.bin",57734,28824],"bots072":["m10.bin",86558,28580],"bots073":["m10.bin",115138,28664],"bots074":["m10.bin",143802,28782],"bots075":["m10.bin",172584,28658],"bots076":["m10.bin",201242,28900],"bots077":["m10.bin",230142,29176],"bots078":["m10.bin",259318,29280],"bots079":["m10.bin",288598,29454],"bots080":["m10.bin",318052,29490],"bots081":["m10.bin",347542,29514],"bots082":["m10.bin",377056,29218],"bots083":["m10.bin",406274,29352],"bots084":["m10.bin",435626,29330],"bots085":["m10.bin",464956,29052],"bots086":["m10.bin",494008,29696],"bots087":["m10.bin",523704,29590],"bots088":["m10.bin",553294,29706],"bots089":["m10.bin",583000,29602],"bots090":["m10.bin",612602,29524],"bots091":["m11.bin",0,28826],"bots092":["m11.bin",28826,28652],"bots093":["m11.bin",57478,28294],"bots094":["m11.bin",85772,28136],"bots095":["m11.bin",113908,28330],"bots096":["m11.bin",142238,28154],"bots097":["m11.bin",170392,28212],"bots098":["m11.bin",198604,28080],"bots099":["m11.bin",226684,28206],"bots100":["m11.bin",254890,27846],"bots101":["m11.bin",282736,27846],"bots102":["m11.bin",310582,27466],"bots103":["m11.bin",338048,27170],"bots104":["m11.bin",365218,27506],"bots105":["m11.bin",392724,27376],"bots106":["m11.bin",420100,27194],"bots107":["m11.bin",447294,27144],"bots108":["m11.bin",474438,27298],"bots109":["m11.bin",501736,27368],"bots110":["m11.bin",529104,27482],"bots111":["m11.bin",556586,27256],"bots112":["m11.bin",583842,27426],"bots113":["m11.bin",611268,27528],"bots114":["m12.bin",0,27622],"bots115":["m12.bin",27622,27732],"bots116":["m12.bin",55354,27994],"bots117":["m12.bin",83348,28188],"bots118":["m12.bin",111536,28346],"bots119":["m12.bin",139882,28844],"bots120":["m12.bin",168726,28812],"bots121":["m12.bin",197538,29176],"bots122":["m12.bin",226714,28764],"bots123":["m12.bin",255478,28684],"bots124":["m12.bin",284162,28444],"bots125":["m12.bin",312606,28346],"bots126":["m12.bin",340952,28342],"bots127":["m12.bin",369294,28330],"bots128":["m12.bin",397624,28040],"bots129":["m12.bin",425664,27870],"bots130":["m12.bin",453534,27702],"bots131":["m12.bin",481236,28088],"bots132":["m12.bin",509324,28300],"bots133":["m12.bin",537624,28722],"bots134":["m12.bin",566346,28764],"bots135":["m12.bin",595110,28782],"bots136":["m13.bin",0,29106],"bots137":["m13.bin",29106,29452],"bots138":["m13.bin",58558,29468],"bots139":["m13.bin",88026,29714],"bots140":["m13.bin",117740,29728],"bots141":["m13.bin",147468,29840],"bots142":["m13.bin",177308,30116],"bots143":["m13.bin",207424,30120]},LOCAL=null;
function padID(v){return String(v).padStart(2,'0')}
function slug(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/&/g,'and').replace(/[^A-Za-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}
function record(D,k,r,v){
 const g=D.groups[k],s=D.scenes[g.ids[r]],id=[k+1,r+1,v+1].map(padID).join('-'),style=g.styles[v],folder=padID(k+1)+'-'+slug(g.name)
 const name=(g.brand?s.brand+' · ':'')+s.name,filename=id+'-'+slug(name)+'-'+slug(style)+'.jpg'
 return {id,k,r,v,style,name,folder,filename,link:folder+'/'+filename}
}
if(typeof module!=='undefined')module.exports={padID,slug,record}


;
function layout(C,D,k,r,style,pic,other,third,logo){
const w=1920,h=1080,G=D.groups[k],rec=D.scenes[G.ids[r]],{name,color,mood,sub}=rec,rep=G.rep[r],brand=G.brand,num=String(k+1).padStart(2,'0')+'.'+String(r+1).padStart(2,'0');
const families=['Inter','Space Grotesk','Bodoni Moda','Barlow Condensed','DM Sans','Manrope','DejaVu Sans Mono','Bebas Neue'],white='#fffefa',dark='#0b101f',cream='#f8f3e8',grey='#acbfd3',teal='#47dcff'
const focus=D.focus||Array(24).fill(.5),B=D.brands,pad=(i,n=2)=>String(i).padStart(n,'0');const S=()=>C.save(),U=()=>C.restore(),box=(x,y,a,b,c)=>{C.fillStyle=c;C.fillRect(x,y,a,b)},fill=c=>box(0,0,w,h,c);
const circ=(x,y,r,c)=>{C.beginPath();C.arc(x,y,r,0,2*Math.PI);C.fillStyle=c;C.fill()}
function gradient(x,y,xx,yy,...cs){const g=C.createLinearGradient(x,y,xx,yy);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g}
function font(size,f=1,b=700){C.font=b+' '+size+'px "'+families[f]+'", "DejaVu Sans",sans-serif'}
function txt(s,x,y,sz,col=white,max=1800,f=1,b=700,align='left',sp=0){
 S();C.textAlign=align;C.textBaseline='alphabetic';C.fillStyle=col;C.letterSpacing=sp+'px';font(sz,f,b);if(C.measureText(s).width>max){sz=Math.floor((sz*max/C.measureText(s).width)*.988);font(sz,f,b)}
 C.fillText(s,x,y,max);U(); return sz
}
function lines(s,x,y,max,sz,col,f=1,b=700,limit=3,ratio=1.12,align='left'){
 let rows;
 do {font(sz,f,b);rows=[];let line='';for(let word of s.split(' ')){let l=(line?line+' ':'')+word;if(C.measureText(l).width>max&&line){rows.push(line);line=word}else line=l}rows.push(line);if(rows.length<=limit&&rows.every(r=>C.measureText(r).width<=max))break;sz-=2}while(sz>14);
 for(let t of rows){txt(t,x,y+sz*.8,sz,col,max,f,b,align);y+=Math.round(sz*ratio)}
 return y
}
function photo(x,y,a,b,img=pic,fx=.5,fy=.5){let z=Math.max(a/img.width,b/img.height),sw=a/z,sh=b/z;C.drawImage(img,(img.width-sw)*fx,(img.height-sh)*fy,sw,sh,x,y,a,b)}
function contain(x,y,a,b,img=pic){let k=Math.min(a/img.width,b/img.height);C.drawImage(img,x+(a-k*img.width)/2,y+(b-k*img.height)/2,k*img.width,k*img.height)}
function sm(x,y,c=white){C.save();C.beginPath();C.roundRect(x-4,y-40,69,54,10);C.fillStyle='#fff';C.fill();C.clip();C.drawImage(logo,x,y-34,61,42);C.restore();txt('SocialMania99',x+75,y,35,c,268,4)}
function caps(s,x,y,col=white,max=780,size=25,al='left'){txt(s.toUpperCase(),x,y,size,col,max,0,700,al,3)}
function frame(x,y,a,b,c,l=1){C.strokeStyle=c;C.lineWidth=l;C.strokeRect(x,y,a,b)}
function concept(i,k){
 let [brand,title,field,tint,promise,body]=B[i],ac='#'+tint,num=pad(i+1),pitch='Aero × '+brand,flag='Unofficial concept',ink='#07111e',frost='#f4f7fc',mono='#425472';
 const cap=(x,y,c,max=830,al='left')=>caps(flag,x,y,c,max,24,al)
 if(k===0){
  photo(0,0,w,h);box(0,660,w,420,gradient(0,660,0,1080,'#06091500','#050911b6','#060910fb'));txt(pitch,80,962,114,white,1170,1);txt(title,83,1021,39,ac,1010,4,400);cap(1820,1005,white,680,'right')
 }else if(k===1){
  fill(ink);box(0,0,1920,1080,gradient(0,0,1770,1050,ac+'29','#01101f00','#152539'));sm(80,96);cap(1838,95,white,580,'right');
  caps(field,81,282,ac,620,26);let end=lines(title,76,346,668,119,white,1,700,2,1.05);lines(promise,81,end+51,604,44,'#d2deef',4,400,3,1.23)
  photo(793,226,1127,632);box(794,858,205,9,ac);txt(pitch,79,1004,49,white,715,1);txt(num+'   /   36',1836,996,27,'#b3c8db',300,6,400,'right')
 }else if(k===2){
  fill(ac);txt(brand,61,224,207,ink,1270,0);txt('× Aero',1840,150,87,ink,455,1,700,'right');cap(1838,218,ink,494,'right');
  photo(73,300,1280,720);box(1402,300,438,7,ink);caps(field,1400,365,ink,435,28);lines(title,1395,436,440,84,ink,3,700,3,1.04);
  for(let a=0;a<4;a++){let x=1405+108*a;box(x,901,80,80,ink);circ(x+40,941,9+8*a,ac)}
 }else if(k===3){
  fill('#f8f4e9');photo(0,0,1190,1080,pic,focus[i]);txt('Aero',1255,166,117,ink,530,2);txt('× '+brand,1260,255,80,ink,578,2);box(1260,309,580,2,ink);caps(field,1260,377,mono,560);
  let end=lines(title,1257,460,572,82,ink,2,700,2,1.12);lines(promise,1260,end+49,550,37,mono,4,400,3,1.28);cap(1260,1006,ink,575)
 }else if(k===4){
  fill('#0b2343');for(let a=0;a<w;a+=55)box(a,0,1,h,'#94ebff17');for(let a=0;a<h;a+=55)box(0,a,w,1,'#94ebff17')
  frame(55,55,1810,970,'#89b6d8a0',2);txt(pitch,101,165,74,white,1070,1);cap(1812,153,white,627,'right')
  box(55,214,1810,2,'#89b6d8a0');photo(103,272,1216,684);frame(102,271,1218,686,teal,2)
  for(let [x,y] of [[103,272],[103,956],[1319,272],[1319,956]]){box(x-16,y-1,32,3,white);box(x-1,y-16,3,32,white)}
  txt('N° '+num,1390,349,74,teal,417,6,400);let end=lines(title,1386,413,423,64,white,1,700,3,1.07);lines(body,1389,end+42,426,34,'#f0f7fd',0,400,6,1.26);caps(field,1391,947,teal,413,23)
 }else if(k===5){
  fill('#f4f5f2');sm(83,96,dark);cap(1838,88,dark,643,'right');S();C.shadowColor='#11223a44';C.shadowBlur=45;C.shadowOffsetY=18;box(335,121,1250,719,'#ffffff');U();photo(351,138,1218,685);txt(title,960,957,85,dark,1600,5,700,'center');txt(pitch,960,1029,43,mono,1100,1,400,'center')
 }else if(k===6){
  fill('#06080f');const g=C.createRadialGradient(1366,550,222,1366,550,950);g.addColorStop(0,ac+'dd');g.addColorStop(.65,ac+'32');g.addColorStop(1,ac+'00');fill(g)
  S();C.beginPath();C.arc(1370,544,445,0,Math.PI*2);C.clip();photo(925,99,890,890,pic,focus[i]);U()
  for(let r of [465,491]){C.beginPath();C.arc(1370,544,r,0,Math.PI*2);C.lineWidth=1.6;C.strokeStyle=ac;C.stroke()}
  caps(field,84,184,ac,695,25);txt(brand,80,465,165,white,735,5);txt('× Aero',82,598,110,ac,726,1);txt(title,82,775,61,white,773,4,400);cap(83,991,white,760)
 }else if(k===7){
  fill(cream);box(0,0,657,1080,ink);photo(659,0,1261,1080,pic,focus[i]);box(645,0,14,1080,ac);sm(63,98);caps(field,65,244,ac,506);let end=lines(pitch,60,307,534,94,white,4,700,2,1.09);lines(body,64,end+66,507,38,'#d5deef',0,400,6,1.32);cap(64,1006,white,500)
 }else{
  fill(ink);txt(title,70,159,112,white,1270,3);cap(1835,143,ac,470,'right');photo(73,218,1244,698);
  let fx=focus[i];
  C.drawImage(pic,(pic.width-330)*fx,Math.round(pic.height*.11),330,220,1339,218,507,339);C.drawImage(pic,(pic.width-330)*(1-fx),Math.round(pic.height*.47),330,220,1339,577,507,339)
  for(let j=0;j<2;j++){let y=218+359*j;box(1340,y,95,45,ac);txt('0'+(j+1),1387,y+32,27,ink,68,6,700,'center')}
  txt(pitch,71,1018,59,white,1050,1);caps(field,1845,1005,ac,678,25,'right')
 }
}


// Paint a wallpaper on a fixed 16:9 artboard.
S()
if(k===86||k===101){let tt=style===0?185:124;C.fillStyle=style%2?inkColor():cream;function inkColor(){return '#091422'}C.fillRect(0,0,w,h);C.save();C.translate(tt*8/9,0);C.scale((1080-tt)/1080,(1080-tt)/1080)}
C.imageSmoothingEnabled=true; C.imageSmoothingQuality='high'
let seed=(k*38617+r*3181+style*887+63)>>>0
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const a='#'+color,ink='#091422',night='#060a0f';
const second=['#165dd6','#a42b16','#167561','#b73355','#5235ae','#005569','#825031','#483665','#892c25','#582c61','#396380','#b4501c'][k%12]
const blend=(c,m,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-f)+parseInt(m.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('')
const darkA=blend(second,night,.59),hue=blend(a,second,.18+.035*Math.floor(k/12)),pale=blend(a,cream,.68),detail=(sub==='Aero'?G.name:sub)
const circle=(x,y,rad,col,line)=>{C.beginPath();C.arc(x,y,rad,0,Math.PI*2);C.strokeStyle=col;C.lineWidth=line;C.stroke()}
const shade=(x,y,r,c)=>{let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');fill(g)}
const line=(x,y,X,Y,c,l=1)=>{C.beginPath();C.moveTo(x,y);C.lineTo(X,Y);C.strokeStyle=c;C.lineWidth=l;C.stroke()}
function grain(n=2200){for(let i=0;i<n;i++)box(rand()*w,rand()*h,rand()*3+1,rand()*2+1,i%2?'#ffffff19':'#00000012')}
function mat(img,x,y,ww,hh,rot=0,edge=0,col=white,dy=17,alpha='68'){
 S();C.translate(x,y);C.rotate(rot)
 S();C.shadowBlur=35;C.shadowOffsetX=-6;C.shadowOffsetY=dy;C.shadowColor='#020819'+alpha;box(-ww/2-edge,-hh/2-edge,ww+edge*2,hh+edge*2,edge?col:night);U()
 photo(-ww/2,-hh/2,ww,hh,img)
 U()
}
const stamp=(al='left')=>{if(brand){let x=al==='left'?65:1280;box(x,979,567,62,ink);caps('Unofficial concept',x+25,1021,white,510,24)}}
const otherName=D.scenes[G.ids[(r+1)%12]].name
const brandID=Number(rec.id.slice(1))-1;
if(brand&&style<=8){concept(brandID,style)
 if(false){
  box(0,0,w,20,a);box(0,h-20,w,20,a);box(0,20,20,h-40,a);box(w-20,20,20,h-40,a)
  if(style===0||style===3||style===7){box(46,45,382,53,ink);caps('Creative series',67,81,white,340,22)}
 }
 U();return
}
if(style===0){
 if(rep===0||brand){photo(0,0,w,h)}
 else if(rep===1){
  let m=32+(k%4)*12;fill('#080c12');photo(m,m*9/16,w-2*m,h-2*m*9/16);frame(m-4,m*9/16-4,w-2*m+8,h-2*m*9/16,hue,2)
 }else if(rep===2){
  fill(night);photo(0,95,w,890,pic,.5,.36);box(0,91,w,4,a);box(0,985,w,4,a)
 }else if(rep===3){
  fill(cream);photo(110,62,1700,956);box(110,1018,420,8,hue)
 }else{
  fill(darkA);photo(0,0,w,h);S();let v=C.createRadialGradient(920,512,268+rand()*130,740+rand()*460,474+rand()*130,980+rand()*96);v.addColorStop(0,'#0d163000');v.addColorStop(1,second+'da');fill(v);U()
 }
}else if(style===1){
 // Lens flare and soft shadows, with room on one side for icons.
 let left=k%2===0,offset=68+rand()*45
 let fx=left?1:0;
 photo(-offset*fx,-offset*.26,w+offset,h+offset*9/16,pic)
 let tint=blend(second,ink,.62);fill(gradient(left?0:w,0,left?w:0,0,tint+'ad',tint+'49',ink+'00',ink+'10'))
 S();C.globalCompositeOperation='screen';let x=left?w:0,y=rand()*215;shade(x,y,990,a+'94');shade(x+(left?-180:180),y+128,541,'#ffba8148');
 for(let j=0;j<12;j++){let u=rand()*.98,v=rand()*110-55;circ(x+(left?-1:1)*u*1364,y+740*u+v,rand()*45+3,a+(j%3?'0b':'16'))}
 U();fill(gradient(0,0,0,h,'#06091518','#06091500','#06091500','#0509146c'))
}else if(style===2){
 fill(pale)
 let face='#081423'
 box(0,0,585,1080,face);box(66,68,98,10,a);caps('AERO   /   '+num,68,153,a,450,25)
 lines(name,61,294,469,108,white,2,700,4,1.09)
 caps(mood,68,928,a,444,26);txt(detail,67,994,35,white,447,4,400)
 photo(627,196,1249,701)
 box(626,129,1249,2,face);box(626,957,1249,2,face)
 for(let i=0;i<6;i++)box(627+i*57,915,57,20,blend(hue,darkA,i/5))
}else if(style===3){
 fill('#040508');photo(0,112,w,855,pic,.5,.4)
 let lineTop=110;for(let j=0;j<7;j++)box(72+23*j,64,13,12,j===r%7?a:'#424955')
 caps(G.name,282,80,'#dbe4eb',1180,22);txt('AERO   '+num,1845,78,24,a,430,6,400,'right',2)
 txt(name,68,1047,64,white,1190,1);caps(mood,1845,1044,a,538,23,'right')
}else if(style===4){
 fill('#020409');let xx=1120+rand()*160,yy=550+rand()*145
 shade(xx,yy,974,second+'9c');shade(xx-440,yy-200,705,hue+'57')
 S();C.translate(xx,yy);C.rotate(-.45+rand()*.55);for(let j=0;j<20;j++){
 C.beginPath();C.ellipse(0,0,811+12*j,284+j*21,0,0,Math.PI*2);C.strokeStyle=blend(second,a,.88-j*.027)+'76';C.lineWidth=j%4===1?3:1.25;C.stroke()}
 U();for(let j=0;j<180;j++){let x=rand()*w,y=rand()*h;circ(x,y,rand()*1.7,a+'89')}
 mat(pic,1178,539,1312,738,0,3,a)
}else if(style===5){
 fill(gradient(0,0,w,h,blend(hue,cream,.59),cream,pale));grain(3900)
 const dy=rand()*70,side=r%2?-1:1
 mat(third,960+579*side,382+dy,650,366,side*.106,22,'#fffdf2',13)
 mat(other,960+497*side,748-dy/2,784,441,side*.054,22,'#fffdf2',18)
 mat(pic,960-side*335,534,1104,621,-side*.077,25,'#fffefa',14)
 S();C.translate(960-side*309,197);C.rotate(-side*.13);box(-132,-31,264,65,'#f2d7a897');for(let y=0;y<12;y++)box(-130,-29+y*5,260,1,'#fdf5db43');U()
}else if(style===6){
 // Platinum print. Keep hints of the blue enamel and the cyan eyes.
 photo(0,0,w,h)
 let stripe=rand()*58+6;S();C.globalCompositeOperation='saturation';C.globalAlpha=.82;fill('#666666');U();
 S();C.globalCompositeOperation='overlay';fill(gradient(0,0,w,h,'#3755758f','#8c959154','#a2947669'));U()
 let rad=C.createRadialGradient(w*.5,h*.48,310,w*.5,h*.48,1160)
 rad.addColorStop(0,'#080c1a00');rad.addColorStop(1,'#030711b3');fill(rad);
 for(let v=0;v<60;v++){let x=rand()*w,y=rand()*h;circ(x,y,.35+rand()*1.2,'#fffffa40')}
 box(0,0,w,stripe*.44,'#070808');box(0,h-stripe*.44,w,stripe*.44,'#070808')
}else if(style===7){
 // Twin negative strips, full frames inside a darkroom.
 fill(gradient(0,0,w,h,ink,darkA,night))
 let lead=(k+r)%2===0,ww=517,anchor=lead?571:36,mx=lead?36:1368;
 let fy=rand()*54+37;photo(anchor,176,1312,738);
 photo(mx,176,ww,291,other);photo(mx,623,ww,291,third)
 box(mx,482,ww,126,blend(a,darkA,.45));let sx=mx+30
 for(let n=0;n<50;n++){let v=rand()*74+3;box(sx+n*9.15,546-v/2,4,v,n%5===4?white:ink)}
 for(let j=0;j<34;j++){let x=j*55.6+36;box(x,111,13,13,j%9===r?a:'#ffffff46');box(x,963,13,13,j%9===r?a:'#ffffff46')}
}else if(style===8){
 fill(a);let zz=r%2===0?1:-1;
 S();if(zz===-1){C.translate(1920,0);C.scale(-1,1)}
 circ(205,113,424,second)
 for(let t=0;t<13;t++)circle(1660,872,209+t*25,ink,10);
 for(let n=0;n<9;n++)for(let m=0;m<5;m++)circ(1340+n*58,40+m*48,7,ink)
 for(let q=0;q<6;q++){line(44+44*q,1060,267+44*q,850,white,14)}
 U();grain(2100);S();C.translate(971,535);C.rotate(zz*.037);box(-682+27,-385+27,1364,770,ink);box(-682,-385,1364,770,white);photo(-658,-370,1316,740);U()
}else if(style===9){
 fill(ink);box(0,0,w,376,hue)
 const title=brand?'Aero × '+rec.brand:name;
 txt(title.toUpperCase(),69,214,216,ink,1782,7,400)
 photo(71,265,1310,737)
 const ac=blend(a,white,.17);for(let i=0;i<8;i++){box(1444+i*46,449,22,145+i*19,blend(second,a,.22+.09*i))}
 if(brand){lines(name,1440,782,398,54,white,1,700,2,1.06);caps('Unofficial concept',1441,992,ac,402,21)}
 else{caps(mood,1440,823,ac,405,24);lines(detail,1438,865,407,50,white,4,700,2,1.22)}
}else if(style===10){
 fill('#0a0c0d');for(let y of [26,1026])for(let x=25;x<1880;x+=68){S();C.beginPath();C.roundRect(x,y,34,26,5);C.fillStyle='#dbd7ca';C.fill();U()}
 photo(51,127,1264,711);if(brand){C.drawImage(pic,pic.width*(1-330/830)*(focus[brandID]??.5),pic.height*12/464,pic.width*330/830,pic.height*217/464,1335,127,536,346);C.drawImage(pic,(pic.width-330)*(1-focus[brandID]),pic.height-222,330,217,1335,492,536,346)}else{photo(1335,127,536,346,other);photo(1335,492,536,346,third)}
 if(brand){txt('Aero × '+rec.brand+'   /   '+num,51,958,88,white,940,3);caps('Unofficial concept',1869,951,a,710,22,'right')}
 else{txt(name,49,955,87,white,1015,3);caps(G.name+'  /  '+num,1872,951,a,755,24,'right')}
}else if(style===11){
 // Afterglow, a full-bleed light painting.
 photo(0,0,w,h)
 fill(gradient(0,0,0,h,ink+'66',darkA+'09','#06071100',night+'c9'))
 shade(220,940,820,second+'84');shade(1841,979,624,darkA+'94')
 S();C.translate(0,935);let p=rand()*5;
 let q=blend(hue,white,.45)
 for(let j=0;j<37;j++){
  C.beginPath();for(let x=-32;x<2020;x+=19){
    let y=118*Math.sin(x/426+1+j/53+p)+81*Math.sin(x/236+p)+j*4-47
    if(x===-32)C.moveTo(x,y);else C.lineTo(x,y)}
  C.lineWidth=1.55;C.strokeStyle=blend(q,hue,j/37)+(j===0||j===36?'db':'77');C.stroke()
 }
 U()
 if(brand)box(0,943,w,137,ink+'ce')
 if(brand){caps('Aero × '+rec.brand,87,1019,white,904,30);caps('Unofficial concept',1842,1019,white,623,24,'right')}
}
else if(style===12){
 // Vista. Generous blank space for shortcuts.
 fill(gradient(0,0,0,h,pale,blend(a,hue,.4),a))
 let x0=315+rand()*173,y0=338+rand()*68;circ(x0,y0,235,'#fff9e7cc')
 for(let j=0;j<7;j++){
  C.beginPath();C.moveTo(-5,1100);let yy=418+j*86,phase=rand()*8
  for(let x=-12;x<1950;x+=8)C.lineTo(x,yy+69*Math.sin(phase+x/193)+25*Math.cos(x/113+phase)+7*Math.sin(x/73+phase))
  C.lineTo(1950,1100);C.closePath();C.fillStyle=blend(hue,darkA,(j+1)/7);C.fill()
 }
 mat(pic,1194,502,1248,702,0,11,'#fffcf3',24,'52')
}else if(style===13){
 fill(gradient(0,0,w,h,blend(a,white,.45),hue,second));shade(1654,200,1106,a+'e8');shade(430,1040,1270,second+'a4')
 let c1=(rand()-.5)*210;for(let i=0;i<13;i++){
  S();C.translate(w*.50,h*.5);C.rotate(.01*i+c1*.0013);C.fillStyle=i%2?'#ffffff16':'#11142811';C.fillRect(-910+i*17,-506+i*11,1820-i*34,1012-i*22);U()
 }
 mat(pic,960,540,1360,765,0,5,pale)
}else if(style===14){
 fill('#f8f6ee');let edition=brand?'Aero × '+rec.brand:G.name
 txt(edition,68,112,52,ink,1430,2);txt(num,1854,108,31,ink,310,6,400,'right');box(68,143,1786,3,ink)
 photo(69,177,1294,728)
 let x=1414;box(x,180,128,8,second)
 caps(mood,x,247,ink,423,24)
 lines(name,x-2,315,431,77,ink,2,700,4,1.10)
 let label=brand?'Unofficial concept':(sub==='Aero'?'SocialMania99':sub)
 txt(label,x,896,28,ink,438,4,400)
 for(let i=0;i<7;i++)box(68+i*256,950,254,57,blend(i<3?darkA:second,i<3?second:pale,i<3?i/3:(i-3)/3))
}else if(style===15){
 fill('#010306');let px=rand()*.15+.42;let ww=1424+r*13,hh=ww*9/16;photo(w*px-ww/2,h/2-hh/2,ww,hh)
 let g=C.createRadialGradient(w*px,540,ww*.23,w*px,540,ww*.59);g.addColorStop(0,'#03071100');g.addColorStop(1,'#010306f2');fill(g);
 box(0,0,w,h,gradient(0,0,0,h,'#010306','#01030611','#00000000','#00000000','#01030611','#010306'))
}
if(brand&&style>=12&&style!==14){box(0,h-100,w,100,ink);txt('Aero × '+rec.brand,66,1045,39,white,900);caps('Unofficial concept',1850,1043,white,642,23,'right')}
if(k===67){S();C.globalCompositeOperation='saturation';fill('#797979');U()}
if(k===74&&![0,1,3,4,11,15].includes(style)){S();C.globalCompositeOperation='multiply';fill('#a9bace');U();fill(gradient(0,0,w,h,'#000000bc','#00000000','#0000008c'))}
if(k===86||k===101){
 U();const quotes=['Climb at your own pace.','Start with one seed.','Let curiosity lead.','Make room for kindness.','Pass the spark on.','Stay the course.','Choose your direction.','Share a little shelter.','Celebrate small wins.','Ask a better question.','Meet the morning.','Look a little closer.']
 const words=['MAKE','WRITE','READ','FLY','SEND','IMAGINE','DRAW','PRINT','FLOW','PAINT','SHARE','LISTEN']
 let msg=k===86?quotes[r]:words[r],big=k===101
 let tall=style===0?185:124
 box(0,h-tall,w,tall,style%2?ink:cream)
 let darkmode=style%2?white:ink
 txt(msg,74,h-((style===0)?43:31),style===0?(big?170:110):(big?104:73),darkmode,1504,big?7:2,big?400:700)
 txt('AERO   /   '+num,1846,h-tall*.38,24,darkmode,270,6,400,'right',2)
}
U()
}
if(typeof module!=='undefined')module.exports=layout


;
const series=[
 ['Lantern District','Rain loop','A quiet hover between the lanterns and the last train.','rain R',6],
 ['A Light Kept','Cinemagraph','Watch the flame and embers by the temple steps.','h2',6],
 ['Ringfall','Depth & parallax','Move the pointer to shift the stars, orbit and foreground.','S',12],
 ['Silk Current','WebGL shader','Bands of light flow through a folded field of color.','s114',6],
 ['Echo Pool','Interactive','Tap the water to send out rings of light. Aero follows your pointer.','S',6],
 ['Postcards in Transit','Camera & slideshow','A slow journey from the balloon field to the observatory.','h4 h3 h5 h7',16],
 ['Local Sky','Time & weather','Local time sets the sun and palette. Choose clear weather, rain or snow.','s094',12],
 ['Summer Line','2D animation','Aero rides a coastal breeze above the last train of summer.','sky mark',6],
 ['Ion Chamber','3D & CGI','A rotating ceramic shell catches the light from passing arcs.','S',6],
 ['Firefly Atlas','Particles','A flock of lights traces a moving double spiral.','r034',6],
 ['Midnight Express','Pixel art','A night train crosses a scrolling, hand-drawn pixel skyline.','',8],
 ['Make Space','Kinetic type','A two-word reminder, set in motion.','s061',6],
 ['After Hours','Film grain','Rolling tape, warm meters and dust on the last take.','h8',6]
];
series.push(...[["Polar Passage", "Aurora", "Aero drifts through a snow shower below the northern lights.", "S", 12], ["Pelagic Drift", "Underwater", "Keep pace with a shoal of luminous jellyfish.", "S", 12], ["Copper Valley", "Landscape", "A flock crosses layered ridges as leaves turn in the wind.", "S", 12], ["Totality", "Space", "A moving eclipse lights up a meteor shower.", "S", 12], ["Lantern Tide", "Festival", "Watch paper lanterns rise through the valley at dusk.", "S", 12], ["Monsoon Watch", "Storm", "Lightning cuts through the rain above the harbor.", "S", 12], ["Magenta Express", "Synthwave", "Follow Aero across a moving grid toward a striped sun.", "S", 12], ["Orbital Relay", "Kinetic light", "Aero navigates a field of overlapping orbital tracks.", "S", 12]])
function deps(i){return series[i][3].split(' ').filter(Boolean).flatMap(id=>/^[SR]$/.test(id)?Array.from({length:144},(_,j)=>id.toLowerCase()+String(j).padStart(3,'0')):[id])}
const shaderSource='precision highp float;uniform vec2 res,mouse;uniform float a;void main(){vec2 p=gl_FragCoord.xy/res;float x=p.x*2.-1.+mouse.x*.13,y=1.-2.*p.y+mouse.y*.15;float v=y+.36*sin(x*2.6+a)+.22*sin(4.*x-2.*y-a)+.09*sin(7.*x+3.*y+a)+.16*x;float h=.5+.5*sin(1.75*x-a);float e=exp(-2.4*abs(v)),line=exp(-25.*abs(v+.09)),f=.5+.5*cos(34.*v+1.7*x-a);vec3 c=vec3(.025,.029,.13)+mix(vec3(.18,.04,.46),vec3(.05,.56,.75),h)*e*(.88+f*.22)+vec3(.55,.9,.96)*line+vec3(.35,.15,.49)*exp(-5.*abs(v-.38));gl_FragColor=vec4(c,1.);}'
function silk(canvas){
 let gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:true});if(!gl)return null
 let p=gl.createProgram()
 for(let [type,text] of [[gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}'],[gl.FRAGMENT_SHADER,shaderSource]]){
 let s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;gl.attachShader(p,s)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;gl.useProgram(p)
 let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let loc=gl.getAttribLocation(p,'pos');gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(loc)
 let u=k=>gl.getUniformLocation(p,k);gl.uniform2f(u('res'),canvas.width,canvas.height);let m=u('mouse'),t=u('a')
 return(a,x,y)=>{gl.uniform1f(t,a);gl.uniform2f(m,x,y);gl.drawArrays(gl.TRIANGLES,0,3)}
}
function randomSeq(seed){let s=seed|0;return()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
function motionEngine(make,web=false){
const {PI,sin,cos,abs,round,floor,exp,pow,sqrt,max,min}=Math,TAU=2*PI,W=1920,H=1080,seed=randomSeq(94135),R=Array.from({length:20000},()=>seed()),wrap=x=>x-floor(x),ss=x=>x*x*(3-2*x)
let gl,shader,soft,texture,pixel,grain=[],mtn={}
function render(C,index,time,I,state={}){
 let duration=index>=0?series[index][4]:12,t=wrap(time/duration),a=t*TAU,dx=state.x||0,dy=state.y||0,mot=state.energy??1;
 let s=sin(a),c=cos(a),d=sin(a*2),u=cos(a*2)
 const save=()=>C.save(),back=()=>C.restore(),alpha=n=>C.globalAlpha=max(0,min(1,n)),plus=()=>C.globalCompositeOperation='lighter'
 const box=(x,y,w,h,f)=>{C.fillStyle=f;C.fillRect(x,y,w,h)},full=f=>box(0,0,W,H,f)
 const dot=(x,y,r,f)=>{C.fillStyle=f;C.beginPath();C.arc(x,y,r,0,TAU);C.fill()}
 const ov=(x,y,w,h,f,str=0,rot=0)=>{C.beginPath();C.ellipse(x,y,w,h,rot,0,TAU);if(str){C.lineWidth=str;C.strokeStyle=f;C.stroke()}else{C.fillStyle=f;C.fill()}}
 const stroke=(x,y,X,Y,f,w)=>{C.lineWidth=w;C.strokeStyle=f;C.beginPath();C.moveTo(x,y);C.lineTo(X,Y);C.stroke()}
 const grad=(x,y,X,Y,...cols)=>{let g=C.createLinearGradient(x,y,X,Y);cols.forEach((v,k)=>g.addColorStop(k/(cols.length-1),v));return g}
 const bloom=(x,y,w,h,col,op=1)=>{save();C.translate(x,y);C.scale(w,h);alpha(op);let g=C.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(.33,col+'78');g.addColorStop(1,col+'00');box(-1,-1,2,2,g);back()}
 function pic(img,z=1,x=0,y=0){let r=max(W/img.width,H/img.height)*z;C.drawImage(img,(W-r*img.width)*.5+x,(H-r*img.height)*.5+y,img.width*r,img.height*r)}
 function bot(name,x,y,w,tilt=0,thruster=true){if(window.__hideBot)return;
 if(thruster){save();plus();bloom(x,y+w*.335,w*.14,w*.043,'#43dcff',.43+.12*s);bloom(x,y+w*.382,w*.058,w*.12,'#1ecafa',.24);back()}
 save();C.translate(x,y);C.rotate(tilt);C.drawImage(I[name],-w/2,-w/2,w,w);back()
 }
 const seq=(k,lp=1,ph=0)=>k+String(floor(wrap(t*lp+ph)*144)).padStart(3,'0')
 function stars(n=200,z=1,X=0,Y=0){save();plus();for(let i=0;i<n;i++){let x=R[i]*2120-100+X,y=R[i+700]*1260-90+Y,b=R[i+1400];alpha(.13+b*.43+.21*sin(a*(1+i%3)+i));dot(x,y,(.55+b*b*1.6)*z,i%7?'#bbddff':'#fff1b5');if(i%31===0){stroke(x-6*z,y,x+6*z,y,'#85deffaa',.85);stroke(x,y-6*z,x,y+6*z,'#97dfffaa',.85)}}back()}
 function specks(n,col,amount=1,j=0){save();plus();for(let i=0;i<n;i++){let p=i*5+j,b=R[p+2],v=wrap(R[p+1]-t),x=R[p]*2040-60+cos(a+R[p+3]*6)*28,y=v*1340-120,rr=.75+4*b*b;alpha(amount*(.12+.58*R[p+4])*(.51+.49*sin(a*(1+i%3)+i)));dot(x,y,rr,col);if(i%7===0)dot(x,y,rr*3,col+'32')}back()}
 function shower(n,flake=false){save();plus();for(let j=0;j<5;j++){let z=(1+j)/5;C.beginPath();for(let i=0;i<n;i++){let p=(i*5+j)*4,b=R[p+2],v=wrap(R[p+1]+t*(flake?1:4+2*j)),x=R[p]*2330-140-v*(flake?77:211)+s*18,y=v*1320-120;if(flake){x+=48*sin(a*2+b*14)+42*c;C.moveTo(x+z*4,y);C.arc(x,y,z*4,0,TAU)}else{C.moveTo(x,y);C.lineTo(x-5*z*b,y+33*z*b)}}C.lineWidth=.6+z*1.4;C.fillStyle='#edfcff';C.strokeStyle='#afe9ff';alpha(flake?.27+z*.37:.105+z*.16);flake?C.fill():C.stroke()}back()}
 function rings(x,y,v,size,color,op){save();plus();alpha(op*(1-v)**2);ov(x,y,2+size*sqrt(v),1+.226*size*sqrt(v),color,1.4+2*(1-v));alpha(.42*op*(1-v));ov(x,y,1+size*v,.225*size*v,color,1);back()}
 function dust(){if(!grain.length){for(let i=0;i<8;i++){let g=make(384,216),ct=g.getContext('2d'),p=ct.createImageData(g.width,g.height),rn=randomSeq(6161+i);for(let j=0;j<p.data.length;j+=4){let q=rn()>.5?0:255;p.data.set([q,q,q,rn()*20],j)}ct.putImageData(p,0,0);grain.push(g)}}
 save();C.imageSmoothingEnabled=false;let pat=C.createPattern(grain[floor(t*48)%8],'repeat');full(pat);back()}
 
function atmosphere(effect,p=0,power=1){
 save()
 const r=i=>R[(p+i+7000)%19500]
 if(effect==='Aurora'){
  plus()
  for(let l=0;l<2;l++){
   let hue=l?'#45aaff':'#31ffcb',g=grad(0,-522,0,67,hue+'00',hue+'0a',hue+'27',hue+'9a',hue+'00')
   for(let j=0;j<640;j++){
    let x=j*3,v=j/640,y=432+l*71+82*sin(a+v*7+l)+58*cos(13*v-2*a)+32*sin(23*v+2*a+l)+13*cos(63*v-a)
    alpha(power*(.44+.21*cos(j*2+a)+.18*sin(j*.18+3*a)));C.translate(x,y);box(0,-522,3.05,589,g);C.translate(-x,-y)
   }
  }
 }else if(effect==='Meteors'){
  plus();for(let j=0;j<24;j++){
   let u=wrap(t*(j%3+2)+r(j)),x=2490*r(j+37)+330-u*951,y=610*r(j+74)-180+u*476
   let col=j%4?'#c1e8ff':'#ffd8a0'
   alpha(power*sin(u*PI)*.88)
   stroke(x,y,x+270,y-135,grad(x,y,x+270,y-135,col,col+'28',col+'00'),j%3+1)
   dot(x,y,2.3,col);bloom(x,y,32,23,col,.35*sin(u*PI)*power)
  }
 }else if(effect==='Light shafts'){
  plus();for(let j=0;j<15;j++){
   let x=r(j+45)*2280-170+126*cos(a+p*.08+j*.85),ww=29+r(51+j)*255
   let g=grad(x,0,x+ww,0,'#9fffff00','#c4fcff6a','#ffffff08','#9fffff00')
   save();C.transform(1,0,.32*sin(a+j*.13)+.26,1,-270,0)
   alpha(power*(.27+.15*sin(2*a+j)));box(x,-3,ww,1090,g);back()
  }
 }else if(effect==='Bubbles'){
  plus();for(let j=0;j<98;j++){
   let z=3+r(j+90)**3*24,u=wrap(r(j)-t*(1+j%2)),y=u*1240-80,x=r(200+j)*2070-60+28*cos(a*3+j+y*.008)
   alpha(power*(.34+.35*r(300+j)));ov(x,y,z,z*1.05,'#c2f5ff9c',1.4)
   dot(x-z*.45,y-z*.56,z*.17,'#ccffff');ov(x+z*.26,y+.59*z,z*.37,z*.12,'#77cceb9a',0,-.5)
  }
 }else if(effect==='Lanterns'){
  for(let j=0;j<50;j++){
   let z=r(j+173),u=wrap(r(j)-t*(j%2+1)),x=2070*r(j+76)-65+43*sin(a+4*u+j),y=u*1440-180
   save();C.translate(x,y);C.scale(.13+z**3,.13+z**3);C.rotate(.09*sin(a+j));alpha(power*(.55+.44*z))
   C.fillStyle=grad(-21,0,21,0,'#f54110','#ffb126','#ffde70','#ed5515')
   C.beginPath();C.roundRect(-22,-32,44,64,[12,12,4,4]);C.fill();ov(0,30,20,4,'#ffe3a7')
   plus();bloom(0,9,98,121,'#ff7216',power*(.61+.18*sin(a*6+j)));bloom(0,23,29,47,'#ffc151',.62*power);back()
  }
 }else if(effect==='Wind'){
  for(let j=0;j<82;j++){
   let f=wrap(r(j)+t*(j%2+1)),x=2230*f-160,y=1280*r(j+110)-80+52*sin(14*f+a+j),z=r(j+256)
   alpha((.28+.66*z)*power);ov(x,y,8+18*z,2+6*abs(sin(a*5+j)),['#ffd097','#e39142','#e66a30','#fcdfb9'][j%4],0,.42+sin(a*3+j)*2)
  }
 }else if(effect==='Lightning'){
  const u=wrap(t*3+.052),z=floor(t*3+.052),amp=exp(-u*38)+.52*exp(-abs(u-.066)*110)
  if(amp>.003){
   let x=525+z*406;save();plus();alpha(.22*amp);full('#becfff');bloom(x,0,1190,800,'#b9cdff',power*amp*.75)
   for(let j=0;j<42;j++){
    let y=j*19,q=x+(r(j+70*z)-.45)*110
    alpha(.23*amp);stroke(x,y,q,y+19,'#8daaff',19)
    alpha(amp);stroke(x,y,q,y+19,'#ebfaff',4);x=q
   }back()
  }
  shower(86)
 }else if(effect==='Orbits'){
  plus();for(let j=0;j<13;j++){
   let angle=a*(1+j%3)+j*3.52+p
   save();C.translate(960,540);C.rotate(-.44+j*.058)
   let rx=470+j*64,ry=138+j*24
   alpha(power*.34);ov(0,0,rx,ry,'#a8d5ff',1.8)
   let x=cos(angle)*rx,y=sin(angle)*ry
   alpha(power);dot(x,y,4+j%4,'#e9ffff');bloom(x,y,52,52,'#54c3ff',.74*power);back()
  }
 }
 back()
}
function cinematic(i){
 const flyer=(x,y,z,angle=0)=>bot(seq('s',2,i*.113),x,y,z,angle)
 const sky=(...cols)=>full(grad(0,0,0,H,...cols))
 const ridge=(n,y,h,col,vel=1)=>{
  C.fillStyle=col;C.beginPath();C.moveTo(0,H)
  for(let j=0;j<=W;j+=4){
   let v=(j+vel*cos(a)*32)*.004+7*n
   C.lineTo(j,y-h*(.61*sin(v)+.28*cos(3.73*v)+.12*sin(11.6*v)+.064*cos(21*v)+.028*sin(58*v)))
  }C.lineTo(W,H);C.fill()
 }
 if(i===0){
  sky('#030818','#06293d','#086065','#17324b')
  stars(623,1.1,17*s,13*c);atmosphere('Aurora')
  ridge(2,747,198,'#0d293b',1);ridge(8,868,209,'#071928',2)
  flyer(1200+137*s,522+70*d,547+27*c,-.14*c)
  ridge(12,1028,105,'#030c16',4);shower(12,true)
 }else if(i===1){
  sky('#02678e','#003354','#031132','#010517');atmosphere('Light shafts',7,.69)
  for(let j=0;j<4;j++){
   let x=[192,1452,664,1794][j]+77*sin(a+j),y=[378,245,970,812][j]+117*cos(a+j),r=[96,148,77,69][j]*(1+.09*sin(4*a+j))
   save();plus();bloom(x,y,r*2.6,r*2.7,'#6e8fff',.37)
   for(let k=0;k<16;k++){
    C.beginPath()
    for(let z=0;z<120;z++){let u=z/120;C.lineTo(x+(k-7.5)*r*.106+u*r*.45*sin(3*a-9*u+k*.32),y+u*r*(2+R[k]*1.7))}
    C.lineWidth=1+R[k]*2;C.strokeStyle='#8adcff52';C.stroke()
   }
   C.beginPath();C.ellipse(x,y,r,r*.81,0,PI,TAU);C.quadraticCurveTo(x,y+r*.21,x-r,y)
   C.fillStyle=grad(x,y-r,x,y,'#84caff17','#b59fff61','#84e8ff99');C.fill()
   ov(x,y,r,r*.1,'#98eeff',2.5);back()
  }
  flyer(936+84*s,517+73*c,629,-.15+.11*d);atmosphere('Bubbles');specks(119,'#80dbff',.8)
 }else if(i===2){
  sky('#102035','#8c4649','#ffa958','#ffeaae')
  bloom(1340,521,710,710,'#ffc869',.84);dot(1340,520+29*s,179,'#fff7df')
  for(let j=0;j<4;j++)ridge(3+j,651+j*112,157,['#b66754','#7a3f47','#482f43','#251d32'][j],1+j)
  for(let j=0;j<14;j++){
   let x=2220*wrap(t+R[j])-120,y=320+112*sin(j*.4)+76*s,w=10+13*R[j+50],z=sin(11*a+j)*w
   stroke(x-w,y-z,x,y,'#241724',3);stroke(x,y,x+w,y-z,'#241724',3)
  }
  flyer(710+207*s,538+92*d,589,.18*c);atmosphere('Wind',31,.92)
 }else if(i===3){
  sky('#06091c','#172045','#301d36');stars(630,1.08,16*s,-8*c)
  let x=723+63*c,y=485+48*s
  save();plus();bloom(x,y,840,825,'#fd7146',.54);bloom(x,y,465,465,'#fe9354',.94)
  for(let j=0;j<340;j++){let z=j*.019+.1*sin(a),l=327+116*R[j]+36*cos(4*a+j);stroke(x+304*cos(z),y+304*sin(z),x+l*cos(z),y+l*sin(z),'#ffb26348',1.2)}
  back();dot(x,y,330,'#fff8c2');dot(x+15*c,y+15*s,326,'#030712')
  atmosphere('Meteors',97);flyer(1378+76*sin(2*a),619+140*c,671,.25*s)
 }else if(i===4){
  sky('#140d2b','#5a204a','#ed653b');stars(140,1)
  for(let j=0;j<5;j++)ridge(j+10,773+j*86,120,['#932e3c','#60203b','#391632','#211530','#100f24'][j],j)
  atmosphere('Lanterns',177,.84);flyer(935+124*s,552+57*d,702,.09*c);specks(130,'#ffd17a',1)
 }else if(i===5){
  sky('#020919','#12253c','#4b6875','#080e19');bloom(590,533,530,630,'#b3c0fa',.38)
  for(let j=0;j<56;j++){
   let x=j*36,y=223+431*R[j],w=43+R[120+j]*52;box(x,y,w,H-y,j%2?'#081524':'#111e30')
   for(let z=0;z<38;z++)if(R[40*j+z]>.4)box(x+7+13*(z%3),y+12+17*floor(z/3),7,8,z%3?'#3097ac85':'#fdab6899')
  }
  box(0,800,W,280,grad(0,800,0,H,'#07111d','#13233a'))
  for(let j=0;j<450;j++){let x=R[j]*W+15*cos(a*6+j*.12),y=807+R[820+j]*270;box(x,y,R[j+240]*62,1+j%3,j%3?'#67dbff32':'#ffc48940')}
  atmosphere('Lightning',24);flyer(1124+87*c,558+87*d,572,-.16+.1*c);shower(53)
 }else if(i===6){
  sky('#181237','#6b216d','#f28792');stars(150,1,21*s,3*d)
  dot(939,446,326,grad(0,88,0,660,'#fff2a1','#ff7d52','#f52c92'))
  for(let j=0;j<12;j++)box(542,340+29*j,808,1+j*1.34,'#531f62')
  ridge(13,611,161,'#300e4a',1);box(0,683,W,410,'#120b30')
  for(let j=-24;j<=24;j++)stroke(960+j*18,683,960+j*234,H,'#875ae3',2)
  for(let j=0;j<22;j++){let y=683+401*pow(wrap(j/22+2*t),4);stroke(0,y,W,y,'#de44d6',2.6)}
  bloom(955,672,1070,58,'#e450ff',.7);flyer(967+334*s,621+36*d,677,.24*c)
 }else{
  sky('#061224','#092d44','#010c1b');stars(373,1.3);atmosphere('Orbits',92)
  for(let j=0;j<200;j++){let u=wrap(t+R[j]),r=112+1080*u*u,x=960+r*cos(j*9),y=540+r*sin(j*9);stroke(x,y,x+(x-960)*.1,y+(y-540)*.1,'#72edfc55',u*4)}
  flyer(964+107*c,551+103*d,698+71*s,.17*s)
 }
}


 save();C.scale(C.canvas.width/W,C.canvas.height/H)
 if(index===0){
 pic(I.rain,1.025,c*12,s*8)
 save();plus()
 bloom(338+12*c,179+s*8,224,224,'#fb5017',.16+.06*d);bloom(680,611,413,272,'#32c6ce',.12+.05*s)
 for(let j=0;j<64;j++){let p=wrap(R[j]+t*2);rings(66+1840*R[j+229],720+371*R[j+620],p,35+56*R[j+1],'#92e7ff',.28)}
 back()
 let x=1192+79*s,y=479+31*d,sz=741+36*c,frame=seq('r')
 ov(x,830,222,36,'#00091055')
 save();plus();bloom(x,858,320,44,'#1ad6ff',.25-.08*d);bloom(x,747+22*d,107,42,'#33daff',.35);back()
 save();C.translate(x,885);C.scale(1,-.52);alpha(.14);if(!window.__hideBot)C.drawImage(I[frame],-sz*.5,-sz*.13,sz,sz);back()
 bot(frame,x,y,sz);shower(136)
 }else if(index===1){
 pic(I.h2);save();plus()
 for(let [j,[x,y,z]] of [[850,780,1.1],[728,689,.64],[630,625,.62],[538,596,.47],[349,535,.35],[130,818,2.1],[1630,414,.38]].entries()){
 let v=.55+.11*sin(3*a+j)+.08*sin(7*a+4*j)+.09*sin(a*11-j);bloom(x,y-12,139*z,159*z,'#ff6e10',v*.64);bloom(x+sin(4*a+j)*z*3,y-19*v*z,19*z,41*z+v*32*z,'#ffca48',v*.8)}
 back();specks(66,'#ffbe65',.84)
 }else if(index===2){
 full(grad(0,0,1600,1180,'#020413','#1b163b','#73334d'));bloom(657-26*dx,602,1014,669,'#d88070',.55);stars(490,1,12*s-dx*21,10*c-dy*16)
 let X=564+31*c-29*dx,Y=486+12*s-dy*15
 save();C.translate(X,Y);C.rotate(-.34)
 for(let j=0;j<165;j++){let r=440+j*1.72;alpha((.1+.54*R[j])*(j>104&&j<120?.08:1));ov(0,0,r,r*.22,j%7?'#ffc6ae':'#ffe9ce',1.4)}back()
 bloom(X,Y,472,472,'#ff9f81',.45);let g=C.createRadialGradient(X-115,Y-122,30,X,Y,339);['#2a1933','#502740','#723046','#a24856','#fe9362','#ffe5ad'].forEach((col,i)=>g.addColorStop([0,.42,.74,.91,.985,1][i],col));dot(X,Y,339,g)
 save();C.beginPath();C.arc(X,Y,338,0,TAU);C.clip();C.translate(X,Y);C.rotate(-.29);for(let j=0;j<125;j++){alpha(.07+.12*R[j]);ov(70,-510+7.4*j,580,134+71*R[1000+j],j%3?'#250d28':'#ffbb98',R[j+190]*5)}back()
 save();C.translate(X,Y);C.rotate(-.34)
 for(let j=0;j<165;j++){let r=440+j*1.72;alpha((.11+.69*R[j])*(j>104&&j<120?.08:1));C.beginPath();C.ellipse(0,0,r,r*.22,0,0,PI);C.lineWidth=1.9;C.strokeStyle=j%7?'#ffc6ae':'#fff1cb';C.stroke()}back()
 dot(1609-46*dx,247+38*s-29*dy,59,'#201731');ov(1609-46*dx,247+38*s-29*dy,59,59,'#ffa883',2)
 bot(seq('s',2,.55),1255+126*s+74*dx,532+78*c+56*dy,612+69*s,-.19+.14*c)
 for(let j=0;j<24;j++){let f=wrap(R[j]+t),x=f*2470-310+dx*137,y=975+120*sin(f*6.28+j)+dy*69,sz=28*R[300+j]+4;dot(x,y,sz,'#372039');dot(x+3,y-1,sz,'#180f26')}specks(89,'#ffd8c8',1)
 }else if(index===3){
 if(!shader){shader=make(web?1056:432,web?594:243);if(web)gl=silk(shader);if(!gl)shader=make(432,243)}
 if(gl)gl(a,dx,dy)
 else{let ct=shader.getContext('2d'),data=ct.createImageData(432,243),b=data.data;for(let j=0;j<243;j++)for(let i=0;i<432;i++){
 let x=i/216-1+dx*.13,y=j/121.5-1+dy*.15,v=y+.36*sin(x*2.6+a)+.22*sin(4*x-2*y-a)+.09*sin(7*x+3*y+a)+.16*x,h=.5+.5*sin(1.75*x-a),e=exp(-2.4*abs(v))*(.99+.11*cos(34*v+1.7*x-a)),L=exp(-25*abs(v+.09)),f=exp(-5*abs(v-.38)),p=(j*432+i)*4;
 b[p]=6+255*((.18-.13*h)*e+.55*L+.35*f);b[p+1]=7+255*((.04+.52*h)*e+.9*L+.15*f);b[p+2]=33+255*((.46+.29*h)*e+.96*L+.49*f);b[p+3]=255}ct.putImageData(data,0,0)}
 C.drawImage(shader,0,0,W,H);specks(57,'#e9ffff',.64);bot('s114',1333+121*s+24*dx,534+91*c+30*dy,542+31*d,.11*s)
 }else if(index===4){
 full(grad(0,0,0,H,'#030713','#0c253a','#0a3d55','#02172d'));bloom(970,670,937,465,'#079fba',.51)
 let x=960+218*dx+64*s,y=417+66*dy+35*d
 for(let i=0;i<95;i++){let p=i/95;stroke(0,661+p*p*470,W,661+p*p*470,'#79dcfa12',.6)}
 for(let j=0;j<7;j++)rings(x,758,wrap(j/7+t),1289,'#94fff9',.69)
 for(let it of state.click||[])if(it.f<1)rings(it.x,it.y,it.f,680,'#ffffff',1)
 save();plus();bloom(x,750,288,55,'#22cfff',.57);back()
 let ph=(dx*.16+.46+.08*s),f=wrap(ph),j=floor(f*144)
 bot('s'+String(j).padStart(3,'0'),x,y,677,.12*s-.17*dx);specks(88,'#a0ffff',.79)
 }else if(index===5){
 let j=floor(4*t),v=wrap(4*t),ims=['h4','h3','h5','h7'];function slide(n,q){pic(I[ims[n%4]],1.04+.074*q,(n%2?-1:1)*(q-.5)*53,(q-.5)*33)}
 slide(j,v+.2);if(v>.8){alpha(ss((v-.8)*5));slide(j+1,v-.8);alpha(1)}specks(47,'#ffe1a0',.48)

 }else if(index===6){
 let hour=state.hour??(24*t+6)%24,ang=(hour-6)*TAU/24,q=sin(ang),day=max(0,min(1,q*1.5+.36)),hot=max(0,1-abs(q)*2)
 full(grad(0,0,0,1012,'#03081e','#182650','#815478'));stars(225,.96)
 save();alpha(day);full(grad(0,0,0,1030,'#125994','#6cc9e2','#fff7dc'));back()
 save();alpha(hot*.85);full(grad(0,0,0,880,'#362655','#cc5873','#ffc792'));back()
 let x=970-649*cos(ang),y=808-535*abs(q),col=q>=0?'#ffffdf':'#caebff';bloom(x,y,329,329,col,.49);dot(x,y,86,col)
 for(let m=0;m<5;m++){
 let z=660+84*m+dy*7*m
 C.beginPath();C.moveTo(-20,1120)
 for(let j=-20;j<1960;j+=10){let X=j+dx*m*11+18*m*s,yy=z+69*sin(X*.004+m*44)+25*cos(X*.014+m*2)+6*sin(X*.063+m*12)+14*cos(.5*sin(X*.06)+X*.021);C.lineTo(j,yy)}
 C.lineTo(1960,1120);C.closePath();C.fillStyle=['#4d577b','#384365','#243556','#12283e','#071729'][m];C.fill();save();alpha(.32*hot+.21*day);C.fillStyle='#60cfcc';alpha(day*.21);C.fill();C.fillStyle='#ff8d7f';alpha(hot*.32);C.fill();back()}
 bot('s094',1288+95*s,484+31*d,413,.08*s);if(state.weather==='Rain')shower(92);if(state.weather==='Snow')shower(51,true)
 if(state.clock){C.font='400 113px Inter, sans-serif';C.fillStyle='#fff';C.fillText(state.clock,124,197)}
 }else if(index===7){
 pic(I.sky,1.052,-38*s+dx*10,11*c)
 save();plus();for(let j=0;j<216;j++){let z=R[j+900],x=758+R[j]*1210,y=813+z*289;alpha(.85*pow(max(0,sin(3*a+j)),4));box(x,y,3+9*z,1.2+1.2*z,'#f9ffff')}back()
 for(let j=0;j<8;j++){let x=wrap(R[j]+t)*2250-125,y=200+R[700+j]*318+sin(a*2+j)*29,b=cos(a*5+j)*8;C.strokeStyle='#3c6492';C.lineWidth=2.1;C.beginPath();C.moveTo(x-13,y-b);C.quadraticCurveTo(x-4,y-3,x,y+4);C.quadraticCurveTo(x+4,y-3,x+13,y-b);C.stroke()}
 save();C.translate(1160+213*sin(a),470+58*cos(2*a));C.rotate(.07+.17*c)
 const ink='#153252',dark='#233857',mid='#83acd4',snow='#fffdf0',light='#dbedfd'
 function part(x,y,w,h,col,edge=ink,r=4){ov(x,y,w,h,col);if(r)ov(x,y,w,h,edge,r)}
 function shell(x,y,w,h){part(x,y,w,h,mid);ov(x-w*.055,y-h*.13,w*.94,h*.826,light);ov(x-w*.17,y-h*.31,w*.766,h*.667,snow)}
 function arm(x,y,rot){save();C.translate(x,y);C.rotate(rot);part(0,0,33,35,dark);shell(0,65,30,58);part(0,121,21,24,dark);for(let j=-1;j<=1;j++)part(j*14,141-3*abs(j),7.5,17,snow,ink,2.8);back()}
 for(let i=0;i<2;i++){C.beginPath();for(let j=0;j<=40;j++){let x=j*11,z=sin(x*.021+a*3+i*1.2)*x*.103;C.lineTo(x,31+x*(.18-i*.29)+z)}for(let j=40;j>=0;j--){let x=j*11,z=sin(x*.021+a*3+i*1.2)*x*.103;C.lineTo(x,72+x*(.13-i*.29)+z)}C.closePath();C.fillStyle=i?'#ff5746':'#bf283d';C.fill();C.strokeStyle='#601b37';C.lineWidth=3;C.stroke()}
 arm(99,74,-1.38+.23*s);part(0,195,66,25,dark);part(0,211,52,11,'#4ee6fc');shell(0,114,112,96);C.drawImage(I.mark,-31,98,62,42)
 save();C.rotate(.14*sin(2*a));part(0,39,124,28,'#fa4438');stroke(37,-194,66+5*c,-270,ink,9);part(66+5*c,-270,15,15,'#50f2ff')
 part(-151,-75,45,57,dark);shell(-9,-82,186,137);part(153,-70,39,60,mid);part(157,-69,25,45,dark);part(159,-68,16,34,'#45e4fa',light,2)
 part(-43,-74,142,97,dark);ov(-41,-63,138,83,'#0b2038');ov(-102,-142,49,10,'#ffffff66',0,-.27);let b=1-.94*exp(-(((t-.48)*49)**2));for(let z of [-99,12]){part(z,-68,10,30*b,'#28dbed','#20a2da',3);ov(z-2,-73,3,14*b,'#c2feff')}back();arm(-97,74,1.19+.33*c);back()
 for(let j=0;j<37;j++){let z=R[j+700],x=wrap(R[j]+t*(1+j%2))*2360-240,y=R[j+150]*1180+52*sin(a*3+j);ov(x,y,6+z*13,3+4*z,j%3?'#fff5cbdd':'#feccd9ef',0,2*a+j)}
 }else if(index===8){
 full(grad(0,0,0,1080,'#060812','#101c32','#04101d'));bloom(950,584,890,773,'#0c59b2',.57)
 save();C.translate(958,462);C.rotate(.13*s)
 for(let j=0;j<5;j++){C.beginPath();let r=326+j*44;C.arc(0,0,r,0,TAU);C.strokeStyle='#569cda46';C.lineWidth=2;C.stroke()
 for(let k=0;k<3;k++){C.beginPath();let phase=(j%2?a:-a)+j*3.61+k*TAU/3;C.arc(0,0,r,phase,phase+.16+j*.15);C.lineWidth=j%2?4:7;C.strokeStyle=j===2?'#a0ecff':'#488cd889';C.stroke()}}
 for(let j=0;j<96;j++){let f=j*TAU/96+a;stroke(456*cos(f),456*sin(f),470*cos(f),470*sin(f),'#96cbf777',j%8===0?4:1.3)}back()
 full(grad(0,716,0,1080,'#142b5200','#142743','#050d1d'));bloom(957,913,758,114,'#109bf5',.5)
 for(let j=0;j<8;j++)ov(960,926,353+j*64,55+j*12,j===1?'#84eaff':'#87ceff52',j===1?4:1.4)
 let x=960+31*s,y=428+23*d;save();C.translate(x,1822-y);C.scale(1,-1);alpha(.19);C.drawImage(I[seq('s')],-566,-566,1132,1132);back()
 save();plus();bloom(x,863,81,155,'#43dfff',.45);bloom(x,923,249,42,'#39deff',.8);back()
 bot(seq('s'),x,y,1060+23*c);specks(49,'#93ddff',.58)
 }else if(index===9){
 full('#050617');bloom(706,552,912,700,'#422258',.58);bloom(1375,735,693,536,'#005e72',.73);stars(166)
 for(let pass=0;pass<2;pass++){
 save();plus()
 for(let j=0;j<1580;j++){
 let p=j*6,r=R[p],f=a+r*TAU,b=f*2+R[p+1]*.84+PI*(j%2),z=sin(b),k=R[p+2],width=275+R[p+3]*104
 if((z>.76?1:0)!==pass)continue
 let x=960+882*cos(f)+45*sin(b)+82*k*s+dx*59*z,y=530+sin(f*2)*179+.81*width*cos(b)+54*k*s+dy*56*z
 let col=j%2?'#ffbc81':'#54dffc',sz=.8+k*k*3.3+(1+z)*.8
 alpha((.07+.71*R[p+4])*(pass?.53:1));dot(x,y,sz,col);if(j%9===0)dot(x,y,sz*2.65,col+'33')
 }back();if(pass===0)bot('r034',1024+85*s,498+57*d,774,-.11*c)}
 }else if(index===10){
 if(!pixel)pixel=make(320,180);let P=pixel.getContext('2d'),r=(x,y,w,h,k)=>{P.fillStyle=k;P.fillRect(round(x),round(y),w,h)},p=(x,y,k)=>r(x,y,1,1,k)
 let pal=['#0e1234','#1c1545','#331856','#5b2261','#aa3e77','#fd767d','#ffba89'];for(let j=0;j<100;j++)r(0,j,320,1,pal[floor(j/15)])
 for(let j=0;j<75;j++){if(sin(2*a+j)>.1)p(319*R[j],68*R[j+176],'#ffe2cb')}
 for(let j=-33;j<=33;j++){let v=round(sqrt(1089-j*j));if(j<5||j%4)r(217-v,62+j,v*2,1,j<0?'#ffe8a0':'#ffad75')}
 for(let l=0;l<3;l++)for(let i=0;i<24;i++){let j=i+l*24,x=wrap(i/24-t*(1+l))*384-29,h=18+floor(37*R[j]),y=111+16*l-h;r(x,y,17,h+22,['#6a346a','#371d50','#191636'][l]);r(x,y,17,1,'#e9569170')
 for(let k=0;k<16;k++)if(R[64+j*17+k]>.56)r(x+2+3*(k%4),y+4+4*floor(k/4),1,2,k%2?'#ed6184':'#6f8ccc')}
 r(0,138,320,42,'#0b0e24')
 for(let j=0;j<8;j++){let x=wrap(j/8+t*2)*392-62;r(x,126,47,18,'#9dbdde');r(x,139,47,3,'#ff4267');for(let k=0;k<6;k++)r(x+3+k*7,129,5,7,k%3?'#304679':'#ffcd8a')}
 for(let j=0;j<20;j++){let x=wrap(j/20-t*4)*360-20;r(x,148,3,32,'#483262');r(x,150,13,2,'#351b46')}r(0,145,320,4,'#121029');r(0,144,320,1,'#ed5884')
 let x=122+21*s,y=89+4*d,K='#07122a',L='#cae1ff',B='#607aca',C1='#50f6ff'
 r(x-9,y+21,18,10,K);r(x-6,y+30,12,2,C1);r(x-4,y+33,8,3+round(2*s),'#776aff')
 r(x-15,y+1,30,24,K);r(x-12,y,24,27,K);r(x-10,y,20,24,L);r(x-13,y,26,20,B);r(x-9,y+5,20,17,'#fdfdff')
 for(let k of [-1,1]){r(x+18*k-4,y+7,8,14,K);r(x+18*k-2,y+8,5,10,L)}
 for(let [j,line] of ['11100101','10001011','01101101','00101001','11101001'].entries())for(let k=0;k<8;k++)if(line[k]==='1')p(x-2+k,y+12+j,k<4?'#2449c2':'#108ad6')
 r(x+3,y-42,2,14,K);r(x+1,y-45,6,6,C1)
 for(let [j,col]of [K,B,L].entries()){r(x-24+2*j,y-23+2*j,48-4*j,26-4*j,col);r(x-20+2*j,y-27+2*j,40-4*j,34-4*j,col);r(x-15+2*j,y-29+2*j,30-4*j,38-4*j,col)}
 r(x-11,y-21,28,24,K);r(x-15,y-17,35,16,K);r(x-19,y-20,6,2,'#fff')
 for(let k of [-6,9])r(x+k,y-14,4,t>.56&&t<.60?2:10,C1)
 for(let j=0;j<180;j+=2)r(0,j,320,1,'#00011c16')
 C.imageSmoothingEnabled=false;C.drawImage(pixel,0,0,W,H)
 }else if(index===11){
 full('#e8ebed');box(0,0,683,1080,'#123cdf');save();C.translate(511,545);C.rotate(a);for(let j=0;j<44;j++){C.rotate(TAU/44);box(268,0,78+j%3*22,1.8,'#ffffff88')}back();dot(517,543,238,'#e8ebed')
 bot('s061',484+26*s,486+34*d,796,.13*s,false)
 C.font='700 228px "Inter",sans-serif';C.fillStyle='#0c1736'
 for(let j=0;j<2;j++){
 let str=j?'SPACE':'MAKE',x=851+52*sin(a+j*PI)
 for(let k=0;k<str.length;k++){let ch=str[k];C.fillText(ch,x,504+213*j+17*sin(a*2+k*.6+j));x+=C.measureText(ch).width-11}}
 box(864,250,110+84*c,12,'#143fed');box(864,810,837,2,'#081634')
 C.font='500 26px Inter,sans-serif';C.fillText('FOR WHAT MATTERS',864,868);C.fillText('AERO   /   01',1526,868)
 }else if(index===12){
 pic(I.h8)
 for(let [j,[x,y,rad]] of [[139,264,120],[381,309,108]].entries()){
 save();C.translate(x,y);C.rotate(2*a);for(let k=0;k<3;k++){C.rotate(TAU/3);ov(0,-rad*.595,rad*.227,rad*.335,'#17141c53')}back()}
 save();plus();bloom(1298,123,186,189,'#edaa6f',.29+.042*d)
 for(let j=0;j<3;j++){let x=740+j*166,y=1085-j*30;stroke(x,y,x+51*sin(5*a+j),y-75,'#ffc051',2.8);bloom(x,y-52,121,80,'#fba34d',.32+.19*sin(a*6+j))}
 back();specks(133,'#ffcda2',.52);dust()
 }else if(index>=13){cinematic(index-13)}else{
 let name=state.fx||'Dust',p=state.seed||0,base=I.base,flat=state.still&&name!=='Drift',off=sin(a+p),vel=cos(a+p)
 pic(base,flat?1:1.063+.024*off,flat?0:vel*35+dx*5,flat?0:16*off+dy*4)
 atmosphere(name,p)
 if(name==='Snow'||name==='Rain')shower(name==='Rain'?101:42,name==='Snow')
 if(name==='Stars'){atmosphere('Meteors',p,.62);save();C.beginPath();C.rect(0,0,1920,632);C.clip();stars(144,1.3,17*off,6*vel);back()}
 if(name==='Film'){dust();specks(113,'#fff2d2',.73,p);bloom(100+120*off,561,418,1024,'#ed8044',.22+.14*d)}
 if(name==='Ripples')for(let j=0;j<11;j++)rings(381+R[j+p]*1200,847+R[j+17+p]*228,wrap(t*2+j*.25),211,'#a2f5ff',.7)
 if(name==='Petals'||name==='Confetti')for(let j=0;j<63;j++){let x=R[p+j]*2080+106*sin(a+j)-80,y=wrap(t+R[p+80+j])*1200-60;save();C.translate(x,y);C.rotate(2*a+j);alpha(.65);let col=name==='Petals'?'#ffd1df':['#f9c44d','#55dcef','#f67d77'][j%3];if(name==='Petals')ov(0,0,12,3+2*sin(j+4*a),col);else box(0,0,11,4+3*d,col);back()}
 if(name==='Embers'||name==='Dust'||name==='Fireflies')specks(name==='Embers'?187:153,name==='Dust'?'#ffffff':name==='Embers'?'#ff9847':'#cafa78',name==='Dust'?.94:1.24,p)
 if(name==='Light leak'||name==='Prism'){atmosphere('Light shafts',p,.47);save();plus();bloom(240+270*off,278,754,753,name==='Prism'?'#3ae3ff':'#ffa444',.22);bloom(1777+231*vel,840,776,635,name==='Prism'?'#ec64ce':'#ffaa56',.23);back()}
 if(name==='Scan'){for(let j=0;j<1080;j+=7)box(0,j,1920,1,'#05052630');bloom(978,1390*t-172,1576,74,'#58ddff',.15)}
 if(name==='Bokeh')for(let j=0;j<38;j++){let z=R[p+j]*64+8;dot(1990*R[p+j+42]+71*sin(a+j),wrap(t+R[p+j+124])*1360-139,z,'#ffedb52b')}
 for(let it of state.click||[])if(it.f<1)rings(it.x,it.y,it.f,484,'#ffffff',1)
 }
 back()
}
return render
}
if(typeof module!=='undefined')module.exports={series,motionEngine,deps,shaderSource};

;
function fxFor(id,name,category=''){
 let s=(name+' '+category).toLowerCase()
 if(/aurora|borealis|polar light|northern lights/.test(s))return 'Aurora'
 if(/typhoon|lightning|storm|thunder/.test(s))return 'Lightning'
 if(/eclipse|meteor|comet|asteroid/.test(s))return 'Meteors'
 if(/ocean|reef|whale|deep sea|submarine|marine|underwater|dolphin|jellyfish/.test(s))return 'Bubbles'
 if(/lantern|diwali|loy krathong/.test(s))return 'Lanterns'
 if(/wind|autumn|leaf|leaves|maple/.test(s))return 'Wind'
 if(/orbit|satellite|gravity|atom/.test(s))return 'Orbits'
 if(/cathedral|temple|sanctuary|chapel|sunbeam/.test(s))return 'Light shafts'
 if(/snow|qu.bec|glacier|winter|ice |alpine|cold|polar|ski |powder/.test(s))return 'Snow'
 if(/rain|storm|umbrella|detective|neon city|cyberpunk|typhoon/.test(s))return 'Rain'
 if(/orbit|stars?|astron|space|moon|galaxy|saturn|universe|cosmic/.test(s))return 'Stars'
 if(/ocean|waves|marine|whale|beach|water|river|swim|div[e i]|regatta|reef|shore|pier/.test(s))return 'Ripples'
 if(/forest|dragon|fantasy|magic|fairy|dusk|moss/.test(s))return 'Fireflies'
 if(/daisy|rose|blossom|flower|peony|wisteria|garden|spring|hanami|floral|autumn/.test(s))return 'Petals'
 if(/ember|light|festival of light|fire|lantern|diwali|lamp|candle|phoenix|bonfire|lohri|temple/.test(s))return 'Embers'
 if(/film|vintage|old |history|photograph|tape|western|reel|monochrome/.test(s))return 'Film'
 if(/neon|tech|gaming|retro|sci-fi|screen|crt|pixel|arcade|system|game|computer/.test(s))return 'Scan'
 if(/party|goal|carnival|year|holi\b|parade|rio |mardi|jazz/.test(s))return 'Confetti'
 if(/sun|dawn|sunset|amber|pastel|sunrise/.test(s))return 'Light leak'
 if(/gradient|abstract|geometric|glass|prism|color/.test(s))return 'Prism'
 if(/bokeh|blur|ambience|soft|lamp|city|night/.test(s))return 'Bokeh'
 return ['Dust','Light leak','Bokeh','Dust','Drift','Prism'][parseInt(id.slice(1))%6]
}
function player(canvas,paint,source,opts,report){
 const C=canvas.getContext('2d',{alpha:false}),make=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c},reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let f=0,revision=0,playing=true,low=false,last=0,prev=0,elapsed=0,ready=false,q=null,I={},px=0,py=0,vx=0,vy=0,x=0,y=0,pulses=[],rAF=0,weather='Clear',rate=1,clock=true,tone=''
 const damp=(v,d)=>Math.exp(-v*d)
 function render(t,target=canvas,live=true){
  if(!ready)return false
  let data=Object.assign({},q,{fx:tone||q.fx})
  if(live){Object.assign(data,{x,y,click:pulses,weather});if(q.i===6){let d=new Date();data.hour=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600;if(clock)data.clock=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}}
  paint(target===canvas?C:target.getContext('2d'),q.i,t,I,data)
  if(live&&parent!==window&&t>0&&(prev===0||t-prev>=1)){prev=t;parent.postMessage({type:'aero-status',kind:'drawing',value:t},'*')}
  return true
 }
 function step(now){
  rAF=0;if(!playing||!ready||document.hidden)return
  if(last&&now-last<(low?1000/15:1000/(q.i===0||q.i===2||q.i===8?24:30))-1){rAF=requestAnimationFrame(step);return}
  let dt=last?Math.min(.1,(now-last)/1000):0;last=now;elapsed+=dt*rate
  for(let p=0;p<dt;p+=1/120){let h=Math.min(dt-p,1/120);vx+=((px-x)*280-22*vx)*h;vy+=((py-y)*280-22*vy)*h;x+=vx*h;y+=vy*h}
  pulses=pulses.filter(v=>(v.f+=dt*.55)<1);render(elapsed);rAF=requestAnimationFrame(step)
 }
 function tick(){if(rAF)cancelAnimationFrame(rAF);last=0;rAF=0;if(ready){render(elapsed);if(playing&&!document.hidden)rAF=requestAnimationFrame(step)}}
 let gesture=e=>{if(!ready||![2,4].includes(q.i)||canvas.style.pointerEvents==='none')return;let r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/r.width*2-1;py=(e.clientY-r.top)/r.height*2-1}
 canvas.addEventListener('pointermove',gesture);canvas.addEventListener('pointerleave',()=>{px=py=0})
 canvas.addEventListener('pointerdown',e=>{if(!ready||q.i!==4||canvas.style.pointerEvents==='none')return;gesture(e);pulses.push({x:960*(px+1),y:540*(py+1),f:0});if(pulses.length>9)pulses.shift()})
 document.addEventListener('visibilitychange',tick)
 async function show(f){
  let id=++revision;ready=false;I={};q=f;elapsed=0;last=0;px=py=x=y=vx=vy=0;pulses=[];tone='';report('loading')
  try{let a=await source(f,()=>id===revision);if(id!==revision)return;I=a;ready=true;tick();report('ready')}
  catch(e){if(id!==revision)return;report('error',e.message);console.error(e)}
 }
 window.d3Motion={get duration(){return q&&q.i>=0?series[q.i][4]:12},width:1920,height:1080,fps:60,renderAt(t,out){playing=false;if(rAF)cancelAnimationFrame(rAF);return render(t,out||canvas,false)}}
 return {show,get active(){return q},get loaded(){return ready},get playing(){return playing},toggle(){playing=!playing;tick();return playing},restart(){elapsed=0;tick()},speed(n){rate=n},effect(t){tone=t;tick()},weather(w){weather=w;tick()},clock(on){clock=on;tick()},quality(b){low=b;canvas.width=b?1280:1920;canvas.height=b?720:1080;tick()},get time(){return elapsed}}
}
function uriImage(uri){return new Promise((ok,bad)=>{let image=new Image();image.onload=()=>ok(image);image.onerror=()=>bad(new Error('Could not read an artwork.'));image.src=uri})}
async function readImages(data,alive=()=>true){
 const I={},list=Object.keys(data)
 async function load(){while(list.length&&alive()){let id=list.pop();I[id]=await uriImage(data[id])}}
 await Promise.all(Array.from({length:5},load));return I
}
function soloStart(q,images){
 let canvas=document.getElementById('screen'),p=player(canvas,motionEngine((x,y)=>{let c=document.createElement('canvas');c.width=x;c.height=y;return c},true),()=>readImages(images),{},(state,error)=>{if(error){document.getElementById('error').textContent=error;if(parent!==window)parent.postMessage({type:'aero-status',kind:'fault',value:String(error)},'*')}})
 window.__motion=p;p.show(q);let low=false,w=Math.max(0,['Clear','Rain','Snow'].indexOf(q.initialWeather));if(q.i===6){p.weather(q.initialWeather||'Clear');p.clock(q.initialClock!==false)}
 document.addEventListener('keydown',e=>{
 if(e.key===' '){e.preventDefault();if(parent===window)p.toggle();else parent.postMessage({type:'aero-status',kind:'toggle'},'*')}
 if(e.key.toLowerCase()==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
 if(e.key.toLowerCase()==='l')p.quality(low=!low)
 if(e.key.toLowerCase()==='w'){w=(w+1)%3;p.weather(['Clear','Rain','Snow'][w])}
 })
}
function fieldFile(title,q,data){
 let esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 let src='const series='+JSON.stringify(series)+',shaderSource='+JSON.stringify(shaderSource)+';\n'+[randomSeq,silk,motionEngine,uriImage,readImages,player,soloStart].map(v=>v.toString()).join('\n')+'\nsoloStart('+JSON.stringify(q)+','+JSON.stringify(data)+')'
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' · Aero AI</title><style>body{margin:0;background:#050610;color:white;overflow:hidden}canvas{width:100vw;height:100vh;object-fit:cover;display:block;touch-action:manipulation}#error{position:fixed;left:5%;top:5%;font:16px sans-serif}</style><canvas id="screen" width="1920" height="1080" aria-label="'+esc(title)+'"></canvas><div id="error"></div><script>'+src+'<\/script></html>'
}
if(typeof module!=='undefined')module.exports={fxFor,fieldFile,player};

const $=id=>document.getElementById(id),el=t=>document.createElement(t),svg=k=>'<svg class="'+k+'"><use href="#'+k+'"/></svg>',save=(value,title)=>{let a=el('a');a.download=title;a.href=URL.createObjectURL(value);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000)}
const cache=new Map(),sourceCache=new Map(),favKey='aero.motion.favorites.1'
let messageTimer
function toast(v){$('toast').textContent=v;$('toast').hidden=false;clearTimeout(messageTimer);messageTimer=setTimeout(()=>$('toast').hidden=true,4200)}
function make(w,h){let c=el('canvas');c.width=w;c.height=h;return c}
async function bundle(path){
 if(!cache.has(path)){
 if(cache.size>=24)cache.delete(cache.keys().next().value)
 cache.set(path,fetchLocal('media/'+path).then(r=>{if(!r.ok)throw Error('Media unavailable. Please try again.');return r.blob()}).catch(e=>{cache.delete(path);throw e}))
 }
 return cache.get(path)
}
async function uri(key){
 if(LOCAL)return LOCAL[key]
 let [p,o,n]=MAP[key],blob=await bundle(p)
 if(blob.size<o+n)throw Error('Incomplete artwork. Please refresh.')
 return new Promise((ok,bad)=>{let r=new FileReader;r.onload=()=>ok(r.result);r.onerror=()=>bad(Error('Could not open artwork.'));r.readAsDataURL(blob.slice(o,o+n,key==='mark'?'image/png':'image/webp'))})
}
function image(key){
 if(!sourceCache.has(key)){
 if(sourceCache.size>=50)sourceCache.delete(sourceCache.keys().next().value)
 sourceCache.set(key,uri(key).then(uriImage).catch(e=>{sourceCache.delete(key);throw e}))
 }
 return sourceCache.get(key)
}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),fmt=n=>n.toLocaleString('en-US'),raw=id=>D.scenes[id].alias||id
let featured=series.map(([name,kind,desc,data,duration],i)=>({id:'f'+i,i,name,kind,desc,meta:kind,tag:duration+' s',key:norm(name+' '+kind+' '+desc)})),scenes=[],editions=[],categories=D.groups.map(g=>g.name),moods=new Set(),pool=new Map()
for(let [id,s] of Object.entries(D.scenes)){
 if(s.alias)continue
 let cats=D.groups.filter(g=>g.ids.some(k=>raw(k)===id)).map(g=>g.name),fx=fxFor(id,s.name),meta=s.mood+' · '+fx
 scenes.push({id:'s-'+id,i:-1,source:id,name:s.name,mood:s.mood,kind:'Scene',cats,fx,tag:fx,meta,key:norm([id,s.name,s.mood,s.sub,...cats].join(' ')),desc:s.mood+' · '+(s.sub==='Aero'?cats[0]:s.sub)+(id[0]==='b'?' · Unofficial concept':'')})
 moods.add(s.mood)
}
for(let v=0;v<16;v++)for(let r=0;r<12;r++)for(let [k,g] of D.groups.entries()){
 let row=record(D,k,r,v),sid=g.ids[r],s=D.scenes[sid],name=row.name,style=row.style,fx=fxFor(sid,s.name,g.name)
 editions.push({id:row.id,i:-1,k,r,v,source:raw(sid),name,mood:s.mood,kind:style,fx,tag:fx,meta:g.name+' · '+style,desc:g.name+' · '+s.mood+(g.brand?' · Unofficial concept':''),key:norm([row.id,name,s.sub,style,g.name,s.mood].join(' '))})
}
for(let f of [...featured,...scenes,...editions])pool.set(f.id,f)
function keyState(f){return f.i>=0?{i:f.i}:{i:-1,fx:f.fx,seed:parseInt(f.source.slice(1))*11,still:f.k!==undefined}}
async function compose(f,canvas){
 let C=canvas.getContext('2d'),b=await image(f.source)
 if(f.k===undefined){C.drawImage(b,0,0,canvas.width,canvas.height);return}
 let g=D.groups[f.k],more=!g.brand&&[5,7,10].includes(f.v)
 let [p,q,l]=await Promise.all([more?image(raw(g.ids[(f.r+1)%12])):null,more?image(raw(g.ids[(f.r+2)%12])):null,image('mark')])
 C.save();C.scale(canvas.width/1920,canvas.height/1080);layout(C,D,f.k,f.r,f.v,b,p,q,l);C.restore()
}


// Source pixels are packaged losslessly. Only thumbnails use the small preview bundle.
const masterIndex={"files":["98686090170d6fee1ccb.bin","e86475f2ce043f5aea2e.bin","235a63536c8b92cb63ca.bin","9957bb483ad1726abbd4.bin","d598902465e87626b9bd.bin","93def3f48cdbe8148819.bin","5a3ce105482a54898e79.bin","a01324b33ade694619bd.bin","c8e167ab9e5cef32c94d.bin","d25760e40bc89c6f40fb.bin","6a4191e60d9082f1f86d.bin","e7aacf14a36754ff3905.bin","893a63d52ae3091902fe.bin","82ba3ad241cf6f78d926.bin","666a5f2bbb5c44dc5347.bin","174916ee4b098f499df0.bin","bcc0f56180ab038220b3.bin","73af214884fb1fb096c2.bin","cc3bc9aa36ed6251acc0.bin","25c44448b60c44bbf16c.bin","cd10583e0643053c117c.bin","f1464975b2f0a9051226.bin","853e9aa522db42476c31.bin","5faf6f8f069691e46b29.bin","528174ba2fffd0ed713b.bin","697cc7a95f644b96c9b8.bin","4e21c1947831be85e339.bin","cf76b18e5eea9f7b64fa.bin","35a60985ddb9947ba75b.bin","2dff0a0759fd41c033d5.bin","9a01f81124855e072f40.bin","28bd1c4dd00a3cce2734.bin","93649962c6126884bbf1.bin","e72e302844d272baf087.bin","61b3385ce900742de2a7.bin","fbcc0077fdd8042872de.bin","1a38c8f36ed52f599b00.bin","aafa96119b6e9461c05d.bin","1d5f5aaeda83cdcda97b.bin","9ca4d848c1a88a3e62e9.bin","e01a673a0583088db15a.bin","8518e49394fd3140ef6d.bin","520985f86598730102ff.bin","d3d6c92c7b273637f6c9.bin","7b67674f2f14397446f9.bin","03aaa09674fee57aa285.bin","7861c7e92aeaa25ce14a.bin","f97958d197d5a51fd4ad.bin","92037fa5e504987f8af4.bin","eb01cb5c837f4a6a6838.bin","a2b2528f914c7dd91b18.bin","83c243857ea744a9badf.bin","23870884b0fbc730194e.bin","d3257072e41c14cec68f.bin","ab28649a02a622fd150d.bin","f11d361053302379ff55.bin","1e475c7c53c5175e5d92.bin","9f12b2eaafca08d83c99.bin","64d1287622814375040f.bin","30ce6334d52cc9c8669a.bin","c32e03d8eb17902d2fd0.bin","b388ad6d6b5677d36b39.bin","7910d291f7b4982e851f.bin","ee805b0b063fe8f54e27.bin","c036d4904506ca8f9726.bin","6d66682ef41677b6b28a.bin","f5ae4ae0444d2aade347.bin","3e512d479c3150cb6d52.bin","f9b7d20a104d99252788.bin","d803a6067b670f12a2d0.bin","b3abb11008be3142e2e7.bin","056a487ae9ca22a874bd.bin","0f2e6f35dddf45a9e227.bin","916ba4a9ba7cdbae4dde.bin","d98140d906f09ebda2eb.bin","685f4d49c6a927a58a13.bin","ce822c589160ebcd5cfa.bin","4c84bf2bdd83134f789a.bin","5cf6abf7f7051f15c841.bin","1023d1a8cb4c1427fe00.bin","9af8705a80a5e5720e1b.bin","c31c7cf698082848fa47.bin","b46c224a8fa71bbd7512.bin","4a1f3aa49e1e258d9cda.bin","514db781b1cf68073beb.bin","02ffc5f0fc66417d90e3.bin","4af99f9ea6dbe0e43123.bin","eea7ea494d1eb3c73037.bin","12d0d208898482fb1037.bin","876e8f715703a5dc0cb7.bin","64d6c5b4385ab1f10335.bin","0812677154aa0740ef22.bin","ed32ac2c5979eda43f48.bin","18e7e4aa9cfeadc914df.bin","3508a0bd63f460b4a055.bin","af3fcd3a261bd6c30b70.bin","0d554e1041af6694cafe.bin","a0e1edb812dee535e18b.bin","c98b8b2d81ec34ba07b2.bin","c36506707581075f5bc0.bin","5643fb31c73af8cc2610.bin","9711753b3995bad3ec90.bin","ca1ad20c90e056720bef.bin","1971984bbbce077f2874.bin","ef7bdec2651525f8ea74.bin","8b20fc975d83312ccb1d.bin","2d4b6c2ee7b54a44128f.bin","76f34add202577597742.bin","b038269f5405e7cac34c.bin","e5b5fb937018dc9d13a5.bin","9247b7fadf2fcc860ad7.bin","89b82a302b8d76f181fe.bin","fc65e7a2014d257fff0f.bin","65479f3efc764b07dcc7.bin","9ab62eb358e2832ae96d.bin","cd745ed3e542ff4a0035.bin","d6df7bb0fde72d71440d.bin","fbe3f93dc4c95c30ab80.bin","629882ea53bfdc1261b1.bin","14ea65891879b0bb400b.bin","1a64381b0b8ec2d02439.bin","57673b3d96f270b39b44.bin","8c16a0b47de2a7b47226.bin","fe8d8690d950d636f006.bin","4aa63f776cdb7bba8060.bin","b6c8f6d8b8cf2bbb30f1.bin","532655f443736864f5b3.bin","f21b714ea56ea40af14c.bin","553fb6150a54a93a3e1d.bin","8b0b08cea383b0fbaa87.bin","2d17f33652faaf50fdd8.bin","46963a7009c05056a532.bin","0c493ade169b6bce6425.bin","9a0648835808d5c20e1c.bin","8dcc0afcd39be8405af3.bin","0e97f10785e18dbb2ef5.bin","381326bc086469e799fc.bin","56aab8f7b39eb9093603.bin","2e5583b7f7479276db58.bin","a8a51f85dfd1bc7c2dac.bin","26e4f12be89451196ae1.bin","3e780d0c1b24d4a4e03d.bin","3393f241793d0a2ea165.bin","1e5946a91451fc547572.bin","30c0dbdbb33e96c0568c.bin","d81ef58fafda73238f53.bin","531b696b6bc926524a5d.bin","5b812055e65c0dffed36.bin","2dcb5044a7373891287e.bin","5ac79ad89d73860d9df1.bin","42204b1b8da965dde1fc.bin","570e25396f6c1b2b289a.bin","9772ba076cfec71eb5ce.bin","e6660db475405e9d3679.bin","7be17accfd491538aa3a.bin","40df0f12f3463ca3a120.bin","75f2c1c98c90f246070b.bin","5f910ed8a6b8d25bdeb0.bin","9d5aac4562b93939dbe0.bin","f704d17179422a86e6cc.bin","70b29f38d942a92ef221.bin","a06dac44840100e164b7.bin","a49f7f99187917ed9601.bin","30b69cf47a1cf3dae9e1.bin","e68b1b2301fce3065c9d.bin","bc01190e11135f87d765.bin","01755b7d7a9ec170f36f.bin","ee14deaaad220c1a5e30.bin","37bbee277c539fd91620.bin","3f64f4e21099e47f3a83.bin","a56663968ee7f00a534e.bin","7d7e89775ce03950a083.bin","ebe32475549b86b5438a.bin","3cd3cd9e4060fcc57ee7.bin","8cd870243c2f3d921be3.bin","946b7a7ba5abdabb8f4b.bin","34c68fc2877c611b7ad9.bin","a55f790274d6e503b06a.bin","22c6aa9e80fc6456aa5d.bin","dd23365f1c64ad858a4f.bin","ceb493cee8abb0ebd1f1.bin","be4240f7d55e33067e9c.bin","27e76d8bf3ccce13d9fb.bin","d49fee1242e7f404ff1a.bin","626dd2f67070de917472.bin","7aedc6460adf36e8a98d.bin","f5e68885a110c73c1c13.bin","058c081f12e35cf5b21e.bin","2b1ce78650cd145c4968.bin","bc58e377dcfdad725645.bin","5154bb9240e673142874.bin","494f03251b4d92ad19ba.bin","226b66ab53932839dd1d.bin","d01c7afe4db1d7c55cac.bin","75a9981ac036cda4a3cf.bin","22709756fae25822bc0e.bin","dd468159b42be3705833.bin","cf2109163ca05dc420ae.bin","577160e578054b1ddd50.bin","c39d10b65a8935fc15bc.bin","9c5923693defd35c107f.bin","6910d3373431dbddc4ec.bin","9f056b6363cf3660599e.bin","4fd1dc106a569dce0bce.bin","dca64ee0873f3b78a84c.bin","69ec8eebe56526f8fa89.bin","961eafa45d74489443d0.bin","c69804fc580dc39663b2.bin","e9d15a25374b14780176.bin","d0f42a43aa1e8554b955.bin","d60f6a08df9f907fee6c.bin","d43a36de83bafb91902c.bin","5022edb622655b80ed1c.bin","0c6d70bf21466172aa64.bin","65178fd562aece368e21.bin","c54221b65efebfee16f9.bin","a73101efc043a3cf1471.bin","bd5928a5b52b82f91e3e.bin","5a1f63b869ab04314909.bin","afc2ee8a0c8d33dc3f72.bin","97bdcaa669594cda38ce.bin","5bafe1bbfb5fe4ff16d2.bin","c221c58ff912dbdbc123.bin","6e9b205685937a64b652.bin","11d1dce9e1775f51ee0b.bin","b732d77145916e31db92.bin","528c909d9b64a647d8ee.bin","6c90be988320d31f4a5e.bin","9b997ca48bdb608ab5dc.bin","d70c9f28e2b0208e2b8e.bin","45762914e53899c5f118.bin","b17a89bf30331481f77e.bin","434bb1f9c2664525e8df.bin","4c13c6b3598dbb5552d7.bin","14bdfcf6ff8e861e3f3e.bin","251b97e9ad0826e6204b.bin","21273376b256b3916118.bin"],"manifest":{"b1":[0,0,352566,830,464],"b2":[1,0,419986,829,461],"b3":[2,0,456356,830,465],"b4":[3,0,461464,829,468],"b5":[4,0,494338,830,464],"b6":[5,0,438632,830,465],"b7":[6,0,477252,830,465],"b8":[7,0,520140,830,464],"b9":[8,0,425808,830,465],"b10":[9,0,510390,830,464],"b11":[10,0,517732,830,464],"b12":[11,0,456000,830,465],"b13":[12,0,416516,830,464],"b14":[13,0,479158,829,465],"b15":[14,0,465658,829,465],"b16":[15,0,441532,830,464],"b17":[16,0,472430,830,464],"b18":[17,0,456574,830,464],"b19":[18,0,556924,830,465],"b20":[19,0,408836,830,465],"b21":[20,0,484084,830,464],"b22":[21,0,436130,830,465],"b23":[22,0,433194,830,465],"b24":[23,0,475594,830,464],"e1":[24,0,254790,551,307],"e2":[24,254790,278998,551,307],"e3":[25,0,256784,552,307],"e4":[25,256784,244928,551,308],"e5":[26,0,206300,551,308],"e6":[26,206300,239688,552,308],"e7":[27,0,228688,551,308],"e8":[27,228688,252716,551,308],"e9":[28,0,248888,552,308],"e10":[28,248888,275294,551,308],"e11":[29,0,250012,551,307],"e12":[29,250012,227824,551,307],"e13":[30,0,237646,551,307],"e14":[30,237646,258022,551,308],"e15":[31,0,265176,551,308],"e16":[31,265176,307066,551,308],"e17":[32,0,200412,551,308],"e18":[32,200412,270944,551,308],"e19":[33,0,218898,551,307],"e20":[33,218898,270168,551,308],"e21":[34,0,241248,551,307],"e22":[34,241248,252022,551,308],"e23":[35,0,206516,551,307],"e24":[35,206516,269524,551,308],"e25":[36,0,248440,551,308],"e26":[36,248440,222858,551,308],"e27":[37,0,261200,551,308],"e28":[37,261200,237734,551,307],"e29":[38,0,263258,551,307],"e30":[38,263258,214126,552,307],"e31":[39,0,251056,551,307],"e32":[39,251056,230898,551,307],"e33":[40,0,259214,552,307],"e34":[40,259214,255480,551,309],"e35":[41,0,244028,551,309],"e36":[41,244028,218570,552,309],"e37":[42,0,265638,551,307],"e38":[42,265638,233940,552,307],"e39":[43,0,283576,551,307],"e40":[43,283576,234424,552,308],"e41":[44,0,260184,551,308],"e42":[44,260184,236978,551,308],"e43":[45,0,282300,551,308],"e44":[45,282300,224854,551,308],"e45":[46,0,241282,552,308],"e46":[46,241282,265712,551,307],"e47":[47,0,204826,552,307],"e48":[47,204826,248830,551,307],"e49":[48,0,297958,551,307],"e50":[48,297958,258236,552,307],"e51":[49,0,260768,551,308],"e52":[49,260768,240916,551,309],"e53":[50,0,258342,552,309],"e54":[50,258342,264218,551,308],"e55":[51,0,273980,551,307],"e56":[51,273980,257630,551,307],"e57":[52,0,272854,552,307],"e58":[52,272854,206954,551,308],"e59":[53,0,270090,551,308],"e60":[53,270090,248398,552,308],"e61":[54,0,253798,551,308],"e62":[54,253798,267934,551,308],"e63":[55,0,193914,552,308],"e64":[55,193914,249758,551,308],"e65":[56,0,220656,552,308],"e66":[56,220656,274496,551,308],"e67":[57,0,239960,551,307],"e68":[57,239960,221476,552,307],"e69":[58,0,221370,551,307],"e70":[58,221370,261948,551,308],"e71":[59,0,263476,552,308],"e72":[59,263476,243402,551,308],"e73":[60,0,250150,552,308],"e74":[60,250150,254868,551,308],"e75":[61,0,232928,551,308],"e76":[61,232928,239046,552,307],"e77":[62,0,238118,551,307],"e78":[62,238118,231008,551,307],"e79":[63,0,246322,552,308],"e80":[63,246322,240452,551,308],"e81":[64,0,226152,551,308],"e82":[64,226152,250840,551,306],"e83":[65,0,257730,552,306],"e84":[65,257730,245652,551,306],"e85":[66,0,223814,551,309],"e86":[66,223814,291818,552,309],"e87":[67,0,261622,551,309],"e88":[67,261622,252274,551,308],"e89":[68,0,225980,552,308],"e90":[68,225980,233556,551,308],"e91":[69,0,251004,551,308],"e92":[69,251004,241894,552,307],"e93":[70,0,283554,551,307],"e94":[70,283554,227128,551,307],"e95":[71,0,201818,552,308],"e96":[71,201818,225322,551,308],"e97":[72,0,241476,551,308],"e98":[72,241476,236034,552,308],"e99":[73,0,219526,551,308],"e100":[73,219526,254814,551,308],"e101":[74,0,219182,551,307],"e102":[74,219182,261032,552,307],"e103":[75,0,257530,551,307],"e104":[75,257530,293424,552,309],"e105":[76,0,256622,551,309],"e106":[76,256622,259906,551,308],"e107":[77,0,249244,551,307],"e108":[77,249244,241432,552,307],"h1":[78,0,1868352,1672,941],"h2":[82,0,1613912,1672,941],"h3":[85,0,1691228,1672,941],"h4":[88,0,1774758,1672,941],"h5":[91,0,1470314,1672,941],"h6":[94,0,1904814,1672,941],"h7":[98,0,1689084,1670,941],"h8":[101,0,1413366,1671,941],"r1":[103,193366,209500,551,307],"r2":[104,0,212488,552,307],"r3":[104,212488,201688,551,307],"r4":[105,0,219278,551,309],"r5":[105,219278,207586,552,309],"r6":[106,0,208962,551,309],"r7":[106,208962,215586,551,307],"r8":[107,0,231930,552,307],"r9":[107,231930,230804,551,307],"r10":[108,0,206074,551,306],"r11":[108,206074,200566,551,306],"r12":[109,0,203996,552,306],"r13":[109,203996,234606,551,306],"r14":[110,0,256280,551,306],"r15":[110,256280,235364,552,306],"r16":[111,0,231494,551,311],"r17":[111,231494,243708,551,311],"r18":[112,0,252558,552,311],"r19":[112,252558,234450,552,307],"r20":[113,0,269934,550,307],"r21":[113,269934,269106,552,307],"r22":[114,0,245960,551,307],"r23":[114,245960,252780,551,307],"r24":[115,0,239904,552,307],"r25":[115,239904,251910,552,309],"r26":[116,0,268308,550,309],"r27":[116,268308,213016,552,309],"r28":[117,0,242214,551,307],"r29":[117,242214,206034,552,307],"r30":[118,0,234640,551,307],"r31":[118,234640,193128,551,307],"r32":[119,0,186986,552,307],"r33":[119,186986,202432,551,307],"r34":[119,389418,220166,551,309],"r35":[120,0,180780,552,309],"r36":[120,180780,236420,551,309],"r37":[121,0,204114,551,307],"r38":[121,204114,262290,551,307],"r39":[122,0,259218,552,307],"r40":[122,259218,227472,551,308],"r41":[123,0,244186,551,308],"r42":[123,244186,244382,552,308],"r43":[124,0,271872,551,308],"r44":[124,271872,235726,551,308],"r45":[125,0,237232,552,308],"r46":[125,237232,241134,550,307],"r47":[126,0,223116,553,307],"r48":[126,223116,211502,551,307],"r49":[127,0,238654,551,307],"r50":[127,238654,218704,552,307],"r51":[128,0,231802,551,307],"r52":[128,231802,247188,551,309],"r53":[129,0,217872,552,309],"r54":[129,217872,228000,551,309],"r55":[130,0,226712,552,306],"r56":[130,226712,201212,550,306],"r57":[131,0,210760,552,306],"r58":[131,210760,207098,552,309],"r59":[132,0,232086,550,309],"r60":[132,232086,194442,552,309],"r61":[133,0,227098,551,308],"r62":[133,227098,228854,552,308],"r63":[134,0,265346,551,308],"r64":[134,265346,245216,552,307],"r65":[135,0,200458,550,307],"r66":[135,200458,214372,552,307],"r67":[136,0,227104,552,308],"r68":[136,227104,214138,550,308],"r69":[137,0,219106,552,308],"r70":[137,219106,221700,552,308],"r71":[138,0,233418,550,308],"r72":[138,233418,195954,552,308],"r73":[139,0,258484,551,308],"r74":[139,258484,236886,552,308],"r75":[140,0,221622,551,308],"r76":[140,221622,239696,552,306],"r77":[141,0,222346,551,307],"r78":[141,222346,177714,551,307],"r79":[142,0,210912,552,309],"r80":[142,210912,220278,551,308],"r81":[143,0,206608,551,308],"r82":[143,206608,200834,551,307],"r83":[144,0,232620,552,307],"r84":[144,232620,227570,551,307],"r85":[145,0,218332,551,307],"r86":[145,218332,243832,552,307],"r87":[146,0,263792,551,307],"r88":[146,263792,238896,551,309],"r89":[147,0,235868,552,309],"r90":[147,235868,192536,551,309],"r91":[148,0,229314,551,307],"r92":[148,229314,214604,551,307],"r93":[149,0,244100,551,307],"r94":[149,244100,206904,551,309],"r95":[150,0,206326,551,309],"r96":[150,206326,232188,551,309],"r97":[151,0,207280,551,307],"r98":[151,207280,210714,551,307],"r99":[152,0,236770,551,307],"r100":[152,236770,231058,552,307],"r101":[153,0,230264,550,307],"r102":[153,230264,255804,552,307],"r103":[154,0,215566,552,308],"r104":[154,215566,231118,551,308],"r105":[155,0,212444,551,308],"r106":[155,212444,231266,551,308],"r107":[156,0,225876,552,308],"r108":[156,225876,232840,551,308],"r109":[157,0,201660,551,307],"r110":[157,201660,235230,552,307],"r111":[158,0,269944,551,307],"r112":[158,269944,234598,551,308],"r113":[159,0,208344,552,308],"r114":[159,208344,214122,551,308],"r115":[160,0,225244,551,308],"r116":[160,225244,241572,552,308],"r117":[161,0,213400,551,308],"r118":[161,213400,253604,551,307],"r119":[162,0,267756,551,307],"r120":[162,267756,262006,552,307],"r121":[163,0,230866,551,307],"r122":[163,230866,256948,551,307],"r123":[164,0,247874,552,307],"r124":[164,247874,237268,551,309],"r125":[165,0,210318,551,309],"r126":[165,210318,241856,552,309],"r127":[166,0,235106,551,307],"r128":[166,235106,248940,551,307],"r129":[167,0,206264,552,307],"r130":[167,206264,235520,551,308],"r131":[168,0,196662,552,308],"r132":[168,196662,243602,551,308],"r133":[169,0,217574,551,308],"r134":[169,217574,255352,551,308],"r135":[170,0,205428,552,308],"r136":[170,205428,223720,552,307],"r137":[171,0,216804,550,307],"r138":[171,216804,247954,552,307],"r139":[172,0,229774,552,308],"r140":[172,229774,214198,550,308],"r141":[173,0,230528,552,308],"r142":[173,230528,215094,552,308],"r143":[174,0,244192,550,308],"r144":[174,244192,229950,552,308],"r145":[175,0,245862,552,307],"r146":[175,245862,231982,550,307],"r147":[176,0,238356,552,307],"r148":[176,238356,245360,552,308],"r149":[177,0,235856,550,308],"r150":[177,235856,269620,552,308],"r151":[178,0,242532,551,308],"r152":[178,242532,219742,551,308],"r153":[179,0,215370,552,308],"r154":[179,215370,276422,551,306],"r155":[180,0,274734,551,306],"r156":[180,274734,251848,552,308],"r157":[181,0,222642,551,308],"r158":[181,222642,229230,552,308],"r159":[182,0,238824,551,306],"r160":[182,238824,200126,551,309],"r161":[183,0,246552,552,309],"r162":[183,246552,257188,551,309],"x1":[184,0,237856,552,308],"x2":[184,237856,252518,550,308],"x3":[185,0,211484,552,308],"x4":[185,211484,220720,552,307],"x5":[186,0,256904,550,307],"x6":[186,256904,227180,552,307],"x7":[187,0,222186,551,308],"x8":[187,222186,229658,551,308],"x9":[188,0,214378,552,308],"x10":[188,214378,237184,551,307],"x11":[189,0,216796,552,307],"x12":[189,216796,186312,551,307],"x13":[190,0,231860,551,308],"x14":[190,231860,259312,552,308],"x15":[191,0,219400,551,308],"x16":[191,219400,241650,551,308],"x17":[192,0,212546,552,308],"x18":[192,212546,217326,551,308],"x19":[193,0,244442,551,307],"x20":[193,244442,272600,551,307],"x21":[194,0,227342,552,307],"x22":[194,227342,228646,551,307],"x23":[195,0,220506,551,307],"x24":[195,220506,149554,552,307],"x25":[196,0,288228,551,309],"x26":[196,288228,238028,551,309],"x27":[197,0,184266,552,309],"x28":[197,184266,208158,551,307],"x29":[198,0,305824,552,307],"x30":[199,0,308342,551,307],"x31":[199,308342,228958,551,307],"x32":[200,0,201118,552,307],"x33":[200,201118,207740,551,307],"x34":[201,0,255104,551,309],"x35":[201,255104,218032,552,309],"x36":[202,0,261028,551,309],"x37":[202,261028,218454,553,307],"x38":[203,0,238294,549,307],"x39":[203,238294,220250,552,307],"x40":[204,0,207338,553,306],"x41":[204,207338,200722,549,306],"x42":[204,408060,194278,552,306],"x43":[205,0,143624,551,310],"x44":[205,143624,82666,551,310],"x45":[205,226290,226416,552,310],"x46":[206,0,253960,551,308],"x47":[206,253960,240658,551,308],"x48":[207,0,247718,552,308],"x49":[207,247718,237344,551,307],"x50":[208,0,237634,551,307],"x51":[208,237634,192544,552,307],"x52":[209,0,230850,551,308],"x53":[209,230850,248602,552,308],"x54":[210,0,202080,551,308],"x55":[210,202080,195976,551,307],"x56":[211,0,232480,552,307],"x57":[211,232480,201436,551,307],"x58":[212,0,188322,551,308],"x59":[212,188322,237322,552,308],"x60":[213,0,229168,551,308],"x61":[213,229168,230806,551,308],"x62":[214,0,214290,552,308],"x63":[214,214290,201412,551,308],"x64":[215,0,290110,551,307],"x65":[215,290110,231668,552,307],"x66":[216,0,233744,551,307],"x67":[216,233744,256424,551,308],"x68":[217,0,237932,552,308],"x69":[217,237932,268484,551,308],"x70":[218,0,261126,551,308],"x71":[218,261126,223360,552,308],"x72":[219,0,235326,551,308],"x73":[219,235326,198326,551,308],"x74":[220,0,218650,551,308],"x75":[220,218650,162624,552,308],"x76":[220,381274,209196,551,307],"x77":[221,0,199014,551,307],"x78":[221,199014,177388,552,307],"x79":[221,376402,211172,551,308],"x80":[222,0,230852,551,308],"x81":[222,230852,158692,552,308],"x82":[223,0,225640,551,308],"x83":[223,225640,203278,552,308],"x84":[224,0,201202,551,308],"x85":[224,201202,235874,551,307],"x86":[225,0,219328,552,307],"x87":[225,219328,225810,551,307],"x88":[226,0,204712,551,308],"x89":[226,204712,212646,551,308],"x90":[227,0,202122,552,308],"x91":[227,202122,259534,551,307],"x92":[228,0,237384,550,307],"x93":[228,237384,181888,553,307],"x94":[229,0,209204,551,307],"x95":[229,209204,263912,550,307],"x96":[230,0,240162,553,308],"x97":[230,240162,250518,551,309],"x98":[231,0,241100,551,309],"x99":[231,241100,229098,552,308],"x100":[232,0,260268,551,307],"x101":[232,260268,282990,552,307],"x102":[233,0,273570,551,307],"x103":[233,273570,253570,551,308],"x104":[234,0,248612,552,308],"x105":[234,248612,233930,551,308],"x106":[235,0,274818,551,308],"x107":[235,274818,254938,551,308],"x108":[236,0,229888,552,308]}}, originalCache=new Map()
async function originalBlob(id){
 const [first,offset,count]=masterIndex.manifest[id],list=[]
 let pos=offset,n=count
 for(let i=first;n>0;i++){
  const file=masterIndex.files[i]
  if(!file)throw Error('The artwork is incomplete.')
  if(!originalCache.has(file)){
   if(originalCache.size>=8)originalCache.delete(originalCache.keys().next().value)
   originalCache.set(file,fetchLocal('assets/masters/'+file).then(r=>{if(!r.ok)throw Error('Original unavailable. Retry this design.');return r.blob()}).catch(e=>{originalCache.delete(file);throw e}))
  }
  const b=await originalCache.get(file),len=Math.min(n,b.size-pos)
  if(len<=0)throw Error('Incomplete artwork.')
  list.push(b.slice(pos,pos+len));pos=0;n-=len
 }
 return new Blob(list,{type:'image/webp'})
}
async function masterURL(id){return 'data:image/webp;base64,'+bin64(new Uint8Array(await (await originalBlob(id)).arrayBuffer()))}
const sizeOf=id=>masterIndex.manifest[id].slice(3).join(' × ')
// Source-scale contrast enhancement followed by separable cubic filtering.
function enlarge(pic,width){
 const a=pic.width,b=pic.height,w=Math.max(width,a),h=Math.round(w*b/a)
 const small=make(a,b),tmp=small.getContext('2d');tmp.drawImage(pic,0,0)
 const src=tmp.getImageData(0,0,a,b).data,cv=make(w,h),ctx=cv.getContext('2d'),pixels=ctx.createImageData(w,h),dst=pixels.data
 const light=new Float32Array(a*b)
 for(let i=0;i<light.length;i++)light[i]=(.3*src[i*4]+.6*src[i*4+1]+.1*src[i*4+2])
 for(let y=1;y<b-1;y++)for(let x=1;x<a-1;x++){
  let j=y*a+x,d=light[j]-(light[j-a]+light[j+a]+light[j-1]+light[j+1])*.25
  let delta=Math.min(11,Math.max(-11,d*.5*Math.min(1,Math.abs(d)*.32)))
  for(let ch=0;ch<3;ch++)src[j*4+ch]+=delta
 }
 function axis(n,m){
  const ix=new Int32Array(m*4),wt=new Float32Array(m*4)
  for(let i=0;i<m;i++){
   let p=(i+.5)*n/m-.5,j=Math.floor(p),v=p-j,k=i*4
   for(let z=0;z<4;z++)ix[k+z]=Math.min(n-1,Math.max(0,j+z-1))*4
   wt[k]=-.68*v*(1-v)*(1-v);wt[k+3]=-.68*v*v*(1-v)
   wt[k+1]=(1-v)*(1-v)*(1+2*v)-wt[k+3];wt[k+2]=v*v*(3-2*v)-wt[k]
  }
  return [ix,wt]
 }
 const [X,U]=axis(a,w),[Y,V]=axis(b,h),stride=w*4,rows=Array.from({length:4},()=>new Float32Array(stride)),track=[-1,-1,-1,-1]
 function row(key){
  let j=key/4%4,r=rows[j],p=key*a
  if(track[j]===key)return r
  track[j]=key
  for(let i=0;i<stride;i+=4){
   let A=X[i]+p,B=X[i+1]+p,C=X[i+2]+p,D=X[i+3]+p
   for(let k=0;k<3;k++)r[i+k]=src[A+k]*U[i]+src[B+k]*U[i+1]+src[C+k]*U[i+2]+src[D+k]*U[i+3]
  }
  return r
 }
 for(let j=0;j<h;j++){
  const p=4*j,A=row(Y[p]),B=row(Y[p+1]),C=row(Y[p+2]),D=row(Y[p+3])
  for(let x=0,i=j*stride;x<stride;x+=4,i+=4){
   for(let k=x;k<x+3;k++)dst[i+k-x]=A[k]*V[p]+B[k]*V[p+1]+C[k]*V[p+2]+D[k]*V[p+3]
   dst[i+3]=255
  }
 }
 ctx.putImageData(pixels,0,0);small.width=1;return cv
}
const sharpCache=new Map()
async function fullArt(id,w){
 const key=id+'/'+w
 if(!sharpCache.has(key)){
  if(sharpCache.size>=3)sharpCache.delete(sharpCache.keys().next().value)
  sharpCache.set(key,masterURL(id).then(uriImage).then(im=>enlarge(im,w)).catch(e=>{sharpCache.delete(key);throw e}))
 }
 return sharpCache.get(key)
}
async function composeHD(f,canvas){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 const g=D.groups[f.k],multi=g&&!g.brand&&[5,7,10].includes(f.v)
 const [p,q,r,logo]=await Promise.all([fullArt(f.source,W),multi?fullArt(raw(g.ids[(f.r+1)%12]),W/2):null,multi?fullArt(raw(g.ids[(f.r+2)%12]),W/2):null,g?image('mark'):null])
 if(!g){const k=Math.max(W/p.width,H/p.height);c.drawImage(p,(W-k*p.width)/2,(H-k*p.height)/2,p.width*k,p.height*k);return}
 c.save();c.scale(W/1920,H/1080);layout(c,D,f.k,f.r,f.v,p,q,r,logo);c.restore()
}


async function material(f,fx){
 let urls={},cfg=keyState(f)
 if(f.i>=0){
  const keys=deps(f.i)
  await Promise.all(keys.map(async k=>urls[k]=await uri(/^[rs]\d\d\d$/.test(k)?'bot'+k:k)))
 }else if(f.k!==undefined){
  const canvas=make(1920,1080)
  await composeHD(f,canvas)
  urls.base=canvas.toDataURL('image/jpeg',.94)
 }else urls.base=await masterURL(f.source)
 if(f.i===-1)cfg.fx=fx||f.fx
 return fieldFile(f.name,cfg,urls)
}
async function poster(f,c){
 if(f.i>=13){
  const model=await image('bots114')
  motionEngine(make)(c.getContext('2d'),f.i,1.42,new Proxy({},{get:()=>model}),{})
 }else if(f.i>=0)c.getContext('2d').drawImage(await image('t'+f.i),0,0,c.width,c.height)
 else if(c.width<=640)await compose(f,c)
 else await composeHD(f,c)
}
async function video(f){return new Blob(await Promise.all(Array.from({length:VIDEOS[f.i]},(_,n)=>bundle('v'+f.i+'-'+n+'.bin'))),{type:'video/webm'})}
return {sizeOf,originalBlob,fullArt,masterURL,motionEngine,series,featured,scenes,editions,categories,material,poster,video,make,uri,wrapLegacy,thumbnail,livelyFile}
})()
const Engine=(()=>{
const DATA=null;
const BANK={"sv":"#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}\n","bv":"#version 300 es\nprecision highp float;\nuniform int base,seg;uniform float gesture;\nuniform vec4 ctrl,hand,pose;\nuniform vec2 res;\nout vec3 N;\nout vec3 L;\nflat out int mat;\nmat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1,0,0,0,c,s,0,-s,c);}\nmat3 ry(float a){float s=sin(a),c=cos(a);return mat3(c,0,-s,0,1,0,s,0,c);}\nmat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,s,0,-s,c,0,0,0,1);}\nvec3 P,R;mat3 O;float exponent;\nvoid ell(vec3 p,vec3 r,mat3 o,int m,float e){P=p;R=r;O=o;mat=m;exponent=e;}\nvoid joint(vec3 a,vec3 b,float r,int m){\n vec3 d=normalize(b-a),i=normalize(cross(d,vec3(0,0,1)));ell((a+b)*.5,vec3(r,length(b-a)*.5,r),mat3(i,d,cross(i,d)),m,.58);\n}\nvec3 unitBall(vec3 f,float power){return sign(f)*pow(abs(f),vec3(power));}\nvoid main(){\n int id=gl_InstanceID+base;\n float t=ctrl.x*1.09+ctrl.y*.57+gesture*2.39;float A=sin(t),B=cos(t);\n mat3 o=rz(.121*sin(t*1.25)-.09*hand.x+.138*sin(gesture*2.78))*ry(pose.w+.33*sin(t*.67)+.28*hand.x)*rx(.08*B+.17*hand.y);\n mat3 h=o*ry(.29*sin(.69*t+.7)+.19*hand.x)*rx(.135*sin(1.7*t)+.2*hand.y)*rz(.105*B);\n vec3 head=o*vec3(0,.413+.021*sin(t*1.3),0),body=o*vec3(0,-.665,0);\n if(id==0)ell(head,vec3(.875,.696,.717),h,1,.874);\n else if(id==1)ell(body,vec3(.559,.533,.529),o,2,.885);\n else if(id==2)ell(o*vec3(0,-.155,0),vec3(.245,.212,.243),o,4,.75);\n else if(id<=6){float k=float(id-3),r=.348-.041*k;ell(body+o*vec3(0,-.46-.041*k,0),vec3(r,.046,r),o,id==5?6:4,.62);}\n else if(id<=9){\n  vec3 a=head+h*vec3(.228,.64,-.17),b=a+h*vec3(.078,.394,-.029);\n  if(id==7)joint(a,b,.024,3);\n  if(id==8)ell(a,vec3(.106,.09,.106),h,3,1.);\n  if(id==9)ell(b,vec3(.084),h,6,1.);\n }else if(id<20){\n  int k=(id-10)%5;float d=id<15?-1.:1.;\n  float x=k==0?.815:k==1?.875:k==2?.93:k==3?.954:.983;\n  float w=k==0?.104:k==1?.08:k==2?.045:k==3?.03:.023,r=.329-.031*float(k);\n  ell(head+h*vec3(d*x,-.035,.003),vec3(w,r,r),h,k==1?3:k==3?6:k==4?7:4,.89);\n }else{\n  bool primary=id<28;float d=primary?(id<24?-1.:1.):(id<37?-1.:1.);\n  int k=primary?(id-20)%4:(id-28)%9;\n  float raise=.5+.5*sin(t*.76+d*1.73+ctrl.y*.64),wave=.5+.5*cos(t*1.75);\n  float mode=mod(gesture,6.);\n  if(mode==1.)raise=.84+.16*sin(t*1.48+d);\n  if(mode==2.)raise=.22+.17*cos(t*.92+d);\n  if(mode==3.)raise=.58+.14*sin(t+d);\n  if(mode==4.)raise=d>0.?.24+.21*wave:.87+.12*wave;\n  if(mode==5.)raise=d<0.?.47+.09*wave:.61+.37*wave;\n  vec3 sh=body+o*vec3(d*.523,.17,0);\n  vec3 el=sh+o*vec3(d*(.21+.16*raise),-.285+.321*raise,.103);\n  vec3 wr=el+o*vec3(d*(.12+.19*sin(raise*3.14)),-.272+.588*raise,.174+.095*wave+.23*step(3.5,mode));\n  vec3 u=normalize(el-sh),v=normalize(wr-el);\n  if(primary){\n   if(k==0)ell(sh,vec3(.159),o,3,1.);\n   if(k==1)ell(el,vec3(.138),o,4,1.);\n   if(k==2)joint(sh+u*.035,el-u*.038,.143,0);\n   if(k==3)joint(el+v*.032,wr,.128,0);\n  }else{\n   vec3 palm=wr+v*.063;\n   if(k==0)joint(wr-v*.044,wr+v*.032,.117,4);\n   if(k==1)joint(wr-v*.013,wr+v*.008,.12,6);\n   if(k==2)ell(palm,vec3(.104,.107,.096),o,3,1.);\n   if(k>=3){\n    float f=float((k-3)/2)-1.;\n    vec3 spread=normalize(cross(v,o*vec3(0,0,1)));\n    vec3 root=palm+spread*f*.067+v*.045,tip=root+v*(.113-.019*abs(f))+spread*f*.017;\n    if(k%2==1)joint(root,tip,.033,0);else joint(tip-v*.016,tip+v*.046-o*vec3(0,0,.03),.031,3);\n   }\n  }\n }\n int stride=2*(seg+2),row=gl_VertexID/stride,idx=gl_VertexID%stride;\n float phi=(float(row+idx%2)/float(seg/2)-.5)*3.14159265;\n float lon=float(clamp((idx-1)/2,0,seg))*6.2831853/float(seg);\n vec3 sphere=vec3(sin(lon)*cos(phi),sin(phi),cos(lon)*cos(phi));\n L=R*unitBall(sphere,exponent);N=O*normalize(unitBall(sphere,2.-exponent)/R);\n vec3 q=P+O*L;\n vec2 uv=pose.xy+q.xy*pose.z*(8./(8.-q.z));\n gl_Position=vec4(uv*vec2(2.*res.y/res.x,2.),-q.z*.38,1.);\n}\n","bf":"#version 300 es\nprecision highp float;\nuniform sampler2D logo,envMap;\nuniform vec2 res;uniform float gesture;\nuniform vec4 ctrl,hand,pose;\nuniform vec3 accent;\nin vec3 N;\nin vec3 L;\nflat in int mat;\nout vec4 color;\nfloat sat(float v){return clamp(v,0.,1.);}\nvoid main(){\n vec3 n=normalize(N),r=reflect(vec3(0,0,-1),n);\n float t=1.09*ctrl.x+ctrl.y*.57+gesture*2.39;\n vec3 sky=texture(envMap,.5+r.xy*.445).rgb;\n vec3 local=texture(envMap,gl_FragCoord.xy/res+.1*n.xy).rgb;\n vec3 lamp=normalize(vec3(-.56+.27*sin(t),.75,.59));\n float edge=pow(1.-sat(n.z),2.);\n float diffuse=sat(dot(lamp,n)),spec=pow(sat(dot(r,lamp)),76.);\n vec3 ice=vec3(.055,.83,1);\n vec3 rim=pow(sat(dot(n,vec3(.945,.18,-.29))),2.)*(accent*.8+sky*.66)+pow(sat(dot(n,vec3(-.915,.39,-.29))),2.)*(vec3(.45,.76,1)+local*.48);\n float box=.86*sat(1.-abs(r.y-.714)*17.)*sat((.79-abs(r.x))*19.)+.52*sat(1.-abs(r.y-.85)*23.)*sat((.55-abs(r.x))*22.)+.55*sat(1.-abs(r.x+.84)*21.)*sat((.54-abs(r.y))*14.);\n if(mat==6){color=vec4(ice*(.85+.4*sat(n.z))+vec3(.43*pow(sat(n.z),5.)),1);return;}\n int m=mat;\n if(m==1&&L.z>0.){\n  vec2 uv=abs((L.xy+vec2(0,.052))/vec2(.746,.522));\n  float f=pow(pow(uv.x,2.68)+pow(uv.y,2.68),1./2.68);\n  if(f<.981){\n   float blink=1.-.978*exp(-pow(abs(fract(t*.21)-.15)*38.,2.));\n   float dx=abs(abs(L.x-.054*sin(t*1.4)-.048*hand.x)-.265),dy=max(0.,abs(L.y+.056+.029*hand.y)-.107*blink);\n   float d=length(vec2(dx,dy));\n   vec3 col=vec3(.009,.021,.043)+vec3(.034,.061,.117)*sat(r.y)+sky*(.11+.19*sat(r.y)+edge*.25)+rim*.19+box*.175+spec*.21;\n   col+=vec3(0,.53,1.18)*exp(-d*13.)+ice*(1.-smoothstep(.029,.048,d))+.65*(1.-smoothstep(.015,.035,d));\n   col+=vec3(.13,.32,.42)*smoothstep(.947,.98,f);\n   color=vec4(col,1);return;\n  }\n  if(f<1.02)m=4;else if(f<1.045)m=3;\n }\n if(m==7)m=sin(L.y*159.)*sin(L.z*168.)>.3?5:4;\n if(m>=3){\n  color=vec4((vec3(.057+.35*diffuse+.024*abs(sin(r.y*137.)))+.38*sky+.66*rim+.72*box+spec)*(m==5?.18:m==4?.46:1.),1);return;\n }\n vec3 result=vec3(.411,.459,.542)+.513*diffuse+sky*.058+rim*.76+spec*.28+box*.105+local*.11*edge;\n if(m==2&&L.z>0.){\n  vec2 uv=vec2(L.x/.307+.5,(.002-L.y)/.211+.5);\n  if(all(greaterThanEqual(uv,vec2(0)))&&all(lessThanEqual(uv,vec2(1)))){\n   vec3 ink=texture(logo,uv).rgb;\n   result=mix(result,ink*(.82+.24*diffuse)+.043*sky+.064*box,sat((.925-ink.r)*3.));\n  }\n  if(abs(L.y+.23)<.004)result*=.66;\n  if(L.y<-.284&&L.y>-.334&&abs(L.x)<.135&&cos(L.x*180.)>.51)result*=.26;\n }\n if(m==1&&abs(L.z+.128)<.005)result*=.59;\n if(m==2)result*=1.-.5*sat((L.y-.038)*2.8);\n color=vec4(result,1);\n}\n","common":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 res;\nuniform vec4 ctrl,hand,pose;\nuniform vec3 accent;\nuniform float pulse;\nout vec4 color;\n#define T ctrl.x\n#define V ctrl.y\n#define D ctrl.z\n#define BASS ctrl.w\n#define M hand.xy\n#define PI 3.14159265359\n#define TAU 6.28318530718\nfloat ss(float x){return clamp(x,0.,1.);}\nmat2 rot(float z){float c=cos(z),s=sin(z);return mat2(c,s,-s,c);}\nfloat hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}\nfloat fbm(vec2 p){float v=0.;float a=.53;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.64,1.18,-1.18,1.64)*p+7.19;a*=.48;}return v;}\nvec3 pal(float k){return .51+.488*cos(TAU*(k+vec3(.03,.36,.64)));}\nfloat star(vec2 uv,float s){vec2 q=uv*s,cell=floor(q);float h=hash(cell);vec2 r=fract(q)-.24-.52*vec2(fract(h*494.),fract(h*155.));float d=length(r);float pulse=.8+.2*cos(T*1.42+432.*h);return (1.-smoothstep(0.,.021+.041*fract(h*231.),d))*step(.918-.052*D,h)*pulse+.15*exp(-d*12.)*step(.988,h);}\nvec3 space(vec2 p){return vec3(.012,.021,.059)+vec3(.25,.36,.5)*star(p,54.)+vec3(.975,.922,.84)*star(p+3.1,23.);}\nfloat sdBox(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}\n\n","end":"\nvoid main(){\n vec2 uv=(gl_FragCoord.xy-.5*res)/res.y;\n vec2 dp=uv-hand.zw;\n float r=length(dp),fx=exp(-abs(r-pulse*.42)*62.)*ss(1.-pulse);\n vec3 c=scene(uv+dp*fx*.079);\n c+=fx*.46*accent;\n vec2 b=uv-pose.xy;\n c+=exp(-length(b)/pose.z*1.47)*accent*.21;\n vec2 plume=(b-vec2(0,-1.29)*pose.z)/pose.z;\n c+=vec3(.11,.73,1)*exp(-length(plume*vec2(3.6,4.95)))*(.53+.12*sin(T*6.));\n c*=1.-.22*dot(uv,uv);\n c+=(hash(gl_FragCoord.xy)-.5)*.009;\n color=vec4(clamp(c,0.,1.),1.);\n}\n","parts":["// Event Horizon. Two inclined accretion paths and gravitational lensing.\nvec3 scene(vec2 p){\n p-=vec2(.14,.028)+M*.072;\n p=rot(-.24+V*.037-.25*M.y)*p;\n float r=length(p)+.0005,R=.189+.018*cos(V*2.);\n vec2 q=p*(1.-.023/(r*r+.009));\n vec3 c=space(q+T*.003);\n float cloud=fbm(q*3.8+V+2.);\n c+=accent*.24*pow(cloud,3.);\n float a=atan(p.y,p.x);\n float d=length(vec2(p.x,p.y*(4.7+sin(V))));\n float bend=length(vec2(p.x,p.y*1.32))-.038;\n float orbit=abs(r-R);\n float y=p.y-.074*exp(-abs(p.x)*3.9)*smoothstep(.06,.28,p.y);\n float path=length(vec2(p.x,(y+.024)*5.7));\n float tex=fbm(vec2(d*43.*D-T*.64,cos(a-T*.32)*4.+d*13.));\n float streak=noise(vec2(r*150.+T*.42,5.*cos(a+T*.75)));\n vec3 fire=mix(accent,vec3(1.,.94,.81),.11+.66*tex);\n float ring=exp(-orbit*24.)*(.39+streak)+.031/(orbit+.009);\n float disk=(.21+tex*1.36)*exp(-abs(d-.42)*4.4)*(.42+.61*noise(vec2(path*93.,T*.49+sin(a)*3.)));\n float jet=exp(-abs(p.y+.016)*76.)*smoothstep(.03,.3,abs(p.x))*(.61+tex);\n c+=fire*(.76*ring+1.64*disk+jet)*smoothstep(R-.006,R+.005,r);\n c+=accent*.082*exp(-abs(bend-R)*7.);\n c*=smoothstep(R-.012,R+.001,r);\n c+=exp(-abs(r-R+.007)*318.)*vec3(1.,.9,.76)*1.4;\n c+=vec3(.23,.35,.57)*exp(-abs(p.y+.027)*382.)*exp(-abs(p.x)*2.5)*smoothstep(R,R+.034,r);\n return c;\n}\n","// Pearl Current. Analytic mirror highlights on a folded film.\nvec3 scene(vec2 p){\n p=rot(.39+V*.19+M.x*.36)*p;\n vec2 q=p*(1.52+V*.035)+M*.16;\n float a=T*.33+V;\n for(int j=1;j<=7;j++){\n  float f=float(j)*D;\n  q+=.31*vec2(cos(f*q.y+a+.3*f),sin(f*q.x-.78*a+f*1.7))/(.38+.56*f);\n }\n float l=q.x+.83*q.y+.24*sin(3.*q.y+a);\n float v=l*4.2+.65*sin(3.*l+a);\n float h=sin(v),s=cos(v+.3);\n vec3 pearl=mix(vec3(.089,.087,.19),mix(accent,vec3(1),.25),.45+.41*sin(v));\n pearl+=vec3(1,.83,.92)*pow(ss(s),14.)*.69;\n pearl+=.76*pow(abs(cos(v*1.86+.51)),38.)*vec3(.9,.99,1.);\n pearl*=.18+.85*smoothstep(-.84,.86,h+.47*cos(v*1.48));\n pearl+=pal(.22*l+.05*T)*.31*(.51+.48*sin(v+.8));\n return pearl;\n}\n","// Lagoon. Refracted pool caustics, interference and drifting pinpoints.\nvec3 scene(vec2 p){\n vec2 q=p*2.86+vec2(.3+V*.77,-T*.047)+M*.18;\n float swell=.4*fbm(q*2.+T*.136);\n q+=swell;\n vec3 c=mix(vec3(.008,.043,.123),accent*.74,ss(.41+.42*p.y+.21*sin(p.x*4.+V)));\n c+=vec3(.06,.2,.23)*noise(q*3.);\n float sum=0.;\n for(int k=0;k<2;k++){\n  float fk=float(k);\n  vec2 u=(q+fk*4.)*vec2(2.4,2.95)*(.64+.36*D);\n  vec2 id=floor(u),st=fract(u);float d=12.,d2=12.;\n  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){\n   vec2 cell=vec2(float(x),float(y)),r=id+cell;float seed=hash(r);\n   vec2 pt=cell+.5+.36*sin(T*.68+seed*TAU*vec2(3.,4.))+seed*.04-st;\n   float dist=dot(pt,pt);d2=min(d2,max(d,dist));d=min(d,dist);\n  }\n  sum+=exp(-abs(d2-d)*(14.+fk*9.))*.37;\n }\n c+=vec3(.69,.965,1)*sum*sum*2.;\n float sun=exp(-length((p-vec2(.42,.37)-M*.13))*3.65);\n c+=vec3(.66,1.,.89)*sun*(.55+1.9*sum);\n return c+star(p+vec2(.026,-.043)*T,12.)*.72;\n}\n","// Cloud Atlas. High altitude sunset with layered billowing clouds.\nvec3 scene(vec2 p){\n vec2 sun=vec2(.288,.115)+M*.13;\n float y=p.y-.035*M.y;float light=length(p-sun);\n vec3 peach=mix(vec3(1.,.659,.464),accent,.46);\n vec3 c=mix(peach,vec3(.09,.187,.438),smoothstep(-.07,.48,y));\n c+=vec3(1.,.74,.39)*.32*exp(-light*4.)+vec3(1.,.81,.63)*(1.-smoothstep(.063,.067,light));\n float air=fbm(vec2(p.x*1.5-T*.031,p.y*5.4+V));\n c+=.36*smoothstep(.48,.79,air)*peach;\n for(int j=0;j<6;j++){\n  float k=float(j),y0=.064-k*.078;\n  vec2 q=vec2(p.x*(2.+k*.4)+T*(.016+k*.009)+V*3.+k*37.3+M.x*k*.08,y*4.3+k*4.5);\n  float thick=fbm(q*(.72+.28*D));\n  float x=y-y0-(thick-.47)*(.38+k*.044);\n  vec3 under=mix(vec3(.432,.327,.598),vec3(.085,.085,.25),k*.185);\n  vec3 col=mix(under,peach,.57*exp(-max(-x,0.)*16.)+.21*ss(thick));\n  col+=vec3(1.,.62,.36)*exp(-abs(x)*89.)*(1.11-.151*k)*(.39+.83*exp(-light*3.));\n  c=mix(c,col,1.-smoothstep(-.006,.003,x));\n }\n return c+vec3(1.,.69,.45)*exp(-light*6.)*.46;\n}\n","// Ion Cathedral. Emissive portal ribs and wet runway reflections.\nvec3 scene(vec2 p){\n p-=M*.128;p=rot(.065*sin(T*.29)+.055*V)*p;\n vec2 q=p;q.y+=.041;\n vec3 c=vec3(.014,.011,.043)+accent*.19*exp(-length(q)*5.);\n float a=atan(q.y,q.x)+PI;\n float sides=5.+mod(V,5.);\n float wedge=TAU/sides;\n float d=length(q)*cos(mod(a,wedge)-.5*wedge);\n float z=-log(d+.001)*2.42+T*(.93+V*.039);\n float gl=abs(fract(z)-.5);\n float lanes=abs(sin(a*sides*.5));\n vec3 lit=mix(accent,vec3(.991,.168,.736),.5+.5*cos(floor(z)*1.87+V));\n c+=lit*(.022/(gl+.019)+.013/(lanes+.021))*smoothstep(.009,.165,d);\n c+=pow(ss(1.-gl*2.),41.)*vec3(.74,.95,1.);\n c+=pow(ss(1.-lanes),9.)*lit*.21;\n c+=exp(-35.*length(q))*.96*accent;\n if(q.y<-.10){\n  float f=1./(-q.y-.08);vec2 u=vec2(q.x*f,f-T*1.6);\n  float mask=.35+.47*noise(u*vec2(33.,4.));\n  vec3 floorCol=(.02+vec3(.012,.011,.05)+.062*lit)*mask;\n  floorCol+=c*mask*.64+.035*lit/(.022+abs(abs(u.x)-1.23))+.009*accent/(.012+abs(fract(u.x*1.37*D)-.5));\n  c=mix(c,floorCol,smoothstep(.101,.34,-q.y));\n }\n return c;\n}\n","// Sapphire Vault. A 3D prism cut by successively rotated planes.\nfloat prism(vec3 p){\n p.xz=rot(.32*T+V+.41*M.x)*p.xz;\n p.yz=rot(.23+.18*cos(.53*T)+M.y*.33)*p.yz;\n float d=-2.;\n for(int j=0;j<7;j++){\n  float k=TAU*float(j)/7.;\n  vec2 a=vec2(cos(k),sin(k));\n  d=max(d,dot(a,p.xz)-.238);\n  d=max(d,dot(a,p.xz)*.66+abs(p.y)*.74-.296);\n }\n return max(d,abs(p.y)-.357);\n}\nvec3 scene(vec2 p){\n p-=vec2(-.174,0.)+M*.064;\n vec3 ro=vec3(0.,0.,1.94),rd=normalize(vec3(p,-1.95));\n vec3 c=vec3(.014,.017,.079)+accent*(.074+.32*exp(-length(p)*5.));\n c+=star(p*rot(T*.05),16.)*.71;\n float z=1.28;\n for(int j=0;j<19;j++){vec3 pos=ro+z*rd;float h=prism(pos);if(h<.001||z>2.7)break;z+=h;}\n if(z<2.65){\n  vec3 q=ro+z*rd;vec2 e=vec2(.001,0);\n  vec3 n=normalize(vec3(prism(q+e.xyy)-prism(q-e.xyy),prism(q+e.yxy)-prism(q-e.yxy),prism(q+e.yyx)-prism(q-e.yyx))+.000001);\n  vec3 r=reflect(rd,n),inside=refract(rd,n,.69);\n  float f=length(q+inside*.34),h=cos(f*31.*D+V+T*.63);\n  vec3 ice=mix(accent,.57*pal(f+.35*T)+vec3(.21,.24,.53),.44);\n  c=ice*(.24+.47*h+.79*abs(r.x))+.096+pow(ss(r.y),12.);\n  c+=.31*pal(.28*r.x+.51*r.y+.03*T)*cos(dot(inside.xy,q.xy)*61.);\n  c+=pow(1.-ss(dot(n,-rd)),3.)*accent;\n  c+=.64*exp(-129.*abs(r.x+.5*r.y-.18));\n  c+=vec3(.14,.31,.44)*exp(-abs(f-.21)*39.);\n }\n return c+.20*accent*exp(-abs(p.y-.09)*56.);\n}\n","// Jade Passage. Ink-wash ridges fade into a drifting morning mist.\nvec3 scene(vec2 p){\n vec2 q=p+M*.025;\n float sun=length(q-vec2(-.278,.205));\n vec3 paper=mix(vec3(1.,.916,.79),accent,.16),ink=vec3(.022,.072,.137);\n vec3 c=mix(paper,accent*.59+vec3(.17,.29,.34),smoothstep(.04,.73,p.y));\n c+=fbm(vec2(q.x*2.2+T*.027+V,q.y*11.4))*.145;\n c=mix(c,vec3(1.,.54,.29),1.-smoothstep(.082,.084,sun));\n c+=vec3(.45,.21,.09)*exp(-8.*sun);\n for(int j=0;j<8;j++){\n  float l=float(j),x=p.x+V*1.58+.008*T*l+.012*M.x*l;\n  float top=.087-l*.069;\n  float ridge=fbm(vec2((x+6.*l)*(1.75+.24*D),l+.51));\n  float y=top+.69*(ridge-.46)-.086*sin(x*7.+l*5.);\n  float h=y-p.y;\n  vec3 rock=mix(paper,ink,.29+.10*l)+accent*.13;\n  rock+=.09*noise(vec2(97.*x,p.y*9.+l))*ss(2.-l*.08);\n  rock=mix(rock,paper,.52*smoothstep(.06,.26,h)*(1.-l*.112));\n  c=mix(c,rock,smoothstep(-.002,.002,h));\n }\n return c;\n}\n","// Velvet Bloom. Nested silk petals with a twisting axis of symmetry.\nvec3 scene(vec2 p){\n p+=vec2(.088,0)-M*.09;\n float a=atan(p.y,p.x),r=length(p),sides=5.+mod(V,7.);\n vec3 c=vec3(.022,.008,.065);\n for(int j=0;j<9;j++){\n  float k=float(j),theta=a+.113*k+.27*sin(T*.43+k*.28)+r*.84;\n  float petal=pow(abs(cos(theta*sides*.5)),.63);\n  float d=r-(.119+.066*k)*(.54+.46*petal);\n  vec3 ink=mix(accent,pal(.61+.039*k+.022*T+.05*V),.53);\n  float f=smoothstep(-.009,.004,-d);\n  c+=ink*(.24*exp(-abs(d)*83.)+.119*f)*(.5+.5*petal);\n  c+=.012*vec3(.9,.44,.66)/(.026+abs(d)*15.);\n  c+=.051*ink*pow(ss(cos(67.*d*D)),5.)*f;\n }\n return (c+.14*accent*exp(-r*14.))*(.71+.26*ss(r*3.));\n}\n","// Polar Steps. Isometric escalators of light.\nvec3 scene(vec2 p){\n vec2 q=p*(5.8+.25*V)*(.82+.18*D)+M*.7;\n q.x+=T*.102;\n float depth=-100.;\n vec3 c=vec3(.037,.092,.149);\n vec2 cell=floor(vec2(.57735*q.x+q.y,-.57735*q.x+q.y));\n for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){\n  vec2 id=cell+vec2(float(x),float(y));\n  vec2 origin=vec2(.866025*(id.x-id.y),.5*(id.x+id.y));\n  float z=.25+.51*sin(.71*T+length(origin)*.94+V+.5*id.y)+.44*noise(id*.43+.06*T);\n  vec2 d=q-origin-vec2(0,z);\n  float l=abs(d.x)*.57735+abs(d.y);\n  float dist=-id.x-id.y;\n  if(dist>depth&&abs(d.x)<.859&&d.y<.5-.57735*abs(d.x)){\n   depth=dist;\n   vec3 ice=mix(vec3(.175,.241,.34),accent,.48+.32*z);\n   c=ice*(l<.499?1.05:(d.x>0.?.57:.31));\n   c+=.22*exp(-abs(l-.5)*69.)+.024*pow(ss(z),5.);\n   if(l<.435&&fract(hash(id)*3.)>.786)c+=.44*vec3(.98,.921,.739);\n  }\n }\n return c;\n}\n","// Ringworld. Oblate gas giant with a moving band system and tilted rings.\nvec3 scene(vec2 p){\n vec2 q=rot(-.314+.03*V-.28*M.y)*(p-vec2(.201,.043)-M*.064);\n float r=length(q),R=.267+.022*sin(V);\n vec3 c=space(p-T*.002+M*.02)+.26*accent*pow(fbm((p+T*.005)*4.+V),3.);\n c+=.32*accent*exp(-abs(r-R)*26.);\n if(r<R){\n  vec3 n=vec3(q/R,sqrt(ss(1.-r*r/(R*R))));\n  float light=ss(dot(n,normalize(vec3(-.67,.64,.24))));\n  vec2 st=vec2(atan(n.x,n.z)*.43+T*.064,n.y*4.1);\n  float f=fbm(st+1.56*noise(st*.94+V));\n  vec3 gas=mix(accent*.53,vec3(.99,.84,.715),f*.84+.19*sin(37.*st.y*D+f*4.2));\n  c=gas*(.082+.98*light)+accent*.54*pow(1.-n.z,3.);\n  c+=pow(ss(light),6.)*.23;\n  if(q.y>-.092&&q.y<-.056)c*=.81;\n }\n float rad=length(q*vec2(1.,5.12+.48*cos(.48*T)));\n if((q.y<0.||r>R)&&rad>.377&&rad<.675){\n  float st=.18+noise(vec2(rad*211.,V))*.4+.32*noise(vec2(rad*58.+V,T*.125));\n  vec3 ring=mix(accent,vec3(1.,.86,.68),.54)*(.82+st*.43);\n  c=mix(c,ring,st*(.24+.76*smoothstep(.003,.009,abs(rad-.54))));\n }\n return c;\n}\n","// Signal Well. A spectrum rim responds to the host signal.\nvec3 scene(vec2 p){\n p-=M*.112;\n float r=length(p),a=atan(p.y,p.x),n=62.+floor(V+2.)*6.;\n float u=(a+PI)*n/TAU;\n float phase=floor(u)*TAU/n;\n float stroke=abs(fract(u)-.5);\n float loud=ss(.24+.34*sin(phase*7.+T*2.)+.21*cos(23.*phase-T*2.8)+.47*BASS);\n float radius=.213+.033*BASS;\n float h=radius+.057+(.098+.102*BASS)*loud*D;\n vec3 c=space(p*rot(.026*T))*.47;\n vec3 neon=mix(accent,pal(.1+.16*a+.043*T),.43);\n c+=neon*(.006/(.011+abs(r-radius))+.1*exp(-abs(r-h)*23.));\n c+=neon*smoothstep(.0,.009,r-radius-.014)*(1.-smoothstep(h,h+.004,r))*(1.-smoothstep(.207,.32,stroke));\n c+=vec3(.79,.94,1.)*exp(-340.*abs(r-h))*step(stroke,.23);\n c+=.54*accent*(1.-smoothstep(.003,.009,abs(r-radius+.014)));\n return c;\n}\n","// Mercury Drift. Smooth union of glossy liquid metal spheres.\nfloat mercury(vec3 p){\n float d=4.;\n for(int j=0;j<5;j++){\n  float i=float(j),s=T*.52+i*1.68+V*.92;\n  vec3 mid=vec3(.53*cos(s),.254*sin(1.7*s),.136*sin(2.*s));\n  float b=length(p-mid)-.158-.055*cos(i*4.21+T*.38);\n  float h=ss(.5+.5*(d-b)/.148);\n  d=mix(d,b,h)-.148*h*(1.-h);\n }\n return d;\n}\nvec3 scene(vec2 p){\n p+=vec2(.091,.0)-.129*M;\n vec3 ro=vec3(0.,0.,1.8),rd=normalize(vec3(p,-1.86));\n vec3 c=mix(vec3(.066,.04,.135),accent*.58+.052,.44+.55*p.y);\n float z=1.26;\n for(int j=0;j<23;j++){float d=mercury(ro+z*rd);if(d<.00085||z>2.55)break;z+=d;}\n if(z<2.55){\n  vec3 q=ro+z*rd;vec2 e=vec2(.001,0.);\n  vec3 n=normalize(vec3(mercury(q+e.xyy)-mercury(q-e.xyy),mercury(q+e.yxy)-mercury(q-e.yxy),mercury(q+e.yyx)-mercury(q-e.yyx))+.000001);\n  vec3 r=reflect(rd,n);\n  float band=.45+.44*sin(r.y*6.5+r.z*.81);\n  c=.46*pal(.21*r.y+.033*T+.13*V)+.51*accent;\n  c*=.14+band;\n  c+=.99*pow(ss(r.y),13.)+vec3(1.,.95,.87)*exp(-abs(r.y-.35+.15*r.x)*32.*D);\n  c+=vec3(.8,.95,1.)*exp(-abs(r.x+.635)*41.)*ss(r.z+.19);\n  c+=accent*pow(1.-ss(-dot(n,rd)),2.);\n }\n return c;\n}\n","// Fractal Coast. Continuous escape time and an orbit trap.\nvec3 scene(vec2 p){\n vec2 z=rot(T*.092+.27*V)*(p-M*.084)*(.94+1.02/(.94+D));\n vec2 seed=vec2(-.755+.047*cos(T*.205+V),.166+.092*sin(T*.117+V));\n float n=0.,dist=1e3;\n for(int j=0;j<61;j++){\n  if(dot(z,z)>36.)break;\n  z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+seed;\n  n+=1.;dist=min(dist,abs(length(z)-.65));\n }\n float v=(n-log2(max(.041,log2(max(dot(z,z),1.02)))));\n vec3 c=mix(vec3(.019,.027,.09),accent,.14+.78*pow(ss(sin(.28*v-.28*T)),3.));\n c+=.28*pal(.031*v+V*.071);\n c=mix(c,vec3(.014,.018,.062)+.46*accent*exp(-dist*192.),step(60.5,n));\n return c+.093*exp(-dist*57.);\n}\n","// Circuit Lace. Branching traces, copper pads and traveling data.\nvec3 scene(vec2 p){\n p=rot(.7854+.3927*mod(V,4.))*(p-M*.072);\n vec2 q=p*(6.+.4*V)*(.87+.13*D)+vec2(V,T*.032);\n vec2 cell=floor(q),r=fract(q);\n float seed=hash(cell);if(seed<.5)r.x=1.-r.x;\n vec2 k=r.x+r.y<1.?r:1.-r;\n float a=atan(k.y,k.x);\n float lane=length(k),idx=floor((lane-.235)*8.);\n float f=abs(fract((lane-.235)*8.)-.5);\n float edge=ss(1.-smoothstep(.069,.146,f))*step(.236,lane)*step(lane,.752);\n vec3 c=vec3(.008,.018,.035)+accent*.046*noise(q*1.4);\n float power=.42+.52*sin(idx+seed*71.+a*3.-T*2.6);\n c+=accent*edge*(.23+.74*power);\n c+=accent*.12*exp(-f*5.)*power;\n float port=abs(length(r-.5)-.136);\n if(seed>.769)c+=vec3(.99,.78,.41)*exp(-port*98.);\n float blip=length(k-vec2(cos(T*1.27+seed*8.),sin(T*1.27+seed*8.))*.548);\n return c+accent*exp(-blip*11.)+exp(-blip*46.);\n}\n","// Arc Furnace. Audio excites linked electrical filaments.\nvec3 scene(vec2 p){\n vec3 c=vec3(.014,.005,.049);\n vec2 node=vec2(-.218,.047)+M*.127;\n vec2 z=p-node;\n float r=length(z);\n float a=atan(z.y,z.x);\n for(int j=0;j<9;j++){\n  float k=float(j),angle=TAU*k/9.+T*.13+V*.55;\n  vec2 q=rot(-angle)*z;\n  float offset=(fbm(vec2(q.x*(5.+4.*BASS),k*5.+T*.79))-.47)*(.13+.29*BASS)*D;\n  float d=abs(q.y+offset+.113*sin(q.x*4.2+T+.42*k))*1.7;\n  vec3 hue=mix(accent,vec3(.3,.24,1.),.42+.28*sin(k));\n  c+=hue*(.007+.006*BASS)/(d+.008)*ss(q.x*12.)*exp(-r*.74);\n }\n c+=vec3(1.,.93,1.)*exp(-abs(r-.099-.024*BASS)*256.)+accent*exp(-r*6.);\n c+=star(p+vec2(.011,.045)*T,18.)*.77;\n return c;\n}\n","// Sundrive. Night road projected on a neon salt flat.\nvec3 scene(vec2 p){\n p.x-=M.x*.152;p.y+=.113+M.y*.058;\n vec3 c=mix(vec3(.994,.263,.381),vec3(.167,.051,.321),smoothstep(-.026,.38,p.y));\n c=mix(c,vec3(.041,.038,.159),smoothstep(.29,.51,p.y));\n c+=.52*star(p+T*.003,24.);\n float sun=length(p-vec2(-.18,.171));\n c+=vec3(.96,.362,.174)*.36*exp(-sun*4.);\n if(sun<.176&&fract(p.y*48.+T*.19)>.27-1.39*p.y)c=mix(vec3(1.,.19,.39),vec3(1.,.94,.451),ss(p.y*3.));\n if(p.y>=0.){\n  for(int j=0;j<2;j++){\n   float k=float(j),x=p.x*(22.+k*19.)+T*(.08+.1*k)+V;\n   float v=hash(vec2(floor(x),k+V));\n   float height=.018+(.1+.07*k)*v*v*ss(abs(p.x+.18)*2.);\n   if(p.y<height){\n    c=mix(vec3(.117,.052,.249),vec3(.047,.03,.149),k);\n    if(fract(x*4.)>.61&&fract(p.y*117.)>.57&&v>.28)c+=accent*.32;\n   }\n  }\n }else{\n  float z=1./(-p.y+.004);\n  vec2 uv=vec2(p.x*z*.67,z*.357-T*1.59);\n  vec2 grid=abs(fract(uv*vec2(.77*D,1.))-.5);\n  float lines=min(grid.x,grid.y);\n  c=mix(vec3(.125,.027,.215),vec3(.013,.021,.119),ss(-p.y*3.));\n  c+=accent*(.012/(lines+.016))*smoothstep(0.,.138,-p.y);\n  c+=vec3(.87,.18,.31)*.24*exp(-abs(p.x+.18)*6.);\n }\n return c+vec3(.95,.175,.54)*.24*exp(-abs(p.y)*112.);\n}\n","// Glass Reef. Water shafts, bubbles and suspended sediment.\nvec3 scene(vec2 p){\n vec2 q=p-M*.06;\n vec3 c=mix(vec3(.003,.012,.073),accent*.53,pow(ss(q.y+.54),1.45));\n float z=q.x/(1.4-q.y)+.27;\n float beam=.46*noise(vec2(z*31.+V,T*.19))+.31*noise(vec2(z*84.,T*.26));\n c+=vec3(.23,.66,.67)*pow(beam*1.61,2.)*ss(q.y+.58);\n c+=vec3(.62,.92,.93)*exp(-length(q-vec2(-.28,.59))*5.);\n c+=star(p-vec2(.017,.056)*T,22.)*.52;\n for(int j=0;j<4;j++){\n  float k=float(j);vec2 b=p*(3.+k*1.83)-vec2(cos(p.y*4.+T)*.13,T*(.12+.075*k))+k*4.1+V;\n  float h=hash(floor(b));vec2 f=fract(b)-.5+vec2(.16*cos(h*21.),.21*sin(h*26.));\n  float R=.029+h*.184;\n  if(h<.53+.082*D&&length(f)<R){\n   vec2 uv=f/R;\n   float e=1.-length(uv);\n   c+=vec3(.69,.968,1.)*(.49*exp(-e*18.)+.61*exp(-length(uv-vec2(-.42,.56))*10.)+.27*ss(-uv.y));\n  }\n }\n return c;\n}\n","// Foldspace. Flight through a periodic gyroid.\nvec3 scene(vec2 p){\n vec3 ro=vec3(M*.7,T*.31+V);\n vec3 rd=normalize(vec3(rot(T*.097)*p,.81));\n float z=.12,glow=0.;vec3 h=vec3(0.);\n for(int j=0;j<36;j++){\n  h=(ro+z*rd)*(.98+.14*D);\n  float g=abs(dot(sin(h),cos(h.zxy)))-.32;\n  float d=max(g,.77-length(h.xy-M*.6));\n  glow+=exp(-abs(d)*17.)*.052;\n  if(z>12.||d<.002)break;\n  z+=.49*d+.001;\n }\n vec3 c=mix(vec3(.064,.034,.155),accent,.4+.31*sin(h.x*1.64+h.z*.62));\n c*=exp(-z*.156);\n c+=mix(accent,vec3(1.,.399,.579),ss(.49+.51*cos(h.y*2.)))*glow;\n c+=pow(ss(cos(h.z*4.+h.y*1.7)),15.)*.16;\n return mix(c,vec3(.008,.008,.063),ss((z-7.)*.17));\n}\n","// Chromatic Loom. Fine braided threads with anisotropic sheen.\nvec3 scene(vec2 p){\n p=rot(.18+.17*V)*(p-M*.11);\n vec3 c=vec3(.023,.011,.054);\n for(int j=0;j<6;j++){\n  float k=float(j),x=p.x+k*1.42+V*.45;\n  float f=1.4+.44*sin(T*.28+V);\n  float wave=p.y+.25*sin(x*2.9+T*.38)+.14*cos(x*4.-T*.59);\n  float width=.12+.089*cos(T*.52+k*1.245+p.x*3.);\n  float s=wave/width;\n  float grain=.54+.46*cos(74.*D*s+k*.71);\n  float alpha=1.-smoothstep(.74,1.,abs(s));\n  vec3 silk=mix(accent,pal(.078*k+.07*x+.015*T),.75)*(.47+.55*grain);\n  silk+=.52*pow(ss(cos(s*f+.47*T+k)),8.);\n  c=mix(c,silk,alpha*.81)+.05*silk*exp(-abs(abs(s)-1.)*32.);\n }\n return c;\n}\n","// Lantern Meadow. Backlit grasses swaying at dusk.\nvec3 scene(vec2 p){\n vec2 q=p-.053*M;\n vec2 sun=vec2(-.268,.041);\n float d=length(q-sun);\n vec3 c=mix(vec3(.93,.39,.211),vec3(.171,.064,.243),smoothstep(-.09,.46,q.y));\n c+=accent*(.18*fbm(vec2(p.x*3.1+V,p.y*11.5+T*.114))+.55*exp(-d*5.));\n c+=vec3(1.,.93,.61)*(1.-smoothstep(.102,.106,d));\n for(int j=0;j<4;j++){\n  float f=float(j),x=q.x+.01*M.x*f+V;\n  float high=-.111+.14*fbm(vec2(x*2.3+V+f,T*.012+f))-.046*f;\n  c=mix(c,mix(vec3(.392,.133,.183),vec3(.091,.041,.077),f*.34),1.-smoothstep(high-.002,high+.003,q.y));\n }\n for(int j=0;j<3;j++){\n  float f=float(j),x=p.x+M.x*f*.016,pitch=67.-f*17.;\n  float height=p.y+.53;\n  x+=height*height*(.24*sin(T*1.53+x*4.+f)+.17);\n  float stem=hash(vec2(floor(x*pitch),V+f));\n  float h=.12+(.24+.097*f)*stem;\n  float width=(.069+.026*f)*(1.-ss(height/h))+.068*exp(-abs(height-h+.047)*46.);\n  c=mix(c,vec3(.083,.039,.083)-f*.011,(1.-smoothstep(width,width+.052,abs(fract(x*pitch)-.5)))*ss((h-height)*120.));\n }\n for(int j=0;j<4;j++){\n  float f=float(j);\n  vec2 u=(p+.045*vec2(sin(T*.82+p.y*7.+f),cos(T*.67+p.x*5.+f)))*(3.+f*2.)+f*1.6;\n  float s=hash(floor(u)+V);\n  float l=length(fract(u)-.5+.23*vec2(sin(s*29.),cos(s*26.)));\n  if(s<.19*D)c+=accent*(.68+.32*cos(T*2.+s*33.))*(1.51*exp(-l*34.)+.31*exp(-l*6.));\n }\n return c;\n}\n"],"mark":"9vj8//b4/P/3+Pz/9/j9//f5/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/+fr9//n6/f/6+/3/+vv9//r7/f/6+/3/+/v9//v7/f/7+/3/+/v9//v8/f/7+/3//Pz9//z8/P/8/Pz//Pz9//z8/f/8/P3//Pz9//38/f/9/P3//Pz9//38/v/9/P3//f39//39/f/9/P3//fz9//38/f/9/P3//fz9//39/f/9/f3//f39//39/f/9/P3//Pz9//z8/f/8/P3//Pz9//z8/f/8/P3//Pz9//z8/P/8+/z/+/v8//v8/f/7+/3//Pz9//v8/f/7+/z/+/v8//v7/f/7+/3//Pz9//v8/f/7+/z/+/v8//v7/P/7+/3/+/v8//v7/f/7+/3/+vv8//v7/f/6+/3/+vv9//r7/f/6+/3/+vv9//r7/f/5+v3/+fr9//n6/f/5+v3/+Pn8//j5/f/4+f3/+Pn9//j5/f/4+fz/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/9/n9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j8//f4/f/3+Pz/9/j9//f4/f/3+P3/9/j8//f4/P/3+Pz/9/j9//f4/f/3+P3/9vj9//b4/f/2+P3/9/j8//f4/P/3+P3/9/j9//f4/f/3+P3/9/j8//f4/P/3+P3/9/j8//f4/P/3+Pz/9/n9//j5/f/4+f3/+Pn9//f5/f/3+fz/9/n8//f4/P/3+fz/9vj9//b4/f/2+Pz/9fj8//X3/P/19/z/9Pf8//P2/P/z9vz/8/b8//P2/P/y9vz/8vX8//H1/P/x9Pz/8PT7//D0+//w9Pv/8PP7/+/z+//2+P3/9/j8//f4/P/3+P3/9/n9//j5/f/4+f3/+Pn9//j5/f/4+f3/+fr9//n6/f/5+v3/+fr9//r7/f/6+/3/+vv9//r7/f/7+/3/+/v8//v7/P/7+/3/+/z9//v8/P/8/P3//P39//39/f/9/f3//f39//39/f/9/f3//f39//39/f/+/f3//v39//79/f/+/f7//v39//39/f/9/f3//f39//39/f/9/f3//f39//79/f/+/v3//v39//39/f/9/f3//f39//39/f/+/f3//f39//39/f/9/f3//Pz9//z8/f/8/P3//Pz9//z8/f/8/P3//Pz9//z8/f/8/P3//Pz9//z8/f/9/P3//Pz9//v7/P/7+/z/+/v9//v7/f/7+/3/+/v9//v7/f/7+/z/+/v9//v7/f/7+/3/+vv9//r7/f/6+/3/+vv9//n6/f/5+v3/+fr9//n6/f/4+fz/+Pn9//j5/f/4+f3/+Pn9//n6/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//f5/f/3+f3/9/n9//f5/f/3+P3/9/j9//f4/f/3+P3/9vj9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j8//f4/f/3+f3/9/n9//f5/P/3+fz/+Pn9//j5/f/4+fz/+Pn8//n5/P/5+v3/+fr9//n6/f/4+f3/+Pn8//j6/f/3+f3/+Pn9//f5/f/3+f3/9vj9//b4/P/2+Pz/9fj8//X4/P/19/z/9Pf8//P2/P/z9v3/8/b8//P2/P/y9fz/8fX8//H0/P/w9Pv/8PT7//D0+//v8/v/7/P7//f4/f/3+P3/9/j8//f4/f/3+fz/9/n9//j5/f/4+f3/+Pn9//j5/f/4+v3/+fr9//n6/f/5+vz/+fv9//r7/f/7+/3/+/v9//v7/f/7+/z/+/z9//v8/f/8/P3//Pz9//3+/v////7///////7+/v/9/f3/+/v8//r6+//6+vv/+vr7//r7+//7+/z/+/v8//v7/P/7+/z/+vv7//r7/P/7/P3/+/39//r9/f/7/f7/+/39//r8/f/6+/z/+fv8//r8/P/7/P3/+/z9//r8/f/5/P3/+fz9//n8/f/5/Pz/+fz9//n8/f/5/P3/+fz9//n8/f/5/P3/+fz9//n8/f/6/P3/+fz9//n8/P/4/Pz/+fz8//38/f/+/f3///79//79/f/9/P3/+/v8//v7/P/7+/3/+/v9//r7/f/6+/3/+vv9//r7/f/5+/3/+fr9//n6/f/5+v3/+fr9//j5/P/4+f3/+fn9//j5/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/3+f3/9/n9//f5/f/3+f3/9/j9//f4/f/2+Pz/9/j9//f4/f/2+Pz/9vj8//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f5/f/3+P3/9/j9//f4/f/3+f3/9/n9//j5/f/4+v3/+vr9//z6/f/6+v3/9vr9//D6/f/r+fz/6Pn8/+z6/f/x+v3/9fr8//n6/P/8+vz//Pv9//r6/f/5+v3/+Pr9//f5/f/3+f3/9vj9//b4/P/2+P3/9fj9//X4/f/09/z/9Pb8//P2/P/z9v3/8/b9//L1/P/x9fz/8fT8//H0+//w9Pv/8PT7//D0+//v8/v/9/n9//f4/f/3+Pz/9/j8//f5/f/3+fz/+Pn9//j5/f/4+f3/+Pn8//j6/f/5+v3/+fr9//n6/f/6+/3/+vv9//r7/f/7+/3/+/v9//v8/f/7/P3//f39//7+/v/5+fv/5ebw/8TF3/+hpMz/hIq7/3B4r/9lb6r/Ym2q/2Juq/9ib63/Y3Gv/2Nysf9jc7L/YnOy/2Jzsv9idbX/Y3e3/2V9u/9kiMT/YJrU/2Gu5f9hue7/Xr3x/1y98P9dwfL/X8f2/2DK9/9gy/f/Xcv2/1zN9/9c0fj/XNP6/1zW+/9d2fv/XNr7/1zc/P9e3/z/XeH8/17i/P9e4/z/XeP8/13i/P9c4Pz/Wt77/1ve+/9g3fz/b+D8/4rm/P+t7P3/0fP9/+/5/P/9/f3//v39//v8/f/7+/3/+/v9//v7/f/6+/3/+vv9//n6/f/5+v3/+fr9//n6/P/5+v3/+fr9//j5/f/4+f3/+Pn9//j5/P/4+f3/+Pn9//j5/f/4+f3/+Pn9//j5/f/4+f3/9/n9//f5/f/3+f3/9/n9//f5/f/3+P3/9/j9//f4/f/3+P3/9/j8//f4/f/2+Pz/9vj9//f4/f/3+Pz/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/n9//f5/f/3+f3/9/n9//j5/f/6+f3/+vr9/+z6/f/N+P3/o/X9/3vy/f9b8P3/Se/9/z7u/f847f3/Pe79/0nu/f9Z7fz/de/8/53z/f/H9/3/6Pr9//n7/f/7+v3/+Pr9//f5/f/3+f3/9/n9//b4/f/1+P3/9fj9//T3/P/09/z/9Pb8//P2/P/z9vz/8vX8//H1/P/x9Pz/8fT7//D0+//w9Pv/8PT7/+/z+//3+f3/9/j9//f4/f/3+P3/9/j9//f5/f/3+f3/+Pn9//j5/P/4+fz/+fr9//n6/f/5+v3/+fr9//r7/f/6+/3/+/v9//v7/f/7/P3//f3+//7+/v/o6fH/rrDP/2htpv81PIz/GSSA/wwaev8IF3f/Bhd3/wYZef8GGnv/Bhx+/wUegP8FIIP/BCGE/wMihv8DI4j/AiSJ/wImi/8CKI3/ASmO/wErkP8BMJb/ADue/wBLq/8AacL/AI7g/wCm8f8ArPT/AK70/wCx9P8Atfb/ALn5/wC9+v8AwPv/AMT8/wDH/f8Ayvz/AMz9/wDQ/f8A0v3/ANT9/wDV/f8A1P3/ANP9/wDQ/f8Azv3/AMv9/wDJ/f8AyP3/A8f8/wrG/P8ax/z/RdD8/43h/f/T8v3/+Pv9//39/f/7/P3/+/v9//v7/f/6+/3/+vv9//r7/f/5+v3/+fr8//n6/P/4+v3/+Pn8//j5/P/4+fz/+Pn9//j5/f/4+fz/+Pn9//j5/f/4+f3/9/n9//f5/f/3+f3/9/n9//f5/f/3+f3/9/n9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/3+Pz/9/j9//f4/f/3+P3/9/j9//f5/f/3+f3/9/n9//j5/f/5+f3/8fn9/8f3/f+D8/3/Q+79/xzs/f8I6v3/Aen9/wDq/f8A6v3/Aer9/wHp/f8A6f3/AOf9/wDm/f8A5f3/Bub9/xjo/f856vz/ce79/7X1/f/o+f3/+vr9//n6/f/3+f3/9vn9//b4/f/1+Pz/9ff8//T3/f/09/z/8/b8//P2/P/y9vz/8vX8//H1/P/x9Pv/8fT7//D0+//w9Pv/7/P7//f5/f/3+f3/9/j9//f4/f/3+P3/9/n9//f5/f/4+fz/+Pn8//j5/P/5+v3/+fr9//n6/f/5+v3/+vv9//r7/f/7+/3//P39//3+/v/j5/L/mZzG/0FHkf8RGnX/BhFv/wcTcf8JF3T/Chl2/woad/8KHHr/CR18/wkefv8JIID/CCKC/wgjhP8IJIX/ByWI/wYniv8GKIv/BimN/wUrjv8ELZD/BC6R/wQwk/8EMZP/AzGT/wM0lv8CRab/AXDK/wGg6f8BtPX/Abf3/wK8+v8Dv/v/AsL8/wHG/f8Byv3/Asz9/wLP/f8C0f3/AtP9/wHV/f8B1f3/AtX9/wHU/f8C0v3/As/9/wHN/f8Cyv3/A8j9/wPG/f8DxP3/AcH9/wC+/P8AvPz/BLv8/yC++v9x0/r/1vH8//39/f/8/P3/+vv9//r7/f/6+/3/+fv9//n6/f/5+v3/+fr9//j5/P/4+fz/+Pn9//j5/P/4+fz/+Pn9//j5/f/4+f3/+Pn9//f5/f/3+f3/9/n9//f5/f/3+P3/9/n9//f4/f/3+P3/9/j9//f4/f/3+P3/9vj9//f4/f/3+P3/9/j9//f4/f/2+P3/9vj8//b4/P/2+P3/9vj9//f5/f/3+f3/9/n9//f5/f/6+v3/8/r9/7z0/P9e7fz/Gun9/wPo/f8B6P3/BOn9/wXp/f8E6f3/BOn9/wXp/f8E6v3/BOn9/wTo/f8E5/3/BOb9/wTl/f8E5f3/A+X9/wHk/f8A4/3/DuT9/0Dn/f+b8P3/5fj9//v7/f/3+f3/9vn9//b4/f/1+P3/9ff9//T3/P/09vz/8/b8//L1/P/y9fz/8fX8//H0+//w9Pv/8PT7//D0+//v9Pv/9vn9//f5/f/3+P3/9/j9//f4/f/3+P3/9/n9//j5/f/4+f3/+Pn9//n6/f/5+v3/+fr9//r6/f/6+/3/+/z9//39/f/p7/n/l67a/zdJmP8NFXL/CBJw/woUcf8KFXL/ChZz/woXdP8KGXb/Cht5/woce/8KHn3/CR9//wkhgf8IIoL/CCOE/wgkhv8IJoj/ByiK/wcpjP8GKo7/BSyP/wUtkf8EL5L/BDCT/wQylP8ENJb/AzWZ/wM1mv8CNpv/AU2r/wGQ2f8Bvfr/A8P8/wLE/P8Cx/3/Asv9/wLO/f8C0P3/AtP9/wLU/f8C1v3/AtX9/wLV/f8C1P3/AtL9/wLQ/f8Czf3/Asr9/wPI/f8Dxf3/A8P9/wLB/f8Cvvz/A7z8/wO6+/8Ct/n/ALP4/wGx+P8ouPj/k9j5/+/4/P/9/f3/+/v9//r7/f/6+/3/+fr9//n6/f/5+vz/+Pn8//j6/P/4+fz/+Pn8//j5/f/4+fz/+Pn9//j5/f/4+f3/9/n9//f5/f/3+f3/9/n9//f4/f/3+P3/9/j9//f4/f/3+P3/9vj9//f4/f/2+P3/9vj9//b4/f/2+P3/9vj9//b4/f/2+Pz/9vj8//b4/f/3+P3/9/n9//j5/f/4+f3/+fr9/9L2/f9q7P3/FuT8/wDj/P8C5f3/BOb9/wXn/f8F5/3/Bej9/wXo/f8F6P3/Ben9/wXp/f8F6f3/BOj9/wTn/f8E5v3/BeX9/wXl/f8E5P3/A+T9/wPj/f8C4f3/AN/9/wje/f894/3/p/D9/+/5/f/5+v3/9vn9//b4/f/1+P3/9Pf8//T3/P/z9vz/8vX8//L1/P/x9fz/8fX7//H0+//w9Pv/8PT7/+/0+//2+P3/9vj9//b4/f/3+P3/9/j9//f4/f/3+P3/+Pn9//j5/f/4+v3/+fr9//n6/f/5+v3/+fr9//z8/f/5+vz/tsrq/0Ntvf8LI4P/BxBu/woTb/8LFXD/CxZy/wsXcv8LF3P/Cxh0/wsZdv8LG3n/Ch18/woefv8KIID/CSGB/wkigv8JI4T/CCWH/wgmif8HKIv/ByqN/wYrj/8GLZD/BS6S/wQwlP8EMZT/AzOW/wM1mP8DNpv/Azea/wI3mv8CN5v/AUOm/wKD0v8Bwvn/Acr9/wLM/f8C0P3/AtL9/wLU/f8C1f3/Atb9/wPW/f8C1f3/A9T9/wPS/f8D0P3/A879/wPK/f8Dx/3/A8X9/wPC/f8CwP3/Ar78/wK7+/8Cufr/Arb5/wKz9/8CsPf/Aq31/wCo8v8Ip/H/XcX2/9zx/P/9/f3/+vv9//r7/f/6+/3/+fr9//j6/f/5+vz/+fr8//j5/P/4+fz/+Pn9//j5/f/4+f3/+Pn9//f5/f/3+f3/9/n9//f5/f/3+P3/9/j9//f4/f/3+P3/9/j9//f4/f/2+P3/9vj9//b4/f/2+P3/9vj9//f4/f/2+P3/9vj8//b4/P/3+Pz/9vj9//f4/f/3+f3/+fr9//L5/f+f8f3/KeT9/wHg/f8D4f3/A+L9/wTk/f8E5f3/Beb9/wXm/f8F5v3/Buf9/wbn/f8F5/3/Bej9/wXo/f8F6P3/Bef9/wXm/f8F5v3/BeX9/wTk/f8E5P3/BOP9/wTh/f8E4P3/BN79/wHc/f8N2/3/XuX9/8/1/f/4+v3/9vn9//X4/f/09/z/9Pf8//P2/P/z9vz/8vX8//L1/P/x9fz/8fT7//D0+//w8/v/7/P7//b4/P/2+P3/9vj9//f4/f/3+P3/9/j9//f4/f/3+f3/+Pn9//j5/f/5+v3/+fr9//n6/f/8/P3/6e74/3+i3P8WUbf/Ax2B/wkRbf8KE27/CxRw/wsVcf8MFnL/DBdz/wsYdP8LGnb/Cxt4/wscev8KHX3/Ch9//woggP8JIoL/CSKD/wkkhf8IJYj/CCeK/wgpjP8HK47/By2Q/wYukf8FL5P/BTGV/wQzlv8DNJj/AzWZ/wM2mv8CN5v/Ajic/wI6nv8CO6H/AUCm/wB8zP8AyPn/AdL9/wHT/f8C1f3/A9b9/wPW/f8D1v3/AtX9/wPT/f8D0v3/A8/9/wTN/f8Dy/3/A8f9/wTE/f8Dwv3/A7/8/wK9/P8Cuvv/Arj6/wK1+P8Csvf/ArD2/wKs9P8CqfL/AaXw/wGj8P8AoO//PbPy/83q+v/+/f3/+/v9//r7/f/5+v3/+fr9//j6/f/4+fz/+Pn8//j5/P/4+f3/+Pn9//j5/f/3+f3/9/n9//f5/f/3+f3/9/j9//f4/f/3+P3/9/j9//b4/P/2+P3/9vj8//b4/P/2+Pz/9vj8//b4/P/2+P3/9vj8//b4/f/2+P3/9vj9//f4/f/3+Pz/9/n9//r6/f/n9/3/dOn8/w7e/P8A3v3/A9/9/wPg/f8D4v3/BOP9/wTk/f8E5f3/BeX9/wXl/v8G5f3/Bub9/wbm/f8F5v3/Bef+/wXn/f8F5/3/Bub9/wXm/f8F5f3/BOT9/wTk/f8E4/3/BeL9/wXg/f8E3v3/BNz9/wLa/f8C1/3/K9v9/6bt/f/z+f3/9vn9//X4/f/09/z/8/b8//P2/P/y9vz/8vX8//H1/P/x9Pv/8PT7//D0+//v8/v/9vj8//b4/f/2+Pz/9vj8//f4/f/3+P3/9/j9//j5/f/4+f3/+Pn9//j6/f/5+v7//Pz+/9Xh8/9Sg9H/BEq3/wMlif8JEm//ChNu/wsUb/8LFXH/DBZy/wwXc/8MGHT/DBl2/wwbeP8MHHr/Cx18/wsefv8KH3//CiGB/wkigv8JI4T/CSWH/wgmif8IKIv/CCqN/wcskP8HLpH/Bi+T/wUxlf8EMpb/BDSY/wM1mv8DNpv/Ajeb/wI4nf8COp//ATuh/wE8of8BPKL/AECl/wB/yv8Azvj/Adf9/wLX/f8D1v3/A9b9/wPV/f8D0/3/A9H9/wPP/f8Dzf3/BMr9/wTI/f8DxP3/A8H9/wO//f8CvPz/Arn6/wK2+f8CtPj/ArL3/wKv9v8CrPT/Aqjy/wKl8P8Bou//AaDu/wCd7P8AmOv/Navu/83p+f/9/f3/+vv9//n6/f/5+v3/+Pn8//j5/P/4+fz/+Pn9//j5/f/4+f3/+Pn9//f5/f/3+f3/9/j9//f5/f/3+f3/9/j9//b4/f/2+Pz/9vj8//b4/f/29/z/9vf8//b4/P/2+Pz/9vf8//b3/P/29/z/9vj8//f4/P/3+P3/9/j9//f5/f/6+f3/3vb9/1jj/f8F2fz/Atr9/wPc/f8D3f3/A9/9/wTh/f8E4v3/BeP9/wXj/f8F5P3/BeT9/wXl/f8G5f3/Bub9/wXm/f8F5/7/Bef9/wXn/f8F5/3/Beb9/wXm/f8E5f3/BeT9/wXj/f8G4/3/BeH9/wTg/f8E3v3/A9v9/wPY/f8B1P3/FNT9/4fn/f/v+P3/9vn9//T3/f/z9vz/8/b8//P2/P/y9fz/8fX8//D0+//w9Pv/8PT7/+/0+//2+Pz/9vj8//b4/P/2+Pz/9/j9//f4/f/3+f3/9/n9//j5/f/4+f3/+Pr9//v8/v/E1e//N3LL/wBNvv8BNp7/BxJt/woSbf8LE27/CxRw/wwVcf8MFnL/DBdz/wwZdf8NGnf/DRt5/wwde/8MHn3/Cx9+/wsggP8KIYH/CiOD/wkkhv8JJYj/CCeK/wcojP8HK4//By2R/wcuk/8FMJX/BDKW/wQzmP8ENJr/BDab/wM4nP8COJ3/Ajmf/wE7of8BPKL/AT2i/wE9of8APKD/AD+i/wCQ0v8B2P3/Atf9/wLV/f8D1P3/A9L9/wLQ/f8Czv3/Asz9/wPK/f8Ex/3/A8T9/wPB/f8Cvvz/Arv8/wK4+v8Ctvn/ArP4/wKx9/8Crvb/Aqv0/wKo8v8CpfD/AaLv/wGf7v8BnOz/AZrr/wCY6v8Ak+f/Pars/9rt+v/9/f3/+vv9//n6/f/4+vz/+Pn8//j5/P/4+fz/+Pn9//j5/f/3+f3/9/n9//f5/f/3+f3/9/n9//f5/f/3+P3/9vj8//b3/P/3+Pz/9vf8//b4/P/2+P3/9vj9//b4/P/2+Pz/9vf8//b3/P/2+Pz/9/j9//f4/f/3+f3/+vr9/9/2/f9R4f3/Atb9/wLX/f8C2f3/A9v9/wPc/f8E3v3/BN/9/wTg/f8F4f3/BeP9/wXj/f8F5P3/BeT9/wXl/f8F5f3/Beb9/wXm/f8F5/3/Bef9/wXm/f8F5v3/Beb9/wXl/f8F5f3/BeT9/wbj/f8F4v3/BOH9/wTf/f8E3P3/BNj9/wTV/f8D0v3/DNH8/3nj/f/r9/3/9vj9//T3/P/z9/z/8vb8//L1/P/x9fv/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AInc/wCL3f8Bjd//AY/g/wKQ4P8CkeH/ApLi/wGU4v8BleP/AZXj/wGW5P8CmOT/Apnl/wKa5v8Bm+b/Apvm/wKc5v8CnOf/Ap3n/wKe6P8Cn+n/AqDp/wKh6f8Coen/AqHp/wKi6f8Coun/AqLp/wKi6P8Coun/A6Lo/wOi6f8Coun/AqLo/wKi6P8Bo+n/Fqzs/7Tj+P/5+v3/9ff8//T3/P/09/z/9Pb8//T2/P/z9vz/8/b8//P2/P/y9fz/8vX8//L1+//z9vz/9vn9/+vw+v+ktd3/QWW1/wk+ov8AOaL/AD6o/wFCrf8BRLD/AUax/wBHsf8ASLP/AUu2/wFNuf8ATrr/AE+7/wBRvf8AUr//AVTB/xlkyP9nmN3/y9z0//n6/f/4+v3/9vn9//b4/P/2+P3/9fj8//X3/P/19/z/9Pf8//T2/P/z9vz/8/b8//L1/P/y9fz/8vX8//L1/P/x9fz/8PT7//D0+//w9Pv/8fX7/+Lt+f8zktr/AHnR/wF80v8CfdL/AX3S/wJ+0/8Cf9P/An/T/wF/1P8Bf9P/AX/T/wF/1P8Cf9P/An/T/wJ/0/8CgNT/AoDU/wKA1P8CgNT/AoDU/wKA1f8Cf9T/An/U/wF+0/8BfdL/AXzS/wF70f8AetD/BHvR/6LN7v/09/3/7/T8//H0/P/y9fz/8/b8//T2/P/09vz/9Pb8//T2/P/09/z/9Pf8//X3/P/19/z/9ff8//X3/P/19/z/9vf8//b4/P/2+Pz/9vj8//b4/f/2+P3/9vj9//b4/f/2+P3/9vj9//b4/f/2+P3/9vj9//b4/P/19/z/9ff8//b3/P/2+P3/+Pr9//D1/P+Wy+//IJTg/wCI3f8Ai97/AY3f/wGP3/8BkOD/ApHg/wKS4f8Ck+L/AZXj/wKW4/8Bl+T/AZjk/wKZ5f8Cm+b/Apzn/wKd5/8Cnef/Ap7n/wKe6P8Cn+j/AqDp/wGh6v8Cour/AqPq/wKj6v8CpOr/AqTq/wKk6v8CpOr/AqTq/wKk6v8DpOn/A6Tp/wKj6f8Co+n/AqPp/wOl6f8Aper/Q7vw/+Py+//2+P3/9ff8//X3/P/09vz/8/b8//P2/P/z9vz/8/b8//P2/P/y9fz/8vX8//L1/P/z9vz/8/b8//X3/f/k6fb/qLje/15+w/8nV7T/CkWs/wA/qP8AP6r/AEGr/wBDrv8ARrL/AEe0/wBIs/8CTLf/Elm//zl1y/98pN7/yNny//T3/f/5+v7/9/n9//b4/f/2+P3/9vj9//X4/P/19/z/9ff8//T3/P/09/z/8/b8//P2/P/y9fz/8vX8//L1/P/x9fz/8fX8//D1+//w9Pv/8PP7//Dz+//x9Pv/4u36/zOU3P8Ae9L/AX3T/wJ+0/8CgNT/AoDV/wKB1f8CgdX/AYHV/wGB1f8BgtX/AYLV/wKC1f8CgtX/AoLV/wKC1f8Cg9X/AoPV/wKD1f8Cg9b/AoLW/wKC1f8CgdX/AoHU/wJ/0/8BftP/AX7T/wB90v8EftP/os7v//T2/f/u8/z/8fT7//L1/P/z9vz/8/b8//T2/P/09vz/9Pb8//X3/P/19/z/9ff8//X3/P/19/z/9ff8//X3/P/2+Pz/9vj9//b4/f/2+P3/9vj9//b4/f/2+P3/9vj9//b4/f/2+P3/9vj9//b4/f/2+Pz/9vj8//b3/P/29/z/9vj8//b4/P/1+P3/9vj9//f5/f/G4vf/SKrn/wON3/8Ajt//AJDg/wGR4P8BkuH/AZTi/wGV4v8CluP/AZfk/wKY5f8Cmub/Apvm/wKc5v8Cnef/Ap7o/wKf6P8CoOj/AqHp/wKh6v8Cour/AaPq/wKk6v8Cpev/AqXs/wKm7P8Cpuv/Aqbr/wOm6/8Dp+v/A6fr/wKm6/8Dpur/AqXq/wKl6v8Cper/AqXq/wGl6/8Fpev/ktX1//j5/f/2+P3/9fj8//T3/P/09vz/9Pb8//T2/P/z9vz/8/b8//P2/P/z9vz/8vb8//P2/P/y9fz/8vX8//P2/f/3+f7/8vX8/9ng8/+vwOT/hZ/U/2aIyv9Se8X/SXfE/0t6x/9ahs3/cJbV/5Wx4f/B0u//5ez5//b4/f/5+v7/9/j9//b4/f/2+P3/9vj9//X3/f/19/3/9ff8//X3/P/09/z/9Pb8//P2/P/z9vz/8/X8//L1/P/y9fz/8fX8//H0+//x9Pv/8PT7//D0+//w8/v/8PP6//H0+//i7fr/M5Xd/wB90/8Bf9T/AoDU/wKC1f8Bg9b/AoPW/wKD1v8BhNb/AYTX/wGF2P8Bhdf/AoXX/wKF1/8Chdf/AoXX/wKG1/8Chdf/AoXX/wKF1/8ChNf/AoTW/wKE1v8Cg9b/AoLV/wKB1P8BgNT/AYDU/wSB1f+iz+//9Pb9/+7z/P/y9Pv/8vX8//P1/P/z9vz/9Pb8//T2/P/09vz/9ff8//X3/P/19/z/9ff8//X3/P/1+Pz/9vj8//b4/f/2+P3/9vj8//b4/f/2+P3/9vj9//f4/f/2+Pz/9vj9//b4/f/2+P3/9vj8//b4/P/2+Pz/9vj8//b3/P/19/z/9ff8//X3/P/2+Pz/9vj9//n6/f/j8Pv/eL/s/xGV4P8AkeH/AJPi/wGU4/8BleP/AZbj/wGX5P8BmOT/Aprl/wKb5v8Cnef/Ap7n/wKf5/8CoOj/AqHp/wGi6f8Bo+r/AqTq/wKk6/8Cpev/Aqbr/wKn7P8Cp+z/Aqjs/wKo7P8CqOz/A6js/wOp7P8Dqe3/Aqns/wOo7P8CqOv/Aqfr/wKn6/8Cpuv/Aabr/wCk6v81tu7/4fP8//n6/f/2+Pz/9ff8//X3/P/09/z/9Pf8//P2/P/z9vz/8/b8//P2/P/y9fz/8vX8//L1/P/z9vz/8/b8//P2/P/09/z/9Pj9//X5/f/2+f3/9Pf8//H0+//v8/v/7/P7//L1/P/3+f3/+vz+//n7/v/2+P3/9ff9//b4/f/2+P3/9fj9//X3/f/1+P3/9fj9//X3/f/09/z/9Pf8//T2/f/09vz/8/b8//P2/P/z9fz/8vX8//H0/P/x9Pv/8PT7//D0+//w9Pv/8PP7//Dz+v/w9Pr/8fT7/+Lu+v8zl93/AH/V/wGC1v8Bg9b/AYPW/wGE1v8Bhtf/AYbY/wGH2P8Bh9n/AYjZ/wGH2f8Bh9j/AYjZ/wKI2f8CiNn/AonZ/wKI2f8CiNj/AofY/wKH2P8Chtj/AobX/wGF1/8Bhdf/AYTW/wGD1f8AgtX/BIPW/6LP7//z9v3/7vP8//L1+//y9fz/8/X8//P2/P/z9vz/9Pb8//T2/P/19/z/9ff8//X3/P/19/z/9ff8//b4/P/2+P3/9vj9//b4/P/3+Pz/9/j9//f4/f/2+P3/9/j9//b4/f/2+P3/9vj9//b4/f/2+Pz/9vj8//b4/f/2+Pz/9ff8//X3/P/19/z/9vj8//X4/P/19/z/9ff8//b4/f/z9/3/qtn0/zCm5/8Ak+P/AJTj/wGW4/8CmOT/Apnl/wKa5f8CnOb/Ap3n/wKf6P8CoOj/AqDo/wKi6f8Co+r/AqTr/wGl6/8Cpev/Aqbs/wKn7P8CqOz/Aqjs/wKp7f8Cqe3/Aqnt/wKq7f8Dqu3/A6rt/wOr7v8Cq+7/Aqrt/wKq7f8Cqe3/Aqjs/wKo7P8Cp+v/Aafq/weo7P+e3Pb/+vv9//b4/f/1+P3/9fj9//X3/P/19/3/9Pb8//P2/P/z9vz/8/b8//P1/P/y9fz/8/b8//P2/P/z9vz/8/b8//P2/P/z9vz/8/b8//P2/P/09/3/9ff9//X3/f/19/3/9ff9//X4/f/2+P3/9fj9//X3/f/19/3/9fj9//X4/f/1+P3/9ff9//X3/f/19/3/9ff8//T3/P/09vz/9Pb9//T2/f/z9vz/8vX8//L1/P/y9fz/8fX8//H0+//w9Pv/8PT7//Dz+//w8/r/8PP6/+/0+//x9Pv/4u76/zOZ3/8Agtf/AYTX/wGF1/8Bhtj/AYfY/wGI2f8Bidn/AYna/wGJ2v8Bitr/AYra/wGK2/8Bi9v/Aovb/wKL2/8Ci9r/Aova/wKK2v8Cidr/Aona/wKI2f8CiNn/AYfY/wGH2P8Bhtj/AYXX/wCE1v8Ehdf/otDw//P2/f/u9Pz/8vX8//L1/P/y9fz/8/X8//P1/P/z9vz/9Pb8//T3/P/19/z/9ff8//X3/P/1+Pz/9vj8//b4/P/2+Pz/9vj8//b4/P/3+P3/9/j9//b4/f/2+P3/9/j9//b4/f/2+P3/9vj8//b4/P/2+P3/9vj8//b4/P/19/z/9ff8//b4/P/2+Pz/9ff8//X3/P/19/z/9ff8//b4/f/4+f3/0un5/1i36/8HmOP/AJfl/wGZ5f8Cmub/Apzn/wKd5/8Cn+f/AqDo/wKh6f8Coun/AqPq/wKl6/8Cpuv/Aqfs/wKn7P8CqOz/Aqnt/wKq7f8Cqu3/Aqvt/wKr7v8CrO7/A6zu/wOs7v8DrO7/A63v/wOt7/8CrO7/Aqzu/wKr7v8Cq+3/Aqrs/wKp7P8Cqez/AKfs/0q/8P/t9vz/9/n9//b4/f/1+P3/9ff9//X3/f/09/z/9Pb8//P2/P/z9vz/8/b8//P2/P/z9vz/8/b8//T2/P/z9vz/8/b8//P2/P/z9vz/9Pb8//T3/P/09/z/9Pb8//T3/P/19/z/9ff9//X3/P/09/z/9ff8//X3/f/19/z/9fj9//X3/f/19/3/9ff8//T3/P/09/z/9Pb8//T2/P/09v3/8/b9//P2/P/y9fz/8vX8//L1/P/x9fz/8fT7//H0+//w9Pv/8PP7//Dz+v/w8/r/7/P6//D0+//h7vr/M5vh/wCE2P8Bhtj/AYfY/wGI2f8Bidr/AYra/wGK2v8Bi9v/AYzb/wGM2/8BjNz/AY3d/wGO3f8Bjdz/Ao3c/wKN3P8Cjdz/Ao3c/wKM2/8Ci9v/Aova/wKK2v8Bitr/AonZ/wKJ2f8BiNn/AYfY/wSI2P+i0fD/9Pb9/+70/P/y9fz/8vX8//P2/P/z9fz/8/X8//T2/P/09vz/9Pf8//X3/P/19/z/9ff8//X3/P/2+Pz/9vj8//b4/P/2+Pz/9vj9//f4/P/3+Pz/9/j8//f4/f/3+P3/9/j9//f4/P/2+P3/9vj9//b4/f/2+Pz/9vj8//b4/P/2+Pz/9vj8//b3/P/19/z/9ff8//X3/P/09/z/9Pf8//T3/f/2+P3/6vP8/47O8v8aouj/AJnl/wCb5v8Bnuj/AZ/o/wGh6P8Couj/AqPp/wKk6v8Cpev/Aqbr/wKn7P8CqOz/Aqnt/wKq7f8Cq+3/Aqzu/wKt7/8Cre7/Aq3v/wKu7/8Dru//A67v/wOu7/8Dr+//A6/w/wOv7/8Dru//Aq7v/wKt7v8CrO7/Aazu/wKq7f8AqOz/FK7t/8Pn+P/6+v3/9vn9//b4/f/2+P3/9ff9//X3/f/09/z/9Pb8//P2/P/z9vz/8/b8//P2/P/09vz/9Pb8//P2/P/z9vz/8/b8//T3/P/09/z/9Pf8//T3/P/09/z/9Pf8//X3/P/19/z/9Pf8//T3/P/19/3/9fj9//X3/P/19/3/9ff9//X3/P/09/z/9Pb8//T2/P/09/z/9Pb9//T2/P/z9vz/8/b9//P2/P/y9fz/8vX8//H1/P/x9Pv/8PT7//D0+//w8/v/8PP6//Dz+v/v9Pr/8PX7/+Hu+v8yneH/AIfZ/wKJ2v8Citr/Aovb/wGM2/8Bjdz/AY3c/wKN3P8Cjt3/AY/d/wGQ3v8BkN7/AZDd/wKQ3f8CkN7/ApDd/wKP3f8Cj93/Ao7d/wKN3P8Cjdz/Ao3c/wKM2/8CjNv/Aova/wKL2v8Bitr/BIra/6PS8f/09/3/7vT8//L1+//y9fz/8vb8//P1/P/z9vz/9Pb8//T3/P/09/z/9ff8//X3/P/19/z/9fj8//b4/P/2+P3/9vj9//f4/f/3+P3/9/j8//f4/P/3+Pz/9/n9//f5/f/2+P3/9/j9//f4/f/2+P3/9vj9//b4/P/2+P3/9fj9//b4/f/19/z/9ff8//b4/P/19/z/9ff8//T3/P/09/z/9Pf8//T3/P/3+P3/9/n9/7jg9/86r+v/AZ3o/wCf6f8Boej/AaLp/wGj6v8CpOr/Aqbr/wKn6/8CqOz/Aqns/wKp7f8Cqu3/Aqzu/wKt7v8Cru//Aq/w/wKv8P8DsPD/A7Dw/wOx8f8DsfH/A7Dw/wSx8P8DsfD/A7Hx/wOx8f8DsPD/ArDv/wKv7/8Cre7/Aqvu/wGr7f8Ap+v/htLz//v7/f/3+f3/9vj9//b4/f/19/3/9ff8//T3/f/09/z/9Pb8//T2/P/09/3/9Pf9//T2/P/09vz/8/b8//P2/P/09vz/9Pf8//T3/P/09/3/9Pf8//T3/P/19/z/9ff8//X3/P/09/z/9Pf8//X3/P/19/3/9Pf9//T3/P/19/z/9ff8//T3/P/09vz/9Pb8//T2/P/09v3/9Pb9//P2/f/z9v3/8vX8//L1/P/y9fz/8vX8//H0+//w9Pv/8PT7//Dz+v/w8/r/7/P6/+/z+v/w9Pv/4e76/zOe4v8Aidv/Aozc/wKN2/8Cjtz/AY/d/wKP3f8CkN3/ApDd/wKR3v8Ckt//ApPg/wKT3/8Ck9//ApPf/wKS3/8Ckt//ApHe/wKR3v8CkN7/ApDe/wKQ3v8CkN3/Ao/d/wKP3P8Cjtz/Ao7c/wGN2/8Ejdv/o9Py//T3/f/u9Pz/8fX7//L1/P/y9fz/8/b8//P2/P/09vz/9Pb8//T2/P/09/z/9ff8//X3/P/2+Pz/9vj9//b4/f/2+P3/9/j9//f4/f/3+P3/9/j8//f5/P/3+f3/9/j9//f4/f/3+P3/9/j9//b4/f/2+Pz/9vj8//b4/f/2+Pz/9vj8//b4/P/2+Pz/9fj8//X3/P/09/z/9ff8//X3/P/09/z/9Pf8//X3/P/09/z/9/j9/9vu+/9oxfL/C6Pp/wCg6P8Bo+r/AqXs/wKm7P8Cp+v/Aqjs/wKp7f8Cqu3/A6vt/wKt7v8Cru//Aq/w/wKw8P8CsfH/A7Lx/wOy8f8Ds/H/A7Py/wOz8v8Ds/L/BLPy/wSz8v8Ds/L/A7Ty/wOz8v8DsvH/A7Hw/wKv8P8Cre//Aazt/wCo7P9PwvH/8vn9//j6/f/3+f3/9vj9//X4/f/19/3/9ff9//T3/f/09/3/9Pb8//T3/f/09vz/9Pb8//T2/P/09vz/9Pb8//T2/P/09vz/9Pf8//T3/f/09/z/9Pf8//X3/f/09/z/9Pf8//T2/P/09/z/9Pf8//T3/f/19/z/9Pf8//T2/P/09/z/9Pb8//T2/P/09v3/9Pb8//T2/f/09v3/8/b9//L2/f/y9vz/8vb8//L1/P/y9fz/8fT7//D0+//w9Pv/8PT7//Dz+v/v8/r/7/P6//D0+//h7/r/M6Hk/wCM3P8Cj93/ApDd/wKR3v8Ckd//ApLf/wKT3/8Ck9//ApTf/wKV4f8CluH/Apbh/wKW4f8CleH/ApXh/wKU4P8ClOD/ApTh/wKU4P8ClOD/ApPg/wKT3/8Ckt//ApLf/wKR3v8CkN3/AY/c/wSP3f+i1PP/8/f9/+70/P/x9fv/8vX7//L1/P/z9vz/8/b8//T2/P/09vz/9Pb8//T3/P/19/z/9ff8//b4/P/2+P3/9vj9//b4/P/3+fz/9/n9//f5/f/3+fz/9/n8//f5/f/3+Pz/9/j8//f5/f/3+P3/9/j9//f4/f/2+P3/9vj9//b4/P/2+Pz/9vj9//b4/f/2+Pz/9fj9//b4/P/1+Pz/9ff8//X3/P/19/z/9ff8//T2/P/09/z/+Pr9//D2/f+X1fT/IKvr/wCj6/8CqOz/Aqjs/wKp7P8Cqu3/Aqvu/wKt7v8Dre//Aq/w/wKw8f8CsvH/ArPy/wK08v8DtPL/A7Xz/wO18/8DtfP/A7Xz/wO18/8DtvP/A7bz/wO28/8DtvP/A7bz/wO08v8Ds/H/ArHx/wKv7/8Bre7/AKzu/ym48v/f8/z/+fv9//f5/f/2+P3/9vj9//X4/f/19/3/9ff9//X3/f/09v3/9Pb8//T2/P/09vz/9Pb8//T2/P/09vz/9Pf8//T3/P/09/z/9Pf8//T3/P/09/z/9Pf8//T3/P/09vz/9Pb8//T3/P/09/z/9Pf8//T3/P/09vz/9Pb8//T2/P/09v3/9Pb9//T2/P/09v3/9Pb9//T2/P/z9v3/8/b9//L2/P/y9vz/8vX8//L1/P/x9Pv/8PT7//D0+//w9Pv/8PP6/+/z+v/v8/r/8PT7/+Lv+v8zo+X/AI7e/wKR3v8Ckt//ApPf/wKU4P8CleD/Apbh/wKW4f8Cl+L/Apji/wKZ4v8CmeP/Apjj/wKY4/8Cl+L/Apfi/wKX4/8CmOL/A5ji/wKY4v8Cl+H/Apbh/wKW4P8CleD/ApTf/wKT3v8Bkd7/BJLf/6LV8//z9/3/7vT8//H1+//y9fv/8vX8//P2/P/z9vz/9Pb8//T2/P/09/z/9ff8//X3/P/1+Pz/9vj9//f5/f/3+f3/+fr9//v7/f/6+/3/+vv9//v7/f/7/P3/+vv9//r7/f/6+/3/+vv9//r7/v/6+/7/+vv+//r7/v/6+/7/+vv9//r7/v/5+/7/+fv+//n6/v/5+v7/+fv+//j6/v/3+v3/+Pr9//j6/v/4+v3/9/r9//j6/v/4+v3/9/n+//j6/v/G6vr/TsH0/was7v8Bquz/Aqvt/wKt7/8Cru//A6/w/wOw8P8CsfH/A7Px/wOz8v8CtfP/Arbz/wO39P8DuPT/A7j0/wO49P8DuPT/A7j0/wO49P8EuPX/A7n1/wO49f8EuPT/BLfz/wS18v8Ds/H/ArHw/wKv7/8Bre7/E7Hv/8bq+v/7+/3/9/n9//b5/f/2+P3/9vj9//X4/f/19/3/9ff9//T3/f/09vz/9Pb8//T2/P/09vz/9Pb8//T2/P/09/z/9Pb8//T2/P/09vz/9Pf8//T3/P/09/z/9Pf8//T3/P/09vz/9Pb8//T2/P/09vz/9Pb8//T2/P/09vz/9Pb8//T2/f/09/3/9Pb9//T2/f/09vz/9Pb9//P2/P/z9v3/8/b9//L2/P/y9fz/8fX8//H0+//w9Pv/8PT7//D0+//w8/v/8PP7/+/z+v/w9Pv/4e76/zOk5v8Akd//ApTg/wKV4P8CluH/Apfh/wKY4f8CmOL/Apnj/wKa4/8CmuP/Apvj/wKb5P8Cm+T/A5vk/wKb4/8CmuT/Aprk/wOb5P8Dm+P/Aprj/wKa4/8CmeP/Apji/wKX4f8CluH/AZXg/wGU3/8ElOD/otXz//P3/f/u9Pz/8fT7//L1+//y9fz/8/X8//P2/P/z9vz/9Pb8//T3/P/19/z/9vj9//b4/f/4+v3/+vv9//T3/P/n7vn/2OT1/8/c8v/O3PL/ztzy/87b8f/N2vH/ztvx/87b8f/O2vD/ztrw/87a8P/O2vD/ztrw/87Z7//O2e//zdju/83Y7v/N2O7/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8/b9//P2/f/y9v3/8vb9//P2/f/z9vz/8vb8//L1/P/y9v3/8vb9//L2/f/y9fz/8vX8//L1/P/y9fz/8vX8//H1/P/x9fz/8fT8//H0/P/x9Pz/8fT8//H0/P/x9fz/8fX8//H0/P/x9Pz/8fX7//H1/P/x9fv/8fT7//H0+//x9Pv/8fT8//H1/P/x9fv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//v8/v/7/P6//Dz+//r9Pz/aOL9/wDU/f8B1f3/Atb9/wPX/f8D2P3/A9j9/wPZ/f8D2f3/BNn9/wTZ/f8E2f3/BNn9/wTZ/f8F2f3/Bdn9/wXY/f8F2P3/Bdj9/wXY/f8F1/3/Bdf9/wXX/f8D1/3/Btf9/47p/f/x9f3/7vT8/+3z/P/t8vv/7vP6/+7y+v/u8/r/7vP6//H2/P/Cz+r/JlOt/wA3oP8BPKP/ATyk/wE9pP8BPaX/AT2l/wE9pf8BPaX/AT2m/wE9pv8BPaX/AT2l/wE9pv8BPKb/ADym/wE8pf8BO6T/ATqj/wE5of8BOaD/ATie/wE3nf8BN53/ATac/wI1mv8CNJn/ATKX/wIxlv8CMJT/Ai+T/wMukv8DLZD/AyyP/wQrjv8FKoz/BSmL/wUoif8FJof/BiWF/wYkhP8GI4L/BiGB/wcgf/8HH33/CB58/wgde/8JHHr/CRt4/wkadv8JGHX/CRdz/wkWcf8JFXD/CRVu/wkUbP8IE2z/BxBs/wM7l/8Agtz/Boff/1mt5//Y6vn/+fv9//f5/f/2+f3/9vj9//b4/f/19/3/9ff8//T2/P/09vz/8/b8//P2/P/z9v3/8/b9//P2/f/z9v3/8/b8//P2/f/z9v3/8/b9//L2/P/y9vz/8/b8//L2/P/y9vz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//H1/P/x9fz/8fX8//H1/P/x9Pz/8fT7//H0+//x9Pz/8fX8//H1/P/x9fz/8fT7//H0/P/x9Pv/8fT7//H0+//x9Pv/8PT7//D0+//x9Pz/8fX8//H1/P/x9Pz/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/T7/+/z+//v8/r/7/P6//D0+//R8f3/M9/9/wDY/f8D2f3/A9n9/wPa/f8E2v3/BNv9/wTb/v8D2/3/A9v9/wTb/f8E2/3/BNv9/wXb/f8F2v3/Bdr9/wXa/f8F2v3/BNr9/wTa/f8E2v3/BNn9/wHZ/P9K4vz/3/T9/+/0/P/t8/v/7fP7/+zy+//u8/r/7vL6/+3y+v/t8vr/7vP6//L2/P+wv+L/IlCs/wA3oP8AOqH/ADqh/wA7ov8BO6L/ATui/wE7of8BO6L/ATui/wE7ov8BO6L/ATqi/wA6o/8BOqP/ADqi/wA5oP8AOJ//ADee/wE3nf8BNpz/ATab/wE1mv8BNJn/ATOX/wEylv8BMZT/AS+T/wIukv8CLZH/AiyP/wMrjv8DKoz/BCqL/wQoiv8EJ4j/BSeH/wUlhv8FJIP/BSKB/wYhgP8GIH7/Bh99/wcefP8IHXv/CBx5/wgbd/8IGnX/CBl0/wgYc/8IFnH/CBVv/wkUb/8JFG3/CBJq/wcQaf8EJYT/AG3M/xqO4f+IxPD/6/T8//n6/f/2+fz/9fj9//X4/f/1+Pz/9fj9//T3/P/09/z/8/b8//P2/P/z9vz/8/b9//P2/f/z9v3/8/b9//P2/P/z9vz/8/b8//L2/P/y9vz/8/b8//L1/P/y9fz/8vX8//L1/P/y9fz/8fX8//L1/P/y9fz/8fX8//H1/P/x9fz/8fX8//H1/P/x9fz/8fX8//H0+//x9Pv/8fT7//H0+//x9fz/8fT8//H1+//x9fv/8fT7//H0+//x9Pv/8fT7//H0+//x9fz/8PT8//D0+//x9Pz/8fX8//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/T7/+/z+//v8/r/7vP7//D0/P+08P3/Id/9/wDa/f8D2/3/A9z9/wPc/f8D3f3/A939/wPd/f8D3v3/BN79/wTd/f8E3f3/BN39/wTd/f8F3f3/BNz9/wTc/f8F3P3/BNz9/wTc/f8B2/3/KOD8/8Hy/f/w9f3/7fT8/+3z+//s8vv/7PL7/+7y+v/u8vr/7fL6/+7y+v/u8/r/8PT7//P2/f+1w+T/Llmu/wA2m/8AOJ7/ADqh/wA5oP8AOZ//ADmf/wA5n/8AOZ//ADmf/wA5n/8AOZ//ATif/wA4n/8AN57/ADad/wA2m/8ANZv/ATWa/wE0mv8BNJj/ATOX/wEylf8BMZT/ATCS/wEvkf8BLpD/AS2P/wEsjf8BKoz/AimL/wIpiv8DKIj/AyeH/wMmhv8EJYX/BCSD/wQigf8EIX7/BR99/wUee/8GHXv/Bh17/wccef8HG3f/Bxl1/wcZc/8HF3L/Bxdx/wcVb/8HFGz/CBNt/wgSbf8GD2f/Ah51/wpkv/9NoeT/vdv0//b5/f/3+f3/9vn9//X4/f/19/z/9Pf8//T3/P/09/z/9Pb8//P2/P/z9vz/8/b8//P2/P/z9vz/8/b9//P2/P/z9vz/8/b8//P2/P/z9vz/8vb8//L2/P/y9vz/8vX8//L1/P/y9fz/8fX8//H1/P/x9fz/8fX8//H1/P/x9Pz/8fT8//H0/P/y9fz/8vX8//H1/P/x9fv/8fT7//H0+//x9Pv/8fX7//H1+//x9Pv/8fT7//H1+//x9Pv/8PT7//D0+//x9Pv/8fX7//H1/P/x9fz/8PT7//D0+//w9Pz/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/T7/+/0+//v9Pv/7/P7/+/z+v/u8/r/7vP7/+/0/P+r7/3/I+D9/wDd/f8C3f3/A979/wPe/f8D3/3/A9/9/wTg/f8E4P3/Bd/9/wTf/f8F3/3/Bd/9/wXf/f8E3/3/BN/9/wXf/f8E3/3/AN/9/yXi/P+u8P3/7/X9/+70/P/t8/z/7PL7/+zy+//r8fv/7vL6/+7y+v/u8vr/7vP6/+7z+v/v8/r/8PT7//P2/P/N1u3/W3y+/w1AoP8ANZ3/ADee/wA3nf8AN53/ADed/wA3nf8AN5z/ADec/wA3nf8ANpz/ADab/wA1mv8ANJn/ADSZ/wA0mf8AM5j/ATKX/wEylf8BMZT/ADCS/wAvkP8BLpD/AS2P/wEsjf8BK4z/ASqK/wEoiP8BKIf/ASeG/wImhv8CJYX/AiSE/wMjgv8DIoD/AyF+/wMffP8EHnv/BB15/wUcef8FG3f/Bhp2/wYZdP8GGHT/Bhhz/wYWcf8HFXD/BxRt/wYSa/8EEGr/AhBs/w0vh/9Bgsf/o83x/+ry+//3+f3/9fj9//X4/f/1+P3/9Pf8//T3/P/09/3/9Pf9//P2/f/z9vz/8/b8//P2/P/z9vz/8/b8//L2/P/y9vz/8vb8//L2/P/y9vz/8/b8//L2/P/y9vz/8vb8//L2/P/y9vz/8vX8//L1/P/y9fz/8fX8//H0/P/x9Pz/8fT8//H0/P/x9Pz/8fT8//H1/P/x9fz/8fT7//H0+//x9Pv/8fT7//H0+//x9fv/8fT7//H0+//x9Pv/8fT7//H0+//w9Pv/8PT7//D0+//x9Pv/8fX7//H1+//w9Pv/8PT7//D0/P/w9Pz/8PT7//D0+//w9Pv/8PT7//D0+//v9Pv/8PT7//D0+//v9Pv/7/P6/+7z+//u8/v/7vP7/+/0/P+28P3/NuX9/wLg/f8B4P3/A+D9/wTg/f8E4f3/BOL9/wTi/f8E4v3/BOL9/wXi/f8F4f3/BeH9/wXh/f8F4f3/A+H9/wLi/f855/3/ufH8/+/0/P/t8/z/7fP8/+3z/P/s8vv/7PL7/+vx+//u8/r/7vP6/+7z+v/u8/r/7/P6/+/z+v/v8/r/7/P6//L2/P/q7/n/rr3h/1R1vf8XRqP/ATWZ/wAymP8AM5n/ADOZ/wAzmP8AM5j/ADOY/wAzl/8AMpb/ADGV/wAwlf8AMJT/AC+T/wAvk/8ALpH/AC6P/wAtjf8ALIz/ACuK/wAqiv8AKYr/ACiI/wAnhv8AJoT/ACSC/wAkgv8AI4H/ACKA/wAhgP8AIH7/AB98/wAdev8AHXn/ABt4/wEadv8BGXX/ARhz/wEWcP8CFm//AhVw/wMVcP8DFG7/AxJt/wMRbv8EEGn/DBZt/yQvgP9ac7D/p8bo/+Tw+//4+v7/9vn9//T3/P/09/z/9Pf8//T3/P/09/z/8/b8//P2/f/z9vz/8/b8//P2/P/z9vz/8vb8//L1/P/y9fz/8vX8//L1/P/y9fz/8vb8//L1/P/y9vz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8fX8//H1/P/x9fz/8fT8//H0+//x9Pv/8fT7//H0/P/x9Pz/8fX8//H0+//x9Pv/8PT7//H0+//x9Pv/8fT7//H0+//x9fv/8fT7//D0+//w9Pv/8PT7//D0+//x9Pv/8fT7//D0+//x9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7/+/0+//v8/v/7/P7/+7z+//u8/v/7vP7//D0/P/U8/3/b+v9/xjj/f8B4vz/AeL9/wLj/f8C4/3/A+T9/wTk/f8D5P3/A+T9/wTk/f8E4/3/AuP9/wLk/f8b5v3/b+39/9P0/f/w9f3/7vT8/+3z/P/s8vv/7PL8/+zy/P/s8vz/7PH7/+7z+v/u8/r/7vP6/+7z+v/u8/r/7vP6/+7z+v/v8/r/7/P7//H1+//0+P3/6u/5/8TQ6f+Oo9L/X3u9/0Jjr/80V6n/MVWo/zFVqP8xVaj/MVWo/zFUp/8xU6X/MVKl/zFSpf8xUaT/MVCj/zFQof8xUJ//MlCf/zJQn/8zUJ7/Mk6e/zJOnv8yTJv/MEqZ/zBJmP8xSZb/MUiW/zJIlv8ySJX/MkeV/zJGlP8yRZP/MkSR/zNEkP8zQ5D/M0OP/zNCjf8yQIr/Mj+I/zM+h/80P4n/ND+K/zdAiP9BSo//VV2e/3d9sP+oq83/09nr/+/1/P/4+v7/9ff9//T3/P/09/z/9Pb8//P2/P/z9vz/8/b8//P2/P/z9vz/8/b8//P2/P/y9vz/8vb8//L2/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/x9Pv/8fX8//H0+//x9Pv/8fT8//H1/P/x9fv/8fT7//H0+//x9Pv/8fT7//H0+//x9Pv/8PT7//D0+//x9Pv/8fX7//D0+//w9Pz/8PT7//D0+//w9Pv/8PT7//D0+//x9fv/8fX7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/T7/+/z+//v8/v/7vP7/+7z+//u8/v/7vP7/+/z/P/r9Pz/vvL9/2/s/f8u5/3/DOb9/wLl/f8B5f3/AeX9/wDl/f8A5f3/BOb9/w7n/f8u6fz/bu79/7/z/f/q9Pz/7/T8/+7z/P/t8/z/7PL8/+zy/P/s8vz/7PL8/+zy/P/r8fv/7vP6/+7z+v/u8/r/7vP6/+7z+v/u8/r/7vP6/+/z+v/v8/r/8PT7//D0+//x9fv/9Pf8//X4/f/y9fv/6u73/+Ln9P/h5vT/4eb0/+Hm9P/h5vT/4eb0/+Hm9P/h5vT/4eX0/+Hl8//g5PP/3+Tz/+Dl8//h5fP/4ubz/+Lm8//h5fP/4OTy/+Dk8v/g5PL/4OTy/+Hk8v/h5fL/4eXy/+Hl8v/g5PL/4OTy/+Hk8v/h5PL/4eTy/+Hk8v/h5PL/4OPx/+Hk8f/h5PH/4eTx/+Dj8f/g4/H/5Oby/+rs9f/w8vr/9/n+//n7///2+f7/8/f8//T3/P/z9vz/8/b8//P2/P/z9vz/8/b8//L2/P/y9vz/8vX8//L2/P/y9vz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/x9fz/8fX8//H1/P/x9fz/8fT8//H0+//x9Pv/8fT7//H0+//x9Pz/8fX8//H1+//x9Pv/8fT7//H0+//x9Pv/8fT7//D0+//w9Pv/8PT7//H1+//w9fv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT8//D0+//w9Pv/8PT7/+/0+//v9Pv/7/P7/+/z+//u8/v/7vP7/+7z+//u8/v/7vP7/+7z+//w8/z/7fP8/9by/f+v8f3/ie/9/27t/f9e7P3/Xu39/3Du/f+M8Pz/sfL8/9fz/P/t9Pz/8PP8/+3z/P/t8vz/7fL8/+zy/P/s8vz/7PL7/+zy/P/r8vz/6/L8/+vx+//u8vr/7vL6/+7y+v/u8vr/7vP6/+7z+v/v8/r/7/P6/+/z+v/v8/r/8PT6//D0+//w9Pv/8fX7//L1+//y9fv/8vb8//L2/P/y9vz/8vb8//L2/P/z9vz/8/b8//P2/P/y9vz/8vX7//L1+//y9fv/8vX7//L2/P/y9vz/8vb8//L1/P/y9fv/8vX7//L1/P/y9vz/8/b8//P3/P/z9vz/8/b8//L2/P/y9vv/8vb8//P2/P/y9vz/8vb8//L2/P/y9vz/8/b8//P3/P/z9vz/8vb8//L2/P/z9/z/8/b8//L2/P/z9vz/8/b8//P2/P/z9vz/8/b8//P2/P/z9vz/8vb8//L2+//y9fv/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/y9fz/8vX8//L1/P/x9fz/8fX8//L1/P/y9fz/8fX8//H1/P/x9fz/8fX8//H1/P/x9Pz/8fT8//H0+//x9Pv/8fT7//H0+//x9Pv/8fT7//H0+//x9fv/8fX7//H0+//x9Pv/8PT7//H0+//x9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/P7/+/z+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7/+/z+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7/+/0+//v9Pv/7/T7/+/0+//v8/v/7/P7/+/z+//v8/v/7vP7/+7z+//u8/v/7vP7/+3y+//t8vv/7vL8/+/y/P/w8/z/7vP8/+vz/P/s9Pz/7vT8//Dz/P/w8/z/7vP8/+3y/P/t8vz/7fL8/+zy+//s8vv/7PL7/+zy/P/s8vv/7PH8/+vx+//r8fv/6/H7/+7y+v/u8vr/7fL6/+3y+v/t8vr/7vL6/+7z+v/v8/r/7/P6/+/z+v/v8/r/8PT6//D0+//x9Pv/8fT7//H0+//x9Pv/8fX7//H0+//x9Pv/8fX7//H1+//x9fv/8fT7//H0+//w9Pv/8fT7//H0+//x9Pv/8fT7//H0+//w9Pv/8fT7//H0+//x9Pv/8fT7//H1+//x9fv/8fX7//H1+//x9Pv/8fT7//H1+//x9fv/8fX7//H1+//x9Pv/8PT7//H0+//x9fv/8fX7//H1+//x9fv/8fX7//H1+//x9fv/8vX7//P2/P/y9fz/8vb8//P2/P/y9vz/8/b8//L2+//y9fv/8vX7//H1+//y9fz/8vX8//L1/P/y9fz/8vX8//H1/P/x9Pz/8fT8//H1/P/x9fz/8fT8//H1/P/x9fz/8fX8//H1/P/x9Pz/8fX8//H1/P/x9fz/8fT7//H0/P/x9fz/8fT8//H0/P/x9Pz/8fT7//H0+//x9Pv/8fT7//H0+//x9fv/8fT7//H1+//x9Pv/8PT7//D0+//w9Pv/8PT7//D0+//w9Pv/7/T7//D0+//w9Pv/7/P7//Dz+//w9Pv/8PT7//D0+//w8/v/7/P7/+/0+//w9Pv/8PT7/+/z+//v8/v/7/P7/+/z+//v8/v/8PT7//D0+//w9Pv/7/T7/+/0+//v9Pz/7/T8/+/0/P/v8/z/7/P7/+/z/P/v8/z/7vP7/+7z+//u8/v/7vL7/+7y+//t8vv/7PL7/+3y+//t8vv/7fL8/+3z/P/t8vz/7fL7/+3y+//t8vv/7PL7/+zy+//s8vv/7PL7/+zy+//r8vv/6/L7/+vx+//r8fv/6/H7/+vx+//q8fv/7fL6/+3y+v/t8vr/7fL6/+3y+v/u8vr/7vP6/+/z+v/v8/r/7/P6/+/z+//w9Pv/8PT7//D0+//w9Pv/8PT7//H0+//x9Pv/8fT7//H0+//x9fv/8fX7//H0+//w9Pv/8PT7//H0+//x9Pv/8fT7//H0+//x9Pv/8fT7//D0+//x9Pv/8fT7//H0+//x9Pv/8vX7//H0+//x9Pv/8fT7//H0+//x9Pv/8fT7//H0+//x9Pv/8fT7//H0+//x9Pv/8fT7//H0+//x9Pv/8fX7//L1+//y9fv/8fX7//H1+//y9fv/8vX8//L1/P/y9vz/8vb8//L1/P/y9fz/8vX8//L1+//x9fv/8fX7//H1/P/y9fz/8vX7//H0+//x9Pz/8fT8//H0/P/x9Pz/8fT8//H0/P/x9Pz/8fX8//H1/P/x9Pz/8fT8//H0/P/x9Pz/8fX8//H0+//x9Pv/8fT7//H0/P/x9Pz/8fX7//H1+//x9Pv/8fT7//H0+//w9Pv/8fT7//H1+//x9fv/8fT7//D0+//w9Pv/8PT7//D0+//w9Pv/8PT7//D0+//v8/v/7/P7//D0+//w9Pv/8PT7//Dz+//w8/v/8PP7//Dz+//v8/r/7/P7//D0+//w9Pv/7/T7/+/z+//v8/v/7/P7/+/z+//v8/v/7/T7//D0+//v9Pz/7/T8/+/0/P/v8/z/7/T8/+/0/P/w9Pz/7/P8/+/z/P/v8/v/7vP8/+7z+//u8/v/7vP7/+3z+//t8vv/7fL7/+7z/P/t8vz/7fL7/+3y+//t8vv/7fL7/+3y+//s8vv/7PL7/+zy+//s8vv/6/L7/+vx+//r8fv/6/H7/+vx+//q8Pv/6vD7/+rw+/8="};
const worlds=[
['Northern Lights','Nature','Move across the sky to bend the aurora.','cabin','Boreal|Frost|Orchid|Green veil|Rose ice|Solstice|Midwinter|Afterglow'],
['Last Table','Ambient','Guide the steam rising over the coffee.','cafe','Night bus|Drizzle|Downpour|Taxi lights|First tram|Window seat|Blue hour|Monsoon'],
['Lotus Pool','Nature','Move to feed the koi. Tap the water for ripples.','pond','Saffron|Jade|Pearl|Kingfisher|Lotus|Opal|Lily|Red maple'],
['Cape Meridian','Nature','Sweep the lighthouse beam across the bay.','cove','Sundown|Salt air|High tide|First flight|North wind|Sea glass|Golden hour|Salmon sky'],
['Rift Runner','Arcade','Steer the vanishing point through a polygon tunnel.','','Ion|Four corners|Prism|Copper|Slipstream|Hex|Throat|Octane'],
['Silk Terrain','Abstract','Move to lift a crest in a field of flowing contours.','','Glacier|Ink fold|Magma|Wavelet|Solar|Carbon|Sage|Polar'],
['Miniature Suns','Space','Move the center of the planetary orbits.','','Kepler|Flare|Satellite|Elliptic|Helios|Lucent|Eclipse|Syzygy'],
['Spiral Nursery','Space','Move to shift the gravitational center of a spiral galaxy.','','Perseus|Ink cloud|Vela|Lagoon|Gold dust|Cluster|Helix|Quasar'],
['Resonance Plate','Sound','Lively audio changes the frequency of the particle pattern.','','Nodes|Octet|Lattice|Bloom|Crystals|Salt|Interference|Honeycomb','audio'],
['Harbor Radio','Sound','Lively audio drives the skyline and its reflection.','','Pier one|Long wave|Boats|Dockside|Low tide|Beacon|Deep water|High rise','audio'],
['Ribbon Synth','Sound','Move to tune ribbons that respond to Lively audio.','','Indigo|Spectrum|Stereo|Sonar|Volt|Mellow|Frequency|Overtone','audio'],
['Firefly Grove','Nature','Move a pool of lantern light between the trees.','','Moss|Mist|Willow|Twilight|Pine|Elsewhere|Cypress|Glow'],
['Dune Caravan','Ambient','Pan across folded dunes and blowing sand.','','Ochre|Coral|Heatwave|Canyon|Lilac|Mirage|Rosewood|Silica'],
['Paper Garden','Abstract','Bring a new layered bloom to the pointer.','','Dahlia|Zinnia|Lotus|Poppy|Peony|Cosmos|Camellia|Aster'],
['Prism Study','Abstract','Aim a light source through rotating optical glass.','','Fluorite|Citrine|Zircon|Peridot|Spinel|Quartz|Beryl|Garnet'],
['Signal Rain','Tech','Push glyphs apart with a magnetic field.','','Cipher|Radio|Cobalt|Pulse|Binary|Phase|Turing|Broadcast'],
['Pocket Skyline','Arcade','Fly over a scrolling pixel city with the pointer.','','Midnight|Drift|Overpass|Rooftops|Violet|Last stop|Signs|Overdrive'],
['Comet Catch','Arcade','Move Aero to catch falling stars. Tap to start or reset the score.','','Stardust|Spark|Gravity|Cascade|Icefall|Solar wind|Laser|Light speed'],
['Focus Halo','Clock','Tap to start or pause the focus timer. Double-click to reset.','','25 minutes|5 minutes|15 minutes|50 minutes|10 minutes|45 minutes|20 minutes|30 minutes'],
['Studio Time','Clock','A layered split-flap clock follows local time.','','Daybreak|Graphite|Muse|Midnight|Wheat|Parchment|Blueprint|Blush'],
['Core Telemetry','Tech','Reads CPU usage through Lively. Shows a local clock without a CPU feed.','','Radar|Vector|Survey|Scout|Receiver|Range|Origin|Horizon','cpu'],
['Glass Winter','Ambient','Move to stir snow inside a tiny glass world.','','Fir|Blue ice|Moonlight|Cedar|Snowbound|Blizzard|Pinecone|Silent night'],
['Night Kiln','Ambient','Move to bend the flames and scatter embers.','','Cinder|Campfire|Copper|Coals|Molten|Charcoal|Burnish|Hearth'],
['Orbital Dial','Clock','Watch three hands sweep in local time. Move to tilt the light.','','Ceramic|Ebon|Dusk|Forest|Honey|Glacier|Lagoon|Bordeaux']
].map(([name,group,hint,art,names,mode='web'],i)=>({name,group,hint,art,editions:names.split('|'),mode,i,bot:[1,3,9,12,17,22].includes(i)?'r':'s'}))
const inks=['#63fadc','#6ab8ff','#d1a2ff','#76f598','#ff997e','#ffda78','#7b80ff','#ff6fac']
function defaults(i,v){let accent=inks[([0,5,5,5,1,0,5,2,0,7,6,3,4,7,1,0,7,5,0,1,0,1,4,5][i]+v)%8];if(i>=24)accent=swatches[hueIndex(i-24,v)][1];return {...(i>=24?{lite:false}:{}),speed:100,brightness:100,scale:100,density:100,interact:true,eco:false,accent}}
function label(i,v){return worlds[i].name+' · '+worlds[i].editions[v]}
function key(i,v){return String(i+1).padStart(2,'0')+'-'+worlds[i].name.replaceAll(' ','-')+'-'+(v+1)}


;
const swatches=[['Copper sun','#ff772c'],['Blue ice','#57c9ff'],['Jade','#52f0bb'],['Orchid','#bb78ff'],['Saffron','#ffce54'],['Sapphire','#6085ff'],['Rose','#fc567c'],['Lagoon','#17cce8'],['Moonstone','#c9d9ff'],['Chartreuse','#beff5d'],['Violet silk','#fd69ed'],['Ember','#ff523d']]
const fields=[
 ['Event Horizon','Space','Bend the accretion disk with the pointer.',0,-.441,-.062,.131,.39],
 ['Pearl Current','Abstract','Turn the folds of an iridescent metal film.',8,.348,.063,.155,-.36],
 ['Lagoon','Nature','Move the sunbeam over a pool of refracted light.',7,-.214,.021,.121,.28],
 ['Cloud Atlas','Nature','Glide through a sunset above six cloud layers.',0,-.337,.006,.107,.56],
 ['Ion Cathedral','Arcade','Steer the vanishing point through illuminated arches.',1,.283,-.083,.122,-.49],
 ['Sapphire Vault','Abstract','Turn a faceted gem to change its highlights.',5,.346,-.044,.124,-.41],
 ['Jade Passage','Nature','Drift across layered ridges and morning mist.',2,.315,.095,.102,-.31],
 ['Velvet Bloom','Abstract','Move the center of a twisting flower of light.',6,-.067,.007,.097,.12],
 ['Polar Steps','Tech','Shift the rising tiles beneath Aero.',8,-.232,.019,.132,.22],
 ['Ringworld','Space','Tilt the rings and explore a gas giant.',1,-.437,.085,.118,.52],
 ['Signal Well','Sound','A circular light meter reacts to audio in Lively.',2,0.,.009,.101,-.04],
 ['Mercury Drift','Abstract','Follow five flowing, reflective metal forms.',3,.419,.034,.124,-.56],
 ['Fractal Coast','Abstract','Shift a Julia set as the coast changes shape.',10,.327,-.089,.123,-.37],
 ['Circuit Lace','Tech','Move a network of glowing circuit traces.',2,.196,.019,.156,-.14],
 ['Arc Furnace','Sound','Lively audio drives the intensity of the electrical arcs.',3,.366,-.03,.114,-.56],
 ['Sundrive','Arcade','Steer the horizon on a neon sunset highway.',10,.278,-.047,.135,-.27],
 ['Glass Reef','Nature','Move beneath the shafts of light and rising bubbles.',7,.297,-.07,.122,-.24],
 ['Foldspace','Space','Guide the camera through a twisting gyroid surface.',6,-.29,-.084,.108,.52],
 ['Chromatic Loom','Abstract','Shift the weave of six braided ribbons.',4,.246,.016,.119,-.14],
 ['Lantern Meadow','Nature','Guide the fireflies through swaying grass at dusk.',4,.291,.015,.11,-.39]
]
function hueIndex(n,v){return (fields[n][3]+v*5)%12}
fields.forEach(([name,group,hint],n)=>worlds.push({i:n+24,name,group,hint,mode:group==='Sound'?'audio':'web',editions:Array.from({length:12},(_,v)=>swatches[hueIndex(n,v)][0]),art:'fields/'+(n+25),bot:'s'}))
function parameters(field,v,t,S,O){
 let [name,group,hint,palette,X,Y,z,yaw]=field
 const m=O.interact!==false,x=m?S.x||0:0,y=m?S.y||0:0
 const {sin,cos}=Math,q=t*.53+v*2.39+X*2.9,dx=sin(q)*.048,dy=.046*cos(.75*q)
 let x0=X+dx+x*.108+.053*sin(v*2.8),y0=Y+.016*sin(t*1.39+v)+dy-y*.079+.052*sin(v*4.1)
 if(name==='Signal Well'){x0=x*.107;y0=-y*.107+.012*sin(q*2.)}
 if(name==='Velvet Bloom'){x0=x*.088-.088;y0=-y*.085+.008*sin(t)}
 let amp=.48+.22*sin(t*3.)+.18*sin(t*5.24)
 if(S.audio?.length){let len=Math.min(38,S.audio.length);amp=0;for(let i=0;i<len;i++)amp+=Math.abs(S.audio[i]||0)/len; amp=Math.min(1,Math.sqrt(amp)*1.21)}
 let ring=m?S.rings?.at(-1):null,p=ring?t-ring.t:5
 const col=O.accent.slice(1).match(/../g).map(k=>parseInt(k,16)/255)
 let angle=yaw+.224*sin(v*1.92)+.049*sin(q)+.034*cos(q*1.29)
 return [t,v,O.density*.01*(.91+.09*cos(v*1.33)),amp,x,-y,ring?(ring.x-800)/900:0,ring?(450-ring.y)/900:0,x0,y0,z*O.scale*.01*(.947+.053*cos(v*2.2)),angle,...col,p]
}

;
const crcTable=new Uint32Array(256)
for(let i=0;i<256;i++){let a=i;for(let j=0;j<8;j++)a=a&1?0xedb88320^(a>>>1):a>>>1;crcTable[i]=a}
function digest(bytes){let a=0xffffffff;for(let z=0;z<bytes.length;z++)a=crcTable[(a^bytes[z])&255]^(a>>>8);return (a^0xffffffff)>>>0}
function little(...args){let b=new Uint8Array(args.reduce((n,p)=>n+p[0],0)),d=new DataView(b.buffer),i=0;for(let [len,n] of args){if(len===2)d.setUint16(i,n,true);else d.setUint32(i,n,true);i+=len}return b}
function archive(){
 const parts=[],end=[],enc=new TextEncoder();let offset=0,dsize=0,count=0
 const t=new Date(),time=t.getHours()*2048+t.getMinutes()*32+Math.floor(t.getSeconds()/2),date=(t.getFullYear()-1980)*512+(t.getMonth()+1)*32+t.getDate()
 return {add(filename,bytes){
  let name=enc.encode(filename),a=little([2,20],[2,2048],[2,0],[2,time],[2,date],[4,digest(bytes)],[4,bytes.length],[4,bytes.length],[2,name.length],[2,0])
  parts.push(little([4,0x04034b50]),a,name,bytes)
  end.push(little([4,0x02014b50],[2,20]),a,little([2,0],[2,0],[2,0],[4,0],[4,offset]),name)
  offset+=30+name.length+bytes.length;dsize+=46+name.length;count++
 },finish(){
  return new Blob([...parts,...end,little([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,dsize],[4,offset],[2,0])],{type:'application/zip'})
 }}
}

;
function paint(C,i,v,t,I,S={},opts={}){
 const {sin,cos,PI,abs,sqrt,min,max,pow,atan2,floor,hypot}=Math,tau=PI*2,w=1600,h=900,mod=(a,b)=>(a%b+b)%b,cl=x=>max(0,min(1,x)),lut=(u)=>String(floor(cl(u)*255)).padStart(3,'0'),alpha=(c,a)=>c+Math.round(cl(a)*255).toString(16).padStart(2,'0')
 const a=opts.accent||'#63fadc',b=['#8c8aff','#ff98c0','#63e2ff','#ffdc84','#ea77ff','#ff8879','#70eae6','#9393ff'][v],white='#f4faff',ink='#070b1b'
 let D=(opts.density||100)/100,M=(opts.scale||100)/100,mx=opts.interact===false?0:S.x||0,my=opts.interact===false?0:S.y||0,m=opts.interact!==false&&S.over?1:0,px=(mx+1)*800,py=(my+1)*450,u=t*.42+v*2.85,seed=(i+7)*1929+v*19273,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 C.save();C.scale(C.canvas.width/w,C.canvas.height/h);C.lineJoin='round';C.lineCap='round'
 function rect(x,y,l,d,k){C.fillStyle=k;C.fillRect(x,y,l,d)}
 function oval(x,y,rx,ry,k,ang=0){C.beginPath();C.ellipse(x,y,max(0,rx),max(0,ry),ang,0,tau);C.fillStyle=k;C.fill()}
 const circle=(x,y,r,k)=>oval(x,y,r,r,k)
 function grad(g,colors){colors.forEach((k,j)=>g.addColorStop(j/(colors.length-1),k));return g}
 const lin=(x,y,X,Y,...cs)=>grad(C.createLinearGradient(x,y,X,Y),cs)
 function sky(...cs){rect(-1,-1,1602,902,lin(0,0,0,h,...cs))}
 function glow(x,y,r,k,p=1){if(p<=0||r<=0)return;let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,alpha(k,p));g.addColorStop(.38,alpha(k,p*.41));g.addColorStop(1,alpha(k,0));rect(x-r,y-r,2*r,2*r,g)}
 function stroke(k,z=1){C.strokeStyle=k;C.lineWidth=z;C.stroke()}
 function path(points,k,z=0,closed=true){C.beginPath();for(let j=0;j<points.length;j+=2)C.lineTo(points[j],points[j+1]);if(closed)C.closePath();if(z)stroke(k,z);else {C.fillStyle=k;C.fill()}}
 function line(x,y,X,Y,k,z){path([x,y,X,Y],k,z,false)}
 function ring(x,y,r,k,z=1,start=0,arc=tau){C.beginPath();C.arc(x,y,r,start,start+arc);stroke(k,z)}
 function word(s,x,y,z,k,weight=500,ff='Arial, sans-serif'){C.fillStyle=k;C.textAlign='center';C.textBaseline='middle';C.font=weight+' '+z+'px '+ff;C.fillText(s,x,y)}
 function stars(n,d=900){for(let j=0;j<n*D;j++){let x=random()*w,y=random()*d,k=random();circle(mod(x+t*(1+v*.3)*k,w),y,.4+k*k*2,alpha(white,.54+.39*sin(t*2+x)))}}
 function flake(x,y,r,k){let p=[];for(let j=0;j<8;j++){let z=j*PI/4,R=j%2?r*.28:r;p.push(x+R*cos(z),y+R*sin(z))}path(p,k)}
 function aero(x,y,z,tilt=0,float=1,pixel=false){if(window.__hideBot)return;
  let q=(t*.243+.179*i+.083*v+.045*mx),f=mod(floor(q*36),36),s=I.bot.width/6
  C.save();C.translate(x+float*6*sin(u*1.7),y+float*12*sin(t*1.45+i+v));C.rotate(tilt+.034*float*sin(t*.92+v));z*=M
  if(pixel&&I.pixel){C.imageSmoothingEnabled=false;let P=I.pixel.getContext('2d');P.clearRect(0,0,42,42);P.drawImage(I.bot,(f%6)*s,floor(f/6)*s,s,s,0,0,42,42);C.drawImage(I.pixel,-z/2,-z/2,z,z)}
  else C.drawImage(I.bot,(f%6)*s,floor(f/6)*s,s,s,-z/2,-z/2,z,z)
  C.restore()
 }
 function haloBot(x,y,z,angle=0){if(window.__hideBot)return;glow(x,y,z*.88,a,.21);aero(x,y,z,angle)}
 function bg(){let x=-15-mx*13,y=-9-my*8;C.drawImage(I.bg,x,y,1630,918)}
 let date=S.date||new Date(2026,5,1,10,8,Math.floor(t)%60),hr=date.getHours(),mi=date.getMinutes(),sec=date.getSeconds()+date.getMilliseconds()/1000,fmt=x=>String(floor(x)).padStart(2,'0')
 function vol(j){let bins=S.audio;if(!bins||!bins.length)return .36+.19*sin(t*2.2+6*j)+.14*cos(11*j-t*3)+.11*sin(t*4.3-j*22)
 let at=floor(j*(bins.length-1)*.65);return cl(pow(abs(+bins[at]||0),.6)*1.48)}
 if(i===0){
  bg();C.save();C.globalCompositeOperation='screen'
  for(let l=0;l<3;l++){
   for(let x=-10;x<1612;x+=5){
    let q=x*.004+u*.58+l*.52+mx*.64,y=263+56*cos(q*1.08+v)+35*sin(2*q+u*.44)-l*57+my*29+19*sin(q*3.1)
    let len=135+55*sin(.009*x-u)+63*cos(q*3+l)+12*sin(x*.14+t*.36)+21*random(),c=l===0?a:l===1?b:'#75bfff'
    let p=cl((.145+.075*sin(q*3+u)+.021*sin(x*.39-u))*D)
    path([x,y+48,x+13,y+48,x+91,y-len,x+63,y-len],lin(0,y+42,0,y-len,alpha(c,0),alpha(c,p),alpha(c,p*.43),alpha(c,0)))
   }
  }
  stars(180,471);glow(1366,729,105,'#ff983c',.38+.06*sin(t*4));C.restore()
  let x=984+mx*68+96*sin(u*.4),y=547+my*70;oval(x,820,132,14,'#03112b80');haloBot(x,y,381,-.07+mx*.1)
  for(let j=0;j<(100+v*29)*D;j++){let z=random();circle(mod(1600*random()+64*sin(j+t*.8)+t*10*v,1600),mod(random()*900+t*(23+73*z),900),z*z*4+.66,alpha(white,.15+z*.61))}
 }else if(i===1){
  bg();let X=1155-mx*13,Y=676-my*8
  for(let j=0;j<5;j++){let arr=[];for(let l=0;l<60;l++){let k=l/59;arr.push(X+13*sin(k*9-t+j*.5)+8*cos(t+k*15+j)+k*k*mx*136,Y-k*(173+15*v))}path(arr,lin(X,Y,X,Y-170-v*15,'#ffeede10','#ffeedd22','#ffeedd00'),5+j*2,false)}
  for(let j=0;j<183*D;j++){let z=random(),x=22+random()*1240,y=mod(random()*721+t*(67+z*370+v*25),720)
   line(x,y,x+1+v*.6,y-z*44,alpha('#caedff',.085+.2*z),.5+1.6*z);if(j%6===0)oval(x,y,1+z,3+z*1.8,'#ccecff8c')}
  for(let j=0;j<12;j++){let p=mod(t*.45+random(),1);glow(1350*random(),618-124*random(),20+p*53,j%2?a:'#ff7048',.25*sin(p*PI))}
  let x=845+sin(u)*52+mx*86,y=535+my*41;oval(x,806,151,18,'#2f110c9c');glow(x,792,105,'#44ceff',.22);aero(x,y,434,-.06-mx*.15)
 }else if(i===2){
  bg()
  for(let n=0;n<2;n++)for(let j=0;j<5+v%4;j++){
   let k=t*(.27+.012*v+.016*j)+j*2.4+v,x=798+(430-24*j)*cos(k)+121*cos(k*1.95+j),y=466+(205+11*j)*sin(k)+69*sin(j+k*2.2)
   let angle=atan2((205+11*j)*cos(k)+151*cos(j+k*2.2),-(430-24*j)*sin(k)-236*sin(k*1.95+j))
   if(m){angle=atan2(py-y,px-x);x+=(px-x)*.32;y+=(py-y)*.32}
   C.save();C.translate(x+10-10*n,y+17-17*n);C.rotate(angle);C.scale(.71+.34*cos(j*9+v),.71+.34*cos(j*9+v))
   let z=j%3===0?'#ffb74d':j%3===1?'#fff2d6':'#f07734',g=(k)=>n?k:'#04101158',f=o=>sin(4*t+o*.044+j)*o*.18
   for(let l of [-1,1]){oval(-103,f(103)+10*l,30,8,g('#fff9e1b0'),-l*.32);oval(-17,22*l,25,11,g('#ffdeafcf'),-.68*l)}
   for(let l=99;l>=-21;l-=6){let r=4+22*cl(1-(l/100)**2);oval(-l,f(l),16,r,g(z));if(n&&j%3===1&&l%5<3)oval(-l,f(l)-4,10,r*.68,'#ed582a')}
   oval(22,-7,13,10,g('#fffcdf80'));for(let l of [-1,1])circle(23,14*l,3,g('#231711'));C.restore()
  }
  for(let l=0;l<7*D;l++){let f=mod(t*.29+random(),1);ring(268+980*random(),120+640*random(),f*119,alpha('#acebe7',.31*(1-f)),1.7)}
  if(m)ring(px,py,24+sin(t*2)*5,alpha(a,.74),3)
  let x=456+v*25+mx*80,y=395+my*66;oval(x+32,y+114,101,67,'#041c2473');aero(x,y,318,.16)
 }else if(i===3){
  bg();let X=238-mx*13,Y=423-my*8,angle=-.12+.16*sin(u)+my*.31
  C.save();C.translate(X,Y);C.rotate(angle);path([0,-4,1250,-123,1250,120,0,4],lin(0,0,1250,0,'#ffef9f75','#ffecc415','#ffecc400'));C.restore();glow(X,Y,73,a,.8)
  for(let j=0;j<220*D;j++){let x=620+random()*980,y=622+random()*280;line(x,y,x+random()*43,y,alpha('#ffd4a0',.14+.13*sin(t*2+x)),1.6)}
  for(let j=0;j<4+v;j++){let x=mod(1660*random()+t*(24+v*4),1770)-80,y=145+random()*208+sin(u*2+j)*29,z=7+random()*14
   C.beginPath();C.moveTo(x-z,y+sin(3*t+j)*z*.6);C.quadraticCurveTo(x-z*.26,y-z*.46,x,y+6);C.quadraticCurveTo(x+z*.26,y-z*.39,x+z,y+sin(3*t+j)*z*.6);stroke('#372a46',3)}
  aero(1040+mx*127+68*sin(u),465+my*93,370,.16*sin(u))
 }else if(i===4){
  sky('#03061a','#180f31','#07091a');let X=816+mx*310,Y=410+my*196;glow(X,Y,530,a,.29)
  let n=[6,4,3,8,12,6,5,8][v]
  function pts(r,k){let p=[];for(let j=0;j<n;j++){let q=j*tau/n+u*.27+(k+v)*(.21+v*.03);p.push(X+cos(q)*r,Y+sin(q)*r)}return p}
  for(let j=0;j<36;j++){let k=mod(j/36+t*(.071+.004*v),1),r=38*pow(36,k),col=j%5?b:a,q=pts(r,k)
   path(q,alpha(col,.04+k*.16),.5+16*k);path(q,alpha(col,k*.8),1+k*2)
   if(j%4===0)path(q,alpha(white,k),1)
  }
  for(let j=0;j<140*D;j++){let q=random()*tau,d=mod(t*.26+random(),1),r=30+995*d*d;line(X+r*cos(q),Y+r*sin(q),X+1.12*r*cos(q),Y+1.12*r*sin(q),alpha(white,.66*d),1+2*d)}
  haloBot(807+mx*206+115*cos(u),490+my*160,474,-.19*mx-.16*cos(u))
 }else if(i===5){
  sky('#090f22','#101332','#050915');glow(1064,435,680,a,.16)
  for(let j=0;j<94*D;j++){let f=j/(94*D),arr=[]
   for(let x=0;x<1611;x+=10){let k=x*(.004+v*.00027),y=227+f*521+113*sin(k+u*.7+2*f)+70*cos(1.7*k-u+f*4)+37*sin(2.6*k+f*7+u*.6)-148*m*Math.exp(-(((px-x)/201)**2+((py-227-f*521)/295)**2))
    arr.push(x,y)}
   path(arr,alpha(f>.5?b:a,.2+.67*pow(abs(cos(f*PI*2+.45)),3)),1.5,false)
  }
  haloBot(1099+mx*75,377+65*cos(u)+my*64,367,.14)
 }else if(i===6){
  sky('#070b1d','#030716');stars(490);let X=780+mx*144,Y=430+my*99
  glow(X,Y,480,a,.26);glow(X,Y,230,'#ff914e',.85);circle(X,Y,78,lin(X-60,Y-42,X+52,Y+79,'#fffbe2','#ffbb52','#ff6529'))
  for(let j=0;j<5+v%3;j++){
   C.save();C.translate(X,Y);C.rotate(-.22+v*.075);C.scale(1,.51+.028*v);ring(0,0,151+90*j,alpha(a,.38),1.4);C.restore()
   let R=151+90*j,k=(j+1)*2.5+t*(.68/(1+j)+v*.006),h=-.22+v*.075,x=X+R*(cos(k)*cos(h)-sin(k)*sin(h)*(.51+.028*v)),y=Y+R*(sin(k)*cos(h)+cos(k)*sin(h)*(.51+.028*v)),r=16+(j*11)%24
   circle(x,y,r,lin(x-r,y-r,x+r,y+r,white,j%2?a:b,'#101629','#050817'));if(j===3){C.save();C.translate(x,y);C.rotate(-.32);C.scale(1,.27);ring(0,0,r*1.67,'#f4debdbb',5);C.restore()}
  }
  aero(1180+82*sin(u),381+155*cos(u*.81),312,.16*sin(u))
 }else if(i===7){
  sky('#040517','#0c0923','#020310');stars(330);let X=795+mx*260,Y=460+my*145;glow(X,Y,685,b,.36)
  C.save();C.translate(X,Y);C.rotate(-.28+.055*v);C.scale(1,.58+.034*v);C.globalCompositeOperation='lighter'
  for(let j=0;j<3300*D;j++){let r=pow(random(),1.25)*995,k=j*tau/(3+v%5)+r*.005+u*.31+random()*.56+t*35/(r+135),x=cos(k)*r+random()*40-20,y=sin(k)*r+random()*37-18
   circle(x,y,random()**4*4+1,alpha(j%4?j%3?a:b:white,(1-r/1170)*.71))}
  glow(0,0,295,a,.83);glow(0,0,126,white,.87);C.restore();aero(1123-51*cos(u),475+95*sin(u),300,-.22)

 }else if(i===8){
  sky('#040712','#090919','#050614');glow(824+mx*100,444,620,a,.14)
  let k=3+v%4,d=vol(.07)*.8,e=vol(.26),p=2+v%3
  for(let j=0;j<4650*D;j++){
   let x=random()*2-1,y=random()*2-1,r=hypot(x,y),q=atan2(y,x)
   if(r>1)continue
   let f=sin(PI*k*r-d*1.8)*cos((p+2)*q+u*.58)+cos(PI*(p+1)*r+e*2)*sin(k*q-u*.33)
   r+=.079*sin(f*1.9)+.011*sin(t*2+j)*e
   let X=810+mx*108+cos(q)*r*394,Y=453+my*32+sin(q)*r*394
   circle(X,Y,.8+1.6*random()+e*.6,alpha(j%5?a:white,.36+random()*.63))
  }
  haloBot(810+mx*108,453+my*32,249+vol(.16)*35)
 }else if(i===9){
  sky('#07071a','#241432','#151431','#050818');stars(159,445);glow(760,550,660,b,.28)
  const n=47+v*8,L=1440/n
  for(let j=0;j<n;j++){
   let f=j/n,z=vol(abs(f-.5)*1.98),x=80+f*1440,Y=573,l=20+z*(388+74*cos(u+j*.37))+33*sin(j)*z,c=(j%11<6)?a:b
   rect(x,Y-l,L*.71,l,lin(0,Y-l,0,Y,c,alpha(c,.11)))
   rect(x,Y-l-7,L*.71,3,white)
   for(let s=0;s<l*.79;s+=5)rect(x+sin(t*3+f*18+s*.24)*s*.05,Y+9+s,L*.71,3,alpha(c,.39*(1-s/(l*.79))))
  }
  line(0,578,1600,578,alpha(a,.64),2)
  haloBot(797+mx*520,320+my*130+21*cos(t),358,-.09*mx)
 }else if(i===10){
  sky('#02040f','#0b0c21','#030611');glow(965,423,755,b,.15)
  for(let j=0;j<54*D;j++){let f=j/(54*D),arr=[]
   for(let x=-5;x<1615;x+=10){let p=x/1600,k=p*PI*(2.7+.32*v)+f*3.8+mx*2,env=pow(abs(sin(PI*p)),.77)
    arr.push(x,449+(f-.5)*61+env*((220+vol(p)*158)*sin(k+t*.99)+58*sin(2.6*k-t*1.46)+my*174))}
   path(arr,lin(0,0,w,0,alpha(b,.12),alpha(f<.6?a:b,.75),alpha(a,.8),alpha(b,.15)),1.6,false)
  }
  haloBot(1031+170*mx,428+91*my,375,.16*sin(u))
 }else if(i===11){
  sky('#040e20','#1c4351','#122735','#030f18');glow(990,314,598,'#69ccb8',.37)
  for(let l=0;l<4;l++){
   let col=['#10314285','#132e3ab0','#081e29d1','#03121c'][l]
   for(let j=0;j<17-l*3;j++){let x=1900*random()-128+mx*(l+1)*21,r=9+l*8+random()*22
    if(l>0&&abs(x-898)<329)continue
    path([x-r,891,x-r*.53,-40,x+r*.31,-40,x+r*1.34,890],col)
    for(let k=0;k<6;k++){let y=random()*628;line(x,y,x+(.5-random())*492,y-58-140*random(),col,1+random()*13)}
    for(let p=0;p<18;p++)oval(x+random()*307-164,random()*226-70,35+random()*89,62,col,random())}
   let pts=[-8,910];for(let x=-8;x<1640;x+=24)pts.push(x,681+l*53+39*sin(x*.006+l)+random()*11);pts.push(1620,910);path(pts,col)
  }
  for(let j=0;j<87*D;j++){let x=random()*1620+43*cos(u*1.48+j),y=210+random()*656+47*sin(u*1.72+j),z=.5+.5*cos(j+t*1.34)
   if(j%3===0&&m){x+=.38*(px-x);y+=.38*(py-y)}
   glow(x,y,22+z*34,j%3?a:'#ffe075',z*.48);circle(x,y,1+z*3.54,alpha('#fff491',z))}
  glow(px,py,295,'#f8e087',.22*m);haloBot(934+mx*178,491+my*78,348,-.15*sin(u))
 }else if(i===12){
  sky('#53345e','#f48b73','#ffd299','#d2654d');let X=1024+mx*94,Y=289+my*42
  glow(X,Y,439,'#ffdd84',.79);circle(X,Y,113+v*7,'#fff1ba')
  for(let j=0;j<8;j++){
   let base=346+77*j,f=v*3+j*1.8,p=[-30,931]
   for(let x=-30;x<1650;x+=10){let k=(x+(mx*58+t*3)*j)*.003
    p.push(x,base+cos(1.4*k+f+u*.036)*78+38*cos(k*2.1+v+j))}
   p.push(1640,930);let col=['#f6aa7c','#df7868','#c15656','#a64958','#843554','#642952','#391f3e','#201933'][j]
   path(p,lin(0,base-67,0,base+95,alpha('#ffbf87',1-j*.095),col,col))
   path(p.slice(2,-2),'#ffcb9545',3,false)
  }
  for(let j=0;j<93*D;j++){let x=mod(random()*1680+t*(26+random()*71),1680)-60,y=411+random()*518;line(x,y,x+17,y-4,alpha(a,.37),1.3)}
  aero(665+123*cos(u*.59)+mx*94,445+my*59,323,-.09)
 }else if(i===13){
  sky('#ffe9d5','#fcddde','#eab1c0')
  function bloom(x,y,r,n,k,f){C.save();C.translate(x,y);C.rotate(f)
   for(let l=0;l<4;l++){let R=r*(1-l*.211)
    for(let j=0;j<n;j++){let q=tau*j/n+l*PI/n+sin(f*3)*l*.07
     C.save();C.rotate(q);let c=lin(0,0,0,-R,'#741949',k,l%2?'#ffddd4':'#fffbec')
     C.beginPath();C.moveTo(0,0);C.bezierCurveTo(-R*.32,-R*.14,-R*.47,-R,0,-R);C.bezierCurveTo(R*.47,-R,R*.32,-R*.14,0,0);C.fillStyle=c;C.fill();stroke('#ffe7d899',1.7);C.restore()}}
   circle(0,0,r*.15,'#ffedb9');for(let j=0;j<17;j++)circle(cos(j*2.4)*r*.008*j,sin(j*2.4)*r*.008*j,r*.013,'#d89256');C.restore()}
  for(let j=0;j<24;j++){let q=random()*tau+sin(u)*.036,x=820+cos(q)*684,y=436+sin(q)*469;oval(x,y,181,56,j%2?'#357f76':'#6faaa1',q)}
  for(let j=0;j<9;j++){let q=tau*j/9+v*1.42;bloom(800+774*cos(q),450+492*sin(q),171+83*random(),6+v%5,j%3?b:a,u*.19*(j%2?1:-1))}
  bloom(m?px:538,m?py:433,221+12*sin(u),7+v,a,-u*.4);aero(966+mx*108,461+my*126,495,.15)
 }else if(i===14){
  sky('#071022','#11172e','#0e0a20');let X=788+mx*72,Y=439+my*83
  glow(X,Y,531,a,.19);let points=[],n=3+v%5
  for(let j=0;j<n;j++){let q=tau*j/n-PI/2+.16*sin(u);points.push(X+304*cos(q),Y+304*sin(q))}
  for(let j=0;j<5;j++)line(-5,674+my*231,X,Y,alpha(white,.76/(j+1)),2+j*6)
  for(let j=0;j<7;j++){let c=['#ff4667','#ff8654','#fff979','#77ff9c','#3eddf6','#727aff','#db6dff'][j],z=(j-3)*88+320-my*131+36*sin(u+j*.21)
   path([X,Y,1620,z-40,1620,z+40],lin(X,0,1600,0,alpha(c,.17),alpha(c,.93)));line(X,Y,1620,z,c,2)}
  path(points,lin(X-260,Y-180,X+192,Y+300,'#c0efff66','#74acff12','#eed5ff58'))
  for(let j=0;j<n;j++){let x=points[j*2],y=points[j*2+1];line(X,Y,x,y,'#e7faff77',2);glow(x,y,102,a,.36);flake(x,y,21,white)}
  path(points,white,3);glow(X,Y,142,white,.84);aero(411+mx*129,418+my*76,303,.18)
 }else if(i===15){
  sky('#020708','#07191f','#020607')
  let z=19+v%3*6,glyph=['0110101100','+-/{}<>','01010010','XOI=+','10100110','←↑→↓','&%#<>','.:;+o'][v]
  for(let j=0;j<1600/(z*1.11);j++){let x=j*z*1.11+11,delay=random(),Y=mod(t*(64+random()*159)+delay*1470,1470)
   for(let k=0;k<22*D;k++){let y=Y-k*z,off=m*146*Math.exp(-(((px-x)/245)**2+((py-y)/231)**2))*Math.sign(x-px)
    if(y<0||y>920)continue
    word(glyph[mod(floor(j*2.41+k*6.71+t*.94),glyph.length)],x+off,y,z*.8,k?alpha(a,(1-k/(22*D))*.77):white,500,'monospace')}
  }
  haloBot(831+mx*360,446+my*179,398,-mx*.22)

 }else if(i===16){
  sky('#101233','#592669','#ff7889','#371942');stars(132,384)
  let x=1060+mx*143,y=340,r=169
  glow(x,y,333,a,.63)
  for(let j=-r;j<=r;j+=8){let l=floor(sqrt(r*r-j*j)/6)*6;if(j<22||j%24!==15)rect(x-l,y+j,l*2,8,j<18?'#ffdf94':'#ffa88f')}
  for(let l=0;l<3;l++){
   let step=[66,96,132][l],k=['#542c68','#231943','#11122c'][l]
   for(let j=0;j<Math.ceil(1932/step);j++){let x=floor((mod(j*step-t*(12+v*2)*(l+1)-mx*25*l,Math.ceil(1932/step)*step)-step)/6)*6,y=360+138*l+floor(random()*32)*6
    rect(x,y,step+1,910-y,k);rect(x+12,y-30,step-30,32,k)
    if(j%4===1){rect(x+36,y-84,6,56,k);rect(x+36,y-87,6,6,a)}
    for(let xx=x+12;xx<x+step-6;xx+=18)for(let yy=y+12;yy<902;yy+=21)if(random()>.56)rect(xx,yy,9,6,random()<.18?a:alpha('#ff9caa',.51+.24*sin(t*3+j+yy)))
   }
  }
  let X=721+mx*544+32*sin(t),Y=365+my*222;for(let j=0;j<11;j++)rect(X-111-j*22,Y+18+floor(sin(u*4+j)*2)*6,15,12,alpha(a,1-j*.09))
  aero(X,Y,298,-.09,1,true);for(let j=0;j<900;j+=6)rect(0,j,1600,1,'#100c3039')
 }else if(i===17){
  sky('#0d1033','#352569','#17163d');stars(178);glow(846,422,800,b,.19)
  let X=800+mx*657,Y=693+my*70
  for(let j=0;j<13+v*2;j++){let k=random()+t*(.083+.048*random()+.007*v),p=k%1,x=105+1390*random()+48*sin(j+u+p*4),y=p*1093-77
   if(S.caught?.[j]===floor(k))continue
   if(S.running&&S.track&&hypot(x-X,y-Y)<97*M){S.caught[j]=floor(k);S.score++;S.rings.push({x,y,t});continue}
   let z=15+random()*21;line(x,y,x+2,y-96,lin(x,y,x,y-96,'#ffefa7b3','#fff2ba00'),5)
   glow(x,y,78,a,.38);flake(x,y,z,'#ffe799');flake(x,y,z*.63,white)
  }
  if(S.running)word(String(S.score).padStart(3,'0'),804,112,58,white,700,'monospace')
  else word('T A P   T O   C A T C H',800,93,21,alpha(white,.79),600)
  haloBot(X,Y,293,mx*.21)
 }else if(i===18||i===20||i===23){
  let focus=i===18,cpu=i===20,iv=i===23&&v%2===0
  if(iv)sky('#feffff','#e2e8ef','#b8c7d3');else sky('#090f1f','#0a1020','#040913')
  const X=718+mx*25,Y=449+my*17,fg=iv?'#20384a':white,dim=iv?'#77899c':'#71849e',accent=iv?['#057e9a','','#994bbd','','#b34c2c','','#2b56ae'][v]:a
  glow(952+mx*216,403+my*198,720,a,iv?.19:.12);glow(X,Y,424,iv?white:accent,.12)
  let N=focus?60:cpu?104:120
  for(let j=0;j<N;j++){let k=tau*j/N,l=j%(focus?5:cpu?13:10)===0,r=cpu?330+9*sin(k*6+u):331;line(X+cos(k)*r,Y+sin(k)*r,X+cos(k)*(r-(l?34:13)),Y+sin(k)*(r-(l?34:13)),l?fg:alpha(dim,.77),l?5:2)}
  if(focus){
   let full=[25,5,15,50,10,45,20,30][v]*60,rem=max(0,full-(S.timer||0)),k=rem/full
   ring(X,Y,274,'#2a314a',10);ring(X,Y,274,accent,10,-PI/2,k*tau);glow(X+274*sin(k*tau),Y-274*cos(k*tau),54,a,.74)
   word(rem===0?'C O M P L E T E':S.counting?'I N   F O C U S':'F O C U S',X,Y-109,23,a,600)
   word(fmt(Math.ceil(rem)/60)+':'+fmt(Math.ceil(rem)%60),X,Y,117,white,600,'monospace')
   word(S.counting?'Tap to pause':rem===0?'Tap to repeat':'Tap to start',X,Y+103,25,'#97a4c0')
  }else if(cpu){
   let real=Number.isFinite(S.cpu),f=real?cl(S.cpu/100):sec/60
   for(let j=0;j<4;j++)ring(X,Y,182+j*31,alpha(a,j===3?.91:.36),j===3?6:2,j===3?-PI/2:u*(1+j*.6)+j*2,j===3?f*tau:2.3)
   for(let j=0;j<6;j++)circle(X+230*cos(u+j*1.41),Y+230*sin(u+j*1.41),3,a)
   word(real?'C P U':'L O C A L',X,Y-72,20,a,600);word(real?Math.round(f*100)+'%':fmt(hr)+':'+fmt(mi),X,Y+14,82,white,600,'monospace')
  }else{
   ring(X,Y,361,alpha(dim,.62),1.8);ring(X,Y,280,alpha(dim,.39),1.7)
   for(let j=0;j<12;j+=3)word(j||12,X+247*sin(j*PI/6),Y-247*cos(j*PI/6),40,fg,600)
   for(let [f,r,z,k] of [[(hr+mi/60)/12,154,17,fg],[(mi+sec/60)/60,231,10,fg],[sec/60,267,4,accent]]){
    let q=f*tau;line(X-38*sin(q),Y+38*cos(q),X+r*sin(q),Y-r*cos(q),k,z)}
   circle(X,Y,19,accent);circle(X,Y,7,iv?white:ink)
  }
  {let x=1172+mx*57,y=479+my*88;oval(x,717,99,10,iv?'#5f738a39':'#02061593');aero(x,y,326,-.08)}
 }else if(i===19){
  let light=v%3===1,fg=light?'#202b39':'#f1f6ff',base=light?'#dce5eb':'#0b0f1a'
  sky(base,light?'#c2c8d1':'#161d2d',base);glow(889+mx*210,365+my*117,829,a,.13)
  let numbers=fmt(hr)+fmt(mi),start=223
  for(let j=0;j<4;j++){let x=start+282*j+(j>1?45:0),y=287
   C.beginPath();C.roundRect(x,y+14,265,332,30);C.fillStyle='#00000035';C.fill()
   C.beginPath();C.roundRect(x,y,265,332,30);C.fillStyle=lin(0,y,0,y+336,light?'#ffffff':'#2a3042',light?'#e5e9ec':'#171b28');C.fill()
   word(numbers[j],x+132,y+180,287,fg,700,'monospace');rect(x,y+162,265,5,base);rect(x,y+168,265,2,'#ffffff24')
   if(sec<.38&&j===3)rect(x,y+161,265,159*(1-sec/.38),alpha(base,.19))
  }
  for(let q of [-1,1])circle(792,449+q*44,11,alpha(light?ink:a,.62+.36*cos(sec*PI)))
  rect(222,684,1156,5,alpha(fg,.16));rect(222,684,1156*sec/60,5,light?ink:a)
  aero(1266+mx*113,189+my*39,226,.13)
 }else if(i===21){
  sky('#050c1e','#1b2d52','#294268','#0d1532');stars(112)
  let X=815,Y=421,R=338;glow(X,Y,595,a,.39)
  oval(X,810,414,34,'#08122c9e');C.beginPath();C.roundRect(562,687,507,93,39);C.fillStyle=lin(562,0,1069,0,'#192441','#6c7ca6','#23324c','#101729');C.fill()
  circle(X,Y,R,lin(690,83,896,774,'#badfff55','#2d529d72','#dfedffc8'))
  C.save();C.beginPath();C.arc(X,Y,R,0,tau);C.clip()
  circle(906+mx*40,263,79,'#fffbef');glow(906,263,161,'#fffbd8',.48)
  for(let j=0;j<15;j++){let x=461+random()*703+mx*13,h=88+random()*183,y=619+random()*41
   for(let q=0;q<5;q++){let z=h*(.17+q*.047);path([x-z,y-h+q*h*.15+z,x,y-h+q*h*.15-z*.44,x+z,y-h+q*h*.15+z],j%2?'#325276':'#7496b3')}}
  oval(820,728,422,128,'#b6dcfa');oval(685,748,370,134,'#e1f2ff')
  aero(761+mx*88,419+my*85,347,.1)
  for(let j=0;j<171*D;j++){let z=random();circle(mod(t*mx*99+random()*720+32*sin(j+u),720)+455,mod(t*44*(1+z+v*.12)+random()*720,720)+64,z*3+1,white)}
  C.restore();ring(X,Y,R,'#e3f8ff91',5);ring(X,Y,R-21,'#effbffb5',12,3.63,.69);ring(X,Y,R-11,'#e8ebff70',5,.1,.62)
 }else if(i===22){
  sky('#0a070e','#21101e','#451b17','#140a13');glow(816,706,794,'#ff6025',.45)
  C.save();C.globalCompositeOperation='lighter'
  for(let j=0;j<65;j++){let k=random()*tau,x=463+random()*737,y=762-random()*114,r=21+random()*66,H=(150+random()*209)*(1+.28*sin(t*2.91+k)),sw=118*sin(k+u*2)+mx*213
   C.beginPath();C.moveTo(x-r,y);C.bezierCurveTo(x-r,y-H*.6,x+sw*1.33,y-H*.62,x+sw,y-H);C.bezierCurveTo(x+sw*.47,y-H*.41,x+r,y-H*.36,x+r,y)
   C.fillStyle=lin(0,y,0,y-H,'#ffa2134a','#ff421117',alpha(a,.03));C.fill()}
  for(let j=0;j<178*D;j++){let f=mod(random()+t*(.14+.26*random()),1),x=391+random()*822+mx*f*279+67*sin(u*3+j+f*3),y=742-f*773
   line(x,y,x+sin(t+j)*4+mx*6,y-12*random(),alpha('#ffb85b',1-f),1+random()*3)}
  C.restore();for(let j=0;j<17;j++)oval(426+j*49,743+random()*50,83,36,'#29161c',sin(j)*.4)
  glow(829,681,395,'#ffae50',.65);aero(828+sin(u)*91+mx*123,348+my*66,368,-.15)
 }
 for(let p of S.rings||[]){let f=(t-p.t)/1.5;if(f<0||f>=1)continue;ring(p.x,p.y,13+f*163,alpha(i===2?'#cdffff':a,.67*(1-f)),2+2*(1-f));if(i===2)ring(p.x,p.y,12+f*103,alpha(white,.43*(1-f)),1.6)}
 C.restore()
}

;
// One shared GPU canvas and one resident scene program. All assets are local.
function pipeline(shader){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,stencil:false,preserveDrawingBuffer:false})
 if(!gl||!gl.createShader)return null
 let scene=-1,bg,robot,env,mark,invalid=false,failed=new Set()
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();invalid=true})
 canvas.addEventListener('webglcontextrestored',()=>{invalid=false;robot=bg=mark=env=null;scene=-1;failed.clear()})
 function compile(vs,fs){
  let p=gl.createProgram()
  try{
   for(let [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    let s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){let reason=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(reason)}
    gl.attachShader(p,s);gl.deleteShader(s)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   let o={p}
   for(let n of ['res','ctrl','hand','pose','accent','pulse','base','seg','gesture','envMap','logo'])o[n]=gl.getUniformLocation(p,n)
   return o
  }catch(err){gl.deleteProgram(p);throw err}
 }
 function texture(unit,w,h,data){
  let tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex)
  for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
  for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);return tex
 }
 function use(program,f,w,h){
  gl.useProgram(program.p);gl.uniform2f(program.res,w,h)
  for(let [index,key] of ['ctrl','hand','pose'].entries())gl.uniform4fv(program[key],f.slice(index*4,index*4+4))
  gl.uniform3fv(program.accent,f.slice(12,15));gl.uniform1f(program.pulse,f[15])
 }
 return function gpu(C,n,f,opts){
  if(invalid||failed.has(n)||gl.isContextLost())return false
  try{
   let w=opts.eco?960:C.canvas.id==='stage'&&C.canvas.clientWidth>0&&C.canvas.clientWidth<1100&&!document.fullscreenElement?1280:1920,h=w*9/16
   let changed=scene!==n||canvas.width!==w||!robot
   if(!robot){
    robot=compile(shader.bv,shader.bf)
    mark=texture(0,164,112,Uint8Array.from(atob(shader.mark),c=>c.charCodeAt(0)))
   }
   if(w!==canvas.width||!env){
    canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)
    if(env)gl.deleteTexture(env)
    env=texture(1,w,h,null)
   }
   if(n!==scene){
    let next=compile(shader.sv,shader.common+shader.parts[n]+shader.end)
    if(bg)gl.deleteProgram(bg.p)
    bg=next;scene=n
   }
   gl.disable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   use(bg,f,w,h);gl.drawArrays(gl.TRIANGLES,0,3)
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,env)
   gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h)
   gl.enable(gl.DEPTH_TEST);use(robot,f,w,h)
   gl.uniform1f(robot.gesture,n);gl.uniform1i(robot.logo,0);gl.uniform1i(robot.envMap,1)
   if(!window.__hideBot)for(let [base,seg,count] of [[0,72,2],[2,24,26],[28,12,18]]){
    gl.uniform1i(robot.base,base);gl.uniform1i(robot.seg,seg)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(seg+2)*seg,count)
   }
   if(changed){let e=gl.getError();if(e)throw Error('WebGL error '+e)}
   if(gl.isContextLost())return false
   C.drawImage(canvas,0,0,C.canvas.width,C.canvas.height);return true
  }catch(err){console.warn('Switching to lightweight playback.',err.message);failed.add(n);return false}
 }
}
function drawField(C,i,v,t,I,S,O){
 const n=i-24,field=FIELD[n],f=parameters(field,v,t,S,O)
 if(!O.lite&&drawField.gpu===undefined){
  try{drawField.gpu=pipeline(BANK)}catch{drawField.gpu=null}
 }
 if(!O.lite&&drawField.gpu&&drawField.gpu(C,n,f,O)){S.backend='WebGL 2';return}
 S.backend='Lite'
 // Lightweight playback uses the matching preset render and a live overlay.
 const {sin,cos,PI}=Math,wide=I.bg.width/I.bg.height>2,tw=wide?I.bg.width/4:I.bg.width,th=wide?I.bg.height/3:I.bg.height
 C.save();C.scale(C.canvas.width/1600,C.canvas.height/900)
 C.drawImage(I.bg,wide?(v%4)*tw:0,wide?Math.floor(v/4)*th:0,tw,th,0,0,1600,900)
 let x=800+900*f[8],y=450-900*f[9],size=f[10]*3485
 const k=I.bot.width/6,frame=Math.floor((t*.26+.169*n+.073*v+.047*f[4]+10)*36)%36
 function glow(x,y,r,hue,amount){
  let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hue);g.addColorStop(1,hue+'00')
  C.globalAlpha=amount;C.fillStyle=g;C.fillRect(x-r,y-r,2*r,2*r);C.globalAlpha=1
 }
 C.globalCompositeOperation='screen'
 glow(800+419*sin(t*.39+n)+f[4]*184,450+311*cos(t*.27+v)-f[5]*156,547,O.accent,.12+.083*f[3])
 glow(x,y,size*.61,O.accent,.19)
 for(let j=0;j<76*f[2];j++){
  let r=2.399963*j,d=84+(j*99%853),q=r+t*(.042+.0006*j),u=800+d*cos(q)+f[4]*64,w=450+.69*d*sin(q)-f[5]*45
  let light=.5+.49*sin(2.39*j+t*1.43)
  if(field[1]==='Sound'){
   let a=2*PI*j/Math.ceil(76*f[2]),h=199+f[3]*(52+41*cos(j*3+t*2))
   u=x+h*cos(a);w=y+h*sin(a)
  }
  C.fillStyle=j%3?O.accent:'#ffffff';C.globalAlpha=light*.68
  C.beginPath();C.arc(u,w,1+2.2*light,0,PI*2);C.fill()
  if(j%5===0)glow(u,w,22,O.accent,.26*light)
 }
 C.globalAlpha=1
 if(f[15]>=0&&f[15]<1){C.strokeStyle=O.accent;C.lineWidth=3;C.globalAlpha=1-f[15];C.beginPath();C.arc(800+900*f[6],450-900*f[7],f[15]*378,0,2*PI);C.stroke()}
 C.globalAlpha=1;C.globalCompositeOperation='source-over';C.translate(x,y);C.rotate(.088*sin(.79*t+n)-.1*f[4]);if(!window.__hideBot)C.drawImage(I.bot,frame%6*k,Math.floor(frame/6)*k,k,k,-size/2,-size/2,size,size)
 C.restore()
}
function drawWorld(C,i,v,t,I,S,O){return (i>=24?drawField:paint)(C,i,v,t,I,S,O)}

;
function startEngine(canvas,render,notify=()=>{}){
 const make=()=>document.createElement('canvas'),C=canvas.getContext('2d',{alpha:false}),pixel=make(),cache=new Map()
 pixel.width=pixel.height=42
 let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,hidden=false,t=0,prior=null,raf=0,pausedByHost=false,revision=0,I,i=0,v=0,opts={},s={},target={x:0,y:0},ready=false
 function image(src){
  if(!cache.has(src)&&cache.size>=5)cache.delete(cache.keys().next().value)
  if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{let img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{cache.delete(src);reject(Error('Could not load this scene. Check the artwork files.'))};img.src=src}))
  return cache.get(src)
 }
 function pointer(e){if(!opts.interact||!ready||![2,4,17,29,41].includes(i))return
  const r=canvas.getBoundingClientRect(),W=Math.max(r.width,r.height*16/9),H=W*9/16
  target.x=2*(e.clientX-(r.left+r.width/2))/W;target.y=2*(e.clientY-(r.top+r.height/2))/H;s.over=true
 }
 canvas.addEventListener('pointermove',pointer)
 canvas.addEventListener('pointerleave',()=>{s.over=false;target.x=target.y=0})
 canvas.addEventListener('pointerdown',e=>{
  if(!opts.interact||!ready||![2,17,18].includes(i))return
  pointer(e)
  if(i===2)s.rings.push({x:800*(target.x+1),y:450*(target.y+1),t})
  if(i===17){s.running=true;s.score=0;s.caught={}}
  if(i===18){if(s.timer>=[25,5,15,50,10,45,20,30][v]*60){s.timer=0;s.counting=false}s.counting=!s.counting}
  if(!run){run=true;tick();notify('playing')}
 })
 canvas.addEventListener('dblclick',()=>{if(i===18&&opts.interact){s.timer=0;s.counting=false;tick()}})
 function paintNow(){
  s.date=new Date();s.cpu=performance.now()-s.cpuLast<6000?s.cpu:undefined
  let previous=s.backend;render(C,i,v,t,I,s,opts);if(previous!==s.backend)notify('backend')
 }
 function frame(now){
  raf=0
  if(!ready||!run||document.hidden||pausedByHost)return
  if(prior!=null&&now-prior<1000/(opts.eco?15:30)-1){raf=requestAnimationFrame(frame);return}
  let raw=prior==null?0:Math.max(0,(now-prior)/1000),dt=Math.min(.12,raw)
  prior=now;t+=dt*opts.speed/100
  let spring=1-Math.exp(-dt*6.3);s.x+=(target.x-s.x)*spring;s.y+=(target.y-s.y)*spring
  if(s.counting)s.timer+=raw
  s.rings=s.rings.filter(p=>t-p.t<1.5).slice(-12)
  paintNow();raf=requestAnimationFrame(frame)
 }
 function tick(){
  if(raf)cancelAnimationFrame(raf);prior=null;raf=0
  if(!ready||document.hidden||pausedByHost)return
  paintNow();if(run)raf=requestAnimationFrame(frame)
 }
 function quality(){
  const width=opts.eco?1280:1920
  if(canvas.width!==width){canvas.width=width;canvas.height=width*9/16}
  canvas.style.filter=opts.brightness===100?'':'brightness('+opts.brightness+'%)'
 }
 function update(k,value){
  if(!Object.hasOwn(opts,k))return
  if(k==='accent'){if(!/^#[0-9a-f]{6}$/i.test(value))return}
  else if(k==='eco'||k==='interact'||k==='lite')value=value===true||value==='true'||value===1
  else {value=Number(value);if(!Number.isFinite(value)||value<1||value>200)return}
  opts[k]=value;if(k==='interact'&&!value){s.over=false;s.x=s.y=target.x=target.y=0;s.rings=[]}
  if(k==='eco'||k==='brightness')quality()
  if(!run||k==='eco'||k==='lite')tick()
 }
 const parsed=x=>typeof x==='string'?JSON.parse(x):x
 window.livelyPropertyListener=update
 window.livelyWallpaperPlaybackChanged=v=>{try{pausedByHost=!!parsed(v).IsPaused;tick()}catch{}}
 window.livelySystemInformation=v=>{try{let d=parsed(v);if(d.CurrentCpu!=null&&Number.isFinite(+d.CurrentCpu)){s.cpu=+d.CurrentCpu;s.cpuLast=performance.now()}}catch{}}
 window.livelyAudioListener=v=>{try{let bins=parsed(v);if(!bins?.length)return
  if(!s.audio||s.audio.length!==bins.length)s.audio=Float32Array.from(bins)
  else for(let n=0;n<bins.length;n++)s.audio[n]=s.audio[n]*.56+bins[n]*.44
 }catch{}}
 document.addEventListener('visibilitychange',tick)
 async function select(id,edition,settings,src){
  const rev=++revision;ready=false;t=0;opts={...settings};i=id;v=edition;quality()
  target={x:0,y:0};s={x:0,y:0,over:false,rings:[],timer:0,score:0,caught:{},track:true}
  notify('loading');tick()
  try{
   const [bot,bg]=await Promise.all([image(src.bot),src.bg?image(src.bg):null])
   if(revision!==rev)return false
   I={bot,bg,pixel};ready=true;tick();notify('ready');return true
  }catch(e){if(rev===revision){ready=false;notify('error',e.message)}return false}
 }
 window.d3Motion={width:1920,height:1080,duration:20,fps:60,renderAt(time,out){
  if(!ready)return false;run=false;if(raf)cancelAnimationFrame(raf);raf=0
  render((out||canvas).getContext('2d'),i,v,time,I,{},opts);return true
 }}
 return {select,update,settings:()=>({...opts}),toggle(){run=!run;tick();return run},get playing(){return run},get ready(){return ready},get backend(){return s.backend||''}}
}
function solo(id,v,options,src){
 let el=document.getElementById('stage'),p=startEngine(el,drawWorld,(s,m)=>{if(s==='error')document.getElementById('error').textContent=m})
 p.select(id,v,options,src)
 document.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();if(parent===window)p.toggle();else parent.postMessage({type:'aero-status',kind:'toggle'},'*')}if(e.key.toLowerCase()==='f'){if(document.fullscreenElement)document.exitFullscreen();else el.requestFullscreen?.()}})
}
function wallpaper(id,v,prefs,src){
 let program
 if(id<24)program=[paint,drawWorld,startEngine,solo].map(f=>f.toString()).join('\n')
 else {
  const n=id-24,one={...BANK,parts:{[n]:BANK.parts[n]}}
  program='const BANK='+JSON.stringify(one)+',FIELD='+JSON.stringify({[n]:FIELD[n]})+';\n'+[parameters,pipeline,drawField,drawWorld,startEngine,solo].map(f=>f.toString()).join('\n')
 }
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Aero AI · '+label(id,v)+'</title><style>body{margin:0;overflow:hidden;color:white;background:#060919}canvas{display:block;width:100vw;height:100vh;object-fit:cover;touch-action:none}#error{position:absolute;inset:5% auto auto 5%}</style><canvas id="stage" width="1920" height="1080" aria-label="'+label(id,v)+'"></canvas><div id="error"></div><script>'+program+'\nsolo('+[id,v,prefs,src].map(o=>JSON.stringify(o)).join(',')+')<\/script></html>'
}
function pack(id,v,prefs,jpg,bot,bg){
 let scene=worlds[id],assets={'aero.webp':bot},src={bot:'aero.webp'}
 if(bg){assets['scene.webp']=bg;src.bg='scene.webp'}
 return livelyFile(label(id,v),scene.hint,wallpaper(id,v,prefs,src),jpg,{...prefs,inputAllowed:[2,4,17,18,29,41].includes(id)},scene.mode,assets)
}

;
function livelyFile(title,desc,html,thumb,prefs={},mode='',extras={}){
 const zip=archive(),enc=new TextEncoder()
 const info={Title:title,Author:"SocialMania99",Desc:desc,Contact:"https://www.socialmania99.com/wallpapers/engine/",Type:mode==='audio'?2:1,FileName:"index.html",Thumbnail:"thumbnail.jpg",Preview:null,Arguments:"--pause-event true"+(mode==='cpu'?" --system-information true":""),IsAbsolutePath:false,Tags:["Aero AI","Interactive"],Version:1}
 let props={}
 function slider(k,text,min,max,value){props[k]={type:'slider',text,min,max,value:prefs[k]??value,step:1}}
 function box(k,text,value){props[k]={type:'checkbox',text,value:prefs[k]??value}}
 slider('speed','Motion speed (%)',20,200,100);slider('brightness','Brightness (%)',20,120,100)
 if(mode!=='legacy'){slider('scale','Aero size (%)',55,145,100);slider('density','Effect density (%)',25,150,100);if(prefs.accent)props.accent={type:"color",text:"Accent light",value:prefs.accent}}
 if('lite' in prefs)box('lite','Lite playback',false)
 if(prefs.inputAllowed)box('interact','Input',true);box('eco','Low power mode',false)
 const put=(n,b)=>zip.add(n,typeof b==='string'?enc.encode(b):b)
 put("LivelyInfo.json",JSON.stringify(info,null,2));put("LivelyProperties.json",JSON.stringify(props,null,2))
 put("index.html",html);put("thumbnail.jpg",thumb)
 for(let [k,v] of Object.entries(extras))put(k,v)
 return zip.finish()
}
function thumbnail(canvas){
 const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(canvas,0,0,480,270)
 return Uint8Array.from(atob(c.toDataURL('image/jpeg',.88).split(',')[1]),x=>x.charCodeAt(0))
}
function wrapLegacy(html){
 function bridge(p){
  let pause=false,wal=document.getElementById('screen')
  window.livelyPropertyListener=function(k,v){
   if(k==='speed')p.speed(+v/100)
   if(k==='brightness')wal.style.filter=+v===100?'':'brightness('+v+'%)'
   if(k==='eco')p.quality(!!v)
   if(k==='interact')wal.style.pointerEvents=v?'auto':'none'
  }
  window.livelyWallpaperPlaybackChanged=function(v){
   try{let s=typeof v==='string'?JSON.parse(v):v
   if(s.IsPaused&&p.playing){pause=true;p.toggle()}else if(!s.IsPaused&&pause){pause=false;if(!p.playing)p.toggle()}}catch{}
  }
 }
 if(!html.includes('p.show(q);'))throw Error('Missing player')
 return html.replace('p.show(q);',()=> '('+bridge.toString()+')(p);p.show(q);')
}
;["Ribbons of light roll over a sleeping valley.", "Steam curls above the cup as traffic passes outside.", "Guide the koi with the pointer. Tap the water for ripples.", "A lighthouse sweeps the bay as seabirds fly home.", "Steer the tunnel through a series of turns.", "Slow waves travel along the contour lines.", "Planets trace their paths around a warm sun.", "Threads of starlight circle a bright galactic core.", "Lively audio changes the frequency of the particle pattern.", "Lively audio drives the skyline and its reflection.", "The ribbons follow the sound from Lively.", "Fireflies light the path between the trees.", "Wind lifts fine sand from the dunes.", "A garden of paper flowers turns in the breeze.", "A prism splits a beam of light into seven colors.", "Falling lines of type dissolve into the dark.", "The skyline scrolls past under a pixel sunset.", "Tap to start or reset. Steer Aero to catch falling stars.", "Tap to start or pause. Double-click to reset.", "A split-flap clock follows local time.", "Lively supplies CPU readings. Otherwise a local clock is shown.", "Snow settles inside a miniature glass world.", "Hot air carries embers above the kiln.", "An analog dial keeps local time.", "Hot dust curls around a dark gravitational lens.", "A thin metallic film folds and catches the light.", "Sunlight scatters across the bottom of a pool.", "Cloud banks drift past a low sun.", "Neon arches pass over a wet runway.", "Move the pointer to turn the gem and shift its highlights.", "Mist lifts between distant ridges.", "Layers of light curl into a rotating flower.", "Tiles rise and fall like a staircase in motion.", "Rings cast a shadow over a banded gas giant.", "A circular light meter reacts to audio in Lively.", "Five drops of metal merge and separate.", "The edge of a Julia set slowly changes shape.", "Light travels along a network of printed circuits.", "Lively audio drives the intensity of the electrical arcs.", "A neon road runs toward the sunset.", "Bubbles rise through shafts of sunlight.", "Guide the camera through a twisting gyroid surface.", "Six colored ribbons weave over and under each other.", "Fireflies rise as the meadow darkens."].forEach((hint,i)=>worlds[i].hint=hint);const FIELD=fields;

async function run(row,prefs){
 const s=worlds[row.i],art=async k=>k?assetUrl('engine/'+k+'.webp') : null
 const [bot,bg]=await Promise.all([art(s.bot),art(s.art)])
 const pref={...defaults(row.i,row.v),...prefs}
 return {html:wallpaper(row.i,row.v,pref,{bot,bg}),save:(thumb,opts)=>pack(row.i,row.v,{...pref,...opts},thumb,un64(bot.split(',')[1]),bg?un64(bg.split(',')[1]):null),pref}
}
return {worlds,run,defaults}
})()
const Studies=(()=>{
function illustrate(c,n,time,logo,S={}){
const {abs,sin,cos,sqrt,exp,PI:pi,floor,round,pow,max,min,atan2,hypot}=Math,T=2*pi,
mod=(x,m=1)=>((x%m)+m)%m,a=T*mod(time,24)/24,phase=(speed=1,off=0)=>mod(a*speed/T+off),cl=x=>max(0,min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),rnd=i=>mod(sin(i*127.1+17.3)*43758.545),times=(m,g)=>{for(let j=0;j<m;j++)g(j,rnd(j),rnd(j+800),rnd(j+361))},
iv='#fff4d7',ink='#142439',white='#ffffff',mint='#72f6de',sun='#ffbc47',red='#ee4937',blue='#1e57b2',black='#040e21',X=S.x||0,Y=S.y||0,
fade=(v,f)=>{let o=c.globalAlpha;c.globalAlpha*=cl(v);f();c.globalAlpha=o},
at=(x,y,s,b,f)=>{c.save();c.translate(x,y);c.rotate(b);c.scale(s,s);f();c.restore()},
stops=(g,p)=>{p.forEach((k,i)=>g.addColorStop(i/(p.length-1),k));return g},
G=(x,y,u,v,...p)=>stops(c.createLinearGradient(x,y,u,v),p),
Z=(x,y,r,...p)=>stops(c.createRadialGradient(x,y,0,x,y,r),p),
finish=(k,w)=>{if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.fillStyle=k;c.fill()}},
R=(x,y,w,h,k,r=0)=>{if(r){c.beginPath();c.roundRect(x,y,w,h,r);finish(k)}else{c.fillStyle=k;c.fillRect(x,y,w,h)}},
O=(x,y,r,k,h=r,b=0,l=0)=>{c.beginPath();c.ellipse(x,y,abs(r),abs(h),b,0,T);finish(k,l)},
ring=(x,y,r,k,l=2,h=r,b=0)=>O(x,y,r,k,h,b,l),
glow=(x,y,r,k)=>O(x,y,r,Z(x,y,r,k,k.slice(0,7)+'00')),
P=(p,k,w=0)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);finish(k,w)},
L=(x,y,u,v,k,w=2)=>P([x,y,u,v],k,w),
D=(d,k,w=0)=>{let p=new Path2D(d);if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(p)}else{c.fillStyle=k;c.fill(p)}},
curve=(x,y,u,v,f,g,j,h,k,w=2)=>{c.beginPath();c.moveTo(x,y);c.bezierCurveTo(u,v,f,g,j,h);finish(k,w)},
mask=(d,f)=>{c.save();c.clip(new Path2D(d));f();c.restore()},
sky=(...p)=>R(-5,-5,1610,910,p.length===1?p[0]:G(0,0,0,900,...p)),
poly=(x,y,r,m,k,b=0,w=0)=>{let p=[];times(m+1,i=>p.push(x+r*cos(b+i*T/m),y+r*sin(b+i*T/m)));P(p,k,w)},
star=(x,y,r,k,b=0)=>at(x,y,r,b,()=>D('M0 -1Q.07 -.08 .7 0Q.07 .08 0 1Q-.07 .08 -.7 0Q-.07 -.08 0 -1',k)),
stars=(m=85,h=700,k=iv)=>times(m,(j,u,v,w)=>fade(.55+.38*sin(a*(j%4+1)+j),()=>j%11?O(1600*u,h*v,1+1.9*w,k):star(1600*u,h*v,4+6*w,k))),
ridge=(y,h,k,m=10,z=0,dx=0)=>{let p=[-200,990];for(let i=-1;i<=m+1;i++)p.push(i*1600/m+dx,y-h*rnd(i+z));P([...p,1800,990],k)},
pine=(x,y,h,k)=>{R(x-h*.021,y-h,h*.042,h,k);times(4,j=>{let r=h*(.126+.029*j),v=y-h+j*h*.155;P([x,v,x-r,v+h*.43,x+r,v+h*.43],k)})},
cloud=(x,y,s,k)=>at(x,y,s,0,()=>D('M-175 0Q-168 -35 -122 -35Q-111 -80 -62 -71C-41 -174 80 -169 98 -79Q167 -95 170 -39Q215 -40 240 0Z',k)),
bird=(x,y,s,k,b=0)=>at(x,y,s,b,()=>{let y=-14-15*sin(12*a+x*.01);curve(-40,y,-21,y,-4,-6,0,1,k,4);curve(0,1,6,-5,27,y,42,y,k,4)}),
sunbeams=(k)=>times(6,(i,u,v)=>P([200+u*1300,-10,260+u*1300+150*v,-10,-460+u*1300,920,-660+u*1300,920],k)),
sol=(x,y,r,k)=>{glow(x,y,r*2,k+'77');O(x,y,r,k)},
// Central chest inlay stays on the shell as the torso turns. +/-2 denotes rear view.
bot=(x,y,h,tilt=0,dir=0,pose='idle')=>at(x,y,h/244,tilt,()=>{if(window.__hideBot)return;
 const back=abs(dir)>1,q=back?0:dir,metal=G(-65,0,60,24,'#738da1','#d1e2ec',white,'#e8f2f2','#91a8c1'),caseK='#203249',light='#75edff',drop=2.6*sin(a*4+n)
 function enamel(x,y,w,h,r,k,line=3){R(x-line,y-line,w+line*2,h+line*2,caseK,r+line);R(x,y,w,h,k,r)}
 function arm(sign){
  at(sign*43,47,1,-sign*(pose==='lift'?2.31:pose==='wave'&&sign>0?2.58+.32*sin(a*10):pose==='read'?.84:pose==='fly'?1.39:.32+.11*sin(a*4+sign)),()=>{
   O(0,0,14,caseK);enamel(-13,2,26,53,13,metal);R(-12,10,24,4,blue,2);R(-11,14,22,2,light,1);R(-9,46,18,4,'#718c9f',2)
  })
 }
 arm(-1);arm(1)
 R(-23,92,46,16,caseK,8);R(-17,104,34,6,light,3)
 if(pose!=='read'){glow(0,111,26,'#48e9ff90');O(0,111,10,white,1.8)}
 enamel(-42,29,84,69,30,metal)
 curve(-37,78,-31,98,29,98,36,78,'#728b9e',1.8)
 if(back){for(let i=-1;i<2;i++)R(-13,64+i*6,26,3,'#607c90',1)}
 else if(logo){let w=25*sqrt(1-.81*q*q);c.drawImage(logo,25*q-w/2,55,w,17)}
 at(0,-24+drop,1,.037*sin(a*3+n)-q*.06,()=>{
  let g=back?-1:1
  L(g*40,-53,g*48,-84,caseK,6);L(g*40,-53,g*48,-84,'#bccbd9',2)
  glow(g*48,-84,18,'#61ebff99');O(g*48,-84,6.5,caseK);O(g*48,-84,5,light)
  for(let d of [-1,1]){enamel(d*81-13,-19,26,48,13,metal);R(d*89-3,-12,6,33,'#088ad3',3)}
  enamel(-81,-57,162,118,53,metal,3.7)
  curve(-68,-27,-40,-69,43,-64,66,-29,'#ffffffcc',3)
  if(back){curve(-72,18,-43,42,38,42,73,18,'#7f97a4',2);R(-14,33,28,3,caseK,2);R(-9,33,18,2,light,1);return}
  at(q*20,2,1,0,()=>{
   c.scale(1-.22*q*q,1)
   enamel(-69,-46,138,91,41,G(-10,-47,12,45,'#34465b','#071326','#031023','#17334c'),2)
   curve(-55,-28,-40,-47,11,-45,32,-40,'#819aa98c',3)
   curve(-53,29,-23,49,22,46,50,31,'#304f6c',2)
   for(let d of [-1,1]){let bx=25*d+q*11,blink=1-.89*cl((cos(a*5+.71*n)-.987)*88);glow(bx,1,22,'#14ceff5e');R(bx-5.5,1-14*blink,11,28*blink,light,6);R(bx-3,1-12*blink,6,24*blink,'#d4ffff',4)}
  })
 })
})
c.save();c.scale(c.canvas.width/1600,c.canvas.height/900);c.lineJoin='round';c.lineCap='round'
switch(+n){


case 1:{
 sky('#337889','#9bded0','#fce5ad')
 sol(495,360,116,'#fff0bc')
 times(3,i=>{let y=480+i*76,w=2**(i+1);c.beginPath();c.moveTo(-1,950);for(let x=-5;x<=1610;x+=8)c.lineTo(x,y+42*sin(x*T/1600*w+a*w)+20*sin(x*T/400+a*w));c.lineTo(1610,950);finish(['#76b5ac','#377783','#245262'][i])})
 for(let j=0;j<3;j++){let x=mod(j/3-phase(3))*2010-250;R(x,130,17,660,'#173d4d');R(x-43,165,100,10,ink)}
 L(0,175,1600,175,ink,4);L(0,203,1600,203,ink,1.4)
 for(let i=0;i<4;i++){c.beginPath();c.roundRect(79-i*22,58-i*21,1442+i*44,628+i*44,100+i*22);finish(['#e7c69d','#aa7552','#1e3a3c','#102836'][i],30)}
 R(0,737,1600,175,'#112736');R(0,712,1600,42,'#ce9364');R(0,728,1600,9,'#ffd58c')
 P([130,80,480,80,878,685,750,685],'#fffde62e')
 R(1320,59,81,626,'#123745')
 O(1130,728,178,'#723e36',14);bot(1110,573,330,.09,-.58,'read')
 P([946,629,1040,658,1145,628,1132,699,1040,720,958,696],'#ae3e2a');L(1040,658,1040,720,iv,4)
 ring(528,665,27,iv,9);R(422,613,96,96,iv,18);O(470,619,47,'#7e442b',9)
 times(3,i=>curve(457+15*i,596,505+28*sin(a*5+i),548,403+16*sin(a*3+i),525,462+30*sin(a*4+i),475,'#ffffff70',5))
 times(43,(i,u,v,w)=>O(388+u*445+32*sin(a+i),150+540*phase(1,v),w*3.7,'#fff7d88a'))
 break}
case 2:{
 sky('#2d1f30','#d5341c','#ffb444')
 O(1044,427,258,'#ffbd49')
 times(18,(i,u,v,w)=>{let p=phase(2,u);O(946-p*654+v*74,409-650*p,45+215*p,'#48212b',55+111*p)})
 ridge(716,221,'#a63123',14,4)
 P([0,776,591,514,865,397,1007,402,1552,715,1680,950,0,950],'#491b28')
 P([460,713,820,439,878,396,1017,399,1193,498,1000,446,1140,620,949,436,867,542,886,437],'#ec4321')
 P([601,658,877,400,998,399,950,415,906,414,858,434],sun)
 glow(936,382,195,'#ff882dcd')
 ridge(830,119,'#251527',11,13)
 P([0,606,239,599,472,624,591,664,484,707,420,905,0,905],black)
 bot(364,506,210,-.14,2);P([299,519,128,521+15*sin(a*6),188,549,129,568+11*cos(6*a),307,548,399,538,418,516],red)
 times(150,(i,u,v,w)=>{let p=phase(1+i%3,u);let x=1780*v-920*p+50*cos(a*4+i),y=940-1000*p;fade(sin(pi*p),()=>L(x,y,x+2+w*14,y+w*13,i%3?sun:'#ffe7b2',1+w*4))})
 break}
case 3:{
 sky('#140f1c','#4b1429')
 let x=880+X*504+92*sin(2*a),y=440+Y*273+60*sin(a*3)
 times(9,i=>ring(x,y,90+i*44,'#ffd59d26',1.5))
 times(35,(i,u,v,w)=>{let b=i*T/35+a*.0+.25*sin(a*2+i*.2);let p=[];times(28,j=>{let d=phase(-2,j/28+u),r=61+1260*d,f=b+1.7*d+.39*sin(a*2+d*6+i*.18);let xx=x+r*cos(f),yy=y+r*sin(f);p.push(xx,yy);O(xx,yy,1.4+6*(1-d)*w,i%3?'#ff836e':'#ffce91')});})
 glow(x,y,156,'#ff7a49db');ring(x,y,64,'#ffc66d',2)
 bot(x,y,128,-.25+.25*sin(a*2),-.45,'fly')
 break}
case 4:{
 sky('#1e1e3d','#542556','#113547')
 times(70,(i,u,v,w)=>{let x=phase(i%2?1:-1,u)*2000-200,y=236+v*460,r=13+60*w,k=['#ffa45d','#e5316f','#688dec','#23bdc8','#ffe795'][i%5];glow(x,y,r*2,k+'55');O(x,y,r,Z(x,y,r,k+'44',k+'80',k+'00'));O(x,843,r*.65,k+'38',150*w)})
 R(0,755,1600,160,ink);R(0,753,1600,8,'#cea9b2')
 times(30,(i,u,v,w)=>L(u*1600,780+v*120,u*1600+w*122,780+v*120,'#d4edf73a',2+w*4))
 let y=602+5*sin(a*6);O(1080,774,159,'#0b1229',17);bot(1090,y,282,.07,-.5)
 at(947,y-218,1,-.12,()=>{L(0,-181,0,216,ink,14);L(0,-181,0,216,iv,7);curve(0,215,0,251,51,260,56,218,iv,9)
 D('M-269 0Q-251 -155 0 -165Q245 -158 269 0Q208 -49 140 0Q68 -41 0 0Q-56 -41 -137 0Q-196 -42 -269 0','#fe4354')
 D('M0 -165Q144 -128 140 0Q69 -42 0 0Q-61 -41 -137 0Q-110 -126 0 -165','#cb2545')
 D('M0 -165L0 0Q-48 -39 -137 0Q-106 -125 0 -165','#ff7869')})
 times(111,(i,u,v,w)=>{let p=phase(6+floor(w*6),v),x=u*1800-p*149;L(x,1020*p-100,x-6,1020*p-58,'#ceeaff59',1.6)})
 break}
case 5:{
 sky('#125353','#479381','#f5ce83')
 sunbeams('#ffedbb14')
 times(36,(i,u,v,w)=>O(1600*u,910-180*v,40+120*w,i%3?'#194f44':'#267660',120,-.9+.5*v+.1*sin(a*3+i)))
 bot(357,567+10*cos(a*3),274,.13,.71,'wave')
 L(445,529,553,402,iv,9);ring(566,363,48,sun,9)
 times(16,(i,u,v,w)=>{let p=phase(1+i%2,u),x=557+p*(520+790*v),y=362-460*p+300*p*sin(a*2+i),r=9+220*w*p;fade(min(1,(1-p)*5),()=>{O(x,y,r,Z(x,y,r,'#ffffff03','#a8fffb13','#ecfaff40'));ring(x,y,r,G(x-r,y-r,x+r,y+r,'#dffbff','#58edff','#ffafb9','#ffe788'),3);curve(x-.78*r,y-.4*r,x-.67*r,y-.65*r,x-.46*r,y-.78*r,x-.35*r,y-.8*r,white,max(2,r*.047));O(x+r*.45,y+r*.55,r*.1,'#ffffff94',r*.05,-.6)})})
 break}
case 6:{
 sky('#185fa2','#68c7e5','#fcedbd')
 times(3,j=>{let k=['#badfeb',iv,'#efb38d'][j],y=482+j*203;R(0,y,1600,610,k);times(12,(i,u,v,w)=>{let x=phase(j+1,i/12)*3000-700;cloud(x,y+1,1+u*1.36,k);O(x-70,y-20,132,k,68*v+71)})})
 at(956+52*cos(a),462+24*sin(a*2),.95,.08*sin(a*2),()=>{
  for(let d of [-1,1])L(83*d,63,61*d,268,ink,4)
  D('M-86 100C-101 29 -231 -59 -231 -182C-231 -491 231 -491 231 -182C231 -54 117 26 86 100Z','#c22e24')
  for(let s of [.77,.54,.28]){c.save();c.scale(s,1);D('M-86 100C-101 29 -231 -59 -231 -182C-231 -491 231 -491 231 -182C231 -54 117 26 86 100Z',s===.54?red:'#ffbf58');c.restore()}
  R(-89,85,178,27,ink,8);bot(0,219,151,.04,-.52,'wave');R(-73,249,146,90,'#965039',17);R(-78,247,156,18,sun,5)
  times(6,i=>L(-58+i*23,269,-58+i*23,329,'#e68949',6))
 })
 times(5,(i,u,v)=>bird(245+230*u+92*cos(a),225+92*v,.54,ink))
 break}
case 7:{
 sky('#f9edd4')
 const k=i=>'hsl('+mod(a*360/T+i*112,360)+' 76% 49%)'
 at(802,173,1,.13*sin(a*2),()=>{
 L(0,-240,0,0,ink,6);L(-470,0,470,0,ink,8);O(0,0,17,ink)
 for(let i of [-1,1])at(459*i,0,1,-.2*sin(a*2+i),()=>{
  L(0,0,0,i>0?466:287,ink,4)
  if(i===1){O(0,263,153,k(1));R(-140,438,280,146,ink,72);bot(0,460,160,.11,-.6,'fly')}
  else{L(-180,174,185,174,ink,6);L(-173,174,-173,362,ink,4);O(-173,419,89,ink);L(175,174,175,447,ink,4);P([175,317,30,592,320,592],k(2));ring(0,338,147,k(3),26)}
 })
 L(0,0,0,270,ink,4);at(0,271,1,a,()=>{O(0,0,131,k(0));D('M0 -131A131 131 0 0 0 0 131Z',ink);O(0,0,11,iv)})
 })
 break}
case 8:{
 sky('#ffd7b5','#fff4cc')
 times(11,i=>P([160*i-64,0,160*i+64,0,160*i,105+20*sin(a*3+i)],[red,'#32b6ad',sun,'#675185'][i%4]))
 at(430,697,1,-.88,()=>{R(-170,-77,280,154,'#243750',26);R(41,-98,80,196,red,11);R(-81,-75,38,151,sun)})
 O(334,780,102,ink);O(334,780,57,'#53c8b2');O(334,780,12,iv)
 bot(1212,674,313,.12,-.5,'lift');P([1095,581,1273,559,1146,392],red);O(1146,391,28,sun)
 function pop(dt){times(148,(i,u,v,w)=>{let p=dt-.27*w;if(p<0||p>3)return;let x=513+(516+694*u)*(1-exp(-p*1.4)),y=604-(314+870*v)*p+484*p*p;at(x,y,1,i+p*7,()=>R(-8,-12,19*cos(12*p+i),23,[red,'#148b86','#725889','#e99719'][i%4]))})}
 pop(phase(6)*4);if(S.tap!=null)pop(time-S.tap)
 break}
case 9:{
 sky('#0d1232','#8551ac','#0a1d41')
 times(29,(i,u,v,w)=>{let d=i%2?1:-1;at(-21+u*1640,d===1?914:-16,.52+v*1.21,(d===1?0:pi)+.7*(u-.5),()=>{
 let h=120+310*abs(u-.49)*2+64*w
 P([-104,0,-67,-h,16,-h-102,90,-h-20,109,21],G(-20,-h,67,0,'#65dbed','#47388f','#182245'))
 P([-11,0,16,-h-102,91,-h-20,109,21],'#120e46a9');P([-65,-h,16,-h-102,-11,-h+84],'#e8ffff81')
 L(16,-h-102,-11,0,'#ccfaff99',3)
 if(i%3===0)star(16,-h-102,10+8*sin(i+a*4),iv)})})
 ridge(920,174,black,18)
 bot(727,505+10*sin(4*a),232,-.07,.55)
 L(825,529,883,565,iv,4);R(854,557,60,88,ink,8);R(862,570,44,62,sun,5);glow(885,599,170+11*sin(11*a),'#ffbb46ed');O(884,604,15,iv,20)
 break}
case 10:{
 sky('#073960','#051837','#04091f');sunbeams('#57ddec0a')
 times(75,(i,u,v,w)=>O(1600*u,960*phase(-1,v)-30,w*3,'#95fcf77d'))
 function jelly(x,y,s,off){at(x,y,s,.14*sin(a*2+off),()=>{
 let b=a*4+off,w=250+18*sin(b);glow(0,-41,390,'#6172ff73')
 times(23,(i,u,v,w)=>{let p=[];times(35,j=>{let t=j/34;p.push((u-.5)*(352-123*t)+sin(10*t-b+i)*45*t+72*t*sin(t*6-b*.5),j*(9+13*v)-39)});P(p,i%4?'#b299fe98':'#ffbbd9ce',2+5*w)})
 c.scale(w/250,1-.073*sin(b));D('M-250 0C-250 -322 250 -322 250 0Q0 93 -250 0',G(0,-245,0,61,'#e4fdff','#6996fbc9','#aa61e7db','#ffaff6'))
 times(13,i=>{let v=(i-6)/6;curve(0,-239,v*138,-222,v*254,-166,v*248,44-44*v*v,'#f6fdff64',3)})
 ring(0,0,249,'#ffc5ed',5,44)
 })}
 jelly(332,245+33*cos(a*2),.36,2);jelly(1364,569+31*sin(a*2),.33,1)
 jelly(996,330+44*sin(a*2),1,0)
 bot(477+36*cos(a),591+22*sin(2*a),193,-.44,.7,'fly')
 break}


case 11:{
 sky('#110b29','#081221')
 glow(820,473,607,'#0c72964a')
 at(826,450,1,-.38,()=>{
 times(112,(i,u,v)=>{let p=[],d=i/111;times(116,j=>{let b=j*T/115,r=340+102*cos(2*b+a+2*d)+67*d;p.push(r*cos(b)*1.19,r*sin(b)*.76+132*sin(3*b+a*2-d*2.6))});P(p,G(-410,-55,390,-45,'#ff81ae5c','#8866fa79','#64bfff92','#d2fff79a'),i%18===0?2.8:1.32)})})
 bot(796+35*sin(a*2),455+18*cos(a*3),130,.28*sin(a*2),.52,'fly')
 break}
case 12:{
 sky('#dc7524','#ffcc56')
 for(let j=-1;j<7;j++)for(let i=-1;i<11;i++){
 let x=161*i+80*(j%2),y=139*j,k=rnd(i+j*17)
 poly(x,y,89,6,k>.6?'#a74317':k>.25?'#f6901b':'#ffbc28',pi*.5)
 poly(x,y,78,6,'#ffc957',pi*.5,4)
 if(k>.76)curve(x-57,y-27,x-6,y-59,x+13,y-1,x+55,y-23,'#ffd564',7)}
 D('M-10 76Q134 75 169 135T360 132T652 70T1024 122T1346 103T1650 89V-10H-10','#ffe086')
 times(6,(i,u,v,w)=>{let p=phase(1+i%2,w),x=151+235*i,h=180+68*v+48*sin(a*2+i);R(x-21,-30,42,h,'#ffe086',20);O(x,h-52+(p**3)*975,16,'#ffe086',23)})
 function bee(x,y,s){at(x,y,s,.3*sin(a*4),()=>{
 O(-13,-35,21,iv,31+10*sin(a*29),-.6);O(16,-31,19,white,34+10*cos(a*29),.53)
 O(0,0,55,ink,33);R(-28,-29,18,58,sun,6);R(2,-32,19,64,sun,4);O(38,-4,5,white)})}
 bee(674+145*sin(a*3),497+69*cos(4*a),1.16)
 bee(427+194*cos(2*a),617+72*sin(a*5),.65)
 bee(1174+97*sin(2*a),685+37*sin(a*5),.91)
 glow(996,454,341,'#fffab48c');bot(1009,462+23*sin(4*a),274,.09,-.55,'wave')
 break}
case 13:{
 sky('#092633','#1e615e','#082638')
 glow(773,396,404,'#72e8b35e')
 times(27,(i,u,v,w)=>{let x=-142+1840*u;if(abs(x-758)>242){let k=i%2?'#0b343c':'#122b39';curve(x,858,x-75,530,x+80,300,x-85+142*w,-111,k,15+76*v);curve(x,399,x,184,x+184,229,x+239,-72,k,12+v*13)}})
 ridge(837,166,'#0c3435',40,19)
 times(48,(i,u,v,w)=>O(1600*u,939-118*v,12+41*w,'#051f29',50+130*v,(u-.5)*-1.8+.08*sin(3*a+i)))
 R(645,447,166,276,'#fff4ac26',41);R(635,422,186,41,'#8d6a46',8);R(663,480,10,167,'#fff4bc7e',6)
 ring(724,708,72,'#fbffbf72',4,11)
 glow(725,599,235,'#ffff773f')
 times(68,(i,u,v,w)=>{let x=i<12?724+50*sin(3*a+i):1500*u+50+60*sin(a*2+i),y=i<12?589+83*cos(a*2+i*4):170+v*590+46*cos(a*3+i),p=.63+.37*sin(a*(3+i%4)+i);glow(x,y,53*p,'#f0ff6175');O(x,y,(2+4*w)*p,'#fff993')})
 bot(951,532+18*sin(a*3),217,-.21,-.8)
 break}
case 14:{
 sky('#0c1233','#3c3463','#c17388')
 stars(50,527)
 function bloom(x,y,r,k,p){
 fade(smooth((1-p)*1.84),()=>{let s=1-(1-p)**3
 times(67,(j,u,v,w)=>{let b=j*2.39996,d=r*(.46+.57*u),dx=d*cos(b),dy=d*sin(b);let t=cl(s-.034-.23*(1-p))
 L(x+dx*t,y+dy*t+p**3*126,x+dx*s,y+dy*s+p**3*133,k,2+1.9*w);O(x+dx*s,y+dy*s+p**3*133,2.9,iv)})
 glow(x,y,130*(.2+s),k+'39')
 times(25,(j,u,v)=>L(x+(u-.5)*s*r*2,689+j*8,x+(u-.5)*s*r*2+v*119,689+j*8,k+'ad',1+3*v))})}
 ridge(682,101,'#241b42',14);R(0,665,1600,235,'#171b3b')
 times(75,(i,u,v)=>O(1600*u,659+v*7,2+3*v,sun))
 bloom(468,266,244,'#ff7d7a',phase(5));bloom(1237,349,190,'#ffbd4e',phase(6,.4));bloom(879,206,151,'#81ddff',phase(4,.87))
 R(0,792,1600,23,black);for(let x=85;x<1600;x+=277)R(x,765,33,160,black,9)
 bot(1024,709,199,-.14,2)
 for(let x of [110,1480]){L(x,0,x,57,ink,6);glow(x,142,184,'#eb413843');R(x-37,48,74,177,ink,13);O(x,136,59,'#fa4e39',78);for(let i=-2;i<3;i++)ring(x,136+i*21,58-3*i*i,'#ae3833',2,11)}
 break}
case 15:{
 sky('#172939','#181525')
 function cog(x,y,r,z,f,off,k){at(x,y,r/100,off+f*a,()=>{
 times(z,i=>at(0,0,1,T*i/z,()=>R(-8,-108,16,25,k,3)));ring(0,0,85,k,18);ring(0,0,66,k,3);times(6,i=>at(0,0,1,T*i/6,()=>R(-7,0,14,82,k)));O(0,0,22,k);O(0,0,10,ink);L(-6,-3,6,3,k,2)})}
 cog(225,241,320,30,1,0,'#344350');cog(572,578,160,15,-2,.14,'#bf7846');cog(1043,586,320,30,1,0,'#ebac5a')
 cog(1388,257,160,15,-2,.2,'#734d40')
 bot(656,290+7*sin(a*6),240,-.22,.68,'read')
 L(710,350,770,477,ink,24);L(710,350,770,477,'#adbcc2',11);glow(768,471,189+20*sin(60*a),'#ff9e31b0')
 times(100,(i,u,v,w)=>{let p=phase(13,v),x=768+(u-.33)*p*636,y=471-558*w*p+393*p*p;fade(1-p,()=>L(x,y,x+(u-.33)*25,y-16*w+21*p,iv,1+4*w))})
 star(768,471,43+28*sin(46*a),white)
 break}
case 16:{
 sky('#ffe7c4')
 times(17,i=>times(13,j=>O(91+24*i,127+24*j,3,'#a85d53')))
 P([0,835,998,666,1600,744,1600,900,0,900],'#e6ad94')
 times(5,(i,u,v,w)=>{let x=[239,537,854,1134,1405][i],y=[510,291,486,255,552][i]+44*sin(a*3+i)
 O(x-23,781+i*14,134,'#5f3e5447',19)
 at(x,y,1,.6*sin(a*2+i),()=>{
 if(i===2){R(-132,-12,264,127,ink,27);R(-132,-36,264,120,'#2ab5b2',27);bot(0,-121,216,.14,-.48,'wave')}
 else if(i===1||i===4){P([0,-139,140,112,-137,112],ink);P([-15,-163,124,91,-155,91],i===4?red:sun);times(4,j=>L(-18-j*22,-78+j*43,-12+j*22,-78+j*43,iv,10))}
 else {ring(13,35,111,ink,70);ring(0,0,111,i===3?blue:'#eb5054',70);ring(0,0,108,iv,5)}
 })})
 break}
case 17:{
 sky('#040c21','#1c1d42');stars(245,900)
 glow(1060,390,509,'#9f77dd88');sol(1090,402,272,'#f9e3bb');O(1082,389,271,black)
 let y=477+36*sin(a*2),x=691+82*cos(a)
 curve(-43,209,469,254,179,806+116*sin(a*2),x,y,'#c9ccf4',8)
 at(-118,440,1,-.39,()=>{R(-140,-640,369,1240,ink);R(124,-617,88,1102,'#b5c0d1');R(41,-615,71,1171,'#445884');times(10,i=>R(32,-549+i*111,182,19,ink));R(191,-315,75,387,'#646d97',12)})
 glow(1272,584,153,'#ffe3adba');star(1272,584,53+9*cos(a*7),white,.82)
 bot(x,y,262,.52+.19*sin(a*2),.51,'fly')
 O(801,2457,1785,'#3f94da');O(801,2471,1785,G(0,692,0,870,'#a8f5fb','#215ea0','#0a1646'))
 break}
case 18:{
 sky('#9c717c','#ffb78c','#ffd6b0');O(609,426,217,'#ffeac1')
 ridge(679,117,'#ad6c67',10,12);R(0,661,1600,245,'#e09c87')
 times(47,(i,u,v,w)=>L(110+u*1420+17*cos(a*3+i),664+233*v,180+u*1420,664+233*v,'#ffe7c69a',2+w*5))
 P([0,900,0,735,319,708,397,663,538,671,660,900],'#673b49');P([1600,610,1491,618,1318,799,1060,901,1600,901],'#38283a')
 times(84,(i,u,v,w)=>{let p=phase(1,u),x=p*2000-200,y=367+125*sin(T*p+a*.0)+176*(w-.5)+65*sin(2*a+i/10);bird(x,y,.17+.56*v,'#3b2435',-.16+.23*cos(2*a+i))})
 bot(424,581+5*sin(4*a),148,.1,2)
 break}
case 19:{
 sky('#030b1d','#0b334e','#217881');stars(79,680,'#a6e5e5')
 at(763+74*sin(a),345+35*cos(a*2),1,-.045*cos(a),()=>{
 let b=sin(a*3)
 times(3550,(i,u,v,w)=>{let x=u*1070-487,y=(v*2-1)*(176*sqrt(max(0,1-((u-.34)/.68)**2))*(1-.87*u))*min(1,sqrt(16*u)),bend=b*u**3*145
 if(u>.9)y+=(w>.5?-1:1)*(u-.90)*v*1060
 if(u<.03)x+=pow(.03-u,2)*48013
 if(i%7===0&&u>.3&&u<.56)y+=153*sin((u-.3)*pi/.26)*v
 O(x,y+bend+23*sin(8*u+2*a),1.14+2.27*w,i%4?'#7ddcea':'#cdfaff')})
 glow(-321,22+23*sin(1.24+2*a),33,'#a4ffffb9');O(-321,22+23*sin(1.24+2*a),7,white)})
 R(0,738,1600,162,'#031f36');times(68,(i,u,v)=>L(u*1600,740+v*172,36+u*1600+20*sin(4*a+i),740+v*172,'#387a91',3))
 at(1045,746+6*sin(a*6),1,.06*sin(4*a),()=>{P([-114,0,93,0,51,47,-66,47],black);L(-10,-167,-10,0,iv,4);P([-20,-157,-108,-24,-20,-24],iv);bot(43,-47,100,-.12,-.55)})
 break}
case 20:{
 sky('#09061d');glow(925,440,515,'#4337ad88')
 at(925,440,1,0,()=>{times(38,i=>{let d=phase(1,i/38),r=40*pow(34,d),b=.24*sin(4*d+a*2)
 fade(sin(pi*d),()=>{poly(0,0,r,6,i%4?'#835eed':'#66ffff',b,r*(i%4?.007:.029));if(i%4===0)poly(0,0,r*.935,6,'#eefaff',b,2)})
 })
 for(let i=0;i<6;i++){let p=[];times(75,j=>{let b=T*i/6+.24*sin(4*j/74+2*a),r=40*pow(34,j/74);p.push(r*cos(b),r*sin(b))});P(p,'#7275dd',3)}})
 bot(614+117*cos(a),481+129*sin(2*a),223,-.45+.38*sin(a),.61,'fly')
 break}


case 21:{
 sky('#280f28')
 function band(d,k){let r=38*34**d,b=a*2-d*5,x=800+210*sin(b),y=450+174*cos(b);O(x,y,r,k)}
 for(let i=46;i>=-5;i--){let d=(i+phase(1)*4)/44;band(d,['#231632','#ff7361','#fdb76f','#ffecd7'][mod(i,4)]);band(d-.002,'#3e1832');band(d-.003,['#35243e','#e65b4a','#f6ae66','#fcd9ac'][mod(i,4)])}
 let b=a*2;O(800+210*sin(b),450+174*cos(b),56,black)
 bot(800+345*sin(b+.6),450+199*cos(b+.6),233,-.7*sin(b),-.6,'fly')
 break}
case 22:{
 sky('#322537','#8c4353','#e99c71')
 R(0,665,1600,244,'#532e44')
 R(172,71,804,535,'#37273a',7);R(188,87,772,500,G(0,101,0,584,'#303468','#e88171','#ffd486'))
 sol(736,399,99,'#ffdc95')
 times(24,(i,u,v)=>{let y=403+159*u;R(188+i*32,y,34,590-y,'#5a3d62');times(4,j=>R(197+i*32,y+13+31*j,6,10,i%3?sun:ink))})
 R(559,78,19,515,'#3a2538');R(182,269,778,16,'#3a2538');R(130,587,899,23,'#e98d61')
 for(let i of [184,968]){R(i-85,14,164,646,'#823746',29);R(i-41,24,33,611,'#9e4350',16)}
 R(1094,194,368,18,ink);times(11,(i,u,v)=>{let h=70+60*v;R(1115+i*25,194-h,20,h,[sun,iv,red,'#54b7a0'][i%4])})
 R(102,746,1358,55,'#a04d3d');R(90,735,1392,25,'#e88b4f',8);for(let i of [162,1369])R(i,793,51,140,'#432839')
 at(354,726,1,.01,()=>{L(10,0,-65,-197,ink,19);L(-65,-197,90,-304,ink,19);O(-65,-197,25,sun)
 glow(106,-216,249,'#ffca56a1');O(111,-253,32,iv)
 at(89,-291,1,-.53,()=>P([-39,-22,42,-22,90,51,-88,51],'#35635d'))})
 R(722,552,351,171,'#351f36',18);R(735,563,325,146,'#272338',8)
 times(29,i=>{let h=31+55*(.5+.5*sin(i*.39+4*a))*(.68+.32*cos(i*.7+11*a));R(749+i*10,639-h/2,5,h,i%3?'#f38674':'#ffd183',4)})
 R(847,710,106,27,ink)
 bot(624,611+4*sin(a*4),261,.19,.51)
 for(let i=-3;i<=3;i++){let b=i*.35+.055*sin(a*2+i);O(1286+91*sin(b),526-59*cos(b),31,'#215753',146,b);L(1286,660,1286+186*sin(b),519-157*cos(b),'#799461',3)}
 P([1198,586,1372,586,1346,738,1220,738],'#e2a851')
 break}
case 23:{
 sky('#ffdb7a')
 let xx=623+126*cos(a)+648*X,yy=270+72*sin(a)+367*Y;O(xx,yy,84,iv)
 for(let i=0;i<9;i++){let x=229+i*141,y=540+151*cos(i*.69),h=68+121*(i%3)/2,b=atan2(y-yy,x-xx)
 let u=cos(b)*h*1.84,v=sin(b)*h*1.84
 P([x-37,y,x+37,y,x+37+u,y+v,x-37+u,y+v],'#bb5b44a1');O(x+u,y+v,37,'#bb5b44a1',15)}
 times(9,i=>{let x=229+i*141,y=540+151*cos(i*.69),h=68+121*(i%3)/2
 O(x,y,37,'#b44730',15);R(x-37,y-h,74,h,G(x-37,0,x+37,0,...(xx<x?['#ff8062','#bc3535']:['#bc3535','#ff8062'])));O(x,y-h,37,'#ffe7c2',15)
 if(i===5)bot(x,y-h-97+5*sin(4*a),164,.14,-.44,'fly')})
 break}
case 24:{
 sky('#060e18')
 if(!illustrate.islands){let list=[]
 for(let i=0;i<55000;i++){let x=rnd(i)*3.4-2.16,y=rnd(i+60000)*2.36-1.18,u=0,v=0,z=0;while(z<70&&u*u+v*v<4){let p=u*u-v*v+x;v=2*u*v+y;u=p;z++}if(z>6&&z<70)list.push([x+.52,y,z])}
 illustrate.islands=list}
 at(867,408,352+35*sin(a*2),.19*sin(a),()=>{
 for(let [x,y,z] of illustrate.islands){let r=.0028+.0026*sin(z*.47-4*a);R(x,y,r*2,r*2,z>17?iv:z>10?'#00c7ae':'#478cc6')}
 })
 P([0,765,377,776,578,900,0,900],'#153453')
 bot(292,671+6*cos(a*2),195,.16,.73)
 for(let d of [-1,1])L(452,590,457+d*70,783,'#af7355',11)
 at(434,583,1,-.32+.12*sin(2*a),()=>{R(-84,-10,187,20,iv);R(-20,-27,175,54,sun,8);R(125,-39,32,78,'#dc7542')})
 break}
case 25:{
 sky('#100b33','#672665','#f37785')
 stars(90,506)
 let k=G(0,184,0,605,'#fed499','#ff8a85','#ff5495')
 mask('M 1070 407 a225 225 0 1 0 -450 0 a225 225 0 1 0 450 0',()=>{R(600,170,491,201,k);times(13,i=>R(611,376+19*i,477,17-i,k))})
 for(let i=0;i<2;i++)for(let d of [-1,1])at(800,631,1,0,()=>{c.scale(d,1)
 P([46,0,214,-65,304,-54,494,-236-i*72,718,-141,838,-332,820,0],i?'#332251':'#9a3873')
 P([254,0,483,-263,579,-209,723,-409,849,-333,811,0],black)})
 R(0,631,1600,300,'#120d36')
 times(36,(i,u,v)=>{let p=phase(2,i/36),y=632+277*p*p,w=44+111*p+138*v,x=840+94*(u-.5)+34*sin(a*4+i);L(x-w,y,x+w,y,'#eb579fa3',1+8*p)})
 times(10,i=>L(800+(i-5)*117,631,800+(i-5)*370,990,'#753675',2))
 P([1164,731,1312,678,1600,580,1600,905,928,905],black);bot(1237,619+5*cos(a*5),151,.02,2)
 break}
case 26:{
 sky('#80bfc9','#ffe9ae');sol(339,225,105,'#fff6d1')
 times(7,i=>{let x=i*311-53,y=268+124*cos(i*3);P([x-481,770,x,y,x+444,770],'#779da0');P([x-133,y+140,x,y,x+123,y+139,x+22,y+77,x-45,y+143,x-62,y+88],iv)})
 for(let j=0;j<3;j++)times(29,(i,u,v)=>{let p=phase(-j-1,i/29);pine(2070*p-230,695+j*162,175+204*u,['#508283','#2a595c','#113940'][j])})
 L(-20,401,1650,49,ink,8)
 {
 let x=811+367*sin(a)
 at(x,397-x*.211,1,.045*cos(4*a),()=>{L(0,0,-10,113,ink,14);O(0,0,17,ink)
 R(-156,96,312,249,'#b33125',43);R(-145,122,288,139,ink,16);R(-138,130,273,124,'#76b2b7',16)
 bot(25,200,137,.04,-.7,'wave')
 R(-69,118,11,147,ink);R(-168,95,332,22,red,9);R(-152,268,301,10,iv);R(-126,306,249,10,red)})}
 times(9,(i,u)=>pine(2130*phase(-4,i/9)-237,998,290+179*u,'#092d37'))
 break}
case 27:{
 sky('#a2b7cc','#f5d8b0')
 O(1099,237,116,'#fff0bf')
 for(let j=0;j<3;j++)at((j+1)*-49*X,-Y*32*j,1,0,()=>{
 let k=['#8596aa','#546981','#26334c'][j]
 times(21,(i,u,v)=>{let x=105*i-194,y=183+138*j+rnd(i+j*18)*275
 R(x,y,106,930-y,k);R(x+13,y-27,64,31,k)
 if(i%3===2)L(x+32,y-113,x+32,y,k,3)
 if(j)for(let b=0;b<6;b++)for(let g=0;g<7;g++)R(x+10+14*b,y+15+g*30,6,14,rnd(g*13+i*123+b)>.72?'#ffd9a8':'#1728393a')})
 if(j===1){L(752,586,752,103,ink,7);R(738,156,28,170,ink);R(713,224,78,264,ink);R(685,282,130,390,ink);times(8,i=>R(696+i*14,316,3,183,'#92a4bd'))}
 })
 times(9,(i,u,v)=>bird(2060*phase(1,.09*u)-228,123+110*v+30*sin(2*a+i),.55,ink,.14))
 at(-X*176,-Y*94,1,0,()=>{R(855,726,973,302,black);R(833,706,992,41,'#172239');bot(1101,590+7*sin(3*a),228,.05,-.62)})
 break}
case 28:{
 sky('#22172c','#64344b','#aa5c49')
 glow(1159,484,510,'#ffb05c5c')
 curve(230,929,371,692,262,565,372,430,'#e3b582',8)
 times(63,(i,u,v,w)=>{let b=T*u+.15*sin(a*2+i),x=372+cos(b)*145,y=433+sin(b)*145
 if(u<.09||u>.86)return
 L(371,433,x,y,'#ffdeaaa1',1.7);times(7,j=>L(x,y,x+41*cos(b+(j-3)*.37),y+41*sin(b+(j-3)*.37),iv,1.3))})
 times(520,(i,u,v,w)=>{let p=phase(i%2+1,u),x=398+p*1454,y=428+173*sin(6*p-a*2+v*1.6)*smooth(p*3)+90*(w-.5)+p*106*cos(i);fade(sin(pi*p),()=>{if(i%17===0)at(x,y,.5+v,a*2+i,()=>{L(-28,0,0,0,iv);times(5,j=>L(0,0,18*cos((j-2)*.6),18*sin((j-2)*.6),iv,1))});else O(x,y,1+2*w,sun)})})
 bot(1152,430+69*cos(a*2),162,-.48,-.5,'fly')
 break}
case 29:{
 sky('#ffe8ae','#f6b17a');times(6,(i,u,v)=>cloud(2600*phase(1,i/6)-540,180+374*v,.3+u,iv))
 at(800,1041,1,.2*sin(a),()=>{
 times(27,i=>{let b=pi+T*i/54,x=642*cos(b),y=642*sin(b);at(x,y,1,b+pi/2,()=>{pine(0,22,88+121*rnd(i),i%2?'#246453':'#4d9460')})})
 O(0,0,650,'#44856b')
 for(let j=0;j<4;j++)times(31,i=>{let r=651-j*108,b=i*T/31+j*.09,u=b+T/31,v=b+.1;P([r*cos(b),r*sin(b),r*cos(u),r*sin(u),(r-120)*cos(v),(r-120)*sin(v)],['#4f9d72','#82bb73','#a0d27b','#74b26d'][floor(rnd(i+j*30)*4)])})
 })
 at(823+305*sin(a),191+57*sin(2*a),.91,.15*sin(2*a),()=>{bot(-16,-9,169,.09,.58,'fly')
 P([-233,10,300,31,-97,94],red);P([-97,94,300,31,-152,181],'#b22329');P([-152,181,300,31,-46,94],'#fff0c1')})
 break}
case 30:{
 sky('#617c9b','#efccad');O(1045,297,146,'#ffcd9d')
 times(7,(i,u,v)=>bird(190+u*522+78*sin(a*2),142+v*155,.4+u*.5,ink))
 for(let i=0;i<7;i++){
 let y=446+i*72,f=x=>y+(i*9+20)*sin(x*.009+a*(i+2)+i)+13*cos(x*.021-a*5);let p=[]
 for(let j=-8;j<=1612;j+=6)p.push(j,f(j))
 P([...p,1610,1100,-10,1100],['#6a909d','#477f97','#266080','#1e4c72','#113b60','#113253','#092647'][i]);P(p,iv,4+i*.67)
 times(17,(j,u,v)=>{let x=1600*u,p=[];for(let b=-50;b<46;b+=6)p.push(x+b,f(x+b)+18+24*v);P(p,'#b2e8eb8c',2)})
 if(i===2)at(990,f(990)+22,1,.27*cos(990*.009+a*(i+2)+i),()=>{
 L(0,-280,0,11,ink,10);P([12,-265,185,-74,12,-76],'#fff4d6');P([-13,-212,-126,-70,-13,-70],'#e88b5c')
 bot(-114,-42,130,.09,.41)
 P([-206,-10,228,-10,171,58,-133,58],red);R(-216,-15,447,14,ink)})}
 break}


case 31:{
 sky('#182037')
 let k=['#e84734','#f9bd30','#3776aa','#f2e7cc','#8aa6aa','#202c43']
 for(let j=0;j<7;j++)for(let i=0;i<13;i++){
  let x=-19+i*136,y=43+j*136,q=sin(3*a-i*.38-j*.65),s=abs(q)**.32,z=floor(rnd(i+13*j)*6)
  at(x,y,1,0,()=>{c.scale(s,1);R(-63,-63,126,126,k[(z+(q>0?1:0))%6]);if(z%3===1){O(0,0,45,k[(z+3)%6]);O(0,0,12,ink)}else if(z===2)P([-63,-63,63,63,-63,63],sun)})
 }
 R(603,247,398,399,ink);R(612,256,380,380,'#283750');ring(802,446,147,'#56bbbe',4);bot(802,446+16*sin(a*3),241,.11,-.34,'wave')
 break}
case 32:{
 sky('#162f43','#426177','#6e7285')
 times(41,(i,u,v,w)=>{let x=u*1600,y=v*510+220;glow(x,y,50+120*w,i%3?'#96b5d934':'#ffb5776e');O(x,y,11+23*w,i%3?'#7e92b658':'#ffd58050')})
 times(126,(i,u,v,w)=>{let p=phase(2+i%4,u),x=1615*v-24*p+3*sin(14*p+i),y=-154+p*1022,d=1+5*w
 L(x,y,x+3,y-21-105*w,'#bcddff38',d);O(x,y,d,'#89b4c5c9',1.55*d);O(x-d*.35,y+1,d*.47,iv)})
 for(let x of [184,646,1375])R(x,0,43,788,'#172438')
 R(0,724,1600,190,'#392732');R(0,718,1600,42,'#8e5144')
 R(312,627,316,86,red,13);R(323,639,307,62,'#e9bb8e');R(363,571,263,55,ink,8);R(379,582,251,33,iv)
 bot(824,557+6*sin(a*3),344,-.03,.04,'read')
 D('M818 629Q695 581 570 624L631 732Q709 696 826 742Q939 689 1030 723L1084 607Q946 579 818 629',iv)
 L(819,627,825,738,'#ca855a',4)
 times(5,i=>curve(665,632+i*16,696,623+i*17,763,630+i*18,785,640+i*16,'#a97154',3))
 L(1203,410,1203,712,'#452b28',21);R(1099,692,216,35,ink,23)
 glow(1203,494,411,'#ffb651b8');O(1203,439,54,'#fff1af')
 P([1098,198,1308,198,1407,445,1001,445],G(1081,221,1337,414,'#e98848','#ffe7a2','#ec804c'))
 break}
case 33:{
 sky('#452d56','#f4865e','#ffde92')
 sol(1245,302,175,'#ffdc93')
 for(let j=0;j<3;j++)times(9,(i,u,v)=>{let x=phase(-1-j,i/9)*2300-321,y=356+198*j+106*v
 P([x-301,920,x-111,y+196,x-83,y,x+97,y,x+149,y+234,x+279,920],['#b44641','#762a3b','#431f36'][j]);P([x-83,y,x+97,y,x+105,y+25,x-87,y+31],'#ff925972')})
 let x=801+127*sin(a),y=372+61*sin(a*3)
 for(let j of [-1,1])curve(x-111,y+j*37,431,y+90*j,241,379+j*54,-30,338+j*76,iv,14)
 at(x,y,1,.09*cos(2*a),()=>{
 P([-301,-144,-209,-153,-95,16,-239,16],red)
 O(70,-17,155,'#193c5c',117)
 bot(103,-56,171,-.12,.75,'read')
 D('M-285 -45Q172 -43 222 -21Q314 17 335 77Q240 148 -85 88Q-228 61 -285 -45',G(0,-52,0,102,'#ff944a','#e73921','#821e2f'))
 P([-110,0,124,20,-226,152,-387,134],'#e33927');P([-283,94,-327,130,-251,133,-193,80],iv);O(260,51,38,iv,18)
 R(-283,-15,44,65,ink,11);glow(-287,11,94,'#ffdb5cd5')
 })
 break}
case 34:{
 sky('#211c49','#8a4985','#e8868d')
 const cell=(x,y,w,h,k)=>R(round(x)*8,round(y)*8,w*8,h*8,k)
 times(105,(i,u,v)=>{if(sin(a*4+i)>-.48)cell(200*u,60*v,1,1,iv)})
 let p=phase(4)
 times(9,i=>cell(203-p*251+2*i,-3+70*p-i,3,1,i>3?'#e886a5':iv))
 for(let j=0;j<3;j++)for(let i=0;i<200;i++){
 let x=mod(i+floor(200*phase(j+1)),200)*T/200,y=57+17*j+13*sin(x*2)+5*cos(x*5)+3*sin(x*11)
 cell(i,y,1,90,['#674576','#3d3266','#1a2347'][j])}
 cell(120,80,80,36,black);cell(131,72,32,13,'#635996');cell(136,75,5,5,sun);cell(145,75,5,5,sun)
 times(12,i=>cell(131+i,60+i,32-2*i,1,iv));cell(146,54,2,7,iv);cell(145,52,4,3,red)
 at(1410,550+8*round(2*sin(4*a)),8,0,()=>{
 const map=['      y  ','      b  ','   wwwww ','  wwwwwww',' wbbbbbbbw','cwbybbybwc','cwbybbybwc',' wbbbbbbww','  wwwwww ','   bbbb  ','  wwwwww ','  wwwwww ','  bwwwwb ','    cc   '];map.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!==' ')R((i-5)*2,(j-7)*2,2,2,{w:white,b:ink,c:'#26bcef',y:mint}[ch])}));if(logo)c.drawImage(logo,-2.1,6.5,4.2,2.9)})
 break}
case 35:{
 sky('#073643','#087479','#042435');sunbeams('#59e8c413')
 function coral(z,from,to){
 for(let i=from;i<to;i++){
 let u=rnd(i),v=rnd(i+333),x=u*1781-80,h=(143+427*v+132*cos(u*7))*z,b=sin(a*4+i*.16)*49,y=934-h,k=['#e43e50','#f68155','#d3437a','#9d377b'][i%4]
 curve(x,957,x-36,766,x+67,y+119,x+b,y,G(x,y,x,918,k,'#661940'),22+20*v)
 O(x+b,y,15+10*v,k);O(x+b-5,y-7,7,'#ffc698')
 }}
 coral(1,0,49)
 function fish(x,y,s){at(x,y,s,.09*sin(5*a),()=>{
 P([-72,1,-159,-54,-159,54],red);O(0,0,111,'#fc702b',63);mask('M-111 0A111 63 0 1 0 111 0A111 63 0 1 0 -111 0',()=>{for(let x of [-61,26]){curve(x,-73,x-57,-13,x+24,0,x,69,ink,35);curve(x,-73,x-57,-13,x+24,0,x,69,iv,24)}})
 O(79,-8,16,ink);O(82,-13,5,white);O(0,18,37,'#e43a24',18,.4*sin(14*a))})}
 fish(621+149*sin(2*a),285+51*cos(4*a),1);fish(379+97*sin(2*a),451+37*cos(4*a),.52)
 bot(1070+44*cos(a),330+27*sin(3*a),210,.34,-.72,'fly')
 coral(.51,50,102)
 break}
case 36:{
 sky('#152047','#405989','#bfa7c2');stars(200,628)
 O(1115,270,89,'#fbecd1');O(1151,237,89,'#2e416d')
 times(6,(i,u,v,w)=>{let p=phase(2,u),x=2328*v-849*p,y=-111+550*p
 fade(sin(pi*p),()=>{L(x,y,x+252,y-162,G(x,y,x+252,y-162,white,'#dae5fe00'),2+4*w);star(x,y,11*w,iv)})})
 for(let i=0;i<2;i++)times(6,(j,u,v)=>{let x=322*j+97*i,y=336+i*195+rnd(i*3+j)*175;P([x-412,900,x,y,x+401,900],i?'#21365b':'#506a95');P([x-112,y+136,x,y,x+108,y+143,x+19,y+68,x-21,y+135,x-39,y+74],i?'#b1c3db':'#e5e8f3')})
 D('M-10 701Q480 635 813 746Q1320 856 1650 615V951H-10','#cfdaed')
 P([642,740,455,517,293,750],'#e58435');P([455,517,734,553,905,765,642,740],'#b24b31');P([390,737,453,579,541,737],sun)
 glow(453,674,185,'#ffbb5a5f');O(951,787,121,'#8faace',16);bot(934,679+5*sin(4*a),204,.07,2)
 for(let i of [74,1343,1480,1604])pine(i,856,256+191*rnd(i),ink)
 break}
case 37:{
 sky('#08192b','#102e3d');stars(180,900)
 at(816,451,1,.07*sin(a),()=>{
 for(let r of [156,286,355,366,409,435,548])ring(0,0,r,'#dcae65ac',2)
 times(120,i=>at(0,0,1,T*i/120,()=>L(0,365,0,i%5?379:403,'#dba965',i%5?2:5)))
 times(12,i=>{let b=i*T/12;star(389*cos(b),389*sin(b),9,iv,b);L(0,0,355*cos(b),355*sin(b),'#e7ba7a40')})})
 let x=765+574*X+197*sin(a*2),y=405+351*Y+145*cos(a*3)
 times(11,i=>{let o=8*(i-5);curve(x,y,x-197,y+o+25,x-244,y+188+o,x-699,y+297+o,G(x,y,x-610,y+224,'#ffd474','#fda24000'),3)})
 glow(x,y,123,'#ffab388b');star(x,y,45+10*sin(7*a),iv,a);bot(1203,623+31*sin(2*a),159,.39,-.65,'fly')
 break}
case 38:{
 sky('#030716')
 let x=828+110*sin(a),y=409+75*sin(a*2)
 glow(x,y,358,'#29267273')
 times(349,(i,u,v,w)=>{let p=phase(4,u),s=p**3*1207,b=T*v+a*.0+.13*sin(a*2),d=s*(1-.04-w*.48)
 L(x+cos(b)*d,y+sin(b)*d,x+cos(b)*s,y+sin(b)*s,i%4?'#accfff':'#fdb1e8',.46+3*p*w)})
 ring(x,y,55,'#56e9e568',2);L(x-75,y,x+75,y,mint,2);L(x,y-75,x,y+75,mint,2)
 for(let d of [-1,1])at(800,0,1,0,()=>{c.scale(d,1);P([480,-10,592,-10,803,424,803,673],ink);L(480,0,800,652,'#577fa7',9);P([0,878,803,611,803,900,0,900],ink);L(192,824,800,633,'#279696',4)})
 bot(1149,606,294,-.12,2)
 P([0,710,436,718,696,808,1016,808,1600,677,1600,900,0,900],black)
 for(let i=0;i<28;i++){let x=176+i*17;R(x,843,11,-15-31*abs(sin(a*4+i*.21)),i%7?mint:red)}
 break}
case 39:{
 sky('#fcebc4','#e5bea8')
 O(824,786,419,'#64455732',58)
 let theta=a+(S.turn||0),r=135,b=.49,colors=[red,'#1878b5','#ffbc36','#1aa78e',iv,'#e56335']
 function xyz(x,y,z){let u=x*cos(theta)-z*sin(theta),v=x*sin(theta)+z*cos(theta);return [825+r*u,443+r*(y*cos(b)+v*sin(b)),v*cos(b)-y*sin(b)]}
 let parts=[]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let m=-1;m<=1;m++)for(let d=0;d<6;d++){
 let h=d%3,e=(h+1)%3,f=(e+1)%3,k=d>2?-1:1,p=[],dep=0
 for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
 let g=[i,j,m];g[h]+=k*.5;g[e]+=.5*u;g[f]+=.5*v;let [x,y,z]=xyz(...g);p.push(x,y);dep+=z}
 if([i,j,m][h]===k)parts.push([dep,[...p,...p.slice(0,2)],colors[d]])
 }
 parts.sort((u,v)=>u[0]-v[0]).forEach(([z,p,k])=>{P(p,k);P(p,ink,9)})
 bot(398,568+28*sin(a*3),227,-.22,.64,'wave')
 break}
case 40:{
 sky('#eee2ca','#fff7e5')
 O(1004,390,263,'#c94234')
 times(9,i=>ring(780,431,428+i*rnd(i)*8,'#3b31393b',1.4,294+i*3,-.36))
 times(144,(i,u,v,w)=>O(102+1446*u,73+765*v,w**4*7,'#34293356'))
 function koi(b,s,k){
 at(777+487*cos(b),450+270*sin(b),s,atan2(270*cos(b),-487*sin(b)),()=>{
 let h=62*sin(7*a+b)
 at(-124,0,1,h*.01,()=>D('M40 0Q-66 -65 -166 -61Q-91 2 -167 68Q-71 66 40 0',k))
 D('M-143 0C-7 -16 -31 -96 111 -56Q171 -10 129 37C42 113 -30 17 -143 0',k)
 D('M-55 -25Q-113 -155 30 -62M-56 17Q-81 113 33 56',k)
 curve(-139,0,-25,-3,17,-50,95,-25,'#fff7dcab',4)
 O(100,-35,6,iv);O(100,35,6,iv)
 times(60,(i,u,v,w)=>O(-151-231*u,43*(v-.5)+u*h,5*w,k))
 })}
 koi(2*a,1,'#252931');koi(2*a+pi,.88,'#ac3129')
 bot(757,454+17*cos(a*3),146,-.16,.37,'fly')
 break}


case 41:{
 sky('#160c42','#e12c8c','#f88b5d');stars(98,357)
 sol(816,363,216,'#ffc560')
 times(22,i=>R(513,227+i*17,595,i*.52,'#ef5583'))
 ridge(537,116,'#54165f',13,8)
 R(0,518,1600,412,'#221543')
 times(29,i=>L(800+39*(i-14),518,800+227*(i-14),943,'#ca427e',2))
 times(12,i=>{let y=518+461*phase(5,i/12)**2;L(0,y,1600,y,'#ff5898',2)})
 P([702,518,923,518,1600,921,0,921],'#180d32')
 for(let d of [-1,1]){L(803+116*d,518,800+827*d,915,'#63faff',5)
 times(7,i=>{let t=phase(4,i/7)**2
 at(806+d*(137+888*t),517+297*t,.16+1.8*t,.14*d,()=>{
 L(0,0,0,-308,ink,19)
 times(8,i=>at(0,-301,1,T*i/8,()=>D('M0 0Q36 -105 143 -59Q52 -41 0 0',ink)))})})}
 at(849,730+5*sin(10*a),1,0,()=>{
 O(0,63,278,'#fb00764d',22);P([-272,-47,-148,-147,149,-147,272,-47,259,53,-259,53],'#bc1642')
 P([-186,-64,-135,-132,139,-132,185,-64],'#20244a');bot(85,-105,111,.08,2)
 R(-283,-57,566,86,'#e62d48',15);R(-257,-44,514,48,'#370d26',6)
 for(let d of [-1,1]){R(165*d-65,-34,130,28,'#ff6658');R(165*d-65,-29,130,7,iv);glow(165*d,-22,114,'#ff1f5e81');R(189*d-57,30,114,38,black,8)}
 R(-49,6,98,25,iv,4) })
 break}
case 42:{
 sky('#56b5d4','#a5e5ea','#ffe1c5')
 let k=['#f1817e','#ffb064','#ffe59b','#9cdeb7','#76bde1','#9c90cd']
 times(6,i=>ring(853,754,558-i*43,k[i],46))
 for(let j=0;j<3;j++){let z=703+136*j
 R(0,z,1600,323,[iv,'#ffbfac','#cf87a1'][j])
 times(12,(i,u,v)=>{let x=-90+i*166+35*sin(a*2+j),y=z+22*cos(4*a+i)
 O(x,y,142,'#a4406220',105+125*v);O(x,y+15,141,[iv,'#ffbfac','#cf87a1'][j],103+126*v)})}
 at(844+348*cos(a),347+48*sin(3*a),1,-.14+.12*cos(a*3),()=>{
 bot(0,-59,246,.11,.54,'fly')
 R(-116,40,232,127,ink,14);R(-111,45,222,116,iv,8)
 P([-108,50,109,50,0,128],red);P([-91,48,91,48,0,113],iv)
 O(0,116,14,red)})
 for(let x of [153,1423,1285,303])star(x,236+70*cos(x),21+12*sin(a*6+x),iv)
 break}
case 43:{
 sky('#fff2d3')
 ring(799,513,411,'#cda27b',2)
 at(804,532,1,.09*cos(a),()=>{
 times(41,i=>at(0,0,1,T*i/41,()=>{
 let h=72+112*rnd(i),k=['#cf4733','#238879','#e7a339','#346a89'][i%4]
 R(-24,-296-h,47,h+28,k)
 if(i%3)P([-28,-296-h,0,-337-h,28,-296-h],ink)
 times(3,j=>R(-14,-h-277+28*j,11,13,iv));if(i%8===3)L(0,-299-h,0,-388-h,k,4)
 }))
 O(0,0,322,'#24577a');O(0,0,301,'#98d7cf')
 for(let j=1;j<=3;j++)ring(0,0,299/j,'#388c96',2,300)
 for(let j=-2;j<3;j++)ring(0,95*j,sqrt(89600-(95*j)**2),'#388c96',2,22)
 O(0,0,185,iv);bot(0,3,261,-.14,.24,'wave')
 })
 let b=a;ring(795,438,661,'#bd5c42',2,348,-.15)
 at(795,438,1,-.15,()=>at(661*cos(b),348*sin(b),1,atan2(348*cos(b),-661*sin(b)),()=>{
 P([108,0,12,-20,-56,-104,-80,-97,-38,-14,-95,-12,-131,-45,-138,-38,-111,0,-138,38,-131,45,-95,12,-38,14,-80,97,-56,104,12,20],ink);L(-97,0,65,0,red,8)}))
 break}
case 44:{
 sky('#090916')
 glow(837,428,554,'#512960a8')
 for(let i=0;i<199;i++){
 let t=i*T/199+a,r=285+43*cos(4*t-3*a),x=818+r*cos(t)*1.26,y=450+r*sin(t)*.94,s=101+34*sin(6*t-4*a)
 ring(x,y,s,'hsla('+(209+112*sin(t+a))+',100%,70%,.63)',1.86,.51*s,t+.4+.86*sin(5*t-3*a))
 }
 bot(820,450+20*cos(a*3),177,.23*sin(a*2),.21,'fly')
 break}
case 45:{
 sky('#76b9cf','#fff0cc')
 let night=smooth((-cos(a)+.4)*.87),rain=smooth(1.2*sin(a)-.15),snow=smooth(-1.62*sin(a)-.45)
 fade(night,()=>{sky('#1b2950','#a38eae');stars(71,540)})
 sol(790+424*sin(a),316-119*cos(a),87,'#fff5bc')
 times(6,(i,u,v)=>cloud(phase(2,i/6)*2622-563,231+166*v,1+u*.61,'rgb('+[242-rain*84,239-rain*61,230-rain*41].map(round).join(',')+')'))
 ridge(673,266,'#568285',9,3)
 D('M-9 698Q419 500 835 668Q1301 791 1621 593V920H-9','#619467')
 fade(snow,()=>D('M-9 698Q419 500 835 668Q1301 791 1621 593V920H-9','#deecfc'))
 times(10,(i,u,v)=>{if(u<.42||u>.83)pine(1600*u,800,135+150*v,'#184850')})
 R(943,511,323,232,'#f0bd73');P([902,531,1098,352,1314,531],'#b74438')
 R(1131,615,72,128,ink);R(984,591,83,81,ink);R(994,601,63,61,sun)
 L(1098,372,1098,235,ink,7)
 at(1098,287,1,0,()=>{c.scale(cos(3*a),1);L(-78,0,71,0,ink,6);P([51,-21,91,0,51,21],ink);R(-93,-19,33,38,red)})
 bot(768,610+20*sin(a*4),208,-.13,.49)
 fade(rain,()=>{sky('#06213c5e');times(185,(i,u,v)=>{let p=phase(12,v),x=1865*u-188*p;L(x,948*p-38,x-7,948*p-5,'#d2ebfbbe',2)})})
 fade(snow,()=>times(187,(i,u,v,w)=>O(1660*u+20*sin(5*a+i),962*phase(i%3+1,v)-39,2+5*w,white)))
 break}
case 46:{
 sky('#0c4e71','#178f9a')
 times(33,i=>L(i*50,0,i*50,900,'#ffffff17',1));times(19,i=>L(0,i*50,1600,i*50,'#ffffff17',1))
 R(364,194,890,558,'#092c44',66);R(349,169,890,558,'#f3d8a4',66);R(377,196,832,501,iv,48)
 R(429,240,437,414,ink,43)
 times(12,i=>{let b=T*i/12;O(648+160*sin(b),443-160*cos(b),14,cos(b-a*4)>.5?mint:'#395567')})
 bot(648,447+6*sin(a*5),220,-.1,.36,'wave')
 R(917,264,221,99,ink,18);times(10,i=>R(935+i*19,284,12,59,i<5-4.99*cos(3*a)?mint:'#394056',4))
 for(let x of [970,1099]){O(x,467,49,ink);O(x,461,46,x===970?red:sun);at(x,462,1,x===970?a*3:-a*2,()=>L(0,0,0,-34,iv,9))}
 times(4,i=>R(927,551+i*21,221,10,'#ae7547',6))
 for(let x of [403,1183])for(let y of [221,672]){O(x,y,11,'#cda670');L(x-5,y+5,x+5,y-5,ink,2)}
 break}

}// A fixed ink texture. It never jitters between frames.
if([1,2,6,7,8,12,14,16,18,21,22,23,26,27,28,29,30,31,32,33,36,39,40,42,43,45,46].includes(n)){
 if(!illustrate.stock){
 const el=typeof document==='object'?document.createElement('canvas'):new c.canvas.constructor(256,256)
 el.width=el.height=256
 const k=el.getContext('2d'),q=k.createImageData(256,256)
 let seed=9923
 for(let i=0;i<q.data.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  q.data[i]=q.data[i+1]=q.data[i+2]=(seed&32768)?255:0;q.data[i+3]=seed>>>28
 }
 k.putImageData(q,0,0);illustrate.stock=el
 }
 c.globalAlpha=n===40?.97:.73
 R(0,0,1600,900,c.createPattern(illustrate.stock,'repeat'))
}

c.restore()}
const crcTable=new Uint32Array(256)
for(let i=0;i<256;i++){let a=i;for(let j=0;j<8;j++)a=a&1?0xedb88320^(a>>>1):a>>>1;crcTable[i]=a}
function digest(bytes){let a=0xffffffff;for(let z=0;z<bytes.length;z++)a=crcTable[(a^bytes[z])&255]^(a>>>8);return (a^0xffffffff)>>>0}
function little(...args){let b=new Uint8Array(args.reduce((n,p)=>n+p[0],0)),d=new DataView(b.buffer),i=0;for(let [len,n] of args){if(len===2)d.setUint16(i,n,true);else d.setUint32(i,n,true);i+=len}return b}
function archive(){
 const parts=[],end=[],enc=new TextEncoder();let offset=0,dsize=0,count=0
 const t=new Date(),time=t.getHours()*2048+t.getMinutes()*32+Math.floor(t.getSeconds()/2),date=(t.getFullYear()-1980)*512+(t.getMonth()+1)*32+t.getDate()
 return {add(filename,bytes){
  let name=enc.encode(filename),a=little([2,20],[2,2048],[2,0],[2,time],[2,date],[4,digest(bytes)],[4,bytes.length],[4,bytes.length],[2,name.length],[2,0])
  parts.push(little([4,0x04034b50]),a,name,bytes)
  end.push(little([4,0x02014b50],[2,20]),a,little([2,0],[2,0],[2,0],[4,0],[4,offset]),name)
  offset+=30+name.length+bytes.length;dsize+=46+name.length;count++
 },finish(){
  return new Blob([...parts,...end,little([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,dsize],[4,offset],[2,0])],{type:'application/zip'})
 }}
}

function mount(canvas,logo,scene,notify=()=>{}){
 const c=canvas.getContext('2d',{alpha:false}),prefs={speed:100,brightness:100,eco:false,interact:true}
 const W=window,root=document,reduce=W.matchMedia('(prefers-reduced-motion: reduce)').matches
 let time=scene.start,raf=0,last=null,paused=reduce,hostPause=false,tx=0,ty=0,turn=0,inertia=0,gesture={}
 function paint(){illustrate(c,scene.id,time,logo,gesture)}
 function point(e){
  let r=canvas.getBoundingClientRect(),w=Math.max(r.width,r.height*16/9),h=w*9/16
  tx=2*(e.clientX-r.left-r.width/2)/w;ty=2*(e.clientY-r.top-r.height/2)/h
 }
 function release(){tx=ty=0}
 function tap(e){
  if(e.button!=null&&e.button!==0||paused||hostPause)return
  if(scene.id===8)gesture.tap=time
  if(scene.id===39)turn+=Math.PI/2
 }
 function bind(){
  canvas.removeEventListener('pointerleave',release);canvas.removeEventListener('pointermove',point);canvas.removeEventListener('pointerdown',tap)
  release();turn=0;inertia=0;gesture={x:0,y:0,turn:0}
  if(!prefs.interact||!scene.mode)return
  if(scene.mode==='Pointer'){
   canvas.addEventListener('pointermove',point);canvas.addEventListener('pointerleave',release)
  }else canvas.addEventListener('pointerdown',tap)
 }
 function frame(now){
  raf=0
  if(paused||root.hidden||hostPause)return
  let d=last===null?0:now-last
  if(last!==null&&d<1000/(prefs.eco?15:30)-1){raf=requestAnimationFrame(frame);return}
  last=now;let dt=Math.min(.09,Math.max(0,d/1000));time+=dt*prefs.speed*.01
  let f=1-Math.exp(-dt*6)
  gesture.x+=(tx-gesture.x)*f;gesture.y+=(ty-gesture.y)*f
  if(scene.id===39)for(let t=0;t<dt;t+=1/120){
   let step=Math.min(1/120,dt-t);inertia+=((turn-gesture.turn)*113-inertia*18)*step;gesture.turn+=inertia*step
  }
  paint();raf=requestAnimationFrame(frame)
 }
 function tick(){
  if(raf)cancelAnimationFrame(raf)
  last=null;raf=0
  if(!root.hidden&&!hostPause){paint();if(!paused)raf=requestAnimationFrame(frame)}
  notify(!paused)
 }
 function select(q){scene=q;time=scene.start;bind();tick()}
 function update(k,v){
  if(!Object.hasOwn(prefs,k))return
  if(k==='eco'||k==='interact')v=v===true||v==='true'||v===1
  else if(!isFinite(+v))return
  else v=Math.max(10,Math.min(200,+v))
  prefs[k]=v
  if(k==='interact')bind()
  if(k==='eco'){canvas.width=v?1280:1920;canvas.height=v?720:1080}
  if(k==='brightness')canvas.style.filter='brightness('+v+'%)'
  tick()
 }
 W.livelyPropertyListener=update
 W.livelyWallpaperPlaybackChanged=v=>{try{hostPause=!!(typeof v==='string'?JSON.parse(v):v).IsPaused;tick()}catch{}}
 root.addEventListener('visibilitychange',tick)
 W.d3Motion={width:1920,height:1080,duration:24,fps:60,renderAt(t,out){paused=true;if(raf)cancelAnimationFrame(raf);raf=0;time=t;illustrate((out||canvas).getContext('2d'),scene.id,t,logo);notify(false);return true}}
 function toggle(){paused=!paused;tick()}
 select(scene)
 return {select,update,toggle,get settings(){return {...prefs}},still(w,h){
  let el=root.createElement('canvas');el.width=w;el.height=h;illustrate(el.getContext('2d'),scene.id,time,logo,gesture);return el
 }}
}
function boot(scene,src,settings){
 let cv=document.getElementById('stage'),img=new Image()
 img.onload=()=>{
  let p=mount(cv,img,scene)
  Object.entries(settings).forEach(pair=>p.update(...pair))
  for(let args of window.early)p.update(...args)
  if(window.wasPaused!==undefined)window.livelyWallpaperPlaybackChanged(window.wasPaused)
  document.addEventListener('keydown',e=>{
   if(e.code==='Space'){e.preventDefault();p.toggle()}
   if(e.key==='f')document.fullscreenElement?document.exitFullscreen():cv.requestFullscreen?.()
  })
 }
 img.src=src
}
function solo(q,mark,settings){
 const raw=illustrate.toString(),t=raw.indexOf('\ncase '),z=raw.indexOf('// A fixed ink'),scene=raw.split('\ncase '+q.id+':')[1].split('\ncase ')[0].split('// A fixed ink')[0]
 const code=raw.slice(0,t)+'\ncase '+q.id+':'+scene.replace(/\n}\s*$/,'\n')+'\n}\n'+raw.slice(z)
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aero · '+q.title+'</title><style>*{margin:0}body{background:#060812;overflow:hidden}canvas{display:block;width:100vw;height:100vh;object-fit:cover}</style><canvas id="stage" width="1920" height="1080" aria-label="'+q.title+'"></canvas><script>window.early=[];window.livelyPropertyListener=(...args)=>early.push(args);window.livelyWallpaperPlaybackChanged=x=>window.wasPaused=x;\n'+code+'\n'+mount.toString()+'\n'+boot.toString()+'\nboot('+[q,mark,settings].map(k=>JSON.stringify(k)).join(',')+')<\/script></html>'
}
function lively(q,mark,thumb,settings={speed:100,brightness:100,eco:false,interact:true}){
 let a=archive(),enc=new TextEncoder(),add=(k,data)=>a.add(k,typeof data==='string'?enc.encode(data):data)
 const metadata={Title:'Aero · '+q.title,Desc:q.note,Author:'SocialMania99',Contact:'https://www.socialmania99.com/wallpapers/studies/#'+q.id,Type:1,FileName:'index.html',Arguments:'--pause-event true',IsAbsolutePath:false,Thumbnail:'thumbnail.jpg',Preview:null,Version:1,Tags:['Motion Studies',q.cat,q.mode||'Ambient']}
 const props={speed:{type:'slider',text:'Motion speed (%)',value:settings.speed,min:20,max:160,step:1},brightness:{type:'slider',text:'Brightness (%)',value:settings.brightness,min:20,max:120,step:1},eco:{type:'checkbox',text:'Low power mode',value:settings.eco}}
 if(q.mode)props.interact={type:'checkbox',text:q.mode+' interaction',value:settings.interact}
 add('LivelyInfo.json',JSON.stringify(metadata,null,2))
 add('LivelyProperties.json',JSON.stringify(props,null,2))
 add('thumbnail.jpg',thumb);add('index.html',solo(q,mark,settings))
 return a.finish()
}

const data=[{"id":1,"title":"Window Seat","cat":"Journeys","note":"The hills slip behind telegraph poles as steam lifts from a cup beside Aero’s book.","mode":"","start":2.68,"name":"Aero-01-Window-Seat"},{"id":2,"title":"Ember Watch","cat":"Wild places","note":"A ranger watches the caldera. Wind tugs at a red scarf and carries cinders up the slope.","mode":"","start":2.68,"name":"Aero-02-Ember-Watch"},{"id":3,"title":"Little Magnet","cat":"Light & form","note":"A field of copper and gold bends around Aero. Move the pointer to guide the field.","mode":"Pointer","start":2.68,"name":"Aero-03-Little-Magnet"},{"id":4,"title":"Under One Umbrella","cat":"After hours","note":"A red umbrella catches the rain as the last buses pass in soft focus.","mode":"","start":2.68,"name":"Aero-04-Under-One-Umbrella"},{"id":5,"title":"The Bubble Garden","cat":"Wild places","note":"Aero lifts a brass wand. Soap films catch shifting bands of color as they rise.","mode":"","start":2.68,"name":"Aero-05-The-Bubble-Garden"},{"id":6,"title":"Morning Ascent","cat":"Journeys","note":"A striped balloon rocks gently above three banks of moving clouds.","mode":"","start":2.68,"name":"Aero-06-Morning-Ascent"},{"id":7,"title":"Balancing Act","cat":"Light & form","note":"A hanging mobile swings from its hinges. Each suspended shape shifts hue as it turns.","mode":"","start":2.68,"name":"Aero-07-Balancing-Act"},{"id":8,"title":"Paper Party","cat":"Play","note":"A paper cannon fires a shower of colored scraps. Tap for an extra burst.","mode":"Tap","start":1.08,"name":"Aero-08-Paper-Party"},{"id":9,"title":"Violet Grotto","cat":"Wild places","note":"A lantern swings under a ceiling of violet crystal.","mode":"","start":2.68,"name":"Aero-09-Violet-Grotto"},{"id":10,"title":"The Bell Divers","cat":"Wild places","note":"Three moon jellies pulse at different depths. Their filaments trail behind each contraction.","mode":"","start":2.68,"name":"Aero-10-The-Bell-Divers"},{"id":11,"title":"Silk Current No. 2","cat":"Light & form","note":"Fine lines in rose and ice blue fold over one another like illuminated silk.","mode":"","start":2.68,"name":"Aero-11-Silk-Current-No.-2"},{"id":12,"title":"Honey Shift","cat":"Wild places","note":"Two quick wingbeats and a long drop of honey set the rhythm inside a golden hive.","mode":"","start":2.68,"name":"Aero-12-Honey-Shift"},{"id":13,"title":"The Night Collectors","cat":"After hours","note":"The lights in a glass jar blink out of time with the fireflies in the trees.","mode":"","start":2.68,"name":"Aero-13-The-Night-Collectors"},{"id":14,"title":"River Festival","cat":"After hours","note":"Aero watches overlapping bursts of color from a lantern-lit bridge.","mode":"","start":1.51,"name":"Aero-14-River-Festival"},{"id":15,"title":"The Watchmaker","cat":"Play","note":"A shower of sparks follows the teeth of three brass gears.","mode":"","start":2.68,"name":"Aero-15-The-Watchmaker"},{"id":16,"title":"Shapes at Recess","cat":"Play","note":"Painted blocks float above long shadows on a peach-colored stage.","mode":"","start":2.68,"name":"Aero-16-Shapes-at-Recess"},{"id":17,"title":"Minutes of Totality","cat":"Journeys","note":"A single tether holds Aero above the blue horizon during an eclipse.","mode":"","start":2.68,"name":"Aero-17-Minutes-of-Totality"},{"id":18,"title":"Last Swifts","cat":"Wild places","note":"A flock of swifts sweeps across a sheltered cove in the evening light.","mode":"","start":2.68,"name":"Aero-18-Last-Swifts"},{"id":19,"title":"An Ocean Above","cat":"After hours","note":"A whale of blue light swims over a tiny sailboat. Follow the bend in its tail.","mode":"","start":2.68,"name":"Aero-19-An-Ocean-Above"},{"id":20,"title":"Six Sides of Midnight","cat":"Light & form","note":"Six lines of violet light twist around a procession of luminous gates.","mode":"","start":2.68,"name":"Aero-20-Six-Sides-of-Midnight"},{"id":21,"title":"Ribbon Express","cat":"Light & form","note":"Bands of burnt orange and cream wrap around a winding tunnel.","mode":"","start":2.68,"name":"Aero-21-Ribbon-Express"},{"id":22,"title":"Studio at Dusk","cat":"After hours","note":"A silent meter flickers across the studio display while the light fades outside.","mode":"","start":2.68,"name":"Aero-22-Studio-at-Dusk"},{"id":23,"title":"Half Past Gold","cat":"Light & form","note":"Drag the sun across a courtyard of coral columns by moving the pointer. Watch where the shadows fall.","mode":"Pointer","start":2.68,"name":"Aero-23-Half-Past-Gold"},{"id":24,"title":"Edge of the Set","cat":"Light & form","note":"A telescope points at the glowing boundary of the Mandelbrot set.","mode":"","start":2.68,"name":"Aero-24-Edge-of-the-Set"},{"id":25,"title":"Moon on Tape","cat":"After hours","note":"A striped moon hangs over dark peaks. Its reflection breaks into narrow ribbons.","mode":"","start":2.68,"name":"Aero-25-Moon-on-Tape"},{"id":26,"title":"Ridge Line","cat":"Journeys","note":"Pines cross the foreground as a small red gondola glides along the cable.","mode":"","start":10,"name":"Aero-26-Ridge-Line"},{"id":27,"title":"Blue Hour Blocks","cat":"After hours","note":"Move the pointer to shift the rooftops against the distant towers. A flock crosses the skyline.","mode":"Pointer","start":2.68,"name":"Aero-27-Blue-Hour-Blocks"},{"id":28,"title":"The Long Wish","cat":"Wild places","note":"A dandelion breaks apart in a stream of warm light.","mode":"","start":2.68,"name":"Aero-28-The-Long-Wish"},{"id":29,"title":"Paper Atlas","cat":"Journeys","note":"A paper plane banks over a turning globe of faceted green hills.","mode":"","start":2.68,"name":"Aero-29-Paper-Atlas"},{"id":30,"title":"Seven Swells","cat":"Journeys","note":"A small red boat pitches on the same rolling waves that lift its hull.","mode":"","start":1.5,"name":"Aero-30-Seven-Swells"},{"id":31,"title":"Tile Choir","cat":"Play","note":"A wave of spinning tiles changes a mural one square at a time.","mode":"","start":2.68,"name":"Aero-31-Tile-Choir"},{"id":32,"title":"One More Page","cat":"After hours","note":"Rain collects on the window. A pool of amber lamplight falls across an open book.","mode":"","start":2.68,"name":"Aero-32-One-More-Page"},{"id":33,"title":"Canyon Mail","cat":"Journeys","note":"An orange courier plane leaves twin vapor trails over a sunlit canyon.","mode":"","start":2.68,"name":"Aero-33-Canyon-Mail"},{"id":34,"title":"Eight Bit Observatory","cat":"Play","note":"A pixel sky moves over a hillside listening station as a meteor passes overhead.","mode":"","start":2.68,"name":"Aero-34-Eight-Bit-Observatory"},{"id":35,"title":"Coral Nursery","cat":"Wild places","note":"Two striped fish slip between waving coral branches.","mode":"","start":2.68,"name":"Aero-35-Coral-Nursery"},{"id":36,"title":"First Snow Camp","cat":"Wild places","note":"Long meteor trails appear over a quiet campsite beneath a crescent moon.","mode":"","start":2.68,"name":"Aero-36-First-Snow-Camp"},{"id":37,"title":"The Comet Keeper","cat":"Light & form","note":"Move the pointer to draw a golden comet across an engraved star chart.","mode":"Pointer","start":1.6,"name":"Aero-37-The-Comet-Keeper"},{"id":38,"title":"Through the Glass","cat":"Journeys","note":"From the navigation seat, watch stars stretch into trails around a moving vanishing point.","mode":"","start":2.68,"name":"Aero-38-Through-the-Glass"},{"id":39,"title":"Quarter Turn","cat":"Play","note":"The painted cube rotates slowly. Tap to turn it another 90 degrees.","mode":"Tap","start":2.68,"name":"Aero-39-Quarter-Turn"},{"id":40,"title":"Vermilion Pond","cat":"Wild places","note":"Two ink koi circle a vermilion sun. A flick of each tail leaves a few dots of ink.","mode":"","start":2.68,"name":"Aero-40-Vermilion-Pond"},{"id":41,"title":"Palm Circuit","cat":"Journeys","note":"A red coupe sets off down a neon palm avenue under a striped sunset.","mode":"","start":2.68,"name":"Aero-41-Palm-Circuit"},{"id":42,"title":"Cloud Post","cat":"Play","note":"Aero carries a sealed letter through layers of pastel clouds.","mode":"","start":2.68,"name":"Aero-42-Cloud-Post"},{"id":43,"title":"Around the Block","cat":"Journeys","note":"A plane follows an oval flight path around a ring of painted rooftops.","mode":"","start":2.68,"name":"Aero-43-Around-the-Block"},{"id":44,"title":"Thread of Light","cat":"Light & form","note":"A ring of interlaced filaments folds and opens around Aero.","mode":"","start":2.68,"name":"Aero-44-Thread-of-Light"},{"id":45,"title":"Weather House","cat":"Wild places","note":"A simulated day brings sun, rain and snow to a cottage on the hillside.","mode":"","start":2,"name":"Aero-45-Weather-House"},{"id":46,"title":"Bench Test","cat":"Play","note":"An analog dial, spinning knobs and a stepping meter bring an old diagnostic console to life.","mode":"","start":2.68,"name":"Aero-46-Bench-Test"}];

async function run(row,prefs){
 const mark=await assetUrl('sm.png'),s=row.base,config={speed:100,brightness:100,eco:false,interact:true,...prefs}
 return {html:solo(s,mark,config),save:(thumb,opts)=>lively(s,mark,thumb,{...config,...opts}),pref:config}
}
return {data,run}
})()
