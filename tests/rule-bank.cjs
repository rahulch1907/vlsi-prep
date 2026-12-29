const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const files=['practice-data','runner','exercises','expansion','decks','rule-data','rule-lab','rule-figures','workbench'];
const src='const document={addEventListener(){}};'+files.map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const {tasks,lab,run,check,figure}=vm.runInNewContext(src+'\n;const html=String;({tasks:codingTasks,lab:ruleLab,run:runFixture,check:checkCode,figure:ruleFigure})');
const expected={'Layer operations':15,'DRC rule writing':30,'LVS and device extraction':25,'Connectivity and ERC':15,'Advanced geometry':15,'Rule-deck debugging':20,'Rule optimization':10,'Regression and qualification':10,'Cross-tool migration':10};
let checks=0,ports=0,legacy=0;
for(const lang of ['SVRF','RS','PVL']){
 const filtered=tasks.filter(t=>t.lang===lang);assert.equal(filtered.length,150);
 for(const [k,v] of Object.entries(expected))assert.equal(filtered.filter(t=>t.area===k).length,v,lang+' '+k);
 for(const t of filtered){
  assert(t.trap&&t.other&&t.alternative&&t.probe&&t.hint);
  for(const row of t.tests){
   const actual=run(t,t.solution,row.input);
   assert.equal(actual,row.expected,t.title);
   const visual=figure(t,row.input,row.expected,actual);
   assert(visual.includes('<svg')||visual.includes('mask-chart'),t.title);
   assert(!/undefined|NaN/.test(visual),t.title);
   checks++;
  }
  if(!t.recipe){legacy++;continue}
  assert(check(t,t.starter).every(x=>!x.error),t.title);
  assert(check(t,t.starter).some(x=>!x.ok),t.title);
  assert(new Set(t.tests.map(r=>r.expected)).size>1,t.title);
  if(t.cat==='port'){
   assert(t.sourceDeck&&t.lang!==t.from);
   for(const r of t.tests)assert.equal(lab.evaluate({...t,lang:t.from},t.sourceDeck,r.input),r.expected,t.title);
   ports++;
  }
  if(t.cat==='drc'){
   assert.equal(t.tests[0].expected,'clear');
   assert.equal(t.tests[1].expected,'marker');
   assert.equal(t.tests[2].expected,'clear');
   assert.equal(run(t,t.solution.replace(' < ',' <= ').replace(' -lt ',' -le '),t.tests[0].input),'marker');
  }
  if(t.cat==='opt')assert.throws(()=>run(t,t.solution+'\n'+t.solution,t.tests[0].input),/budget/);
  if(t.cat==='connect')assert.throws(()=>run(t,lab.write(t.lang,t.recipe+';'+t.recipe.split(';')[0],true),t.tests[0].input),/Duplicate/);
  if(t.cat==='device'){
   const tmp=t.recipe.split('=')[0];
   const renamed=t.solution.replace(new RegExp('\\b'+tmp+'\\b','g'),'MID_17');
   assert(check(t,renamed).every(r=>r.ok));
  }
 }
}
assert.equal(ports,30);assert.equal(legacy,40);assert.equal(checks,3857);
console.log('Verified 450 exercises with '+checks+' checks and rendered diagrams. All 30 migration pairs agree inside the simulator.');

