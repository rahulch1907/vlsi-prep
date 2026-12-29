'use strict';
// Compact, per-career practice records. Text, speech, quotes and draft code
// are deliberately absent from the learning history.
const diary49=(m=data.mode)=>(data.practice49??={})[m]??={entries:{},days:{},runs:[]};
const role49=(k=jobIndex())=>k<0?'All roles':targetJobs[k]?.name||'All roles';
const average49=a=>a.length?Math.round(a.reduce((a,b)=>a+b,0)/a.length):null;
const errors49={
 skipped:'No answer',claim:'Conflicting claim',number:'Value or unit',why:'Missing mechanism',proof:'Insufficient verification',boundary:'Unstated boundary',scope:'Off topic',role:'Missing role decision',recall:'Missed recall',communication:'Unclear wording',code:'Failed test cases',diagnosis:'Incorrect diagnosis'
};
function mistake49(r){
 if(!r?.words&&!r?.measurement)return 'skipped';
 if(r.measurement&&!r.matched)return 'number';
 if(r.conflict)return 'claim';
 if(r.points?.[5]<5&&r.total<70)return 'communication';
 return r.total<75?(errors49[r.band]?r.band:'recall'):'';
}
function log49(q,score,kind='',source='practice',date=dayKey()){
 if(!q||q.mode!==data.mode||!Number.isFinite(score))return;
 score=Math.max(0,Math.min(100,Math.round(score)));
 if(typeof event85==='function'&&q.id&&kind!=='skipped'&&date===dayKey()){
  if(source!=='rating'&&source!=='assessment')event85('score',q,score);
  else event85('rated',q,score);
 }
 const rec=diary49(),old=rec.entries[q.id],same=old?.date===date;
 const pass=score>=75&&!['claim','number','skipped'].includes(kind);
 const delayed=!!old&&!same&&date>=old.due;
 // Only successful recalls on different scheduled dates extend the interval.
 const streak=pass?(old?.streak||0)+(delayed||!old?.streak?1:0):0;
 const due=same&&pass&&old.streak?old.due:plusDays(date,pass?[1,2,4,7,14,30][Math.min(5,streak)]:score>=55&&kind!=='claim'?2:1);
 const flags={...old?.flags};
 if(kind&&errors49[kind])flags[kind]=(flags[kind]||0)+1;
 const graded=!['rating','assessment'].includes(source)&&kind!=='skipped';
 const previous=gradedRecord60(old);
 const dueTest=graded&&previous&&previous.date<date&&date>=previous.due;
 const fix=rec.studio100?.notes?.[q.id];if(fix)fix.date=due;
 rec.entries[q.id]={graded60:graded?{score,date,due}:previous,lastDelay:dueTest?date:old?.lastDelay,delayScore:dueTest?score:old?.delayScore,date,due,streak,score,prior:old?.score??null,attempts:(old?.attempts||0)+1,misses:(old?.misses||0)+Number(!pass),retained:(old?.retained||0)+Number(delayed&&pass),delayed:(old?.delayed||0)+Number(delayed),flags,kind,source};
 const day=rec.days[date]??=[];
 if(kind!=='skipped'&&!q.key&&!day.includes(q.id))day.push(q.id);
 for(const day of Object.keys(rec.days).sort().slice(0,-31))delete rec.days[day];
 data.seen[q.id]=1;
}
function recordAdaptive49(s,total){
 const first=s.results[0];
 const error=s.results.map(mistake49).find(v=>v==='claim'||v==='number')||mistake49(first)||mistake49(s.results.at(-1));
 mark57(s.q,s.results.find(r=>r.conflict));
 log49(s.q,total,error,'adaptive');
}
function snapshot49(m=data.mode,job=jobIndex(),date=dayKey()){
 const rec=diary49(m),rows=jobRows(job,m).filter(q=>!q.key),old=data.review42?.[m]?.adaptive||{},seen=rec.entries;
 const areas=new Map(),types={},records=new Map();
 let due=0,delayed=0,retained=0;
 const completed=new Set(rec.days[date]||[]),today=rows.filter(q=>completed.has(q.id)).length;
 const scores=[];
 for(const q of rows){
  let e=seen[q.id];
  if(!e){
   const past=old[q.id],check=data.career31?.[m]?.readiness?.results?.[q.id];
   const flag=weak(q);
   const score=flag?35:past?.total??(past?Math.round(100*past.score/12):check?check.rating*50:covered(q)?80:null);
   if(score!=null)e={score,date:'',due:check?.due||'',kind:score<60?'recall':'',flags:{},misses:flag?1:0,source:past?'adaptive':'rating'};
  }
  const group=areas.get(q.sub)||{sub:q.sub,scores:[],n:0,misses:0};
  group.n++;areas.set(q.sub,group);
  if(!e)continue;
  records.set(q.id,e);scores.push(e.score);group.scores.push(e.score);
  group.misses+=Number(e.score<65||['claim','number','skipped'].includes(e.kind));
  if(e.due&&e.due<=date)due++;
  delayed+=e.delayed||0;retained+=e.retained||0;
  for(const [k,n] of Object.entries(e.flags||{}))types[k]=(types[k]||0)+n;
 }
 const subjects=[...areas.values()].map(area=>({...area,avg:average49(area.scores)}));
 const sampled=subjects.filter(a=>a.scores.length);
 const avg=average49(scores),level=avg==null||scores.length<3?1:avg<55?0:avg>=80?2:1;
 return {rows,records,subjects,sampled,scores,avg,level,job,mode:m,due,types,delayed,retained,today,date};
}
function tier49(q){
 if(q.sc43)return q.slot<=2?0:q.slot<=5?1:2;
 if(q.deck)return q.deck.origin?0:q.deck.t.tests.length>7?2:1;
 if(q.kit)return 1;
 if(!q.c)return 0;
 return [0,1,1,2,2,1,2,2][q.slot]??1;
}
function queue49(s,n=3,includeToday=false){
 const scores=new Map(s.subjects.map(g=>[g.sub,g.avg]));
 const rank=q=>{
  const r=s.records.get(q.id),area=scores.get(q.sub);
  const miss=r&&(r.score<60||['claim','number','skipped'].includes(r.kind));
  const priority=r?.due&&r.due<=s.date?130:miss?100:r?0:45;
  return priority+priority100(q,r)+(miss?20:0)+(r?Math.min(12,r.misses||0)*2:0)+(area!=null&&area<60?12:0)-Math.abs(tier49(q)-s.level)*6;
 };
 const a=s.rows.filter(q=>includeToday||s.records.get(q.id)?.date!==s.date).map((q,i)=>({q,r:rank(q),i})).sort((a,b)=>b.r-a.r||a.i-b.i);
 const out=[];
 for(let phase=0;phase<3&&out.length<n;phase++){
  for(const {q} of a){
   if(out.includes(q)||phase===0&&out.some(x=>x.sub===q.sub)||phase<2&&out.some(x=>x.family===q.family))continue;
   out.push(q);if(out.length===n)break;
  }
 }
 return out;
}
function choose49(t){
 const s=snapshot49();s.rows=s.rows.filter(q=>q.t===t);
 return queue49(s,1)[0]||queue49(s,1,true)[0];
}
function next49(s,q){
 const r=s.records.get(q.id);
 if(r?.due&&r.due<=s.date)return 'Recall due · '+displayDay(r.due);
 if(r&&r.score<65)return 'Revisit · '+(errors49[r.kind]||'Earlier miss');
 if(!r)return ['Foundation','Applied practice','Stretch question'][tier49(q)];
 return 'Review · '+r.score+' / 100';
}
function meter49(label,score){
 return '<div class="meter"><div><span>'+html(label)+'</span><b>'+(score==null?'No sample':score+'%')+'</b></div><progress aria-label="'+html(label)+'" max="100" value="'+(score??0)+'"></progress></div>';
}
function entry49(){
 const n=(diary49().days[dayKey()]||[]).filter(id=>byId(id)&&!byId(id).key&&(jobIndex()<0||targetJobs[jobIndex()].topics.includes(byId(id).sub))).length;
 return action('daily49',tile('calendar','mint',21)+'<span><b>Today’s practice</b><small>'+Math.min(3,n)+' / 3 questions · '+html(role49())+'</small></span>','card pv-launch');
}
function plan49(){
 const s=snapshot49(),remaining=Math.max(0,3-s.today),list=queue49(s,remaining||3),gaps=s.sampled.slice().sort((a,b)=>b.misses-a.misses||a.avg-b.avg);
 const patterns=Object.entries(s.types).filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]);
 const last=s.rows.map(q=>[q,s.records.get(q.id)]).filter(([,r])=>r?.due).sort((a,b)=>a[1].due.localeCompare(b[1].due));
 const score=s.avg==null?'No scores yet':s.avg+' / 100';
 show(modalHead('Today’s practice')+'<div class="v41-prompt"><div class="desk-top"><span class="tag purple">'+roles[data.mode]+'</span></div>'+
 '<label class="desk-field">Workspace target role'+jobPicker('jobDaily61')+'</label>'+
 '<h2>'+(remaining?remaining+' more today':'Daily goal reached')+'</h2><p>'+[ 'Rebuild the basics with shorter interviews.', 'Explain the method, then defend it with a test.', 'Take the harder questions and challenge your assumptions.' ][s.level]+' '+(remaining?'':'These extra questions are optional.')+'</p>'+
 '<div class="v42-readout"><span>'+s.due+' due</span><span>'+s.today+' today</span><span>'+[3,5,5][s.level]+' turns each</span></div>'+
 list.map(q=>'<section class="v42-block"><div class="desk-top"><b>'+html(q.sub)+'</b><small>'+html(next49(s,q))+'</small></div><p>'+html(q.q)+'</p><div class="actions">'+action('train49','Start interview','btn primary small',q.id)+action('question','Quick answer','btn secondary small',q.id)+'</div></section>').join('')+
 '<h3>Practice average · '+score+'</h3><p class="v42-muted">'+s.scores.length+' of '+s.rows.length+' open questions sampled across '+s.sampled.length+' of '+s.subjects.length+' subjects. This is the mean of your latest practice scores and ratings in this role. A small sample can be misleading.</p>'+
 (s.delayed?'<p>Delayed recall · '+s.retained+' of '+s.delayed+' successful on a later review date.</p>':'<p class="v42-muted">Delayed recall appears after you return on or after a scheduled review date.</p>')+
 (gaps.length?fold('Subjects to revisit',gaps.slice(0,12).map(g=>meter49(g.sub+' · '+g.scores.length+' sampled',g.avg)).join('')):'')+
 (patterns.length?fold('Recurring mistakes',patterns.map(([k,n])=>'<p>'+html(errors49[k])+' · '+n+' attempts</p>').join(''),true):'')+
 (last.length?fold('Revision schedule',last.slice(0,10).map(([q,r])=>'<div class="v42-block"><b>'+html(q.sub)+' · '+displayDay(r.due)+'</b><p>'+html(q.q)+'</p><span class="hint">'+r.score+' / 100'+(r.prior!=null?' · Previous '+r.prior:'')+(r.attempts?' · '+r.attempts+' attempt'+(r.attempts===1?'':'s'):' · Earlier rating')+'</span>'+action('train49','Review','btn secondary small',q.id)+'</div>').join('')+'<p class="hint">Strong recalls move from 2 to 4, 7, 14 and 30 days. A miss returns in 1 or 2 days. Repeating a question today cannot increase its interval.</p>'):'')+
 '<div class="actions">'+action('close','Done','btn primary small')+'</div></div>','guide-modal');
}
document.addEventListener('change',e=>{
 if(e.target.id==='jobDaily61'){
  setJob35(+e.target.value);plan49();
  $('#jobDaily61')?.focus({preventScroll:true});
 }
});

