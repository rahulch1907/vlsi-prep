const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){},contains:()=>false}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.change65=(id,value)=>events.change.filter(f=>String(f).includes(id)).forEach(f=>f({target:{id,value:String(value),dataset:{},closest:()=>null}}));
vm.runInNewContext(scripts+String.raw`
const links65=groups61.flatMap(x=>x[1]);
assert.equal(new Set(links65).size,23);
assert.deepEqual(groups61.map(x=>x[0]),['Home','Practice','Interviews','Intelligence','Personal']);
assert(Object.keys(nav).every(k=>links65.includes(k)));
assert.equal((navigation61().match(/data-do="section61"/g)||[]).length,5);
assert.equal((navigation61().match(/data-do="nav61"/g)||[]).length,23);
assert.equal(key,'vlsiprep.workspace.1');
assert.equal(cfg.theme,'Dark');assert.equal(cfg.glow,'Off');
const f65={scope:'all',query:'',tab:0,page:0};
load63(f65);
assert.equal(matches63(f65).list.length,23);
for(const [k,n] of Object.entries({q:9244,code:3000,company:96,case:150})){
 const rows=f65.rows.filter(r=>r.kind===k);
 assert.equal(rows.length,n);assert.equal(new Set(rows.map(r=>r.value)).size,n);
}
assert(!f65.rows.some(r=>!r.title||!r.subtitle||/undefined|\[object Object\]/.test(r.subtitle)));
assert(feedback64('Checked','5 / 5','<test>',true).includes('&lt;test&gt;'));
data.notes.push({id:300,mode:0,title:'<img onerror=alert()>',body:'Personal test phrase'});
const keep65=roleBanks[0][0].id;
data.saved.push(keep65);data.scores[keep65]='review';
const note65=finder63={scope:'current',query:'personal test phrase',tab:8,page:0};
load63(note65);const noteHtml65=searchResults();
assert(noteHtml65.includes('&lt;img'));assert(!noteHtml65.includes('<img'));assert(noteHtml65.includes('1 result'));
let view65='';
show=h=>{view65=h};
go=id=>{page=id};refreshBehind=()=>{};closeModal=()=>{finder63=null};
for(let m=0;m<4;m++){
 data.mode=m;data.job35=-1;libraryView=false;
 const f={scope:'current',query:'SVRF',tab:3,page:0};load63(f);
 assert(f.rows.every(r=>r.mode==null||r.mode===m));
 const found=matches63(f);
 assert(found.counts[3]>0&&found.counts[2]>0);
 assert(found.list.every(h=>f.rows[h.i].group===3));
 assert.equal(f.rows.filter(x=>x.kind==='q'&&x.group===2).length,roleBanks[m].length);
 for(const job of [-1,...targetJobs.map((_,i)=>i)]){
  page='bank';applyJob61(job);assert.equal(jobIndex(),job);
  assert.equal(bankRows().length,jobRows(job,m).length);assert.equal(focusBank35,job>=0);
  assert(target61().includes('id="job35"'));assert(home().includes('Final readiness'));
  assert(weak62().includes('Review queue'));assert(readiness62().includes('Role assessment'));
  assert(!coachPage().includes('id="job35"'));
  page='cards';resetCards();assert(cardDeck.length>0);
  assert(cardDeck.every(q=>q.mode===m&&!q.key&&(job<0||targetJobs[job].topics.includes(q.sub))));
 }
 data.job35=-1;
 for(const shared of [true,false]){
  const r=content63(m,shared);
  const open65=row=>{data.mode=(m+1)%4;libraryView=!shared;openResult63(row);assert.equal(data.mode,m);assert.equal(libraryView,shared)};
  for(const row of r.filter(x=>x.kind==='layout')){
   open65(row);const [tab,i]=row.value;assert.equal(pvStore().tab,tab);
   const selected=tab>=6?workshopInfo().r:tab>=4?fieldRound().r:pvInfo().item;
   assert.equal((selected.p||selected).title,row.title);
  }
  for(const [kind,field] of Object.entries({project:'projectAt',defense:'panelAt',code:'codeAt',case:'caseAt'})){
   const row=r.filter(x=>x.kind===kind).at(-1);open65(row);
   assert.equal(desk()[field],row.value);
  }
 }
 page='home';configure59(8,-1,2);assert(view65.includes('jobPanel61'));
 change65('jobPanel61',1);assert.equal(setup59.id,8);assert.equal(setup59.level,2);assert.equal(setup59.job,1);assert.equal(jobIndex(),1);
 change65('jobDaily61',2);assert.equal(jobIndex(),2);assert(view65.includes('jobDaily61'));assert(view65.includes(html(role49(2))));
 clear60();
}
f65.query='Synopsys';f65.tab=7;
const company65=f65.rows[matches63(f65).list[0].i];openResult63(company65);
assert.equal(active61(),'companies');assert.equal(coachState().firm,company65.value);
launch61('weakness');assert.equal(active61(),'weakness');launch61('ready');assert.equal(hubTab40,0);
data.mode=1;data.job35=5;
const q65=f65.rows.find(r=>r.kind==='q'&&r.mode===3);
openResult63(q65);assert.equal(data.mode,3);assert.equal(jobIndex(),5);assert.equal(session.list[0].id,q65.value);
const saved65=JSON.parse(getSaved());
assert.equal(saved65.scores[keep65],'review');assert(saved65.saved.includes(keep65));assert.equal(saved65.notes[0].id,300);
console.log('V65 verified · 23 destinations, 52 career and role combinations, all layout links, 9244 questions, 3000 exercises, 96 company profiles and existing data.');
`,env);
