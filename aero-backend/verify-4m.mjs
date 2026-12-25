// Read-only checks. No account, secrets, chat or inference required.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files={
  "aero/accounts.js": "bd3498823753e9452720544948eee600daa94ffd15da4c2793d8e0cc327016e5",
  "aero/admin.css": "7921c29107a1a42d3ef9d3e78d7bcbf6ca17a0c69fd6ca2da6040f046d19d88a",
  "aero/admin.html": "b6c2020e19ba22691af184c2fb63a5facc83354d0371fdca7b328698f9b9679b",
  "aero/admin.js": "05416429de45f9e433cb7de8f639c526d6448bc1c848804ced2b38e17dea41e3",
  "aero/art.js": "0649c80e227a9f897367494ab0d0a058b3fabe685c16ee49b815ce66b7efe686",
  "aero/direct.js": "8abb8662f9e7eb770f2e61b5363325b446ebb25c6421afccc198c61c6843f32f",
  "aero/engine.js": "6b2d8ff62af92a4a72da8c91d95dc913a777e528a6d8cfb4604d587c214d81c1",
  "aero/index.html": "3d27c8692604f86a35095700341ed45a95c7f0b11eb4730fa70eb2c9bb308ae8",
  "aero/studio.js": "8d0fc65b148e9b8fc855a54ae552dcddf146045f752f09eb5c21fe723b9a5f64",
  "aero/suite.js": "268b8ed13428c69936f03a9f3fac310e56a4faad3ec62b3d987ee5d8ae242b17",
  "aero/ui.css": "453b4e54072163ccf7045518fd56d6f0b12bc2ce6aec9897757b4ddbd72fb299",
  "aero-backend/START-4M.md": "ee2c64352ec26566520158b04ca9d47654210cfca2494dc3f9a1f6dcb59a738c",
  "aero-backend/pilot.test.mjs": "834fe9cb6edae46b027701e872d9f897f565b0481c6fcea4372256460c8b2431",
  "aero-backend/setup-4m.mjs": "6b45484c20886b8728941ea78c2b06de65d763fef7b1854da151c4d3a2e352b7",
  "aero-backend/worker.mjs": "f06c143dc7fa39f5b87932d76f75cd8432b6bdf84450c6d6bb232fde6c9b22f2",
  "aero-backend/wrangler.jsonc": "d1aa4f33736d2d0109ff47623a1236021bbc3f504c17a3037f944c69b68478ea",
  "index.html": "7bf086c6c271403ff11e100dff1fb954218dc9575b919016d59dfab4f98a133b"
};
const hash=v=>createHash('sha256').update(v).digest('hex');
const mark=(ok,k)=>{console.log(ok?'PASS ':'CHECK',k);if(!ok)process.exitCode=1};
for(const [k,h] of Object.entries(files)){
 try{mark(hash(await readFile(new URL('../'+k,import.meta.url)))===h,k)}catch{mark(false,k)}
}
async function get(url){
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!response.ok)throw Error('HTTP '+response.status);
 return Buffer.from(await response.arrayBuffer())
}
if(process.argv.includes('--live')||process.argv.includes('--worker')){
 for(const [k,h] of Object.entries(files)){
  if(process.argv.includes('--worker')||k.startsWith('aero-backend/'))continue;
  try{mark(hash(await get('https://www.socialmania99.com/'+k+'?v='+h.slice(0,12)))===h,'Live '+k)}catch(e){mark(false,'Live '+k+' '+e.message)}
 }
 try{
  const data=JSON.parse(await get('https://socialmania99-aero.socialmania99.workers.dev/v1/status'));
  mark(data.accountVersion===1&&data.studioVersion==='4M','Phase 4M Worker');
  mark(!!data.accounts?.projectId&&!!data.accounts?.apiKey,'Firebase identifiers configured');
  mark(data.ai===true,'Chat configured');mark(data.imageVersion===1,'Images configured');
  console.log('Owner publishing configured:',Boolean(data.owner));
  console.log('Sign up and verify one real inbox to check Firebase delivery.');
 }catch(e){mark(false,e.message)}
}
