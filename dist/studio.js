// Interview workspaces share their results with My progress. Only synthetic case work and code persist.
const {incidents,defence:panelBank}=practiceData;
const freshDesk=()=>({cases:{},code:{},panels:{},caseAt:0,codeAt:0,panelAt:0});
const desk=()=>activeDesk();
function optionStrip(op,values,selected,name){
 return '<div class="desk-strip" role="group" aria-label="'+html(name)+'">'+values.map(([v,label])=>action(op,html(label),'desk-option',v,'aria-pressed="'+(String(v)===String(selected))+'"')).join('')+'</div>';
}
function deskShortcuts(progress=false){
 const d=desk();
 const parts=[
 ['debug',progress?Object.values(d.cases).filter(c=>c.choice===incidents[c.index]?.correct).length+' / '+caseTrack().length+' diagnosed':caseTrack().length+' cases · '+(visualRows().length+faultRows().length)+' investigations'],
 ['code',progress?Object.values(d.code).filter(c=>c.pass).length+' / '+focusCode().length+' passed':focusCode().length+' exercises'],
 ['defense',progress?Object.values(d.panels).filter(p=>p.done).length+' / '+rolePanels().length+' completed':rolePanels().length+' interview panels'],
 ['projects',progress?Object.values(d.projectEntries||{}).filter(projectDone).length+' / '+roleProjects().length+' reviewed':roleProjects().length+' take-homes · '+suiteRows().length+' deck projects']
 ];
 return '<div class="desk-links">'+parts.map(([k,caption])=>action('go',tile(nav[k][1],nav[k][2],21)+'<span><b>'+nav[k][0]+'</b><small>'+caption+'</small></span>','card desk-link '+nav[k][2],k)).join('')+'</div>';
}
function deskPicker(id,list,current,op,group,name){
 return '<div class="desk-picker"><label>'+name+selectBox(id,list,current,name)+'</label>'+
 action(op,icon('shuffle',16)+'Shuffle','btn secondary small','shuffle')+
 action(op,'Next '+group,'btn secondary small',list[(list.findIndex(row=>String(row[0])===String(current))+1)%list.length][0])+'</div>';
}
const studioView=()=>({debug:casePage,code:codePage,defense:defensePage,projects:projectPage})[page];
function paintDesk(top=false){
 voice41.turn();
 $('#page').innerHTML=studioView()();
 if(top){window.scrollTo(0,0);$('#page').focus({preventScroll:true});springs.page();}
}
const callout=(title,text)=>'<section class="note-box"><b>'+html(title)+'</b><p>'+html(text)+'</p></section>';
const codeText=s=>'<pre class="mono-sample">'+html(s)+'</pre>';
function fold(label,body,open=false){
 return '<details class="fold"'+(open?' open':'')+'><summary>'+html(label)+'</summary>'+body+'</details>';
}
function trackPrompt(){
 return ['Explain the first clue in plain English.','Describe a reproducible fix and the rerun you would trust.','Defend the smallest test that separates two competing explanations.','Name the owner, the release impact and the evidence needed to lift a hold.'][data.mode];
}
function caseState(){
 const d=desk(),i=d.caseAt;
 return d.cases[i]??={index:i,file:0,view:0,pins:[],draft:'',marks:''};
}
function caseOpen(i){
 const d=desk();
 if(i!=='shuffle'&&!caseTrack().includes(+i))return;
 d.caseAt=i==='shuffle'?pickCase(d.caseAt):+i;
 save();go('debug');
}
function fileBlock(c,s){
 return optionStrip('evidence',c.files.map((f,i)=>[i,f.name]),s.file,'Evidence files')+
 '<div class="file-view">'+c.files[s.file].text.split('\n').map((line,i)=>{
  const address=s.file+'-'+i;
  return action('pinLine','<span>'+(i+1)+'</span><code>'+html(line)+'</code>','file-line',address,'aria-pressed="'+s.pins.includes(address)+'" title="Pin or unpin line"');
 }).join('')+'</div><div class="clue-area"><span class="desk-caption">'+(s.pins.length?'Pinned evidence · '+s.pins.length:'Select a line to pin it as evidence.')+'</span>'+
 s.pins.map(key=>{
  const [f,l]=key.split('-').map(Number);
  return action('pinLine','<span><b>'+html(c.files[f].name)+' · '+(l+1)+'</b> '+html(c.files[f].text.split('\n')[l])+'</span>'+icon('close',15),'clue',key);
 }).join('')+'</div>';
}
function caseCross(c,index){
 const shared=[
  ['What would you say in the first minute of triage?',c.brief+' '+c.why[c.correct]],
  ['Which tempting shortcut would you reject?',c.trap],
  ['What change would you propose for review?',c.fix],
  ['What evidence would let you close the ticket?',c.proof],
  ['How would you hand this off to another engineer?','Record the failing revision, the smallest reproducer and the expected result. Point to '+c.files.map(f=>f.name).join(' and ')+'. Name who should rerun the check.']
 ];
 return libraryView?[...c.follow,...shared]:[...c.follow,...caseFollow(c),shared[1]];
}
function crossBlock(c,s){
 const follow=caseCross(c,s.index);
 return '<section class="card case-round desk-card"><div class="desk-top"><h2>Panel follow-ups</h2><span class="desk-caption">'+(s.marks.match(/\+/g)||[]).length+' / 8 covered</span></div><p>Answer aloud, then compare your reasoning.</p>'+
 follow.map(([p,a],i)=>'<details class="fold"><summary><span class="cross-status">'+(s.marks[i]==='+'?'Covered':s.marks[i]==='-'?'Retry':i+1)+'</span>'+html(p)+'</summary><p>'+html(a)+'</p><div class="actions">'+
 ['Needs work','Covered it'].map((label,k)=>action('crossMark',label,'btn secondary small',i+'|'+k,'aria-pressed="'+(s.marks[i]==='-+'[k])+'"')).join('')+'</div></details>').join('')+
 '<div class="actions desk-foot">'+action('codeOpen',icon('terminal',17)+'Practice coding','btn primary',caseTask(s.index))+action('defOpen','Defend the project','btn secondary',s.index===0?2:s.index===11?6:s.index>=22?5:3)+'</div></section>';
}
function casePage(){
 const d=desk(),i=d.caseAt,c=incidents[i],s=caseState(),checked=s.choice!=null,correct=s.choice===c.correct;
 const label=checked?correct?'Correct diagnosis':'Review diagnosis':'Choose the best diagnosis';
 return heading('Debug cases','Read the evidence and defend your diagnosis. All files are synthetic.')+strip60('menu55','Blind investigations','Request missing logs, repair two faults and defend the rerun','shield','cyan')+'<div class="coach-entry v42-launch">'+launch40(1)+action('xReleases',tile('shield','cyan',22)+'<span><b>Release incidents</b><small>Reconcile job logs and defend a release</small></span>','card pv-launch')+'</div>'+
 '<div class="coach-entry">'+workshopLaunch(7,faultRows().length+' investigations · trace multiple causes and verify repairs')+
 action('pvStart',tile('layout','cyan',22)+'<span><b>Visual debug</b><small>'+visualRows().length+' cases · inspect layouts, schematics, netlists and reports</small></span>'+icon('right',16),'card pv-launch',5)+'</div>'+
 deskPicker('caseIndex',caseTrack().map(j=>[j,incidents[j].sub+' · '+incidents[j].title]),i,'caseOpen','case','Case file')+
 '<div class="desk-grid incident"><section class="card desk-card"><div class="desk-top"><span class="tag blue">'+html(c.sub)+'</span><span class="desk-caption">'+c.files.length+' files</span></div>'+
 '<h2>'+html(c.title)+'</h2><p>'+html(c.brief)+'</p><div id="diagram">'+incidentFigure(i,s.view)+'</div><div id="evidence">'+fileBlock(c,s)+'</div></section>'+
 '<section class="card desk-card diagnosis"><div class="desk-top"><b class="'+(checked?correct?'passed':'failed':'')+'">'+label+'</b>'+tile('shield','blue')+'</div>'+
 '<h2>'+html(caseQuestion(c))+'</h2><div class="answers">'+c.choices.map((ch,n)=>action('diagnose','<b>'+'ABCD'[n]+'</b><span>'+html(ch)+'</span>'+(checked&&(n===s.choice||n===c.correct)?icon(n===c.correct?'check':'close',17):''),
 'choice '+(checked?(n===c.correct?'right':n===s.choice?'wrong':''):''),n,checked?'disabled':'aria-pressed="'+(n===s.pick)+'"')).join('')+'</div>'+
 (!checked?'<label class="desk-field">'+trackPrompt()+'<textarea id="caseReason" rows="3" maxlength="1500" placeholder="Your reasoning or answer aloud">'+html(s.draft)+'</textarea></label>'+
 '<div class="actions">'+action('checkCase','Check diagnosis','btn primary','',s.pick==null?'disabled':'')+'<span class="desk-caption">Choice is scored automatically.</span></div>':
 '<div role="status">'+feedback64('Diagnosis',label,correct?'Check the repair against a deliberately failing input.':'Locate the report entry that contradicts your choice.')+(s.draft?callout('Your reasoning',s.draft):'')+callout('Your choice · '+'ABCD'[s.choice],c.why[s.choice])+
 (!correct?callout('Best answer · '+'ABCD'[c.correct],c.why[c.correct]):'')+callout('Proposed fix',c.fix)+callout('How to verify',c.proof)+
 fold('Compare all choices',guideBlocks(c.choices.map((ch,k)=>[ch,c.why[k]])))+
 '<div class="actions desk-foot">'+action('roundFocus','8 follow-ups','btn primary small')+action('retryCase','Try again','btn secondary small')+action('codeOpen','Coding exercise','btn secondary small',caseTask(i))+'</div></div>')+'</section></div>'+
 (checked?crossBlock(c,s):'')+'<div class="desk-foot actions">'+action('bankRelated','More '+html(c.sub)+' questions','text-btn',c.sub)+'</div>';
}
const showData=x=>typeof x==='string'?(x===''?'(empty output)':x):JSON.stringify(x);
function lineNumbers(s){return s.split('\n').map((_,i)=>i+1).join('\n')}
function studioAction(el){
 labAction(el);
 workAction(el);
 const v=el.dataset.v||'',n=+v,[a,b]=v.split('|');
 switch(el.dataset.do){
  case 'rehearse':rehearseGuide(a,+b);break;
  case 'pitchDone':finishPitch(a,+b);break;
  case 'guide':displayGuide(v);break;
  case 'guideTab':displayGuide(a,+b);break;
  case 'caseOpen':caseOpen(v);break;
  case 'evidence':caseState().file=n;$('#evidence').innerHTML=fileBlock(incidents[desk().caseAt],caseState());break;
  case 'figureTab':caseState().view=n;$('#diagram').innerHTML=incidentFigure(desk().caseAt,n);break;
  case 'pinLine':{
   const state=caseState();
   if(state.pins.includes(v))state.pins=state.pins.filter(x=>x!==v);
   else state.pins.push(v);
   $('#evidence').innerHTML=fileBlock(incidents[desk().caseAt],state);save();break;
  }
  case 'diagnose':
   caseState().pick=n;save();
   $$('.diagnosis .choice').forEach((x,i)=>x.setAttribute('aria-pressed',String(i===n)));
   $('[data-do=checkCase]').disabled=false;break;
  case 'checkCase':{
   const s=caseState();
   if(s.pick==null)return;
   s.choice=s.pick;save();paintDesk();
   $('.diagnosis [role=status]').scrollIntoView({block:'nearest'});break;
  }
  case 'retryCase':{
   const s=caseState();delete s.choice;delete s.pick;save();paintDesk();
   $('.diagnosis').scrollIntoView({block:'start'});break;
  }
  case 'roundFocus':$('.case-round').scrollIntoView({block:'start'});$('.case-round summary').focus({preventScroll:true});break;
  case 'crossMark':{
   const s=caseState(),symbols=s.marks.padEnd(8,'.').split('');symbols[+a]='-+'[+b];s.marks=symbols.join('');save();
   const current=el.closest('details');
   current.querySelector('.cross-status').textContent=b==='1'?'Covered':'Retry';
   current.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===el)));
   $('.case-round .desk-caption').textContent=symbols.filter(x=>x==='+').length+' / 8 covered';
   break;
  }
  case 'bankRelated':{
   const target=bank().find(q=>q.sub===v&&(page==='code'&&v!=='Rule decks'&&!q.deck?q.t===4:q.t!==4));
   if(target){go('bank',target.t);areaFilter=questionGroup(target);$('#page').innerHTML=catalog();}
   else {go('bank');filter=v;$('#page').innerHTML=catalog();}
   break;
  }
  case 'codeLanguage':chooseLang(v);break;
  case 'codeOpen':codeOpen(v);break;
  case 'runTests':runTests();break;
  case 'undoCode':{const s=codeState();if(s.previous!=null)rewindCode(s.previous);break;}
  case 'defOpen':panelOpen(v);break;
  case 'startDefense':beginPanel(n);break;
  case 'claimStart':beginPanel(defense.list[n].index,n);break;
  case 'mapClaims':{
   defense.list=planBullets(defense.text);
   $('#claimList').innerHTML=claimList();
   $('#claimList .claim-row')?.scrollIntoView({block:'nearest'});break;
  }
  case 'panelStep':advancePanel();break;
  case 'panelBack':{
   const c=defense.current;c.items[c.turn].stage--;paintDesk(true);break;
  }
  case 'retryTurn':{
   const c=defense.current;c.turn=n;c.retry=true;c.items[n].stage=0;paintDesk(true);break;
  }
  case 'returnPanel':voice41.reset('page');defense.current=null;paintDesk(true);break;
  case 'clearPanel':voice41.reset('page');defense=newDefense();paintDesk(true);break;
 }
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='caseReason'){caseState().draft=el.value;save()}
 if(el.id==='scriptBox')updateScript(el);
 if(el.id==='resumeClaims'){
  defense.text=el.value;defense.list=[];$('#claimList').innerHTML='';$('[data-do=mapClaims]').disabled=!el.value.trim();
 }
 if(el.id==='panelDraft'){
  const c=defense.current,item=c.items[c.turn];
  item[item.stage?'reply':'draft']=el.value;
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='caseIndex')caseOpen(el.value);
 if(el.id==='exerciseIndex')codeOpen(el.value);
 if(el.id==='panelIndex'){desk().panelAt=+el.value;save();$('#panelIntro').innerHTML=panelIntro(desk().panelAt)}
 if(el.id.startsWith('claim-'))defense.list[Number(el.id.slice(6))].index=+el.value;
 if(el.dataset.cue!=null){
  const c=defense.current;
  c.items[c.turn].checks[+el.dataset.cue]=el.checked;
 }
});
