import {fixture} from './check.mjs';
import worker,{train,match} from '../UPLOAD/aero-backend/worker.mjs';
import assert from 'node:assert/strict';
const {stores,env}=fixture();
env.AERO_PUBLISH_KEY=crypto.randomUUID();env.GITHUB_CONTENTS_TOKEN='test-only';
const post=(p,body)=>worker.fetch(new Request('https://example.test/v1/'+p,{method:'POST',headers:{Origin:env.ORIGINS.split(',')[0],'Content-Type':'application/json',Authorization:'Bearer '+env.AERO_PUBLISH_KEY},body:JSON.stringify(body)}),env);
globalThis.fetch=()=>{throw Error('External requests disabled')};
let seen;
env.AI.run=async(_,opts)=>{seen=opts;return {response:'fixture'}};
for(const [lang,name] of Object.entries({en:'English',mr:'Marathi',hi:'Hindi',es:'Spanish',de:'German',fr:'French',ja:'Japanese'})){
 const r=await post('chat',{question:'Test',language:lang,tone:'steps',evidence:'fixture'});
 assert.equal(r.status,200);
 assert.ok(seen.messages[0].content.includes('answer in '+name));
 assert.ok(seen.messages[0].content.includes('numbered steps'));
}
await post('chat',{question:'Test',language:'UNTRUSTED',tone:'UNTRUSTED',evidence:'fixture'});
assert.ok(!seen.messages[0].content.includes('UNTRUSTED'));
const data=await post('feedback',{category:'incorrect',question:'कागद कसे जतन करावे?',consent:true});
assert.equal(data.status,200);
const box=Array.from(stores.values()).find(o=>o.storage.has('mail'));
assert.equal(box.storage.get('mail').length,1);
box.storage.get('mail')[0].until=Date.now()-10;
await box.o.alarm();
assert.deepEqual((await (await post('owner/inbox',{op:'list'})).json()).items,[]);
const bank=train({format:'aero-sources-1',sources:[{title:'study',sections:[{question:'पानी क्या है?',text:'उत्तर 1'},{question:'पानी क्यों है?',text:'उत्तर 2'}]}]});
assert.equal(match(bank,'पानी क्यों है?').reply,'उत्तर 2');
console.log('PASS 7 response languages, styles, Unicode matching, allowlist, inbox expiration.')
