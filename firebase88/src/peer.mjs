import {get,ref,set,remove,serverTimestamp,onDisconnect,onValue,runTransaction} from 'firebase/database';

// Exactly one room per host, with a one-time invitation. No microphone, answer,
// uploaded document, email or display name is sent to the room.
export async function connectRoom(db,google,uid,invite,options,notify){
 function require100(id){
  if(google()?.uid!==id)throw Error('Account changed. Reopen VLSI Prep.');
 }
 require100(uid);
 const [host,code]=invite.split('.');
 if(!/^[\w-]{1,128}\.[a-f0-9]{32}$/.test(invite))throw Error('Use the complete invite code.');
 const leading=host===uid;
 if(leading!==!!options)throw Error('Use a different account to join your own room.');
 const path='rooms100/'+host,room=ref(db,path),mine=leading?room:ref(db,path+'/seat/'+code);
 const cleanup=onDisconnect(mine);
 if(leading){
  await set(room,{...options,created:serverTimestamp(),code,turn:0,cue:0,grade:0,spoken:false});
 }else await set(mine,uid);
 require100(uid);
 let unsub,ended=false;
 async function leave(){
  if(ended)return;
  ended=true;unsub?.();
  try{
   const current=await get(room);
   if(current.child('code').val()===code&&google()?.uid===uid)await remove(mine);
  }catch{}finally{await cleanup.cancel().catch(()=>{})}
 }
 try{
  await cleanup.remove();require100(uid);
  unsub=onValue(room,snapshot=>{
   const state=snapshot.val();
   if(ended||google()?.uid!==uid)return;
   if(!state||state.code!==code){notify(null);return}
   notify({...state,leading,joined:!!state.seat?.[code]});
  },()=>{if(!ended)notify(null)});
  return {leave,async change(patch){
   require100(uid);
   if(ended)throw Error('Session ended.');
   if(!leading)return set(ref(db,path+'/spoken'),true);
   const result=await runTransaction(room,s=>s?.code===code?{...s,...patch}:undefined,{applyLocally:false});
   if(!result.committed)throw Error('The room has closed.');
  }};
 }catch(e){await leave();throw e}
}
