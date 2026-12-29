const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=fs.readFileSync('dist/index.html','utf8');
const scripts=Array.from(page.matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n');
const bundle=new vm.Script(scripts+`
;let view='';
render=()=>view=accountBar86()+profile86()+cloudCard85();
show=body=>view=body; toast=()=>{};
voice41.reset=()=>{};readStore67=async()=>[];
({start86,linked85,data,save,accountAction86,accountPanel86,verifyUser86,profile100,admin100,feedback100,
act:(doName,v='')=>dispatch100({dataset:{do:doName+'100',v},isConnected:true}),cleanup100,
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
 Object.assign(google88,backend(uid));
 return {api,nodes,get action(){return action},update:x=>callback({account:x})};
}
let invite,info,issue,lead,guest,watchers=new Map(),active=0;
const deliver=()=>{
 lead({...info,leading:true,joined:!!guest});
 guest?.({...info,leading:false,joined:true});
};
const backend=uid=>({
 watch(id,fn){watchers.set(id,fn);return ()=>watchers.delete(id)},
 async member(id,size){assert.equal(id,uid);assert.equal(typeof size,'number');active++},
 async owner(){return uid==='test-owner'},
 async adminData(){assert.equal(uid,'test-owner');return {members:{a:{created:Date.now(),seen:Date.now(),bytes:67}},reports:{student:[issue]}}},
 async report(id,r){issue={...r,at:Date.now()}},
 async resolveReport(id,author,slot,at){assert.deepEqual([id,author,slot,at],['test-owner','student','0',issue.at]);issue.closed=true},
 async pair(id,code,opts,notify){
  if(opts){invite=code;lead=notify;info={...opts,created:Date.now(),turn:0,grade:0,spoken:false,cue:0}}
  else{assert.equal(code,invite);guest=notify}
  deliver();return {async leave(){},async change(patch){Object.assign(info,patch);deliver()}};
 }
});
(async()=>{
 const a=tab('test-owner'),b=tab('student');
 await a.api.start86();await b.api.start86();
 assert.equal(active,2);assert.equal(watchers.size,2);
 a.api.profile100();b.api.profile100();
 assert.match(a.api.ui,/Owner dashboard/);assert.doesNotMatch(b.api.ui,/Owner dashboard/);
 b.api.feedback100();b.nodes['#detail100']={value:'<sample> problem'};b.nodes['#issue100']={value:'2'};b.nodes['#feedbackStatus100']={isConnected:true};
 await b.api.act('send');assert.match(b.api.ui,/Report sent/);
 await a.api.act('admin');assert.match(a.api.ui,/&lt;sample&gt; problem/);
 await a.api.act('resolve','0');assert.match(a.api.ui,/No open reports/);
 await a.api.act('host');assert.match(a.api.ui,/Invite your partner/);
 b.nodes['#invite100']={value:invite};await b.api.act('join');
 assert.match(a.api.ui,/Interviewer/);assert.match(b.api.ui,/Candidate/);
 for(let i=0;i<3;i++){
  await a.api.act('cue','2');assert.match(b.api.ui,/What failure would disprove/);
  await b.api.act('spoken');assert.match(a.api.ui,/Reference for the interviewer/);
  assert.doesNotMatch(b.api.ui,/Reference for the interviewer|Answer guide/);
  await a.api.act('grade','3');assert.match(b.api.ui,/Answer guide/);
  await a.api.act('nextPeer');
 }
 assert.match(a.api.ui,/Peer review/);assert.match(b.api.ui,/Peer review/);
 a.api.cleanup100();b.api.cleanup100();b.update('different');assert(!watchers.has('student'));
 console.log('PASS · paired client UI, feedback, owner-only controls, shared guides and sign-out cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});

