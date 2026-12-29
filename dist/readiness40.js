'use strict';
let hubTab40=0,assessment40=null;
const hubInfo40=[
 ['Interview readiness','Adaptive assessment, weak topics and revision','chart','mint'],
 ['Multi-failure investigations','Compare a cross-section, netlist and run log','shield','cyan'],
 ['Deck migrations','Write and debug five files in SVRF, ICV RS or PVL','layers','purple'],
 ['Personal rehearsal','Turn an internship or project claim into five interview answers','mic','orange']
];
function launch40(i){
 const [title,sub,glyph,tone]=hubInfo40[i];
 return action('hHub',tile(glyph,tone,21)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+(i===0?'<span class="tag mint">6 questions</span>':''),'card pv-launch x40-launch',i);
}
const record40=()=>desk().readiness??={history:[],results:{}};
const pool40=()=>jobRows().filter(q=>!q.key);
function priority40(q,date=dayKey()){
 const row=record40().results[q.id];
 if(weak(q))return 4;
 if(row&&row.due<=date)return 3;
 if(!hasSeen(q)&&!row)return 2;
 if(!covered(q))return 1;
 return 0;
}
function revision40(rows=pool40(),date=dayKey()){
 return rows.filter(q=>priority40(q,date)>=3).sort((a,b)=>priority40(b,date)-priority40(a,date)||
  (record40().results[a.id]?.due||'').localeCompare(record40().results[b.id]?.due||''));
}
function gaps40(rows){
 const groups=new Map();
 for(const q of rows){
  if(!groups.has(q.sub))groups.set(q.sub,{title:q.sub,clear:0,miss:0,list:[]});
  const g=groups.get(q.sub);g.list.push(q);
  if(weak(q))g.miss++;else if(covered(q))g.clear++;
 }
 return [...groups.values()].sort((a,b)=>b.miss-a.miss||a.clear-b.clear||a.title.localeCompare(b.title));
}
function select40(run){
 const asked=run.ids.map(byId),last=asked.at(-1),remaining=run.pool.filter(q=>!run.ids.includes(q.id));
 if(run.type!=='adaptive')return remaining[0];
 // A miss earns one related check. Otherwise prioritize breadth and then weak items.
 const group=q=>run.job<0?q.t:q.sub;
 const count=q=>asked.filter(x=>group(x)===group(q)).length;
 const today=dayKey(),order=shuffled(remaining);
 const rank=q=>priority40(q,today)*3-(asked.some(prev=>prev.family===q.family)?2:0)-count(q)*20;
 const score=new Map(order.map(q=>[q.id,rank(q)]));
 order.sort((a,b)=>score.get(b.id)-score.get(a.id));
 if(last&&run.marks.at(-1)<2&&asked.filter(q=>q.sub===last.sub).length===1){
  const follow=order.find(q=>q.sub===last.sub&&q.family!==last.family)||order.find(q=>q.sub===last.sub);
  if(follow)return follow;
 }
 return order[0];
}
function beginAssessment40(kind='adaptive',topic=''){
 const all=pool40();
 const pool=kind==='revision'?revision40(all):kind==='focus'?all.filter(q=>q.sub===topic).sort((a,b)=>priority40(b)-priority40(a)):all;
 if(!pool.length)return toast('No questions are due in this selection.');
 assessment40={type:kind,job:jobIndex(),pool,count:Math.min(kind==='focus'?3:6,pool.length),ids:[],marks:[],times:[],phase:'ask'};
 next40();
}
function next40(){
 const s=assessment40,q=select40(s);
 s.ids.push(q.id);s.phase='ask';s.start=Date.now();
 const prior=byId(s.ids.at(-2));
 const reason=s.type==='revision'?'Targeted revision':s.type==='focus'?'Topic practice':
  prior&&prior.sub===q.sub&&s.marks.at(-1)<2?'Follow-up on a gap':weak(q)?'Revisit a gap':!hasSeen(q)?'Fresh question':'Recall check';
 show(modalHead('Question '+s.ids.length+' of '+s.count)+
 '<div class="desk-top"><span class="tag purple">'+html(q.sub)+'</span><span class="desk-caption">'+reason+'</span></div>'+
 '<progress aria-label="Assessment progress" max="'+s.count+'" value="'+s.ids.length+'"></progress>'+
 '<h2 class="prompt">'+html(q.q)+'</h2>'+voice41.box(s,s.ids.length-1,q.q,0,'modal','Readiness · Q'+s.ids.length)+'<textarea id="answer40" maxlength="2500" autocomplete="off" rows="5" aria-label="Practice answer" placeholder="Answer aloud or type key points"></textarea>'+
 '<p class="hint">Compare your answer before rating it. Only completed rounds save ratings. Your draft stays in this dialog.</p>'+
 '<div class="actions end">'+action('hReveal','Compare answer','btn primary')+'</div>','guide-modal');
}
function reveal40(){
 const s=assessment40;
 if(!s||s.phase!=='ask')return;
 s.phase='rate';
 const q=byId(s.ids.at(-1)),text=$('#answer40').value.trim();
 s.times.push(Math.max(0,Math.round((Date.now()-s.start)/1000)));
 show(modalHead('Rate your answer')+'<h3>'+html(q.q)+'</h3>'+(text?callout('Your take',text):'')+
 voice41.replay(s,s.ids.length-1)+inline42(s,s.ids.length-1,text,q.a,q.q,q.t===5)+callout('Suggested answer',q.a)+
 '<p class="hint">Choose Covered if you explained the decision and supporting evidence. Choose Partial for missing reasoning, or Missed for a wrong or skipped answer.</p>'+
 '<div class="actions desk-foot">'+['Missed','Partial','Covered'].map((v,i)=>action('hRate',v,'btn '+(i===2?'primary':'secondary'),i)).join('')+'</div>','guide-modal');
}
function rate40(mark){
 const s=assessment40;
 if(s?.phase!=='rate'||![0,1,2].includes(mark))return;
 s.marks.push(mark);
 if(s.ids.length<s.count)return next40();
 s.phase='done';
 const rec=record40(),date=dayKey();
 const summary={date,job:s.job,ids:s.ids,marks:s.marks,times:s.times,type:s.type,percent:Math.round(s.marks.reduce((a,b)=>a+b,0)*50/s.ids.length)};
 rec.history.unshift(summary);rec.history.splice(80);
 s.ids.forEach((id,i)=>{
  const rating=s.marks[i],last=rec.results[id],streak=rating===2?(last?.streak||0)+1:0;
  const days=rating===0?1:rating===1?2:streak===1?4:streak===2?7:14;
  rec.results[id]={rating,streak,due:plusDays(date,days)};
  data.scores[id]=rating===2?'got':'review';data.seen[id]=1;
  log49(byId(id),[0,50,90][rating],rating<2?'recall':'','assessment');
 });
 save();refreshBehind();
 reviewAssessment40(summary,s);
}
function reviewAssessment40(entry,owner=null){
 const r=entry;
 show(modalHead(r.percent+'% · '+(r.type==='adaptive'?'Adaptive assessment':'Practice review'))+
 '<p class="hint">'+displayDay(r.date)+' · '+(r.job<0?'All roles':targetJobs[r.job].name)+' · '+r.marks.filter(v=>v===2).length+' / '+r.ids.length+' covered</p>'+
 feedback64('Self-review',r.percent+'% covered',r.marks.some(v=>v!==2)?'Rehearse the missing details in the flagged answers.':'Use a timed interview to test your recall.',true)+
 r.ids.map((id,i)=>{
  const q=byId(id),m=r.marks[i];
  return fold(q.sub+' · '+['Missed','Partial','Covered'][m]+' · '+fmtTime(r.times[i]),voice41.replay(owner,i)+callout(q.q,q.a)+
   action('hDrill','Practice with follow-ups','btn secondary small',id),m===0);
 }).join('')+
 '<div class="actions end">'+(revision40().length?action('hRevise','Start revision','btn secondary small'):'')+action('close','Done','btn primary small')+'</div>','guide-modal');
}
function trend40(entries){
 const recent=entries.filter(s=>s.type==='adaptive').slice(0,8).reverse();
 const change=recent.length>1?recent.at(-1).percent-recent.at(-2).percent:null;
 const title=change===null?'Same role':(change>0?'+':'')+change+' pp';
 return '<section class="card desk-card x40-trend">'+coachLabel('Performance trend',title,'cyan')+
  (recent.length?'<div class="x40-bars">'+recent.map(r=>action('hHistory','<b>'+r.percent+'%</b><span><i style="height:'+r.percent+'%"></i></span><small>'+html(r.date.slice(5))+'</small>','x40-bar',record40().history.indexOf(r),'aria-label="Review '+r.date+' · '+r.percent+'%"')).join('')+
  '</div><p class="desk-caption">'+(change==null?'Complete another assessment in this role to compare scores.':'Change in percentage points since the previous assessment. Select a bar to review your answers.')+'</p>':
  '<div class="x40-empty">'+tile('chart','cyan')+'<h3>Your first score starts the chart</h3><p>Take a six-question assessment to set a baseline. Future attempts appear here for this career and role.</p></div>')+'</section>';
}
function overview40(){
 const rows=pool40(),rec=record40(),entries=rec.history.filter(e=>e.job===jobIndex()),last=entries.find(r=>r.type==='adaptive');
 const due=revision40(rows),flags=rows.filter(weak),rated=rows.filter(q=>weak(q)||covered(q)).length;
 const groups=gaps40(rows),missed=groups.filter(g=>g.miss),areas=(missed.length?missed:groups).slice(0,4);
 const d=desk(),code=focusCode(),failed=code.filter(t=>codeStatus(t)==='Review'),attempted=code.filter(t=>d.code[t.index]?.tried);
 const count=(set,attr='pass')=>Object.values(set||{}).filter(s=>s[attr]).length;
 const stats=[
  ['Investigations',count(d.investigations?.work)+' / 4 solved','shield','cyan',1],
  ['Deck migrations',count(d.ports?.work)+' / 36 passed','layers','purple',2],
  ['Personal rehearsal',d.speaking40?d.speaking40.marks.filter(Boolean).length+' / 5 covered':'5 speaking turns','mic','orange',3],
  ['Coding desk',failed.length?failed.length+' to review':attempted.length+' / '+code.length+' tried','terminal','jade',4]
 ];
 return  '<div class="desk-grid x40-grid x40-metrics"><section class="card desk-card">'+coachLabel('Adaptive assessment',roles[data.mode],'purple')+
 '<div class="coach-summary"><div class="coach-gauge"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="46"/><circle cx="55" cy="55" r="46" pathLength="100" stroke-dasharray="'+(last?.percent||0)+' 100"/></svg><span><b>'+(last?last.percent+'%':'—')+'</b><small>'+(last?'Last score':'No score')+'</small></span></div>'+
 '<div class="coach-totals"><b>'+rated+' / '+rows.length+' rated</b><small>'+flags.length+' need work · '+(due.length-flags.length)+' due for recall</small></div></div>'+
 '<p>Answer six questions. A missed or partial answer brings up a related question when available.</p>'+
 '<div class="actions">'+action('hAssess',icon('play',16)+(last?'Retake assessment':'Start assessment'),'btn primary small')+
 action('xMenu','Adaptive interview','btn secondary small')+action('hRevise','Revise · '+due.length,'btn secondary small','',due.length?'':'disabled')+'</div>'+
 fold('How scoring and revision work','<p>Self-rate each answer with 0, 1 or 2 points. Your score shows the percentage of available points earned. Use it to compare your own practice rounds. The chart compares adaptive assessments only.</p><p>Flagged items enter revision immediately. Partial answers have a two-day reminder and misses a one-day reminder. Covered items return after 4, 7 and then 14 days. Unresolved drill or deep-dive gaps stay flagged until you resolve them in that exercise.</p>')+'</section>'+
 trend40(entries)+'</div>'+
 '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel(missed.length?'Weak topics':'Topics to sample',missed.length?missed.length+' flagged':'Role focus','peach')+
 areas.map(g=>action('hFocus','<span><b>'+html(g.title)+'</b><small>'+(g.miss?g.miss+' to review':g.clear+' / '+g.list.length+' covered')+'</small></span><span class="tag purple">Practice</span>','coach-choice',g.title)).join('')+
 (due.length?fold('Targeted revision · '+due.length,due.slice(0,8).map(q=>action('hDrill','<span><b>'+html(q.sub)+'</b><small>'+html(q.q)+'</small></span>','coach-choice',q.id)).join('')):'')+'</section>'+
 '<section class="card desk-card">'+coachLabel('Practice by skill','Career track','mint')+
 '<div class="x40-skills">'+stats.map(([name,desc,g,c,i])=>action('hHub',tile(g,c,18)+'<span><b>'+name+'</b><small>'+desc+'</small></span>','x40-skill',i)).join('')+'</div>'+
 (failed.length?action('hExercise','Retry '+html(failed[0].title),'text-btn',failed[0].index):'')+'</section></div>'+
 (entries.length?'<section class="card desk-card">'+coachLabel('Recent rounds','On this browser','blue')+
 entries.slice(0,8).map(e=>action('hHistory','<span><b>'+({adaptive:'Adaptive assessment',revision:'Targeted revision',focus:'Topic practice'})[e.type]+'</b><small>'+displayDay(e.date)+' · '+many(e.ids.length)+'</small></span><b>'+e.percent+'%</b>','coach-choice',rec.history.indexOf(e))).join('')+'</section>':'');
}
function readyPage40(){
 const views={0:readiness62,1:investigationsPage40,2:migrationPage40,3:storyPage40,5:overview40,6:weak62,7:coachOverview};
 return heading(hubTab40===6?'Weak areas':'Readiness',hubTab40===7?'Review your baseline across all seven topics for this career level.':'Review your interview evidence for '+html(role49())+'.')+
 '<div class="coach x40">'+optionStrip('hHub',[[0,'Overview'],[5,'Role assessment'],[7,'Topic check'],[6,'Weak areas'],[1,'Investigations'],[2,'Deck migrations'],[3,'Personal rehearsal']],hubTab40,'Readiness tools')+
 (views[hubTab40]||views[0])()+'</div>';
}
function drawHub40(top=false){
 voice41.turn();
 save();$('#page').innerHTML=readyPage40();
 if(top){window.scrollTo(0,0);springs.page()}
}
function hubAction40(el){
 const op=el.dataset.do,v=el.dataset.v||'',n=Number(v);
 if(!op?.startsWith('h'))return;
 switch(op){
  case 'hHub':
   if(modal.open)closeModal();
   if(n===4){go('code');break}
   if(hubTab40===3&&n!==3)discardStory40();
   hubTab40=n;if(page==='ready'){highlight61();toolbar()}
   if(page!=='ready')go('ready');else drawHub40(true);
   break;
  case 'hAssess':beginAssessment40();break;
  case 'hRevise':beginAssessment40('revision');break;
  case 'hFocus':beginAssessment40('focus',v);break;
  case 'hHistory':reviewAssessment40(record40().history[n]);break;
  case 'hReveal':reveal40();break;
  case 'hRate':rate40(n);break;
  case 'hDrill':if(modal.open)closeModal();coachFix(byId(v));break;
  case 'hNextCase':case 'hPatch':case 'hResetCase':case 'hRerun':incidentAction40(op,n);break;
  case 'hMethod':ports40().method=v;drawHub40();break;
  case 'hFile':portView40().s.file=n;drawHub40();break;
  case 'hRunPort':runPort40();drawHub40();$('#portResult40').scrollIntoView({block:'nearest'});break;
  case 'hExport':downloadPort40();break;
  case 'hAllCode':browseCode('',true);break;
  case 'hExercise':openExercise40(n);break;
  default:if(op.startsWith('hStory')||op==='hExample')storyAction40(op,n);
 }
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='portText40')editPort40(el.value);
 if(el.dataset.story40){story40[el.dataset.story40]=el.value;$('[data-do="hStoryStart"]').disabled=!story40.claim.trim()}
 if(el.id==='speech40'){
  story40.takes[story40.step]=el.value;
  $('#feedback40').textContent=storyFeedback40(el.value,storyQuestions40()[story40.step][3]);
 }
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='portText40'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){
  e.preventDefault();runPort40();drawHub40();$('#portResult40').scrollIntoView({block:'nearest'});
 }
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='incident40')room40().selected=+value;
 else if(id==='spec40')ports40().which=+value;
 else if(id==='route40')ports40().route=+value;
 else return;
 drawHub40();$('#'+id)?.focus({preventScroll:true});
});
