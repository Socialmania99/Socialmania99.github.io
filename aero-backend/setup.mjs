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
// Run only fixed Wrangler commands. No login codes or tokens are read or logged here.
function startWrangler(cwd,subcommand,stdio){
 const args=['--yes','wrangler@4',...subcommand];
 const win=process.platform==='win32';
 const exe=win?(process.env.ComSpec||'cmd.exe'):'npx';
 const params=win?['/d','/s','/c','npx.cmd '+args.join(' ')]:args;
 return spawn(exe,params,{cwd,stdio,env:{...process.env,NO_COLOR:'1',WRANGLER_SEND_METRICS:'false'}});
}
function result(proc){
 return new Promise((resolve,reject)=>{
  proc.once('error',()=>reject(Error('Could not start the command. Check Node.js, npm and npx in this terminal.')));
  proc.once('close',(code,signal)=>{
   if(signal||code===null||code===130)reject(Error('Command cancelled. Stopping setup.'));
   else resolve(code);
  });
 });
}
async function preflight(){
 for(const path of ['check.mjs','worker.mjs','wrangler.jsonc'])await readFile(join(dir,path));
 const test=spawn(process.execPath,[join(dir,'check.mjs')],{cwd:dir,stdio:'inherit'});
 if(await result(test)!==0)throw Error('The local backend check failed. No deployment attempted.');
 const cwd=await mkdtemp(join(tmpdir(),'aero-login-'));
 try{
  // --json has a documented non-zero exit status for a missing login.
  // Ignore the account JSON. Only the ordinary, interactive whoami is shown.
  const signedIn=async()=>await result(startWrangler(cwd,['whoami','--json'],'ignore'))===0;
  console.log('Checking the Cloudflare sign-in…');
  if(!await signedIn()){
   console.log('Starting Cloudflare device sign-in. Keep this window open. Approve only your own matching code. Never share it.');
   const code=await result(startWrangler(cwd,['login','--device'],'inherit'));
   if(code!==0)throw Error('Device sign-in did not complete. Rerun setup for a fresh code. No deployment attempted.');
   if(!await signedIn())throw Error('Cloudflare sign-in could not be confirmed. Check the network and run npx --yes wrangler@4 whoami. No deployment attempted.');
  }
  if(await result(startWrangler(cwd,['whoami'],'inherit'))!==0)throw Error('Could not show your account. Stopping before deployment.');
  console.log('Check that the account shown above is the one you want to use.');
 }finally{await rm(cwd,{force:true,recursive:true})}
}
async function command(cwd){
 const proc=startWrangler(cwd,['deploy'],['inherit','pipe','pipe']);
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
 if(flag&&flag!=='--connect'&&flag!=='--login-only')throw Error('Use no flag, --login-only, --connect https://your-worker-url or --check.');
 if(!flag||flag==='--login-only'){
  await preflight();
  if(flag==='--login-only'){console.log('Cloudflare sign-in verified. No deployment attempted.');return}
 }
 const rl=createInterface({input:process.stdin,output:process.stdout});
 try{
  console.log(flag?'This tests your existing Worker.':'This deploys or updates socialmania99-aero in the Cloudflare account signed in through Wrangler.');
  console.log('The check uses one live inference and a disposable memory record. Cloudflare limits or charges can apply.');
  if((await rl.question('Type Yes to continue or press Enter to cancel  ')).trim().toUpperCase()!=='YES'){
   console.log('Cancelled. No deployment or live check started.');return;
  }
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
