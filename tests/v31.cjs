const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`

render=()=>{};paintDesk=()=>{};show=()=>{};refreshBehind=()=>{};
const sets=new Map(),one=(tag,id)=>{
 if(!sets.has(tag))sets.set(tag,new Set());
 const s=sets.get(tag);assert(!s.has(id),tag+' repeats '+id);s.add(id);
};
const safe=(s,name)=>assert(!/undefined(?! for a zero denominator| cell\.)|NaN|<script>/.test(s),name);
assert.equal(libraryView,false);
data.studio[0]={...freshDesk(),caseAt:12,codeAt:1,code:{1:{source:'v30 code'}},cases:{12:{draft:'v30 note'}}};
for(let m=0;m<4;m++){
 data.mode=m;
 assert.equal(bank().length,[2386,2536,2436,1886][m]);
 for(const q of bank())one('opening',q.q);
 for(const q of kitRows[m]){
  assert.equal(angles(q).length,8);
  for(const o of angles(q))one('PDK response',o.p+o.a+o.context);
 }
 for(const section of prepPages){
  page=section;
  const view=({coach:coachPage,lab:labPage,debug:casePage,code:codePage,defense:defensePage,projects:projectPage,progress:progressPage})[section]();
  safe(view,section);
  assert(view.includes('aria-label="Career mode"')&&view.includes('Shared library'));
 }
 one('first assignment',roleProjects()[desk().projectAt].files[0].text);
 page='coach';
 for(coachView=0;coachView<4;coachView++)safe(coachPage(),'coach view');
 coachView=0;
 for(let i=0;i<8;i++){
  coachState().firm=i;
  for(let k=0;k<3;k++){
   coachState().format=k;
   const cfg=coachBuild('firm');assert.equal(cfg.keys.length,3+2*k);
   for(const key of cfg.keys){const o=coachResolve(key);assert(o.q&&o.a);if(o.base)assert.equal(o.base.mode,m)}
  }
  for(let j=0;j<3;j++)one('company',coachResolve('firm~'+i+'~'+j).q);
 }
 for(let i=0;i<16;i++){
  coachState().speech=i;
  for(const key of coachBuild('speech').keys)one('speaking',coachResolve(key).q);
 }
 page='lab';
 for(const [k,rows] of rolePV().entries()){
  pvStore().tab=k;
  for(const [pos,r] of rows.entries()){
   one('lab',r.id);pvStore().pos[k]=pos;assert.equal(pvInfo().item,r);
   safe(labPage(),r.id);
   if(r.task)assert(focusCode().includes(r.task));
   if(r.facts){
    const transfer=rows.find(t=>t.lines&&t.task===r.task);
    assert(transfer&&transfer.from===r.from&&transfer.to===r.to);
   }else{
    const picks=r.errors||r.options.flatMap((v,i)=>v.fail?[i]:[]);
    assert(pvGrade(r,{picks}));assert(!pvGrade(r,{picks:[...picks,999]}));
   }
  }
 }
 assert.equal(new Set(rolePV()[1].filter(r=>r.facts).map(pvRoute)).size,6);
 pvStore().tab=3;safe(labPage(),'rule bank');
 for(let tab=4;tab<=5;tab++){
  pvStore().tab=tab;
  const {rows,d}=fieldRound();
  for(const [i,r] of rows.entries()){
   d.pos=i;assert.equal(fieldRound().r,r);safe(labPage(),r.title);
   one('field',r.id||r.title);
   if(tab===4){
    const legal=[];for(let n=r.lo;n<=r.hi;n++)if(r.test(n).every(c=>c[1]))legal.push(n);
    const nearest=legal.reduce((a,b)=>Math.abs(a-r.start)<=Math.abs(b-r.start)?a:b);
    const target=[legal[0],nearest,legal[Math.floor((legal.length-1)/2)],nearest][m];
    const verdict=m===3?Math.abs(r.start-nearest)<=1+r.version%2:legal.includes(r.start);
    for(let n=r.lo;n<=r.hi;n++)for(const predict of [0,1])assert.equal(fieldGrade(true,r,{value:n,predict}),n===target&&predict===+verdict,r.id);
   }else assert(fieldGrade(false,r,{pick:r.correct,line:r.clue}));
  }
 }
 for(const tab of [6,7,8]){
  pvStore().tab=tab;
  const {rows,track}=workshopInfo();
  for(const [n,r] of rows.entries()){
   track.filter=tab===8?r.lang:r.area;track.at=n;
   assert.equal(workshopInfo().r,r);safe(labPage(),wsTitle(r));
   one('workshop',tab===8?r.lang+'-'+r.index:r.title);
   if(tab===6){
    const [a,b]=r.knobs;let best=Infinity;
    for(let x=a[2];x<=a[3];x++)for(let y=b[2];y<=b[3];y++){
     if(!pairValid(r,[x,y]))continue;
     const dx=Math.abs(x-a[4]),dy=Math.abs(y-b[4]);
     best=Math.min(best,[dx+dy,2*dx+dy,Math.max(dx,dy),dx+3*dy][m]);
    }
    assert.equal(pairSolutions(r).cost,best);
    const s=workshopInfo().s;s.tested=s.pass=true;s.xy=pairSolutions(r).picks[0];
    assert(pairGrade(r,s.xy).pass);safe(labPage(),r.title);
   }else if(tab===8)assert(deckGrade(r,r.files).ok);
  }
  if(tab!==8)for(const area of ['DRC','LVS','ERC','Extraction'])assert(rows.some(t=>t.area===area));
 }
 page='debug';
 for(const i of caseTrack()){
  caseOpen(i);const c=incidents[i];assert.equal(desk().caseAt,i);
  one('incident',c.title);one('diagnosis',caseQuestion(c)+' '+c.brief);
  safe(casePage(),c.title);assert(caseTrack().includes(pickCase(i)));assert(focusCode().includes(codingTasks[caseTask(i)]));
  caseState().choice=c.correct;
  assert(casePage().includes('Correct diagnosis'));assert.equal(caseCross(c,i).length,8);
 }
 page='code';
 assert.equal(selectionRows().length,focusCode().length);
 const daily=practiceDaily();assert.equal(daily.length,3);assert(daily.every(t=>focusCode().includes(t)));
 for(const l of langNames){
  assert(roleLang()[l].length>1);
  one('first code task',roleLang()[l][0].title);
 }
 for(const t of focusCode()){
  one('coding',t.brief);desk().codeAt=t.index;
  const item=testBrief(t);assert(item.choices[item.key]);
  assert.equal(new Set(item.choices).size,item.choices.length);
  safe(codePage(),t.title);
  assert(trackTestBody(t,{verdict:item.key}).includes('Correct'));
  assert(trackTestBody(t,{verdict:(item.key+1)%item.choices.length}).includes('Try again'));
 }
 page='projects';
 for(const [i,r] of roleProjects().entries()){
  one('assignment',r.brief);one('check',r.checks[0]);
  desk().projectAt=i;safe(projectPage(),r.title);
  const s=projectState();assert(!projectDone(s));s.draft='sample';s.reply='answer';s.checks.fill(true);assert(projectDone(s));
 }
 page='defense';
 for(const [i,p] of rolePanels().entries()){
  beginPanel(i);
  for(const t of p.turns){
   one('panel turn',t.q);one('panel probe',t.probe);
   for(let stage=0;stage<3;stage++){
    const current=defense.current,item=current.items[current.turn];
    item.draft='privateTestDraft';item.checks[0]=true;
    safe(defensePage(),t.q);advancePanel();
   }
  }
  assert.equal(desk().panels[i].count,5);
 }
 go('progress');safe(progressPage(),'progress');assert(!getSaved().includes('privateTestDraft'));
}
for(const [tag,total] of Object.entries({workshop:84,field:120,coding:3000,lab:214,incident:150,assignment:400}))assert.equal(sets.get(tag).size,total);
page='lab';pvStore().tab=8;workshopInfo().track.filter='PVL';
for(let m=0;m<4;m++){
 changeTrack(m,false);assert.equal(pvStore().tab,8);assert.equal(workshopInfo().r.lang,'PVL');
 one('deck by career',workshopInfo().r.index);
}
page='code';desk().codeAt=roleLang().RS[0].index;codeState().source='manager code';
changeTrack(0,false);assert.equal(codingTasks[desk().codeAt].lang,'RS');assert.equal(codeState().source,undefined);
changeTrack(0,true);assert.equal(focusCode().length,1450);assert.equal(data.studio[0].code[1].source,'v30 code');
assert.equal(caseState().draft,'v30 note');assert.equal(pairRows().length,32);
changeTrack(3,false);assert.equal(codeState().source,'manager code');
page='coach';coachView=3;coachState().speech=11;changeTrack(2,false);assert.equal(coachState().speech,11);
page='lab';pvStore().tab=7;workshopInfo().track.filter='Extraction';changeTrack(1,false);assert.equal(workshopInfo().r.area,'Extraction');
assert.equal(data.scores['0-1-1'],'got');
console.log('V31 passed',Array.from(sets,([tag,items])=>tag+' '+items.size).join(', '));
`,env);
