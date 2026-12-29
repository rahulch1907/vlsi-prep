const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.setInterval=()=>null;
vm.runInNewContext(scripts+String.raw`
let markup='',combinations=0;
const nodes={};
function stub(){return {value:'',textContent:'',innerHTML:'',contains(){return false},querySelector:()=>({focus(){}}),focus(){}}}
document.querySelector=str=>nodes[str]??=stub();
render=()=>{};show=s=>{markup=s};refreshBehind=()=>{};
const act=(op,v='')=>panelAction35({dataset:{do:'p35'+op,v:String(v)}});
const unique=new Set();
for(const item of [...firmPanels,...targetJobs.flatMap(t=>t.cases)]){
 assert(item.change&&item.story&&item.title);
 for(let i=0;i<16;i+=2){
  assert(item.turns[i+1]);assert(!unique.has(item.turns[i]));unique.add(item.turns[i]);
 }
}
assert.equal(unique.size,960);
const previous=companyPool(0,0).all.slice();
for(let m=0;m<4;m++){
 data.mode=m;page='coach';coachView=4;
 const views=new Set();
 for(let j=0;j<12;j++){
  data.job35=j;
  const rows=jobRows();
  assert(rows.length>60);
  for(const r of targetJobs[j].topics)assert(rows.some(q=>q.sub===r),r);
  assert(rows.every(q=>q.mode===m&&targetJobs[j].topics.includes(q.sub)));
  const signature=rows.map(q=>q.id).join('|');
  assert(!views.has(signature));views.add(signature);
  assert(mockPool('rapid').every(q=>rows.includes(q)));
  page='mock';
  for(const [t] of focusTopics35()){
   topicFilter=t;
   const mixed=mixedRows35(5);
   assert.equal(new Set(mixed).size,5);
   assert(mixed.every(q=>rows.includes(q)&&(t===-1||q.t===t)&&!q.key));
  }
  topicFilter=-1;page='bank';focusBank35=true;
  assert.deepEqual(filtered().map(q=>q.id),rows.map(q=>q.id));
  assert(catalog().includes(targetJobs[j].name));assert(rows.includes(nextDrill(rows)));
  page='coach';focusBank35=false;coachView=4;
  assert(coachPage().includes('Start pressure round'));
  for(const variant of [0,1]){
   panelSettings().variants[j]=variant;
   for(let f=0;f<96;f++){
    coachState().firm=f;
    const cfg=buildPanel35(),items=panelItems(cfg);
    assert.equal(cfg.ids.length,4);
    assert.notEqual(cfg.ids[1],cfg.ids[3]);
    assert(companyPool(f).tech.includes(cfg.ids[1]));
    assert(rows.includes(byId(cfg.ids[3])));
    assert.equal(items[0].ask,firmPanels[f].turns[4*m]);
    assert.equal(items[2].push,targetJobs[j].cases[variant].turns[4*m+2]);
    assert(items.every(t=>t.ask&&t.push&&t.guide&&t.reply&&t.ask!==t.push));
    combinations++;
   }
  }
 }
 assert.equal(panelLogs().length,0);
 const cfg=buildPanel35();
 launchPanel35(cfg);
 const then=panelRun.since,s=panelRun;
 assert(!markup.includes(html(s.items[0].change)));
 nodes['#p35Draft']=stub();nodes['#p35Draft'].value='<secret35>';
 tick35(then+29999);assert(!s.challenge);
 tick35(then+30000);assert(s.challenge);
 assert(nodes['#p35Update'].innerHTML.includes(html(s.items[0].change)));
 assert.equal(nodes['#p35Draft'].value,'<secret35>');
 tick35(then+74999);assert.equal(s.at,0);
 tick35(then+75000);assert.equal(s.at,1);assert.equal(s.notes[0],'<secret35>');
 tick35(then+300000);
 assert.equal(s.state,'review');assert(s.expired.every(Boolean));
 assert.deepEqual(s.times,[30,45,30,45,30,45,30,45]);
 assert(markup.includes('Suggested answer')&&markup.includes('&lt;secret35&gt;')&&!markup.includes('<secret35>'));
 act('Save');assert.equal(panelLogs().length,0);
 for(let i=0;i<8;i++)act('Mark',i+'|'+(i===7?0:1));
 act('Save');assert.equal(panelLogs().length,1);assert(!getSaved().includes('secret35'));
 const log=panelLogs()[0];
 act('Past',log.stamp);assert.equal(panelRun.state,'saved');assert(!markup.includes('secret35'));
 act('Retry',log.stamp);assert.equal(panelRun.items.length,1);assert.equal(panelRun.items[0].ask,s.items[3].ask);assert.equal(panelRun.items[0].kind,'Role follow-up');
 act('Repeat',log.stamp);assert.deepEqual(panelRun.items,s.items);
 panelRun=null;
}
data.mode=0;assert.deepEqual(companyPool(0,0).all,previous);
assert(data.saved.includes('0-1-1')&&data.scores['0-1-1']==='got');
panelSettings().pressure=false;coachState().firm=0;
launchPanel35(buildPanel35('role'));tick35(Date.now()+3600000);
assert(!panelRun.challenge);assert.equal(panelRun.items.length,2);
for(let i=0;i<2;i++){act('Push');assert(panelRun.challenge);act('Next')}
assert.equal(panelRun.state,'review');
data.firmExtras=[{name:'<fake>',group:'rf',custom:true,aliases:'',metric:'runtime',limit:40,units:'s',population:'test cells',title:'Measurement margin'}];
coachState().firm=10000;firmUI.advanced=true;coachView=2;
assert(!coachPage().includes('<fake>'));
act('Case');assert.equal(panelRun.items.length,1);assert(panelRun.items[0].change);act('Push');act('Next');
assert.equal(panelRun.state,'review');
changeTrack(2,true);assert(!coachPage().includes('Pressure rounds'));
assert.equal(combinations,9216);
console.log('V35 verified · '+combinations+' full configurations, 960 distinct openings and follow-ups, job filters, exact deadlines, saved reviews, retries, custom profiles, draft privacy and legacy progress.');
`,env);
