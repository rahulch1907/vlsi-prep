const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`

let screen='',total=0,samples=0,ngraded=0,probes=0;
const safe=s=>assert(!/(?<![a-z])undefined(?! for a zero denominator| cell\.)|\bNaN\b|<script/.test(s),s.slice(0,100));
show=s=>{screen=s;safe(s)};render=()=>{};refreshBehind=()=>{};
assert.equal(english42('um uh I have wrote two script. I I checked the result.',6).repeats,1);
assert.equal(english42('we counted the pins in the layout',7).wpm,60);
assert.equal(english42('we counted the pins in the layout',7).fillers,0);
assert.equal(wordMatch42('a b a b','a a b').hits.length,3);
assert.equal(wordMatch42('two layouts match','two match layouts').hits.length,2);
assert(!dictation42.supported());
assert.equal(reviewText42('A clean DRC guarantees LVS because the design passes all checks.','Compare devices and nets; verify missing connections.').band,'conflict');
assert(!reviewText42('A clean DRC does not guarantee LVS.','Test via extraction.').warning);
assert.equal(reviewText42('','Pass').score,0);
assert(reviewText42('I compare the extracted devices and nets because a missing via should cause a net mismatch in the report.','Compare extracted devices and nets to locate a net mismatch.').score===4);
assert.equal(reviewText42('I compare logs because they show a failure.','Capacitance depends on area and thickness.').score,1);
assert.equal(algorithms42.length,16);assert.equal(new Set(algorithms42.map(t=>t.solution)).size,16);
for(const t of algorithms42){
 const r=checkCode(t,t.solution);assert(r.every(f=>f.ok),t.title);assert(checkCode(t,t.starter).some(f=>!f.ok));
 samples+=r.length;
}
for(let mode=0;mode<4;mode++){
 data.mode=mode;page='mock';data.job35=-1;
 assert(mockPage().includes('Adaptive interview'));menu42();algorithmsMenu42();assert(screen.indexOf(roles[mode]+' · Your track')<screen.indexOf('Explore other career tracks'));
 for(let i=0;i<12;i++){repeatPage42(i);assert(screen.includes(phrases42[i][0]))}
 for(const q of bank()){
  const a=reviewText42(q.a,q.a,q.q,mode,q.t===5);assert(a.score>=0&&a.score<=4);
  if(!q.key)ngraded++;
  if(!q.key&&probes++%19===0){
   const s={q,j:0,items:[{prompt:q.q,answer:q.a}]};
   const next=probe42(s,a,q.a);assert(next.prompt&&next.answer,q.id);s.j++;s.items.push(next);
   const end=probe42(s,reviewText42(next.answer,next.answer,next.prompt,mode,q.t===5),next.answer);
   assert(end.prompt&&end.answer&&end.prompt!==next.prompt,q.id);
  }
 }
 for(let job=-1;job<12;job++){
  data.job35=job;begin42(null,pool40()[0].t);assert(pool40().includes(adaptive42.q));
  $('#xAnswer').value='PRIVATE_X42 <script> I reduced the delay by 7% because one layer was missing.';next42(false);assert(screen.includes('PRIVATE_X42'));
  $('#xAnswer').value='I compared the reports to find a missing record.';next42(false);next42(true);
  assert(screen.includes('coverage points'));assert(!getSaved().includes('PRIVATE_X42'));
 }
 for(let id=0;id<9;id++){
  const x=marker42=makeMarker42(mode,id);
  assert(!x.run.ok);assert(x.indices.every(k=>k>=0&&k<x.p.rows.length));
  assert.equal(new Set(x.indices).size,4);assert(x.run.stage[x.fault].some(y=>!y.ok));
  presentMarker42();safe(screen);
  x.indices.forEach((n,i)=>{for(const k of [2,3])x.guesses[i+'|'+k]=x.p.rows[n].expected[k-1]});
  x.choice=x.fault;judgeMarker42();assert(x.predicted);safe(screen);
  $('#xRepair').value=x.files[x.fault];repair42();assert(!track42().markers[id]);
  $('#xRepair').value=x.p.files[x.fault];repair42();assert(track42().markers[id]);
  total+=x.run.total;
 }
 for(let id=mode*2;id<mode*2+2;id++){
  openIncident42(id);const s=incident42;
  assert.equal(s.size,s.events.filter(e=>e.verdict==='PASS').length);
  const counts=s.groups.map(g=>String(g.length));assert(counts.every(v=>Number(v)>0));
  const observed=new Set(s.events.filter(e=>e.verdict==='PASS'&&e.version===s.spec[3]).map(e=>e.job));
  assert.equal(s.size-observed.size,s.groups.flat().length);
  let possible=0;
  for(let i=0;i<64;i++){
   s.chosen=new Set([0,1,2,3,4,5].filter(k=>i&(1<<k)));
   if(s.chosen.size===3&&effect42(s,counts).pass)possible++;
  }
  assert.equal(possible,1);s.chosen=new Set([0,1,2]);assert(!effect42(s,['0','0','0']).pass);
  counts.forEach((v,i)=>$('#xNum'+i).value=v);rerun42();assert(track42().incidents[id]);
  for(const view of ['absent','old','errors','retry']){s.view=view;filter42();safe($('#xRows').innerHTML)}
 }
}
data.mode=0;data.job35=-1;begin42('0-1-1');
$('#xAnswer').value='A clean DRC guarantees LVS.';next42(false);
assert(screen.includes('missing via'));
assert(adaptive42.items[1].answer.includes('split one schematic net'));
next42(false);
assert(!adaptive42.items[2].prompt.includes('Explain how this changes your original claim.'));
console.log('V42 passed · '+ngraded+' open questions, 52 role filters, 16 algorithms and '+samples+' fixtures, 8 releases, 36 marker repairs and '+total+' deck checks.');
`,env);
