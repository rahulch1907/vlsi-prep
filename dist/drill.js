// Interview rehearsal. Each response is self-assessed, including spoken answers.
// The version 1 workspace and question IDs stay intact.
const stages=['Opening','Scenario','Pushback','Evidence','Final pitch'];
const targets=[45,60,45,60,45];
const proofQuestions=[
 'How would you verify your conclusion about this kit? Name the smallest check and its expected result.',
 'How would you prove that the check caught the right problem? Name the evidence you would bring to review.',
 'What measurements would convince you? Tell me what you would hold fixed and what you expect to change.',
 'Which comparison would isolate the physical effect? State what would change your conclusion.',
 'How would you demonstrate correctness on a small example? Include an input that could fool the flow.',
 'Give me a specific example I could verify. What did you personally own and how did you know it worked?'
];
const managementProof=[
 'What release record would you put in front of stakeholders? Name the decision and who owns it.',
 'What would you present at the next checkpoint to justify lifting or maintaining the hold?',
 'How would you show a product owner that the model decision is defensible?',
 'What specific handoff or decision record would let both teams move forward?',
 'What measured outcome would justify your investment or rollout decision?',
 'What observable change would tell you your intervention worked?'
];
const seniorProof=[
 'Show me how you would verify compatibility across releases or tools. What evidence would you retain?',
 'Which positive and negative controls support your signoff decision? What would stop approval?',
 'Show me how you would validate the claim independently. Which results would force a review?',
 'What controlled comparison would isolate this effect? Name a metric and a failure condition.',
 'How would you prove this works under real release conditions? What would you measure?',
 'What concrete outcome would persuade a skeptical colleague that your approach worked?'
];
function makeTurns(q){
 const [scene,reply,objection,defense,proof]=cases[q.id];
 const social=q.t===5||q.mode===3;
 const evidence=q.sp75?follow75(q)[2].p:q.sc43?follow43(q)[2].p:(q.mode===3?managementProof:q.mode===2?seniorProof:proofQuestions)[q.t];
 const opening=(q.key?q.key+'. ':'')+q.a;
 const intro=q.key?q.q+' Explain your choice without relying on a list of options.':q.q;
 return [
  [intro,opening,social?'Name your decision and who it affects. Use a real example or clearly label a hypothetical.':'Lead with a direct answer. Name the condition or mechanism that makes it true.'],
  [scene,reply,social?'Explain the action you would take first and why you would choose it.':'State the assumption, walk through the case and predict an observable result.'],
  [objection,defense,'Address the objection directly. Say which assumption matters and where your claim stops.'],
  [evidence,proof,social?'Name a specific outcome, who checks it and what happens if it falls short.':'Name the test, the evidence and what result would change your conclusion.'],
  ['Give your final answer to the opening question in 45 seconds.',opening,social?'Lead with the decision, include a concrete example and end with the outcome.':'Lead with your answer, use one example and close with the check or limitation you would defend.']
 ];
}
const deepState=q=>data.rounds[q.id];
const complete=r=>!!r&&r.pos>=r.queue.length&&!r.grading;
const good=r=>r?.answers.filter(a=>a?.grade==='yes').length||0;
const gaps=r=>r?.answers.filter(a=>a?.grade==='retry').length||0;
const hasDraft=r=>r&&!complete(r);
const historyForMode=()=>bank().filter(q=>deepState(q)).sort((a,b)=>deepState(b).updated-deepState(a).updated);
function nextDrill(pool=bank()){
 const recent=pool.filter(q=>deepState(q)).sort((a,b)=>deepState(b).updated-deepState(a).updated);
 const current=pool.filter(q=>data.dives?.[q.id]?.marks.includes('.')).sort((a,b)=>data.dives[b.id].updated-data.dives[a.id].updated)[0];
 const five=recent.find(q=>hasDraft(deepState(q)));
 if(current&&(!five||data.dives[current.id].updated>deepState(five).updated))return current;
 return five || pool.find(q=>!deepState(q)&&!q.key&&!data.dives?.[q.id]) || pool.find(q=>!deepState(q)) || recent.find(q=>gaps(deepState(q))) || recent.at(-1);
}
function drillName(q){
 const r=deepState(q);
 if(!r)return 'Start drill';
 if(r.grading)return 'Rate answers';
 return complete(r)?'Review drill':'Resume drill';
}
function drillButton(q,compact=false){
 const name=drillName(q);
 return action('drill',icon(compact?'mic':'play',compact?16:15,!compact)+name,'btn '+(compact?'secondary small drillBtn':'primary'),q.id,'aria-label="'+name+' · '+html(q.q)+'"');
}
function drillMeta(q){
 const r=deepState(q);
 if(!r)return '';
 if(hasDraft(r))return r.grading?' · Awaiting ratings':' · Drill in progress';
 return ' · '+good(r)+'/5 covered';
}
function drillSummary(){
 const recent=historyForMode(),finished=recent.filter(q=>complete(deepState(q)));
 if(!recent.length)return '<section class="card padded depth-overview"><h2>Interview drills</h2><p>Answer one question through a scenario, pushback, evidence and a final 45-second pitch. Rate each response to find what needs another attempt.</p>'+drillButton(nextDrill())+'</section>';
 const totals=stages.map((name,i)=>{
   const rows=recent.map(q=>deepState(q).answers[i]).filter(a=>a?.grade);
   const n=rows.filter(a=>a.grade==='yes').length;
   return '<div><span>'+name+'</span><strong>'+n+' / '+rows.length+'</strong><progress aria-label="'+name+' covered" max="'+(rows.length||1)+'" value="'+n+'"></progress></div>';
 }).join('');
 return '<section class="card padded depth-overview"><h2>Interview drills</h2><p>'+finished.length+' completed · '+finished.filter(q=>good(deepState(q))===5).length+' covered all five angles. The counts show how many turns you marked covered out of those you rated.</p><div class="turn-stats">'+totals+'</div></section>'+
 '<div class="section-heading"><h2>Your drills</h2></div><div class="card line-list drill-list">'+recent.map(q=>{
  const r=deepState(q),weak=stages.filter((name,i)=>r.answers[i]?.grade==='retry');
  return '<div class="row"><div><h3>'+html(q.q)+'</h3><small>'+html(q.label)+drillMeta(q)+(weak.length?' · Retry '+weak.join(', '):'')+'</small></div>'+drillButton(q,true)+'</div>';
 }).join('')+'</div>';
}
let drill=null,drillTimer,started;
function newRound(timed=false){
 return {queue:[0,1,2,3,4],pos:0,answers:[],timed,grading:false,updated:Date.now()};
}
function launchDrill(id,option='resume'){
 const q=byId(id);
 if(!q||q.mode!==data.mode)return;
 clearInterval(interval);session=null;
 let r=deepState(q);
 if(!r||option==='fresh'||option==='panel')r=data.rounds[id]=newRound(option==='panel');
 else if(option==='weak'){
  const subset=stages.map((_,i)=>i).filter(i=>r.answers[i]?.grade==='retry');
  if(!subset.length)return;
  r.queue=subset;r.pos=0;r.timed=false;r.grading=false;
  for(const i of subset)r.answers[i]=null;
 }
 drill={q,r,turns:makeTurns(q),paused:false};
 r.updated=Date.now();save();drawDrill();
}
function fmtTime(n){
 const v=Math.max(0,Math.floor(n));
 return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
}
function activeAnswer(){
 if(!drill)return;
 return drill.r.answers[drill.r.queue[drill.r.pos]];
}
function stopClock(){
 clearInterval(drillTimer);
 const answer=activeAnswer();
 if(started&&answer)answer.ms+=Math.max(0,Date.now()-started);
 started=0;
}
function updateClock(){
 const el=$('#drillClock'),a=activeAnswer();if(!el||!a)return;
 const sec=(a.ms+(started?Date.now()-started:0))/1000;
 const goal=targets[drill.r.queue[drill.r.pos]];
 el.textContent=fmtTime(sec)+' / '+fmtTime(goal);
 el.classList.toggle('over',sec>goal);
}
function startClock(){
 if(!drill.paused){started=Date.now();drillTimer=setInterval(updateClock,400);}
 updateClock();
}
function closeDrill(){
 if(!drill)return;stopClock();save();drill=null;refreshBehind();
}
function navSteps(r,i){
 return '<ol class="turn-track" aria-label="Interview stages">'+stages.map((s,j)=>{
 const answer=r.answers[j];
 const status=j===i?'here':answer?.grade==='yes'?'strong':answer?.grade==='retry'?'weak':answer?.submitted?'done-step':'';
 return '<li class="'+status+'" '+(j===i?'aria-current="step"':'')+'><i></i>'+s+'</li>';
 }).join('')+'</ol>';
}
function drillHeader(q,title){
 return '<div class="modal-head drill-header">'+topicTile(q.t,20)+'<div><h2 id="modalTitle">'+title+'</h2><small>'+roles[q.mode]+' · '+q.label+'</small></div>'+marked(q)+ib('close','close','Save and close')+'</div>';
}
function responseText(a){
 if(a.stuck)return '<i>Skipped this turn</i>'+(a.text.trim()?' · '+html(a.text.trim()):'');
 return a.text.trim()?html(a.text.trim()):'<i>Answered aloud</i>';
}
function keyPoints(i){
 const {turns}=drill;
 const example=i===4?'<div class="benchmark-extra"><b>Work in one piece of evidence</b><p>'+html(turns[3][1])+'</p><b>Be ready to defend this point</b><p>'+html(turns[2][1])+'</p></div>':'';
 return '<div class="benchmark"><b>'+icon('check',17)+'Answer guide</b><p>'+html(turns[i][1])+'</p>'+example+'<span>'+html(turns[i][2])+'</span></div>';
}
function ratings(i,a){
 return '<div class="ratings">'+action('deepGrade','Needs work','btn secondary',i+'|retry','aria-pressed="'+(a.grade==='retry')+'"')+
 action('deepGrade',icon('check',16)+'Covered it','btn '+(drill.r.grading?'secondary':'primary'),i+'|yes','aria-pressed="'+(a.grade==='yes')+'" '+(a.stuck?'disabled':''))+'</div>';
}
function drawDrill(){
 stopClock();
 const {q,r,turns}=drill;
 if(complete(r)||r.grading){drawDebrief();return;}
 const i=r.queue[r.pos];
 const a=r.answers[i]??={text:'',ms:0,spoken:false,submitted:false,stuck:false,grade:null};
 const [prompt]=turns[i];
 const head=drillHeader(q,r.timed?'Panel interview':'Interview drill')+navSteps(r,i);
 let body='<div class="turn-top"><b>'+stages[i]+' · '+(r.pos+1)+' of '+r.queue.length+'</b>'+
 (a.submitted?'<span>'+fmtTime(a.ms/1000)+'</span>':'<div class="turn-time">'+icon('clock',16)+'<span id="drillClock"></span>'+ib('pauseDrill',drill.paused?'play':'pause',drill.paused?'Resume timer':'Pause timer','','',15)+'</div>')+'</div>';
 if(i>0)body+='<p class="context"><b>Opening question</b> '+html(q.q)+'</p>';
 if(i===2||i===3)body+='<p class="context"><b>Scenario</b> '+html(turns[1][0])+'</p>';
 const answers=a.submitted;
 if(i===0&&!answers&&r.pos===0&&r.queue.length===5){
   body='<div class="format"><span>Show answer guides</span><div role="group" aria-label="Feedback timing">'+
    action('format','Each turn','','guided','aria-pressed="'+!r.timed+'"')+
    action('format','At the end','','panel','aria-pressed="'+r.timed+'"')+'</div></div>'+body;
 }
 body+='<h3 class="turn-prompt" tabindex="-1">'+html(prompt)+'</h3>';
 if(!answers){
  body+='<p class="turn-note">'+(r.timed?'All guides stay hidden until the panel ends. ':'')+'The timer is a target. Answer aloud or type below.</p>'+
  voice41.box(drill,i,prompt,targets[i],'modal','Interview drill')+
  '<textarea rows="4" id="deepAnswer" aria-label="Your interview response" maxlength="2000" placeholder="How would you say this to the interviewer?">'+html(a.text)+'</textarea>'+
  '<label class="spoken"><input id="spoken" type="checkbox" '+(a.spoken?'checked':'')+'>I answered aloud</label>'+
  '<div class="drill-footer">'+action('deepSubmit','I’m stuck','bare pass','stuck')+action('deepSubmit',r.timed?(i===4?'Finish & compare':'Next prompt'):'Compare answer','btn primary','answer',!(a.text.trim()||a.spoken)?'disabled':'')+'</div>'+
  '<small class="privacy">'+(storageOK?'Saved in this browser.':'Storage unavailable. Keep this tab open.')+' Audio clears on close. Omit confidential details.</small>';
 }else{
  body+='<div class="your-answer"><b>Your answer</b><p class="written">'+responseText(a)+'</p></div>'+voice41.replay(drill,i)+inline42(drill,i,a.text,turns[i][1],prompt,q.t===5,previous52(drill,i,r.answers[i-1]?.text))+keyPoints(i)+
  (a.stuck?'<div class="drill-footer"><small>Marked for a retry</small>'+action('deepGrade',r.pos===r.queue.length-1?'See review':'Next prompt','btn primary',i+'|retry')+'</div>':'<div class="drill-footer"><small>Rate your answer</small>'+ratings(i,a)+'</div>');
 }
 show(head+body,'deep');
 $('.turn-prompt').focus({preventScroll:true});
 if(!answers)startClock();
}
function drawDebrief(){
 const {q,r,turns}=drill;
 const remaining=r.answers.filter(a=>!a.grade).length;
 const review=r.grading;
 const weak=stages.filter((s,i)=>r.answers[i].grade==='retry');
 const score=review?'Rate your five answers':good(r)+' of 5 angles covered';
 const note=review?'Compare each answer with its guide. Skipped prompts are marked for retry.':weak.length?'Practice again · '+weak.join(', '):'You marked every angle covered. Try the same question under panel conditions or take another question.';
 const detail=turns.map(([p],i)=>{
  const a=r.answers[i];return '<details class="turn-review" '+(review&&!a.grade?'open':'')+'><summary>'+stages[i]+'<span class="'+(a.grade||'')+'">'+(a.grade==='yes'?'Covered':a.grade==='retry'?'Needs work':'Rate')+' · '+fmtTime(a.ms/1000)+'</span></summary><h3>'+html(p)+'</h3><p class="written">'+responseText(a)+'</p>'+voice41.replay(drill,i)+inline42(drill,i,a.text,turns[i][1],p,q.t===5,previous52(drill,i,r.answers[i-1]?.text))+keyPoints(i)+(review?ratings(i,a):'')+'</details>';
 }).join('');
 const contrast='<div class="compare-pair">'+[0,4].map(i=>'<section><b>'+stages[i]+'</b><p class="written">'+responseText(r.answers[i])+'</p></section>').join('')+'</div>';
 const actions=review?action('finishPanel',remaining?'Rate '+remaining+' remaining':'Save review','btn primary','',remaining?'disabled':''):
   action('resetRound','Repeat all','btn secondary',q.id)+action('panelReplace','Repeat as panel','btn secondary',q.id)+
   (weak.length?action('retryGaps',icon('reset',16)+'Retry weak angles','btn primary',q.id):action('go','Question bank','btn primary','bank'));
 show(drillHeader(q,review?'Panel debrief':'Interview review')+'<h3 class="turn-prompt" tabindex="-1">'+(review?score:html(q.sub))+'</h3>'+(review?'<p class="turn-note">'+note+'</p>':'')+
  (review?'':feedback64('Self-review',score,note,true)+contrast)+'<div class="reviews">'+detail+'</div><div class="drill-footer review-actions">'+actions+'</div>','deep');
 $('.turn-prompt').focus({preventScroll:true});
}
function advanceDrill(){
 const {r}=drill;
 r.pos++;r.updated=Date.now();drill.paused=false;
 const k=data.mode+'_'+dayKey();data.days[k]=(data.days[k]||0)+1;
 if(r.pos===r.queue.length&&r.timed)r.grading=true;
 save();drawDrill();
}
function handleDrillAction(el){
 const v=el.dataset.v;
 switch(el.dataset.do){
  case 'format':{
   if(!drill||drill.r.pos!==0)return;
   drill.r.timed=v==='panel';save();drawDrill();break;
  }
  case 'drill':launchDrill(v);break;
  case 'retryGaps':launchDrill(v,'weak');break;
  case 'resetRound':case 'panelReplace':{
   const panel=el.dataset.do==='panelReplace';
   show(modalHead('Replace this attempt?')+'<p>Your previous answers and self-ratings for this question will be replaced. Other questions and mock interviews stay saved.</p><div class="actions end">'+action('drill','Keep attempt','btn secondary',v)+action('replaceDrill',panel?'Start panel':'Repeat drill','btn primary',v+'|'+(panel?'panel':'fresh'))+'</div>');break;
  }
  case 'replaceDrill':{const [id,type]=v.split('|');launchDrill(id,type);break;}
  case 'startPanel':{
   const panelTopic=Number($('#panelTopic').value);
   const pool=jobRows().filter(q=>panelTopic<0||q.t===panelTopic);
   const unfinished=pool.find(q=>deepState(q)?.timed&&hasDraft(deepState(q)));
   const q=unfinished||shuffled(pool.filter(q=>!deepState(q)))[0]||shuffled(pool.filter(q=>complete(deepState(q))))[0]||pool[0];
   if(unfinished)launchDrill(q.id);
   else if(deepState(q))handleDrillAction({dataset:{do:'panelReplace',v:q.id}});
   else launchDrill(q.id,'panel');
   break;
  }
  case 'pauseDrill':{
   drill.paused=!drill.paused;
   if(drill.paused)stopClock();else startClock();
   el.outerHTML=ib('pauseDrill',drill.paused?'play':'pause',drill.paused?'Resume timer':'Pause timer','','',15);break;
  }
  case 'deepSubmit':{
   const a=activeAnswer();if(!a||a.submitted)return;
   if(v!=='stuck'&&!a.text.trim()&&!a.spoken)return;
   stopClock();a.submitted=true;a.stuck=v==='stuck';if(a.stuck)a.grade='retry';
   if(drill.r.timed)advanceDrill();else{save();drawDrill();}break;
  }
  case 'deepGrade':{
   const [idx,verdict]=v.split('|'),a=drill.r.answers[+idx];
   if(a.stuck&&verdict==='yes')return;
   a.grade=verdict;
   if(drill.r.grading){
    save();
    const group=el.closest('details');group.querySelector('.ratings').outerHTML=ratings(+idx,a);
    const stamp=group.querySelector('summary span');stamp.className=verdict;stamp.textContent=(verdict==='yes'?'Covered':'Needs work')+' · '+fmtTime(a.ms/1000);
    group.open=false;
    const remaining=drill.r.answers.filter(a=>!a.grade).length,btn=$('[data-do="finishPanel"]');
    btn.disabled=!!remaining;btn.textContent=remaining?'Rate '+remaining+' remaining':'Save review';
    const next=$('.turn-review[open] summary')||btn;next.focus();
   }else advanceDrill();break;
  }
  case 'finishPanel':drill.r.grading=false;save();drawDrill();break;
 }
}
document.addEventListener('input',e=>{
 if(!drill||!['spoken','deepAnswer'].includes(e.target.id))return;
 const a=activeAnswer();
 a.text=$('#deepAnswer').value;a.spoken=$('#spoken').checked;
 $('.drill-footer .primary').disabled=!(a.text.trim()||a.spoken);
 drill.r.updated=Date.now();save();
});
window.addEventListener('pagehide',()=>{if(drill){stopClock();save();}});
window.addEventListener('pageshow',()=>{if(drill&&!started&&$('#drillClock'))startClock();});
