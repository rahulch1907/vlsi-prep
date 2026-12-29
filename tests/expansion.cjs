const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['practice-data','runner','exercises','expansion','decks','rule-data','rule-lab'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const {tasks,expansion,practiceData,checkCode,deckRun}=vm.runInNewContext(src+'\n;({tasks:codingTasks,practiceData,expansion,checkCode,deckRun})');
const unique=items=>assert.equal(new Set(items).size,items.length);
unique(tasks.map(t=>t.title));unique(tasks.map(t=>t.solution));unique(expansion.projects.map(t=>t.title));
const counts={},levels={};let total=0;
for(const [i,t] of tasks.entries()){
 counts[t.lang]=(counts[t.lang]||0)+1;
 if(i<1000)levels[t.stage]=(levels[t.stage]||0)+1;
 assert.equal(t.index,i);assert(t.probe&&t.hint&&t.stage&&t.area&&t.complexity&&t.brief&&t.alternative,t.title);
 const pass=source=>t.lang==='Regex'?t.tests.every(row=>new RegExp(source).test(row.input)===row.expected):checkCode(t,source).every(r=>r.ok);
 assert(pass(t.solution),t.title);assert(!pass(t.starter),t.title);total+=t.tests.length;
}
assert.deepEqual(counts,{Python:250,Tcl:180,Perl:150,Shell:130,Linux:100,SKILL:140,Regex:50,SVRF:150,RS:150,PVL:150});
assert.deepEqual(levels,{Beginner:200,Intermediate:300,Advanced:300,Expert:150,Production:50});
const near={A:'11000',B:'00111'};
for(const r of expansion.rules){
 const run=input=>deckRun(r.lang,r.solution,input);
 if(r.op==='and')assert.equal(run(near),'00000');
 if(r.op==='not')assert.equal(run(near),'11000');
 if(r.op==='interact')assert.equal(run(near),'11000');
 if(r.op==='not_interact')assert.equal(run(near),'00000');
 if(r.op==='xor')assert.equal(run({A:'0110',B:'0011'}),'0101');
 if(r.op==='grow')assert.equal(run({widthNm:120}),320);
 if(r.op==='shrink')assert.equal(run({widthNm:120}),0);
 const key={width:'widthA',external:'gapAB',space:'gapAA',enclose:'enclosureOfAbyB',area:'areaA'}[r.op];
 if(key){
  assert.equal(run({[key]:0.099}),'marker');
  assert.equal(run({[key]:0.1}),'clear');
  assert.equal(run({[key]:0.101}),'clear');
  assert.equal(deckRun(r.lang,r.solution.replace('0.1','0.15'),{[key]:.12}),'marker');
 }
}
const html=fs.readFileSync('dist/index.html','utf8');
for(const match of html.matchAll(/<script src="(.*?)"/g))assert(!/<select\b/i.test(fs.readFileSync('dist/'+match[1],'utf8')),match[1]);
assert(!/<select\b/i.test(html));
console.log({counts,levels,total,files:practiceData.incidents.flatMap(c=>c.files).length});
