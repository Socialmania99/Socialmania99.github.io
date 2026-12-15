// Run on the site owner's computer. This script never uploads to GitHub.
import {spawn} from 'node:child_process';
import {mkdtemp,rm,copyFile,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';
import {randomBytes} from 'node:crypto';
const dir=fileURLToPath(new URL('.',import.meta.url));
const config=join(dir,'..','aero-config.json');
const origin='https://www.socialmania99.com';
const retry=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function validate(value){
 const u=new URL(value);
 if(u.protocol!=='https:'||u.origin!==value.trim().replace(/\/$/,'')||!/^socialmania99-aero\.[a-z0-9-]+\.workers\.dev$/.test(u.hostname))throw Error('Use the HTTPS workers.dev root address of your own socialmania99-aero Worker.');
 return u.origin;
}
async function command(cwd){
 const win=process.platform==='win32';
 const args=['--yes','wrangler@4','deploy'];
 const proc=spawn(win?'npx.cmd':'npx',args,{cwd,shell:win,stdio:['inherit','pipe','pipe'],env:{...process.env,NO_COLOR:'1',WRANGLER_SEND_METRICS:'false'}});
 let log='';
 for(const stream of [proc.stdout,proc.stderr])stream.on('data',chunk=>{process.stdout.write(chunk);log+=chunk.toString()});
 await new Promise((resolve,reject)=>{
  proc.on('error',reject);
  proc.on('close',code=>code===0?resolve():reject(Error('Deployment failed. Check the login and Worker permissions.')));
 });
 const urls=log.match(/https:\/\/socialmania99-aero\.[a-z0-9-]+\.workers\.dev/ig);
 if(!urls?.length)throw Error('No endpoint in the CLI output. Reconnect using the --connect option with your actual Worker URL.');
 return validate(urls.at(-1));
}
async function deploy(){
 const isolated=await mkdtemp(join(tmpdir(),'socialmania99-aero-'));
 try{
  for(const file of ['worker.mjs','wrangler.jsonc'])await copyFile(join(dir,file),join(isolated,file));
  return await command(isolated);
 }finally{await rm(isolated,{force:true,recursive:true})}
}
export async function verify(endpoint){
 const call=async(path,body,token)=>{
  const headers={Origin:origin};if(body)headers['Content-Type']='application/json';
  if(token)headers.Authorization='Bearer '+token;
  const r=await fetch(endpoint+'/v1/'+path,{headers,redirect:'error',method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(55000)});
  const data=await r.json();
  if(!r.ok||r.headers.get('Access-Control-Allow-Origin')!==origin)throw Error('Check '+path+' failed ('+r.status+', '+(data?.error||'check allowed origins')+').');
  return data;
 };
 let status;
 for(let i=0;i<6;i++){
  try{status=await call('status');break}catch(err){if(i===5)throw err;await retry(3000)}
 }
 if(!status.ai||!status.memory||status.api!=='aero-v1'||status.model!=='@cf/openai/gpt-oss-120b')throw Error('The Worker needs AI and private storage bindings.');
 console.log('Connected to the correct Worker. Testing a disposable storage record…');
 const token=randomBytes(32).toString('hex'),blob=randomBytes(96).toString('base64');
 try{
  const saved=await call('memory',{op:'write',revision:'',blob},token);
  const value=await call('memory',{op:'read'},token);
  if(!saved.revision||value.blob!==blob||saved.revision!==value.revision)throw Error('Readback did not match.');
 }finally{await call('memory',{op:'remove'},token)}
 console.log('Verified private write, read and delete. Checking one live model answer…');
 const data=await call('chat',{question:'What is six times seven? Reply with only the number.'});
 if(!/\b42\b/.test(data.answer||''))throw Error('Expected 42 in the test answer. Check that the Worker model is returning final text.');
 console.log('Verified GPT-OSS 120B answer. Owner publishing is '+(status.owner?'enabled.':'optional and currently off.'));
}
async function main(){
 if(Number(process.versions.node.split('.')[0])<22)throw Error('Use a maintained Node.js 22 or 24 release.');
 const flag=process.argv[2];
 if(flag==='--check'){
  const cfg=JSON.parse(await readFile(config,'utf-8'));
  return verify(validate(cfg.endpoint));
 }
 if(flag&&flag!=='--connect')throw Error('Use no flag, --connect https://your-worker-url or --check.');
 const rl=createInterface({input:process.stdin,output:process.stdout});
 try{
  console.log(flag?'This tests your existing Worker.':'This deploys or updates socialmania99-aero in the Cloudflare account signed in through Wrangler.');
  console.log('The check uses one live inference and a disposable memory record. Cloudflare limits or charges can apply.');
  if((await rl.question('Type YES to continue  ')).trim()!=='YES'){console.log('No changes made.');return}
 }finally{rl.close()}
 const endpoint=flag?validate(process.argv[3]):await deploy();
 console.log('Worker address  '+endpoint);
 try{await verify(endpoint)}catch(e){
  console.error('Site endpoint unchanged. Once ready, retry with\nnode aero-backend/setup.mjs --connect '+endpoint);
  throw e;
 }
 await writeFile(config,JSON.stringify({endpoint},null,2)+'\n');
 console.log('Ready. Upload this folder’s website files including aero-config.json to the website repository. Keep your credentials private.');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(e=>{console.error(e.message);process.exitCode=1});
