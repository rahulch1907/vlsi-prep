const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
let screen='';
show=s=>{screen=s;assert(!/(undefined|NaN|\[object Object\])/.test(s),s.slice(0,130))};
render=()=>{};refreshBehind=()=>{};
const results=[
 [20,60,440,60,60,20,'R1 in out 1Meg',2,-2,0.5],
 [5,10,20,24,15,27.73,'V1 in 0 AC 1',90,8,40],
 [20,7,30,14.4,120,115.13,'M1 d g s 0 ncore W=1u L=0.1u',0.48,0,0.4],
 [2,40,465,25,40,34.21,'.tran 1n 100n 0 100p',5,2,4]
];
assert.equal(questions.length,9244);
assert.equal(new Set(questions.map(q=>q.q.toLowerCase().trim())).size,9244);
assert.equal(questionIndex.size,9244);
assert.equal(new Set(subjectCases43.map(c=>c.story)).size,215);
assert.equal(new Set(subjectCases43.flatMap(c=>c.pairs.map(([p])=>p))).size,2150);
assert.equal(new Set(subjectCases43.map(c=>c.sub)).size,43);
for(let m=0;m<4;m++){
 data.mode=m;page='bank';focusBank35=false;data.job35=-1;
 assert.equal(topics().length,7);
 for(const term of ['Bode','I-V','C-V','Monte Carlo','fermi','MOSFET','drift','FinFET','GAA','GIDL','velocity saturation']){
  assert(findQuestions(bank(),term).some(q=>q.sc43),m+' search '+term);
 }
 assert.equal(siliconRows43(6).length,[300,350,300,150][m]);
 assert.equal(siliconRows43(2).length,[350,300,250,150][m]);
 assert.equal(bank().length,[2386,2536,2436,1886][m]);
 assert.equal(setLibrary[m].length,60);
 assert.equal(new Set(setLibrary[m].flatMap(s=>s.items.map(q=>q.id))).size,300);
 for(const t of [6,2]){
  const rows=siliconRows43(t);topicFilter=t;formatFilter='silicon';areaFilter='';
  assert.equal(filtered().length,rows.length);
  assert.equal(new Set(rows.map(q=>q.sub)).size,t===6?22:21);
  for(const q of rows){
   assert.equal(q,byId(q.id));assert.equal(q.mode,m);
   assert.equal(new Set(angles(q).map(x=>x.p)).size,8);
   assert(makeTurns(q).every(r=>r.every(x=>typeof x==='string'&&x.length)));
   assert(guideContent(q).every(([k,p])=>p.every(([v,a])=>v&&a)));
   assert(jobRows(7).includes(q));
   assert.equal(q.c.pairs[q.slot][1],q.a);
  }
  for(const sub of new Set(rows.map(q=>q.sub))){
   areaFilter=t+'·'+sub;
   const group=filtered();assert(group.length>=5);
   assert.equal(new Set(group.map(q=>q.family)).size,5);
  }
  areaFilter='';resetCards();assert(cardDeck.some(q=>q.sc43));
  const q=rows[0];openDive(q.id,true);assert.equal(diving.prompts.length,9);closeDive();
  displayGuide(q.id);assert(screen.includes('Adaptive interview'));begin42(q.id);assert(screen.includes('Adaptive interview'));
  action43({dataset:{do:'scMock',v:String(t)}});assert.equal(session.list.length,5);assert(session.list.every(q=>q.t===t&&q.sc43));session=null;
 }
 resetBrowser();topicFilter=-1;
 menu43();assert(screen.includes('0 / 10 challenges'));
 for(let i=0;i<10;i++){
   open43(i);const {p}=round43,good=String(results[m][i]);
   assert.equal(new Set([p.correct,p.wrong,p.other]).size,3);
   assert(!score43(p,'',p.correct).valid);
   assert(!score43(p,'bad',p.correct).passed);
   assert(!score43(p,good,p.other).passed);
   assert(score43(p,good,p.correct).passed,m+' '+i);
   $('#input43').value='<script>';if(i!==6)$('#input43').value='999';
   $('input[name="pick43"]:checked').value=p.wrong;
   judge43();assert(!screen.includes('<script>'));assert(!state43()[i].passed);
   open43(i);$('#input43').value=good;$('input[name="pick43"]:checked').value=p.correct;judge43();
   assert.equal(state43()[i].attempts,2);assert(state43()[i].passed);assert(screen.includes('Challenge passed'));
   action43({dataset:{do:'scDrill',v:exerciseList43[i][2]}});assert.equal(adaptive42.q.sub,subjects43[exerciseList43[i][2]]);
 }
 menu43();assert(screen.includes('10 / 10 challenges'));
}
console.log('V43 verified · 7,644 openings, 2,150 distinct new prompts across 215 scenarios, 43 subjects, 40 graded challenges and 240 fixed sets.');
`,env);

