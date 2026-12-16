// Local contract checks. No accounts, external requests or deployment.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import worker,{AeroStorage,train,match} from '../UPLOAD/aero-backend/worker.mjs';
const config=JSON.parse(await readFile(new URL('../UPLOAD/aero-backend/wrangler.jsonc',import.meta.url)));
export function fixture(){
 const stores=new Map();
 const db={idFromName:key=>key,get:key=>{
  if(!stores.has(key)){
   const storage=new Map();
   storage.put=(k,v)=>storage.set(k,v);
   storage.setAlarm=n=>{storage.time=n};
   storage.deleteAlarm=()=>{storage.time=null};
   const o=new AeroStorage({storage,blockConcurrencyWhile:fn=>fn()});
   stores.set(key,{fetch:(url,opts)=>o.fetch(new Request(url,opts)),o,storage});
  }
  return stores.get(key);
 }};
 const limit={limit:async()=>({success:true})};
 return {stores,env:{...config.vars,AI:{run:async()=>({response:'Contract test reply'})},VAULTS:db,REQUEST_LIMIT:limit,CHAT_LIMIT:limit}};
}
async function check(){
 const bank=train({format:'aero-sources-1',sources:[{title:'FAQ',sections:[{question:'What time does the lab open?',text:'Opens at 5'}, {text:'skipped'}]}]});
 assert.equal(match(bank,'What time will the lab open today?').reply,'Opens at 5');
 assert.equal(match(bank,'What time will it be?'),undefined);
 const {stores,env}=fixture();
 const origin=env.ORIGINS.split(',')[0];
 const call=(path,body,token='',from=origin,method='POST')=>worker.fetch(new Request('https://example.invalid/v1/'+path,{
  method,headers:{Origin:from,'content-type':'application/json',Authorization:'Bearer '+token},
  body:body?JSON.stringify(body):undefined
 }),env);
 const originalFetch=globalThis.fetch;
 globalThis.fetch=()=>{throw Error('No external requests')};
 try{
  const status=await call('status',null,'',origin,'GET');assert.equal((await status.json()).api,'aero-v1');
  assert.equal((await (await call('status',null,'',origin,'GET')).json()).publishVersion,2);
  const pre=await call('chat',null,'',origin,'OPTIONS');
  assert.equal(pre.status,204);assert.equal(pre.headers.get('Access-Control-Allow-Origin'),origin);
  assert.equal((await call('chat',{question:'ok'},'','https://example.invalid')).status,403);
  assert.equal((await call('chat',{question:''})).status,400);
  assert.equal((await call('chat',{question:'a'.repeat(33000)})).status,413);
  let seen;
  env.AI.run=async(id,data)=>{seen=data;assert.equal(id,'@cf/openai/gpt-oss-120b');return {output:[{type:'reasoning',text:'discard'},{type:'message',content:[{type:'output_text',text:'42'}]}]}};
  assert.equal((await (await call('chat',{question:'final',previous:[['one','two']],evidence:'sample'})).json()).answer,'42');
  assert.equal(seen.messages.length,2);assert.ok(seen.messages[1].content.includes('sample'));
  env.AI.run=async()=>({choices:[{message:{content:'second answer'}}]});
  assert.equal((await (await call('chat',{question:'next'})).json()).answer,'second answer');
  env.AI.run=async()=>{throw Error('sensitive internal error')};
  const bad=await call('chat',{question:'next'});assert.equal(bad.status,502);assert.ok(!(await bad.text()).includes('sensitive'));
  env.MAX_DAILY_CHATS='3';assert.equal((await call('chat',{question:'again'})).status,429);
  const token='0'.repeat(64),other='1'.repeat(64);
  const data={op:'write',revision:'',blob:'b'.repeat(150)};
  assert.equal((await call('memory',data,'')).status,401);
  const one=await (await call('memory',data,token)).json();assert.ok(one.revision);
  assert.equal((await call('memory',{op:'read'},other)).status,404);
  assert.equal((await call('memory',data,token)).status,409);
  const read=await (await call('memory',{op:'read'},token)).json();assert.equal(read.blob,data.blob);
  assert.equal((await call('memory',{...data,revision:one.revision},token)).status,200);
  const store=Array.from(stores.values()).find(o=>o.storage.has('sealed'));
  assert.ok(store.storage.time>Date.now());store.storage.get('sealed').until=Date.now()-1;
  await store.o.alarm();assert.equal((await call('memory',{op:'read'},token)).status,404);
  assert.equal((await call('memory',data,token)).status,200);
  assert.equal((await call('memory',{op:'remove'},token)).status,200);
  assert.equal((await call('memory',{op:'read'},token)).status,404);
  assert.equal((await call('publish',{},token)).status,404);
  env.AERO_PUBLISH_KEY=crypto.randomUUID();env.GITHUB_CONTENTS_TOKEN='local-test-only';
  assert.equal((await call('publish',{},token)).status,403);
  let puts=0;
  const redirects=[];
  const library={format:'aero-sources-1',sources:[]},old=JSON.stringify(library);
  const base=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(old))).toString('hex');
  globalThis.fetch=async(url,opts)=>{
   redirects.push(opts.redirect);
   assert.equal(url.split('?')[0],'https://api.github.com/repos/Socialmania99/Socialmania99.github.io/contents/aero-knowledge.json');
   if(opts.method==='PUT'){
    const payload=JSON.parse(opts.body);
    assert.equal(payload.branch,'main');assert.equal(payload.sha,'previous');
    const out=JSON.parse(Buffer.from(payload.content,'base64').toString());
    assert.ok(!JSON.stringify(out).includes('secret'));assert.equal(out.sources[0].sections[0].text,'शुभ दिन');
    puts++;return Response.json({commit:{sha:'ab12345'}});
   }
   return Response.json({content:btoa(old).match(/.{1,20}/g).join('\n')+'\n',sha:'previous'});
  };
  library.sources.push({title:'Lesson',sections:[{label:'Text',text:'शुभ दिन',secret:'secret'}],kind:'Note'});
  assert.equal((await call('publish',{confirmed:true,base:token,library},env.AERO_PUBLISH_KEY)).status,409);
  assert.equal((await call('publish',{confirmed:true,base,library},env.AERO_PUBLISH_KEY)).status,200);
  assert.equal(puts,1);
  assert.deepEqual(redirects,['manual','manual','manual']);
  let redirected=0;
  globalThis.fetch=async(_url,opts)=>{
   redirected++;assert.equal(opts.redirect,'manual');
   return new Response(null,{status:307,headers:{Location:'https://redirect.invalid/location'}});
  };
  const denied=await call('publish',{confirmed:true,base,library},env.AERO_PUBLISH_KEY);
  assert.equal(denied.status,502);assert.equal((await denied.json()).error,'github-read');
  assert.equal(redirected,1);
  console.log('PASS • Worker publication v2, wrapped GitHub content and redirect rejection.');
  console.log('PASS • local Worker contracts, origin, caps, response parsing, isolation, revisions, expiry, deletion, owner approval and GitHub payloads.');
 }finally{globalThis.fetch=originalFetch}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await check();
