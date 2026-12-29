const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.setInterval=()=>null;
vm.runInNewContext(scripts+`
libraryView=true; // Run the original full-catalog and saved-progress checks.
let markup='';
show=s=>{markup=s;assert(!s.includes('undefined'))};
refreshBehind=()=>{};
assert.equal(questions.length,9244);
assert.equal(new Set(questions.map(q=>q.q)).size,9244);
assert.equal(questionIndex.size,9244);
assert.equal(coachStats().tested,1);
assert(coachOverview().includes('>1/7<'));
assert.equal(kitRows.flat().length,144);
for(let m=0;m<4;m++){
 data.mode=m;
 assert.equal(bank().length,[2386,2536,2436,1886][m]);
 assert.equal(bank().filter(q=>q.kit).length,36);
 assert.equal(new Set(bank().map(q=>q.id)).size,bank().length);
 const state=coachState();
 assert.equal(state.logs.length,0);
 for(let tab=0;tab<4;tab++){coachView=tab;assert(!coachPage().includes('undefined'))}
 for(let area=0;area<4;area++){
   assert.equal(coachPDKPick(area).length,9);
   state.area=area;assert(coachLifecycle().includes(kitAreas[area]));
 }
 for(const q of kitRows[m]){
  assert.equal(q.mode,m);assert.equal(byId(q.id),q);
  assert.equal(angles(q).length,8);
  assert.equal(new Set(angles(q).map(x=>x.p)).size,8);
  assert.equal(guideContent(q).length,5);assert.equal(makeTurns(q).length,5);
  assert(!answerGuide(q).includes('undefined'));
  assert(pressureQuestion(q).q!==q.q);assert(angles(q).every(x=>x.a&&x.p));
 }
 for(let firm=0;firm<8;firm++)for(let format=0;format<3;format++){
   state.firm=firm;state.format=format;
   const config=coachBuild('firm');
   assert.equal(config.keys.length,3+2*format);
   assert.equal(new Set(config.keys).size,config.keys.length);
   const turns=config.keys.map(coachResolve);
   assert(turns.every(t=>t.q&&t.a&&(!t.base||t.base.mode===m)));
   assert.equal(config.minutes,5*(format+1));
   coachBegin(config);
   assert(!markup.includes('Suggested answer'));
   for(const turn of turns)coachNext();
   assert(coachRun.review&&markup.includes('Suggested answer'));
 }
 coachRun.marks.fill(true);coachRun.marks[0]=false;coachSave();
 assert(coachTasks().some(t=>t.title==='Company mocks'&&t.bad>0));
 for(let speech=0;speech<16;speech++){
  state.speech=speech;const config=coachBuild('speech');
  assert.equal(config.keys.length,2);
  coachBegin(config);coachNext();coachNext();
  coachRun.answers[0]='<private>We basically wrote a parser.</private>';coachReview();
  assert(markup.includes('&lt;private&gt;')&&!markup.includes('<private>'));
  assert(markup.includes('filler words')&&markup.includes('personally'));
  coachRun.marks=[true,false,true];coachSave();
  assert(!getSaved().includes('wrote a parser'));
 }
 const test=coachBuild('base');
 assert.equal(new Set(test.keys.map(id=>byId(id).t)).size,7);
 coachBegin(test);
 for(let i=0;i<7;i++)coachNext();
 coachRun.marks=[true,false,true,true,true,false,true];coachSave();
 assert.equal(state.logs.length,18);
 assert.equal(coachStats().tested,7);
 assert(coachStats().miss.some(q=>q.id===test.keys[1]));
 assert(coachOverview().includes('Review gaps')&&coachOverview().includes('Last assessment'));
 assert(coachOverview().includes('of rated'));
 const attempt=state.logs[0];
 const oldScores=JSON.stringify(data.scores);
 coachBegin(test);coachRun.deadline=Date.now()-100;coachTick();
 assert(coachRun.expired&&coachRun.review);assert.equal(coachRun.reached,1);
 coachRun.marks[0]=true;coachSave();assert.equal(oldScores,JSON.stringify(data.scores));
 coachActionHandler({dataset:{do:'coachPast',v:String(attempt.id)}});assert(coachRun.past);
 assert(!markup.includes('wrote a parser'));
}
assert.equal(data.saved[0],'0-1-1');
assert.deepEqual(roles.map((_,m)=>data.studio[m].coach.logs.length),[19,19,19,19]);
console.log('V25 passed. 144 PDK openings, 96 company / format / role combinations, 64 speaking runs, seven-topic diagnostics, scored retries, timing, expiration and private drafts.');
`,env);
