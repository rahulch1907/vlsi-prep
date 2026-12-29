'use strict';
function steps62(){
 const e=evidence60(),n=e.lanes.filter(x=>x.ready).length,due=e.patterns.filter(x=>x.due),saved=diary49().current;
 const middle=saved?entry50():due.length?strip60('menu57','Review mistakes',many(due.length,'transfer check')+' due','spark','peach'):
  e.s.due?strip60('nav61','Weak areas',many(e.s.due)+' due for recall','bolt','orange','weakness'):
  strip60('configure59','Company interview','Choose a company and practise a panel','people','blue');
 return '<div class="route62">'+entry49()+middle+strip60('final60','Final readiness',(e.total==null?n+' of 6 areas covered':e.total+' / 100')+' · '+(logbook60().plans[e.s.job]?'View your week':'Plan your week'),'chart','purple')+'</div>';
}
function weekly62(){
 const plan=logbook60().plans[jobIndex()];
 if(!plan)return strip60('plan60','Build my seven-day plan','Schedule practice around gaps in your interview evidence','calendar','purple');
 const e=evidence60(),open=plan.days.filter(t=>!done60(e,t));
 return strip60('week60','My seven-day plan',(7-open.length)+' of 7 complete'+(open.length?' · '+open[0].title:''),'calendar','purple');
}
function weak62(){
 const s=snapshot49(),e=evidence60(s),target=s.rows.filter(q=>{
  const r=s.records.get(q.id);return weak(q)||r&&(r.due<=s.date||r.score<75||['claim','number','skipped'].includes(r.kind));
 });
 const queue=queue49({...s,rows:target},Math.min(8,target.length),true);
 const rows=s.sampled.slice().sort((a,b)=>a.avg-b.avg);
 return '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel('Review queue',many(target.length),'orange')+
 '<p>Missed answers, overdue reviews and incomplete explanations for '+html(role49())+'.</p>'+
 (queue.length?queue.slice(0,8).map(q=>{
  const r=s.records.get(q.id);
  return action('train49','<span><b>'+html(q.sub)+'</b><small>'+html(q.q)+'</small></span>'+chip60(errors49[r?.kind]||(r?.due&&r.due<=s.date?'Due':'Retry'),'peach'),'coach-choice',q.id);
 }).join(''):callout('Your queue is clear',rows.length?'Try a new area or start a mock interview.':'Start an assessment to identify which topics need work.'))+
 group60(button60('hAssess','Start assessment','',true)+button60('daily49','Today’s practice'))+'</section>'+
 '<section class="card desk-card">'+coachLabel('Specialties',rows.length+' sampled','mint')+
 hint60('Average of your latest practice scores and ratings for each specialty. Open a specialty to try a targeted interview.')+
 rows.map(x=>action('hFocus','<span><b>'+html(x.sub)+'</b><small>'+many(x.scores.length)+' sampled</small></span>'+chip60(x.avg+' / 100',x.avg>=75?'mint':'peach'),'coach-choice',x.sub)).join('')+
 strip60('menu57','Interview memory',many(e.unresolved,'recurring pattern')+' · Try another scenario','spark','peach')+'</section></div>';
}
function readiness62(){
 const e=evidence60(),n=e.lanes.filter(l=>l.ready).length;
 return '<div class="desk-grid x40-grid readiness62"><section class="card desk-card">'+coachLabel('Final readiness',e.total==null?n+' / 6 areas':e.total+' / 100','mint')+
 '<p>'+html(e.label)+'. '+html(e.focus[0].note)+'</p>'+
 '<div class="lanes62">'+e.lanes.map(l=>'<div>'+icon(l.ready?'check':'clock',16)+'<span>'+html(l.title)+'</span><b>'+(l.score==null?'No sample':l.score+' / 100')+'</b></div>').join('')+'</div>'+
 group60(button60('final60','Review evidence','',true)+button60('hHub','Weak areas',6))+
 hint60('The estimate uses recent interviews and practice. Self-ratings stay separate.')+'</section>'+
 '<section class="card desk-card">'+coachLabel('Assessment',role49(),'purple')+
 '<p>Choose the kind of feedback you need.</p>'+
 strip60('xMenu','Adaptive interview','Answer follow-ups and get a rubric breakdown','mic','mint')+
 strip60('hHub','Role assessment','Six self-rated questions, revision and history','case','blue',5)+
 strip60('hHub','Topic check','A self-rated baseline across seven topics','grid','orange',7)+
 '</section></div><div class="coach-entry">'+weekly62()+strip60('menu57','Interview memory','Recheck recurring mistakes with different examples','spark','peach')+'</div>';
}
function coach62(){
 return '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel('Choose a rehearsal',roles[data.mode],'purple')+
 '<p>'+html(coachPitch())+'</p>'+coachList(1,'PDK lifecycle','Practise an engineering handoff','layers','periwinkle')+
 coachList(2,'Company mocks','Select an employer and tailor a panel','people','blue')+
 coachList(3,'Project & English','Refine a technical explanation','mic','mint')+
 (libraryView?'':coachList(4,'Pressure rounds','Defend your answer when the facts change','clock','orange'))+'</section>'+
 '<section class="card desk-card">'+coachLabel('Next steps',role49(),'mint')+entry49()+
 strip60('nav61','Readiness','Assess your answers and review weak areas','chart','mint','ready')+
 strip60('nav61','Voice practice','Record and replay your answer','wave','cyan','voice')+
 entry50()+'</section></div>';
}
function dashboardTopics62(){
 const rows=jobRows();
 return topics().map((name,i)=>{
  const list=rows.filter(q=>q.t===i);if(!list.length)return '';
  const num=list.filter(q=>complete(deepState(q))).length;
  return action('topic',topicTile(i,27)+'<div><h3>'+html(name)+'</h3><span>'+(num?num+' / '+list.length+' drilled':many(list.length))+'</span></div>','topic card',i);
 }).join('');
}
function scope62(){
 return '<div class="scope62">'+(jobIndex()>=0?button60('scope61',focusBank35?'Browse all topics':'Focus on '+html(role49())):'')+
 button60('p35Five','Practise five')+button60('special75','Specialist panels')+button60('scMenu','Analog simulation &amp; device physics')+'</div>';
}

