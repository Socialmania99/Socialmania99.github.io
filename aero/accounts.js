// Passwords go straight to Google Identity Platform. No refresh token is saved.
import {service} from './engine.js?v=4l';
const host='https://socialmania99-aero.socialmania99.workers.dev';
const sessionKey='aero-studio-4b';
const getSaved=()=>{try{return sessionStorage.getItem(sessionKey)||''}catch{return ''}};
let token=getSaved(),timer,busy=false,view=0;
export let profile=null;
export const signed=()=>!!profile;
const $=id=>document.getElementById(id);
const node=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n};
const button=(title,fn,cls='')=>{const n=node('button',title,cls);n.type='button';n.onclick=fn;return n};
const errors={
 'cancel-first':'Cancel your subscription in Usage & plans and wait for it to end before closing the account.',
 'verify-email':'Verify your email, then sign in again.',
 'session':'This session has expired. Sign in again.',
 'identity-service':'Email sign-in is unavailable right now. Try again later.',
 'accounts-disabled':'Accounts are unavailable. Continue as a guest.',
 'delete-retry':'Your chat data was cleared. Sign in again to check account deletion and retry if needed.',
 'changed':'Another session changed this chat. Export your unsaved text, then reload before editing.',
 'missing':'The chat no longer exists. Refresh the chat list.',
 'space':'Account storage limit reached. Export a chat or delete older conversations.',
 'size':'This chat is too large to sync. Download your work and start another.',
 'chat-data':'This chat could not be saved. Export it and start another.',
 'slow-down':'Too many requests. Try again in a minute.',
 'recent-login':'Please sign in again before deleting the account.',
 'WEAK_PASSWORD':'Choose a stronger password that meets the project requirements.',
 'PASSWORD_DOES_NOT_MEET_REQUIREMENTS':'Choose a stronger password with numbers, uppercase and lowercase letters and a symbol.',
 'TOO_MANY_ATTEMPTS_TRY_LATER':'Too many attempts. Please wait before trying again.',
 'OPERATION_NOT_ALLOWED':'The owner needs to enable email and password authentication.',
 'INVALID_EMAIL':'Enter a valid email address.'
};
function cfg(){
 const v=service?.accounts;
 if(!v||!/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(v.projectId)||!/^AIza[\w-]{35}$/.test(v.apiKey))throw Error(errors['accounts-disabled']);
 return v
}
function forget(){
 clearTimeout(timer);profile=null;token='';
 try{sessionStorage.removeItem(sessionKey)}catch{}
}
async function json(url,data,headers={}){
 let res;
 try{
  res=await fetch(url,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json',...headers},cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(25000)})
 }catch{throw Error('Connection failed. Check the network and try again.')}
 return [res,await res.json().catch(()=>null)]
}
async function auth(op,data){
 const [res,val]=await json('https://identitytoolkit.googleapis.com/v1/accounts:'+op+'?key='+cfg().apiKey,data);
 if(!res.ok||!val){
  const code=String(val?.error?.message||'').split(' :')[0];
  if(op==='sendOobCode'&&data.requestType==='PASSWORD_RESET'&&code==='EMAIL_NOT_FOUND')return {};
  const fallback=op==='signUp'?'Unable to create this account. Try signing in or resetting your password.':op==='signInWithPassword'?'Check your email and password.':'Unable to send email. Wait and try again.';
  throw Error(Object.hasOwn(errors,code)?errors[code]:fallback)
 }
 return val
}
export async function api(data,idToken=token){
 if(!idToken)throw Error(errors.session);
 const [res,val]=await json(host+'/v1/account',data,{Authorization:'Bearer '+idToken});
 if(!res.ok||!val){
  if((res.status===401||val?.error==='session')&&token&&idToken===token&&data.mode!=='logout'){forget();location.reload()}
  throw Object.assign(Error(Object.hasOwn(errors,val?.error)?errors[val.error]:'Unable to access your account. Try again later.'),{code:val?.error})
 }
 return val
}
function setProfile(data,t){
 if(!Array.isArray(data.chats)||!data.email||!Number.isFinite(data.expires)||data.expires<=Date.now())throw Error(errors.session);
 try{sessionStorage.setItem(sessionKey,t)}catch{throw Error('Allow session storage to sign in on this device.')}
 profile={email:data.email,expires:data.expires};token=t;clearTimeout(timer);
 timer=setTimeout(()=>{forget();location.reload()},Math.max(1,data.expires-Date.now()))
}
export async function resume(){
 if(!token)return;
 try{const data=await api({mode:'list'});setProfile(data,token);return data.chats}
 catch{forget();throw Error('Sign in again to load your private history. You are in guest mode.')}
}
function toPicture(file){
 return new Promise((resolve,reject)=>{
  const r=new FileReader();r.onerror=()=>reject(Error('Unable to read this image.'));
  r.onload=()=>resolve(r.result);r.readAsDataURL(file)
 })
}
export async function cloudSave(c){
 const rows=[];
 for(const r of c.rows){
  const {blob,...copy}=r;
  if(blob)copy.picture=await toPicture(blob);
  rows.push(copy)
 }
 const meta=await api({mode:'put',id:c.id,revision:c.revision||0,chat:{title:c.title,rows}});
 return Object.assign(c,meta)
}
export async function cloudOpen(c){
 const copy=await api({mode:'get',id:c.id});
 for(const row of copy.rows)if(row.picture){
  const [meta,str]=row.picture.split(',');
  row.blob=new Blob([Uint8Array.from(atob(str),k=>k.charCodeAt(0))],{type:meta.startsWith('data:image/jpeg')?'image/jpeg':'image/png'});
  delete row.picture
 }
 return copy
}
export function accounts({access,connect,activate,importChat,canOpen}){
 const pop=$('login'),content=$('loginContent'),feedback=$('loginFeedback');
 const showError=e=>{feedback.textContent=e.message||'Please try again.'};
 function close(){if(busy)return;pop.close();content.replaceChildren();view++}
 $('loginClose').onclick=close;
 pop.oncancel=e=>{if(busy)e.preventDefault()};
 pop.onclose=()=>{content.replaceChildren();feedback.textContent='';view++};
 function screen(title,desc){
  view++;content.replaceChildren();feedback.textContent='';$('loginTitle').textContent=title;$('loginDesc').textContent=desc;
  if(!pop.open)pop.showModal();pop.scrollTop=0
 }
 async function run(fn){
  if(busy)return;
  busy=true;pop.setAttribute('aria-busy','true');feedback.textContent='Please wait…';
  content.inert=true;$('loginClose').disabled=true;
  try{await fn();if(feedback.textContent==='Please wait…')feedback.textContent=''}catch(e){showError(e)}
  finally{content.inert=false;busy=false;$('loginClose').disabled=false;pop.removeAttribute('aria-busy')}
 }
 async function signout(){
  const old=token;forget();
  try{await api({mode:'logout'},old)}catch{}finally{location.reload()}
 }
 function verifiedNotice(email,sent){
  screen('Verify your email',sent?'Open the verification link in your inbox, then return and sign in. Check spam if it does not arrive.':'Sign in after verifying your email. To request another link, enter your password again.');
  content.append(node('p',email,'addr'),button('Back to sign in',()=>form('signin',email),'primary'),button('Resend verification',()=>form('resend',email)))
 }
 function form(kind='signin',email=''){
  const signup=kind==='signup',reset=kind==='reset',resend=kind==='resend',del=kind==='delete';
  const [title,desc,cta]={
   signin:['Welcome back','Access your private chats across devices.','Sign in'],
   signup:['Create your account','Save conversations and images in your own Studio workspace.','Create account'],
   reset:['Reset your password','Enter your email to request a password reset link.','Send reset link'],
   resend:['Send a new link','Confirm your password to request another verification email.','Send verification'],
   delete:['Delete account?','Permanently remove your sign-in and all private Studio chats and images. Guest chats and public lessons remain.','Delete my account']
  }[kind];
  screen(title,desc);
  const f=node('form');f.method='post';f.autocomplete='on';
  const label=node('label','Email address'),mail=node('input');mail.type='email';mail.autocomplete='username';mail.value=email;mail.name='email';mail.required=true;mail.placeholder='you@example.com';mail.maxLength=254;mail.readOnly=del;
  label.append(mail);f.append(label);
  const pw=node('input');
  if(!reset){
   const pass=node('label','Password'),wrap=node('span','','pwd');
   pw.type='password';pw.name='password';pw.autocomplete=signup?'new-password':'current-password';pw.required=true;
   if(signup)pw.minLength=12;pw.maxLength=256;
   pw.placeholder=signup?'At least 12 characters':'Enter your password';
   const show=button('Show',()=>{pw.type=pw.type==='password'?'text':'password';show.textContent=pw.type==='password'?'Show':'Hide'});
   wrap.append(pw,show);pass.append(wrap);f.append(pass)
  }
  if(kind==='signin')f.append(button('Forgot password?',()=>form('reset',mail.value),'forgot'));
  if(del){
   const confirm=node('label',' I understand this cannot be undone.','agree'),check=node('input');check.type='checkbox';check.required=true;confirm.prepend(check);f.append(confirm)
  }
  const submit=node('button',cta,del?'danger':'primary');submit.type='submit';f.append(submit);
  f.onsubmit=e=>{
   e.preventDefault();if(busy)return;
   const address=mail.value.trim();
   run(async()=>{
    if(reset){
     await auth('sendOobCode',{requestType:'PASSWORD_RESET',email:address});
     screen('Check your inbox','If this address has an account, follow the reset link and return to sign in.');
     content.append(button('Back to sign in',()=>form('signin',address),'primary'));return
    }
    const credentials={email:address,password:pw.value,returnSecureToken:true};pw.value='';
    const result=await auth(signup?'signUp':'signInWithPassword',credentials);
    const idToken=result.idToken;if(!idToken)throw Error('No session received.');
    if(del){
     const who=await api({mode:'list'},idToken);
     if(who.email!==profile.email)throw Error('Check the signed-in email.');
     try{await api({mode:'close',confirm:'DELETE'},idToken)}
     catch(err){if(err.code!=='delete-retry')throw err;forget();screen('Check account status',errors['delete-retry']);content.append(button('Reload',()=>location.reload(),'primary'));return}
     forget();location.reload();return
    }
    if(signup||resend){
     try{await auth('sendOobCode',{requestType:'VERIFY_EMAIL',idToken});verifiedNotice(address,true)}
     catch{verifiedNotice(address,false);feedback.textContent='Email delivery could not be confirmed. Check your inbox or request another link.'}
     return
    }
    let data;
    try{data=await api({mode:'list'},idToken)}
    catch(e){if(e.code==='verify-email'){verifiedNotice(address,false);return}throw e}
    setProfile(data,idToken);pop.close();activate(data.chats)
   })
  };
  content.append(f);
  if(del)content.append(button('Cancel',accountScreen));
  else{
   content.append(button(kind==='signin'?'Create an account':'Back to sign in',()=>form(kind==='signin'?'signup':'signin',mail.value),'other'));
   content.append(node('small',signup?'Google Firebase handles email and passwords. Private history is stored on Cloudflare.':'Your sign-in lasts up to one hour in this tab. Guest chats stay separate.'))
  }
  requestAnimationFrame(()=>{if(f.isConnected&&!busy)(email&&!reset?pw:mail).focus()})
 }
 function accountScreen(){
  screen('Your account','Verified email · Private Studio workspace');
  content.append(node('p',profile.email,'addr'),node('small','Session ends at '+new Date(profile.expires).toLocaleTimeString()+'. Up to 50 chats and 24 MB of stored data.'),
   button('Refresh private history',()=>run(async()=>{const data=await api({mode:'list'});pop.close();activate(data.chats)})),
   button('Import a guest chat',()=>{close();importChat()}),
   button('Sign out',()=>run(signout),'primary'),
   button('Delete account',()=>form('delete',profile.email),'remove-account'))
 }
 async function open(){
  if(!canOpen())return;
  access();
  if(signed())return accountScreen();
  screen('Aero Studio','Checking your connection…');
  const v=view;await connect();if(v!==view||!pop.open)return;
  if(!service?.accounts){
   screen('Guest workspace','Email accounts are not enabled on this deployment yet. You can still use Aero as a guest.');
   content.append(button('Continue as guest',close,'primary'),node('small','Site owner: deploy the Phase 4B Worker with the Firebase project ID and Web API key. Then refresh this page.'));
   return
  }
  form()
 }
 $('loginOpen').onclick=$('identity').onclick=open;
 window.addEventListener('pageshow',e=>{if(e.persisted&&signed())location.reload()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&signed()&&(profile.expires<=Date.now()||getSaved()!==token)){forget();location.reload()}})
}

export async function studioCall(data,signal){
 if(!token||!profile)throw Error('Sign in again to continue.');
 const credential=token;
 const messages={'trial-unavailable':'Trial unavailable or already used by this email or network.','paused':'This service is paused.','media-limit':'Daily media allowance used. Try after midnight UTC.','guest-limit':'The shared network allowance is used for today.','daily-limit':'The shared daily limit has been reached.','budget':'The site budget for this tool has been reached.','credits':'Not enough credits. Check Usage & plans.',upgrade:'Choose a plan or start a trial for this tool.',suspended:'Advanced tools have been suspended for this account.',provider:'Provider unavailable. Try again or choose another model.',restricted:'Use a family-friendly prompt.',catalog:'Model unavailable or price changed. Reopen Model library.',screening:'Safety screening unavailable. Try later.',subscription:'Check the subscription with the site owner.', 'subscription-exists':'An active or pending checkout already exists. Refresh Usage & plans.', 'billing-service':'Payment service unavailable. Check your subscription before trying again.', 'plan-mismatch':'The payment plan differs from its advertised price. Checkout stopped.', 'cancel-pending':'Cancellation not confirmed. Refresh the job.',missing:'This job is unavailable or expired.'};
 let r;
 try{r=await fetch(host+'/v1/studio',{method:'POST',signal:signal||AbortSignal.timeout(75000),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:JSON.stringify(data)})}
 catch{throw Error('Connection interrupted. Check usage and pending requests before retrying.')}
 if(token!==credential)throw Error('Session changed.');
 const res=await r.json().catch(()=>null);
 if(!r.ok||!res){
  if(res?.error==='session'){forget();location.reload()}
  throw Error(Object.hasOwn(messages,res?.error)?messages[res.error]:Object.hasOwn(errors,res?.error)?errors[res.error]:'Service unavailable. Check deployment and connection.')
 }
 return res
}
