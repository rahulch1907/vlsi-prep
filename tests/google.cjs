const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=fs.readFileSync('dist/index.html','utf8');
const scripts=Array.from(page.matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n');
const bundle=new vm.Script(scripts+`
;let view='';
render=()=>view=accountBar86()+profile86()+cloudCard85();
show=body=>view=body; toast=()=>{};
voice41.reset=()=>{};readStore67=async()=>[];
({start86,linked85,data,save,accountAction86,accountPanel86,verifyUser86,
get ui(){return view},get name(){return who86()},get uid(){return person86?.account},
get ns(){return [key,binding85,voiceStore86]},get active(){return ready86}})
`);
const local=new Map();
const store=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});
function tab(uid,online=true){
 const events={},nodes={};
 const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},replaceChildren(){},value:'',focus(){},close(){},classList:{toggle(){}}}},querySelectorAll:()=>[]};
 dom.documentElement=dom;dom.dataset={accounts:'on',opening:'yes'};dom.body={classList:{contains:()=>false}};
 let action,callback;
 const location={origin:'https://demo.firebaseapp.com',href:'https://demo.firebaseapp.com/',replace(k){action=k},reload(){action='reload'}};
 dom.location=location;
 const google88={async session(){return uid?{account:uid,name:'<'+uid+'>',email:uid+'@example.test'}:null},listen(f){callback=f},welcome:()=>false,notice:()=>'',async enter(t){action=t?'redirect':'popup'},async leave(){uid=null}};
 const api=bundle.runInNewContext({document:dom,window:dom,location,google88,history:{replaceState(){}},matchMedia:()=>dom,console,Blob,URL,crypto:globalThis.crypto,
  localStorage:store(local),sessionStorage:store(new Map()),navigator:{onLine:online},setInterval(){},clearInterval(){},setTimeout(){},clearTimeout(){}});
 return {api,get action(){return action},update:x=>callback({account:x})};
}
(async()=>{
 const guest=tab();await guest.api.start86();
 assert.match(guest.api.ui,/Sign in with Google/);assert.equal(guest.api.linked85(),null);
 guest.api.data.notes.push({title:'guest'});guest.api.save();
 await guest.api.accountAction86('google86');assert.equal(guest.action,'popup');

 const a=tab('a');await a.api.start86();
 assert.match(a.api.ui,/&lt;a&gt;/);assert.equal(a.api.data.notes.length,0);assert.equal(a.api.linked85().account,'a');
 a.api.accountPanel86();assert.match(a.api.ui,/Backup & restore/);
 a.api.data.notes.push({title:'a only'});a.api.save();assert(a.api.linked85().dirty);
 await a.api.accountAction86('trust86');
 const off=tab(null,false);await off.api.start86();assert.equal(off.api.data.notes[0].title,'a only');
 await a.api.accountAction86('exitGoogle86');assert(!a.api.active);assert.equal(a.action,'/?account86=out');
 const offline=tab(null,false);await offline.api.start86();assert.equal(offline.api.data.notes[0].title,'guest');
 const b=tab('b');await b.api.start86();assert.equal(b.api.linked85().account,'b');assert.equal(b.api.data.notes.length,0);
 for(const k of b.api.ns)assert(!a.api.ns.includes(k));
 b.update('a');assert(!b.api.active);assert.equal(b.action,'reload');
 const back=tab('a');await back.api.start86();assert.equal(back.api.data.notes[0].title,'a only');
 console.log('PASS · account UI, popup sign-in routing, auto sync, guest, offline opt-in, sign-out, two users and tab change');
})().catch(e=>{console.error(e);process.exitCode=1});
