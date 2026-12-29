'use strict';
const panelJob=()=>Math.max(0,jobIndex());
const bankRows=()=>rowsBank85(page==='cards'||(page==='bank'&&focusBank35)?jobRows():bank());
let focusBank35=false, panelRun=null;
const panelSettings=()=>data.panelPrefs??={pressure:true,format:'full',variants:{}};
const panelLogs=()=>desk().panels35??=[];
function mixedRows35(count){
 const pool=jobRows().filter(q=>!q.key&&(topicFilter<0||q.t===topicFilter));
 const byTopic=new Map();
 for(const q of shuffled(pool))if(!byTopic.has(q.t))byTopic.set(q.t,q);
 const first=shuffled([...byTopic.values()]);
 return first.concat(practicePicks(pool.filter(q=>!first.includes(q)),count)).slice(0,count);
}
function jobPicker(id='job35',selected=jobIndex()){
 return selectBox(id,[[-1,'All roles'],...targetJobs.map((r,i)=>[i,r.name])],selected,'Target role');
}
function setJob35(i){applyJob61(i)}
// The two case variants for each job are independent of the company case.
function unpackPanel(row,mode,kind){
 const [ask,guide,push,reply]=row.turns.slice(4*mode,4*mode+4);
 return {kind,title:row.title,facts:row.story,change:row.change,ask,guide,push,reply};
}
function firmStage(id,mode=data.mode){
 if(id<customOffset)return unpackPanel(firmPanels[id],mode,'Company case');
 // Preserve custom profiles and their units without inventing employer-specific material.
 const firm=getFirm(id),[first,,third]=companyCases(id,mode),delta=1+id%3;
 const change='A calibration check adds '+delta+' '+firm.units+' to every upper bound. The limit stays fixed.';
 const probe=[
  ['Can sample A still clear?','Its original upper bound was '+firm.limit+' '+firm.units+'. The extra margin puts it over the limit.'],
  ['How would you adjust the gate and test its boundary?','Require the reading plus '+2*delta+' '+firm.units+' to stay within the limit. Test equality at '+(firm.limit-2*delta)+' and a value just above.'],
  ['Does the extra allowance change the uncertainty or the reading?','It shifts the upper bound used for release. Keep the raw value intact, version the correction and re-evaluate previous decisions. None clear.'],
  ['What do you do with earlier clearances?','Suspend affected clearances, trace the calibration window and assign independent retests before disposition. None of the three currently clears.']
 ][mode];
 const item=[third,first,first,first][mode];
 return {kind:'Custom case',title:first.label,facts:first.detail,change,ask:item.q,guide:item.a,push:probe[0],reply:probe[1]};
}
function paceChoice(){
 return optionStrip('p35Pace',[[1,'Pressure'],[0,'Untimed']],+panelSettings().pressure,'Timing');
}
function firmCaseCard(id){
 const stage=firmStage(id);
 return '<div class="firm-case case35"><span class="desk-caption">Opening question · '+html(roles[data.mode])+'</span><h3>'+html(stage.title)+'</h3><p>'+html(stage.facts)+'</p><b class="firm-prompt">'+html(stage.ask)+'</b></div>'+
 paceChoice()+'<p class="desk-caption">'+(panelSettings().pressure?'At 30 seconds, the interviewer changes the facts. You have 45 seconds to respond.':'Answer at your own pace. Reveal the new facts when you’re ready.')+'</p>'+
 '<div class="actions firm-actions">'+action('p35Case',icon('play',16)+'Start case','btn primary')+action('p35Full','Build full panel','btn secondary small')+'</div>';
}
function firmTabs35(id){
 return coachLabel(firmName(id),roles[data.mode],'mint')+group60(button60('configure59','Role-tailored panel',id,true))+
 '<div class="firm-tags">'+html(firmSectors[getFirm(id).group][0])+' · '+(id>=customOffset?'Custom profile':'60 questions + a two-part case')+'</div>'+
 '<div class="firm-style">'+optionStrip('p35Style',[[0,'Standard mock'],[1,'Case interview']],+(!!firmUI.advanced),'Company interview')+'</div>';
}
function findProbe35(rows,skip,seed){
 const pool=rows.filter(q=>q&&!q.key&&!q.kit&&q.id!==skip);
 // Prefer an unseen counterquestion. Stable IDs make the same panel replayable.
 for(let n=0;n<pool.length;n++){
  const q=pool[(n+seed)%pool.length];
  if(!panelLogs().some(s=>s.ids.includes(q.id)))return q.id;
 }
 return pool[seed%pool.length].id;
}
function buildPanel35(format=panelSettings().format){
 const m=data.mode,firm=coachState().firm,job=panelJob(),prefs=panelSettings();
 const ctx={firm:format==='role'?null:firm,job:format==='case'?null:job,variant:prefs.variants[job]||0,mode:m,pressure:prefs.pressure};
 const ids=[];
 if(format!=='role')ids.push('company');
 if(format==='full'){
  const rows=companyPool(firm).tech.map(byId);
  ids.push(findProbe35(rows,null,firm+job*7+panelLogs().length));
 }
 if(format!=='case'){
  ids.push('role');
  ids.push(findProbe35(jobRows(job,m),ids[1],job*11+panelLogs().length+(ctx.firm||0)));
 }
 return {...ctx,ids};
}
function panelItems(cfg){
 return cfg.ids.map((id,i)=>{
  if(id==='company')return firmStage(cfg.firm,cfg.mode);
  if(id==='role')return unpackPanel(targetJobs[cfg.job].cases[cfg.variant],cfg.mode,'Role case');
  const q=byId(id),probe=angles(q)[0];
  const jobPrompt=cfg.ids.indexOf('role')>=0?i>cfg.ids.indexOf('role'):cfg.roleProbe===id;
  return {kind:jobPrompt?'Role follow-up':'Technical panel',title:q.sub,ask:q.q,guide:q.a,
   facts:'',change:probe.context||'',push:probe.p,reply:probe.a};
 });
}
function panelName(cfg){
 return [cfg.firm==null?'':firmName(cfg.firm),cfg.job==null?'':targetJobs[cfg.job].name].filter(Boolean).join(' · ');
}
function panelHistory35(){
 const list=panelLogs();
 if(!list.length)return '';
 return '<section class="card desk-card p35-history">'+coachLabel('Case & pressure history',roles[data.mode],'mint')+
 list.map((log,i)=>{
  const correct=log.marks.filter(Boolean).length;
  return (i===4?'<details class="fold"><summary>Earlier panels · '+(list.length-4)+'</summary>':'')+
   '<div class="p35-log"><div><b>'+html(panelName(log))+'</b><small>'+displayDay(log.date)+' · '+(log.pressure?'Pressure':'Untimed')+' · '+correct+' / '+log.marks.length+' covered</small></div>'+
   '<div class="actions">'+action('p35Past','Review','text-btn',log.stamp)+
   (correct<log.marks.length?action('p35Retry','Retry missed','btn secondary small',log.stamp):action('p35Repeat','Repeat','btn secondary small',log.stamp))+'</div></div>';
 }).join('')+(list.length>4?'</details>':'')+'</section>';
}
function panelPage35(){
 const st=coachState(),prefs=panelSettings(),job=panelJob(),target=targetJobs[job];
 if(!getFirm(st.firm))st.firm=0;
 const config=buildPanel35(),stages=panelItems(config),timed=prefs.pressure,full=prefs.format==='full';
 const choose=(label,box)=>'<label class="desk-field">'+label+box+'</label>';
 const rows=jobRows(job);
 return '<div class="coach-split p35-grid"><section class="card desk-card p35-setup">'+coachLabel('Interview setup',roles[data.mode],'purple')+
 optionStrip('p35Format',[['full','Full panel'],['role','Role only']],prefs.format,'Round type')+
 '<p class="hint">Panel role · '+html(target.name)+(jobIndex()<0?' (default for All roles)':'')+'</p>'+
 (full?choose('Company',selectBox('p35Firm',firmList().map(r=>[r.id,r.name]),st.firm,'Company')):'')+
 choose('Role case',selectBox('p35Variant',target.cases.map((c,i)=>[i,c.title]),config.variant,'Role case'))+
 '<div class="p35-pace"><b>Timing</b>'+paceChoice()+'</div>'+
 '<p class="desk-caption">'+(timed?'Each interviewer interrupts after 30 seconds. You get 45 seconds for the follow-up before the panel moves on.':'Finish each opening answer, then ask for the follow-up. There’s no time limit.')+'</p>'+
 '<div class="actions">'+action('p35Start',icon('play',17)+'Start '+(timed?'pressure round':'rehearsal'),'btn primary')+
 action('p35RoleBank',many(rows.length)+' for this role','text-btn')+'</div></section>'+
 '<section class="card desk-card p35-preview">'+coachLabel('Your panel',timed?fmtTime(stages.length*75):'Untimed','mint')+
 '<p>'+many(stages.length*2)+' · '+html(coachPitch())+'</p><ol>'+stages.map((s,i)=>
 '<li>'+tile(['case','layers','mic','chat'][i+(full?0:2)],['purple','blue','mint','peach'][i+(full?0:2)],19)+
 '<div><small>'+html(s.kind)+'</small><b>'+html(s.title)+'</b></div></li>').join('')+'</ol>'+
 '<p class="desk-caption">Speak aloud or type. Review the suggested answers and rate yourself at the end. You can record each opening and follow-up separately.</p></section></div>'+
 '<p class="hint firm-note">These are fictional interviews. The company and role cases are separate scenarios. Technical follow-ups come from your career question bank.</p>'+panelHistory35();
}

// A stage has two turns. One textarea survives the interruption so that a
// candidate can finish a sentence without losing the caret or existing notes.
function launchPanel35(cfg){
 clearInterval(interval);
 const items=panelItems(cfg);
 panelRun={cfg,items,at:0,notes:items.map(()=>''),marks:items.flatMap(()=>[null,null]),times:[],expired:[],state:'running'};
 present35(Date.now());
 if(cfg.pressure)interval=setInterval(()=>tick35(Date.now()),200);
}
function present35(now){
 const s=panelRun,t=s.items[s.at],timed=s.cfg.pressure;
 s.challenge=false;s.since=now;
 const label=panelName(s.cfg);
 show(modalHead(html(t.title))+
 '<div class="p35-caption">'+html(label)+' · '+html(roles[s.cfg.mode])+'</div>'+
 '<div class="desk-top"><span id="p35Step" class="tag purple">'+html(t.kind)+' · '+(s.at+1)+' / '+s.items.length+'</span><b id="p35Clock"></b></div>'+
 '<progress aria-label="Panel progress" id="p35Progress" value="'+(2*s.at+1)+'" max="'+(2*s.items.length)+'"></progress>'+
 (t.facts?callout('Case facts',t.facts):'')+
 '<h3 class="prompt" id="p35Opening">'+html(t.ask)+'</h3>'+
 '<div aria-live="assertive" aria-atomic="true" id="p35Update"></div>'+
 '<div id="v41Pressure">'+voice41.box(s,s.at*2,t.ask,timed?30:0,'modal','Pressure · Opening')+'</div>'+
 '<textarea id="p35Draft" rows="4" maxlength="3500" autocomplete="off" placeholder="Speak aloud or jot down your answer here" aria-label="Notes for both answers"></textarea>'+
 '<p class="hint">Notes stay here through the follow-up and clear when you close the panel.</p>'+
 '<div class="actions end" id="p35Controls">'+action('p35Push','Get follow-up '+icon('right',16),'btn primary')+'</div>','guide-modal coach-dialog p35-dialog');
 clock35(now);
}
function clock35(now){
 const s=panelRun,clock=$('#p35Clock');
 if(!clock)return;
 const left=Math.max(0,Math.ceil(((s.challenge?45000:30000)-(now-s.since))/1000));
 clock.textContent=s.cfg.pressure?fmtTime(left)+(s.challenge?' left':' to follow-up'):'Untimed';
}
function interrupt35(now,automatic=false){
 const s=panelRun,t=s.items[s.at];
 if(s.challenge)return;
 s.times.push(Math.max(0,Math.round((now-s.since)/1000)));
 s.challenge=true;s.since=now;voice41.turn();
 $('#v41Pressure').innerHTML=voice41.box(s,s.at*2+1,t.push,s.cfg.pressure?45:0,'modal','Pressure · Follow-up');
 const controls=$('#p35Controls'),hadFocus=controls?.contains?.(document.activeElement);
 $('#p35Update').innerHTML='<section class="p35-interruption"><b>'+icon('mic',17)+(automatic?'Interviewer interruption':'Interviewer follow-up')+'</b>'+
 (t.change?'<p>'+html(t.change)+'</p>':'')+'<h3>'+html(t.push)+'</h3></section>';
 $('#p35Progress').value=2*s.at+2;
 $('#p35Opening').className='p35-earlier';
 controls.innerHTML=action('p35Next',s.at===s.items.length-1?'Review answers':'Next interviewer '+icon('right',16),'btn primary');
 if(hadFocus)controls.querySelector('button').focus({preventScroll:true});
 clock35(now);
}
function advance35(now,expired=false){
 const s=panelRun;
 if(!s.challenge)return;
 s.times.push(Math.max(0,Math.round((now-s.since)/1000)));
 s.notes[s.at]=$('#p35Draft')?.value||'';
 s.expired.push(expired);
 if(++s.at===s.items.length){
  clearInterval(interval);s.state='review';review35();
 }else present35(now);
}
function tick35(now){
 const s=panelRun;
 if(!s||s.state!=='running'||!s.cfg.pressure)return;
 // When a background tab resumes, honor the original deadlines.
 while(s.state==='running'){
  const deadline=s.since+(s.challenge?45000:30000);
  if(now<deadline){clock35(now);break}
  if(!s.challenge)interrupt35(deadline,true);
  else advance35(deadline,true);
 }
}
function marks35(i){
 const s=panelRun,mark=s.marks[i];
 if(s.state!=='review')return '<span class="tag '+(mark?'mint':'peach')+'">'+(mark?'Covered':'Needs review')+'</span>';
 return '<div class="desk-strip" role="group" aria-label="Rate answer '+(i+1)+'">'+
 [true,false].map(r=>action('p35Mark',r?'Covered':'Needs review','desk-option',i+'|'+Number(r),'aria-pressed="'+(mark===r)+'"')).join('')+'</div>';
}
function reviewActions35(){
 const s=panelRun,n=s.marks.filter(r=>r===null).length,covered=s.marks.filter(Boolean).length;
 return '<b aria-live="polite">'+(n?n+' left to rate':covered+' / '+s.marks.length+' covered')+'</b><div class="actions">'+
 (s.state==='review'?action('p35Save','Save review','btn primary small','',n?'disabled':''):
 (covered<s.marks.length?action('p35Retry','Retry missed','btn secondary small',s.cfg.stamp):'')+
 action('p35Repeat','Repeat','btn secondary small',s.cfg.stamp)+action('close','Done','btn primary small'))+'</div>';
}
function review35(){
 const s=panelRun;
 show(modalHead(s.state==='review'?'Review your panel':'Saved review')+offerPanel85(s)+
 '<div class="p35-caption">'+html(panelName(s.cfg))+' · '+html(roles[s.cfg.mode])+' · '+(s.cfg.pressure?'Pressure':'Untimed')+'</div>'+
 '<p class="hint">'+(s.state==='review'?'Rate each answer against the suggested reasoning. If you ran out of time or skipped a point, choose Needs review. Choose Save replay to keep these notes.':(storageOK?'Your ratings and timing are saved on this device. Notes are never stored.':'Storage unavailable. This review will last for this tab only.'))+'</p>'+
 feedback64('Self-review',s.state==='review'?'Rate your replies':s.marks.filter(Boolean).length+' / '+s.marks.length+' covered','Compare the opening and follow-up. Explain what changed after the new evidence.',s.state!=='review')+
 s.items.map((t,i)=>'<section class="p35-review"><div class="desk-top"><h3>'+html(t.title)+'</h3><small>'+html(t.kind)+(s.expired[i]?' · Time expired':'')+'</small></div>'+
 (t.facts?'<p>'+html(t.facts)+'</p>':'')+
 (s.notes?.[i]?'<div class="p35-notes"><b>Your notes</b><p>'+html(s.notes[i])+'</p></div>':'')+
 [0,1].map(j=>{
  const k=i*2+j;
  return '<div class="p35-answer"><small>'+(j?'Follow-up':'Opening')+' · '+fmtTime(s.times[k])+'</small>'+
   (j&&t.change?'<p>'+html(t.change)+'</p>':'')+'<b>'+html(j?t.push:t.ask)+'</b>'+
   voice41.replay(s,k)+inline42(s,k,'',j?t.reply:t.guide,j?t.push:t.ask,false,j?previous52(s,k):null)+callout('Suggested answer',j?t.reply:t.guide)+'<div id="p35Rate'+k+'">'+marks35(k)+'</div></div>';
 }).join('')+'</section>').join('')+
 '<div class="p35-foot" id="p35Actions">'+reviewActions35()+'</div>','guide-modal p35-dialog');
}
function savePanel35(){
 const s=panelRun;
 if(!s||s.state!=='review'||s.marks.includes(null))return;
 const logs=panelLogs(),stamp=Date.now();
 // Explicit fields only. No typed notes, raw questions or answer guides.
 const {ids,job,variant,firm,mode,pressure,roleProbe}=s.cfg;
 const log={stamp,date:dayKey(),ids,job,variant,firm,mode,pressure,roleProbe,marks:s.marks,times:s.times,expired:s.expired};
 logs.unshift(log);logs.splice(60);
 s.cfg=log;s.state='saved';save();refreshBehind();review35();
}
function reopen35(stamp,op){
 const log=panelLogs().find(r=>r.stamp===stamp);
 if(!log)return;
 if(op==='p35Past'){
  clearInterval(interval);
  panelRun={cfg:log,items:panelItems(log),marks:log.marks,times:log.times,expired:log.expired,state:'saved'};
  review35();return;
 }
 const cfg={...log};
 if(op==='p35Retry'){
  const index=log.ids.indexOf('role');
  cfg.roleProbe=index>=0?log.ids[index+1]:log.roleProbe;
  cfg.ids=log.ids.filter((_,i)=>!log.marks[2*i]||!log.marks[2*i+1]);
 }
 if(cfg.ids.length)launchPanel35(cfg);
}
function openPanel35(full=false){
 if(libraryView)libraryView=false;
 if(full)panelSettings().format='full';
 coachView=4;go('coach');
}
function panelAction35(el){
 const op=el.dataset.do;
 if(!op?.startsWith('p35'))return;
 const v=el.dataset.v||'',n=Number(v),s=panelRun;
 switch(op){
 case 'p35Style':firmUI.advanced=!!n;paintFirmSetup();return;
 case 'p35Pace':panelSettings().pressure=!!n;save();if(coachView===2)paintFirmSetup();else refreshBehind();return;
 case 'p35Format':panelSettings().format=v;save();refreshBehind();return;
 case 'p35Open':openPanel35();return;
 case 'p35Full':openPanel35(true);return;
 case 'p35RoleBank':data.job35=panelJob();save();go('bank');return;
 case 'p35Bank':go('bank');return;
 case 'p35Five':start(practicePicks(jobRows()),'Role practice');return;
 case 'p35Case':launchPanel35(buildPanel35('case'));return;
 case 'p35Start':save();launchPanel35(buildPanel35());return;
 case 'p35Push':case 'p35Next':{
  if(!s||s.state!=='running')return;
  const now=Date.now(),at=s.at;
  tick35(now);
  if(s.state!=='running'||at!==s.at)return;
  if(op==='p35Push')interrupt35(now);else advance35(now);
  return;
 }
 case 'p35Mark':{
  if(s?.state!=='review')return;
  const [i,mark]=v.split('|').map(Number);
  s.marks[i]=!!mark;
  const holder=$('#p35Rate'+i);holder.innerHTML=marks35(i);
  holder.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  $('#p35Actions').innerHTML=reviewActions35();return;
 }
 case 'p35Save':savePanel35();return;
 case 'p35Past':case 'p35Repeat':case 'p35Retry':reopen35(n,op);return;
 }
}
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='job35')setJob35(+value);
 if(id==='p35Firm'||id==='p35Variant'){
  if(id==='p35Firm'){
   coachState().firm=+value;
   firmUI.query='';firmUI.sector='all';
  }else panelSettings().variants[panelJob()]=+value;
  save();refreshBehind();$('#'+id)?.focus({preventScroll:true});
 }
});
