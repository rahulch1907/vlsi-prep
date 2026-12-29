'use strict';
// New replays keep text and feedback. Earlier replays can still link to saved audio.
let pendingReplay85=null,url85='',audioTurn85=0;
function release85(){
 audioTurn85++;
 if(url85){URL.revokeObjectURL(url85);url85=''}
}
function replayOffer85(owner,title,turns,mock=null){
 if(!owner||!turns.length)return '';
 pendingReplay85={owner,title,turns,mock,mode:data.mode};
 return '<div class="strip85 saveReplay85"><div><b>Keep this interview</b>'+hint60('Save written answers, transcripts and feedback. Download recordings separately before closing.')+'</div>'+entry85('archive85','Save replay','',true)+'</div>';
}
function basic85(s,m){
 return replayOffer85(s,m?.name||s.name||'Mock interview',s.list.map((q,i)=>({qid:q.id||'',ask:q.q,answer:s.answers[i],guide:q.a,seconds:s.times85?.[i]})),m);
}
function offerPanel85(s){
 return replayOffer85(s,panelName(s.cfg),s.items.flatMap((t,i)=>[0,1].map(j=>({
  ask:[t.facts,j?t.change:'',j?t.push:t.ask].filter(Boolean).join(' '),answer:s.notes?.[i],guide:j?t.reply:t.guide,seconds:s.times[i*2+j],note:s.marks[i*2+j]===false?'Needs another attempt':''
 }))));
}
function offerCoach85(s){
 return s.past?'':replayOffer85(s,s.title,s.keys.map((k,i)=>{
  const t=coachResolve(k);
  return {ask:t.q,answer:s.answers?.[i],guide:t.a,seconds:s.elapsed[i],qid:t.base?.id};
 }));
}
function offerVoice85(s){
 return replayOffer85(s,s.p[0],[0,1,2].map(i=>{
  const t=turnVoice41(s,i),c=s.choices[i];
  return {ask:t.prompt,guide:(c?'Expected decision · '+t.options[t.correct]+'\n':'')+t.answer,answer:[c?.selected,s.drafts[i]].filter(Boolean).join('\n'),note:c&&!c.ok?'Revisit this decision.':''};
 }));
}
function offer60_85(s){
 return replayOffer85(s,s.title,s.items.map((t,i)=>({ask:[t.facts,t.change,t.ask].filter(Boolean).join(' '),guide:t.answer,answer:s.text[i],result:s.results[i],seconds:s.elapsed[i],qid:t.q?.id})));
}
function offerAdaptive85(s){
 return replayOffer85(s,'Adaptive interview · '+s.q.sub,s.items.map((t,i)=>({ask:t.prompt,guide:t.answer,answer:s.text[i],result:s.results[i],qid:i?'':s.q.id})));
}
function offerRecruit85(r,s){
 if(!s)return '';
 return replayOffer85(s,'Recruitment simulation',r.records.map((t,i)=>{
  const item=s.live[i],q=byId(t.id);
  return {ask:item?.x?.prompt||q?.q||names50[i],guide:item?.x?.answer||q?.a||(i===11?algorithms42[r.code].solution:i===13?incidents[r.incident].fix:''),answer:item?.text,result:item?.r,score:t.score,note:errors49[t.kind],qid:q?.id};
 }));
}
function resultNote85(r){
 return r?.warning||r?.next?.join?.(' ')||errors49[r?.band]||'';
}
function archive85(el){
 const p=pendingReplay85;if(!p||p.busy)return;
 p.busy=true;el.disabled=true;
 const rows=p.turns.map((v,i)=>({...v,clip:voice41.take(p.owner,i)}));
 try{
  const turns=[];
  for(const [i,x] of rows.entries()){
   const answer=String(x.clip?.words?.trim()||x.answer||''),ask=String(x.ask||'Question '+(i+1)),guide=String(x.guide||'');
   const r=x.result||(!x.qid?.startsWith('my-')&&guide&&answer&&p.mock?reviewText42(answer,guide,ask,p.mode):null);
   turns.push({ask,answer,guide,qid:x.qid||'',seconds:x.seconds??Math.round(x.clip?.seconds||0),note:x.note||resultNote85(r),score:x.score??r?.total??null});
  }
  if(!commit85(()=>{
   const item={id:'r-'+id85(),date:dayKey(),mode:p.mode,title:String(p.title||'Interview'),turns};
   if(p.mock){
    item.mock=p.mock.id;personal85().replays=personal85().replays.filter(v=>v.mock!==p.mock.id);
   }
   personal85().replays.unshift(item);
  })){el.disabled=false;return}
  el.textContent='Replay saved';toast('Saved in Mock interviews · Interview replay');
 }catch{el.disabled=false;toast('Could not save the written replay. Check storage and retry.')}
 finally{p.busy=false}
}
function old85(m){
 return {id:'m-'+m.id,mode:m.mode,date:m.date,title:m.name,old:true,turns:m.ids.map((id,i)=>{
  const b=byId(id),q=m.style==='pressure'&&i%2?pressureQuestion(b):b;
  return {qid:id,ask:q.q,guide:q.a,answer:m.answers[i]||'',audio:m.audio85?.[i],seconds:m.times85?.[i],note:i>=m.attempted?'Not reached':''};
 })};
}
const replayData85=id=>id.startsWith('m-')?old85(data.mocks.find(m=>m.id===+id.slice(2))):personal85().replays.find(r=>r.id===id);
function replays85(){
 const extra=personal85().replays.filter(x=>x.mode===data.mode);
 const list=extra.map(x=>[x.id,x.title,x.date,x.turns.length,x.turns.filter(t=>t.audio).length])
 .concat(data.mocks.filter(m=>m.mode===data.mode&&!extra.some(r=>r.mock===m.id)).map(m=>['m-'+m.id,m.name,m.date,m.ids.length,m.audio85?.filter(Boolean).length||0])).sort((a,b)=>b[2].localeCompare(a[2]));
 show85('Interview replay',briefTag75(many(list.length,'interview'))+
 hint60('Written mock reviews appear automatically. Saved replays include answers, transcripts and feedback. New recordings stay on your device only if you download them.')+
 group60(entry85('go','Mock interviews','mock')+voice41.libraryButton())+
 list.map(([id,title,date,n,a])=>box60('<h3>'+html(title)+'</h3>'+hint60(displayDay(date)+' · '+many(n)+(a?' · '+many(a,'recording'):''))+group60(entry85('turn85','Replay',id+'|0',true)+entry85('removeReplay85','Delete replay',id)))).join(''));
}
async function audio85(id){
 const serial=++audioTurn85;
 try{
  const item=await voice41.get85(+id),el=$('#play85');if(serial!==audioTurn85||!el)return;
  if(!item)throw Error();
  url85=URL.createObjectURL(item.blob);el.innerHTML='<audio controls preload="metadata" aria-label="Saved response"></audio>'+voice41.downloadLink(item,url85);el.querySelector('audio').src=url85;
 }catch{if(serial===audioTurn85&&$('#play85'))$('#play85').textContent='Recording unavailable. It may have been deleted.'}
}
function replayTurn85(id,i){
 release85();
 const r=replayData85(id),x=r?.turns[i];if(!x)return replays85();
 const base=x.qid&&byId(x.qid);
 const score=r.old&&x.answer&&x.guide&&!base?.personal85?reviewText42(x.answer,x.guide,x.ask,r.mode,base?.t===5):null;
 const grade=x.score??score?.total,tip=x.note||resultNote85(score);
 show85(r.title,briefTag75('Question '+(i+1)+' of '+r.turns.length)+
 '<progress aria-label="Interview position" max="'+r.turns.length+'" value="'+(i+1)+'"></progress>'+
 group60(entry85('replays85','All replays')+(i?entry85('turn85','Previous',id+'|'+(i-1)):'')+(i<r.turns.length-1?entry85('turn85','Next question',id+'|'+(i+1),true):''))+
 '<h3>'+html(x.ask)+'</h3>'+
 attachment100(id,i,x)+
 hint60([displayDay(r.date),x.seconds?fmtTime(x.seconds):'',Number.isFinite(grade)?grade+' / 100 · '+(r.old?'Estimated now':'Practice estimate'):'Self-review'].filter(Boolean).join(' · '))+
 callout('Your answer',x.answer||(x.audio?'Listen to the recording.':'No saved response.'))+
 callout('Reference answer',x.guide||'No reference supplied.')+
 callout('What to review',tip||(!x.answer&&!x.audio?'Try this unanswered question again.':'Compare your conclusion, assumptions and verification step with the reference.'))+
 (base?group60(entry85('question','Retry',x.qid)+entry85('rev85','Needs revision',x.qid)+entry85('work85','My notes',x.qid)):'')+
 fold('Jump to a question',group60(r.turns.map((_,k)=>entry85('turn85',String(k+1),id+'|'+k,i===k)).join(''))));
 if(clips100.has(id+'|'+i))play100(id+'|'+i);else if(x.audio)audio85(x.audio);
}
function removeReplay85(id){
 const x=replayData85(id);
 show85('Delete this replay?',hint60(x.title+' · This removes its written replay. Separately saved recordings and practice history remain available.')+group60(entry85('eraseReplay85','Delete replay',id,true)+entry85('replays85','Cancel')));
}
function eraseReplay85(id){
 if(commit85(()=>{
  if(id.startsWith('m-'))data.mocks=data.mocks.filter(m=>m.id!==+id.slice(2));
  else personal85().replays=personal85().replays.filter(r=>r.id!==id);
 })){replays85();refreshBehind()}
}
