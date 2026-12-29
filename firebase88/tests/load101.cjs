// Synthetic data and simulated verified identities. No production writes.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {initializeTestEnvironment}=require('@firebase/rules-unit-testing');
const {get,set,ref,update,serverTimestamp,onValue}=require('firebase/database');
const {randomBytes}=require('node:crypto');
const count=100;
let env;
async function run(){
 if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_DATABASE_EMULATOR_HOST||''))throw Error('Only the local emulator may run this test.');
 env=await initializeTestEnvironment({projectId:'demo-vlsiprep',database:{rules:fs.readFileSync('database.rules.json','utf8')}});
 await env.clearDatabase();
 const {workspaces}=await import('../src/store.mjs');
 const users=Array.from({length:count},(_,n)=>{
  const uid='student'+n,email=uid+'@example.test';
  const db=env.authenticatedContext(uid,{email,email_verified:true,firebase:{sign_in_provider:'google.com'}}).database();
  return {uid,db,send:workspaces(db,()=>({uid,email}))};
 });
 const start=Date.now(),latency=[];
 async function timed(fn){const t=Date.now();const result=await fn();latency.push(Date.now()-t);return result}
 await Promise.all(users.map(async({uid,db,send})=>{
  const make=(round)=>JSON.stringify({version:85,state:{mode:0,settings:{theme:'Dark'},notes:[{title:uid,body:'synthetic '.repeat(820),round}]},audio:[]});
  const first=await timed(async()=>await (await send('workspace',uid,'PUT',make(1),'new')).json());
  const second=await timed(async()=>await (await send('state',uid,'PUT',make(2),first.revision)).json());
  assert.notEqual(first.revision,second.revision);
  const read=await (await send('workspace',uid)).json();
  assert.equal(read.state.notes[0].title,uid);assert.equal(read.state.notes[0].round,2);
  await update(ref(db,'members100/'+uid),{created:Date.now()-60000,seen:serverTimestamp(),bytes:make(2).length});
 }));
 // Exercise 50 one-to-one rooms, including realtime delivery, without writing any answer text.
 await Promise.all(users.slice(0,count/2).map(async(a,i)=>{
  const b=users[i+count/2],code=randomBytes(16).toString('hex');
  const path='rooms100/'+a.uid,host=ref(a.db,path),guest=ref(b.db,path),seat=ref(b.db,path+'/seat/'+code);
  await set(host,{mode:i%4,start:i,created:serverTimestamp(),code,cue:0,grade:0,spoken:false,turn:0});
  await set(seat,b.uid);
  const confirmed=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{stop();reject(Error('Timed out waiting for rating '+i))},25000);
   const stop=onValue(guest,s=>{if(s.val()?.grade===3){clearTimeout(timer);stop();resolve()}},reject);
  });
  await update(host,{cue:2});await set(ref(b.db,path+'/spoken'),true);
  assert.equal((await get(host)).val().spoken,true);
  await update(host,{grade:3});await confirmed;
  await set(seat,null);await set(host,null);
 }));
 latency.sort((a,b)=>a-b);
 console.log(JSON.stringify({users:count,writes:latency.length,verifiedWorkspaces:count,liveRooms:count/2,elapsedMs:Date.now()-start,medianMs:latency[99],p95Ms:latency[189]}));
}
run().finally(()=>env?.cleanup()).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});

