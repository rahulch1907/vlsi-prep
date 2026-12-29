'use strict';
// One in-memory interview at a time. Text and code do not enter the summary ledger.
let live60=null,lab55=null,task56=null,claim58=null,setup59=null;
const logbook60=(m=data.mode)=>diary49(m).interviews60??={history:[],memory:{},plans:{}};
function clear60(){
 live60=null;lab55=null;task56=null;claim58=null;setup59=null;
}
const foot60=(label='Done')=>action('close',label,'btn secondary small');
const button60=(op,text,v='',primary=false,attr='')=>action(op,text,'btn '+(primary?'primary':'secondary')+' small',v,attr);
const strip60=(op,text,caption,ico,tone,v='')=>action(op,tile(ico,tone,21)+'<span><b>'+html(text)+'</b><small>'+html(caption)+'</small></span>','card pv-launch',v);
const group60=body=>'<div class="actions row60">'+body+'</div>';
const chip60=(label,tone='purple')=>'<span class="tag '+tone+'">'+html(label)+'</span>';
const box60=content=>'<section class="v42-block">'+content+'</section>';
const hint60=s=>'<p class="hint">'+html(s)+'</p>';
function modal60(title,body){
 show(modalHead(html(title))+'<div class="v41-prompt interview60">'+body+'</div>','guide-modal');
}
function bar60(label,tone='purple'){
 return '<div class="desk-top">'+chip60(label,tone)+'<small>'+html(roles[data.mode])+' · '+html(role49())+'</small></div>';
}
function history60(kind,job=jobIndex(),mode=data.mode){
 return logbook60(mode).history.filter(row=>(!kind||row.kind===kind)&&(job<0||row.job===job));
}
function save60(kind,id,score,extra={}){
 const d=logbook60(),e={kind,id,score:Math.round(score),date:dayKey(),job:jobIndex(),...extra};
 d.history.unshift(e);d.history.splice(180);save();return e;
}
function startRound60(s){
 voice41.reset('modal');live60={...s,i:0,text:[],results:[],since:Date.now(),elapsed:[],done:false};
 showTurn60();
}
function showTurn60(){
 const s=live60,i=s.i,t=s.items[i],budget=t.sec||75;
 s.since=Date.now();
 modal60(s.title,bar60(t.label)+'<div class="desk-top"><b>Turn '+(i+1)+' of '+s.items.length+'</b><small>'+budget+' sec target</small></div>'+
 '<progress aria-label="Interview progress" value="'+(i+1)+'" max="'+s.items.length+'"></progress>'+
 (t.facts?box60('<b>'+html(t.context||'Case facts')+'</b><p>'+html(t.facts)+'</p>'):'')+
 (t.quote?callout('From your answer',t.quote):'')+(t.change?callout('New evidence',t.change):'')+
 '<h2 class="prompt">'+html(t.ask)+'</h2>'+(s.sketches?sketch75(s,i):'')+
 voice41.box(s,i,t.ask,budget,'modal','Interview practice · '+roles[data.mode]+' · '+(i+1))+
 '<label>Your answer<textarea id="answer60" rows="5" autocomplete="off" maxlength="3600" placeholder="Give your decision, reasoning and a verification step."></textarea></label>'+
 hint60('A selected transcript takes priority over typed text. You can listen to your audio during this round. Download any takes you want to keep.')+
 forecast100()+group60(action('skip60','Skip','text-btn')+button60('send60',i+1===s.items.length?'Finish &amp; review':'Submit answer','',true)));
 if(s.sketches)ink75(s);
}
function submit60(skip){
 const s=live60;if(!s||s.done||!voice41.ready(s,s.i))return;
 const j=s.i,t=s.items[j],clip=voice41.take(s,j);
 const v=skip?'':(clip?.words?.trim()||$('#answer60').value.trim());
 if(!v&&!skip)return toast('Type your answer, add a transcript or choose Skip.');
 const elapsed=Math.max(0,Math.round((Date.now()-s.since)/1000));
 const r=reviewText42(v,t.answer,t.ask,data.mode,!!t.personal,t.follow?{previous:s.text[j-1]}:null);
 recordConfidence100(s,r.total,t.q,skip);
 s.elapsed.push(elapsed);s.text.push(v);s.results.push(r);
 if(t.q&&v){if(t.q.sp75)data.seen[t.q.id]=1;mark57(t.q,r);log49(t.q,r.total,mistake49(r),s.kind)}
 if(t.q&&['revision','virtual'].includes(s.kind)){
  if(skip)log49(t.q,0,'skipped',s.kind);
  else if(s.kind==='revision'){
   const c=face85(t.q.id);
   if(c.due&&c.due<=dayKey())delete c.due;
   if(c.state===3&&r.total>=75&&!r.conflict)change85(t.q,2);
  }
 }
 if(t.q)save();
 if(s.respond)s.respond(s,j,v,r);
 if(++s.i<s.items.length)return showTurn60();
 s.done=true;
 const mean=average49(s.results.map(x=>x.total));
 s.total=mean;
 if(s.finish)s.finish(s,mean);
 save();review60(s);
}
function review60(s){
 const sorted=s.results.map((r,i)=>({r,i})).sort((a,b)=>a.r.total-b.r.total);
 const miss=sorted[0],done=s.text.filter(Boolean).length;
 const timer=s.elapsed.reduce((a,b)=>a+b,0);
 modal60(s.title+' · Review',bar60('Practice estimate','mint')+
 '<div class="desk-top"><h2>'+s.total+' / 100</h2><small>'+done+' / '+s.items.length+' answered · '+fmtTime(timer)+'</small></div>'+
 (s.kind==='resume'?hint60('Résumé text and responses stay in this session.'):offer60_85(s))+estimateLine100(s)+(s.summary||'')+
 (done<s.items.length?hint60('Skipped answers received zero. Complete each turn for a more useful estimate.'):'')+
 feedback64('Local estimate',done+' / '+s.items.length+' answered',local64(s.results,s.items))+
 s.items.map((t,i)=>{
  const r=s.results[i],v=s.text[i];
  return fold((i+1)+'. '+t.label+' · '+r.total+' / 100',
   (t.facts?hint60(t.facts):'')+(t.change?callout('New evidence',t.change):'')+'<h3>'+html(t.ask)+'</h3>'+(s.sketches?sketch75(s,i,true):'')+voice41.replay(s,i)+callout('Your answer',v||'Skipped')+
   hint60('Time on turn · '+s.elapsed[i]+' sec of a '+(t.sec||75)+' sec target')+view51(r)+
   (v&&!voice41.take(s,i)?.words?coach54(v,null,0,t.sec||75):'')+
   callout(t.personal?'Evidence to discuss':'Reference reasoning',t.answer)+(t.q?answerGuide(t.q):''),i===miss.i&&r.total<65);
 }).join('')+
 hint60('Scores use local rules and can miss valid answers. Only summaries are kept unless you save a replay.')+
 group60((s.links?.(s)||'')+button60('final60','Final readiness')+foot60()));
}
function decision60(m=data.mode){
 return ['Identify the first observable symptom. What would you check on a known good input?','Name the exact repair and the regression that would catch a recurrence.','State a competing explanation and how you would isolate it before accepting this fix.','Explain the release decision, owner, containment and criteria for reopening the gate.'][m];
}
function reply60(m=data.mode){
 return ['Compare one known good and one deliberately broken example. State the expected result.','Freeze the input, change one variable and confirm both failing and passing controls in a rerun.','Compare both hypotheses under controlled inputs and identify a result that rules one out. State the remaining risk.','Assign an owner, isolate affected configurations and hold the exposed scope until the check passes. Document the fallback and approval.'][m];
}

