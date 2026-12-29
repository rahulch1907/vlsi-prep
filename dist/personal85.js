'use strict';
// Keep personal work outside the published bank and scope every item to a career.
const personal85=()=>data.personal85??={mine:[],cards:{},goals:{},replays:[],events:[]};
const id85=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,11);
const my85=(m=data.mode)=>personal85().mine.filter(x=>x.mode===m).map(own85);
const all85=(m=data.mode)=>[...my85(m),...roleBanks[m]];
const face85=id=>personal85().cards[id]||{};
const note85=id=>data.notes.find(x=>x.qid===id);
const clean85=t=>String(t??'').trim();
const label85=['Unseen','In progress','Completed','Revision required','Mastered'];
const day85=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&validDate67(v)&&dayKey(new Date(v+'T12:00:00'))===v;
function own85(x){
 if(!x)return;
 const {id,mode,t,sub,q,guide,company,role,difficulty,feedback}=x;
 const direct=[q,sub,company,role].join(' ').toLowerCase();
 return {id,mode,t,sub,q,a:guide||'No reference answer saved. Self-review your reasoning and supporting evidence.',personal85:true,kind:'My question',choices:[],family:id,label:[company,role,difficulty].filter(Boolean).join(' · '),direct,search:[direct,guide,difficulty,feedback,tracks[mode][t]].join(' ').toLowerCase()};
}
function ownGuide85(q){
 const x=personal85().mine.find(v=>v.id===q.id);
 return [['My reference',[['Reference answer',q.a],['Interviewer feedback',x.feedback||'Add feedback in Edit question.']]],['My work',[['Saved answer',face85(q.id).answer||'No saved answer yet.'],['Question notes',note85(q.id)?.body||'No notes yet.']]]];
}
function level85(q){
 const c=data.personal85?.cards[q.id],a=data.practice49?.[q.mode]?.entries?.[q.id];
 if(c?.due&&c.due<=dayKey())return 3;
 if(c?.state!=null)return c.state;
 if(weak(q))return 3;
 if(a?.streak>=3&&a.score>=75)return 4;
 if(covered(q))return 2;
 return hasSeen(q)||a||c?.answer||c?.due?1:0;
}
function event85(type,q,value=0){
 const a=personal85().events;
 a.push([dayKey(),q?.mode??data.mode,type,q?.id||'',value]);
 if(a.length>18000)a.splice(0,a.length-18000);
}
function commit85(fn){
 const old=JSON.stringify(data);
 fn();save();
 if(storageOK&&!stale67)return true;
 const was=JSON.parse(old);for(const k of Object.keys(data))if(!(k in was))delete data[k];Object.assign(data,was);cfg=data.settings;
 toast('Could not save. Check storage or reload the latest workspace.');return false;
}
function change85(q,state){
 const c=personal85().cards[q.id]??={};
 if(state===2||state===1||state===3)delete c.due;
 c.state=state;c.updated=dayKey();if(state===3)c.wins=[];
 event85('status',q,state);
}
function rate85(q,good){
 const c=personal85().cards[q.id]??={};
 if(c.due&&c.due<=dayKey())delete c.due;
 if(!good){c.state=3;c.wins=[]}
 else{
  c.wins=[...new Set([...(c.wins||[]),dayKey()])].slice(-3);
  c.state=c.wins.length===3?4:2;
 }
 c.updated=dayKey();event85('status',q,c.state);
}
function noteSet85(q,text){
 const prior=note85(q.id);text=clean85(text);
 if(!text){if(prior)data.notes=data.notes.filter(n=>n!==prior);return}
 const n=prior||{id:Date.now()+Math.floor(1000000*Math.random()),mode:q.mode,qid:q.id,title:q.q.slice(0,100)};
 n.body=text;n.date=dayKey();
 if(!prior)data.notes.unshift(n);
}
function saveAnswer85(q,text){
 const c=personal85().cards[q.id]??={};text=clean85(text);
 if((c.answer||'')===text)return;
 c.answer=text;c.answered=dayKey();if(text)event85('answer',q);
}
function stamp85(q){
 const n=level85(q),done=n===2||n===4;
 return action('toggle85',icon(done?'check':'circle',16)+(done?'Done':'Mark done'),'btn small secondary stamp85'+(done?' done85':''),q.id,'aria-pressed="'+done+'" aria-label="'+(done?'Undo completion':'Mark done')+' · '+html(q.q)+'"');
}
const entry85=(op,label,v='',main=false)=>button60(op,label,v,main);
const field85=(name,id,value='',max=140,multi=0,required=false,placeholder='')=>{
 const a=' id="'+id+'" maxlength="'+max+'" placeholder="'+html(placeholder)+'" '+(required?'required':'');
 return '<label>'+name+(multi?'<textarea rows="'+multi+'"'+a+'>'+html(value)+'</textarea>':'<input type="text"'+a+' value="'+html(value)+'">')+'</label>';
};
const calendar85=(id,d,label)=>'<button type="button" id="'+id+'" class="select-field" data-date85="yes" aria-description="'+displayDay(d)+'" value="'+d+'" aria-haspopup="dialog" aria-expanded="false" aria-label="'+label+'"><span>'+displayDay(d)+'</span>'+icon('calendar',18)+'</button>';
const show85=(title,body)=>modal60(title,'<div class="personal85">'+body+'</div>');
const heading85=(title,sub,buttons)=>'<section class="card padded strip85"><div><h2>'+html(title)+'</h2><p>'+html(sub)+'</p></div>'+group60(buttons)+'</section>';
const mineBar85=()=>group60(entry85('mine85','My questions · '+my85().length)+entry85('create85','Add question','',true)+entry85('files85','Import / export')+entry85('answers85','My answers')+entry85('reviews85','Revision queue'));
function update85(){
 if(['bank','saved'].includes(page)){refillBank(false);updateCounts()}
 else if(!modal.open)refreshBehind();
}
function toggle85(q){
 const s=level85(q);
 if(!commit85(()=>change85(q,[2,4].includes(s)?1:2)))return;
 for(const b of $$('[data-do="toggle85"][data-v="'+q.id+'"]'))b.outerHTML=stamp85(q);
 if(['bank','saved'].includes(page))refreshBehind();
 for(const el of $$('[data-level85="'+q.id+'"]'))el.textContent=label85[level85(q)];
 toast(level85(q)===2?'Marked as done':'Moved to in progress');
}
function editor85(id){
 const x=personal85().mine.find(x=>x.id===id)||{},c=face85(id);
 show85(id?'Edit question':'Add a personal question',briefTag75('My questions')+
 '<form class="form85" id="edit85" data-qid="'+html(id)+'">'+
 field85('Interview question','prompt85',x.q,1800,3,true,'What did the interviewer ask?')+
 '<div class="pair85">'+field85('Company','firm85',x.company,100)+field85('Role','role85',x.role,100)+
 '<label>Topic'+selectBox('topic85',topics().map((n,i)=>[i,n]),x.t??(topicFilter>=0?topicFilter:0),'Question topic')+'</label>'+
 field85('Subtopic','sub85',x.sub,90,0,false,'e.g. Device extraction')+
 '<label>Difficulty'+selectBox('difficulty85',['Easy','Medium','Hard','Leadership'].map(v=>[v,v]),x.difficulty||'Medium','Question difficulty')+'</label>'+
 '<label>Status'+selectBox('stage85',label85.slice(0,4).map((v,i)=>[i,v]),x.id?Math.min(level85(own85(x))===4?2:level85(own85(x)),3):0,'Question status')+'</label></div>'+
 field85('Reference answer','ref85',x.guide,5000,3)+field85('My answer','mineAnswer85',c.answer,5000,3)+
 field85('Interviewer feedback','feedback85',x.feedback,2200,2)+field85('My notes','memo85',note85(id)?.body,5000,2)+
 hint60('Use anonymized examples. Your question stays in your workspace and is excluded from the published bank.')+
 group60('<button type="submit" class="btn primary small">Save question</button>'+(id?entry85('delete85','Delete question',id):'')+foot60('Cancel'))+'</form>');
}
function same85(s){return clean85(s).toLowerCase().replace(/\s+/g,' ')}
function add85(x){
 const {answer,notes,status,due,...base}=x;
 const old=personal85().mine.find(v=>v.id===x.id);
 if(old)Object.assign(old,base);else personal85().mine.unshift(base);
 const q=own85(base),c=personal85().cards[q.id]??={};
 if(status!==level85(q)&&!(status===2&&level85(q)===4))change85(q,status);
 if(due)c.due=due;
 saveAnswer85(q,answer);noteSet85(q,notes);
}
function submitEdit85(form){
 const val=k=>clean85($('#'+k+'85').value);
 const old=form.dataset.qid,id=old||'my-'+id85(),q=val('prompt');
 if(!q)return toast('Enter a question.');
 if(personal85().mine.some(x=>x.id!==id&&x.mode===data.mode&&same85(x.q)===same85(q)))return toast('Already in My questions for this career.');
 const x={id,q,company:val('firm'),role:val('role'),mode:data.mode,t:+val('topic'),sub:val('sub')||'Personal',difficulty:val('difficulty'),guide:val('ref'),feedback:val('feedback'),answer:val('mineAnswer'),notes:val('memo'),status:+val('stage')};
 if(commit85(()=>add85(x))){closeModal();mineView85();toast(old?'Question updated':'Personal question saved')}
}
function mineView85(){
 go('bank');focusBank35=false;formatFilter='mine85';refreshBehind();
}
function drop85(id){
 if(!personal85().mine.some(x=>x.id===id))return;
 if(commit85(()=>{
  const p=personal85();p.mine=p.mine.filter(x=>x.id!==id);
  delete p.cards[id];data.notes=data.notes.filter(n=>n.qid!==id);data.saved=data.saved.filter(k=>k!==id);
  for(const obj of [data.scores,data.seen,data.dives,data.rounds,diary49().entries])delete obj[id];
  for(const a of Object.values(diary49().days)){const i=a.indexOf(id);if(i>=0)a.splice(i,1)}
  for(const m of data.mocks.filter(m=>m.ids.includes(id))){
   const keep=m.ids.map((v,i)=>v!==id?i:-1).filter(i=>i>=0);
   m.attempted=keep.filter(i=>i<(m.attempted??m.ids.length)).length;
   for(const k of ['ids','answers','audio85','times85'])if(m[k])m[k]=keep.map(i=>m[k][i]);
  }
  data.mocks=data.mocks.filter(m=>m.ids.length);
  for(const g of Object.values(p.goals))for(const d of g.days)d.ids=d.ids.filter(k=>k!==id);
 })){closeModal();mineView85();toast('Personal question deleted')}
}
function work85(q,inline=false){
 const c=face85(q.id),note=note85(q.id),id=q.id;
 const buttons=stamp85(q)+entry85('rev85','Needs revision',id)+(!inline?entry85('question','Practise',id,true):'');
 const track='<span class="tag purple" data-level85="'+id+'">'+label85[level85(q)]+'</span>';
 const x=q.personal85&&personal85().mine.find(v=>v.id===q.id);
 return '<div class="form85" data-folder85="'+id+'">'+(inline?'':('<h3>'+html(q.q)+'</h3>'))+
 group60(track+buttons+(!q.personal85?button100('feedback','Report question',id):'')+(x&&!inline?entry85('edit85','Edit question',id):''))+
 (x?.feedback&&!inline?callout('Interviewer feedback',x.feedback):'')+
 field85('My answer','myText85',c.answer,5000,4,false,'Save your best answer for later comparison.')+
 (inline?group60(entry85('copy85','Use current answer',id)):'')+
 (inline?'':fold('Compare with reference',callout('Reference answer',q.a)))+
 field85('My notes','myNote85',note?.body,5000,3,false,'Record a mistake or a point to revisit.')+
 '<div class="pair85"><label>Revision date'+calendar85('due85',c.due||plusDays(dayKey(),1),'Revision date')+'</label><label class="check85"><input id="dueSet85" type="checkbox" '+(c.due?'checked':'')+'> Schedule revision</label></div>'+
 group60(entry85('write85','Save my work',id,true)+(!inline?entry85('answers85','My answers')+foot60('Close'):''))+'</div>';
}
function notebook85(id){
 const q=byId(id);if(!q)return;
 show85('Question workspace',work85(q));
}
function inlineWork85(q){
 return '<details class="fold personal85"><summary>My answer, notes &amp; revision</summary>'+work85(q,true)+'</details>';
}
function write85(q){
 const answer=$('#myText85').value,note=$('#myNote85').value,due=$('#dueSet85').checked?$('#due85').value:'';
 if(commit85(()=>{
  saveAnswer85(q,answer);noteSet85(q,note);
  const c=personal85().cards[q.id]??={};
  if(due)c.due=due;else delete c.due;
  if(c.state===0&&(answer.trim()||note.trim()||due))c.state=1;
 })){
  for(const el of $$('[data-level85]'))el.textContent=label85[level85(q)];
  updateCounts();toast('Work saved'+(due?' · '+displayDay(due):''));
 }
}
function shelf85(review=false){
 let rows=all85().filter(q=>review?(level85(q)===3||face85(q.id).due):!!face85(q.id).answer);
 rows.sort((a,b)=>review?(face85(a.id).due||'').localeCompare(face85(b.id).due||''):(face85(b.id).answered||'').localeCompare(face85(a.id).answered||''));
 const due=rows.filter(q=>!face85(q.id).due||face85(q.id).due<=dayKey()||level85(q)===3);
 show85(review?'Revision queue':'My answers',briefTag75(many(rows.length))+
 (review?hint60('Items marked for revision and questions scheduled for a review appear here.'):'')+
 group60((review&&due.length?entry85('dueStart85','Practise due · '+Math.min(5,due.length),'',true):'')+entry85('mine85','My questions')+entry85('create85','Add question')+(review?'':voice41.libraryButton()))+
 (!rows.length?hint60(review?'Schedule a revision date or choose Needs revision on a question.':'Open a question and save your answer in My answer, notes & revision.'):'')+
 (rows.length?'<label>Search<input id="shelfSearch85" type="search" placeholder="Search this list"></label>':'')+
 '<div class="shelf85">'+rows.map(q=>{
  const c=face85(q.id);
  return '<section class="v42-block"><div class="desk-top"><small>'+html(q.sub)+'</small>'+chip60(review?(c.due?displayDay(c.due):'Due now'):label85[level85(q)])+'</div><h3>'+html(q.q)+'</h3>'+
   (review?'':callout('My answer',c.answer)+fold('Compare answer',callout('Reference answer',q.a)))+
   group60(entry85('work85','Answer & notes',q.id)+entry85('question','Practise',q.id))+'</section>';
 }).join('')+'</div>');
}
function rowsBank85(rows){
 if(page!=='bank'&&page!=='saved')return rows;
 const mine=my85();
 return mine.length?[...mine,...rows]:rows;
}
function personalActions85(q){
 return '<div class="workrow85">'+stamp85(q)+ib('work85','note','My answer, notes and revision',q.id,'')+'</div>';
}
