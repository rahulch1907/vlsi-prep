'use strict';
// V100. Keep all new practice evidence in the existing career-scoped diary.
// Raw recordings and local file handles never enter a backup or a saved replay.
const studioLog100=()=>diary49().studio100??={};
const button100=(key,label,v='',primary=false)=>button60(key+'100',label,v,primary);
const home100=()=>button100('hub','Interview studio');
const metric100=(a,b)=>'<div><strong>'+html(a)+'</strong><small>'+html(b)+'</small></div>';
const metrics100=rows=>'<div class="metrics85 measures100">'+rows.map(t=>metric100(...t)).join('')+'</div>';
const fmt100=v=>Number.isFinite(v)?v+'%':'—';
const choice100=(name,arr)=>'<div class="choice100">'+arr.map(([v,label])=>'<label><input type="radio" name="'+name+'" value="'+v+'"><span>'+html(label)+'</span></label>').join('')+'</div>';
function hub100(){
 const rows=needs100(),due=rows.filter(x=>x.due).length;
 const shortcuts=[
 ['panel','Virtual panel','Three interviewers challenge one decision','people','purple'],
 ['peers','Peer interview','Take turns with a partner','mic','mint'],
 ['notebook','Mistake notebook',due?due+' due for another attempt':'Review corrections and retry dates','note','yellow'],
 ['confidence','Confidence check','Compare predictions with scored answers','chart','ice'],
 ['companies','Company readiness','Check each company’s evidence','case','orange'],
 ['resume','Résumé interview','Use a local PDF, DOCX or text file','layers','periwinkle'],
 ['certificate','Readiness certificate','Download a personal assessment PDF','shield','cyan'],
 ['feedback','Report an issue','Flag a technical or site problem','chat','peach']
 ];
 modal60('Interview studio',bar60('V101')+
 '<div class="launch100">'+shortcuts.map(([op,t,desc,ic,tone])=>strip60(op+'100',t,desc,ic,tone)).join('')+'</div>'+
 group60(button100('smart','Smart revision','',true)+entry85('replays85','Interview replay')+button100('profile','My profile')));
}
function forecast100(){
 return '<fieldset class="forecast100"><legend>How confident are you in this answer? <small>Optional</small></legend>'+
 choice100('estimate100',[[25,'25%'],[50,'50%'],[75,'75%'],[95,'95%']])+'</fieldset>';
}
function recordConfidence100(s,score,q,skip){
 const val=+($('input[name="estimate100"]:checked')?.value||0);
 if(skip||![25,50,75,95].includes(val)||!Number.isFinite(score))return;
 const d=studioLog100(),entry={date:dayKey(),val,score:Math.round(score),job:jobIndex(),q:q?.id||''};
 if(q?.id)(d.risks??={})[q.id]={date:entry.date,gap:val-score};
 (d.estimates??={})[id85()]=entry;
 const ids=Object.keys(d.estimates);for(const k of ids.slice(0,-200))delete d.estimates[k];
 (s.estimates??=[]).push(entry);
}
function estimateLine100(s){
 const rec=s.estimates;if(!rec?.length)return '';
 const p=average49(rec.map(x=>x.val)),a=average49(rec.map(x=>x.score));
 return box60('<h3>Confidence check</h3>'+hint60('Predicted '+p+'% · Practice score '+a+'% across '+many(rec.length,'answer')+'. '+calibration100(p-a))+
 group60(button100('confidence','See confidence history')));
}
function calibration100(gap){
 return gap>14?'You predicted higher. Recheck uncertain claims with a control.':gap< -14?'You scored higher than expected. Rehearse stating the result first.':'Your prediction was close to this practice score.';
}
function estimates100(){
 return Object.values(studioLog100().estimates||{}).filter(x=>jobIndex()<0||x.job===jobIndex()).sort((a,b)=>b.date.localeCompare(a.date));
}
function confidence100(){
 const a=estimates100(),p=average49(a.map(x=>x.val)),s=average49(a.map(x=>x.score));
 modal60('Confidence check',bar60(role49())+
 (a.length?metrics100([[fmt100(p),'Predicted'],[fmt100(s),'Practice score'],[a.length,'Answers'],[a.filter(x=>x.val-x.score>20).length,'Over by 20+ pts']])+
 hint60(calibration100(p-s))+'<h3>By prediction</h3>'+[25,50,75,95].map(n=>{
 const rows=a.filter(x=>x.val===n);if(!rows.length)return '';
 return box60('<div class="desk-top"><b>'+n+'% predicted</b><small>'+many(rows.length,'answer')+'</small></div><progress max="100" value="'+average49(rows.map(x=>x.score))+'"></progress>'+hint60(fmt100(average49(rows.map(x=>x.score)))+' average practice score'));
 }).join(''):box60('<h3>Make your first prediction</h3>'+hint60('Choose your confidence before submitting a panel or adaptive response. Skipped turns do not count.')))+
 hint60('Uses the latest 200 predictions in this career, filtered by role. The local rubric estimates coverage. A confidence choice never changes your score.')+
 group60(button100('panel','Try a panel','',true)+button60('xMenu','Adaptive interview')+home100()));
}
function checkStudio100(d){
 valid67(object67(d));
 for(const k of ['notes','estimates','risks'])if(d[k]!=null)valid67(object67(d[k]));
 for(const c of Object.values(d.notes||{}))valid67(object67(c)&&day85(c.date)&&typeof c.text==='string'&&c.text.length<=1400);
 for(const x of Object.values(d.estimates||{}))valid67(object67(x)&&day85(x.date)&&[25,50,75,95].includes(x.val)&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100&&Number.isInteger(x.job)&&typeof x.q==='string');
 for(const r of Object.values(d.risks||{}))valid67(object67(r)&&day85(r.date)&&Number.isFinite(r.gap)&&Math.abs(r.gap)<=100);
}
function needs100(){
 const s=snapshot49(),d=studioLog100(),today=s.date;
 const predictions=new Map();for(const x of Object.values(d.estimates||{}))if(x.q)predictions.set(x.q,x);
 return s.rows.map(q=>{
  const r=s.records.get(q.id),card=face85(q.id),note=d.notes?.[q.id],c=predictions.get(q.id);
  if(!r&&!note&&card.state!==3&&!card.due)return null;
  const gap=c&&(!r||c.date>=r.date)?c.val-c.score:0,misses=r?.misses||0;
  const wrong=!!(r&&(r.score<75||['claim','number','skipped'].includes(r.kind)));
  const dueOn=note?.date||(card.state===3&&!card.due&&(!r||r.date<=card.updated)&&r?.source!=='revision'?today:[r?.due,card.due].filter(Boolean).sort()[0]||today);
  const due=dueOn<=today,problem=wrong||misses||card.state===3||note||gap>20;
  if(!problem&&!due)return null;
  const priority=(due?180:0)+(wrong?60:0)+Math.min(40,misses*10)+Math.max(0,gap)+(r?.kind==='claim'?30:0)+Math.min(21,Math.max(0,distance85(today,dueOn)));
  return {q,r,misses,gap,dueOn,due,problem,priority,note};
 }).filter(Boolean).sort((a,b)=>b.priority-a.priority||a.dueOn.localeCompare(b.dueOn));
}
function priority100(q,r){
 const d=diary49(q.mode).studio100;
 const note=d?.notes?.[q.id],risk=d?.risks?.[q.id];
 return (note?.date&&note.date<=dayKey()?100:0)+(risk?.gap>20&&(!r||r.date<=risk.date)?48:0)+Math.min(30,(r?.misses||0)*5);
}
function notebook100(filter='mistakes',offset=0){
 const rows=needs100(),list=rows.filter(x=>filter==='all'||filter==='due'&&x.due||filter==='mistakes'&&x.problem||filter==='again'&&x.misses>=2);
 const tabs=[['mistakes','Mistakes'],['due','Due today'],['again','Repeated'],['all','All reviews']];
 modal60('Mistake notebook',bar60(many(list.length))+
 group60(tabs.map(([v,k])=>button100('notebook',k,v,filter===v)).join(''))+
 hint60('Sorted by due date, repeat misses, disputed claims and confidence gaps. The list follows your current career and role.')+
 (list.length?list.slice(offset,offset+6).map(({q,r,misses,dueOn,due,gap})=>box60('<div class="desk-top"><b>'+html(q.sub)+'</b>'+chip60(due?'Due now':displayDay(dueOn),due?'orange':'mint')+'</div><p>'+html(q.q)+'</p>'+
 hint60([errors49[r?.kind]||'Recall check',misses+' misses',gap>20?'Prediction was '+gap+' points high':'',r?'Latest '+r.score+' / 100':''].filter(Boolean).join(' · '))+
 group60(button100('note','Review correction',q.id)+button60('train49','Retry',q.id,true)))).join(''):
 box60('<h3>No matching reviews yet</h3>'+hint60('Finish an adaptive interview or flag a bank question for revision.')))+
 group60((offset?button100('notebook','Previous',filter+'|'+(offset-6)):'')+(list.length>offset+6?button100('notebook','Next',filter+'|'+(offset+6)):'')+
 button100('smart','Smart revision','',true)+home100()));
}
function note100(id){
 const q=byId(id);if(!q||q.mode!==data.mode)return;
 const n=studioLog100().notes?.[id],r=diary49().entries[id];
 modal60('Review correction',bar60(q.sub)+callout('Question',q.q)+
 callout(errors49[r?.kind]||'Answer guide',q.a)+
 '<label>My correction<textarea id="repair100" rows="4" maxlength="1400" placeholder="What will you check next time?">'+html(n?.text||'')+'</textarea></label>'+
 '<label>Retry on'+calendar85('date100',n?.date||r?.due||dayKey(),'Retry on')+'</label>'+
 group60(button100('saveNote','Save correction',id,true)+button60('train49','Retry now',id)+button100('notebook','My mistakes')));
}
function saveNote100(id){
 const date=$('#date100').value,text=$('#repair100').value.trim();if(!day85(date))return toast('Choose a valid retry date.');
 if(commit85(()=>{(studioLog100().notes??={})[id]={date,text}})){toast('Correction saved');notebook100()}
}
function smart100(){
 const targets=needs100().filter(x=>x.due),s=snapshot49();
 const ids=new Set(targets.slice(0,5).map(x=>x.q.id));
 for(const q of queue49({...s,rows:s.rows.filter(q=>!ids.has(q.id)&&!s.records.has(q.id))},5-ids.size,true))if(ids.size<5)ids.add(q.id);
 if(!ids.size)for(const q of queue49(s,3,true))ids.add(q.id);
 const items=[...ids].map(id=>{const q=byId(id);return {q,label:q.sub,ask:q.q,answer:q.a,personal:q.t===5}});
 if(!items.length)return toast('Choose a different target role.');
 startRound60({kind:'revision',title:'Smart revision',items,links:()=>button100('notebook','View corrections')});
}
// Probes explicitly distinguish omitted topics from incorrect claims.
const concepts100=[
 [/enclos|overlap/i,'enclosure','Which pair of edges sets the minimum, and what happens exactly at the limit?'],
 [/datatype|purpose/i,'layer purpose','How would you distinguish two records with the same layer number?'],
 [/connect|open circuit|short circuit/i,'connectivity','Which two terminals would you trace, and what would prove that the net split?'],
 [/parasit|coupling/i,'parasitics','Which extracted component would you vary alone and what should change?'],
 [/corner|temperature|bias/i,'operating conditions','Which condition could reverse your conclusion, and which inputs stay fixed?'],
 [/mismatch|matching/i,'mismatch','What would separate a systematic shift from sample-to-sample variation?'],
 [/regression|control/i,'a control case','What must a known-good input and a deliberately broken input each produce?'],
 [/threshold|overdrive/i,'threshold voltage','How would a change in threshold affect the bias point under the same gate drive?'],
 [/gain|bandwidth|phase margin/i,'frequency response','What trace, loading condition and operating point would support that claim?']
];
function probe100(item,v,r,mode,avoid=[]){
 const answer=item.answer,quote=v.trim().slice(0,175);
 if(!v)return {ask:'Start with one observation. '+decision60(mode),answer:answer+' '+reply60(mode),why:'No opening answer'};
 if(r.conflict||r.counter){
  const prompt=r.counter||'Which observation could disprove your claim? Give a counterexample and revise it.';
  return {ask:prompt+' What is your revised conclusion?',answer:r.counterGuide||answer,quote,why:'Check a disputed claim'};
 }
 const missing=concepts100.find(([re,label])=>re.test(answer)&&!re.test(v)&&!avoid.includes(label));
 if(missing)return {ask:'Where does '+missing[1]+' enter your reasoning? '+missing[2],answer,quote,why:'Check a missing condition',topic:missing[1]};
 if(r.band==='boundary')return {ask:'When would that statement stop holding? Describe one exception and how to detect it.',quote,answer,why:'Test the boundary'};
 const term=metric58(v)[0];
 if(term)return {ask:'You mentioned '+term+'. What was the baseline, what changed, and how did you verify the difference?',answer:'Compare a baseline and changed run under identical conditions. State units, sample count and measured difference. '+answer,quote,why:'Verify a number'};
 const selected=ask52(v,mode,avoid);
 if(selected)return {ask:selected.prompt,answer:selected.answer,quote:selected.quote,why:'Test your stated method',topic:selected.branch};
 return {ask:(r.band==='why'?'Explain the mechanism behind the result. ':r.band==='proof'?'What result would disprove it? ':'Imagine the reference changes after review. ')+decision60(mode),answer:answer+' '+reply60(mode),quote,why:'Defend your conclusion'};
}
function panel100(){
 const rows=jobRows().filter(q=>!q.key&&q.t!==5),topics=[...new Set(rows.map(q=>q.sub))];
 if(!topics.length)return toast('Select a technical role first.');
 modal60('Virtual interview panel',bar60('6 turns · 3 interviewers')+
 '<label>Technical focus'+selectBox('panelFocus100',topics.map((n,i)=>[i,n]),0,'Technical focus')+'</label>'+
 [['PDK engineer','Explain one technical decision.'],['Verification lead','Propose evidence and test a failure.'],['Hiring manager','Defend your role and handoff.']].map(([name,line])=>box60('<h3>'+name+'</h3>'+hint60(line))).join('')+
 hint60('Each interviewer follows up on your answer using local rules. Review and edit any transcript before you submit.')+
 group60(button100('startPanel','Begin panel','',true)+home100()));
}
function startPanel100(){
 const rows=jobRows().filter(q=>!q.key&&q.t!==5);
 const target=[...new Set(rows.map(q=>q.sub))][+$('#panelFocus100').value];
 const q=shuffled(rows.filter(q=>q.sub===target))[0];if(!q)return;
 const focus=q.q,role=['as an intern','as the engineer responsible','as the technical reviewer','as the manager signing off'][data.mode];
 const items=[{label:'PDK engineer',ask:focus,answer:q.a,q},{label:'PDK engineer · Follow-up'},
 {label:'Verification lead',facts:focus,ask:'Your result changes on a second run. What evidence would isolate the cause '+role+'?',answer:'Freeze the input, tool version and settings. Compare two controlled runs and trace the first difference. '+reply60()},
 {label:'Verification lead · Follow-up'},
 {label:'Hiring manager',facts:focus,ask:'What would you personally own '+role+'? Explain the risk, your recommendation and when to escalate.',answer:'I would state the impact and owner, communicate the risk, name the evidence needed to proceed and agree on a fallback. '+reply60(),personal:true},
 {label:'Hiring manager · Follow-up'}];
 startRound60({kind:'virtual',title:'Virtual interview panel',items,respond(s,j,v,r){
  if(j%2===0){
   const b=probe100(items[j],v,r,data.mode,items.map(x=>x.topic));
   Object.assign(items[j+1],b,{follow:true,context:b.why,facts:items[j].ask,sec:45});
  }
 },finish(s,total){
  const scores=[0,2,4].map(j=>average49([s.results[j].total,s.results[j+1].total]));
  s.summary=metrics100(scores.map((n,i)=>[n+'/100',items[i*2].label]));
  save60('virtual',q.id,total,{scores,complete:s.text.every(Boolean)});
 },links:()=>button100('panel','Another panel')});
}
function readiness100(id){
 const p=companyProgress(id),reviewed=history60('company').filter(x=>x.id===id&&x.attempts===x.length).slice(0,3);
 const grade=average49(reviewed.map(x=>x.score));
 const evidence=grade===null?null:Math.round(grade*.8+20*p.covered/p.total);
 return {...p,grade,evidence,n:reviewed.length};
}
function companyBadge100(id){
 const r=readiness100(id);
 return '<div class="firm-meter"><div class="desk-top"><b>Company readiness</b>'+chip60(r.evidence==null?'Complete a panel':r.evidence+' / 100',r.evidence>=75?'mint':'purple')+'</div>'+
 hint60(r.n?many(r.n,'panel')+' · '+r.covered+' / '+r.total+' self-rated covered':'Your first completed role panel unlocks an estimate.')+group60(button100('companies','How it works',id))+'</div>';
}
function companies100(id=coachState().firm){
 if(!getFirm(id))id=0;
 const r=readiness100(id);
 modal60('Company readiness',bar60(role49())+
 '<label>Company'+selectBox('company100',firmList().map(f=>[f.id,f.name]),id,'Company readiness')+'</label>'+
 metrics100([[r.evidence==null?'—':r.evidence+'/100','Readiness'],[fmt100(r.grade),'Scored panels'],[r.covered+'/'+r.total,'Covered'],[r.missed.length,'Missed']])+
 hint60('The latest three completed panels for this company and role contribute 80%. Self-rated coverage across its 60 questions in this career contributes 20%. This practice estimate does not predict hiring decisions.')+
 (r.n?hint60('Based on '+many(r.n,'completed panel')+'.'):callout('No score yet','Complete the full role-tailored panel to establish a baseline.'))+
 group60(button60('configure59','Start role panel',id,true)+button100('firm','Open company mocks',id)+home100()));
}

