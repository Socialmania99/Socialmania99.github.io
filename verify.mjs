// Node 20+ / read-only / no tokens, uploads, edits, AI generation or chat requests.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const load=p=>readFile(new URL(p,import.meta.url));
const hash=d=>createHash('sha256').update(d).digest('hex');
const files=JSON.parse(await load('manifest.json'));
const log=(ok,label)=>{console.log(ok?'PASS ':'CHECK',label);if(!ok)process.exitCode=1};
for(const [path,sha] of Object.entries(files)){
 try{log(hash(await load(path))===sha,path)}catch{log(false,path)}
}
const root='https://www.socialmania99.com/',host='https://socialmania99-aero.socialmania99.workers.dev';
async function get(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',cache:'no-store'});
 if(!r.ok)throw Error(String(r.status));
 return Buffer.from(await r.arrayBuffer())
}
if(process.argv.includes('--live')){
 for(const [path,sha] of Object.entries(files)){
  if(!path.startsWith('Website/'))continue;
  try{log(hash(await get(root+path.slice(8)+'?verify='+sha.slice(0,10)))===sha,'Published '+path)}
  catch(e){log(false,path+' '+e.message)}
 }
 try{
  const config=JSON.parse(await get(root+'aero-config.json'));
  log(config.endpoint===host,'Worker address');
  const status=JSON.parse(await get(host+'/v1/status'));
  log(status.api==='aero-v1'&&status.ai===true,'Chat configured');
  log(status.imageVersion===1&&status.guestImagesPerDay===3,'Image configuration and network allowance');
  console.log('Owner publishing configured:',status.owner===true);
  console.log('Status checks do not call an AI model. Verify a real reply separately.');
 }catch(e){log(false,e.message)}
}
