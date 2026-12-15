// Decode only the parts containing text. No document scripts, relationships,
// external resources or macros are opened.
export const formats='.pdf,.docx,.pptx,.xlsx,.csv,.tsv,.txt,.md,.markdown,.json';
const utf=new TextDecoder('utf-8',{fatal:true});
const check=(ok,message)=>{if(!ok)throw Error(message)};
const compact=s=>String(s??'').replace(/\s+/gu,' ').trim();
const tooLong='Split this file into smaller parts (up to 1.5 million text characters each).';
let pdfReady;
function pdfReader(){
 if(!pdfReady)pdfReady=new Promise((resolve,reject)=>{
  const el=document.createElement('script');
  el.src='./aero-pdf.js?v=1';
  el.onload=()=>resolve(globalThis.aeroReadPDF);
  el.onerror=()=>{pdfReady=null;reject(Error('PDF reader unavailable. Check that aero-pdf.js is beside index.html.'))};
  document.head.append(el);
 });
 return pdfReady;
}
async function office(bytes,type){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
 const bad='Could not read this Office file. Export an unlocked copy or save its text.';
 let p=bytes.length-22;
 while(p>=0&&p>=bytes.length-65557&&u32(p)!==0x06054b50)p--;
 check(p>=0&&u32(p)===0x06054b50,bad);
 const count=u16(p+10),index=new Map();
 check(count<=5000,bad);p=u32(p+16);
 for(let i=0;i<count;i++){
  check(u32(p)===0x02014b50,bad);
  const n=u16(p+28),path=utf.decode(bytes.subarray(p+46,p+46+n));
  index.set(path,{offset:u32(p+42),size:u32(p+20),mode:u16(p+10),target:u32(p+24)});
  p+=46+n+u16(p+30)+u16(p+32);
 }
 let budget=20*1024*1024;
 async function xml(name){
  const item=index.get(name); check(item,bad);
  let {offset,size,mode,target}=item;
  check(target<=budget&&u32(offset)===0x04034b50&&[0,8].includes(mode),bad);
  offset+=30+u16(offset+26)+u16(offset+28);
  check(offset+size<=bytes.length,bad);
  let stream=new Blob([bytes.subarray(offset,offset+size)]).stream();
  if(mode===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
  const reader=stream.getReader(),pieces=[];
  while(true){const {done,value}=await reader.read();if(done)break;
   budget-=value.length;if(budget<0){await reader.cancel();throw Error(tooLong)}pieces.push(value)}
  const text=await new Blob(pieces).text();
  check(!/<!DOCTYPE|<!ENTITY/i.test(text),bad);
  const doc=new DOMParser().parseFromString(text,'application/xml');
  check(!doc.querySelector('parsererror'),bad);
  return doc;
 }
 const all=(x,t)=>Array.from(x.getElementsByTagNameNS('*',t));
 const extract=node=>all(node,'t').map(t=>t.textContent).join('');
 const ordered=re=>[...index.keys()].filter(k=>re.test(k)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
 const sections=[];
 if(type==='xlsx'){
  const strings=index.has('xl/sharedStrings.xml')?all(await xml('xl/sharedStrings.xml'),'si').map(extract):[];
  for(const f of ordered(/^xl\/worksheets\/sheet\d+\.xml$/)){
   const rows=all(await xml(f),'row').map(row=>{
    const cells=[];
    for(const cell of all(row,'c')){
     const alpha=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0];
     const col=alpha?[...alpha].reduce((n,l)=>n*26+l.charCodeAt(0)-64,0)-1:cells.length;
     check(col<16384,bad);
     const v=all(cell,'v')[0]?.textContent??'';
     const t=cell.getAttribute('t');
     cells[col]=t==='s'?strings[+v]:t==='inlineStr'?extract(cell):v;
    }
    return cells;
   });
   sections.push(...table(rows,'Sheet '+f.match(/\d+/)[0]+' · '));
  }
 }else{
  const pages=type==='docx'?['word/document.xml']:ordered(/^ppt\/slides\/slide\d+\.xml$/);
  for(const name of pages){
   const text=all(await xml(name),'p').map(extract).filter(Boolean).join('\n');
   if(text.trim())sections.push({label:type==='docx'?'Document':'Slide '+name.match(/\d+/)[0],text});
  }
 }
 return sections;
}
function table(rows,prefix=''){
 const [keys,...data]=rows.filter(r=>r.some(c=>compact(c)));
 if(!keys)return [];
 if(!data.length)return [{label:prefix+'Row 1',text:keys.join(' ')}];
 const q=keys.findIndex(s=>/^(q|question|prompt|faq)$/i.test(compact(s)));
 const a=keys.findIndex(s=>/^(a|answer|response|reply)$/i.test(compact(s)));
 return data.map((r,i)=>{
  const label=prefix+'Row '+(i+2);
  if(q>=0&&a>=0&&r[q]&&r[a])return {label,question:compact(r[q]),text:compact(r[a])};
  return {label,text:r.map((v,j)=>compact(v)?(compact(keys[j])||'Column '+(j+1))+' = '+compact(v):'').filter(Boolean).join(' · ')};
 });
}
function csv(raw,separator){
 const rows=[];let quoted=false,val='',row=[];
 raw=raw.replace(/\r\n?/g,'\n');
 for(let i=0;i<=raw.length;i++){
  const c=raw[i]??'\n';
  if(c==='"'){
   if(quoted&&raw[i+1]==='"'){val+='"';i++}else quoted=!quoted;
  }else if(!quoted&&(c===separator||c==='\n')){
   row.push(val);val='';
   if(c==='\n'){rows.push(row);row=[];check(rows.length<=10001,tooLong)}
  }else val+=c;
 }
 check(!quoted,'Check for an unclosed quote in the table.');return table(rows);
}
function records(data){
 const rows=Array.isArray(data)?data:[data];check(rows.length<=10000,tooLong);
 return rows.map((obj,i)=>{
  const label='Entry '+(i+1);
  if(obj&&typeof obj==='object'){
   const q=obj.question||obj.prompt||obj.q,a=obj.answer||obj.response||obj.a;
   if(typeof q==='string'&&typeof a==='string')return {label,question:q,text:a};
   return {label,text:Object.entries(obj).map(([k,v])=>k+' = '+(typeof v==='string'?v:JSON.stringify(v))).join(' · ')};
  }
  return {label,text:compact(obj)};
 });
}
// Keep original page and row references. Only validated plain text enters the index.
export function normalizeSource(raw){
 check(raw&&typeof raw.title==='string'&&raw.title.trim()&&Array.isArray(raw.sections),'Missing source title or text.');
 const title=compact(raw.title).slice(0,150);
 const kind=['PDF','DOCX','PPTX','XLSX','TXT','CSV','TSV','MD','JSON','Note','Chat','Q&A'].includes(raw.kind)?raw.kind:'Note';
 let size=0;
 const sections=[];
 for(const section of raw.sections){
  check(typeof section?.text==='string','Invalid text in source.');
  const text=section.text.replace(/\r\n?/g,'\n').replace(/[\0-\x08\x0b\x0c\x0e-\x1f]/g,' ').trim();
  if(!text)continue;
  const question=typeof section.question==='string'?compact(section.question).slice(0,1200):'';
  size+=text.length+question.length;
  check(size<=1500000&&sections.length<10000,tooLong);
  sections.push({label:compact(section.label||'Part '+(sections.length+1)).slice(0,80),text,...(question?{question}:{})});
 }
 check(sections.length,'No readable text found. Try a text file or paste the content.');
 return {title,kind,sections};
}
export function decodePack(data,privateImport=false){
 check(data?.format==='aero-sources-1'&&Array.isArray(data.sources),'Select a valid Aero library file.');
 check(data.sources.length<=120,'Import up to 120 sources at a time.');
 return data.sources.map(s=>({...normalizeSource(s),off:privateImport&&s.off===true}));
}
export async function readFile(file,progress){
 const type=file.name.toLowerCase().split('.').at(-1);
 check(formats.split(',').includes('.'+type),'Unsupported type. Save as text, PDF or a supported Office file.');
 check(file.size>0,'This file is empty.');
 check(file.size<=20*1024*1024,'Use a file of 20 MB or less.');
 const bytes=new Uint8Array(await file.arrayBuffer());
 let sections;
 if(type==='pdf')sections=await (await pdfReader())(bytes,progress);
 else if(['docx','pptx','xlsx'].includes(type))sections=await office(bytes,type);
 else{
  let value;
  try{value=utf.decode(bytes)}catch{throw Error('Save this text as UTF-8 and try again.')}
  if(type==='json'){
   let data;try{data=JSON.parse(value)}catch{throw Error('Invalid JSON. Check the file and try again.')}
   if(data?.format==='aero-sources-1')return decodePack(data,true);
   check(!data?.messages||!data.remembered,'This is a chat history backup. Import a knowledge backup instead.');
   sections=records(data);
  }else if(type==='csv'||type==='tsv')sections=csv(value,type==='csv'?',':'\t');
  else sections=[{label:'Text',text:value}];
 }
 return [normalizeSource({title:file.name,kind:type==='markdown'?'MD':type.toUpperCase(),sections})];
}
