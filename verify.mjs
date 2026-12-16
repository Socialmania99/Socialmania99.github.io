// Read-only checks. No GitHub token, owner key, inference or POST requests.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const load=p=>readFile(new URL(p,import.meta.url));
const sha=b=>createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(await load('Checks/files.json'));
const root='https://www.socialmania99.com/',worker='https://socialmania99-aero.socialmania99.workers.dev';
let errors=0;
const test=(ok,title)=>{console.log((ok?'PASS  ':'CHECK ')+title);if(!ok)errors++};
async function get(url){
 const response=await fetch(url,{redirect:'error',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 return Buffer.from(await response.arrayBuffer());
}
for(const [f,expected] of Object.entries(manifest)){
 try{test(sha(await load('UPLOAD/'+f))===expected,'Package · '+f)}catch{test(false,'Missing '+f)}
}
if(process.argv.includes('--live')){
 for(const [f,expected] of Object.entries(manifest)){
  if(f.startsWith('aero-backend/'))continue;
  try{test(sha(await get(root+f+'?check='+expected.slice(0,12)))===expected,'Website · '+f)}
  catch(e){test(false,'Website · '+f+' · '+e.message)}
 }
 try{
  const cfg=JSON.parse(await get(root+'aero-config.json'));
  test(cfg.endpoint===worker,'Connected to expected Worker URL');
  const data=JSON.parse(await get(root+'aero-knowledge.json'));
  const count=data.sources.flatMap(s=>s.sections).filter(s=>s.question).length;
  test(data.format==='aero-sources-1','Knowledge · '+data.sources.length+' sources and '+count+' Q&A pairs');
 }catch(e){test(false,'Website configuration or knowledge · '+e.message)}
 try{
  const s=JSON.parse(await get(worker+'/v1/status'));
  test(s.api==='aero-v1'&&s.ai&&s.memory,'Worker · AI and memory configured');
  test(s.owner&&s.publishVersion>=2,'Worker · Owner publishing configured');
  test(s.feedbackVersion===1,'Worker · Feedback inbox enabled');
  test(s.preferenceVersion===1,'Worker · Reply options enabled');
 }catch(e){test(false,'Worker · '+e.message)}
 console.log('Public GET requests only. AI generation, private inbox access and GitHub writes were not attempted.');
}else console.log('Local integrity check only. After installation run node verify.mjs --live');
if(errors){console.error(errors+' check(s) need attention. See START-HERE.txt.');process.exitCode=1}
else console.log('All requested checks passed.');
