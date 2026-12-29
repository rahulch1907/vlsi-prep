const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){},contains:()=>false}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.Blob=Blob;env.crypto=require('node:crypto').webcrypto;
vm.runInNewContext(scripts+String.raw`
(async()=>{
 const drc=byId('pdk25-0-18'),nmos=byId('sc43-65-0');
 const grade=(q,a)=>reviewText42(a,q.a,q.q,q.mode,q.t===5);
 const goodD='The 70 nm strip meets the minimum because equality is legal. I would rerun the test and expect only the 69 nm strip to fail.';
 const badD='The 69 nm strip meets the minimum because equality is legal. I would rerun the test and expect only the 70 nm strip to fail.';
 const goodN='Higher gate voltage raises drain current and lowers the drain voltage because more current flows through the resistor. I would run a DC sweep and expect the output voltage to fall.';
 const badN='Higher gate voltage lowers drain current and raises the drain voltage because less current flows through the resistor. I would run a DC sweep and expect the output voltage to rise.';
 for(const [q,ok,bad] of [[drc,goodD,badD],[nmos,goodN,badN]]){
  const a=grade(q,ok),b=grade(q,bad);
  assert(a.matched&&a.total>=85&&!a.conflict);
  assert(b.conflict&&b.total<=29&&b.points[0]===0&&b.counterGuide&&b.counter&&b.warning&&!b.matched);
  assert(inline42(null,0,bad,q.a,q.q,false).includes(html(b.warning)));
  assert(!grade(q,bad+' Correction, '+ok).conflict);
  console.log(q.id,'correct',a.total,'reversed',b.total);
 }
 for(const v of ['70 nm should not fail while 69 nm fails.','69 nm fails and 70 nm should pass.','Only the 69nm strip should trigger a marker.','A width of 0.070 µm is allowed and 0.069 µm is too narrow.','I would flag only the 69 nm strip.','70 nm is legal but 69nm cannot pass.','The 70 nm marker is a false positive.'])assert(grade(drc,v).matched,v);
 for(const v of ['The 70 nm line should fail.','I would fail the 71 nm line.','69 nm should not fail.','0.069 um meets the minimum.','Flag widths <= 70 nm.','Equality is illegal.'])assert(grade(drc,v).conflict,v);
 for(const v of ['If Vgs falls, Id falls and Vout rises.','Gate voltage rises, so drain current rises and drain voltage falls.','As VGS increases, ID increases and Vout decreases.','The gain is negative because the circuit inverts.','Vgs rises, Id increases and Vout does not rise.'])assert(!grade(nmos,v).conflict,v);
 for(const v of ['When Vgs falls, Id rises and Vout falls.','Higher gate voltage raises drain voltage.','The voltage gain is positive.','An increase in gate voltage decreases drain current.','VGS rises, ID falls and Vout rises.'])assert(grade(nmos,v).conflict,v);
 for(const q of questions.filter(q=>!q.key&&!q.deck&&!numerical46[q.id]&&q.t!==5&&/rises|falls|raises|lowers|increases|decreases/.test(q.a))){
   const a=grade(q,q.a+' I would verify the result.');
   assert(!a.warning?.includes('direction of the change'),q.id);
 }
 const f={scope:'all',tab:0,query:'',page:0};load63(f);
 const first=query=>{f.query=query;const results=matches63(f).list;assert(results.length,query);return f.rows[results[0].i]};
 for(const [k,[title]] of Object.entries(destinations68)){
  const x=first(title);assert(x.kind==='route'&&x.value===k,k+' found '+x.title);
 }
 for(const [query,id] of [['my recordings','recordings'],['rule deck interviews','rules'],['test mic','mic'],['workspace backup','backup'],['export data','backup'],['restore from file','backup'],['pressure rounds','pressure']])assert.equal(first(query).value,id,query);
 assert.equal(first('interview readiness').value,'ready');
 assert.equal(first('My seven-day plan').value,'week');
 let view='';
 show=h=>{view=h};go=id=>{page=id};refreshBehind=()=>{};closeModal=()=>{};
 for(const [k,row] of Object.entries(destinations68)){
  if(k==='recordings'||k==='backup')continue;
  view='';page='home';row[2]();
  assert(view||page!=='home',k);
  assert(!view.includes('[object Object]'),k);
 }
 const group68=kind=>f.rows.filter(row=>row.kind===kind);
 assert.equal(group68('set68').length,240);assert.equal(group68('phrase68').length,24);assert.equal(group68('deck68').length,36);
 for(const row of group68('set68')){
  openResult63(row);assert.equal(page,'mock');assert.equal(data.mode,row.mode);
  assert($('#setSelector').innerHTML.includes('value="'+row.value+'"'));
 }
 for(const row of group68('deck68')){
  openResult63(row);assert.equal(task56.i,row.value);assert.equal(task56.p.p.title,row.title);
 }
 for(const row of group68('phrase68')){
  openResult63(row);assert.equal(repeat42.i,row.value);assert(view.includes(html(row.title)));
 }
 for(let m=0;m<4;m++){
  data.mode=m;data.job35=1;libraryView=false;
  const q=jobRows()[0];data.notes.push({id:17+m,date:'2026-12-28',mode:m,title:'Δ '+m,body:'M1 < 0.07 and comparison'});
  data.saved.push(q.id);data.scores[q.id]='got';data.seen[q.id]=1;
  data.plans.push({id:50+m,mode:m,date:'2027-01-02',t:q.t,job:1,done:false});
  data.mocks.push({id:100+m,mode:m,date:'2026-12-28',answers:['Example'],ids:[q.id],attempted:1});
  log49(q,70,'recall');desk().code[desk().codeAt]={source:'x < y',edited:true};
  for(const shared of [false,true]){libraryView=shared;desk();coachState();pvStore();practiceMetrics()}
 }
 const state=JSON.parse(JSON.stringify(data));
 const clips=[0,1,2,3].map(mode=>({id:mode+1,date:dayKey(),title:'Answer',mode,no:1,seconds:4,target:60,created:Date.now(),stats:null,blob:new Blob([new Uint8Array([0,1,2,mode,255])],{type:'audio/webm;codecs=opus'})}));
 const file=await pack67(state,clips);
 for(const rows of [[],clips]){
  const y=await unpack67(await pack67(state,rows));assert.deepEqual(y.state,state);assert.equal(y.clips.length,rows.length);
  for(const c of y.clips){assert.equal(c.blob.type,rows[c.mode].blob.type);assert.equal(await digest67(c.blob),await digest67(rows[c.mode].blob))}
 }
 for(const blob of [new Blob(['wrong']),file.slice(0,-1),new Blob([file,'end']),new Blob([file.slice(0,-1),'x']),new Blob([file.slice(0,130),'?',file.slice(131)])])await assert.rejects(()=>unpack67(blob));
 for(const mod of [{mode:9},{notes:[null]},{saved:[{}]},{settings:{...cfg,button:'ab'}},{mocks:[{ids:null}]},{scores:JSON.parse('{"__proto__":{"x":1}}')}])assert.throws(()=>checkState67({...state,...mod}));
 console.log('Checked all '+Object.keys(destinations68).length+' new routes, career and shared records, four audio blobs and malformed files.');
})()
`,env).catch(e=>{console.error(e);process.exitCode=1});
