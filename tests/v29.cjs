const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
libraryView=true; // Run the original full-catalog and saved-progress checks.

assert.equal(data.scores['0-1-1'],'got');
assert.equal(questions.length,9244);
const auditLegacy=new Set(),auditPrompts=new Set(),auditOpen=new Set();
const wording=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
for(const q of questions){
 const opening=wording(q.q);
 assert(!auditOpen.has(opening),q.id);auditOpen.add(opening);
 const near=new Set([opening]),a=angles(q);assert.equal(a.length,8,q.id);
 if(!q.sp75)for(const o of legacyAngles(q))auditLegacy.add(o.p.trim());
 for(const o of a){
  assert(o.label&&o.p&&o.a&&!/undefined/.test(o.p+o.a),q.id);
  const prompt=wording(o.p);
  assert(!near.has(prompt),q.id);near.add(prompt);auditPrompts.add(o.p.trim());
 }
 const guide=guideContent(q);
 assert.equal(guide[4][1].length,8);
 assert(!JSON.stringify(guide).includes('undefined'),q.id);
}
assert.equal(auditLegacy.size,9255);assert(auditPrompts.size>=14500);
assert(specialty.flat().every((sub,i)=>sub===extraProbes[i].sub));
console.log('Audit',auditOpen.size,'unique openings,',auditOpen.size*8,'follow-up slots,',auditLegacy.size,'→',auditPrompts.size,'distinct follow-up strings.');
let screen29='';
show=(x)=>screen29=x;
const prior=questions.find(q=>q.c&&q.mode===0);
data.dives[prior.id]={marks:'+++......',draft:'test draft'};
openDive(prior.id);
assert.equal(diving.prompts[4].p,legacyAngles(prior)[3].p);assert.equal(diving.state.draft,'test draft');
openDive(prior.id,true);assert.equal(diving.prompts[4].p,angles(prior)[3].p);assert.equal(diving.state.version,29);
assert.equal(signoffRounds.length,96);
assert.equal(new Set(signoffRounds.map(r=>r.id)).size,96);
assert.equal(new Set(signoffRounds.map(r=>r.title)).size,24);
assert.equal(new Set(signoffRounds.map(r=>r.title+r.rule)).size,96);
let steps=0;
for(const area of ['DRC','LVS','ERC','Extraction'])assert.equal(signoffRounds.filter(r=>r.area===area).length,24);
for(const r of signoffRounds){
 const valid=[];
 for(let n=r.lo;n<=r.hi;n++){
  const pass=r.test(n).every(([,pass])=>pass);
  assert.equal(pass,n>=r.low&&n<=r.high,r.id);
  if(pass)valid.push(n);
  for(const predict of [0,1])assert.equal(fieldGrade(true,r,{predict,value:n}),n===r.best&&!!predict===(r.start===r.best));
  const sketch=editSvg(r,n);
  assert(!/NaN|undefined|width="-|height="-/.test(sketch),r.id);steps++;
 }
 assert(valid.length);assert.equal(r.best,valid.sort((a,b)=>Math.abs(a-r.start)-Math.abs(b-r.start))[0]);
}
assert.equal(visualCases.length,24);assert.equal(new Set(visualCases.flatMap(r=>[r.layout,r.schematic])).size,48);
let evidenceCombos=0;
for(const r of visualCases){
 let n=0;
 for(let pick=0;pick<r.choices.length;pick++){
  for(let line=1;line<=r.report.split('\n').length;line++){
   if(fieldGrade(false,r,{line,pick}))n++;
   evidenceCombos++;
  }
 }
 assert.equal(n,1);
}
for(const t of codingTasks){
 assert(!practiceHints(t).includes('undefined'));
 const miss=failedProbe(t,t.tests.map(()=>({actual:undefined,ok:false,error:'Stop'})));
 assert(miss.includes('Failed test'));assert(!miss.includes('undefined'));
}
for(let m=0;m<4;m++){
 data.mode=m;
 assert.equal(codePractice().runs.length,0);
 for(const tab of [4,5]){
  pvStore().tab=tab;
  const rows=tab===4?signoffRounds:visualCases;
  for(const [i,r] of rows.entries()){
   fieldState().pos=i;
   const current=fieldRound();assert.equal(current.r,r);
   assert(!current.s.checked);
   assert(!labPage().includes('undefined'),r.title);
   Object.assign(current.s,{checked:true,predict:0,pick:0,line:1,pass:false});
   const review=labPage();
   assert(review.includes('Needs review'));assert(!review.includes('undefined'),r.title);
  }
  assert.equal(fieldRound().missed.length,rows.length);
 }
 assert.equal(coachTasks().find(t=>t.title==='Signoff edits').bad,96);
 const t=codingTasks[0],today=dayKey();
 const daily=practiceDaily();assert.equal(new Set(daily).size,3);
 const s=codeState();s.source='saved';s.pass=true;
 recallBuffer={id:0,mode:m,draft:{pass:false}};
 const tmp=codeState();tmp.source='revision <test>';assert.notEqual(tmp,s);
 rememberRun(t,tmp.source,[{ok:false}],today,2100);
 assert.equal(dueTasks()[0],t);assert.equal(practiceMetrics().weak[0].miss,1);
 resetPractice();assert.equal(codeState().source,'saved');
 for(let tab=0;tab<5;tab++){practicePanel(tab);assert(!screen29.includes('undefined'));if(tab===2)assert(screen29.includes('&lt;test&gt;'))}
 rememberRun(t,t.solution,[{ok:true}],today,3500);assert.equal(dueTasks().length,0);
 let date=today,sch=codePractice().schedule[0];
 for(const size of [1,3,7,14,30,30]){
  assert.equal(sch.date,plusDays(date,size));
  assert.equal(nextReview(sch,true,date).date,sch.date);
  date=sch.date;sch=nextReview(sch,true,date);
 }
 assert.equal(nextReview(sch,false,date).date,date);
 assert.equal(plusDays('2028-02-28',2),'2028-03-01');
 assert.equal(practiceMetrics().weak.length,0);
 assert.equal(practiceDaily().map(x=>x.index).join(),daily.map(x=>x.index).join());
 for(let i=0;i<310;i++)rememberRun(t,String(i),[{ok:true}],today,3000);
 assert.equal(codePractice().runs.length,300);
 assert.equal(codePractice().runs.filter(r=>r.source!=null).length,50);
 assert.equal(codePractice().runs[0].source,'309');
}
console.log('V29 passed.',steps,'slider positions,',evidenceCombos,'diagnosis combinations, 4 independent careers, 3000 hint sets, review intervals, recalls and history limits.');

`,env);
