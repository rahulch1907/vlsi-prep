'use strict';
const layoutPen=(()=>{
 const ink={M1:'#6baeff',M2:'#bd9bff',VIA:'#ffdc85',GATE:'#ff928a',ACTIVE:'#5be0b5',WELL:'#66daea',WARN:'#ff638a'};
 const rect=(k,x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1.5" stroke="'+ink[k]+'" stroke-width="2" fill="'+ink[k]+'" fill-opacity=".28"/>';
 const text=(x,y,s,c='#f3f6ff',size=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="Inter,sans-serif" font-size="'+size+'" stroke="#0b1221" paint-order="stroke" stroke-width="3.4" stroke-linejoin="round">'+html(s)+'</text>';
 const path=(d,color='#d4e0f7')=>'<path d="'+d+'" stroke="'+color+'" fill="none" stroke-width="1.6" stroke-linejoin="round"/>';
 const via=(x,y,w)=>rect('VIA',x,y,w,w)+path('M'+x+' '+y+'l'+w+' '+w+'m0 -'+w+'l-'+w+' '+w,ink.VIA);
 const dim=(l,r,y,s)=>path('M'+l+' '+y+'H'+r+'m0 -5v10M'+l+' '+(y-5)+'v10')+text((l+r)/2,y-8,s);
 return {rect,text,path,via,dim,repeat:(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')};
})();
const pairLayouts=[...maskAssets(layoutPen),...networkAssets(layoutPen)];
const workshopTracks={
 6:{title:'Two-control edits',get rows(){return pairRows()},ico:'layout',tone:'cyan'},
 7:{title:'Multi-fault cases',get rows(){return faultRows()},ico:'shield',tone:'orange'},
 8:{title:'Deck projects',get rows(){return suiteRows()},ico:'terminal',tone:'mint'}
};
function workshopRows(){
 return Object.entries(workshopTracks).map(([tab,t])=>({...t,tab,done:Object.values(desk().advanced?.[tab]?.work||{}).map(s=>s.pass)}));
}
function workshopLinks(){
 return workshopRows().map(t=>action('pvStart',tile(t.ico,t.tone)+'<span><b>'+t.title+'</b><small>'+t.done.filter(Boolean).length+' / '+t.rows.length+' passed · '+t.done.filter(x=>x===false).length+' to review</small></span>','pv-link',t.tab)).join('');
}
function workshopLaunch(tab,sub){
 const t=workshopTracks[tab];
 return action('pvStart',tile(t.ico,t.tone,22)+'<span><b>'+t.title+'</b><small>'+sub+'</small></span>','card pv-launch',tab);
}
function workshopInfo(tab=pvStore().tab){
 const {rows}=workshopTracks[tab],deck=tab===8;
 const books=desk().advanced??={};
 const track=books[tab]??={at:0,filter:deck?'SVRF':'All',work:{}};
 const indices=rows.flatMap((r,i)=>track.filter==='All'||(deck?r.lang:r.area)===track.filter?[i]:[]);
 const n=indices.includes(track.at)?track.at:indices[0],r=rows[n],s=track.work[n]??={};
 const misses=indices.filter(i=>track.work[i]?.pass===false);
 return {tab,rows,track,indices,n,r,s,misses};
}
const wsTitle=r=>(r.p||r).area+' · '+(r.p||r).title;
function workshopPage(tab){
 const {s,r,track,indices,n,rows,misses}=workshopInfo(tab),deck=tab===8;
 const topics=deck?deckDialects.map(l=>[l,deckBrand[l]]):['All','DRC','LVS','ERC','Extraction'].map(k=>[k,k]);
 const done=indices.filter(i=>track.work[i]?.pass).length;
 const options=indices.map(i=>[i,wsTitle(rows[i])+(track.work[i]?.pass?'  ✓':track.work[i]?.pass===false?'  · Review':'')]);
 const label=deck?'Project brief':'Interview case';
 return '<div class="workshop"><div class="fd-nav">'+optionStrip('wsFilter',topics,track.filter,deck?'Rule format':'Area')+
  '<span class="desk-caption">'+done+' / '+indices.length+' passed</span>'+action('wsMiss','Review missed · '+misses.length,'text-btn','',misses.length?'':'disabled')+'</div>'+
  '<div class="desk-picker"><label>'+label+selectBox('wsPick',options,n,label)+'</label>'+
  action('wsJump',icon('shuffle',16)+'Shuffle','btn secondary small','mix')+action('wsJump',deck?'Next project':'Next case','btn secondary small','next')+'</div>'+
  (tab===6?pairPage(r,s):tab===7?faultPage(r,s,n):suitePage(r,s))+
  '<p class="hint pv-note">Synthetic practice · '+(deck?'Local training syntax and one-dimensional fixtures. No vendor engine runs here.':'Only the stated constraints apply.')+' Progress stays in this browser for '+roles[data.mode]+'.</p></div>';
}
function workshopJump(value){
 const {indices,track,n}=workshopInfo(),at=indices.indexOf(n);
 track.at=value==='next'?indices[(at+1)%indices.length]:value==='mix'?indices[(at+1+Math.floor(Math.random()*(indices.length-1)))%indices.length]:+value;
 pvPaint(true);
}
function wsRedraw(target,focus=false){
 pvPaint();
 const el=target&&$(target);
 if(el){
  if(focus)el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});springs.enter(el);
 }
}
function wsNotes(s,label='Defend your answer'){
 return fold(label,'<label class="desk-field">'+html(trackPrompt())+'<textarea id="wsDraft" rows="4" maxlength="1600" placeholder="Optional practice notes">'+html(s.draft)+'</textarea></label><small class="desk-caption">Self-assessed · saved locally</small>',!!s.draft);
}
function wsOptions(op,labels,selected,seed,skip=[]){
 const list=labels.map((label,i)=>({label,i})).filter(o=>!skip.includes(o.i));
 let weight=(seed+359)*859;
 for(let i=list.length-1;i>0;i--){
  weight=(Math.imul(weight,1664525)+1013904223)>>>0;
  const k=(weight>>>10)%(i+1);[list[i],list[k]]=[list[k],list[i]];
 }
 return '<div class="answers fd-options">'+list.map(({label,i},k)=>action(op,'<b>'+String.fromCharCode(k+65)+'</b><span>'+html(label)+'</span>','choice',i,selected===null?'':'aria-pressed="'+(selected===i)+'"')).join('')+'</div>';
}
const wsReport=(ok,title,detail)=>'<section class="pv-result '+(ok?'good':'bad')+'" role="status">'+feedback64('Verification',title,ok?'Explain the evidence behind the result.':'Trace the first failing constraint and try again.')+'<p>'+html(detail)+'</p></section>';
const pairStart=r=>r.knobs.map(k=>k[4]);
const pairValid=(r,v)=>r.checks(...v).every(c=>c[1]);
const pairDistance=(r,v)=>pairCost(r,v);
function pairSolutions(r){
 let cost=Infinity,picks=[];
 const [a,b]=r.knobs;
 for(let x=a[2];x<=a[3];x++)for(let y=b[2];y<=b[3];y++){
  const v=[x,y],d=pairDistance(r,v);
  if(d>cost||!pairValid(r,v))continue;
  if(d<cost){picks=[];cost=d}
  picks.push(v);
 }
 return {cost,picks};
}
function pairGrade(r,values){
 const {cost,picks}=pairSolutions(r),legal=pairValid(r,values),spent=pairDistance(r,values);
 return {legal,spent,picks,cost,pass:legal&&spent===cost};
}
const pairFigure=(r,v)=>fieldSvg(r.draw(...v),r.title+' · '+r.knobs.map(([label,units],i)=>label+' '+v[i]+' '+units).join(', '));
function pairKnob(r,v,i){
 const [label,unit,lo,hi,start]=r.knobs[i];
 return '<div class="fd-knob"><div class="desk-top"><label for="pair'+i+'">'+html(label)+'</label><b id="pairVal'+i+'">'+v[i]+' '+unit+'</b></div><div class="fd-step">'+
  action('wsStep','−','btn secondary small',i+'|-1','aria-label="Decrease '+html(label)+'"')+
  '<input class="pair-range" id="pair'+i+'" type="range" min="'+lo+'" max="'+hi+'" value="'+v[i]+'">'+
  action('wsStep','+','btn secondary small',i+'|1','aria-label="Increase '+html(label)+'"')+'</div>'+
  '<div class="fd-ends"><span>'+lo+'</span><span>Start · '+start+'</span><span>'+hi+'</span></div></div>';
}
function pairChecks(r,v){
 return r.checks(...v).map(([line,ok])=>'<div class="fd-rule '+(ok?'good':'bad')+'"><b>'+(ok?'Pass':'Fail')+'</b>'+html(line)+'</div>').join('');
}
function pairPage(r,s){
 const v=s.xy??pairStart(r);
 let verdict='';
 if(s.tested){
  const result=pairGrade(r,v);
  const solutions=result.picks.map(w=>w.join(' / ')).join(' or ');
  verdict=wsReport(result.pass,result.pass?'Minimum repair':'Review the repair',result.pass?'All constraints pass in '+result.cost+' steps.':result.legal?'The layout passes. A repair with fewer steps exists.':'One or more constraints still fail. Keep working from this drawing.')+
   pairChecks(r,v)+fold('Minimum repair · compare',callout('Best values in control order · '+solutions,r.why)+'<b>Original</b>'+pairFigure(r,pairStart(r))+pairChecks(r,pairStart(r))+'<b>Minimum repair · '+result.cost+' steps</b>'+pairFigure(r,result.picks[0])+pairChecks(r,result.picks[0]),s.pass)+fold('Interviewer follow-up',callout(r.ask,r.answer));
 }
 return '<div class="desk-grid fd-grid"><section class="card desk-card">'+fieldTitle(r.title,'cyan',r.area)+'<p>'+html(r.brief)+'</p>'+
  '<div id="wsCanvas">'+pairFigure(r,v)+'</div><div class="fd-ends"><span id="pairCost">Edit cost · '+pairDistance(r,v)+' steps</span>'+ib('wsZoom','search','Enlarge layout')+'</div>'+
  pairKnob(r,v,0)+pairKnob(r,v,1)+'</section>'+
  '<section class="card desk-card">'+fieldTitle('Repair the layout','purple','Two controls')+'<p>'+html(r.rule)+'</p>'+
  '<p>'+html(pairInstruction(r))+'</p>'+
  '<div class="actions">'+action('wsTest','Check repair','btn primary')+action('wsReset','Reset values','btn secondary small')+'</div>'+
  '<div id="wsVerdict">'+verdict+(s.tested&&s.pass?action('wsJump','Continue','text-btn','next'):'')+'</div>'+wsNotes(s)+'</section></div>';
}
function movePair(i,value){
 const {r,s}=workshopInfo(),v=s.xy??=pairStart(r),[,unit,lo,hi]=r.knobs[i];
 v[i]=Math.max(lo,Math.min(hi,value));
 $('#pair'+i).value=v[i];$('#pairVal'+i).textContent=v[i]+' '+unit;
 $('#wsCanvas').innerHTML=pairFigure(r,v);
 $('#pairCost').textContent='Edit cost · '+pairDistance(r,v)+' steps';
 s.tested=false;$('#wsVerdict').innerHTML='';save();
}

function faultAction(op,i,r,s){
 const done=s.done??=[];
 function miss(msg){s.errors=(s.errors||0)+1;s.pass=false;s.warning=msg}
 delete s.warning;
 switch(op){
 case 'wsFile':s.file=i;break;
 case 'wsLine':s.line=[s.file||0,i];break;
 case 'wsCause':s.cause=i;break;
 case 'wsTrace':{
  const f=r.faults[s.cause];
  if(s.cause==null||!s.line){s.warning='Choose one hypothesis and pin its decisive evidence line.';return}
  if(!f){miss(r.decoys[s.cause-r.faults.length][1]);return}
  if(f.clue.join('.')!==s.line.join('.')){
   miss('That line does not pinpoint the cause you chose. Find the direct measurement, declaration or setting behind the symptom.');return
  }
  s.pending=s.cause;break;
 }
 case 'wsRepair':
  if(i!==s.pending){miss('That action does not resolve the confirmed cause. Compare the failing condition with the intended behavior.');return}
  done.push(i);
  for(const key of ['pending','cause','line'])delete s[key];
  break;
 case 'wsGate':
  if(done.length!==r.faults.length)return;
  if(i!==0){miss('This rerun leaves a failure mode untested. Account for every cause and verify the controls.');return}
  s.pass=true;break;
 }
}
function faultPage(r,s,n){
 const done=s.done||[],file=s.file??0,active=r.faults[s.pending],resolved=done.length===r.faults.length;
 const [filename,contents]=r.files[file];
 const origin=([f,l])=>r.files[f][0]+' · line '+l;
 const lines=contents.split('\n').map((text,j)=>{
  const isPin=s.line?.[0]===file&&s.line?.[1]===j+1;
  const used=done.some(i=>r.faults[i].clue.join('.')===[file,j+1].join('.'));
  return action('wsLine','<b>'+String(j+1).padStart(2,'0')+'</b><code>'+html(text)+'</code><span>'+(used?'✓':isPin?'●':'')+'</span>','pv-line'+(used?' good':''),j+1,'aria-pressed="'+isPin+'" '+(used||active||resolved?'disabled':''));
 }).join('');
 const log=done.map(i=>{
  const f=r.faults[i];
  return '<div class="ws-log"><small class="passed">'+html(origin(f.clue))+'</small><h3>'+html(f.cause)+'</h3><p>'+html(f.fix)+'</p>'+callout('Rerun finding',f.after)+fold('Why this evidence matters','<p>'+html(f.why)+'</p>')+'</div>';
 }).join('');
 let right;
 if(s.pass&&resolved){
  right=wsReport(true,'Release decision accepted',r.close[0])+
  callout('Evidence for closure',r.proof)+fold('Interviewer follow-up',callout(r.ask,r.answer))+
  '<p>Corrections during this attempt · '+(s.errors||0)+'</p><div class="actions">'+action('wsRetry','Retry case','btn secondary small')+action('wsJump','Continue','btn primary small','next')+'</div>';
 }else if(resolved){
  right='<h2>Choose the release check</h2><p>All local repairs were applied. Which rerun would you defend before closing this case?</p>'+wsOptions('wsGate',r.close,null,n*17+8);
 }else if(active){
  right=wsReport(true,'Evidence confirmed',active.why)+'<h2>Choose one repair</h2><p>Apply only the change that addresses this cause. The other issues stay open.</p>'+
   wsOptions('wsRepair',[...r.faults.map(f=>f.fix),'Suppress this comparison and keep the current inputs.'],null,n+17+s.pending);
 }else{
  right='<h2>Isolate one cause</h2><p>Pick a hypothesis and pin the line that directly supports it. You can fix the faults in any order.</p>'+
   wsOptions('wsCause',[...r.faults.map(f=>f.cause),...r.decoys.map(d=>d[0])],s.cause,n*7+13,done)+
   '<div class="ws-pin">'+(s.line?html(origin(s.line)):'No evidence pinned')+'</div>'+action('wsTrace','Check evidence','btn primary')+
   (s.errors?fold('Evidence hint','<p>Inspect '+html(r.files[r.faults.find((_,i)=>!done.includes(i)).clue[0]][0])+' for the first unresolved cause.</p>'):'');
 }
 return '<div class="desk-grid fd-grid"><section class="card desk-card">'+fieldTitle(r.title,'orange',r.area)+'<p>'+html(r.brief)+'</p>'+
  optionStrip('wsFile',r.files.map(([name],j)=>[j,name]),file,'Evidence files')+
  '<div id="wsFiles" class="pv-lines" aria-label="'+html(filename)+'">'+lines+'</div>'+
  '<small class="desk-caption">Original evidence · corrected lines are ticked</small>'+log+'</section>'+
  '<section class="card desk-card" id="wsDiagnosis"><div class="ws-info"><b>'+done.length+' / '+r.faults.length+' repaired</b><progress value="'+done.length+'" max="'+r.faults.length+'" aria-label="Faults repaired"></progress></div>'+
  (done.length&&!resolved&&!active?callout('Latest rerun · '+(r.faults.length-done.length)+' still open',r.faults[done.at(-1)].after):'')+
  right+'<div id="wsAlert">'+(s.warning?wsReport(false,'Review your choice',s.warning):'')+'</div>'+wsNotes(s,'Defend your diagnosis')+'</section></div>';
}
const suiteFiles=(p,s)=>p.starter.map((v,i)=>s.sources?.[i]??v);
function suitePackage(p,s){
 const files=suiteFiles(p,s),results=deckGrade(p,files);
 return {
  title:p.p.title,language:deckBrand[p.lang],scope:'Synthetic interview fixtures. Not a qualified deck.',
  brief:p.p.brief,instructions:p.instructions,layerMap:Object.fromEntries(p.names.map((n,i)=>[n,p.tags[i]])),
  bridges:p.bridge,files:Object.fromEntries(p.checks.map((name,i)=>[name,files[i]])),
  geometry:p.rows,connectivity:p.links,results,
  releaseReview:s.decision!=null?p.p.decisions[s.decision]:null,complete:!!s.pass&&results.ok,defense:s.draft||''
 };
}
function suiteDownload(p,s){
 const blob=new Blob([JSON.stringify(suitePackage(p,s),null,2)],{type:'application/json'});
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download='VLSI-Prep-'+p.lang+'-'+(p.index+1)+'-review.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
function suiteChange(p,s,i,source){
 const drafts=s.sources??={};
 if(source===p.starter[i])delete drafts[i];else drafts[i]=source;
 delete s.ran;delete s.decision;delete s.pass;
}
function suiteAction(op,i,p,s){
 const file=s.file||0;
 switch(op){
 case 'wsUnit':s.file=i;break;
 case 'wsRun':s.ran=true;if(!s.pass)s.pass=false;break;
 case 'wsRestore':case 'wsBlank':
  s.undo=[file,suiteFiles(p,s)[file]];suiteChange(p,s,file,op==='wsBlank'?'':p.starter[file]);break;
 case 'wsUndo':if(s.undo){s.file=s.undo[0];suiteChange(p,s,...s.undo);delete s.undo}break;
 case 'wsSign':if(s.ran&&deckGrade(p,suiteFiles(p,s)).ok){s.decision=i;s.pass=i===0}break;
 }
}
const suitePairs=values=>Object.entries(values).map(([label,val])=>label+' = '+val).join('\n');
function suiteResults(p,s,result){
 if(!result)return '<div class="ws-empty">Run the regression to compare your files with the expected outputs.</div>';
 const first=result.stage.findIndex(rows=>rows.some(a=>!a.ok));
 const rows=result.stage.map((tests,i)=>{
  const bad=tests.filter(t=>!t.ok);
  const head=p.checks[i]+' · '+(tests.length-bad.length)+' / '+tests.length;
  return fold(head,
   action('wsUnit','Edit '+p.checks[i],'text-btn',i)+
   tests.slice().sort((a,b)=>Number(a.ok)-Number(b.ok)).map(t=>
    '<div class="ws-check"><b class="'+(t.ok?'passed':'failed')+'">'+(t.ok?'Pass':'Fail')+'</b> '+html(t.name)+
    (Object.keys(t.input).length?codeText(suitePairs(t.input)):'')+
    '<div>Expected <code>'+html(t.want)+'</code></div><div>Observed <code>'+html(t.got)+'</code></div></div>').join(''),i===first);
 }).join('');
 const msg=result.ok?'All files passed the supplied fixtures. Choose the release check below.':'Start with '+p.checks[first]+'. Downstream checks use the output of your own files.';
 const decision=!result.ok?'':s.pass?wsReport(true,'Release decision accepted',p.p.proof)+callout('Your check',p.p.decisions[0])+
  action('wsJump','Continue','btn primary small','next'):
  '<h3>Release decision</h3><p>'+html(p.p.question)+'</p>'+wsOptions('wsSign',p.p.decisions,s.decision,p.index*11+deckDialects.indexOf(p.lang))+
  (s.decision!=null?wsReport(false,'Hold the release','That decision leaves a gap in coverage. Recheck the boundary and negative controls.'):'');
 return wsReport(result.ok,result.n+' / '+result.total+' checks passed',msg)+
  '<div id="wsDecision">'+decision+'</div>'+rows;
}
function suitePage(p,s){
 const i=s.file||0,files=suiteFiles(p,s),result=s.ran?deckGrade(p,files):null;
 const mapping=p.names.map((name,j)=>'<span><b>'+html(name)+'</b> '+p.tags[j]+'</span>').join('');
 const examples=p.rows.map(row=>row.name+'\n'+suitePairs(row.input)+'\nC = '+row.expected[0]+' · width '+row.expected[1]+' · '+p.checks[3].toLowerCase()+' '+row.expected[2]).join('\n\n');
 const connections=p.links.map(row=>row.name+'\n'+suitePairs(row.input)+'\nExpected '+row.expected).join('\n\n');
 const syntax=i===0?'NAME = layer/datatype\n// One binding per line':ruleLab.syntaxGuide({lang:p.lang,cat:i===4?'connect':i===1?'geom':'drc'});
 return (libraryView?button60('menu56','Rule-deck interviews'):strip60('project56','Develop, debug and defend','Implement this brief, then handle a spec change','terminal','mint',deckId56(p)))+'<div class="desk-grid ws-suite"><section class="card desk-card">'+fieldTitle(p.p.title,'mint',deckBrand[p.lang])+
  '<p>'+html(p.p.brief)+'</p><h3>Drawing map</h3><div class="ws-map">'+mapping+'</div>'+
  '<h3>Acceptance checks</h3><ol class="ws-rules"><li>'+html(p.instructions[2])+'</li><li>'+html(p.instructions[3])+'</li><li>'+html(p.instructions[4])+'</li></ol>'+
  codeText(p.bridge.map(([a,cut,b])=>a+' and '+b+' via '+cut).join('\n'))+
  '<p class="desk-caption">Use µm in the rules. Fixture spans are start:end in nm. Touching spans merge. A dash means empty. Each measurement receives the mapped inputs and your derived C. The connection test uses separate island labels.</p>'+
  fold('Geometry fixtures · '+p.rows.length,codeText(examples))+fold('Connectivity fixtures · '+p.links.length,codeText(connections))+
  fold('Interview handoff','<p>Explain which defects you found, which positive and negative controls exposed them and what a production qualification would still need. Export the files, results and notes as a single local JSON record.</p>')+
  wsNotes(s,'Write your handoff')+action('wsExport','Export project','btn secondary small')+'</section>'+
  '<section class="card desk-card">'+fieldTitle('Rule files','purple','Local simulator')+'<p>Repair five files, run the tests and defend the release. Start with the faulty draft or clear a file to write it from scratch.</p>'+
  '<div id="wsUnits">'+optionStrip('wsUnit',p.checks.map((name,j)=>[j,name+(result?(result.stage[j].every(t=>t.ok)?' ✓':' · Retry'):'')]),i,'Rule files')+'</div>'+
  '<label class="ws-editor">'+html(p.instructions[i])+'<textarea maxlength="2400" id="wsSource" rows="'+(i===4?7:5)+'" spellcheck="false" autocapitalize="off" autocorrect="off" wrap="off" aria-label="'+html(p.checks[i]+' source')+'">'+html(files[i])+'</textarea></label>'+
  '<div class="actions ws-buttons">'+action('wsRun','Run regression','btn primary small')+action('wsBlank','Clear file','text-btn')+action('wsRestore','Starter','text-btn')+(s.undo?action('wsUndo','Undo','text-btn'):'')+'</div>'+
  '<small class="desk-caption">Ctrl + Enter · Drafts save in this browser</small>'+
  fold('Supported syntax',codeText(syntax))+
  fold('Compare reference · '+p.checks[i],codeText(p.files[i])+'<p>Use this fragment in the practice simulator. Confirm commands against your installed tool before using a real deck.</p>')+
  '<div id="wsResults" aria-live="polite">'+suiteResults(p,s,result)+'</div></section></div>';
}


function workshopAction(el){
 const op=el.dataset.do;if(!op?.startsWith('ws'))return;
 const val=el.dataset.v,num=+val;
 if(op==='wsFromCode'){
  pvStore().tab=8;
  const {r,track}=workshopInfo();
  track.filter=val;track.at=suiteRows().findIndex(p=>p.index===r.index&&p.lang===val);
  save();go('lab');return;
 }
 const {s,r,n,rows,track,tab,misses}=workshopInfo();
 switch(op){
 case 'wsJump':workshopJump(val);return;
 case 'wsMiss':if(misses.length)workshopJump(misses.find(i=>i>n)??misses[0]);return;
 case 'wsFilter':
  track.filter=val;
  track.at=tab===8?rows.findIndex(o=>o.lang===val&&o.index===r.index):val==='All'?0:rows.findIndex(o=>o.area===val);
  pvPaint();return;
 case 'wsRetry':track.work[n]={draft:s.draft};pvPaint();return;
 case 'wsStep':{
  const [i,d]=val.split('|').map(Number);
  movePair(i,(s.xy||pairStart(r))[i]+d);return;
 }
 case 'wsReset':s.xy=pairStart(r);s.tested=false;pvPaint();return;
 case 'wsZoom':show(modalHead(html(r.title))+pairFigure(r,s.xy??pairStart(r))+'<p class="hint">'+html(r.rule)+'</p>','wide-library');return;
 case 'wsTest':
  s.tested=true;s.pass=pairGrade(r,s.xy??pairStart(r)).pass;wsRedraw('#wsVerdict .pv-result');return;
 case 'wsExport':suiteDownload(r,s);return;
 }
 if(tab===7){
  faultAction(op,num,r,s);
  if(op==='wsFile'||op==='wsLine'||op==='wsCause')wsRedraw('[data-do="'+op+'"][data-v="'+val+'"]',true);
  else wsRedraw(s.warning?'#wsAlert':'#wsDiagnosis .ws-info');
 }else if(tab===8){
  suiteAction(op,num,r,s);
  if(op==='wsRun')wsRedraw('#wsResults .pv-result');
  else if(op==='wsSign')wsRedraw('#wsDecision .pv-result');
  else wsRedraw('#wsSource',true);
 }
}
document.addEventListener('change',e=>{if(e.target.id==='wsPick')workshopJump(e.target.value)});
document.addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='pair0'||id==='pair1')movePair(+id.at(-1),+e.target.value);
 if(id==='wsDraft'){workshopInfo().s.draft=e.target.value;save()}
 if(id==='wsSource'){
  const {s,r}=workshopInfo(),i=s.file||0,ran=s.ran;
  suiteChange(r,s,i,e.target.value);
  if(ran){
   $('#wsUnits').innerHTML=optionStrip('wsUnit',r.checks.map((name,j)=>[j,name]),i,'Rule files');
   $('#wsResults').innerHTML=suiteResults(r,s,null);
   const {track,indices,rows,n,misses}=workshopInfo();
   const el=$('#wsPick'),opts=JSON.parse(el.dataset.list);
   const label=wsTitle(rows[n]);
   opts.find(([k])=>+k===n)[1]=label;el.dataset.list=JSON.stringify(opts);
   el.querySelector('span').textContent=label;el.setAttribute('aria-description',label);
   $('.workshop .fd-nav .desk-caption').textContent=indices.filter(i=>track.work[i]?.pass).length+' / '+indices.length+' passed';
   const btn=$('[data-do="wsMiss"]');btn.disabled=!misses.length;btn.textContent='Review missed · '+misses.length;
  }
  save();
 }
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='wsSource'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('[data-do="wsRun"]').click()}
});
