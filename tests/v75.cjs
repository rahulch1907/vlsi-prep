const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
let shown75='';
show=v=>{shown75=v;assert(!/\b(?:undefined|NaN)\b|\[object Object\]|<script/.test(v),v.match(/.{0,40}(?:undefined|NaN|\[object Object\]|<script).{0,40}/)?.[0])};
refreshBehind=()=>{};
const tap=(op,v='')=>actions75({dataset:{do:op,v:String(v)}});
const enter75=v=>{$('#answer60').value=v;submit60(!v)};
const end75=()=>{let n=0;while(!live60.done){assert(++n<=8);const t=live60.items[live60.i];assert(t.ask&&t.answer);enter75(t.answer)}assert(shown75.includes('Review'))};
assert.equal(briefs75.length,80);
assert(briefs75.every(r=>r.length===12&&r.every(s=>s===s.trim()&&s.length)));
assert.equal(new Set(files75.map(c=>c.story)).size,80);
assert.equal(questions.filter(q=>!q.sp75).length,7644);
assert.equal(rows75.flat().length,1600);
assert.equal(new Set(questions.map(q=>q.q.toLowerCase().replace(/[^a-z0-9]/g,''))).size,9244);
assert.equal(new Set(questions.map(q=>q.a)).size,9244);
assert(!rows75.flat().some(q=>/\b(?:STA|setup and hold|flip.flop|digital electronics|metastability)\b/i.test(q.q)));
for(const [i,c] of files75.entries()){
 assert.equal(new Set(c.panels.flat().map(row=>row[0])).size,20,c.title);
 assert.equal(new Set(c.panels.flat().map(row=>row[1])).size,20,c.title);
}
for(let m=0;m<4;m++){
 data.mode=m;page='bank';data.job35=-1;focusBank35=false;formatFilter='specialist';areaFilter='';topicFilter=-1;filter='';
 assert.equal(filtered().length,400);
 for(const fmt of ['white75','challenge75','check75','compare75','decide75']){
  formatFilter=fmt;assert.equal(filtered().length,80);
 }
 formatFilter='';assert(catalog().includes('special75'));
 for(const term of ['GDSII','OASIS','CDF','CMP','implantation','Linux batch','mapping extractor','SVRF','PCell']){
  assert(findQuestions(rows75[m],term).length>0,term);
 }
 assert.equal(content63(m).filter(x=>x.kind==='q'&&byId(x.value)?.sp75).length,400);
 tap('special75');assert(shown75.includes('Layer mapping extractor mock'));
 for(let k=0;k<4;k++){
  const n=[100,125,100,75][k];
  assert.equal(rows75[m].filter(q=>q.c.pack===k).length,n);
  tap('pack75',k);assert(shown75.includes('Mixed interview'));
  for(let j=0;j<5;j++){
   tap('mix75',k+'|'+j);
   assert(live60.items.every(t=>t.q.mode===m&&t.q.c.pack===k&&t.q.slot===j));
   assert.equal(new Set(live60.items.map(t=>t.q.family)).size,5);
  }
  tap('mix75',k);assert.deepEqual(live60.items.map(t=>t.q.slot),[0,1,2,3,4]);
  end75();
 }
 for(const c of files75){
  tap('case75',c.i);assert(shown75.includes('Start five questions'));
  for(const q of subset75(c.i)){
   assert.equal(q.mode,m);assert.equal(byId(q.id),q);
   assert.equal(q.c.pairs[q.slot][1],q.a);
   assert.equal(new Set(angles(q).map(x=>x.p)).size,8,q.id);
   assert(!angles(q).some(x=>x.p===q.c.pairs[q.slot][0]));
   assert.equal(new Set(makeTurns(q).map(x=>x[0])).size,5);
   const r=reviewText42(c.row[4],q.a,q.q,m,q.t===5);
   assert(r.conflict&&r.total<=29,q.id);
   assert(!acceptedTrap75(q,'I disagree. '+c.row[4]));
  }
  openDive(subset75(c.i)[0].id,true);
  assert.equal(diving.prompts.length,9);
  closeDive();
 }
 tap('runCase75',65);assert(shown75.includes('Whiteboard'));
 live60.sketches[0].push('M1 3L4 6');end75();assert(shown75.includes('M1 3L4 6'));
 tap('runOne75',subset75(49)[2].id);end75();
 tap('runTools75');assert.equal(live60.items.length,5);end75();
 tap('runExtract75');assert.equal(live60.items.length,8);
 enter75('I used Python to extract layer names and numbers to a CSV. ExternalReferencePrivate.');
 assert(live60.items[1].ask.includes('17/5'));assert(live60.items[1].answer.includes('M_TEST'));end75();
 tap('runExtract75');enter75('');assert(live60.items[1].ask.includes('tiny input'));end75();
 assert(!getSaved().includes('ExternalReferencePrivate')&&!getSaved().includes('M1 3L4 6'));
 data.saved.push(subset75(1)[1].id);checkState67(JSON.parse(JSON.stringify(data)));
 clear60();
}
console.log('V75 passed 80 case files, 1,600 specialist openings, 12,800 follow-up slots, 4 career modes, search, bank filters, guides, deep dives, panels, project probes, sketch privacy and backup validation.');
`,env);
