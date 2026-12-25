import {readFile,writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const file=join(homedir(),'aero-pilot.json');
const required=['FIREBASE_PROJECT_ID','FIREBASE_WEB_KEY','AERO_ADMIN_KEY'];
const optional=['OPENAI_API_KEY','OPENROUTER_API_KEY','FAL_KEY'];
const pay=['RAZORPAY_KEY_ID','RAZORPAY_KEY_SECRET','RAZORPAY_WEBHOOK_SECRET','RAZORPAY_PLAN_PLUS','RAZORPAY_PLAN_PRO','RAZORPAY_PLAN_ULTRA'];
const fields=[...required,...optional,...pay];
function stop(reason){console.error(reason);process.exit(1)}
if(process.argv[2]==='init'){
 const data=Object.fromEntries(fields.map(k=>[k,k==='AERO_ADMIN_KEY'?randomBytes(32).toString('hex'):'']));
 try{await writeFile(file,JSON.stringify(data,null,2),{flag:'wx',mode:0o600})}
 catch{stop('Cannot create '+file+' · existing files are preserved.')}
 console.log('Edit privately in a text editor:',file);process.exit(0)
}
let config;
try{config=JSON.parse((await readFile(file,'utf8')).replace(/^\uFEFF/,''))}
catch{stop('Run init first or correct the JSON at '+file)}
if(!config||Array.isArray(config)||typeof config!=='object')stop('Expected a JSON object');
for(const [k,v] of Object.entries(config)){
 if(!fields.includes(k)||typeof v!=='string'||v.trim()!==v||/[\x00-\x1f]/.test(v))stop('Unexpected field or invalid value');
}
if(!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(config.FIREBASE_PROJECT_ID||''))stop('Check FIREBASE_PROJECT_ID');
if(!/^AIza[\w-]{35}$/.test(config.FIREBASE_WEB_KEY||''))stop('Check FIREBASE_WEB_KEY');
if(!/^[!-~]{32,200}$/.test(config.AERO_ADMIN_KEY||''))stop('Check AERO_ADMIN_KEY');
if(pay.some(k=>config[k])){
 if(pay.some(k=>!config[k])||!/^rzp_test_\w+$/.test(config.RAZORPAY_KEY_ID))stop('Supply all six Razorpay test values or leave all six blank');
 const ids=pay.slice(3).map(k=>config[k]);
 if(ids.some(x=>!/^plan_[a-zA-Z0-9]+$/.test(x))||new Set(ids).size!==3)stop('Check the three distinct plan IDs');
}
const secrets=Object.fromEntries(Object.entries(config).filter(([,v])=>v));
console.log('Format checks passed for',Object.keys(secrets).join(', '));
if(process.argv[2]!=='deploy')process.exit(0);
function run(cmd,args,options={}){
 const r=spawnSync(cmd,args,{stdio:'inherit',...options});
 if(r.status!==0)stop('Command failed. Check the output before retrying.')
}
run(process.execPath,['verify-4m.mjs']);
run(process.execPath,['--test','pilot.test.mjs']);
const temp=await import('node:fs/promises');
const dir=await temp.mkdtemp(join(homedir(),'.aero-'));
try{
 await temp.writeFile(join(dir,'secrets.json'),JSON.stringify(secrets),{mode:0o600});
 // Pass the path via an environment variable on Windows, never inline secrets.
 const args=['--yes','wrangler@4','deploy','--keep-vars','--secrets-file'];
 const path=join(dir,'secrets.json');
 const windows=process.platform==='win32';
 const r=windows?spawnSync('cmd.exe',['/d','/s','/c','npx '+args.join(' ')+' "%AERO_FILE%"'],{stdio:'inherit',env:{...process.env,AERO_FILE:path}}):spawnSync('npx',[...args,path],{stdio:'inherit'});
 if(r.status!==0)throw Error('Deployment failed')
}finally{await temp.rm(dir,{recursive:true,force:true})}
run(process.execPath,['verify-4m.mjs','--worker']);
