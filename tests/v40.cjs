const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.setInterval=()=>null;
vm.runInNewContext(scripts+String.raw`
let screen40='',migrations=0,comparisons=0,tests38=0;
show=body=>{screen40=body};render=()=>{};refreshBehind=()=>{};
page='ready';libraryView=false;
function click40(op,value=''){hubAction40({dataset:{do:'h'+op,v:String(value)}})}
assert.equal(codingTasks.length,3000);
assert.equal(legacyCode40.length,1450);
for(const field of ['title','brief'])assert.equal(new Set(codingTasks.map(t=>t[field])).size,3000);
assert.equal(new Set(codingTasks.slice(1450).map(t=>t.solution)).size,1550);
const activeIDs=new Set();
for(let mode=0;mode<4;mode++){
 data.mode=mode;data.job35=-1;
 for(const row of focusCode()){assert(!activeIDs.has(row.index));activeIDs.add(row.index)}
 for(let i=0;i<4;i++){
  hubTab40=i;const out=readyPage40();assert(!/undefined|NaN|<script/i.test(out),out.slice(0,128));
 }
 hubTab40=1;
 for(let k=0;k<4;k++){
  room40().selected=k;
  const {r,s}=currentRoom40();
  assert.equal(r.length,15);
  assert(investigationsPage40().includes(html(r[5]))&&investigationsPage40().includes(html(r[6])));
  assert(investigationsPage40().includes(html(r[10])));
  assert.equal(incidentPlan40(r)[2],r[8]);assert.equal(incidentPlan40(r)[4],r[11]);assert(r[3]>r[4]);
  const answers=[];
  for(let mask=0;mask<64;mask++){
   const chosen=[0,1,2,3,4,5].filter(x=>mask&(1<<x));
   if(chosen.length===3&&inspect40(chosen).every(Boolean))answers.push(chosen);
  }
  assert.equal(answers.length,1);
  for(const a of [1,2,4])click40('Patch',a);
  click40('Rerun');assert(!s.pass);assert.deepEqual(s.report,[false,true,true]);
  click40('Patch',1);click40('Patch',0);click40('Rerun');assert(s.pass);
  assert(investigationsPage40().includes('Defend the fix'));
 }
 hubTab40=2;
 for(let which=0;which<3;which++)for(let route=0;route<6;route++){
  Object.assign(ports40(),{route,which,method:'port'});
  const {ref,p,s,files}=portView40();
  assert.notEqual(ref.lang,p.lang);
  const good=gradePort40(ref,p,p.files);assert(good.pass,p.p.title);comparisons+=good.result.total;
  assert(!gradePort40(ref,p,files).pass);
  for(let k=0;k<5;k++){
   const mutant=p.files.slice();mutant[k]=p.starter[k];
   assert(!gradePort40(ref,p,mutant).pass,p.p.title+' '+k);
  }
  s.files={...p.files};assert(runPort40().pass);
  assert(migrationPage40().includes('Defend the migration'));
  ports40().method='blank';assert(portView40().files.every(x=>!x));assert(!runPort40().pass);
  ports40().method='port';assert(portView40().s.pass);
  migrations++;
 }
 hubTab40=3;
 click40('Example');
 story40.claim='PrivateClaim40 <script> 22%';story40.takes[0]='PrivateAnswer40';
 assert(storyQuestions40()[3][1].includes('22%'));
 assert(!storyPage40().includes('<script>'));assert(storyPage40().includes('&lt;script&gt;'));
 for(let i=0;i<5;i++){click40('StoryCheck');click40('StoryMark',i%2)}
 assert.equal(story40.step,5);assert.equal(desk().speaking40.marks.length,5);
 assert(!getSaved().includes('PrivateClaim40')&&!getSaved().includes('PrivateAnswer40'));
 click40('StoryClear');assert(!story40.claim);
 hubTab40=0;
 for(let j=-1;j<12;j++){
  data.job35=j;click40('Assess');
  const s=assessment40;const rows=pool40();
  for(const score of [0,2,2,2,2,2]){
   const first=byId(s.ids.at(-1));assert(rows.includes(first));
   click40('Reveal');assert(screen40.includes('Suggested answer'));click40('Rate',score);
   if(!score)assert.equal(byId(s.ids.at(-1)).sub,first.sub);
  }
  assert.equal(new Set(s.ids).size,6);assert.equal(record40().history[0].percent,83);
  assert(screen40.includes('83%'));assert(revision40().some(q=>q.id===s.ids[0]));
  assert(overview40().includes('83%'));click40('Revise');assert.equal(assessment40.type,'revision');
  assert(assessment40.pool.every(q=>rows.includes(q)));
  assert(!record40().history.some(h=>h.ids.some(id=>byId(id).mode!==mode)));
 }
}
assert.equal(activeIDs.size,3000);
for(const t of codingTasks.slice(1450)){
 assert(t.added38&&t.tests.length>=5&&t.focus&&t.probe&&t.hint&&t.solution);
 const results=checkCode(t,t.solution);assert(results.every(v=>v.ok),t.title);
 assert(checkCode(t,t.starter).some(v=>!v.ok),t.title);tests38+=results.length;
}
assert.equal(migrations,72);
assert(data.saved.includes('0-1-1'));
console.log('V40 verified · 16 investigations, '+migrations+' migrations, '+comparisons+' comparisons, 360 isolated defects, 1,550 new exercises, '+tests38+' coding fixtures, four private rehearsals, 52 readiness profiles.');
`,env);
