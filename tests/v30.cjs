const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
let stored;
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>JSON.stringify({saved:['0-1-1'],scores:{'0-1-1':'got'}}),setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
libraryView=true; // Run the original full-catalog and saved-progress checks.

assert.equal(data.scores['0-1-1'],'got');
assert.equal(signoffRounds.length,96);
assert.equal(pairLayouts.length,32);
assert.equal(compoundCases.length,16);
assert.equal(deckProjects.length,36);
assert.equal(new Set([...pairLayouts,...signoffRounds].map(r=>r.title)).size,56);
let configurations=0,optima=0,badStages=0,checksDone=0,paths=0;
const okMarkup=markup=>assert(!/NaN|undefined|width="-|height="-|<script|<foreignObject|onerror=/.test(markup),markup.slice(0,100));
for(const area of ['DRC','LVS','ERC','Extraction']){
 assert.equal(pairLayouts.filter(r=>r.area===area).length,8);
 assert.equal(compoundCases.filter(r=>r.area===area).length,4);
}
for(const r of pairLayouts){
 const [a,b]=r.knobs,start=pairStart(r);
 const grid=[],sketches=new Set();
 for(let x=a[2];x<=a[3];x++)for(let y=b[2];y<=b[3];y++){
  const checks=r.checks(x,y);assert(checks.length>=2);
  assert(checks.every(([m,k])=>m&&typeof k==='boolean'));
  const code=pairFigure(r,[x,y]);okMarkup(code);sketches.add(code);
  grid.push({xy:[x,y],legal:checks.every(item=>item[1]),cost:Math.abs(x-start[0])+Math.abs(y-start[1])});
 }
 assert(!pairValid(r,start));assert(sketches.size>5);
 const best=Math.min(...grid.filter(o=>o.legal).map(o=>o.cost));
 assert(Number.isFinite(best));
 for(const point of grid){
  const correct=point.legal&&point.cost===best;
  assert.equal(pairGrade(r,point.xy).pass,correct);
  if(correct){assert(point.xy.every((x,i)=>x!==start[i]),r.title);optima++}
  configurations++;
 }
}
const orders=arr=>arr.length===1?[arr]:arr.flatMap(a=>orders(arr.filter(j=>a!==j)).map(t=>[a,...t]));
for(const [n,r] of compoundCases.entries()){
 for(const order of orders(r.faults.map((f,i)=>i))){
  const s={};
  for(const ix of order){
   const f=r.faults[ix];
   faultAction('wsFile',f.clue[0],r,s);faultAction('wsLine',f.clue[1],r,s);
   faultAction('wsCause',r.faults.length,r,s);faultAction('wsTrace',0,r,s);
   assert(s.warning&&!s.pass&&s.pending==null);
   faultAction('wsCause',ix,r,s);faultAction('wsLine',f.clue[1]===1?2:1,r,s);faultAction('wsTrace',0,r,s);
   assert(s.warning&&s.pending==null);
   faultAction('wsLine',f.clue[1],r,s);faultAction('wsTrace',0,r,s);
   assert.equal(s.pending,ix);okMarkup(faultPage(r,s,n));
   faultAction('wsRepair',r.faults.length,r,s);assert(s.warning&&!s.pass);
   faultAction('wsRepair',ix,r,s);assert(s.done.includes(ix)&&s.pending==null);okMarkup(faultPage(r,s,n));
  }
  assert.equal(s.done.length,r.faults.length);
  faultAction('wsGate',1,r,s);assert(!s.pass);
  faultAction('wsGate',0,r,s);assert(s.pass);okMarkup(faultPage(r,s,n));paths++;
 }
}
for(const p of deckProjects){
 const r=deckGrade(p,p.files);
 assert(r.ok,p.index);checksDone+=r.total;
 assert(!deckGrade(p,p.starter).ok);
 for(const [i,source] of p.starter.entries()){
  const draft=p.files.slice();draft[i]=source;
  assert(!deckGrade(p,draft).stage[i].every(x=>x.ok),p.index+' '+i);
  draft[i]='';assert(!deckGrade(p,draft).ok);badStages++;
 }
 const s={};
 p.files.forEach((v,i)=>suiteChange(p,s,i,v));suiteAction('wsRun',0,p,s);
 assert(!s.pass&&s.ran);
 suiteAction('wsSign',2,p,s);assert(!s.pass);
 suiteAction('wsSign',0,p,s);assert(s.pass&&suitePackage(p,s).complete);
 okMarkup(suitePage(p,s));
 suiteChange(p,s,1,'<script>invalid</script>');assert(!s.pass&&!s.ran);okMarkup(suitePage(p,s));
 suiteAction('wsRun',0,p,s);assert(!s.pass);okMarkup(suitePage(p,s));
}
for(let m=0;m<4;m++){
 data.mode=m;
 assert.equal(desk().advanced,undefined);
 for(let tab=6;tab<=8;tab++){
  pvStore().tab=tab;
  const {rows,track}=workshopInfo();
  for(const [n,r] of rows.entries()){
   if(tab===8)track.filter=r.lang;
   track.at=n;const ctx=workshopInfo();
   assert.equal(ctx.r,r);
   const s=ctx.s;assert(!s.pass);
   s.draft='<script>should be escaped</script>';okMarkup(labPage());
   if(tab===6){s.xy=pairSolutions(r).picks[0];s.pass=s.tested=true}
   if(tab===7){s.done=r.faults.map((_,i)=>i);s.pass=true}
   if(tab===8){s.file=2;s.ran=true;s.sources={...r.files};s.pass=true}
   okMarkup(labPage());
  }
 }
 assert.equal(coachTasks().find(t=>t.title==='Deck projects').n,36);
 assert(pvProgress().includes('32 / 32'));
}
save();assert.equal(JSON.parse(getSaved()).scores['0-1-1'],'got');
console.log('V30 verified · '+configurations+' paired configurations · '+optima+' optimal edits · '+paths+' repair orders · '+checksDone+' reference checks · '+badStages+' isolated faulty files detected · four careers');

`,env);
