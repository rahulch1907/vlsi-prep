const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const env={assert,console,document:{addEventListener(){}},window:{addEventListener(){}}};
const scripts=['questions','panel-content','casebook','library','drill','angles','workspace','interviews'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
vm.runInNewContext(scripts+`
const totals=[[200,250,150,120,180,100],[200,270,100,130,200,100],[180,250,80,130,180,180],[150,200,60,90,120,380]];
const byId=id=>questionIndex.get(id);
const data={rounds:{},scores:{},mode:0,seen:{},mocks:[],saved:[],dives:{},days:{}},oldAttempts=new Set();
const bank=()=>roleBanks[data.mode],shuffled=a=>a.slice(),topics=()=>tracks[data.mode];
assert.equal(questions.length,4000);assert.equal(questionIndex.size,4000);
assert.equal(Object.keys(cases).length,4000);
const normalize=p=>p.toLowerCase().replace(/[^a-z0-9]/g,'');
const openings=new Map(),allSets=new Set(),distinct=new Set();
let slots=0;
for(const q of questions){
 assert(!openings.has(normalize(q.q)),q.id+' duplicates '+openings.get(normalize(q.q))+' '+q.q);
 openings.set(normalize(q.q),q.id);
 assert.ok(q.sub&&trap(q)&&q.family&&q.search&&!q.q.includes('undefined'),q.id);
 assert.equal(makeTurns(q).length,5);
 const parts=angles(q);assert.equal(parts.length,8,q.id);
 assert.equal(new Set(parts.map(x=>x.p)).size,8);
 for(const p of parts){
   assert(p.p&&p.a&&p.a!=='-'&&p.p!=='-'&&p.p!==q.q,q.id);
   distinct.add(p.p);slots++;
 }
 const turns=makeTurns(q);
 for(const t of turns)assert(t.every(v=>typeof v==='string'&&v.length>1&&!v.includes('undefined')),q.id);
 if(q.c){
  assert.equal(q.c.pairs[q.slot][1],q.a);
  assert(!parts.some(p=>p.p===q.c.pairs[q.slot][0]),q.id);
 }
}
assert.equal(slots,32000);
let debug=0,code=0;
for(let m=0;m<4;m++){
 data.mode=m;const qs=bank();
 assert.equal(qs.length,1000);assert.equal(new Set(qs.map(q=>q.id)).size,1000);
 const counts=tracks[m].map((x,t)=>qs.filter(q=>q.t===t).length);
 assert.deepEqual(counts,totals[m]);const sets=setLibrary[m];
 assert.equal(sets.length,50);
 const assigned=new Set();
 sets.forEach(s=>{
   assert.equal(s.items.length,5);
   assert.equal(new Set(s.items.map(q=>q.family)).size,5);
   assert(s.items.every(q=>q.mode===m&&!q.key));
   for(const q of s.items){assert(!assigned.has(q.id));assigned.add(q.id);}
   allSets.add(s.items.map(q=>q.id).sort().join());
 });
 debug+=mockPool('debug').length;code+=mockPool('coding').length;
 console.log(roles[m],counts.join('/'),new Set(qs.map(questionGroup)).size,'subtopics',mockPool('debug').length,'debug',mockPool('coding').length,'coding');
 const q=qs[0];
 assert(!hasSeen(q));data.seen[q.id]=1;assert(hasSeen(q));
 assert(!covered(q));data.scores[q.id]='got';assert(covered(q));
 data.dives[q.id]={marks:'-++++++++'};assert(weak(q));assert(!covered(q));
 data.dives[q.id].marks='+++++++++';assert(covered(q));
 const r=data.rounds[q.id]=newRound(true);
 r.answers=r.queue.map(i=>({grade:i===1?'retry':'yes'}));r.pos=5;assert(weak(q));assert(!covered(q));
 r.answers[1].grade='yes';assert(covered(q));
}
data.mode=0;
assert.deepEqual(specialty[1].map(sub=>bank().filter(q=>q.t===1&&q.sub===sub).length),[35,50,20,25,15,15,30,20,15,25]);
assert.equal(allSets.size,200);assert(code>=300);assert(debug>=500);
console.log('Validated',openings.size,'openings,',slots,'follow-up placements,',distinct.size,'distinct follow-up phrasings,',allSets.size,'mock sets,',questions.filter(q=>!q.key).length,'flashcards,',code,'coding prompts and',debug,'debug prompts.');
`,env);

