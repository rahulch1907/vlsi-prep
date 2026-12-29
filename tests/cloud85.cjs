// Signed-in devices use the actual Firebase adapter against an isolated local emulator.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const sdk=require('node:module').createRequire(require.resolve('../firebase88/package.json'));
const {initializeTestEnvironment}=sdk('@firebase/rules-unit-testing');
const {ref,get}=sdk('firebase/database');
let test;
async function run(){
 if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_DATABASE_EMULATOR_HOST||''))throw Error('Run npm run test:firebase to start an isolated emulator.');
 test=await initializeTestEnvironment({projectId:'demo-vlsiprep',database:{rules:fs.readFileSync('firebase88/database.rules.json','utf8')}});
 await test.clearDatabase();
 const {workspaces}=await import('../firebase88/src/store.mjs');
 const origin='https://practice.example';
 const claims={email_verified:true,firebase:{sign_in_provider:'google.com'}};
 const database=uid=>test.authenticatedContext(uid,claims).database();
 const clip={id:1,no:1,created:1,seconds:80,target:90,date:'2026-12-28',mode:0,title:'Old take',blob:new Blob([new Uint8Array(7*1024*1024),Buffer.from('tail')],{type:'audio/webm'})};
 const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
 // Go through save(), the automatic event listeners, sync85 and account storage.
 // Keep the real backup transaction separately covered by v70.cjs.
 function client(uid,tab='home',storage={local:new Map()}){
  const local=storage?.local??new Map(),events={},nodes={},timers=new Map(),idle=new Set(),calls=[];
  let base=null,serial=0;
  const dom={querySelector:s=>nodes[s]??={value:'',addEventListener(){},classList:{toggle(){}}},querySelectorAll:()=>[],
   addEventListener:(k,f)=>(events[k]??=[]).push(f),hidden:false,location:{href:origin+'/',reload(){}}};
  dom.documentElement=dom;dom.body=dom;
  if(storage){dom.dataset={accounts:'on',opening:'yes'};dom.classList={contains:()=>false};dom.location.href=origin+'/?account86=welcome'}
  const env={AbortController,history:{replaceState(){}},readClips:()=>storage?.clips||[],putClips:c=>{if(storage)storage.clips=c},document:dom,window:dom,location:dom.location,matchMedia:()=>dom,console,Blob,URL,
   navigator:{onLine:true},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
   setTimeout:(f,t)=>{timers.set(++serial,{f,t});return serial},clearTimeout:k=>timers.delete(k),
   setInterval:(f,t)=>idle.add({f,t}),clearInterval(){},crypto:globalThis.crypto,
   localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},
   saveBase:x=>base=structuredClone(x),loadBase:()=>structuredClone(base)};
  const sender=uid?workspaces(database(uid),()=>({uid,email:uid+'@example.test'})):null;
  env.google88={
   session:async()=>uid?{account:uid,email:uid+'@example.test',name:uid}:null,
   welcome:()=>false,notice:()=>'',listen(){},
   send:(path,account,method,body,rev)=>{calls.push([path,method]);assert(sender);return sender(path,account,method,body,rev)}
  };
  const api=vm.runInNewContext(scripts+'\n'+
    'render=()=>{};show=()=>{};toast=()=>{};readStore67=async()=>readClips();replace67=async next=>{checkState67(next.state);putClips(next.clips);Object.assign(data,next.state);localStorage.setItem(key,JSON.stringify(data))};'+
    'if(typeof baseStore85==="function")baseStore85=async(v)=>v===undefined?loadBase():saveBase(v);'+
    '({data,save,linked85,sync85,off:()=>turnOff87(),sendCloud85,receiveCloud85,identity85,personal85,change85,bank,cloudCard85,dirty85,storeLink85,get status(){return feedback85},'+
    'set page(p){page=p},set modal(v){modal.open=v},async pair(direction){connect85=await identity85();await sync85(true,direction)}})',env);
  api.page=tab;
  const emit=async event=>{for(const cb of events[event]||[])await cb({type:event});await drain()};
  async function drain(){for(let i=0;i<12;i++)await new Promise(r=>setImmediate(r))}
  const tick=async()=>{const arr=[...timers.values()];timers.clear();for(const x of arr)await x.f();await drain()};
  const poll=async()=>{for(const x of idle)if(x.t<=15000)await x.f();await drain()};
  return {api,dom,emit,tick,poll,calls,env};
 }
 const first=client('u1'),second=client('u1'),other=client('u2');
 for(const d of [first,second,other])await d.emit('load');
 const u=first.api,v=second.api,init=await u.identity85();
 assert(!init.revision);
 u.data.notes.push({id:1,title:'Interview',body:'Only one owner',mode:0,date:'2026-12-28'});
 const saved=await u.sendCloud85(init,u.data,[clip]);assert(saved.revision);
 const db=database('u1'),parts=()=>get(ref(db,'vlsi88/u1/parts'));
 assert.equal((await parts()).size,2);assert(!(await other.api.identity85()).revision);
 const next=await v.identity85(),copy=await v.receiveCloud85(next);
 assert.equal(copy.state.notes[0].body,'Only one owner');assert.equal(copy.clips[0].blob.size,clip.blob.size);
 assert.equal(await copy.clips[0].blob.slice(-4).text(),'tail');
 copy.state.notes[0].body='newer';
 const newer=await v.sendCloud85(next,copy.state,copy.clips);
 await assert.rejects(()=>u.sendCloud85(next,u.data,[]));
 assert.equal((await parts()).size,2);
 const rev=await u.identity85();assert.equal(rev.revision,newer.revision);
 const race=await Promise.allSettled([u.sendCloud85(rev,u.data,[]),v.sendCloud85(rev,copy.state,[])]);
 assert.equal(race.filter(x=>x.status==='rejected').length,1);assert.equal((await parts()).size,0);
 const legacy=client('u1');await legacy.emit('load');
 legacy.api.storeLink85({account:'u1',revision:(await legacy.api.identity85()).revision,time:1});
 await legacy.api.sync85();
 assert.equal(legacy.api.linked85().format,2,'A connected V85 device should migrate automatically');
 const laptop=client('practice'),mobile=client('practice','plan'),L=laptop.api,M=mobile.api;
 await laptop.emit('load');await mobile.emit('load');
 assert(!laptop.calls.some(x=>x[1]==='PUT')&&!mobile.calls.some(x=>x[1]==='PUT'));
 await L.pair('push');assert(L.linked85()?.revision,L.status);
 await M.pair('pull');assert(M.linked85()?.revision,M.status);
 const note=(id,body)=>({id,title:'Test',date:'2026-12-28',mode:0,body});
 L.data.notes.push(note(1,'first'));L.save();assert(L.linked85().dirty);
 laptop.dom.hidden=true;
 await laptop.emit('visibilitychange');await laptop.tick();
 assert(!L.linked85().dirty,'A tab switch immediately after saving left the change on the laptop');
 assert(laptop.calls.some(([p,m])=>m==='PUT'),'No background transfer for small change');
 await mobile.emit('focus');await mobile.tick();
 assert.equal(M.data.notes[0]?.body,'first','The plan page never applied a remote update');
 laptop.dom.hidden=false;await laptop.emit('visibilitychange');await laptop.tick();
 M.change85(M.bank()[0],2);M.save();await mobile.tick();await laptop.poll();await laptop.tick();
 assert.equal(L.personal85().cards[L.bank()[0].id]?.state,2,'Question completion did not arrive');
 L.modal=true;
 M.data.notes.push(note(2,'second'));M.save();await mobile.tick();await L.sync85();
 assert.equal(L.data.notes.length,1,'Interrupted an open interview');
 L.modal=false;await laptop.poll();await laptop.tick();assert.equal(L.data.notes.length,2);
 laptop.env.navigator.onLine=false;L.data.notes.push(note(3,'offline laptop'));L.save();await laptop.tick();
 M.data.notes.push(note(4,'mobile'));M.save();await mobile.tick();
 laptop.env.navigator.onLine=true;await laptop.emit('online');await laptop.tick();await L.sync85();await M.sync85();
 assert.equal(M.data.notes.length,4,'Disjoint changes did not merge. '+L.status);
 assert.equal(L.data.notes.length,4);
 L.data.notes.find(n=>n.id===1).body='laptop version';L.save();
 M.data.notes.find(n=>n.id===1).body='mobile version';M.save();await mobile.tick();await L.sync85();
 assert(L.linked85().dirty);assert.match(L.status,/conflict|both copies|both devices/i);
 assert.equal(L.data.notes.find(n=>n.id===1).body,'laptop version');
 assert.equal(M.data.notes.find(n=>n.id===1).body,'mobile version');
 console.log('Browser lifecycle passed. Tab switch, focus, planner, completion, active interview, offline edits, separate notes and same-note conflict.');


 // No explicit pair call on either signed-in device. Exercise app sign-in
 // bootstrap, automatic initial pull, pending writes and per-device opt-out.
 const browserA={local:new Map()},browserB={local:new Map()};
 const deviceA=client('auto','home',browserA);
 await deviceA.emit('load');
 assert.equal(deviceA.api.linked85()?.account,'auto',deviceA.api.status);
 assert(!deviceA.calls.some(x=>x[1]==='PUT'),'Empty sign-in created a cloud document');
 deviceA.api.data.notes.push(note(90,'signed-in device A'));
 deviceA.api.save();await deviceA.tick();
 assert(deviceA.api.linked85()?.revision,deviceA.api.status);
 assert(deviceA.calls.some(x=>x[0]==='workspace'&&x[1]==='PUT'));
 browserA.clips=[{...clip,blob:new Blob(['original voice sample'],{type:'audio/webm'})}];
 deviceA.api.dirty85(true);await deviceA.tick();
 const deviceB=client('auto','home',browserB);
 await deviceB.emit('load');
 assert.equal(deviceB.api.data.notes[0]?.body,'signed-in device A',deviceB.api.status);
 assert.equal(await browserB.clips[0].blob.text(),'original voice sample');
 assert(!deviceB.calls.some(x=>x[1]==='PUT'),'A blank second device wrote over account data');
 deviceB.api.data.notes.push(note(91,'signed-in device B'));
 deviceB.api.save();await deviceB.tick();await deviceA.poll();
 assert.equal(deviceA.api.data.notes.length,2);
 await deviceB.api.off();assert.equal(deviceB.api.linked85(),null);
 const reopenB=client('auto','home',browserB);
 await reopenB.emit('load');
 assert.equal(reopenB.api.linked85(),null);assert.match(reopenB.api.cloudCard85(),/Turn on sync/);
 reopenB.api.data.notes.push(note(92,'keep local'));reopenB.api.save();await reopenB.tick();await reopenB.poll();
 assert(!reopenB.calls.some(x=>x[1]==='PUT'));
 assert.equal(deviceA.api.data.notes.length,2);assert(deviceA.api.linked85());
 const otherUser=client('different','home',{local:browserB.local});
 await otherUser.emit('load');assert.equal(otherUser.api.data.notes.length,0);
 assert.equal(otherUser.api.linked85()?.account,'different');
 const oldDevice={local:new Map([['vlsi88.google.auto.workspace',JSON.stringify({notes:[note(5,'local V86')]})]])};
 const prior=client('auto','home',oldDevice);
 await prior.emit('load');assert.equal(prior.api.linked85(),null);
 assert.match(prior.api.cloudCard85(),/Review sync/);
 assert.equal(prior.api.data.notes[0].body,'local V86');
 assert(!prior.calls.some(x=>x[1]==='PUT'));
 const oldVoice=client('auto','home',{local:new Map(),clips:browserA.clips});
 await oldVoice.emit('load');assert(!oldVoice.api.linked85());
 const visitor=client('','home',{local:new Map()});await visitor.emit('load');
 assert(!visitor.api.linked85());assert(!visitor.calls.some(x=>x[1]==='PUT'));
 assert.equal(visitor.calls.length,0);
 console.log('Google workspace sync passed. Two fresh devices, two-way transfer, audio, per-account opt-out, untouched V86 text and audio, guest and account isolation.');

 console.log('Private workspace contract passed. Two devices, account isolation, anonymous denial, conflicts, recording chunks, cleanup and version checks.');
}
run().finally(()=>test?.cleanup()).then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1)});
