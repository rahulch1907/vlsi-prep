const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
let display60='';
show=html=>{display60=html;assert(!/<script|\[object Object\]|\bNaN\b|\bundefined\b/i.test(html),html.match(/.{0,50}(?:<script|undefined|NaN).{0,50}/i)?.[0])};
refreshBehind=()=>{};
const click60=(op,v='')=>actions60({dataset:{do:op,v:String(v)}});
const submitTest60=v=>{$('#answer60').value=v;submit60(!v)};
const finishTest60=()=>{let n=0;while(!live60.done){assert(++n<10);submitTest60(live60.items[live60.i].answer)}};
let decks=0,panels=0,checks=0,inc=0,sets=0;
assert.equal(questions.length,9244);
assert.equal(rules57().length,alternate57.length);
assert(alternate57.every(([ask,guide],i)=>ask&&guide&&ask!==rules57()[i][2]));
for(let m=0;m<4;m++){
 data.mode=m;data.job35=-1;clear60();
 assert(!history60().length);
 assert(home().includes('final60')&&casePage().includes('menu55')&&defensePage().includes('menu58')&&codePage().includes('menu56'));
 for(let job=-1;job<12;job++){
  data.job35=job;
  const e=evidence60();
  assert.equal(e.total,null);
  assert.equal(e.lanes.filter(l=>l.ready).length,0);
  assert.equal(build60(e).days.length,7);
  final60();click60('plan60');click60('week60');
  assert(display60.includes('7 complete'));sets++;
  for(let i=0;i<96;i++){
   for(let l=0;l<3;l++){
    const p=plan59(i,job,l,m);panels++;
    assert.equal(p.items.length,4+2*l);
    assert.equal(p.items[0].facts,firmStage(i,m).facts);
    if(job>=0)assert.equal(p.items[2].facts,targetJobs[job].cases[0].story);
    assert(p.items.every(x=>x.ask&&x.answer&&x.sec));
    assert.equal(p.q.mode,m);
   }
  }
 }
 data.job35=-1;
 menu55();
 for(const i of cases55()){
  click60('case55',i);assert(display60.includes('Request evidence'));
  click60('inspect55',0);click60('repair55',0);
  assert(display60.includes('Rerun after'));
  click60('inspect55',1);click60('repair55',1);
  finishTest60();const y=history60('debug')[0];assert.equal(y.proven,2);assert.equal(y.repaired,2);assert(y.score>=70);
  click60('case55',i);click60('inspect55',0);click60('repair55',2);click60('inspect55',3);click60('repair55',3);
  submitTest60('');assert.equal(history60('debug')[0].score,0);inc++;
 }
 menu56();
 for(const base of careerCatalog().decks){
  click60('project56',deckId56(base));const s=task56;assert.equal(s.p,base);
  click60('starter56');assert(!s.report.ok);assert(s.report.stage.every(a=>a.some(z=>!z.ok)));
  for(let j=0;j<5;j++){click60('file56',j);assert(display60.includes('id="code56"'))}
  s.files=base.files.slice();click60('run56');assert(s.report.ok);checks+=s.report.total;
  click60('advance56');assert(!s.report.ok);assert.deepEqual(s.stale,s.p.checks.slice(0,4));assert.equal(s.phase,1);
  s.files=s.p.files.slice();click60('run56');assert(s.report.ok);checks+=s.report.total;
  click60('advance56');finishTest60();const last=history60('deck')[0];
  assert(last.pass&&last.complete&&!last.assisted&&last.score>=60);decks++;
 }
 menu58();assert.equal(parse58(demo58).length,3);
 $('#claims58').value='Built a Python script for PrivateCanary58 layer maps and reduced runtime by 25%.\nValidated <script>alert(1)</script> in a test.';
 click60('parse58');assert.equal(claim58.list.length,3);assert(display60.includes('&lt;script&gt;'));
 click60('defend58',1);submitTest60('Our team improved time by 30% using PrivateCanary58.');
 assert(live60.drift&&live60.team&&display60.includes('Reconcile'));
 finishTest60();assert.equal(history60('resume').length,1);assert(!getSaved().includes('PrivateCanary58'));
 click60('clear58');click60('sample58');$('#claims58').value=demo58;click60('parse58');click60('defend58',0);finishTest60();
 assert.equal(history60('resume').length,1);
 click60('menu57');
 const q=snapshot49().rows[0],r=reviewText42('The layer number alone is sufficient.',q.a,q.q,m);
 assert(r.conflict);
 for(let k=0;k<2;k++){mark57(q,r);log49(q,20,'claim','practice')}
 let p=patterns57()[0];assert.equal(p.count,2);assert.equal(p.kind,'claim');assert(p.title.includes('datatype'));
 const alt=pick57(p,snapshot49());assert.notEqual(alt.id,q.id);
 const now=dayKey(),two=plusDays(now,2);
 result57(p,alt.id,true,now);p=patterns57()[0];assert.equal(p.state.wins,1);
 const qa=pick57(p,snapshot49());assert(qa.id!==q.id&&qa.id!==alt.id);
 result57(p,qa.id,true,now);assert.equal(patterns57()[0].state.wins,1);
 result57(p,qa.id,true,two);assert(patterns57()[0].retired);
 mark57(q,r);log49(q,20,'claim','practice');assert(!patterns57()[0].retired);
 menu57();click60('transfer57',p.key);finishTest60();
 assert.equal(history60('transfer').length,1);
 for(const l of [0,1,2]){
  configure59(m);click60('level59',l);click60('start59');
  assert.equal(live60.items.length,4+2*l);submitTest60('The layer number alone is sufficient.');
  assert(display60.includes('17/0 and 17/5'));finishTest60();assert.equal(history60('company')[0].level,l);
 }
 assert.equal(history60('company',1).length,0);
 configure59(5,2,2);click60('start59');assert.equal(jobIndex(),2);while(!live60.done)submitTest60('');assert.equal(history60('company')[0].score,0);
 data.job35=-1;
 const sample=queue49(snapshot49(),8,true);
 for(const q of sample){log49(q,90,'','practice',plusDays(now,-4));log49(q,85,'','practice',now)}
 save60('debug',cases55()[0],85,{attempted:true,proven:2,repaired:2});
 const beforeRating=evidence60().lanes[0].score;
 log49(sample[0],15,'recall','rating');assert.equal(evidence60().lanes[0].score,beforeRating);
 const e=evidence60();assert(e.lanes.every(x=>x.ready),JSON.stringify(e.lanes));
 assert.equal(typeof e.total,'number');assert(evidence60(snapshot49(m,-1,plusDays(now,31))).total==null);
 final60();final60(true);click60('week60');assert(!getSaved().includes('PrivateCanary58'));
 clear60();assert(!live60&&!lab55&&!claim58&&!setup59&&!task56);
}
console.log({decks,checks,inc,panels,sets});
`,env);
