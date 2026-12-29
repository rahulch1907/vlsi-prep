import {connectRoom} from './peer.mjs';
import config from './web-config.mjs';
import {initializeApp} from 'firebase/app';
import {getAuth,GoogleAuthProvider,signInWithPopup,
        onAuthStateChanged,signOut,reload,deleteUser,reauthenticateWithPopup} from 'firebase/auth';
import {getDatabase,get,ref,update,set,serverTimestamp,onValue} from 'firebase/database';
import {workspaces} from './store.mjs';

export const configured=!!config,projectId=config?.projectId || '';
let setup,auth,db,request,pending=false,redirected=false,issue='',callback;
const google=()=>auth?.currentUser?.emailVerified && auth.currentUser.providerData.some(p=>p.providerId==='google.com') ? auth.currentUser : null;
const identity=()=>{
 const u=google();
 return u?{account:u.uid,email:u.email||'',name:u.displayName||''}:null;
};
function describe(e){
 switch(e?.code){
  case 'auth/popup-closed-by-user':case 'auth/cancelled-popup-request':return 'Sign-in cancelled. Guest work is unchanged.';
  case 'auth/popup-blocked':return 'Allow pop-ups for this site, then try Sign in with Google again.';
  case 'auth/unauthorized-domain':case 'auth/operation-not-allowed':return 'Google sign-in is unavailable on this domain. Contact the site owner.';
  case 'auth/web-storage-unsupported':return 'Allow site storage to sign in with Google.';
  case 'auth/user-disabled':return 'This account is disabled. Contact the site owner.';
  default:return 'Could not reach Google sign-in. Check the connection and try again.';
 }
}
async function initialize(){
 const app=initializeApp(config);
 auth=getAuth(app);
 auth.useDeviceLanguage();
 await auth.authStateReady();
 if(auth.currentUser){
  try{await reload(auth.currentUser)}
  catch(e){
   if(!['auth/user-disabled','auth/user-token-expired','auth/invalid-user-token','auth/user-not-found'].includes(e.code))throw e;
   await signOut(auth);
  }
  if(auth.currentUser&&!google())await signOut(auth);
 }
 db=getDatabase(app);request=workspaces(db,google);
 onAuthStateChanged(auth,()=>{if(!pending)callback?.(identity())});
}
function boot(){
 if(!setup)setup=initialize().catch(e=>{setup=null;throw e});
 return setup;
}
export async function session(){
 if(!configured)return null;
 await boot();
 return identity();
}
export function listen(cb){callback=cb}
export function welcome(){return redirected}
export function notice(){const msg=issue;issue='';return msg}
export async function enter(){
 if(pending)return;
 pending=true;
 try{
  if(!request)await boot();
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  await signInWithPopup(auth,provider);
  if(!google()){await signOut(auth);throw Error('Google account unavailable')}
  location.replace(new URL('./?account86=welcome',location.href).href);
 }catch(e){
  pending=false;
  return {message:describe(e),retryHere:false};
 }
}
export async function leave(){
 pending=true;
 try{await boot();await signOut(auth)}
 catch(e){pending=false;throw e}
}
export async function send(...args){
 await boot();
 return request(...args);
}

// V100 shared data is isolated from the private workspace. Recheck the
// principal after each await before exposing a result to the view.
function require100(uid){
 const u=google();
 if(!u||u.uid!==uid)throw Error('Account changed. Reopen VLSI Prep.');
 return u;
}
export function watch(uid,notify,failed){
 require100(uid);
 return onValue(ref(db,'vlsi88/'+uid+'/current/head'),s=>{
  if(google()?.uid===uid)notify(s.child('revision').val());
 },failed);
}
export async function member(uid,bytes){
 const u=require100(uid),row=ref(db,'members100/'+uid);
 const created=Date.parse(u.metadata.creationTime);
 const value={seen:serverTimestamp(),bytes:Math.max(0,Math.min(1073741824,bytes))};
 if(created)value.created=created;
 await update(row,value);require100(uid);
}
export async function owner(uid){
 require100(uid);
 try{await get(ref(db,'owner100'));require100(uid);return true}catch{return false}
}
export async function adminData(uid){
 require100(uid);
 const [members,reports]=await Promise.all(['members100','reports100'].map(k=>get(ref(db,k))));
 require100(uid);return {members:members.val()||{},reports:reports.val()||{}};
}
export async function report(uid,record){
 require100(uid);
 const inbox=ref(db,'reports100/'+uid),old=(await get(inbox)).val()||{};
 const slot=Array.from({length:10},(_,i)=>i).find(i=>!old[i]||old[i].closed);
 if(slot===undefined)throw Error('Your ten open reports are awaiting review.');
 require100(uid);await set(ref(db,'reports100/'+uid+'/'+slot),{...record,closed:false,at:serverTimestamp()});
 require100(uid);
}
export async function resolveReport(uid,author,slot,at){
 require100(uid);
 if(!/^[a-zA-Z0-9_-]+$/.test(author)||!/^\d$/.test(slot))throw Error('Invalid report');
 const node=ref(db,'reports100/'+author+'/'+slot);
 const prior=(await get(node)).val();require100(uid);
 if(!prior||prior.at!==at||prior.closed)throw Error('Report changed. Refresh the dashboard.');
 await set(ref(db,'reports100/'+author+'/'+slot+'/closed'),true);
}
export async function deleteProfile(uid){
 const user=require100(uid);
 const provider=new GoogleAuthProvider();
 provider.setCustomParameters({login_hint:user.email});
 await reauthenticateWithPopup(user,provider);
 const fresh=require100(uid);await fresh.getIdToken(true);require100(uid);
 // One rules-checked update. Do not delete the Firebase identity if cleanup fails.
 await update(ref(db),Object.fromEntries(['vlsi88','members100','reports100','rooms100'].map(k=>[k+'/'+uid,null])));
 require100(uid);
 pending=true;
 try{await deleteUser(user)}catch(e){pending=false;throw Object.assign(Error('Workspace erased. Sign in again to finish removing your account.'),{erased:true})}
}
export function pair(uid,invite,options,notify){
 return connectRoom(db,google,uid,invite,options,notify);
}
