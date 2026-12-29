'use strict';
const launch60=()=>'<div class="coach-entry v42-launch">'+strip60('final60','Final readiness','Check your evidence and build a seven-day plan','chart','mint')+strip60('menu57','Interview memory','Retry recurring mistakes in new scenarios','layers','periwinkle')+'</div>';
function gradedRecord60(e){
 if(!e||!e.date)return null;
 if(e.graded60)return e.graded60;
 return !['rating','assessment'].includes(e.source)&&e.kind!=='skipped'?{date:e.date,score:e.score,due:e.due}:null;
}
function techQueue60(s,n){
 return queue49({...s,rows:s.rows.filter(q=>q.t!==5)},n,true);
}
function evidence60(s=snapshot49()){
 const first=plusDays(s.date,-29),period=e=>e.date>=first&&e.date<=s.date;
 const rows=s.rows.filter(q=>{
  const e=gradedRecord60(s.records.get(q.id));
  return q.t!==5&&e&&period(e);
 });
 const tested=rows.map(q=>s.records.get(q.id)),areas=new Set(rows.map(q=>q.sub)).size;
 const delayed=new Map(rows.filter(q=>period({date:s.records.get(q.id).lastDelay})).map(q=>[q.id,s.records.get(q.id).delayScore]));
 const d=diary49(s.mode),hist=history60(null,s.job,s.mode).filter(period);
 const get=k=>hist.filter(e=>e.kind===k);
 const latest=items=>items.filter((e,i)=>items.findIndex(x=>e.id===x.id)===i);
 const recalls=latest(get('transfer').filter(e=>e.due&&e.complete));
 for(const r of recalls)if(!delayed.has(r.id)||s.records.get(r.id)?.lastDelay<=r.date)delayed.set(r.id,r.score);
 const checks=[...delayed.values()];
 const debug=latest(get('debug')),deck=latest(get('deck'));
 const resume=get('resume').slice(0,3);
 const panels=get('company').map(e=>({...e,complete:e.attempts===e.length}));
 const sims=d.runs.filter(e=>(s.job<0||e.job===s.job)&&period(e)).map(e=>({...e,score:e.total,complete:e.done===e.records.length&&!e.early}));
 const mocks=panels.concat(sims,get('virtual')).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 const lanes=[];
 function lane(id,title,weight,marks,ready,note,op){
  lanes.push({id,title,weight,score:average49(marks),ready:!!ready,note,op});
 }
 lane('theory','Technical answers',25,tested.map(e=>gradedRecord60(e).score),rows.length>=6&&areas>=3,rows.length+' questions · '+areas+' specialties. Aim for six answers across three specialties.','train49');
 lane('recall','Recall and transfer',10,checks,checks.length>=2,checks.length+' / 2 scheduled recalls or distinct transfer checks. Return on the due date.','menu57');
 lane('debug','Debugging',15,debug.map(e=>e.score),debug.some(e=>e.repaired===2&&e.proven===2&&e.attempted),'Repair both faults in one blind case, support each with evidence and answer the handoff.','menu55');
 lane('deck','Rule-deck defense',15,deck.map(e=>e.score),deck.some(e=>e.pass&&!e.assisted&&e.complete),'Pass both revisions without the reference and answer all three review turns.','menu56');
 lane('panel','Interview under pressure',20,mocks.map(e=>e.score),mocks.some(e=>e.complete&&(e.level==null||e.level>0)),'Finish a virtual, Standard or Pressure panel or a full recruitment simulation without skips.','configure59');
 lane('resume','Project ownership',15,resume.map(e=>e.score),resume.some(e=>e.complete),'Defend one personal, anonymized claim through all four turns. The built-in sample is practice only.','menu58');
 const total=lanes.every(l=>l.ready)?Math.round(lanes.reduce((sum,l)=>sum+l.score*l.weight,0)/100):null;
 const patterns=patterns57(s).filter(p=>!p.retired);
 const focus=lanes.slice().sort((a,b)=>Number(a.ready)-Number(b.ready)||(a.score??-1)-(b.score??-1)||b.weight-a.weight);
 const unresolved=patterns.filter(p=>p.count>1).length;
 const label=total==null?'Collect more evidence':total>=80&&lanes.every(x=>x.score>=65)&&!unresolved?'Ready for a dress rehearsal':total>=65?'Practise the weak areas':'Rebuild the fundamentals';
 return {s,lanes,total,label,focus,patterns,unresolved,rows,hist,sims,first};
}
function build60(e){
 const {s,focus,patterns}=e,qs=techQueue60(s,3),start=s.date;
 const choices=focus.map(l=>{
  let t={key:l.id,title:l.title,op:l.op,v:'',note:l.note};
  if(l.id==='theory')Object.assign(t,{v:qs[0].id,title:'Explain '+qs[0].sub,note:qs[0].q});
  if(l.id==='debug'){
   const rank=i=>{
    const past=e.hist.find(x=>x.kind==='debug'&&x.id===i);
    const match=role49().split(' ').some(w=>w.length>2&&incidents55[i][0].includes(w));
    return (past?past.repaired===2&&past.proven===2&&past.attempted?past.score:-25:0)-Number(match)*8;
   };
   const idx=cases55().sort((a,b)=>rank(a)-rank(b))[0];
   Object.assign(t,{op:'case55',v:idx,title:incidents55[idx][0]});
  }
  if(l.id==='deck'){
   const deck=careerCatalog().decks.slice().sort((a,b)=>{
    const rank=p=>{
     const past=e.hist.find(x=>x.kind==='deck'&&x.id===deckId56(p));
     const topic=s.sampled.find(x=>x.sub===deckBrand[p.lang]);
     return (past?past.pass&&past.complete?-past.score:100:0)+Number(role49().includes('LVS')&&/net|connect|via|device/i.test(p.p.area))*10+(topic?70-topic.avg:0);
    };
    return rank(b)-rank(a);
   })[0];Object.assign(t,{op:'project56',v:deckId56(deck),title:deckBrand[deck.lang]+' · '+deck.p.title});
  }
  if(l.id==='recall'){
   const p=patterns[0],due=e.rows.slice().sort((a,b)=>gradedRecord60(s.records.get(a.id)).due.localeCompare(gradedRecord60(s.records.get(b.id)).due))[0]||qs[0];
   Object.assign(t,p?{title:'Recheck · '+p.title,note:'Use a new situation to test the same idea.'}:{op:'train49',title:'Recall · '+due.sub,note:'Answer without hints. If your review is early, come back when it is due.',v:due.id});
  }
  if(l.id==='panel'){
   const past=e.hist.find(x=>x.kind==='company'),id=past&&getFirm(past.id)?past.id:coachState().firm;
   Object.assign(t,{title:firmName(id)+' · '+role49(),v:id});
  }
  return t;
 });
 const recall=choices.findIndex(x=>x.key==='recall');
 if(recall===0&&!patterns.some(p=>p.due))choices.push(choices.shift());
 choices.push({key:'simulation',op:'recruit50',title:'Full dress rehearsal',note:'Complete the six recruitment rounds and review your lowest score. Allow 110 minutes.',v:''});
 return {start,days:choices.map((t,i)=>({...t,date:plusDays(start,i)}))};
}
function done60(e,t){
 const valid=x=>x.date>=t.date&&x.date<=e.s.date;
 if(t.op==='train49')return e.rows.some(q=>q.id===t.v&&valid(gradedRecord60(e.s.records.get(q.id))));
 if(t.key==='simulation')return e.sims.some(x=>x.complete&&valid(x));
 return e.hist.some(x=>valid(x)&&({
  debug:x.kind==='debug'&&x.id===t.v&&x.attempted,deck:x.kind==='deck'&&x.id===t.v&&x.pass&&x.complete,
  recall:x.kind==='transfer'&&x.pass,panel:x.kind==='company'&&x.attempts===x.length,resume:x.kind==='resume'&&x.complete
 })[t.key]);
}
function schedule60(e,plan){
 if(!plan)return group60(button60('plan60','Build my seven-day plan','',true));
 const done=plan.days.filter(t=>done60(e,t)).length;
 return '<div class="desk-top"><h3>Seven-day plan</h3>'+chip60(done+' of 7 complete','mint')+'</div>'+
 hint60('Sessions count on or after their scheduled day. Rebuilding starts a new week and keeps the underlying practice records.')+
 plan.days.map(t=>box60('<div class="desk-top"><b>'+html(displayDay(t.date))+'</b>'+chip60(done60(e,t)?'Complete':t.date===e.s.date?'Today':t.date<e.s.date?'Catch up':'Planned',done60(e,t)?'mint':'purple')+'</div><h3>'+html(t.title)+'</h3>'+hint60(t.note)+group60(button60(t.op,done60(e,t)?'Repeat':'Start',t.v)))).join('')+
 group60(button60('plan60','Rebuild from today'));
}
function final60(planOnly=false){
 const e=evidence60(),store=logbook60().plans,k=jobIndex(),s=e.s;
 if(planOnly){store[k]=build60(e);save()}
 const plan=store[k],coverage=e.lanes.filter(l=>l.ready).length;
 const nextQuestion=techQueue60(s,1)[0],areas=new Map();
 for(const q of e.rows){
  if(!areas.has(q.sub))areas.set(q.sub,[]);
  areas.get(q.sub).push(gradedRecord60(s.records.get(q.id)).score);
 }
 const gaps=[...areas].map(([sub,values])=>({sub,n:values.length,avg:average49(values)})).sort((a,b)=>a.avg-b.avg).slice(0,3);
 const breakdown=gaps.length?fold('Specialties to revisit',gaps.map(x=>{
  const q=techQueue60({...s,rows:s.rows.filter(y=>y.sub===x.sub)},1)[0];
  return '<div class="desk-top"><b>'+html(x.sub)+'</b><small>'+x.avg+' / 100 · '+many(x.n)+'</small>'+button60('train49','Practise',q.id)+'</div>';
 }).join('')):'';
 const summary='<div class="desk-top"><h2>'+html(e.label)+'</h2>'+chip60(e.total==null?coverage+' / 6 covered':e.total+' / 100','mint')+'</div>'+
 '<progress max="6" value="'+coverage+'" aria-label="Evidence areas covered"></progress>'+
 hint60('Last 30 days · '+roles[s.mode]+' · '+role49(s.job)+'. '+(e.total==null?'An overall score appears once all six areas have enough evidence.':'This estimate helps you choose practice. It cannot predict hiring outcomes.'))+
 box60('<b>Next priority · '+html(e.focus[0].title)+'</b>'+hint60(e.focus[0].note)+
 group60(button60(e.focus[0].op,'Start practice',e.focus[0].op==='train49'?nextQuestion.id:'',true)+(plan?button60('week60','View my week'):button60('plan60','Build my seven-day plan'))))+
 breakdown+(e.patterns.length?group60(button60('menu57',e.unresolved+' recurring patterns · '+e.patterns.filter(p=>p.due).length+' due')):'')+
 e.lanes.map(l=>fold(l.title+' · '+(l.score==null?'No sample':l.score+'/100')+' · '+(l.ready?'Covered':'Needs evidence'),
 hint60(l.weight+'% of the estimate. '+l.note)+group60(button60(l.op,'Practise',l.op==='train49'?nextQuestion.id:'')))).join('')+
 fold('How the estimate works',hint60('Only written or transcribed technical responses count. Self-ratings are excluded. Technical scores use the latest answer per question in your target specialties. Practical scores use the latest result per case or deck. Interviews and project defense use up to three recent scores each. The last delayed score per question and scheduled transfers measure recall. Results for All roles include specialist practice.')+
 hint60('Aim for 80 overall, at least 65 in each area and no unresolved recurring patterns. The local rubric can misread valid answers. Review individual evidence before acting on the estimate.'))+
 group60(button60('recruit50','Recruitment simulation')+foot60());
 modal60(planOnly?'My seven-day plan':'Final readiness',bar60(planOnly?'Practice planner':'Evidence review','mint')+(planOnly?schedule60(e,plan)+group60(button60('final60','Back to readiness')+foot60()):summary));
}
function actions60(el){
 const op=el.dataset.do,v=el.dataset.v||'',i=+v;
 switch(op){
 case 'menu55':menu55();break;
 case 'case55':start55(i);break;
 case 'inspect55':if(lab55&&!lab55.open.includes(i)&&lab55.open.length<2+lab55.picks.length){lab55.open.push(i);lab55.link=i;show55()}break;
 case 'link55':if(lab55?.open.includes(i)){lab55.link=i;show55()}break;
 case 'repair55':commit55(i);break;
 case 'menu56':menu56();break;
 case 'project56':start56(i);break;
 case 'file56':task56.at=i;task56.exposed=false;show56();scroll56('.desk-strip');break;
 case 'run56':run56();break;
 case 'starter56':if(task56.files.every(x=>!x)){task56.files=task56.p.starter.slice();run56(true)}break;
 case 'advance56':advance56();break;
 case 'ref56':task56.assisted=true;task56.exposed=true;show56();$('#results56')?.scrollIntoView?.({block:'nearest'});break;
 case 'menu57':menu57();break;
 case 'more57':menu57(i);break;
 case 'transfer57':transfer57(v);break;
 case 'menu58':menu58();break;
 case 'edit58':menu58(claim58.text);break;
 case 'sample58':menu58(demo58);break;
 case 'parse58':{
  const text=$('#claims58').value.trim(),list=parse58(text);
  if(!list.length)return toast('Add a project bullet or choose the PDK example.');
  claim58={text,list,sample:text===demo58};list58();break;
 }
 case 'defend58':defend58(i);break;
 case 'list58':list58();break;
 case 'clear58':voice41.reset('modal');claim58=live60=null;menu58('');break;
 case 'configure59':configure59(v===''?undefined:i);break;
 case 'level59':configure59(setup59.id,setup59.job,i);break;
 case 'start59':start59();break;
 case 'send60':case 'skip60':submit60(op==='skip60');break;
 case 'final60':final60();break;
 case 'plan60':final60(true);break;
 case 'week60':modal60('My seven-day plan',bar60('Practice planner','mint')+schedule60(evidence60(),logbook60().plans[jobIndex()])+group60(button60('final60','Back to readiness')+foot60()));break;
 }
}
