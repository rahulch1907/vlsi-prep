'use strict';
// Only fixed catalog identifiers are logged. Never keep a transcription to infer a pattern.
const rules57=()=>[...flags42.map((r,i)=>[...r,counterGuides42[i]]),...pitfalls46,...misconceptions51];
function mark57(q,r){
 if(!q||q.mode!==data.mode||!r?.conflict||!r.warning)return;
 const i=rules57().findIndex(row=>row[1]===r.warning);if(i<0)return;
 const book=logbook60(),claims=book.claims??={},row=claims[q.id]??={};
 row[i]=(row[i]||0)+1;
}
// Second checks use changed facts, even when the same principle is tested.
const alternate57=[
 ['Both nets meet spacing. A pin label moved from OUT to NC on export. What would you compare before accepting the cell?','Compare extracted port names and their net membership to the source. A clean spacing result leaves that port assignment unresolved.'],
 ['A wrapper exits normally and three workers report completion. The plan requested four. How would you close the run?','Reconcile worker identities with the plan and hold the incomplete result. Rerun the missing worker and check its current output.'],
 ['Two reports each list eight devices. One swaps an nMOS for a pMOS. Which comparison catches it?','Group devices by model and terminal connectivity, then compare keyed instances. The unchanged total hides the substitution.'],
 ['A buffer still compares after its load doubles. Which evidence decides whether the output arrives on time?','Recompute delay with the changed load and input slew. Compare arrival against the required time for the specified corner.'],
 ['A ring has two separate paths between probes. You break one path. Must the net split?','The second conducting path can keep both probes connected. Trace the remaining route before predicting an open.'],
 ['A complete legal wire is routed to the wrong input. What discrepancy could survive the geometry checks?','The extracted pin groups can differ from the source. Compare net membership and trace the incorrect landing.'],
 ['Two cells have identical netlists. One has a much longer output route. Which comparison would expose the performance risk?','Compare extracted RC and delay under equivalent drive and load. The same connections can have different parasitics.'],
 ['A metal sliver touches two islands that were already joined elsewhere. Does the connected component count change?','The islands already belong to one component, so the count stays fixed. Check geometry independently.'],
 ['A voltage ramp ends and the measured current becomes a small constant. Can ideal capacitance alone explain that tail?','Once voltage is constant the capacitive current is zero. Check leakage and the measurement offset.'],
 ['A circuit has flat small-signal gain. A large sine wave develops a flat peak. How would you reproduce it?','Sweep amplitude in a transient run at the same bias. Compare the peak output with the available swing.'],
 ['All repeated trials used exactly the same random seed and inputs. What does that tell you about variation?','The repeated result shows repeatability for that input. Use independent samples and define a confidence bound for yield.'],
 ['An applied field points left in a uniform n-type bar. Which direction does the conventional electron drift current point?','Electron drift is to the right. The negative charge makes the conventional drift current point left.'],
 ['A second unity crossing appears after a load change. Can the first crossing alone close the stability review?','Inspect all crossings, feedback sign and open-loop poles. Assess the complete loop response before declaring stability.'],
 ['A deck changes the model reference temperature to emulate a hot operating point. What would you keep fixed?','Keep the nominal model data temperature as characterized. Set the intended operating temperature separately and compare bias.'],
 ['A CSV joins drawing and pin records by layer number 42. Both outputs show the same name. Which source fields would resolve the ambiguity?','Compare the stream layer and datatype pairs to the intended purposes. Flag collisions and preserve both fields before joining.'],
 ['A via array loses one of four cuts. Which problem could escape a clean connectivity check?','Remaining cuts can maintain connectivity. Check current density and redundancy separately under the applicable rules.'],
 ['Two extracted netlists compare for connectivity. The measured settling time changes after rerouting. What would you isolate?','Compare parasitic loads and route resistance under identical stimulus, then rerun the transient response.'],
 ['A unit step makes the output rise as a straight ramp. How would you measure the limiting slope?','Use a large-signal transient with specified load. Measure the slope over the limited interval and repeat at another amplitude.'],
 ['An nMOS has strong positive overdrive and drain bias above that overdrive in a long-channel example. What current would you expect?','The channel conducts in saturation. Check drain current against the bias and distinguish this from cutoff below threshold.'],
 ['A regression passed at room temperature and nominal supply. How would you test the claimed operating range?','Run the specified supply and temperature limits with appropriate process corners and compare each output to the acceptance limits.'],
 ['The expected violation is absent even on a known bad cell. What must you establish before investigating geometry?','Verify that the cell, intended check and mapped layers ran in this job. Check current completion records and the failing control.']
];

const probes57={
 claim:'Give a counterexample to your conclusion. What observation would reverse it?',
 number:'Check the dimensions and sign. What would change if a colleague used a different unit or reference?',
 proof:'Someone else must reproduce your result. What input, control and expected output should they use?',
 boundary:'Where does this answer stop being true? Change one assumption and predict the consequence.',
 why:'Explain the causal chain. Which intermediate observation would rule it out?',
 scope:'State the actual question in your own words and answer it in one sentence before adding a check.',
 skipped:'Name the smallest fact you can establish. Which missing fact would you request first?',
 communication:'Give a 30-second handoff. State the decision, one reason and one check.',
 role:'A colleague challenges your decision. Who must do what next, and what evidence would settle it?'
};
function patterns57(s=snapshot49()){
 const book=logbook60(s.mode),items=new Map(),catalog=rules57();
 for(const q of s.rows){
  const flags=s.records.get(q.id)?.flags||{},claims=book.claims?.[q.id]||{};
  function add(kind,n,rule){
   if(!n)return;
   const key=rule!=null?'concept-'+rule:q.sub+'|'+kind;
   const p=items.get(key)||{key,title:rule!=null?catalog[rule][1]:errors49[kind]+' · '+q.sub,kind,rule,count:0,qs:[]};
   p.count+=n;p.qs.push(q);items.set(key,p);
  }
  for(const [i,n] of Object.entries(claims))if(catalog[i])add('claim',n,+i);
  for(const [k,n] of Object.entries(flags))if(errors49[k])add(k,k==='claim'?Math.max(0,n-Object.values(claims).reduce((a,b)=>a+b,0)):n);
 }
 return Array.from(items.values(),p=>{
  const stored=book.memory[p.key],state=stored?.at===p.count?stored:{wins:0,ids:[],due:s.date,at:p.count};
  return {...p,state,retired:state.wins>=2,due:state.wins<2&&state.due<=s.date};
 }).sort((a,b)=>Number(a.retired)-Number(b.retired)||Number(b.due)-Number(a.due)||Number(b.count>1)-Number(a.count>1)||Number(b.rule!=null)-Number(a.rule!=null)||b.count-a.count);
}
function menu57(limit=10){
 const s=snapshot49(),list=patterns57(s),active=list.filter(p=>!p.retired);
 modal60('Interview memory',bar60('Across scenarios','mint')+
 '<h2>'+active.filter(p=>p.count>1).length+' recurring patterns · '+active.filter(p=>p.due).length+' due</h2>'+
 hint60('Patterns come from local review flags. Check the source question before treating one as a mistake. Pass both turns at 75 or better on two different scenarios, at least two days apart. A fresh miss reopens the pattern.')+
 (list.length?list.slice(0,limit).map(p=>box60('<div class="desk-top"><b>'+html(p.title)+'</b>'+chip60(p.retired?'Cleared':p.due?'Due now':displayDay(p.state.due),p.retired?'mint':'purple')+'</div>'+
 hint60(p.count+' flags across '+p.qs.length+' questions · '+p.state.wins+' / 2 transfer checks')+
 fold('Review the source',p.qs.slice(-3).map(q=>callout(q.q,q.a)).join(''))+
 (!p.retired?group60(button60('transfer57',p.due?'Try a different case':'Practise early',p.key,true)):'')
 )).join('')+(list.length>limit?button60('more57','Show more',limit+10):''):
 callout('No flags yet','Answer a question in the adaptive interview. A missed concept or a weak explanation will appear here.'))+
 group60(button60('train49','Practise '+html(queue49(s,1,true)[0].sub),queue49(s,1,true)[0].id)+foot60()));
}
function pick57(p,s){
 const source=p.qs.at(-1),excluded=new Set(p.qs.map(q=>q.id)),families=new Set(p.qs.map(q=>q.family).filter(Boolean));
 const pool=s.rows.filter(q=>!excluded.has(q.id)&&!p.state.ids.includes(q.id)&&q.q!==source.q);
 const rank=q=>Number(q.sub===source.sub)*12+Number(q.t===source.t)*4+Number(!families.has(q.family))*20+Number(!s.records.has(q.id))*2;
 return pool.sort((a,b)=>rank(b)-rank(a))[0];
}
function result57(p,id,pass,today=dayKey()){
 const m=logbook60().memory,st=p.state;
 if(!pass)return m[p.key]={wins:0,at:p.count,ids:[id],due:plusDays(today,1)};
 if(st.due>today||st.ids.includes(id))return st;
 return m[p.key]={wins:Math.min(2,st.wins+1),at:p.count,ids:[...st.ids,id].slice(-2),due:plusDays(today,2)};
}
function transfer57(key){
 const s=snapshot49(),p=patterns57(s).find(p=>p.key===key);if(!p||p.retired)return menu57();
 const q=pick57(p,s);if(!q)return toast('Choose a wider role to find a new scenario.');
 const rule=rules57()[p.rule],probe=p.state.ids.length&&rule?alternate57[p.rule]:rule?.slice(2),extra=probes57[p.kind]||'Name one change that would invalidate your answer. How would you catch it?';
 startRound60({title:'Transfer check',kind:'transfer',items:[
 {q,label:'New case · '+q.sub,ask:q.q,answer:q.a,personal:q.t===5},
 {label:errors49[p.kind],context:'Original case',facts:probe?'':q.q,ask:(probe?probe[0]:extra)+' '+decision60(),answer:(probe?probe[1]:q.a)+' '+reply60(),follow:!probe,personal:!probe&&q.t===5}],
 respond(round,j,v,r){
  if(j||!v||probe)return;
  const t=round.items[1];t.quote=v.slice(0,170);
  if(!probe&&r.counter){t.ask=r.counter+' '+extra;t.answer=(r.counterGuide||q.a)+' '+reply60()}
 },
 finish(round,mean){
  const ok=round.results.every(r=>r.total>=75&&!r.conflict),st=result57(p,q.id,ok);
  save60('transfer',q.id,mean,{pass:ok,due:p.due,complete:round.text.every(Boolean)});
  round.summary=callout(p.title,st.wins>=2?'Both transfer checks passed. This pattern is cleared.':(ok?(p.due?'Transfer passed.':'Early rehearsal. Progress stays the same.'):'Review the feedback before your next check.')+' Next check · '+displayDay(st.due)+'.');
 },links:()=>button60('menu57','Interview memory')});
}

