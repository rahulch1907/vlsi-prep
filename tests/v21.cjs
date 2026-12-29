const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+`
libraryView=true; // Run the original full-catalog and saved-progress checks.
assert.equal(questions.filter(q=>!q.kit).length,9100);
assert.equal(new Set(questions.filter(q=>!q.kit).map(q=>q.q)).size,9100);
assert.equal(questionIndex.size,questions.length);
const original=byId('0-1-1');
assert.equal(data.scores[original.id],'got');
assert.equal(data.saved[0],original.id);
assert.equal(pvLayouts.length,100);
assert.equal(pvLists[1].length,54);
assert.equal(pvLists[2].length,60);
assert.equal(new Set(pvLists.flat().map(r=>r.id)).size,214);
assert.equal(new Set(pvLayouts.flatMap(r=>r.options.map(o=>o.svg(false)))).size,400);
assert.equal(pvLayouts[0].options[0].fail,false);
assert.equal(pvLayouts[0].options[1].fail,true);
assert.deepEqual(pvLayouts[0].twist.answer,[0,1,3]);
assert.equal(pvLayouts[7].options.some(o=>o.fail),false);
for(const row of pvLayouts){
 assert.equal(row.options.length,4);
 assert(row.twist.ask&&row.twist.reason);
 assert(row.options.some((o,j)=>o.fail!==row.twist.answer.includes(j)),row.id);
 for(const o of row.options){
  assert.equal(typeof o.fail,'boolean');assert(o.why&&(!o.fail||o.fix));
  assert(!o.svg(false).includes('#ff557c'));assert.equal(o.svg(true).includes('#ff557c'),o.fail);
  assert(!/NaN|undefined|width="-|height="-/.test(o.svg(true)));
 }
 for(let n=0;n<16;n++){
  const picks=[0,1,2,3].filter(x=>n&(1<<x));
  assert.equal(pvGrade(row,{picks}),row.options.every((o,j)=>o.fail===picks.includes(j)));
 }
}
for(const a of ruleLanguages)for(const b of ruleLanguages.filter(l=>l!==a)){
 const rows=pvLists[1].filter(r=>r.from===a&&r.to===b);
 assert.equal(rows.filter(r=>r.facts).length,4);assert.equal(rows.filter(r=>r.lines).length,5);
 for(const r of rows){assert(r.task);assert.equal(r.task.from,a);assert.equal(r.task.lang,b)}
}
for(const r of pvLists.flat().filter(r=>r.lines)){
 const t=r.task,fail=pvIssue(t);
 assert(fail>=0);assert.equal(checkCode(t,t.starter)[fail].actual,pvTrace(t,fail).actual);
 assert(checkCode(t,t.solution).every(r=>r.ok));
 assert(r.errors.length&&pvGrade(r,{picks:r.errors}));
 assert(!pvGrade(r,{picks:[]}));
}
for(let role=0;role<4;role++){
 data.mode=role;page='lab';
 assert.equal(bank().filter(q=>!q.kit).length,[2350,2500,2400,1850][role]);
 for(const lang of ruleLanguages){
  const rows=bank().filter(q=>q.deck?.lang===lang);
  assert.equal(rows.length,[100,150,150,50][role]);
  assert.equal(rows.filter(q=>q.deck.origin).length,[12,18,14,6][role]);
  for(const q of rows){
   assert(q.deck.t&&q.sub===pvName(lang)&&q.mode===role);
   assert.equal(byId(q.id),q);assert.equal(makeTurns(q).length,5);
   assert.equal(new Set(angles(q).map(a=>a.p)).size,8,q.id);
   assert(angles(q).every(a=>a.a&&a.p&&a.label));
   assert.equal(guideContent(q).length,5);assert(!answerGuide(q).includes('undefined'));
  }
 }
 const store=pvStore();assert.equal(Object.keys(store.work).length,0);
 for(let tab=0;tab<4;tab++){
  store.tab=tab;assert(!labPage().includes('undefined'));
  if(tab===3)continue;
  for(let i=0;i<pvLists[tab].length;i++){
   store.pos[tab]=i;
   const {item:r,state:s}=pvInfo();
   s.draft='<script>no</script>';s.revealed=false;
   const pre=pvBody(r,s,tab);
   assert(!pre.includes('undefined')&&!pre.includes('<script>')&&!pre.includes('Counterexample</b>')&&!pre.includes('Acceptance evidence</b>'));
   s.picks=r.errors||r.options?.flatMap((o,j)=>o.fail?[j]:[])||[];
   s.pass=r.facts?true:pvGrade(r,s);assert(s.pass);s.revealed=true;
   const post=pvBody(r,s,tab);
   assert(!post.includes('undefined')&&!post.includes('<script>'));
   if(tab===0){s.second=r.twist.answer;s.answered=true;assert(pvTwist(r,s).includes('Correct'))}
  }
  assert.equal(pvInfo().done.length,pvLists[tab].length);
 }
}
save();
const snapshot=JSON.parse(getSaved());
assert.equal(snapshot.scores['0-1-1'],'got');
for(const r of [0,1,2,3])assert.equal(Object.keys(snapshot.studio[r].lab.work).length,214);
console.log('V21 verified. 7,500 unique openings, 400 drawings, 1,600 marker selections, 100 changed conditions, 54 migrations, 60 reviews and four separate histories.');
`,env);
