'use strict';
// Recruitment simulation. Keep responses, resume text, audio and code out of
// persisted state. A checkpoint has IDs, time and compact review signals only.
const phases50=[
 ['Introduction & résumé',10,2],['Technical fundamentals',20,4],['PDK & physical verification',25,5],
 ['Coding & automation',20,2],['Debugging & practical scenarios',20,2],['Managerial & HR',15,3]
];
const intros50=[
 ['Introduce your background and connect one project to this role. Which part did you personally own?','A reviewer doubts that the result was yours. Describe a test you ran and what it established.'],
 ['Describe one delivered change, your individual contribution and its measurable impact.','A teammate cannot reproduce your result. Which artifact and control would you provide first?'],
 ['Describe a technical decision you owned across teams and the option you rejected.','Which evidence would have reversed that decision? Defend the engineering trade-off.'],
 ['Describe a release or project you led. What did you delegate and what decision remained yours?','One team challenges your impact estimate. How would you validate the baseline and revise the commitment?']
];
const introGuide50=[
 'Use a non-confidential example. State the goal, what you personally did, a specific test and the observed outcome. Separate your contribution from the team result.',
 'Name the original input, a control or comparison, the artifact you inspected, and one conclusion the evidence cannot establish.'
];
const names50=['Introduction','Project defense','Concepts','Application','Device or circuit','Challenge','PDK','Verification','Practical decision','Objection','Cross-domain','Implementation','Code defense','Diagnosis','Recovery plan','Teamwork','Judgment','Final decision'];
const runtime50={};
let active50=null,clock50=null,lastReport50=null;
function entry50(){
 const saved=diary49().current;
 return action('recruit50',tile('people','purple',22)+'<span><b>Recruitment simulation</b><small>'+(saved?'Resume round '+(saved.phase+1)+' · '+html(phases50[saved.phase][0]):'6 rounds · 110 min · Final report')+'</small></span>','card pv-launch');
}
const launches50=()=>'<div class="coach-entry v42-launch">'+entry50()+entry49()+'</div>';
function menu50(){
 const d=diary49(),p=d.current,k=p?.job??jobIndex();
 const history=d.runs.map((r,i)=>action('history50',tile('chart','mint',18)+'<span><b>'+html(role49(r.job))+' · '+r.total+' / 100</b><br><small>'+displayDay(r.date)+' · '+r.done+' of '+r.records.length+' attempted</small></span>','',i)).join('');
 show(modalHead('Recruitment simulation')+'<div class="v41-prompt"><div class="desk-top"><span class="tag purple">'+roles[data.mode]+'</span><small>'+html(role49(k))+'</small></div>'+
 '<h2>Six rounds · 110 minutes</h2><p>Expect 18 tasks, including follow-ups, a Python exercise and a debugging case. The core rounds stay the same across roles. Your career and target shape the questions.</p>'+
 '<div class="v42-block">'+phases50.map(([title,min,n],i)=>'<div class="desk-top"><span>'+(i+1)+'. '+html(title)+'</span><b>'+min+' min</b></div>').join('')+'</div>'+
 (p?'<p>Paused at '+html(phases50[p.phase][0])+' · '+fmtTime(Math.ceil(p.remaining/1000))+' left in this round. The clock restarts when you resume.</p>':
 '<label>One résumé bullet to defend (optional)<textarea rows="2" maxlength="500" id="claim50" placeholder="Use a public or fictional example. Leave out company details." autocomplete="off"></textarea></label>')+
 '<p class="v42-muted">Each round has its own timer. When it ends, the current draft is submitted and unanswered tasks score zero. Choose Pause to take a break or finish early. This browser saves checkpoints and score summaries. Reloading clears your drafts and résumé bullet. Download recordings before closing this window.</p>'+
 '<div class="actions">'+action(p?'resume50':'begin50',p?'Resume simulation':'Start 110-minute simulation','btn primary')+(p?action('end50','Finish early','btn secondary small')+action('discard50','Discard attempt','btn secondary small'):'')+'</div>'+
 (history?'<h3>Previous reports</h3><div class="v41-opts">'+history+'</div>':'')+'</div>','guide-modal');
}
function plan50(m=data.mode,job=jobIndex()){
 const d=diary49(m),idx=d.count||0;
 const s=snapshot49(m,job),group=roleBanks[m].filter(q=>!q.key),used=new Set(),chosen=[];
 function pick(t){
  const pool=group.filter(q=>q.t===t&&!used.has(q.family));
  const matching=pool.filter(q=>job<0||targetJobs[job].topics.includes(q.sub));
  const list=matching.length?matching:pool;
  const seed=(dayNumber()+idx*73+chosen.length*79)%list.length;
  const order=list.slice(seed).concat(list.slice(0,seed));
  const q=queue49({...s,rows:order},1)[0]||order[0];
  used.add(q.family);chosen.push(q.id);return q.id;
 }
 const code=m*4+(idx%4),ids=caseOrder[m],target=ids.filter(i=>job>=0&&targetJobs[job].topics.includes(incidents[i].sub));
 const files=target.length?target:ids;
 return {job,mode:m,code,incident:files[idx%files.length],sequence:[
  'intro','defend',pick(2),pick(6),pick(3),'follow',pick(0),pick(1),pick(job===0||job===4?0:1),'follow','bridge','code','codeTalk','case','caseTalk',pick(5),pick(5),'follow'
 ]};
}
function group50(i){
 let n=0;
 return phases50.findIndex(([, ,size])=>i<(n+=size));
}
function prompt50(s,i){
 const p=s.state,m=p.mode,kind=p.sequence[i],q=byId(kind),code=algorithms42[p.code],c=incidents[p.incident],role=expectations47[m];
 if(q)return {prompt:q.q,answer:q.a,q,personal:q.t===5};
 if(i<2){
  const prior=i===1?s.live[0]:null;
  const quote=prior?.text?.slice(0,220);
  let ask=intros50[m][i];
  if(i===1){
   const targeted=ask52(prior?.text||s.claim,m,[],null,s.claim);
   if(targeted)return targeted;
  }
  if(quote){
   if(!/\b(?:my|I)\b/i.test(prior.text))ask='You described a team result. Which decision was yours, and which part did someone else handle?';
   else if(/\d/.test(prior.text))ask='Defend the number you gave. How did you measure the baseline and rule out a different cause?';
   else if(prior.r?.band==='proof')ask='What could a reviewer inspect to verify your contribution? Name a control and the result you observed.';
  }
  return {prompt:ask+(s.claim?' Use this claim · '+s.claim:''),answer:introGuide50[i],personal:true,quote};
 }
 if(kind==='code')return {prompt:code.title+' · '+code.brief,answer:code.solution+'\n'+code.why,code};
 if(kind==='codeTalk')return {context:code.brief,quote:s.live[i-1]?.text?.slice(0,160),prompt:code.probe+' State a boundary test and the cost of your approach.',answer:code.why+' Test a minimal input, an edge case and a larger input. Explain which data structure drives runtime and memory use.'};
 if(kind==='case')return {prompt:c.brief+' '+c.question,answer:c.choices[c.correct]+' '+c.why[c.correct]+' '+c.proof,case:c};
 if(kind==='caseTalk'){
  const [ask,reply]=c.follow[p.records[i-1]?.correct?1:0];
  return {quote:s.live[i-1]?.text?.slice(0,180),prompt:ask+' What would you fix and how would you qualify the change? '+role,answer:reply+' '+c.fix+' '+c.proof,context:c.brief,files:c.files};
 }
 const ix=kind==='bridge'?i-2:i-1,base=byId(p.sequence[ix]),earlier=s.live[ix];
 let probe;
 if(kind==='bridge')probe=bridge47(base,earlier?.text||'');
 else if(earlier?.r){
  probe=challenge47({items:[{prompt:base.q,answer:base.a}],j:0,q:base,count:5},earlier.r,earlier.text);
 }else{
  const turn=makeTurns(base)[p.records[ix]?.score>=70?2:1];
  probe={prompt:turn[0]+' '+role,answer:turn[1]};
 }
 return {...probe,context:base.q,personal:probe.personal??(base.t===5)};
}
function start50(resume=false){
 const m=data.mode,d=diary49(),existing=d.current;
 if(resume&&!existing||!resume&&existing)return menu50();
 const p=resume?existing:{...plan50(),phase:0,i:0,records:[],remaining:phases50[0][1]*60000,elapsed:0};
 if(!resume)d.count=(d.count||0)+1;
 const s=resume&&runtime50[m]?.state===p?runtime50[m]:{state:p,live:{},claim:resume?'':($('#claim50')?.value||'').trim().slice(0,500),draft:null};
 runtime50[m]=active50=s;lastReport50=null;
 s.end=Date.now()+p.remaining;
 s.tickAt=Date.now();
 d.current=p;save();
 render50();
 clearInterval(clock50);clock50=setInterval(pulse50,500);
}
function remaining50(s,now=Date.now()){
 return Math.max(0,s.end-now);
}
function time50(s){
 const p=s.state,left=remaining50(s);
 return fmtTime(Math.ceil(left/1000))+' left · '+fmtTime(Math.ceil(left/1000)+phases50.slice(p.phase+1).reduce((n,x)=>n+x[1]*60,0))+' total';
}
function checkpoint50(s,now=Date.now()){
 const p=s.state;
 p.remaining=remaining50(s,now);
 p.elapsed+=Math.max(0,Math.min(s.end,now)-s.tickAt);s.tickAt=now;
}
function input50(s){
 const isCode=s.item?.code;
 const take=voice41.take(s,s.state.i);
 const text=isCode?($('#source50')?.value||''):take?.words?.trim()||$('#answer50')?.value||'';
 return {text:text.slice(0,4000),pick:s.pick,take:isCode?null:take};
}
function pause50(launch=true){
 const s=active50;if(!s)return;
 if(launch&&!voice41.ready(s,s.state.i))return;
 if(remaining50(s)===0){pulse50();if(!active50)return;}
 const draft=input50(s);s.draft={text:draft.text,pick:draft.pick};
 checkpoint50(s);
 clearInterval(clock50);active50=null;save();
 if(launch)menu50();
}
function render50(){
 const s=active50,p=s.state,i=p.i,x=s.item=prompt50(s,i),phase=phases50[p.phase];
 const draft=s.draft;s.draft=null;s.pick=draft?.pick??-1;
 const end=group50(i+1)!==p.phase,final=i===p.sequence.length-1;
 const button=final?'Finish & review':end?'Next round':'Submit answer';
 const files=x.case?.files||x.files;
 show(modalHead('Round '+(p.phase+1)+' of 6 · '+phase[0])+'<div class="v41-prompt"><div class="desk-top"><span class="tag purple">Task '+(i+1)+' of 18 · '+names50[i]+'</span><b id="clock50" role="timer">'+time50(s)+'</b></div>'+
 '<progress aria-label="Simulation progress" max="18" value="'+i+'"></progress>'+
 (x.context?fold('Original case','<p>'+html(x.context)+'</p>'):'')+
 (x.quote?callout('From your answer',x.quote):'')+
 '<h2 class="prompt">'+html(x.prompt)+'</h2>'+
 (files?files.map(f=>fold(f.name,codeText(f.text),true)).join(''):'')+
 (x.case?'<div class="v41-opts" aria-label="Diagnosis">'+x.case.choices.map((choice,k)=>action('choice50',html(choice),'',k,'aria-pressed="'+(s.pick===k)+'"')).join('')+'</div>':'')+
 (x.code?codeText('Example input\n'+JSON.stringify(x.code.tests[0].input)+'\nExpected output\n'+JSON.stringify(x.code.tests[0].expected))+
 '<label>Python solution<textarea id="source50" rows="9" class="code-input" autocomplete="off" maxlength="4000" spellcheck="false">'+html(draft?.text??x.code.starter)+'</textarea></label>'+
 '<div class="actions">'+action('test50','Run example','btn secondary small')+'<span class="v42-muted">Six tests on submission</span></div><div id="output50" role="status"></div>'+fold('Supported Python subset','<p>'+html(syntaxHints.Python)+'</p>'):
 voice41.box(s,i,x.prompt,120,'modal','Recruitment · '+names50[i])+
 '<label>'+(x.case?'Explain your diagnosis':'Your answer')+'<textarea id="answer50" rows="5" maxlength="4000" autocomplete="off" placeholder="Type here or add a transcript to your recording.">'+html(draft?.text||'')+'</textarea></label>'+
 '<p class="v42-muted">The selected transcript takes priority. Audio without a transcript is available for playback and needs a typed answer for scoring.</p>')+
 '<div class="actions end">'+action('pause50','Pause','btn secondary small')+action('skip50','Skip','text-btn')+action('send50',button,'btn primary small')+'</div></div>','guide-modal');
}
function sample50(){
 const s=active50;if(!s?.item?.code)return;
 const t=s.item.code,r=checkCode({...t,tests:t.tests.slice(0,1)},$('#source50').value)[0];
 $('#output50').innerHTML=callout(r.ok?'Example passed':'Check the example',r.error||'Your output · '+JSON.stringify(r.actual));
}
function submit50(skip=false){
 const s=active50;if(!s)return;
 if(!remaining50(s))return pulse50();
 if(!voice41.ready(s,s.state.i))return;
 const a=input50(s);
 if(!skip&&s.item.case&&a.pick<0)return toast('Choose the most likely diagnosis.');
 if(!skip&&(!a.text.trim()||a.text===s.item.code?.starter))return toast('Complete your response or choose Skip.');
 const phase=s.state.phase;
 assess50(s,skip?null:a);
 checkpoint50(s);
 if(s.state.i===s.state.sequence.length)return finish50(s);
 if(group50(s.state.i)!==phase)advance50(s,Date.now());
 render50();save();
}
function assess50(s,a){
 const p=s.state,i=p.i,x=s.item,attempt=!!a?.text?.trim()&&a.text!==x.code?.starter;
 const text=attempt?a.text.trim():'',item={score:0,kind:'skipped',attempt,phase:p.phase};
 const local={text,x};
 if(x.q)item.id=x.q.id;
 if(attempt){
  if(x.code){
   const tests=checkCode(x.code,text);local.tests=tests;
   item.passed=tests.filter(t=>t.ok).length;
   item.score=Math.round(100*item.passed/tests.length);
   item.kind=item.passed===tests.length?'':'code';
  }else{
   const priorIndex=i===10?i-2:i-1;
   const follow=[1,5,9,10,12,14,17].includes(i)?{previous:s.live[priorIndex]?.text}:null;
   const r=local.r=reviewText42(text,x.answer,x.prompt,p.mode,!!x.personal,follow);
   item.score=r.total;item.kind=mistake49(r);item.points=r.points;
   if(x.case){
    item.correct=a.pick===x.case.correct;item.pick=a.pick;
    item.score=Math.round(.5*item.score+(item.correct?50:0));
    if(!item.correct)item.kind='diagnosis';
   }
   const t=a.take?.words?.trim()?a.take:null,voice=delivery48(text,t?.stats,t?.seconds);
   item.words=voice.words;item.fillers=voice.fillers;item.repeats=voice.repeats;item.wpm=voice.wpm;item.gaps=voice.gaps;
   item.cues=voice.outline.filter(z=>z[1]).length;
  }
 }
 if(item.id&&!s.early){mark57(x.q,local.r);log49(x.q,item.score,item.kind,'simulation')}
 s.live[i]=local;p.records.push(item);p.i++;
}
function advance50(s,now){
 const p=s.state;p.phase++;p.remaining=phases50[p.phase][1]*60000;s.tickAt=now;s.end=now+p.remaining;
}
function pulse50(){
 const s=active50;if(!s)return;
 const p=s.state,now=Date.now();
 let changed=false;
 while(s.end<=now){
  const end=s.end;
  checkpoint50(s,end);
  assess50(s,changed?null:input50(s));
  while(group50(p.i)===p.phase){
   s.item=prompt50(s,p.i);assess50(s,null);
  }
  if(p.i===p.sequence.length)return finish50(s);
  advance50(s,end);s.item=prompt50(s,p.i);changed=true;
 }
 if(changed){render50();checkpoint50(s,now);save();}
 if(now-s.tickAt>=15000){checkpoint50(s,now);save()}
 const clock=$('#clock50');if(clock)clock.textContent=time50(s);
}
function summary50(p){
 const records=p.records,parts=phases50.map(([,min],k)=>average49(records.filter(x=>x.phase===k).map(x=>x.score)));
 const total=Math.round(parts.reduce((n,x,i)=>n+x*phases50[i][1],0)/110);
 return {records,parts,total,early:!!p.early,job:p.job,mode:p.mode,code:p.code,incident:p.incident,done:records.filter(x=>x.attempt).length,date:dayKey(),elapsed:Math.round(p.elapsed/1000)};
}
function early50(){
 const p=diary49().current;
 if(!p||active50)return;
 const s=runtime50[data.mode]?.state===p?runtime50[data.mode]:{state:p,live:{},claim:''};
 p.early=s.early=true;
 while(p.i<p.sequence.length){
  p.phase=group50(p.i);s.item=prompt50(s,p.i);assess50(s,null);
 }
 finish50(s);
}
function finish50(s){
 clearInterval(clock50);active50=null;
 const p=s.state,d=diary49(p.mode);
 const report=summary50(p);
 delete d.current;delete runtime50[p.mode];d.runs.unshift(report);d.runs.splice(10);
 lastReport50=s;save();refreshBehind();report50(report,s);
}
function improvement50(entry,r){
 const q=byId(entry.id);
 if(entry.phase===3)return action('xCode','Practise '+html(algorithms42[r.code].title),'btn secondary small',r.code);
 if(entry.phase===4)return action('caseOpen','Review '+html(incidents[r.incident].title),'btn secondary small',r.incident);
 if(q)return action('train49','Retry '+html(q.sub),'btn secondary small',q.id);
 return action('daily49','Open today’s practice','btn secondary small');
}
function report50(r,s=null){
 const weak=r.records.map((e,i)=>({...e,i})).filter(e=>e.score<70||e.kind).sort((a,b)=>a.score-b.score);
 const speech=r.records.filter(x=>x.words),paced=speech.filter(x=>x.wpm),gaps=speech.filter(x=>x.gaps!=null);
 const sum=k=>speech.reduce((n,x)=>n+(x[k]||0),0);
 const describe=rows=>rows.length?rows.map(x=>html(phases50[x.i][0])+' · '+x.v).join(', '):'No round in this range yet.';
 const results=r.parts.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);
 const missed=[...new Set(weak.map(x=>byId(x.id)?.sub||(x.phase===3?algorithms42[r.code].pattern:x.phase===4?incidents[r.incident].sub:names50[x.i])))];
 const plan=weak.filter((e,j,a)=>a.findIndex(t=>t.phase===e.phase)===j).slice(0,3);
 const work=['Give a 60-second project example with one personal action and an observable result.','Rework one device or circuit calculation and state the assumption that would break it.','Trace the first difference from input to report. Include a known failure and a passing control.','Repair the function and test an empty input, a boundary and a repeated value.','Trace one failing artifact, propose a fix and name the rerun that would refute it.','Rehearse a disagreement with an owner, deadline and fallback decision.'];
 show(modalHead('Recruitment report')+offerRecruit85(r,s)+'<div class="v41-prompt"><div class="desk-top"><h2>'+r.total+' / 100</h2><span class="tag purple">'+roles[r.mode]+'</span></div>'+
 '<p>'+(r.early?'Finished early · ':'')+html(role49(r.job))+' · '+r.done+' / 18 attempted · '+fmtTime(r.elapsed)+' active</p>'+
 '<p class="v42-muted">Practice estimate. Each round is weighted by its time budget. Skips count as zero. Code uses six tests. Diagnosis and explanation count equally. Wording checks can miss valid reasoning.</p>'+
 '<div class="v42-block">'+phases50.map(([title],i)=>meter49(title,r.parts[i])).join('')+'</div>'+
 feedback64('Local estimate','Six rounds',weak.length?'Rehearse '+names50[weak[0].i]+' before the next simulation.':'Try a different role or shorten your weakest explanation.',true)+
 '<h3>Strengths · 75 and above</h3><p>'+describe(results.filter(x=>x.v>=75))+'</p><h3>Weaknesses · Below 65</h3><p>'+describe(results.filter(x=>x.v<65))+'</p>'+
 '<h3>Mistakes and missed concepts</h3><p>'+html(missed.join(' · ')||'No priority gaps detected.')+'</p>'+
 (weak.length?fold('Review '+weak.length+' flagged tasks',weak.map(e=>'<p>'+html(names50[e.i])+' · '+html(errors49[e.kind]||'Incomplete answer')+' · '+e.score+' / 100</p>').join('')):'')+
 '<h3>Communication</h3><p>'+(speech.length?speech.length+' responses · '+sum('fillers')+' fillers · '+sum('repeats')+' repeated words. '+(paced.length?'Mean pace across '+paced.length+' timed transcripts · '+average49(paced.map(x=>x.wpm))+' wpm. ':'No timed transcript for a pace estimate. ')+(gaps.length?sum('gaps')+' estimated long pauses. ':'')+(speech.some(x=>x.cues<3)?'Practise a conclusion, reason, check and result.':'Keep the evidence when shortening your answer.'):'No spoken transcript or written response to evaluate.')+'</p>'+
 '<h3>Your improvement plan</h3>'+ (plan.length?plan.map((e,j)=>'<section class="v42-block"><b>Day '+(j+1)+' · '+phases50[e.phase][0]+'</b><p>'+work[e.phase]+'</p><div class="actions">'+improvement50(e,r)+'</div></section>').join(''):'<p>Repeat the strongest result on an unfamiliar example at your next scheduled recall.</p>')+
 '<h3>Review each task</h3>'+r.records.map((e,i)=>{
  const local=s?.live[i],q=byId(e.id),task=local?.x;
  const review=local?.r?report46(local.r):'';
  const fallback=q?.a||(i===11?algorithms42[r.code].solution:i===13?incidents[r.incident].fix:'');
  return fold((i+1)+'. '+names50[i]+' · '+e.score+' / 100',
   '<p>'+html(task?.prompt||q?.q||phases50[e.phase][0])+'</p>'+
   (s?voice41.replay(s,i):'')+(local?.text?callout('Your response',local.text):'')+
   (e.kind?'<p>'+html(errors49[e.kind])+'</p>':'')+
   (e.pick!=null?callout('Your diagnosis',incidents[r.incident].choices[e.pick]||'None'):'')+
   (e.passed!=null?'<p>'+e.passed+' / 6 tests passed</p>':'')+
   (local?.tests?local.tests.map((t,k)=>t.ok?'':codeText('Test '+(k+1)+' · '+JSON.stringify(task.code.tests[k].input)+'\nExpected '+JSON.stringify(task.code.tests[k].expected)+'\nObserved '+(t.error||JSON.stringify(t.actual)))).join(''):'')+
   review+((task?.answer||fallback)?callout('Reference answer',task?.answer||fallback):'')+
   (q?answerGuide(q):''));
 }).join('')+
 '<div class="actions">'+action('daily49','Today’s practice','btn secondary small')+action('close','Done','btn primary small')+'</div></div>','guide-modal');
}
function follow50(el){
 const op=el.dataset.do,v=el.dataset.v||'';
 switch(op){
  case 'voice54':open54(v);break;
  case 'review54':critique54();break;
  case 'listen54':audition54(el);break;
  case 'recruit50':menu50();break;
  case 'begin50':start50();break;
  case 'resume50':start50(true);break;
  case 'pause50':pause50();break;
  case 'send50':case 'skip50':submit50(op==='skip50');break;
  case 'test50':sample50();break;
  case 'choice50':if(active50){active50.pick=Number(v);$$('[data-do="choice50"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))}break;
  case 'end50':show(modalHead('Finish early?')+'<p>Your report will include the answers you submitted. The current draft and all remaining tasks will score zero. You cannot resume after finishing.</p><div class="actions">'+action('recruit50','Go back','btn secondary')+action('endNow50','Finish &amp; review','btn primary')+'</div>');break;
  case 'endNow50':early50();break;
  case 'discard50':show(modalHead('Discard this attempt?')+'<p>The checkpoint and unsaved responses for this simulation will be removed. Previous reports stay available.</p><div class="actions">'+action('recruit50','Cancel','btn secondary')+action('forget50','Discard attempt','btn primary')+'</div>');break;
  case 'forget50':delete diary49().current;delete runtime50[data.mode];voice41.reset('modal');save();refreshBehind();menu50();break;
  case 'history50':{const r=diary49().runs[Number(v)];if(r)report50(r);break}
  case 'daily49':plan49();break;
  case 'train49':{const q=byId(v);if(q&&q.mode===data.mode)begin42(v,null,snapshot49().level===0?3:5);break}
  case 'round47':length47=Number(v)===3?3:5;menu42();break;
  case 'long47':begin42(v,null,5);break;
 }
}
document.addEventListener('input',e=>{if(e.target.id==='source50'&&$('#output50'))$('#output50').innerHTML=''});
window.addEventListener('pagehide',()=>{if(active50){checkpoint50(active50);save()}});

