const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+`
libraryView=true; // Run the original full-catalog and saved-progress checks.
assert(data.saved.includes('0-1-1'));assert.equal(data.scores['0-1-1'],'got');
specialty.forEach((group,t)=>group.forEach(sub=>assert.equal(subjectNotes[t].get(sub).sub,sub)));
let out;
show=s=>{out=s};render=()=>{};paintDesk=()=>{};
assert.equal(legacyCode40.length,1450);assert.equal(codingTasks.length,3000);assert.equal(new Set(caseCode.slice(0,24)).size,24);
for(let m=0;m<4;m++){
 data.mode=m;
 assert.equal(Object.keys(desk().cases).length,0);
 for(let q of bank()){
  const cards=guideContent(q);
  assert.equal(cards.length,5);
  for(const [name,items] of cards)for(const [head,body] of items)assert(head&&body&&body.length>1,q.id+' '+name);
  assert.equal(cards[4][1].length,8);
  assert(!answerGuide(q).includes('undefined'));
 }
 for(let i=0;i<5;i++){displayGuide(bank()[0].id,i);assert(!out.includes('undefined'))}
 for(const [i,c] of incidents.entries()){
  desk().caseAt=i;const s=caseState();
  assert(!casePage().includes('undefined'));assert(codingTasks[caseCode[i]]);
  for(let f=0;f<c.files.length;f++){s.file=f;assert(fileBlock(c,s).includes(html(c.files[f].name)))}
  s.draft='<script>private</script>';s.choice=c.correct;
  assert(!casePage().includes(s.draft));assert(casePage().includes('Correct diagnosis'));
  assert.equal(caseCross(c,i).length,8);
  s.choice=(c.correct+1)%4;assert(casePage().includes('Review diagnosis'));
 }
 assert.equal(incidents.length,150);assert.equal(panelBank.length,30);assert.equal(assignments.length,100);assert(!projectPage().includes('undefined'));
 for(const [i,t] of codingTasks.entries()){
  desk().codeAt=i;const s=codeState();assert(codePage().includes(html(t.title)));
  if(t.lang==='Regex')continue;const success=t.tests.length+' / '+t.tests.length+' tests passed';s.tried=true;assert(!editorResults(t,s).includes(success),t.title);
  s.source=t.solution;assert(editorResults(t,s).includes(success),t.title);
 }
 page='defense';
 defense.text='Built an LVS parser for my privateClaim123\\n<secret> reduced runtime by 20%';
 defense.list=planBullets(defense.text);
 assert.equal(defense.list[0].index,2);assert.equal(defense.list[1].index,8);assert(!claimList().includes('<secret>'));
 for(let i=0;i<panelBank.length;i++){
  beginPanel(i,0);
  for(let j=0;j<15;j++){
   const current=defense.current,item=current.items[current.turn];
   item.draft='privateClaim456';item.checks[0]=true;
   assert(!defensePage().includes('undefined'));advancePanel();
  }
  assert(defensePage().includes('5 / 15 points'));
  assert.equal(desk().panels[i].count,5);
 }
 assert(!getSaved().includes('privateClaim'));go('home');
 assert.equal(defense.text,'');assert.equal(defense.current,null);
}
console.log('All 7,644 guides, 150 cases, 3000 editor screens and 30 five-round defense panels validated across four modes. Resume text excluded from storage.');
`,env);
