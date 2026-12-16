import {readFile,formats,normalizeSource} from './read-sources.js?v=1';
import {bytes} from './core.js';
export {formats};
// Keep vowel marks and diacritics. Comparing answers conservatively avoids
// silently treating numbers, punctuation, code or capitalisation as equivalent.
const key=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}+#]+/gu,' ').trim();
const text=x=>x.normalize('NFC').trim().replace(/\r\n?/g,'\n');
const sensitive=/\b(?:github_pat_|gh[pousr]_|sk-(?:proj-)?)[\w-]{16,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:AERO_PUBLISH_KEY|GITHUB_CONTENTS_TOKEN)\s*[:=]\s*\S{8,}/i;
function markdown(s){
 if(!['MD','TXT'].includes(s.kind)||s.sections.length!==1||s.sections[0].question)return s;
 const sections=[];
 let label=s.sections[0].label,lines=[];
 const flush=()=>{
  const body=lines.join('\n').trim();lines=[];if(!body)return;
  if(/^#{1,6} [^\n]+$/.test(body)&&body.replace(/^#{1,6} /,"")===label&&s.kind==="MD")return;
  const qa=body.match(/^Q(?:uestion)?\s*[:：]\s*(.+?)\s*\nA(?:nswer)?\s*[:：]\s*([\s\S]+)/i);
  sections.push(qa&&qa[1].length<=1200?{label,question:qa[1],text:qa[2]}:{label,text:body});
 };
 let inCode=false;
 for(const line of s.sections[0].text.split('\n')){
  if(/^\s*(?:```|~~~)/.test(line))inCode=!inCode;
  const h=!inCode&&s.kind==='MD'&&line.match(/^#{1,6}\s+(.+)/);
  if(h||(!inCode&&/^Q(?:uestion)?\s*[:：]/i.test(line)))flush();
  if(h)label=h[1].trim().slice(0,80);
  lines.push(line);
 }
 flush();
 return sections.length?normalizeSource({...s,sections}):s;
}
export async function batch(files,onprogress){
 const rows=[],errors=[];
 if(!files.length||files.length>20)throw Error('Choose 1–20 documents per import.');
 if(files.reduce((n,f)=>n+f.size,0)>40*1024*1024)throw Error('Choose up to 40 MB in one batch.');
 let total=0;
 for(const f of files){
  onprogress('Reading '+f.name);
  try{
   const isPack=f.name.toLowerCase().endsWith('.json')&&f.size<=6000000&&JSON.parse(await f.text())?.format==='aero-sources-1';
   const sources=await readFile(f,info=>onprogress('Reading '+f.name+' · '+String(info)));
   for(const source of sources){
    if(source.off){errors.push(source.title+' · Paused source skipped.');continue}
    const s=isPack?normalizeSource(source):markdown(source);
    if(rows.length>=120||total+bytes([s])>2800000)throw Error('Import fewer documents or split the file into smaller parts.');
    rows.push(s);total+=bytes([s]);
   }
  }catch(e){errors.push(f.name+' · '+(e instanceof SyntaxError?'Invalid JSON.':e.message))}
 }
 return {rows,errors};
}
export function inspect(rows){
 const seen=new Map(),titles=new Map(),issues=[];
 for(const [i,s] of rows.entries()){
  const here={i,n:0};
  const title=key(s.title);
  if(titles.has(title))issues.push({type:'Repeated title',here,other:titles.get(title)});
  else titles.set(title,here);
  if(sensitive.test(s.title))issues.push({type:'Possible secret',here,block:true});
  s.sections.forEach((x,n)=>{
   const here={i,n},q=key(x.question);
   if(sensitive.test([x.text,x.question,x.label].join('\n')))issues.push({type:'Possible secret',here,block:true});
   const ref=q?'q:'+q:'text:'+text(x.text);
   if(seen.has(ref)){
    const other=seen.get(ref),conflict=text(rows[other.i].sections[other.n].text)!==text(x.text);
    issues.push({type:conflict?'Conflicting answers':'Duplicate lesson',here,other,block:conflict});
   }else seen.set(ref,here);
  });
 }
 return issues;
}
// Match the complete lesson, independent of file extension or source title.
// Conflicting answers stay visible for the owner to make a decision.
export function append(list,selected){
 const signature=p=>JSON.stringify([key(p.question),text(p.text)]);
 const seen=new Set(list.flatMap(s=>s.sections.map(signature)));
 const clean=[];let skipped=0;
 for(const source of selected){
  const sections=source.sections.filter(p=>{
   const key=signature(p);if(seen.has(key)){skipped++;return false}seen.add(key);return true;
  });
  if(sections.length)clean.push({...source,sections});
 }
 return {list:[...clean,...list],skipped,added:clean.length};
}
