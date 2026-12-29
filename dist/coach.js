'use strict';
const coachTabs=['Rehearsals','PDK lifecycle','Company mocks','Project & English','Pressure rounds'];
const coachState=()=>desk().coach??={area:0,firm:0,format:1,speech:0,logs:[],category:0};
let coachView=0,coachRun=null;
const coachButton=(tab,label,style='btn secondary small')=>action('coachTab',label,style,tab);
const coachAction=(op,title,v='',cls='btn primary small')=>action('coach'+op,title,cls,v);
const coachLabel=(title,badge,color)=>'<div class="desk-top"><h2>'+html(title)+'</h2><span class="tag '+color+'">'+html(badge)+'</span></div>';
const coachPitch=()=>['Explain the first clue and a test you can defend.','Walk through your implementation and validation.','Compare alternatives and define an acceptance test.','State a decision, the accountable owner and the risk.'][data.mode];
const coachList=(tab,header,subtitle,ic,color)=>coachButton(tab,tile(ic,color,22)+'<span><b>'+html(header)+'</b><small>'+html(subtitle)+'</small></span>'+icon('right',16),'card pv-launch');
function coachPage(){
 return heading('Interview coach','Practice for your next '+roles[data.mode].toLowerCase()+' interview.')+
 '<div class="coach">'+optionStrip('coachTab',coachTabs.slice(0,libraryView?4:5).map((s,i)=>[i,s]),coachView,'Interview coach')+
 [coach62,coachLifecycle,coachCompanies,coachSpeech,panelPage35][coachView]()+'</div>';
}
function coachPDKPick(area){
 return kitRows[data.mode].filter(q=>q.sub===kitAreas[area]);
}
function coachLifecycle(){
 const state=coachState(),rows=coachPDKPick(state.area);
 return '<div class="coach-path">'+kitAreas.map((title,j)=>{
  const group=coachPDKPick(j),n=group.filter(covered).length;
  return action('coachArea',tile(['atom','layers','shield','check'][j],['purple','blue','mint','orange'][j])+'<span><b>'+title+'</b><small>'+n+' / '+group.length+' covered</small></span>','card coach-tile',j,'aria-pressed="'+(j===state.area)+'"')
 }).join('')+'</div>'+
 '<div class="panel-top coach-line"><h2>'+kitAreas[state.area]+'</h2><div class="actions">'+action('bankRelated','Open in bank','text-btn',kitAreas[state.area])+coachAction('Kit','Practice five')+'</div></div>'+
 '<div class="card coach-kit">'+rows.map(q=>'<div class="coach-case">'+
 action('question','<span><b>'+html(libraryView?q.kit.row[1]:q.kit.row[3+2*data.mode])+'</b><small>'+html(libraryView?q.q:q.kit.row[2])+'</small></span>','row-link',q.id)+
 '<div class="actions"><span class="desk-caption">'+(weak(q)?'Needs work':covered(q)?'Covered':hasSeen(q)?'Started':'Unseen')+'</span>'+guideButton(q)+diveButton(q)+marked(q)+'</div></div>').join('')+'</div>';
}
const coachFormats=[['Screen',3,5],['Technical panel',5,10],['Final panel',7,15]];
const firmTopic=[1,1,3,1,3,2,2,4];
function coachCompanies(){
 if(!libraryView)return expandedCompanies();
 const st=coachState(),a=coachContent().companies[st.firm],f=coachFormats[st.format];
 const n=st.logs.filter(x=>x.kind==='firm'&&x.subject===st.firm).length;
 return '<div class="coach-split"><section class="card desk-card">'+coachLabel('Choose a company','8 briefs','blue')+
 '<p>Original practice scenarios inspired by public engineering work. The questions and timing are fictional.</p>'+
 '<div class="coach-firms">'+coachContent().companies.map(([name,focus],i)=>action('coachFirm','<b>'+html(name)+'</b><small>'+html(focus)+'</small>','coach-firm',i,'aria-pressed="'+(i===st.firm)+'"')).join('')+'</div></section>'+
 '<section class="card desk-card">'+coachLabel(a[0],roles[data.mode],'mint')+'<h3>'+html(a[1])+'</h3><p>'+html(a[2])+'</p>'+
 '<a class="coach-source" href="'+html(a[3])+'" target="_blank" rel="noopener noreferrer">Company background ↗</a>'+
 '<div class="coach-choices">'+coachFormats.map(([title,count,min],i)=>action('coachFormat','<b>'+title+'</b><span>'+count+' questions · '+min+' min</span>','coach-choice',i,'aria-pressed="'+(i===st.format)+'"')).join('')+'</div>'+
 '<p>'+html(coachPitch())+' Compare your answers after the last question.</p>'+
 '<div class="actions">'+coachAction('Begin','Start '+f[0].toLowerCase(),'firm','btn primary')+'<span class="desk-caption">'+n+' saved</span></div></section></div>'+coachHistory('firm');
}
function coachSpeech(){
 const st=coachState(),rows=coachContent().speaking,card=rows[st.speech],prev=st.logs.find(x=>x.kind==='speech'&&x.subject===st.speech);
 return startBar42()+launch40(3)+'<div class="coach-split"><section class="card desk-card">'+coachLabel('Speaking practice','2 turns','orange')+
 '<p>Answer aloud or type. Try your opening in 60 seconds, then handle a 30-second follow-up.</p>'+
 optionStrip('coachSpeakType',[[0,'Project defense'],[1,'Technical English']],Math.floor(st.speech/8),'Speaking exercises')+
 '<div class="coach-choices">'+rows.map((r,i)=>Math.floor(i/8)===Math.floor(st.speech/8)?action('coachSpeak','<b>'+html(r[1])+'</b>'+(st.logs.some(x=>x.kind==='speech'&&x.subject===i)?icon('check',16):icon('right',15)),'coach-choice',i,'aria-pressed="'+(st.speech===i)+'"'):'').join('')+'</div></section>'+
 '<section class="card desk-card">'+coachLabel(card[1],card[0],'purple')+'<p>'+html(card[2])+'</p>'+
 callout('Before you speak','Use only details you can share. State what you owned and label hypothetical examples. Leave out company names, private rule values and internal paths.')+
 '<h3>Listen for these points</h3><ol class="coach-cues">'+card.slice(6).map(c=>'<li>'+html(c)+'</li>').join('')+'</ol>'+
 '<div class="actions">'+coachAction('Begin',icon('mic',16)+' Start rehearsal','speech','btn primary')+action('go','Resume defense','text-btn','defense')+'</div>'+
 '<p class="desk-caption">Record only when you choose. Written drafts clear when you close the round. Your history stores the exercise, timing and ratings.</p>'+
 (prev?'<p>Last review · '+prev.marks.filter(Boolean).length+' / 3 points covered</p>':'')+'</section></div>'+coachHistory('speech');
}
// Score only questions with a result. One question has at most one vote.
// A weakness in any dimension takes precedence over a positive recall score.
function coachStats(){
 const groups=topics().map((title,t)=>({title,t,ok:[],miss:[],fresh:[],total:0})),sub=new Map();
 for(const q of bank()){
  const group=groups[q.t];group.total++;
  const status=weak(q)?'miss':covered(q)?'ok':'fresh';
  group[status].push(q);
  if(status!=='fresh'){
   const tag=questionGroup(q);
   if(!sub.has(tag))sub.set(tag,{q,ok:0,miss:0});
   sub.get(tag)[status]++;
  }
 }
 const ok=groups.flatMap(g=>g.ok),miss=groups.flatMap(g=>g.miss),rated=ok.length+miss.length;
 const areas=[...sub.values()].sort((a,b)=>b.miss-a.miss||a.ok-b.ok);
 const strength=areas.filter(x=>!x.miss).sort((a,b)=>b.ok-a.ok)[0];
 const tested=groups.filter(g=>g.ok.length+g.miss.length).length;
 return {groups,ok,miss,rated,tested,areas,strength,percent:rated?Math.round(100*ok.length/rated):null};
}
function coachTasks(){
 const d=desk(),lab=d.lab?.work||{},logs=coachState().logs;
 const tasks=[];
 function add(title,outcomes,op,value,caption){
  const n=outcomes.filter(x=>x===true).length,bad=outcomes.filter(x=>x===false).length;
  tasks.push({title,n,bad,op,value,caption});
 }
 for(const [tab,rows] of rolePV().entries()){
  const miss=rows.find(r=>lab[r.id]?.pass===false);
  add(pvTabs[tab],rows.map(r=>lab[r.id]?.pass),'coachLab',tab,miss?'Review '+miss.title:'Practice');
 }
 const coded=focusCode().filter(t=>d.code[t.index]?.pass||d.code[t.index]?.review||d.code[t.index]?.tried);
 const fix=coded.find(t=>!d.code[t.index]?.pass);
 add('Coding exercises',coded.map(t=>!!d.code[t.index]?.pass),fix?'codeOpen':'go',fix?fix.index:'code',fix?'Fix '+fix.title:'Practice');
 const seen=Object.values(d.cases).filter(s=>Number.isInteger(s.choice)&&s.choice>=0),cleared=s=>s.choice===incidents[s.index].correct;
 const debug=seen.find(s=>!cleared(s));
 add('Debug cases',seen.map(cleared),debug?'caseOpen':'go',debug?debug.index:'debug',debug?'Review case '+(debug.index+1):'Practice');
 const firms=[...new Map(logs.filter(x=>x.kind==='firm').slice().reverse().map(x=>[x.subject,x])).values()];
 const repeat=firms.find(x=>x.marks.includes(false));
 add('Company mocks',firms.map(x=>x.marks.every(Boolean)),repeat?'coachPast':'coachTab',repeat?.id??2,repeat?'Review '+firmName(repeat.subject):'Practice');
 const spoken=[...new Map(logs.filter(x=>x.kind==='speech').slice().reverse().map(x=>[x.subject,x])).values()];
 const need=spoken.find(s=>s.marks.includes(false));
 add('Speaking checklists',spoken.map(s=>s.marks.every(Boolean)),'coachSpeechRetry',need?.subject??coachState().speech,need?'Rehearse '+coachContent().speaking[need.subject][1]:'Practice');
 for(const [tab,mode,title] of [[4,'edit','Signoff edits'],[5,'evidence','Visual debug']]){
  const items=Object.values(d.field?.[mode]?.items||{});
  add(title,items.map(a=>a.pass),'pvStart',tab,'Practice');
 }
 for(const t of workshopRows())add(t.title,t.done,'pvStart',t.tab,'Practice');
 return tasks;
}
function coachOverview(){
 const {groups,ok,miss,rated,tested,areas,strength,percent}=coachStats();
 const next=miss[0],untried=groups.find(g=>!g.miss.length&&!g.ok.length),tasks=coachTasks();
 const log=coachState().logs.find(x=>x.kind==='base');
 const message=!rated?'Start with one question from each of your seven interview topics. Rate your answers against the examples to build your first practice plan.':
 tested<groups.length?'You have rated questions in '+tested+' of '+groups.length+' topics. The assessment will sample the remaining topics too.':
 miss.length?'Review '+miss.length+' flagged '+(miss.length===1?'answer':'answers')+' before increasing the difficulty.':'Your rated answers are clear of flagged gaps. Expand your sample with a fresh assessment.';
 const top='<div class="coach-split coach-top"><section class="card desk-card">'+coachLabel('Topic check',roles[data.mode],'purple')+
 '<div class="coach-summary"><div class="coach-gauge"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="46"/><circle cx="55" cy="55" r="46" pathLength="100" stroke-dasharray="'+(tested<groups.length?100*tested/groups.length:percent)+' 100"/></svg><span><b>'+(tested<groups.length?tested+'/'+groups.length:percent+'%')+'</b><small>'+(tested<groups.length?'topics':'of rated')+'</small></span></div>'+
 '<div class="coach-totals"><b>'+ok.length+' of '+rated+' rated answers covered</b><small>'+tested+' / '+groups.length+' topics sampled</small><small>'+miss.length+' to review · '+(bank().length-rated)+' unrated</small></div></div>'+
 '<p>'+message+'</p><div class="actions">'+coachAction('Begin',icon('play',15)+(log?' Retake assessment':' Start assessment'),'base','btn primary')+(next?coachAction('Weak','Review gaps','','btn secondary'):'')+'</div>'+
 '<p class="desk-caption">7 questions · 14 minutes · self-rated</p>'+
 fold('How the score works','<p>The ring shows how many topics you have sampled. Once all seven have a rating, it shows the percentage of rated questions covered in this career. A missed drill turn, a missed deep dive angle or a review rating keeps that question in review. Unrated questions, code tests and speaking checklists stay separate. This measures your practice history, not hiring odds.</p>')+'</section>'+
 '<section class="card desk-card">'+coachLabel('Topic breakdown',tested+' / '+groups.length+' sampled','cyan')+
 groups.map(g=>{const n=g.ok.length+g.miss.length;return action('coachFocus','<span><b>'+html(g.title)+'</b><small>'+(n?g.ok.length+' / '+n+' covered':'No ratings')+'</small></span><progress max="'+Math.max(n,1)+'" value="'+g.ok.length+'" aria-label="'+html(g.title)+'"></progress>'+icon('right',15),'coach-stat',g.t)}).join('')+'</section></div>';
 const weakAreas=areas.filter(x=>x.miss).slice(0,3);
 const plan='<div class="coach-split"><section class="card desk-card">'+coachLabel('Your next steps','Personal plan','mint')+
 (weakAreas.length?weakAreas.map(({q,miss,ok})=>{
   const target=groups[q.t].miss.find(x=>x.sub===q.sub);
   const gaps=deepState(target)?.answers?.flatMap((a,i)=>a?.grade==='retry'?[stages[i]]:[])||[];
   if(data.dives[target.id]?.marks.includes('-'))gaps.push('Deep dive');
   return action('coachFix','<span><b>'+html(q.sub)+'</b><small>'+miss+' to review · '+ok+' covered'+(gaps.length?' · '+gaps.join(', '):'')+'</small></span>'+icon('right',16),'coach-choice',target.id);
 }).join(''):'<p>No flagged question yet. Rate your recall to start prioritizing weaker topics.</p>')+
 (untried?coachAction('Focus','Sample '+html(untried.title),untried.t,'text-btn'):'')+
 (strength?callout('Strongest unflagged area',strength.q.sub+' · '+strength.ok+' covered in this sample.'):'')+
 (log?'<p>Last assessment · '+log.marks.filter(Boolean).length+' of '+log.marks.length+' on '+displayDay(log.date)+'</p>':'')+'</section>'+
 '<section class="card desk-card">'+coachLabel('Practical checks','Separate results','orange')+
 tasks.map(t=>action(t.op,'<span><b>'+html(t.title)+'</b><small>'+(t.n+t.bad?t.n+' passed · '+t.bad+' missed':'No results')+'</small></span><small>'+html(t.caption)+'</small>'+icon('right',15),'coach-stat coach-practical',t.value)).join('')+'</section></div>';
 return launch40(0)+top+plan+coachHistory();
}
function coachHistory(kind){
 const rows=coachState().logs.filter(x=>!kind||x.kind===kind);
 if(!rows.length)return '';
 return '<section class="card desk-card coach-history"><h2>Recent sessions</h2>'+rows.slice(0,8).map(row=>action('coachPast','<span><b>'+html(row.title)+'</b><small>'+displayDay(row.date)+' · '+row.marks.filter(Boolean).length+' / '+row.marks.length+' covered</small></span>'+icon('right',16),'coach-choice',row.id)).join('')+'</section>';
}

// Use question IDs in history. Free-form interview text lives only in this modal.
function coachResolve(id){
 if(id.startsWith('co32~')){
  const c=companyResolve(id);
  return {...c,story:c.detail};
 }
 const q=byId(id);
 if(q)return {id,q:q.q,a:q.a,label:q.sub,detail:cases[id][4],base:q};
 const [type,i,j]=id.split('~');
 const speech=type==='voice',data=speech?coachContent().speaking[i]:coachContent().companies[i],k=(speech?2:4)+Number(j)*2;
 return {id,q:data[k],a:data[k+1],story:!libraryView&&!speech?data[2]+(+j?' '+data[4]:''):'',label:(speech?['Opening','Follow-up']:['Technical case','Pushback','Ownership'])[j],detail:speech?data[1]:data[2]};
}
function coachPick(list){
 const open=list.filter(q=>!q.key);
 const available=open.filter(q=>!hasSeen(q));
 return shuffled(available.length?available:open)[0];
}
function coachBuild(kind){
 const state=coachState();
 if(kind==='speech'){
  const subject=state.speech;
  return {kind,subject,title:coachContent().speaking[subject][1],keys:[0,1].map(i=>'voice~'+subject+'~'+i),minutes:0};
 }
 if(kind==='firm'){
  if(!libraryView)return buildCompany();
  const subject=state.firm,format=state.format;
  const [name,count,minutes]=coachFormats[format];
  const [tech,push,people]=[0,1,2].map(i=>'firm~'+subject+'~'+i);
  const keys=[tech,push];
  if(count>=5){
   const sub=['ICV RS','PVL','SVRF'][subject];
   const match=bank().filter(q=>sub?q.sub===sub:q.t===firmTopic[subject]&&!q.deck);
   keys.push(coachPick(match).id,coachPick(coachPDKPick((subject+format)%4)).id);
  }
  if(count>=7){
   keys.push(coachPick(coachPDKPick(3).filter(q=>!keys.includes(q.id))).id,coachPick(bank().filter(q=>q.t===5)).id);
  }
  keys.push(people);
  return {kind,subject,title:coachContent().companies[subject][0]+' · '+name,minutes,keys};
 }
 const keys=topics().map((_,i)=>{
  const rows=bank().filter(q=>q.t===i&&!q.key);
  const next=rows.filter(weak);
  if(next.length)return shuffled(next)[0].id;
  if(i===0)return coachPick(kitRows[data.mode]).id;
  return coachPick(rows).id;
 });
 return {kind:'base',subject:0,title:'Readiness assessment',minutes:keys.length*2,keys};
}
function coachBegin(config){
 clearInterval(interval);
 const start=Date.now();
 coachRun={...config,started:start,deadline:config.minutes?start+config.minutes*60000:0,at:0,answers:[],marks:[],elapsed:[],since:start,review:false,past:false};
 coachTurn();
}
function coachTick(){
 const s=coachRun;if(!s||s.review)return;
 const now=Date.now(),el=$('#coachClock');
 if(s.kind==='speech'){
  const target=s.at?30:60,used=Math.floor((now-s.since)/1000);
  if(el)el.textContent=fmtTime(used)+' / '+fmtTime(target)+(used>=target?' · Wrap up':'');
 }else{
  const left=Math.max(0,Math.ceil((s.deadline-now)/1000));
  if(el)el.textContent=fmtTime(left)+' left';
  if(!left)coachNext(true);
 }
}
function coachWordCount(value){
 const words=value.trim().split(/\s+/).filter(Boolean).length;
 return words+' '+(words===1?'word':'words')+(words?' · About '+Math.ceil(words*60/130)+' sec at 130 words/min':'');
}
function coachTurn(){
 clearInterval(interval);
 const s=coachRun,t=coachResolve(s.keys[s.at]),speech=s.kind==='speech',last=s.at===s.keys.length-1;
 const context=t.story?callout('Case facts',t.story):s.at===1&&(speech||libraryView&&s.kind==='firm')?callout('Opening question',coachResolve(s.keys[0]).q):'';
 show(modalHead(html(s.title))+
 '<div class="desk-top"><span class="tag purple">'+html(t.label)+' · '+(s.at+1)+' / '+s.keys.length+'</span><b id="coachClock"></b></div>'+
 '<progress max="'+s.keys.length+'" value="'+(s.at+1)+'"></progress>'+context+
 '<h2 class="guide-title">'+html(t.q)+'</h2><p class="hint">'+(speech?'Speak aloud or type. The clock is a target. Finish your thought when ready.':html(coachPitch())+' Answer aloud or type. Guides appear after the last question.')+'</p>'+
 voice41.box(s,s.at,t.q,speech?(s.at?30:60):0,'modal','Coach · Q'+(s.at+1))+
 '<textarea id="coachDraft" rows="5" maxlength="3000" aria-label="Practice answer" placeholder="Optional talking points" autocomplete="off" spellcheck="false"></textarea>'+
 '<small id="coachWords">'+(speech?'Word count estimates speaking time for typed answers.':'')+'</small><p class="hint">Closing clears drafts and audio. Use anonymized examples.</p>'+
 '<div class="actions end">'+coachAction('Next',last?'Review answers':(speech?'Get follow-up':'Next question')+' '+icon('right',15),'','btn primary')+'</div>','guide-modal coach-dialog');
 coachTick();
 if(!s.review)interval=setInterval(coachTick,300);
}
function coachNext(expired=false){
 const s=coachRun;if(!s||s.review)return;
 const now=Date.now();
 s.answers[s.at]=($('#coachDraft')?.value||'').trim();
 s.elapsed[s.at]=Math.round((now-s.since)/1000);
 if(s.deadline&&now>=s.deadline)expired=true;
 if(!expired&&s.at+1<s.keys.length){s.at++;s.since=now;coachTurn();return}
 clearInterval(interval);
 s.expired=expired;
 s.reached=s.at+1;
 s.review=true;
 s.marks=Array.from({length:s.kind==='speech'?3:s.keys.length},(_,i)=>i<s.reached||s.kind==='speech'?null:false);
 coachReview();
}
function coachEnglishTips(text){
 const tips=[];
 if(!text)return 'For an oral response, check your wording against the example and the three points below.';
 if(/\b(basically|actually|like|um|uh)\b/i.test(text))tips.push('Try a second take without filler words. Keep technical comparisons where they matter.');
 if(text.split(/[.!?]+/).some(s=>s.trim().split(/\s+/).length>25))tips.push('Split the longest sentence. Put the action first and the result second.');
 if(/\bwe\b/i.test(text)&&!/\bI\b/i.test(text))tips.push('Identify the action you personally took before describing the team’s work.');
 if(/\b(always|never|all cases|perfectly)\b/i.test(text))tips.push('Replace an absolute claim with the conditions you actually verified.');
 return tips.join(' ')||'Read this aloud once more. Can you state the decision first and finish with one concrete example?';
}
function coachRating(s,i){
 const speech=s.kind==='speech';
 const options=speech?['Missed','Covered']:['Needs work','Covered'];
 return '<div class="actions coach-rate">'+options.map((label,j)=>action('coachRate',label,'desk-option',i+'|'+j,'aria-pressed="'+(s.marks[i]===!!j)+'" aria-label="'+label+' · '+(i+1)+'"')).join('')+'</div>';
}
function coachReview(){
 const s=coachRun,speech=s.kind==='speech',done=s.past||s.saved;
 const results=s.keys.map((id,i)=>{
  const t=coachResolve(id),text=s.answers?.[i],reached=i<s.reached;
  const draft=s.past?'':callout('Your answer',text||(reached?'No written answer.':'Time ended before this question.'));
  const sample=callout(speech?'Example wording · adapt to your experience':'Suggested answer',t.a);
  const example=t.base?fold('Evidence to include','<p>'+html(t.detail)+'</p>'):'';
  const speechTips=speech&&!s.past?callout('Wording check',coachEnglishTips(text)):'';
  return '<section class="coach-review"><div class="desk-top"><b>'+(i+1)+' · '+html(t.label)+'</b><span class="desk-caption">'+(reached?fmtTime(s.elapsed[i]||0):'Unreached')+'</span></div>'+(t.story?callout('Case facts',t.story):'')+'<h3>'+html(t.q)+'</h3>'+
  voice41.replay(s,i)+draft+inline42(s,i,text,t.a,t.q,speech)+sample+example+speechTips+(speech?'':done||!reached?'<b class="'+(s.marks[i]?'coach-yes':'coach-no')+'">'+(s.marks[i]?'Covered':'Needs work')+'</b>':coachRating(s,i))+'</section>';
 }).join('');
 const list=speech?'<h3>Self-review</h3>'+coachContent().speaking[s.subject].slice(6).map((cue,i)=>'<div class="coach-check"><b>'+html(cue)+'</b>'+(done?'<small>'+(s.marks[i]?'Covered':'Missed')+'</small>':coachRating(s,i))+'</div>').join(''):'';
 const head=done?s.marks.filter(Boolean).length+' / '+s.marks.length+' covered':s.expired?'Time’s up · review':'Review your answers';
 show(modalHead(head)+offerCoach85(s)+'<p class="hint">'+html(s.title)+' · '+(done?'Ratings and timing are saved automatically.':'Rate each '+(speech?'point':'answer')+' before saving. Unreached questions count as missed for this session only.')+'</p>'+
 feedback64('Self-review',done?s.marks.filter(Boolean).length+' / '+s.marks.length+' covered':'Rate each response',done?'Repeat the weakest answer with a specific example.':'Compare each answer to the suggested reasoning before rating yourself.',done)+results+list+'<div class="actions end coach-end">'+(done?
 coachAction('Replay','Repeat session','','btn secondary')+coachAction('Close','View readiness','','btn primary'):
 coachAction('Save','Save review','','btn primary'))+'</div>','guide-modal coach-dialog');
}
function coachSave(){
 const s=coachRun;
 if(!s?.review||s.past||s.saved)return;
 const missing=s.marks.indexOf(null);
 if(missing!==-1){
  const el=modal.querySelector('[data-do="coachRate"][data-v="'+missing+'|0"]');
  el?.focus();toast('Rate item '+(missing+1)+' before saving.');return;
 }
 const {title,kind,subject,keys,elapsed,marks,reached,minutes}=s;
 const state=coachState();
 if(kind==='firm'&&!libraryView)saveCompanyRatings(s);
 state.logs.unshift({title,kind,subject,keys,elapsed,marks,reached,minutes,id:Date.now(),date:dayKey()});
 state.logs.length=Math.min(state.logs.length,60);
 if(kind!=='speech')keys.forEach((id,i)=>{
  const q=byId(id);
  if(q&&q.mode===data.mode&&i<reached){data.scores[id]=marks[i]?'got':'review';data.seen[id]=1}
 });
 s.saved=true;save();refreshBehind();coachReview();
}
function coachOpenTab(i){
 coachView=i;
 if(modal.open)closeModal();
 if(page!=='coach'){go('coach');return}
 highlight61();toolbar();$('#page').innerHTML=coachPage();window.scrollTo(0,0);springs.page();
}
function coachFix(q){
 if(!q)return;
 if(data.dives[q.id]?.marks.includes('-'))openDive(q.id);
 else if(gaps(deepState(q)))launchDrill(q.id,complete(deepState(q))?'weak':'resume');
 else start([q]);
}
function coachActionHandler(el){
 const op=el.dataset.do;
 if(!op?.startsWith('coach'))return;
 const v=el.dataset.v||'',n=+v,st=coachState();
 switch(op){
  case 'coachTab':coachOpenTab(n);return;
  case 'coachArea':st.area=n;break;
  case 'coachKit':start(practicePicks(coachPDKPick(st.area),5),'PDK lifecycle');return;
  case 'coachFirm':st.firm=n;break;
  case 'coachFormat':st.format=n;break;
  case 'coachSpeakType':st.speech=n*8;break;
  case 'coachSpeak':st.speech=n;break;
  case 'coachBegin':coachBegin(coachBuild(v));return;
  case 'coachNext':coachNext();return;
  case 'coachRate':{
   const [i,status]=v.split('|').map(Number);
   if(!coachRun?.review||coachRun.saved||coachRun.past)return;
   coachRun.marks[i]=!!status;
   el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el));
   return;
  }
  case 'coachSave':coachSave();return;
  case 'coachClose':closeModal();launch61('ready');return;
  case 'coachPast':{
   const log=st.logs.find(a=>a.id===n);if(!log)return;
   coachRun={...log,review:true,past:true};coachReview();return;
  }
  case 'coachReplay':{
   const {title,kind,subject,keys,minutes}=coachRun;
   coachBegin({title,kind,subject,keys,minutes});return;
  }
  case 'coachFocus':{
   const rows=bank().filter(q=>q.t===n);
   const miss=rows.find(weak);
   if(miss)coachFix(miss);else start([coachPick(rows)]);
   return;
  }
  case 'coachWeak':{
   const {groups,areas}=coachStats(),first=areas.find(a=>a.miss);
   if(first)coachFix(groups[first.q.t].miss.find(r=>r.sub===first.q.sub));
   return;
  }
  case 'coachFix':coachFix(byId(v));return;
  case 'coachLab':{
   const lab=pvStore(),miss=rolePV()[n].findIndex(r=>lab.work[r.id]?.pass===false);
   lab.tab=n;if(miss>=0){lab.pos[n]=miss;const s=lab.work[rolePV()[n][miss].id];s.picks=[];s.revealed=false;s.second=[];s.answered=false}
   save();go('lab');return;
  }
  case 'coachSpeechRetry':st.speech=n;save();coachOpenTab(3);return;
  default:return;
 }
 save();
 $('#page').innerHTML=coachPage();
 const target=$('[data-do="'+op+'"][data-v="'+v+'"]');
 if(target){target.focus({preventScroll:true});springs.enter(target)}
}
document.addEventListener('input',e=>{
 if(e.target.id==='coachDraft'&&coachRun?.kind==='speech')$('#coachWords').textContent=coachWordCount(e.target.value);
});
