'use strict';
// Branches use the selected evidence and question IDs. Never store the quote.
let length47=5;
const expectations47=[
 'Name the first observable clue and explain what it means.',
 'Describe the exact check you would run and its expected output.',
 'Contrast two plausible explanations and give a test that separates them.',
 'Decide who should act, what would block release and how to contain the risk.'
];
const bridges47=[
 [/layer|map|stream|purpose|datatype/i,1,'LVS','The editor shows a via, but the streamed cell has an open. How would you distinguish a bad map from a missing connection?','Inspect the cut layer and datatype in the stream. Compare a known connected chain under the same extraction settings and trace the split in the netlist.'],
 [/drc|spacing|enclosure|width|grid|marker/i,4,'Scripting & Automation','A new run has the same number of markers. How would you automate a comparison that catches one moved marker?','Normalize units and hierarchy. Compare multisets of rule, cell path and coordinates. Test a deleted marker plus an added marker with an unchanged total.'],
 [/lvs|netlist|short|open|extract|connect/i,0,'Layer maps','A kit update changes the extracted netlist with no layout edits. What would separate a stream-map change from a deck change?','Freeze the top and layout. Compare streamed shapes under both maps, then run the same streamed input with both deck revisions. Trace the first differing layer or connection.'],
 [/bias|current|mos|threshold|transistor|drain|device/i,6,'DC sweeps & bias','How would you test the device assumption in a DC sweep before changing the model?','Use one device at the stated geometry, temperature and body bias. Vary a single terminal and compare the operating region and local current slope with the original result.'],
 [/noise|gain|load|settling|pole|capacitance|frequency|parasitic/i,3,'Layout parasitics','The schematic meets its target but the extracted circuit misses it. Which layout contribution would you test first?','Compare schematic, capacitance-only and full RC results using the same stimulus. Identify the changed node and remove one suspected load in a controlled copy.'],
 [/corner|model|temperature|sweep|spice|monte carlo/i,2,'Corners and temperature','Two corners exchange their delay ranking after a temperature change. What could explain it?','Mobility and threshold shift in competing directions. Sweep temperature at fixed supply and load, then compare drive current at the relevant bias at each corner.'],
 [/file|log|python|report|script|release|regression|runset|job/i,1,'Rule decks','An automated signoff job returns zero and produces an empty report. Which evidence would let you release it?','Check input identity, expected partitions, per-check completion and timestamps for the current run. Test with a deliberate violation and reject any incomplete run.'],
 [/team|manager|owner|deadline|customer|project|mentor/i,0,'Qualification','Two teams disagree about a kit release. What technical evidence would settle the decision?','Freeze the candidate and baseline versions. Select affected consumers, compare reference results and reproduce a failing control before requesting approval.'],
 [null,4,'Regression','How could an automated regression catch the same failure if the next report changes order?','Capture stable identifiers and units, compare keyed records and test reordered, missing and duplicate rows. Require a current completion record.'],
 [null,5,'Communication','A colleague questions your conclusion. How would you explain the remaining uncertainty and agree on the next test?','State the observation, separate the inference, agree on a test and name an owner and decision time.']
];
function bridge47(q,text){
 const src=q.sub+' '+text+' '+q.q;
 const eligible=bridges47.filter(([re,t])=>t!==q.t&&(!re||re.test(src)));
 const [re,t,name,prompt,answer]=eligible.find(([re])=>re&&re.test(text))||eligible[0];
 return {kind:'Cross-domain · '+name,prompt:prompt+' '+expectations47[q.mode],answer,personal:t===5,domain:t};
}
function challenge47(s,r,v){
 const q=s.q,x=s.items[s.j],context=q.c?.story||q.q;
 const quote=(v.split(/(?<=[.?!])\s+|\n/).find(t=>/because|\d|always|never|unless/i.test(t))||v).slice(0,170);
 const used=p=>s.items.some(y=>y.prompt===p);
 const finish=(kind,prompt,answer,extra={})=>({kind,prompt,answer,quote,personal:q.t===5,...extra});
 if(r.counter&&!s.items.some(y=>y.prompt.includes(r.counter))){
  return finish(r.conflict?'Objection · Check the claim':'Clarify the result',r.counter+' Explain how this changes your original claim.',r.counterGuide||x.answer,{personal:false,repair:true,origin:s.j});
 }
 if(x.repair){
  const prev=s.items[x.origin]||s.items[0];
  return finish('Recovery · Revise your answer','Return to the original claim. What would you correct, and what would you keep? '+prev.prompt,prev.answer,{recovery:true,personal:prev.personal??(q.t===5)});
 }
 const linked=link52(s,v);if(linked)return linked;
 if(!s.j&&v&&!r.counter&&q.t!==5){
  const b=probe100(x,v,r,q.mode);
  if(b.topic&&b.why==='Check a missing condition')return finish(b.why,b.ask,b.answer,{quote:b.quote});
 }
 if(!v){
  const turn=makeTurns(q)[1+s.j%3];
  return finish('Recovery · One step at a time','Use this clue from the case. '+turn[0]+' '+expectations47[q.mode],turn[1],{support:true});
 }
 if(s.j===s.count-2&&s.count===5){
  return finish('Final defense · '+roles[q.mode],['A colleague cannot reproduce your result. State your answer again and specify the single condition they should check.','Your first rerun passes. Defend the fix with a negative control and a result that would reopen the issue.','The other explanation fits the same observation. Defend the more reliable option and give a stopping condition.','The schedule has moved forward. State your decision, name the accountable owner and give a fallback if verification fails.'][q.mode]+' Apply this to the opening question.',s.items[0].answer+' '+(q.sc43?scope46[Math.floor(q.c.i/5)][1]:cases[q.id][4]),{final:true});
 }
 if((s.j===2||s.count===3&&s.j===1&&r.total>=65)&&!s.items.some(y=>y.domain!=null))return {...bridge47(q,v),quote};
 if(s.j===0&&r.total<65&&!r.conflict){
  const proposal=probe42(s,r,v);
  return {...proposal,kind:proposal.kind+' · '+roles[q.mode],prompt:proposal.prompt+' '+expectations47[q.mode],support:true};
 }
 const terms=terms42(v), candidates=angles(q).map((a,i)=>{
  const prompt=(a.context&&a.context!==context?a.context+' ':'')+a.p;
  const related=[...terms42(prompt+' '+a.a).keys()].filter(t=>terms.has(t)).length;
  return {prompt,answer:a.a,rank:related*2+Number(i===([1,3,6,7][q.mode]+s.j)%8)*2+i*.02};
 }).filter(y=>!s.items.some(z=>z.prompt.includes(y.prompt))).sort((a,b)=>b.rank-a.rank);
 const chosen=candidates[0];
 if(!chosen)return {...bridge47(q,v),quote};
 const strong=r.total>=70||r.band==='challenge';
 const nudge=strong?['What exception would change your answer?','What result would disprove it?','Which competing explanation would survive your test?','Which residual risk would justify a hold?'][q.mode]:expectations47[q.mode];
 const proposed=chosen.prompt+' '+nudge;
 if(used(proposed))return {...bridge47(q,v),quote};
 return finish(strong?'Counterexample · Defend the boundary':'Applied follow-up · '+roles[q.mode],proposed,chosen.answer);
}
function switch47(){
 return '<div class="actions" role="group" aria-label="Adaptive interview length">'+[3,5].map(n=>action('round47',n===3?'Quick · 3 turns':'In depth · 5 turns','btn secondary small',n,'aria-pressed="'+(length47===n)+'"')).join('')+'</div>'+
   '<p class="v42-muted">'+(length47===5?'Explain your decision. The next question can challenge a claim, change a condition or connect another discipline. If you make a mistake, you can revise your answer.':'Give an opening answer and handle two follow-ups.')+'</p>';
}
function path47(s){
 const at=s.items.findIndex(x=>x.recovery);
 const recovery=at<0?'':s.results[at].conflict?'The original concern remains. Revisit the worked answer.':s.results[at].total>s.results[s.items[at-1].origin].total?'Your revised answer earned more credit. Review the change alongside the original.':'You attempted a correction. Compare it with the original guide.';
 return '<div class="v42-readout">'+s.items.map((x,i)=>'<span>'+html(x.kind)+' · '+s.results[i].total+'</span>').join('')+'</div>'+(recovery?'<p>'+recovery+'</p>':'');
}

