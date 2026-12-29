// Exercise the same room adapter used by the UI with separate SDK clients.
const {readFileSync}=require('node:fs'),assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
let env;
async function until(check,label){
 for(let n=0;n<300;n++){
  if(check())return;
  await delay(25);
 }
 throw Error('Missing room event: '+label);
}
async function run(){
 const {initializeTestEnvironment}=await import('@firebase/rules-unit-testing');
 const {get,ref}=await import('firebase/database');
 if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_DATABASE_EMULATOR_HOST||''))throw Error('Use the local emulator.');
 env=await initializeTestEnvironment({projectId:'demo-vlsiprep',database:{rules:readFileSync('database.rules.json','utf8')}});
 await env.clearDatabase();
 const {connectRoom}=await import('../src/peer.mjs');
 const invite='host.'+randomBytes(16).toString('hex');
 function participant(uid){
  const db=env.authenticatedContext(uid,{email_verified:true,firebase:{sign_in_provider:'google.com'}}).database();
  return {db,uid,join(opts){return connectRoom(db,()=>({uid:this.uid}),uid,invite,opts,s=>this.live=s)}};
 }
 const host=participant('host'),peer=participant('peer'),extra=participant('extra');
 const a=await host.join({mode:1,start:60});
 await until(()=>host.live?.leading,'host');
 const b=await peer.join();
 await until(()=>host.live?.joined&&peer.live?.joined&&!peer.live.leading,'paired');
 await assert.rejects(extra.join(),/permission.denied/i);
 await a.change({cue:2});
 await until(()=>peer.live?.cue===2,'cue');
 await b.change({spoken:true});
 await until(()=>host.live?.spoken,'response');
 await a.change({grade:3});
 await until(()=>peer.live?.grade===3,'grade');
 await a.change({turn:1,cue:0,spoken:false,grade:0});
 await until(()=>peer.live?.turn===1&&!peer.live.spoken,'next question');
 peer.uid='different';
 await assert.rejects(b.change({spoken:true}),/Account changed/);
 peer.uid='peer';
 await b.leave();
 await until(()=>host.live&&!host.live.joined,'seat cleared');
 await a.leave();
 assert.equal((await get(ref(host.db,'rooms100/host'))).exists(),false);
 await assert.rejects(a.change({grade:3}),/ended/);
 console.log('PASS · real peer adapter with two simulated accounts, third excluded, cues, ratings, account switch and cleanup.');
}
run().finally(()=>env?.cleanup()).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
