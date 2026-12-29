const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
const ledger=vm.runInNewContext(scripts+String.raw`
let display54='';
show=html=>{display54=html;assert(!/<script|\[object Object\]|\bNaN\b|\bundefined\b/i.test(html),html.match(/.{0,50}(?:<script|undefined|NaN).{0,50}/i)?.[0])};
refreshBehind=()=>{};
assert.equal(weights51.reduce((a,b)=>a+b,0),100);
const grade=(id,v,f=null)=>{const q=byId(id);return reviewText42(v,q.a,q.q,q.mode,q.t===5,f)};
const tech='I reconstruct the physical netlist from GDS, then cross-check the golden schematic against it for transistor and topology differences.';
const first=grade('0-1-1',tech);
assert.equal(first.max,95);assert(first.proof.includes('reconstructing'));assert(first.points[0]>=25);
const reply=grade('0-1-1',tech,{previous:'Explain a missing via.'});
assert.equal(reply.max,100);assert(reply.points[6]>0&&reply.points[6]<=5);
const echo=grade('0-1-1',tech,{previous:tech});assert.equal(echo.points[6],0);assert(echo.total<=40);
assert(grade('0-1-1','The net is open. The net is shorted.').conflict);
assert(!grade('0-1-1','The net is open. After the repair the net is shorted.').conflict);
assert(!grade('0-1-1','A clean DRC guarantees LVS. That is wrong. A legal gap can be an open.').conflict);
assert(grade('0-1-1','The layer number alone is sufficient.').conflict);
assert(!grade('0-1-1','The layer number alone is not sufficient.').conflict);
assert(grade('0-1-1','LVS, source, layout, extractors, mismatches, nets, transistors, reference, netlist').total<=30);
const control='Um, I would intersect poly and active because the overlap identifies a candidate gate. I would check that a poly line outside active produces no channel.';
const gradedControl=grade('b0-1-80-0',control);
assert.equal(gradedControl.points[4],10);assert(gradedControl.total>=80);assert(delivery48(control).outline.every(r=>r[1]));
assert.equal(grade('b0-1-80-0','I would intersect poly and active.').points[4],0);
assert(grade('b0-2-0-0','It operates in saturation.').conflict);
const variants=[
 ['b0-1-80-0',control,'The Boolean OR of poly with active finds a candidate.'],
 ['b0-4-0-0','I read each line and if the cell is not in my dictionary I store the reason. I check a duplicate failure because it must keep the earliest cause.','I overwrite the previous reason and keep the last failure.'],
 ['b0-2-0-0','The device is in the ohmic region because VDS is below the overdrive.','The transistor is in saturation. The transistor is in triode.'],
 ['0-1-0','Yes, with a missing via the geometry may be legal but the electrical net is open.','The missing via shorts two nets.'],
 ['0-1-1',tech,'A clean DRC guarantees LVS.']
];
for(const [id,v,w] of variants){
 const good=grade(id,v),bad=grade(id,w);
 assert(good.proof&&!good.conflict&&bad.conflict&&good.total>bad.total,id+' '+good.proof+' '+bad.warning);
}
for(const v of ['50 kilo ohms','50 kilohms','0.05 megohms','50000 Ω','5 × 10⁴ ohms'])assert(grade('sc43-0-1',v).matched,v);
assert(grade('sc43-91-2','minus 0.06 volts').matched);
assert(grade('sc43-91-2','+60 mV').conflict);
assert(grade('sc43-144-3','5000000 V/cm').matched);
assert(byId('sc43-144-3').q.includes('1 V across'));
assert(byId('sc43-142-8').q.includes('−40 mV'));
assert(grade('sc43-191-3','1600 nW').matched);
assert(grade('sc43-191-3','1600 mW').conflict);
assert(grade('sc43-194-8','11 micro amps').matched);
assert(grade('sc43-194-8','11').measurement.includes('unit'));
const claims=['I built a Python layer mapping extractor and compared the CSV with the deck.','I intersect poly with active.','The missing via split the net.','The reports have equal marker counts.','I checked the exit code.','I designed a parser for CSV.','I ran a Monte Carlo sweep.','I inspected the phase margin.','I checked coupling capacitance.','I measured drain current.','I used common-centroid devices.','I saved 33% of runtime.','I would block release.','We implemented a fix.'];
let probes=0;
for(let m=0;m<4;m++){
 data.mode=m;
 claims.forEach((v,i)=>{
  const a=ask52(v,m),b=ask52('I would compare the output against a reference and log any missing rows.',m,[a.branch],a);
  assert.equal(a.branch,branches52[i][0]);assert.equal(a.branch,b.branch);
  assert(a.prompt!==b.prompt&&a.answer&&b.answer&&a.quote&&b.quote);probes+=2;
 });
 const c={turn:0,items:[{draft:claims[0]}]};
 defend52(c,c.items[0]);assert(c.items[0].probe52.prompt.includes('17/5'));
 for(let k=0;k<24;k++){repeatPage42(k);assert(display54.includes(phrases42[k][0]))}
 data.job35=-1;open54();
 assert(display54.includes('Voice coaching'));assert.equal(practice54.q.mode,m);
 $('#draft54').value='PRIVATE54 <script> I tested the LVS report and found an open.';
 critique54();assert(!$('#result54').innerHTML.includes('<script>'));assert($('#result54').innerHTML.includes('Written rehearsal'));
 clearReview54();assert(!$('#result54').innerHTML);
}
data.mode=0;
begin42('0-1-1',null,5);
for(const [j,v] of [claims[0]+' PRIVATE54','My report only lists layer names and numbers.','I would tell users to keep the datatype separately and block comparisons if fields are missing.',tech,tech].entries()){
 $('#xAnswer').value=v;next42(false);
 if(!j)assert(display54.includes('17/5'));if(j===1)assert(display54.includes('downstream user'));
}
assert(display54.includes('Handling follow-ups'));assert(!getSaved().includes('PRIVATE54'));
assert.equal(adaptive42.results.length,5);
assert.equal(adaptive42.results[0].max,95);
assert(adaptive42.results.slice(1).every(r=>r.points.length===7&&r.max===100));
$('#claim50').value=claims[0];start50();$('#answer50').value='I built this tool and tested its outputs.';submit50();
assert(display54.includes('17/5'));pause50();early50();assert(!getSaved().includes('PRIVATE54'));
const audio=new Float32Array(9600);
audio.fill(.2,500,2500);audio.fill(.3,3300,4500);audio.fill(.23,6500,9100);
const stats=levels41(audio,1000);
assert.equal(stats.breaks.length,1);assert.equal(stats.breaks[0][1],.8);assert.equal(stats.gaps.length,1);
assert.equal(stats.tail,.5);assert.equal(stats.lead,.5);
const controls=audio54(stats);assert(controls.includes('Replay pauses'));assert.equal((controls.match(/data-do="listen54"/g)||[]).length,2);
const take={no:1,stats,words:'Um, I I compared the LVS reports because a missing via caused an open and the result confirmed it.'};
assert(notes48(take).includes('Sentences to rehearse'));
assert(compare48([take,{no:2,stats,words:'I verified the result.'}]).includes('leaves out LVS'));
assert(!coach54('Um, <script> I I tested 10 mV.').includes('<script>'));
assert(!audio54(levels41(new Float32Array(1200),1000)));
let counts={guides:0,scalar:0,computed:0,probes:0,mcq:0,deck:0};
const coverage=['ID\tCareer\tSubject\tGuide\tNumerical result\tBranch\tMethod references\tIndependent expert review'];
for(const q of questions){
 const qa=guideContent(q),d=numerical46[q.id];
 assert(qa[2][1].some(row=>row[0]==='Assumption to state'),q.id);
 assert(qa[3][1].some(row=>row[0]==='Independent check'||row[1]===cases[q.id][4]),q.id);
 const probe=bridge47(q,q.a);
 assert(probe.domain!==q.t&&probe.answer&&probe.prompt);
 const scored=grade(q.id,q.a,{previous:'A different position.'});
 assert(!scored.conflict&&scored.points.length===7&&scored.total>=0&&scored.total<=100,q.id);
 assert(scored.points.every((p,k)=>Number.isInteger(p)&&p>=0&&p<=weights51[k]));
 counts.guides++;counts.probes+=qa[4][1].length;
 if(q.key)counts.mcq++;
 if(q.deck)counts.deck++;
 if(d?.calc)counts.computed++;
 if(d?.value!=null){
  counts.scalar++;assert(Number.isFinite(d.value)&&d.tol>=0);
  const n=d.value,t=d.unit;
  assert(grade(q.id,String(n)+' '+t).matched,q.id);
  assert(grade(q.id,String(n+(3*d.tol||1))+' '+t).conflict,q.id);
  if(Math.abs(n)>d.tol)assert(grade(q.id,String(-n)+' '+t).conflict,q.id);
 }
 coverage.push([q.id,roles[q.mode],q.sub,d?.calc?'recalculated':q.deck?'rule fixture':q.key?'choice':'text',d?.value!=null?'unit, magnitude and tolerance':'',probe.kind,sources46(q).join(' '),'not certified'].join('\t'));
}
assert.equal(counts.guides,9244);assert.equal(counts.scalar,514);assert.equal(counts.computed,616);assert.equal(counts.probes,73952);
console.log('V54 audit',counts,probes,'role-specific branches. Passed alternative reasoning, error traps, two-take coaching, audio timing, privacy and follow-up tests.');
coverage.join('\n')
`,env);
if(process.argv.includes('--report'))fs.writeFileSync('editorial/v53/coverage.tsv',ledger+'\n');

