'use strict';
const pvPairs=pvEditorial.migration.map(([from,to,title,facts,prompt,answer,push,reply,proof,trap],i)=>({
 id:'move-'+i,from,to,title,facts,prompt,answer,push,reply,proof,trap,
 task:codingTasks.filter(t=>t.cat==='port'&&t.lang===to&&t.from===from)[i%5]
}));
const pvReview=cat=>codingTasks.filter(t=>t.cat===cat).map(t=>({
 id:cat+'-'+t.index,from:t.from,to:t.lang,title:t.title,task:t,
 lines:t.starter.split('\n'),errors:t.starter.split('\n').flatMap((line,i)=>line===t.solution.split('\n')[i]?[]:[i])
}));
const pvLists=[pvLayouts,pvPairs.concat(pvReview('port')),pvReview('debug')];
const pvTabs=['Layout prediction','Tool migration','Code review','Rule questions'];
const pvStore=()=>desk().lab??={tab:6,pos:[0,0,0],work:{}};
function pvInfo(){
 const store=pvStore(),tab=store.tab,list=rolePV()[tab]||[],i=store.pos[tab],item=list[i];
 const state=item?(store.work[item.id]??={picks:[],draft:''}):null;
 const missed=list.filter(r=>store.work[r.id]?.pass===false),done=list.filter(r=>store.work[r.id]?.pass===true);
 return {store,tab,list,i,item,state,missed,done};
}
const pvPick=(s,j)=>s.picks.includes(j);
const pvGrade=(item,s)=>{
 const expected=item.options?item.options.flatMap((o,i)=>o.fail?[i]:[]):item.errors;
 return expected.length===s.picks.length&&expected.every(i=>pvPick(s,i));
};
const pvRoute=r=>(r.from?pvName(r.from)+' → ':'')+pvName(r.to);
const pvLabel=(r,i)=>(i+1)+'. '+(r.to?pvRoute(r)+' · ':'')+r.title;
const pvRole=()=>['Explain the rule in your own words. Point to the evidence.','Describe the smallest correction and a rerun to verify it.','Challenge one assumption and propose an independent control.','Decide whether to hold the release. Name the owner and the evidence required.'][data.mode];
function pvProgress(){
 const s=pvStore();
 return '<div class="card pv-summary">'+rolePV().map((rows,i)=>{
  const n=rows.filter(r=>s.work[r.id]?.pass).length,m=rows.filter(r=>s.work[r.id]?.pass===false).length;
  return action('pvStart',tile(['layout','layers','terminal'][i],['cyan','purple','orange'][i])+'<span><b>'+pvTabs[i]+'</b><small>'+n+' / '+rows.length+' passed · '+m+' to review</small></span>','pv-link',i)
 }).join('')+[[4,'edit','Signoff edits',singleRows().length],[5,'evidence','Visual debug',visualRows().length]].map(([tab,mode,title,total])=>{
  const items=Object.values(desk().field?.[mode]?.items||{});
  return action('pvStart',tile(tab===4?'layout':'shield',tab===4?'mint':'blue')+'<span><b>'+title+'</b><small>'+items.filter(s=>s.pass).length+' / '+total+' passed · '+items.filter(s=>s.pass===false).length+' to review</small></span>','pv-link',tab)
 }).join('')+workshopLinks()+action('cpTab',tile('chart','jade')+'<span><b>Coding insights</b><small>'+dueTasks().length+' due · history and weekly report</small></span>','pv-link',0)+'</div>';
}
function pvBank(){
 return '<div class="pv-bank">'+ruleLanguages.map((l,i)=>{
  const rows=bank().filter(q=>q.deck?.lang===l);
  return '<section class="card desk-card"><div class="desk-top">'+languageIcon(l)+'<span class="desk-caption">'+rows.length+' questions</span></div><h2>'+['Calibre SVRF','IC Validator RS','Pegasus PVL'][i]+'</h2><p>'+rows.filter(covered).length+' covered · '+rows.filter(weak).length+' to review</p><div class="actions">'+action('bankRelated','Open questions','btn primary small',pvName(l))+action('pvPractice','Practice five','btn secondary small',l)+'</div></section>'
 }).join('')+'</div><p class="hint">Each opening includes a spoken answer, a field example and eight follow-ups. Applied questions use the same synthetic inputs as the Coding desk.</p>';
}
function labPage(){
 const {list,i,item,tab,state,store,missed,done}=pvInfo();
 const total=bank().filter(r=>r.deck).length;
 const parent=tab===4?6:tab===5?7:tab;
 const tabs=optionStrip('pvTab',[[6,'Layout edits'],[7,'Debug'],[8,'Deck projects'],...pvTabs.map((label,k)=>[k,label+' · '+(rolePV()[k]?.length||total)])],parent,'Interview type')+
 (parent===6?optionStrip('pvTab',[[6,'Two controls · '+pairRows().length],[4,'One control · '+singleRows().length]],tab,'Layout edits'):
  parent===7?optionStrip('pvTab',[[7,'Multi-fault · '+faultRows().length],[5,'Visual debug · '+visualRows().length]],tab,'Case type'):'');
 const head=heading('Layout &amp; rules','Physical verification interviews · '+roles[data.mode])+'<div class="coach-entry v42-launch">'+launch40(2)+action('xMarkers',tile('layout','mint',22)+'<span><b>Predict the markers</b><small>Trace a rule, diagnose a fault and test a repair</small></span>','card pv-launch')+'</div>'+'<div class="pv-lab">'+tabs;
 if(tab>=6)return head+workshopPage(tab)+'</div>';
 if(tab>=4)return head+fieldPage()+'</div>';
 if(tab===3)return head+pvBank()+'</div>';
 const controls=deskPicker('pvIndex',list.map((r,n)=>[n,pvLabel(r,n)+(store.work[r.id]?.pass?'  ✓':store.work[r.id]?.pass===false?'  · Review':'')]),i,'pvOpen','round','Round');
 const summary='<div class="pv-score"><span>'+done.length+' / '+list.length+' passed</span><progress value="'+done.length+'" max="'+list.length+'" aria-label="Passed"></progress>'+action('pvMissed','Retry missed · '+missed.length,'text-btn','',missed.length?'':'disabled')+'</div>';
 return head+controls+summary+'<div id="pvBody">'+pvBody(item,state,tab)+'</div><p class="hint pv-note">Synthetic interview fixtures. Measurements and fragments are scoped to these examples. No vendor signoff tools are run.</p></div>';
}
function pvBody(r,s,tab){
 return r.options?pvDrawings(r,s):r.facts?pvMove(r,s):pvInspect(r,s,tab);
}
function pvDraft(s){
 return '<label class="pv-draft">Your defense <span>· optional</span><textarea id="pvResponse" rows="3" maxlength="3500" placeholder="'+html(pvRole())+'">'+html(s.draft)+'</textarea></label>';
}
function pvFinish(s,check='Check prediction'){
 return '<div class="actions pv-finish">'+(s.revealed?
 action('pvRetry','Try again','btn secondary small')+action('pvNext','Next round '+icon('right',16),'btn primary small'):
 action('pvCheck',check,'btn primary')+(s.picks.length?action('pvClear','Clear','text-btn'):''))+'</div>';
}
const pvVerdict=(s,result)=>'<div role="status" class="pv-result '+(s.pass?'good':'bad')+'">'+feedback64('Verification',s.pass?'Correct':'Needs review',s.pass?'Explain the boundary case.':'Compare your prediction to the rule and retry.')+'<p>'+html(result)+'</p></div>';
function pvTwist(r,s){
 const {ask,reason,answer}=r.twist,letters='ABCD',picks=s.second||[];
 const ok=picks.length===answer.length&&picks.every(j=>answer.includes(j));
 const response=answer.map(n=>letters[n]).join(', ')||'None';
 return '<div class="pv-twist"><b>Changed condition</b><p>'+html(ask)+'</p>'+
 '<div class="pv-letters" role="group" aria-label="Changed condition">'+r.options.map((_,j)=>action('pvSecond',letters[j],'desk-option',j,'aria-pressed="'+picks.includes(j)+'" '+(s.answered?'disabled':''))).join('')+'</div>'+
 (s.answered?'<p role="status"><strong class="'+(ok?'good':'bad')+'">'+(ok?'Correct':'Review')+' · '+response+'</strong><br>'+html(reason)+'</p>'+action('pvAgain','Retry follow-up','text-btn'):
 '<small>Choose all that fail, or leave blank for none.</small>'+action('pvAnswer','Check follow-up','btn secondary small'))+'</div>';
}
function pvDrawings(r,s){
 const checked=s.revealed,letters='ABCD';
 const drawings=r.options.map((o,j)=>{
  const picked=pvPick(s,j),right=picked===o.fail;
  const msg=checked?(o.fail?(picked?'Hit':'Missed'):(picked?'False alarm':'Clear')):picked?'Flagged':'';
  const target=checked?'pvZoom':'pvPick';
  return '<article class="pv-die '+(checked?(right?'good':'bad'):picked?'chosen':'')+'">'+
   action(target,'<span class="pv-strip"><b>'+letters[j]+'</b><span>'+msg+'</span>'+(checked?'':'<i>'+(picked?'✓':'')+'</i>')+'</span>'+o.svg(checked),'pv-select',j,'aria-label="'+(checked?'Inspect ':'Flag ')+letters[j]+' '+html(msg)+'" '+(checked?'':'aria-pressed="'+picked+'"'))+
   ib('pvZoom','search','Enlarge '+letters[j],j,'pv-enlarge',16)+
   (checked?'<p>'+o.why+(o.fail?' '+o.fix:'')+'</p>':'')+'</article>';
 }).join('');
 const keys=r.layers.map(([name,color])=>'<span><i style="--swatch:'+color+'"></i>'+name+'</span>').join('')+(checked?'<span><i style="--swatch:#ff557c"></i>Violation</span>':'');
 const answer=r.options.flatMap((o,i)=>o.fail?[letters[i]]:[]).join(', ');
 const hits=r.options.filter((o,i)=>o.fail===pvPick(s,i)).length;
 return '<div class="pv-layout"><aside class="card desk-card pv-task"><div class="desk-top"><span class="tag cyan">Predict markers</span><span class="desk-caption">Units · nm</span></div><h2>'+r.title.split(' · ')[0]+'</h2><p>'+r.rule+'</p><div class="pv-key">'+keys+'</div>'+
 (checked?pvVerdict(s,hits+' / 4 decisions correct. '+(answer?'Violations at '+answer+'.':'All four pass.'))+fold('Interviewer follow-up','<p><b>'+r.probe+'</b></p><p>'+r.explain+'</p>'):
 '<p>Select every layout that violates the rule. Leave all four unselected if none fail.</p>')+
 (checked?pvTwist(r,s):'<div class="pv-letters">'+r.options.map((o,i)=>action('pvPick',letters[i],'desk-option',i,'aria-pressed="'+pvPick(s,i)+'"')).join('')+'</div>')+pvFinish(s)+
 fold('Defend your prediction','<p>'+html(pvRole())+'</p>'+pvDraft(s),!!s.draft)+'</aside><section class="pv-grid" aria-label="Layout candidates">'+drawings+'</section></div>';
}
function pvMove(r,s){
 return '<div class="desk-grid"><section class="card desk-card"><div class="desk-top"><span class="tag purple">'+pvRoute(r)+'</span><span class="desk-caption">Migration panel</span></div><h2>'+html(r.title)+'</h2><p>'+html(r.facts)+'</p>'+callout('Interviewer',r.prompt)+
 '<p>'+html(pvRole())+'</p>'+pvDraft(s)+pvFinish(s,'Reveal answer')+'</section><section class="card desk-card">'+(s.revealed?
 '<h2>Review your answer</h2><p>'+html(r.answer)+'</p>'+callout(r.push,r.reply)+callout('Acceptance evidence',r.proof)+callout('Common trap',r.trap)+'<div class="actions">'+action('pvRate','Needs review','btn secondary small','review','aria-pressed="'+(s.pass===false)+'"')+action('pvRate','I defended it','btn primary small','pass','aria-pressed="'+(s.pass===true)+'"')+'</div><p role="status" class="hint">'+(s.pass==null?'Rate your answer to record progress.':s.pass?'Recorded as passed.':'Added to review.')+'</p>':
 '<h2>What would you compare?</h2><p>State your first hypothesis aloud. Identify a counterexample, predict the result in both tools and explain what would block acceptance.</p>')+
 (r.task?action('pvTransfer','Compare '+pvRoute(r)+' code '+icon('right',16),'text-btn',r.task.index):'')+'</section></div>';
}
function pvInspect(r,s,tab){
 const t=r.task,compare=tab===1,i=pvIssue(t),trace=pvTrace(t,i);
 const lines=r.lines.map((line,n)=>{
  const picked=pvPick(s,n),fault=r.errors.includes(n);
  return action('pvPick','<b>'+String(n+1).padStart(2,'0')+'</b><code>'+html(line)+'</code><span>'+(s.revealed?(fault?(picked?'Hit':'Missed'):(picked?'Extra':'✓')):picked?'✓':'')+'</span>','pv-line '+(s.revealed?(picked===fault?'good':'bad'):''),n,'aria-pressed="'+picked+'" '+(s.revealed?'disabled':''));
 }).join('');
 const result=s.revealed?pvVerdict(s,'Change '+(r.errors.length>1?'lines ':'line ')+r.errors.map(n=>n+1).join(', ')+'. '+t.explain)+callout('Counterexample',trace.full)+'<b>Reference · '+pvName(t.lang)+'</b>'+codeText(t.solution)+
 fold('Review all '+t.tests.length+' fixtures',t.tests.map((row,n)=>{
 const f=pvTrace(t,n);return callout('Test '+(n+1)+' · '+(pvEditorial.results[t.index][n]==null?'Agrees':'Differs'),f.full)}).join(''))+
 fold('Interviewer follow-up',callout(t.probe,t.hint)+callout('Common trap',t.trap))+
 action('pvCode','Fix in Coding desk '+icon('right',15),'text-btn',t.index):'';
 return '<div class="desk-grid"><section class="card desk-card"><div class="desk-top"><span class="tag '+(compare?'purple':'orange')+'">'+pvRoute(r)+'</span><span class="desk-caption">'+(compare?'Translation check':'Code review')+'</span></div><h2>'+html(r.title)+'</h2><p>'+html(t.brief)+'</p>'+
 (compare?'<b>Reference · '+pvName(t.from)+'</b>'+codeText(t.sourceDeck):'')+callout('Fixture model',t.model)+callout('Predict the result',trace.given)+'<p>'+html(pvRole())+'</p></section>'+
 '<section class="card desk-card"><h2>Candidate · '+pvName(t.lang)+'</h2><p>Select every line you would replace or remove to match the reference fix. Defend your choice using the fixture.</p><div class="pv-lines">'+lines+'</div>'+pvDraft(s)+pvFinish(s,'Check review')+result+'</section></div>';
}
function pvPaint(top=false,focus){
 save();$('#page').innerHTML=labPage();
 if(top){window.scrollTo(0,0);$('#page').focus({preventScroll:true});springs.page()}
 if(focus){const el=$(focus);el?.focus({preventScroll:true});if(el)springs.enter(el)}
}
function pvOpen(value,reset=false){
 const {store,tab,list,i}=pvInfo();
 let n=value==='shuffle'?(i+1+Math.floor(Math.random()*(list.length-1)))%list.length:Number(value);
 if(!list[n])return;
 store.pos[tab]=n;
 if(reset){const s=store.work[list[n].id];s.picks=[];s.revealed=false;s.answered=false;s.second=[]}
 pvPaint(true);
}
function labAction(el){
 const op=el.dataset.do;
 if(!op?.startsWith('pv'))return;
 const v=el.dataset.v,n=+v,{store,tab,item:r,state:s,list,i,missed}=pvInfo();
 switch(op){
 case 'pvStart':store.tab=n;save();go('lab');return;
 case 'pvTab':store.tab=n;pvPaint(true);return;
 case 'pvPractice':start(practicePicks(bank().filter(q=>q.deck?.lang===v),5),'Rule interview');return;
 case 'pvOpen':pvOpen(v);return;
 case 'pvNext':pvOpen((i+1)%list.length);return;
 case 'pvMissed':pvOpen(list.indexOf(missed.find(x=>list.indexOf(x)>i)||missed[0]),true);return;
 case 'pvTransfer':pvOpen(list.findIndex(x=>x.lines&&x.task.index===n));return;
 case 'pvCode':store.code=n;codeOpen(n);return;
 case 'pvZoom':{
  const o=r.options[n];show(modalHead('Layout '+'ABCD'[n]+' · '+r.title)+o.svg(s.revealed)+'<p class="hint">'+r.rule+'</p>'+(s.revealed?'<p>'+o.why+' '+o.fix+'</p>':action('pvZoomPick',pvPick(s,n)?'Remove flag':'Flag violation','btn primary',n)),'wide-library');return;
 }
 case 'pvZoomPick':closeModal(); // Continue as a normal selection.
 case 'pvPick':
  if(s.revealed)return;
  s.picks=pvPick(s,n)?s.picks.filter(x=>x!==n):s.picks.concat(n);
  const selector=el.classList.contains('desk-option')?'.pv-letters ':el.classList.contains('pv-select')?'.pv-grid ':'';
  pvPaint(false,selector+'[data-do="pvPick"][data-v="'+n+'"]');return;
 case 'pvSecond':
  if(s.answered)return;
  s.second=(s.second||[]).includes(n)?s.second.filter(a=>a!==n):(s.second||[]).concat(n);
  pvPaint(false,'[data-do="pvSecond"][data-v="'+n+'"]');return;
 case 'pvAnswer':s.answered=true;pvPaint();$('.pv-twist')?.scrollIntoView({block:'nearest'});return;
 case 'pvAgain':s.answered=false;s.second=[];pvPaint();return;
 case 'pvClear':s.picks=[];break;
 case 'pvRate':s.pass=v==='pass';break;
 case 'pvRetry':s.picks=[];s.revealed=false;s.answered=false;s.second=[];break;
 case 'pvCheck':
  if(r.lines&&!s.picks.length){toast('Select a candidate line first.');return}
  if(!r.facts)s.pass=pvGrade(r,s);
  else delete s.pass;
  s.revealed=true;break;
 default:return;
 }
 pvPaint();
 if(s.revealed){const el=$('.pv-result')||$('#pvBody .desk-card:last-child');if(el){springs.enter(el);el.scrollIntoView({block:'nearest'})}}
}
document.addEventListener('change',e=>{if(e.target.id==='pvIndex')pvOpen(e.target.value)});
document.addEventListener('input',e=>{if(e.target.id==='pvResponse'){pvInfo().state.draft=e.target.value;save()}});

