const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.setInterval=()=>null;
vm.runInNewContext(scripts+String.raw`

let markup='',configCount=0;
show=s=>{markup=s};refreshBehind=()=>{};render=()=>{};
page='coach';coachView=2;
const built=firmList();
assert.equal(built.length,96);
assert.equal(new Set(built.map(r=>r.name)).size,built.length);
const probeIds=new Set();
const firmSeen=new Map();
for(const p of built){
 assert(firmSectors[p.group],p.name);
 firmUI.query=p.name;assert(matchingFirms().some(hit=>hit.id===p.id),p.name);
}
for(const word of ['SVRF','ICV RS','Pvl','L&T','Nvidia','Qualcomm','TSMC','India','X-FAB']){
 firmUI.query=word;assert(matchingFirms().length,word);
}
firmUI.query='';
for(const key of Object.keys(firmSectors)){
 firmUI.sector=key;
 const group=matchingFirms();
 assert(group.length&&group.every(c=>c.group===key),key);
}
firmUI.sector='fab';coachState().firm=25;
assert(alignFirm());assert.equal(getFirm(coachState().firm).group,'fab');
firmUI.query='Tata Electronics';assert(alignFirm());assert.equal(firmName(coachState().firm),'Tata Electronics');
firmUI.query='Unlisted employer';assert(!alignFirm());assert(!firmSetup().includes('firmBegin'));
firmUI.query='';firmUI.sector='all';
for(let m=0;m<4;m++){
 data.mode=m;
 const s=coachState();
 assert(!coachCompanies().includes('undefined'));
 for(const {id,name} of built){
  s.firm=id;
  const pool=companyPool(id);
  assert.equal(pool.all.length,60);assert.equal(pool.cases.length,14);
  assert.equal(pool.soft.length,10);assert.equal(pool.drills.length,id<8?17:14);
  const items=pool.all.map(coachResolve);
  assert(items.every(t=>t.q&&t.a&&(!t.base||t.base.mode===m)));
  assert.equal(new Set(items.map(t=>t.q)).size,60,name);
  const ids=firmSeen.get(id)||new Set();
  for(const row of items){assert(!ids.has(row.q),name+' overlap '+row.q);ids.add(row.q)}
  firmSeen.set(id,ids);
  for(const q of pool.cases){assert(!probeIds.has(q.id));probeIds.add(q.id);assert(q.detail)}
  assert(firmSetup().includes(html(items[0].q)));
  for(const scope of ['mixed','drills','tech','soft']){
   firmUI.scope=scope;
   const allowed=companyScope(pool);
   for(let f=0;f<companyFormats.length;f++){
    if(companyFormats[f][1]>allowed.length)continue;
    s.format=f;
    const cfg=coachBuild('firm');
    assert.equal(cfg.keys.length,companyFormats[f][1]);assert.equal(cfg.minutes,companyFormats[f][2]);
    assert.equal(new Set(cfg.keys).size,cfg.keys.length);
    assert(cfg.keys.every(k=>allowed.includes(k)));
    configCount++;
   }
  }
  s.format=4;firmUI.scope='mixed';
  const seen=new Set();
  for(let trial=0;trial<3;trial++){
   const cfg=buildCompany();
   cfg.keys.forEach(key=>{assert(!seen.has(key));seen.add(key)});
   saveCompanyRatings({...cfg,reached:20,marks:cfg.keys.map((_,j)=>!!j)});
  }
  assert.equal(seen.size,60);assert.equal(companyProgress(id).missed.length,3);
  const retry=buildCompany(true);
  assert.equal(retry.keys.length,3);
  saveCompanyRatings({...retry,reached:3,marks:[true,true,true]});
  assert.equal(companyProgress(id).covered,60);assert.equal(buildCompany(true),null);
  delete s.firmRatings[id];
 }
 s.firm=95;s.format=1;
 coachBegin(coachBuild('firm'));
 assert(markup.includes('Case facts'));assert(!markup.includes('Suggested answer'));
 for(let j=0;j<5;j++)coachNext();
 assert(markup.includes('Suggested answer'));
 coachRun.marks.fill(true);coachRun.marks[1]=false;
 coachRun.answers[0]='privateDraft32';coachSave();
 assert(!getSaved().includes('privateDraft32'));
 assert.equal(companyProgress(95).missed.length,1);
 const old=s.logs[0];
 coachActionHandler({dataset:{do:'coachPast',v:String(old.id)}});
 assert(coachRun.past&&markup.includes('Suggested answer'));
 assert(coachTasks().some(t=>t.title==='Company mocks'&&t.bad===1));
 coachActionHandler({dataset:{do:'coachReplay'}});
 assert.deepEqual(coachRun.keys,old.keys);
 coachRun=null;
 assert.equal(companyProgress(94).seen,0);
}
assert.equal(probeIds.size,96*4*14);
data.mode=0;
const extra={name:'Example <firm>',group:'rf',custom:true,aliases:'',metric:'validation runtime',limit:40,units:'s',population:'test configurations',title:'Measurement margin'};
data.firmExtras=[extra];coachState().firm=10000;
assert(!coachCompanies().includes('<firm>'));assert(coachCompanies().includes('&lt;firm&gt;'));
assert.equal(companyPool(10000).all.length,60);
changeTrack(1,false);assert.equal(coachState().firm,10000);assert.equal(companyProgress(10000).seen,0);
changeTrack(1,true);assert(coachCompanies().includes('8 briefs'));
assert.equal(coachResolve('firm~0~0').q,interviewAssets.companies[0][4]);
changeTrack(1,false);assert.equal(coachResolve('firm~0~0').q,careerSets.coach[1].companies[0][4]);
console.log('V32 verified · 96 profiles, 4 careers, 60 prompts per profile and career, '+configCount+' format and mix combinations, 3 complete nonrepeating panels, saved sessions, custom profiles and legacy replay.');
`,env);
