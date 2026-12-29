const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
let view='',now=Date.now(),steps=0;
Date.now=()=>now;
show=x=>{view=x;assert(!/undefined|\bNaN\b|\[object Object\]|<script/i.test(x),x.match(/.{0,70}(?:undefined|\bNaN\b|\[object Object\]|<script).{0,70}/i)?.[0])};
refreshBehind=()=>{};
assert.equal(questions.length,9244);
assert.equal(phases50.reduce((sum,s)=>sum+s[1],0),110);
assert.equal(phases50.reduce((sum,s)=>sum+s[2],0),18);
assert.equal(group50(17),5);
for(const q of questions){
 const br=bridge47(q,q.a);
 assert(br.domain!==q.t&&br.prompt&&br.answer);
 const s={items:Array(4).fill({prompt:q.q,answer:q.a}),q,j:3,count:5};
 const challenge=challenge47(s,{total:80},q.a);
 assert(challenge.final&&challenge.answer&&!challenge.answer.includes('undefined'));
 const clue=challenge47(s,{total:0},'');
 assert(clue.support&&clue.answer&&clue.prompt);
}
const stats48={duration:28,gaps:[[2,2],[7,1.5]],quiet:false};
const spoken='Um, I I discussed about DRC and LVS because the report showed a missing via. I reran the check and confirmed the result.';
const sample=delivery48(spoken,stats48,28);
assert.equal(sample.gaps,2);assert.equal(sample.silent,3.5);assert.equal(sample.terms.length,2);
assert.equal(sample.fillers,1);assert.equal(sample.repeats,1);assert(sample.saved>0);
assert(sample.outline.every(o=>o[1]));
assert(!wording48('<script> I I discussed about DRC.').includes('<script>'));
assert(compare48([{no:1,words:spoken,stats:stats48},{no:2,words:'',seconds:5}]).includes('Add a transcript'));
assert(!delivery48('Five six seven eight nine').wpm);
assert(!delivery48('Five six seven eight nine',{quiet:true,gaps:[],duration:9}).wpm);
const sampleQ=byId('0-1-1');
log49(sampleQ,20,'claim','adaptive','2026-01-01');
const rec49=diary49();assert.equal(rec49.entries[sampleQ.id].due,'2026-01-02');
log49(sampleQ,85,'','adaptive','2026-01-02');log49(sampleQ,85,'','adaptive','2026-01-02');
assert.equal(rec49.entries[sampleQ.id].due,'2026-01-04');
log49(sampleQ,85,'','adaptive','2026-01-04');
assert.equal(rec49.entries[sampleQ.id].due,'2026-01-08');assert.equal(rec49.entries[sampleQ.id].retained,2);
log49(sampleQ,0,'claim','adaptive','2026-01-08');
assert.equal(rec49.entries[sampleQ.id].streak,0);assert.equal(snapshot49(0,-1,'2026-01-09').types.claim,2);
assert.equal(queue49(snapshot49(0,-1,'2026-01-09'))[0].id,sampleQ.id);
assert.equal(snapshot49(1,-1).scores.length,0);
begin42('0-1-1',null,5);
$('#xAnswer').value='A clean DRC guarantees LVS.';next42(false);assert(view.includes('missing via'));
$('#xAnswer').value='A missing via causes an open. I would check the extracted netlist and compare against the reference.';next42(false);assert(view.includes('Recovery'));
$('#xAnswer').value=sampleQ.a;next42(false);assert(view.includes('Cross-domain'));
$('#xAnswer').value='I check the layer map because the two versions differ.';next42(false);assert(view.includes('Final defense'));
$('#xAnswer').value=sampleQ.a;next42(false);assert(view.includes('Interview review'));assert.equal(adaptive42.results.length,5);
for(let m=0;m<4;m++){
 data.mode=m;
 for(let job=-1;job<12;job++){
  data.job35=job;
  const snap=snapshot49(),list=queue49(snap);
  assert(list.length===3&&list.every(q=>jobRows().includes(q)));
  const recipe=plan50();
  assert.equal(recipe.sequence.length,18);assert(caseOrder[m].includes(recipe.incident));
  assert(recipe.sequence.filter(k=>byId(k)).every(id=>byId(id).mode===m));
  assert(Math.floor(recipe.code/4)===m);assert.equal(new Set(recipe.sequence.filter(id=>byId(id))).size,8);
 }
 data.job35=0;plan49();menu50();assert(view.includes('110 min'));
 $('#claim50').value='PRIVATE50 <script> unsaved claim';start50();
 assert(view.includes('&lt;script&gt;'));assert.equal(active50.state.remaining,600000);
 for(let j=0;j<18;j++){
  const s=active50,item=s.item;
  assert.equal(s.state.i,j);
  assert.equal(s.state.phase,group50(j));
  now+=5000;
  if(item.code){
    $('#source50').value=item.code.solution;sample50();assert($('#output50').innerHTML.includes('passed'));
  }else{
    if(item.case)s.pick=item.case.correct;
    $('#answer50').value=j===0?'I tested my PRIVATE50 <script> example and found a mismatch because the layer was missing.':item.answer;
  }
  if(j===1){
    assert(view.includes('From your answer'));pause50();assert(!active50);assert(!getSaved().includes('PRIVATE50'));now+=800000;
    start50(true);assert.equal(active50.end-now,590000);
  }
  submit50();steps++;
  assert(!getSaved().includes('PRIVATE50'));
 }
 assert(!active50);assert(view.includes('Recruitment report'));assert(view.includes('Your improvement plan'));
 const r=diary49().runs[0];assert.equal(r.done,18);assert.equal(r.elapsed,90);
 assert(r.records[13].correct);assert.equal(r.records[11].score,100);
 assert.equal(r.parts.length,6);assert(!diary49().current);assert(r.total>0&&r.total<=100);
 assert(!JSON.stringify(diary49()).includes('def solve'));
 report50(r);assert(view.includes('Review each task'));
}
data.mode=0;data.job35=-1;
const beforeDays=snapshot49().today;
start50();$('#answer50').value='I saved 15 minutes by comparing two checks.';submit50();
assert(view.includes('Defend the number'));pause50();assert(view.includes('Finish early'));
follow50({dataset:{do:'end50'}});assert(view.includes('cannot resume'));
follow50({dataset:{do:'endNow50'}});assert(!diary49().current);
assert(view.includes('Finished early'));assert.equal(diary49().runs[0].done,1);
assert.equal(diary49().runs[0].records.length,18);assert.equal(snapshot49().today,beforeDays);
start50();$('#answer50').value='';now+=600000;pulse50();
assert.equal(active50.state.i,2);assert.equal(active50.state.phase,1);
pause50();const d50=diary49();d50.current=JSON.parse(JSON.stringify(d50.current));delete runtime50[0];start50(true);
assert.equal(active50.state.i,2);assert.equal(active50.end-now,1200000);
now+=6000000;pulse50();assert(!active50);
assert.equal(snapshot49().today,beforeDays);assert.equal(d50.runs[0].total,0);assert.equal(d50.runs[0].elapsed,6600);
start50();submit50(true);pause50(false);follow50({dataset:{do:'forget50'}});
assert(!d50.current);
console.log('V50 passed · '+steps+' submissions, 52 job/career combinations, 7,644 cross-domain branches, speech comparisons, delayed recall, correction, report, reload and timeout.');
`,env);
