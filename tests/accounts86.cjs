// Account lifecycles using the actual browser app, a Google identity fixture and one shared profile.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const page=fs.readFileSync('dist/index.html','utf8'),origin='https://practice.example';
const files=Array.from(page.matchAll(/<script src="(.*?)"/g),m=>m[1]);
assert(page.includes('data-accounts="on"')&&files.includes('accounts86.js'));
const implementation=files.map(f=>fs.readFileSync('dist/'+f,'utf8')).join('\n');
const script=new vm.Script(implementation+String.raw`
;let view86='';
render=()=>{if(ready86)view86=profile86()+accountBar86()+cloudCard85()};
show=body=>view86=body;
toast=()=>{};voice41.reset=()=>{};readStore67=async()=>[];
({start86,verifyUser86,accountAction86,accountPanel86,share86,save,data,linked85,storeLink85,verifyOwner86,owns86,session86,
 get account(){return person86?.account},get active(){return ready86},get name(){return who86()},
 get ui(){return view86}, get ns(){return [key,binding85,voiceStore86]},get audio(){return voice41.openDB()},
 get trusted(){return trusted86()}, get sessionKey(){return sessionKey86},get trustKey(){return trustKey86}})
`);
const store=new Map(),cache=new Map();
const storage=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});
const local=storage(store),events=()=>Object.create(null);
let user=null,identityChecks=0;
const google88={
 configured:true,async session(){identityChecks++;return user?{account:user,email:user+'@example.test',name:'Person <'+user+'>'}:null},
 async leave(){user=null},listen(){},welcome:()=>false,notice:()=>''
};
function browser(online=true,url='/'){
 const listeners=events(),nodes={};let reloads=0;
 const used=[],reads=[];
 const dom={addEventListener(k,f){(listeners[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},replaceChildren(){},value:'',focus(){},close(){},classList:{toggle(){}}}},querySelectorAll:()=>[]};
 dom.documentElement=dom;dom.dataset={accounts:'on',opening:'yes'};dom.body={classList:{contains:()=>false}};
 const location={href:origin+url,origin,replace(url){this.href=origin+url},reload(){reloads++}};
 dom.location=location;
 const db={open(name){used.push(name);if(!cache.has(name))cache.set(name,{name});
  const req={result:cache.get(name)};queueMicrotask(()=>req.onsuccess());return req}};
 const ctx={history:{replaceState(){}},navigator:{onLine:online},window:dom,document:dom,location,console,matchMedia:()=>dom,AbortController,Blob,URL,google88,indexedDB:db,
  localStorage:{...local,getItem(k){reads.push(k);return local.getItem(k)}},sessionStorage:storage(new Map()),setTimeout,clearTimeout,clearInterval,setInterval:()=>0,crypto:globalThis.crypto};
 const api=script.runInNewContext(ctx);
 assert(!api.active&&reads.length===0,'No previous workspace can be read before selecting an account');
 return {api,used,reads,get reloads(){return reloads},emit(k,args){for(const f of listeners[k]||[])f(args)}};
}
(async()=>{
 const old='vlsiprep.workspace.1',binding='vlsi85.binding';
 // An old non-Google identity must never be silently claimed by a Google user.
 store.set(old,JSON.stringify({notes:[{title:'earlier private data'}],mode:2}));
 store.set(binding,JSON.stringify({account:'a',revision:'old',dirty:'pending'}));
 const G=browser();await G.api.start86();assert(!G.reads.includes(old));assert.equal(G.api.data.notes.length,0);
 assert.match(G.api.ui,/Sign in with Google/);assert.equal(G.api.linked85(),null);
 G.api.data.notes.push({title:'guest note'});G.api.save();
 user='a';
 const A=browser();await A.api.start86();assert.equal(A.api.data.notes.length,0);assert(!A.reads.includes(old));
 assert.equal(A.api.linked85()?.account,'a');assert.match(A.api.ui,/Person &lt;a&gt;/);assert(!A.api.ui.includes('Person <a>'));
 assert.equal((await A.api.audio).name,'vlsi88.google.a.audio');
 A.api.data.notes.push({title:'private'});A.api.save();
 await A.api.accountAction86('trust86');assert(A.api.trusted);
 const offline=browser(false);await offline.api.start86();assert.equal(offline.api.data.notes[0].title,'private');
 A.api.share86();assert(A.api.ui.includes(origin+'/'));assert(!A.api.ui.includes('private'));
 await A.api.accountAction86('exitGoogle86');assert(!A.api.active&&!store.has(A.api.trustKey));
 const locked=browser(false);await locked.api.start86();assert(!locked.reads.includes(old));assert.equal(locked.api.account,undefined);
 user='b';const B=browser(true,'/?account86=welcome');await B.api.start86();
 assert(!B.reads.includes(old)&&B.api.linked85()?.account==='b');assert.equal(B.api.data.notes.length,0);
 assert.equal(B.api.account,'b');assert.match(B.api.ui,/Automatic sync on/);B.api.accountPanel86();assert.match(B.api.ui,/Switch account/);
 assert.notEqual((await B.api.audio).name,(await A.api.audio).name);
 assert.notEqual((await B.api.audio).name,(await G.api.audio).name);
 B.api.data.notes.push({title:'B only'});B.api.save();
 user='a';await B.api.verifyUser86();assert.equal(B.reloads,1);assert(!B.api.active);
 const again=browser();await again.api.start86();assert.equal(again.api.data.notes[0].title,'private');
 const fork=browser(true,'/interviews/');await fork.api.start86();assert(!fork.api.data.notes.length);
 fork.api.share86();assert(fork.api.ui.includes(origin+'/interviews/'));assert(fork.api.ns.every(k=>!again.api.ns.includes(k)));
 user=null;const signedOut=browser();await signedOut.api.start86();assert(!signedOut.reads.includes(old));
 assert.equal(signedOut.api.data.notes[0].title,'guest note');
 again.emit('storage',{key:again.api.sessionKey,newValue:'guest'});assert(!again.api.active);
 store.clear();store.set(old,JSON.stringify({notes:[{title:'before sign-in'}]}));
 const unlinked=browser();await unlinked.api.start86();assert.equal(unlinked.api.data.notes[0].title,'before sign-in');
 user='c';const fresh=browser();await fresh.api.start86();assert.equal(fresh.api.data.notes.length,0);
 assert(!fresh.reads.includes(old));assert.equal(fresh.api.linked85().account,'c');
 console.log('V86 passed · isolated guest, three users, legacy workspace isolation, repository paths, voice stores, sync, safe sharing, sign-out, tab change, offline opt-in and account return.');
})().catch(e=>{console.error(e);process.exitCode=1});
