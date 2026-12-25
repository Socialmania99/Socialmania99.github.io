import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const origin='https://www.socialmania99.com',key='z'.repeat(48);
const env={ORIGINS:origin,AERO_ADMIN_KEY:key,REQUEST_LIMIT:{limit:async()=>({success:true})}};
const pay={RAZORPAY_KEY_ID:'rzp_test_demo',RAZORPAY_KEY_SECRET:'private-test',RAZORPAY_WEBHOOK_SECRET:'hook-test',RAZORPAY_PLAN_PLUS:'plan_A',RAZORPAY_PLAN_PRO:'plan_B',RAZORPAY_PLAN_ULTRA:'plan_C'};
const call=(extra={},token=key,site=origin,path='admin')=>worker.fetch(new Request('https://example.org/v1/'+path,{method:'POST',headers:{origin:site,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({mode:'connections'})}),{...env,...extra});
test('admin checks reject untrusted origins',async()=>assert.equal((await call({},key,'https://example.org')).status,403));
test('incorrect admin key rejected',async()=>assert.equal((await call({},'x'.repeat(40))).status,403));
test('shared publishing key rejected',async()=>assert.equal((await call({AERO_PUBLISH_KEY:key})).status,403));
test('unsigned webhook rejected',async()=>assert.equal((await call(pay,key,origin,'razorpay')).status,403));
test('studio requires login',async()=>assert.equal((await call({},'',origin,'studio')).status,401));
test('live payments stay off without explicit approval',async()=>assert.equal((await (await call({...pay,RAZORPAY_KEY_ID:'rzp_live_sample'})).json()).results.Razorpay,'Off or incomplete'));
test('public status includes Firebase identifiers only when valid',async()=>{
 for(const valid of [false,true]){
 const res=await worker.fetch(new Request('https://example.org/v1/status'),{...env,FIREBASE_PROJECT_ID:'demo-project',FIREBASE_WEB_KEY:valid?'AIza'+'x'.repeat(35):'invalid'});
 const d=await res.json();assert.equal(d.studioVersion,'4M');assert.equal(!!d.accounts,valid);assert.ok(!JSON.stringify(d).includes(key))
 }
});
test('read-only checks isolate failures and flag mismatched prices',async t=>{
 const calls=[];
 t.mock.method(globalThis,'fetch',async(url,options)=>{
 calls.push([url,options.method||'GET',options.redirect]);
 if(url.includes('openrouter'))return Response.json({data:{usage:0}});
 if(url.includes('openai'))return new Response('private-test',{status:401});
 if(url.endsWith('plan_C'))throw Error('private-test');
 return Response.json({id:url.split('/').pop(),period:'monthly',interval:1,item:{currency:'INR',amount:19900}})
 });
 const r=await call({...pay,OPENROUTER_API_KEY:'private-test',OPENAI_API_KEY:'private-test'});
 const {results:x}=await r.json();
 assert.equal(x['Monthly plus'],'Verified');assert.equal(x['Monthly pro'],'Check configuration');assert.equal(x['Monthly ultra'],'Request failed');
 assert.equal(x['OpenRouter key'],'Verified');assert.equal(x['OpenAI model list'],'Request failed');
 assert.equal(calls.length,5);assert.ok(calls.every(([,m,r])=>m==='GET'&&r==='manual'));
 assert.ok(!JSON.stringify(x).includes('private-test'))
});
