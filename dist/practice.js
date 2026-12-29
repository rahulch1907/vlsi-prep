'use strict';
// Local practice history. Dates are device-local calendar days, not 24 h timers.
const studyIntervals=[1,3,7,14,30];
const codePractice=()=>desk().practice??={schedule:{},runs:[],daily:null};
const plusDays=(key,n)=>{const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dayKey(d)};
let practiceClock=null,recallBuffer=null;
function resetPractice(){practiceClock=null;recallBuffer=null}
function activeTime(now=Date.now()){
 const id=data.mode+'-'+desk().codeAt;
 if(practiceClock?.id!==id)practiceClock={id,ms:0,at:now};
 const gap=now-practiceClock.at;
 if(gap>=0&&gap<=90000)practiceClock.ms+=gap;
 practiceClock.at=now;return practiceClock.ms;
}
for(const event of ['focusin','input','pointerdown','keydown'])document.addEventListener(event,e=>{
 if(page==='code'&&!modal.open&&!document.hidden)activeTime();
},true);
document.addEventListener('visibilitychange',()=>{if(practiceClock)practiceClock.at=Date.now()});
function nextReview(old,pass,date){
 if(!pass)return {step:-1,date,last:date,pass:false};
 const step=old?.pass?(date>=old.date?Math.min(4,old.step+1):old.step):0;
 return {step,date:old?.pass&&date<old.date?old.date:plusDays(date,studyIntervals[step]),last:date,pass:true};
}
function dueTasks(date=dayKey()){
 const {schedule}=codePractice();
 return Object.entries(schedule).filter(([i,s])=>s.date<=date&&codingTasks[i])
 .sort((a,b)=>Number(a[1].pass)-Number(b[1].pass)||a[1].date.localeCompare(b[1].date)).map(([i])=>codingTasks[i]);
}
function practiceDaily(){
 const p=codePractice(),date=dayKey();
 if(p.daily?.date===date)return p.daily.picks.map(i=>codingTasks[i]);
 const due=dueTasks(date);
 const focus=practiceMetrics().weak[0];
 const picks=due.slice(0,3);
 const choose=pool=>{
  if(picks.length>=3)return;
  const a=pool.filter(t=>!picks.includes(t)&&!p.schedule[t.index]&&!desk().code[t.index]?.pass);
  if(a.length)picks.push(a[(dayNumber()+picks.length*13+data.mode)%a.length]);
 };
 if(focus)choose(focusCode().filter(t=>t.lang===focus.lang&&t.area===focus.area));
 choose(roleLang()[['Python','SVRF','RS','PVL','Tcl','Perl','Shell'][dayNumber()%7]]);
 choose(roleLang()[['SVRF','RS','PVL'][(dayNumber()+data.mode)%3]]);
 for(const lang of langNames)choose(roleLang()[lang]);
 for(const t of focusCode()){if(picks.length===3)break;if(!picks.includes(t))picks.push(t)}
 p.daily={date,picks:picks.map(t=>t.index)};save();
 return picks;
}
function rememberRun(t,source,results,date=dayKey(),duration=activeTime()){
 const p=codePractice(),failed=results.flatMap((r,i)=>r.ok?[]:[i]),pass=!failed.length;
 const previous=p.schedule[t.index];
 p.schedule[t.index]=nextReview(previous,pass,date);
 const ms=Math.max(0,Math.floor(duration));
 p.runs.unshift({t:t.index,source,failed,date,ms,pass,retry:!!recallBuffer,stamp:Date.now()});
 p.runs.length=Math.min(300,p.runs.length);
 if(p.runs[50])delete p.runs[50].source;
 practiceClock=null;
}
const medianTime=rows=>{
 const times=rows.map(r=>r.ms).filter(n=>n>=1000).sort((a,b)=>a-b),mid=Math.floor(times.length/2);
 return times.length?fmtTime((times[mid]+times[times.length-1-mid])/2000):'—';
};
function practiceMetrics(){
 const p=codePractice(),topics=new Map(),byLang=langNames.map(lang=>({lang,n:0,passed:0,review:0,due:0}));
 const date=dayKey(),due=dueTasks(date);
 for(const t of focusCode()){
  const s=p.schedule[t.index],legacy=desk().code[t.index];
  if(!s&&!legacy?.pass&&!legacy?.tried&&!legacy?.review)continue;
  const lang=byLang[langNames.indexOf(t.lang)],pass=s?s.pass:!!legacy.pass;
  lang.n++;if(pass)lang.passed++;else lang.review++;
  if(s?.date<=date)lang.due++;
  const key=t.lang+'-'+t.area;
  if(!topics.has(key))topics.set(key,{lang:t.lang,area:t.area,n:0,miss:0,index:null});
  const row=topics.get(key);row.n++;
  if(!pass){row.miss++;row.index??=t.index}
 }
 return {byLang,due,weak:[...topics.values()].filter(r=>r.miss).sort((a,b)=>b.miss-a.miss||a.n-b.n)};
}
function practicePanel(tab=0){
 const p=codePractice(),{due,weak,byLang}=practiceMetrics(),date=dayKey();
 const tabs=optionStrip('cpTab',[[0,'Today'],[1,'Schedule'],[2,'History'],[3,'Skills'],[4,'Week']],tab,'Coding insights');
 const row=(t,status)=>action('cpRecall','<span><b>'+html(t.title)+'</b><small>'+t.lang+' · '+html(t.area)+'</small></span><span>'+html(status)+'</span>'+icon('right',15),'coach-choice',t.index);
 let body='';
 if(tab===0){
  const daily=practiceDaily();
  body='<h3>Daily challenge</h3><p>Three exercises selected from due reviews, weaker topics and fresh problems. Start from the original code in a separate practice buffer.</p>'+
  daily.map(t=>row(t,p.schedule[t.index]?.last===date?p.schedule[t.index].pass?'Passed':'Retry':'Practice')).join('')+
  '<h3>Needs attention</h3>'+(weak.length?weak.slice(0,5).map(a=>action('cpRecall','<b>'+html(a.lang+' · '+a.area)+'</b><span>'+a.miss+' of '+a.n+' missed</span>'+icon('right',16),'coach-choice',a.index)).join(''):'<p>No failed exercises yet. Run the supplied tests to update this list.</p>');
 }else if(tab===1){
  const future=Object.entries(p.schedule).filter(([i,s])=>s.date>date).sort((a,b)=>a[1].date.localeCompare(b[1].date));
  body='<h3>'+due.length+' due now</h3><p>Failed runs are due today. Pass a due exercise to move through 1, 3, 7, 14 and 30 day intervals. Early repeats keep the existing date.</p>'+
   due.map(t=>row(t,p.schedule[t.index].pass?'Recall':'Retry')).join('')+
   '<h3>Upcoming · '+future.length+'</h3>'+future.map(([i,s])=>row(codingTasks[i],displayDay(s.date))).join('');
 }else if(tab===2){
  const current=desk().codeAt,rows=p.runs.filter(r=>r.source!=null);
  body='<h3>Solution history</h3><p>The latest 50 tested versions per career stay in this browser. Restoring replaces the saved draft for that exercise. Undo edit restores the previous draft.</p>'+
   (rows.length?rows.map((r,i)=>{
    const t=codingTasks[r.t];
    return fold(t.lang+' · '+t.title+' · '+(r.pass?'Pass':'Retry'),'<small>'+displayDay(r.date)+' · '+fmtTime(r.ms/1000)+' active · '+(t.tests.length-r.failed.length)+' / '+t.tests.length+' passed</small>'+codeText(r.source)+
     '<div class="actions">'+action('cpRestore','Restore version','btn secondary small',i)+action('cpRecall','Recall','btn primary small',r.t)+'</div>',i===0&&r.t===current);
   }).join(''):'<p>No saved runs yet.</p>');
 }else if(tab===3){
  body='<h3>Readiness by language</h3><p>Latest tested outcomes, including recall. Unattempted exercises are excluded from the fraction. Times are medians for passing runs.</p>'+
  byLang.map(l=>action('codeLanguage',languageIcon(l.lang)+'<span><b>'+l.lang+'</b><small>'+l.n+' / '+roleLang()[l.lang].length+' tried · '+l.due+' due · '+medianTime(p.runs.filter(r=>r.pass&&codingTasks[r.t].lang===l.lang))+' median</small></span><span>'+(l.n?l.passed+' / '+l.n+' passed':'Unrated')+'</span>','coach-choice',l.lang)).join('');
 }else{
  const rows=p.runs.filter(r=>r.date>=plusDays(date,-6)&&r.date<=date),total=rows.filter(r=>r.pass).length;
  const distinct=new Set(rows.map(r=>r.t)).size,recalls=rows.filter(r=>r.retry).length;
  const prior=p.runs.filter(r=>r.date>=plusDays(date,-13)&&r.date<plusDays(date,-6));
  body='<h3>Last seven days</h3>'+callout(total+' / '+rows.length+' runs passed',distinct+(distinct===1?' exercise':' exercises')+' · '+medianTime(rows.filter(r=>r.pass))+' median passing time · '+recalls+(recalls===1?' recall run.':' recall runs.'))+
   Array.from({length:7},(_,i)=>{const d=plusDays(date,i-6),a=rows.filter(r=>r.date===d),done=a.filter(r=>r.pass).length;return '<div class="coach-stat"><b>'+displayDay(d)+'</b><progress max="'+Math.max(1,a.length)+'" value="'+done+'" aria-label="Passed"></progress><span>'+done+' / '+a.length+' passed</span></div>'}).join('')+
   callout('Previous seven days',prior.filter(r=>r.pass).length+' / '+prior.length+' passed · '+medianTime(prior.filter(r=>r.pass))+' median passing time.')+
   '<p>Reports use your latest 300 runs. Active time is an estimate between interactions. Background time, long idle gaps and sub-second timing samples are excluded from the median.</p>';
 }
 show(modalHead('Coding insights')+tabs+'<div class="cp-panel">'+body+'</div>','guide-modal cp-dialog');
}
function practiceHints(t){
 return fold('Progressive hints',
  '<p>1 · '+html(t.probe)+'</p>'+fold('2 · Pick a control','<p>'+html(t.hint)+'</p>'+fold('3 · Check your approach','<p>'+html(t.trap||t.alternative)+'</p>'+codeText(formatFixture(t,t.tests[0].input))+
  '<p>Expected output · '+html(showData(t.tests[0].expected))+'</p>')));
}
function failedProbe(t,results){
 const i=results.findIndex(r=>!r.ok);if(i<0)return '';
 const row=t.tests[i],r=results[i];
 const wanted=showData(row.expected),got=showData(r.actual)??'(no result)';
 let question,reason;
 if(r.error){
  question='Which unsupported statement blocked test '+(i+1)+' before comparison?';
  reason='The simulator reported “'+r.error+'”. Check Supported syntax first, then trace the input to '+wanted+'.';
 }else if(/^[01]{8}$/.test(wanted)&&/^[01]{8}$/.test(got)){
  const pos=[...wanted].findIndex((c,j)=>c!==got[j]);
  question='At bin '+(pos+1)+' from the left, why did your result '+(got[pos]==='1'?'add':'drop')+' coverage?';
  reason='Expected '+wanted[pos]+', observed '+got[pos]+'. Trace each derived layer at that bin. '+t.explain;
 }else if(typeof row.expected==='number'&&typeof r.actual==='number'){
  question='Your result differs by '+(+(r.actual-row.expected).toFixed(6))+'. Which intermediate value would you check first?';
  reason='Recompute test '+(i+1)+' with the same units, sign and rounding. '+t.hint;
 }else{
  question='Test '+(i+1)+' returned '+got.slice(0,110)+' instead of '+wanted.slice(0,110)+'. Which assumption failed?';
  reason=t.hint+' '+(t.trap||t.alternative);
 }
 return fold('Failed test '+(i+1)+' · defend your fix','<p>'+html(question)+'</p>'+codeText(formatFixture(t,row.input))+fold('Check your reasoning','<p>'+html(reason)+'</p>'));
}
function practiceAction(el){
 const n=+el.dataset.v;
 switch(el.dataset.do){
 case 'cpTab':practicePanel(n);return;
 case 'cpRecall':
  codeOpen(n);recallBuffer={id:n,mode:data.mode,draft:{pass:false}};practiceClock=null;paintDesk(true);return;
 case 'cpExit':resetPractice();paintDesk();return;
 case 'cpRestore':{
  const item=codePractice().runs[n];if(!item||item.source==null)return;
  codeOpen(item.t);rewindCode(item.source);toast('Restored. Undo edit returns to your previous draft.');return;
 }
 }
}
const practiceStatus=(t,s)=>recallBuffer?(s.pass?'Recall passed':s.review?'Recall · retry':'Recall'):codeStatus(t);
