const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
const audit=vm.runInNewContext(scripts+String.raw`
const unique46=new Set(),answers46=new Set(),coverage46=[];
let fixtures46=0,measure46=0,benchmarks46=0;
assert.equal(scope46.length,43);
assert.equal(questions.length,9244);
assert.deepEqual(weights51,[30,20,15,10,10,10,5]);
const canonical46=t=>t.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
for(const q of questions){
 data.mode=q.mode;
 assert.equal(byId(q.id),q);
 const opening=canonical46(q.q);
 assert(!unique46.has(opening),q.id);unique46.add(opening);
 assert(!answers46.has(q.a),q.id);answers46.add(q.a);
 const parts=guideContent(q);
 assert.equal(parts.length,5);
 assert.equal(parts[4][1].length,8,q.id);
 assert(new Set(parts[4][1].map(([k])=>canonical46(k))).size===8,q.id);
 for(const [,list] of parts)for(const [head,body] of list)assert(head.trim()&&body.trim()&&!/\b(?:NaN|undefined|FIXME|TODO)\b|\[object Object\]/.test(head+' '+body),q.id+' '+head);
 assert(parts[0][1].some(([h])=>h.startsWith(roles[q.mode])),q.id);
 assert(parts[1][1].length>=4,q.id);
 assert(parts[2][1].some(([h])=>h.includes('Common trap')),q.id);
 if(q.key)assert(q.choices.includes(q.key)&&new Set(q.choices).size===q.choices.length,q.id);
 const test=(v)=>reviewText42(v,q.a,q.q,q.mode,q.t===5);
 const r=test(q.a),junk=test('violet rhombus'),empty=test('');
 assert(!r.conflict&&r.points.length===6&&r.total>0,q.id+' '+JSON.stringify(r.points));
 assert(r.points.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=weights51[i]),q.id);
 assert.equal(r.max,95);assert.equal(r.earned,r.points.reduce((x,y)=>x+y,0));assert.equal(r.total,Math.round(100*r.earned/r.max));
 assert(!junk.matched&&junk.total<=10&&empty.total===0,q.id);
 const d=numerical46[q.id];
 if(d?.value!=null){
   const text=String(d.value)+' '+d.unit;
   // Require the displayed answer itself to contain the recomputed magnitude.
   const [dim,scale]=base46(d.unit);
   const containsKey=quantities46(q.a).some(({n,u})=>{
    const [other,factor]=base46(u);
    return (other===dim||!u)&&Math.abs(n*(other===dim?factor/scale:1)-d.value)<=d.tol+Math.abs(d.value)*1e-11;
   });
   assert(containsKey,q.id+' '+q.a);
   const wrong=String(d.value===0?42:d.value*10)+' '+d.unit;
   assert(test(text).matched,q.id+' '+text);
   assert(test(wrong).conflict,q.id+' '+wrong);
   assert(test(text).total>test(wrong).total,q.id);
   measure46++;
 }
 const sources=sources46(q);
 for(const k of sources)assert(refs46[k]?.[1].startsWith('https://'));
 coverage46.push([q.id,roles[q.mode],q.sub,d?.calc?'worked':q.deck?'related fixture':'text',d?.value!=null?'unit and scale':'',sources.join(' '),'automated','unreviewed']);
}
for(const task of codingTasks){
 const tests=task.lang==='Regex'?task.tests.map(t=>new RegExp(task.solution).test(t.input)===t.expected):checkCode(task,task.solution).map(r=>r.ok);
 assert(tests.every(Boolean),task.title); fixtures46+=tests.length;
}
for(const [id,good,partial,bad] of [
 ['sc43-115-2','At equilibrium I use mass action because the carrier product is fixed. I would verify charge neutrality and expect p = 2e3 cm^-3.','2000','The hole concentration is 200 cm^-3 because the net donor density is 5e16.'],
 ['sc43-0-1','I would short the ideal source and test with a known current. Both equal arms are in parallel so the result is 0.05 MΩ.','50 kΩ','The two resistors are in parallel because I shorted the supply so Rth = 50 Ω.'],
 ['sc43-173-6','At fixed bias, I would compare the slope against the model. The 50 kΩ load is in parallel with ro so the magnitude is 20 V/V.','20 V/V','The result is 40 V/V.'],
 ['sc43-25-2','I would measure the voltage drop at fixed load. The resistance follows because ΔV/I = 2.8 ohms.','2.8','28 Ω'],
 ['sc43-15-1','I would measure the phase at unity loop gain, because for this negative feedback convention the distance to minus 180 gives 26 degrees.','26°','26 dB'],
 ['b1-1-17-2','I would highlight both output islands and inspect successive layer transitions. If the via is absent I would compare streamed cuts with the source because a missing cut would split the output.','Highlight both output islands.','A clean DRC guarantees LVS.'],
 ['b2-1-17-3','I would extract a known connected via chain using identical mappings and compare it against a broken control. If the good chain fails I would inspect the deck because both layouts share the same extraction setup.','Use a known connected via chain.','A clean DRC guarantees LVS.'],
 ['b3-1-17-4','I would require both drains on the intended output and a clean recomparison before release. The block owner must verify the rerun because if the connection is still open the design will fail.','Check both drains on the output.','A clean DRC guarantees LVS.'],
 ['0-1-1','I would select matching top cells, extract devices and connectivity from the layout and compare with the source because a missing via can split a net. I would check unmatched nets and verify pin groups after a rerun.','LVS compares schematic and extracted netlist.','A clean DRC guarantees LVS because every geometry check passed.']
]){
 const q=byId(id),r=[good,partial,bad].map(s=>reviewText42(s,q.a,q.q,q.mode));
 assert(r[0].total>r[1].total&&r[1].total>r[2].total&&r[2].conflict,id+' '+JSON.stringify(r.map(x=>[x.total,x.measurement])));
 assert(r[2].counter&&r[2].counterGuide);benchmarks46++;
}
assert(!reviewText42('Clean DRC does not guarantee LVS.','Compare devices and connectivity.').conflict);
assert(reviewText42('A short splits a net.','A short can connect two different nets.').conflict);
assert(reviewText42('An ideal capacitor conducts current at DC.','No steady current.').conflict);
assert(!reviewText42('A short joins conductors.','Check nets.').conflict);
assert(reviewText42('AC analysis captures clipping.','Use transient analysis.').conflict);
for(const q of questions.filter(q=>q.deck&&!q.mode&&!q.deck.origin)){
 const t=q.deck.t,want=String(t.tests[(pvIssue(t)+1)%t.tests.length].expected);
 if(/^[01]{8}$/.test(want)){
    const wrong=want.replace(/[01]/g,x=>x==='0'?'1':'0');
    assert(reviewText42(want,q.a,q.q,q.mode).matched,q.id);
    assert(reviewText42(wrong,q.a,q.q,q.mode).conflict,q.id);
 }
}
assert(questions.every(q=>q.id&&q.family&&q.a&&q.q));
console.log('V46 audit',coverage46.length,'guides',coverage46.length*8,'follow-up slots',measure46,'scalar unit/scale checks',fixtures46,'coding fixtures',benchmarks46,'graded triples');
JSON.stringify(coverage46)
`,env);
if(process.argv.includes('--report'))fs.writeFileSync('editorial/v46/coverage.tsv','ID\tCareer\tSubject\tGuide\tScalar test\tMethod references\tAudit\tIndependent expert review\n'+JSON.parse(audit).map(r=>r.join('\t')).join('\n')+'\n');

