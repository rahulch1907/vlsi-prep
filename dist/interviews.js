// Job focus changes selection, never the canonical question bank or its rating IDs.
const jobIndex=()=>Number.isInteger(data.job35)&&targetJobs[data.job35]?data.job35:-1;
const jobRows=(i=jobIndex(),m=data.mode)=>i<0?roleBanks[m]:roleBanks[m].filter(q=>targetJobs[i].topics.includes(q.sub));
const interviewStyles=[
 ['rapid','Rapid fire','bolt','yellow','Five questions. Each advances automatically after 30 seconds.'],
 ['deep','Deep dive','layers','purple','An opening and eight follow-ups. Resume later or retry weak angles.'],
 ['debug','Debugging','shield','blue','Diagnose five cases in 12 minutes. Choose a check and predict the result.'],
 ['coding','Coding','terminal','mint','Three automation problems in 18 minutes. Write code or pseudocode and a test.'],
 ['pressure','One-minute turns','clock','orange','Three cases with a surprise challenge after each answer. One minute per turn.'],
 ['project','Project defense','case','periwinkle','Defend your decisions, testing and impact through five project questions.'],
 ['resume','Resume interview','note','rose','Respond to questions drawn from your experience. Paste up to five resume bullets.'],
 ['weak','Weak areas','chart','jade','Revisit missed answers and follow-ups in your review queue.'],
 ['new','Unseen only','spark','pink','Practice eight questions you’ve never opened in this track.']
];
const styleName=k=>interviewStyles.find(f=>f[0]===k)?.[1];
function interviewOptions(){
 const styles=interviewStyles.filter(x=>data.mode!==3||!['coding','debug'].includes(x[0]));
 return '<section class="style-grid">'+styles.map(([k,label,ic,c,desc])=>action('configureMock',tile(ic,c,21)+'<div><b>'+label+'</b><small>'+desc+'</small></div>'+icon('right',15),'card style-pick',k,'aria-label="'+label+'"')).join('')+'</section>'+
 '<section class="card padded set-browser"><div class="panel-top"><h2>'+icon('book',19)+'Interview sets</h2><b>60 sets · 5 questions each</b></div><p>Repeat a fixed 10-minute interview to compare your answers over time.</p>'+
 '<div class="filters">'+selectBox('setTopic',[[-2,'All categories'],[-1,'Mixed topics'],...topics().map((s,i)=>[i,s])],-2,'Set category')+'<div id="setSelector">'+setOptions(-2)+'</div>'+action('fixedSet','Start set','btn primary')+'</div></section>';
}
function setOptions(topic,selected=-1){
 return selectBox('setIndex',setLibrary[data.mode].map((s,i)=>[i,String(i+1).padStart(2,'0')+' · '+s.name,s.t]).filter(x=>topic===-2||x[2]===topic),selected,'Interview set');
}
function mockPool(k){
 const rows=jobRows().filter(q=>!q.key);
 if(k==='coding')return rows.filter(q=>q.kind==='Coding');
 if(k==='debug')return rows.filter(isDebug);
 if(k==='new')return jobRows().filter(q=>!hasSeen(q));
 if(k==='weak')return jobRows().filter(weak);
 return rows;
}
function configureMock(k){
 const [,label,ic,c,desc]=interviewStyles.find(s=>s[0]===k),pool=mockPool(k);
 if(k==='weak'&&pool.length){retryQueue(pool);return;}
 if(!pool.length&&jobIndex()>=0){
   const deck=k==='coding'&&[1,2,3].includes(jobIndex());
   const links=deck?['SVRF','RS','PVL'].map(lang=>action('codeLanguage',lang==='RS'?'ICV RS':lang,'btn secondary small',lang)).join(''):
    k==='coding'?action('go','Coding desk','btn secondary','code'):k==='debug'?action('go','Debug cases','btn secondary','debug'):'';
   const hint=deck?'For rule writing, choose a language to open a tested exercise in the Coding desk.':'No eligible prompts for this role and format. Try a different format or select All roles.';
   show(modalHead(label)+'<p>'+hint+'</p><div class="actions end">'+links+action('close','Back to formats','btn primary')+'</div>');return;
 }
 if(!pool.length){
   show(modalHead(label)+'<p>'+(k==='weak'?'No answers marked for review yet. Choose “Needs work” or “Review again” to add one.':'You’ve seen all the questions in this track.')+'</p><div class="actions end">'+action('go','Question bank','btn primary','bank')+'</div>');return;
 }
 const personal=k==='project'||k==='resume';
 let field;
 if(personal){
   const resume=k==='resume';
   field='<label>'+(resume?'One resume bullet per line':'Project title and your contribution')+'<textarea maxlength="1800" id="experience" rows="4" placeholder="'+(resume?'Built a Python parser for LVS logs&#10;Tested a PCell across parameter boundaries':'Example · Automated LVS regression summaries in Python')+'"></textarea></label>'+
    '<p class="fine">Remove names, internal paths and confidential details. This round stays in memory and clears when you close it.</p>';
 }else{
   const opts=[...new Set(pool.map(q=>questionGroup(q)))].sort().map(s=>[s,s.slice(2)]);
   field='<label>Interview focus'+selectBox('focusArea',[['','All eligible questions'],...topics().flatMap((name,t)=>{
    const a=opts.filter(o=>+o[0][0]===t);
    return a.length?[[String(t),name],...a.map(([v,s])=>[v,'　'+s])]:[];
   })],'','Interview focus')+'</label><p class="fine" id="focusCount">'+many(pool.length)+' available</p>';
 }
 const link=({coding:['code','Open tested coding exercises'],debug:['debug','Inspect case files'],resume:['defense','Defend each resume bullet'],project:['defense','Open defense panels']})[k];
 if(link)field+='<div class="actions desk-foot">'+action('go',link[1],'text-btn',link[0])+'</div>';
 show(modalHead(label)+'<div class="mock-intro">'+tile(ic,c,22)+'<p>'+desc+'</p></div>'+field+
 '<div class="actions end">'+action('close','Cancel','btn secondary')+action('launchStyle','Start '+label.toLowerCase(),'btn primary',k,personal?'disabled':'')+'</div>');
}
function poolForFocus(k){
 const v=$('#focusArea')?.value;
 return mockPool(k).filter(q=>!v||(v.length===1?q.t===Number(v):questionGroup(q)===v));
}
function startFormat(k){
 if(k==='resume'||k==='project'){personalInterview(k);return;}
 const pool=poolForFocus(k),count=({rapid:5,pressure:3,coding:3,deep:1,debug:5,new:8})[k];
 const list=practicePicks(pool,count);
 if(!list.length){toast('No matching questions');return;}
 if(k==='deep'){
   const active=pool.find(q=>data.dives[q.id]?.marks.includes('.'));
   openDive((active||list[0]).id);return;
 }
 if(k==='new'){start(list,'Unseen questions');return;}
 const items=k==='pressure'?list.flatMap(q=>[q,pressureQuestion(q)]):list;
 start(items,'Mock interview',k==='coding'?18:k==='debug'?12:0,{style:k,name:styleName(k)+(jobIndex()>=0?' · '+targetJobs[jobIndex()].name:''),turnSeconds:k==='rapid'?30:k==='pressure'?60:0});
}
function pressureQuestion(q){
 const probe=angles(q)[1];
 return {...q,q:(probe.context||q.c?.story||q.q)+' '+probe.p,a:probe.a,push:true};
}
function sessionHint(s,q){
 if(s.style==='coding')return 'Write code or pseudocode, then give an input and expected output. Self-review only. Code does not run here.';
 if(s.style==='debug')return 'Give the diagnosis, the check you would run first and the expected result.';
 if(s.style==='pressure')return q.push?'Pushback · Defend or revise your answer.':'Opening · You’ll get a challenge immediately after this answer.';
 if(s.style==='rapid')return 'Lead with your conclusion. This question advances automatically after 30 seconds.';
 return 'Answer out loud or write down the key points.';
}
function interviewAction(el){
 const v=el.dataset.v;
 switch(el.dataset.do){
 case 'configureMock':configureMock(v);break;
 case 'launchStyle':startFormat(v);break;
 case 'fixedSet':{
   const i=Number($('#setIndex').value),chosen=setLibrary[data.mode][i];
   start(chosen.items,'Mock interview',10,{style:'set',name:'Set '+(i+1)+' · '+chosen.name});break;
 }
 }
}
document.addEventListener('change',e=>{
 if(e.target.id==='setTopic')$('#setSelector').innerHTML=setOptions(+e.target.value);
 if(e.target.id==='focusArea'){
  const btn=$('[data-do="launchStyle"]'),pool=poolForFocus(btn.dataset.v);
  $('#focusCount').textContent=many(pool.length)+' available';btn.disabled=!pool.length;
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='experience')$('[data-do="launchStyle"]').disabled=!e.target.value.trim();
});

// Experience prompts use local keyword matching. Private text is never written to storage.
function personalInterview(k){
 const entries=$('#experience').value.split(/\n/).map(x=>x.trim()).filter(Boolean).slice(0,5);
 if(!entries.length)return;
 const prompts=[
  ['What did you personally own, and which decision was outside your scope?','Name a deliverable and one decision you made. Credit collaborators and explain where your responsibility ended.'],
  ['How did you validate this claim against a baseline?','State the original behavior, a controlled comparison and a result you could defend. Explain uncertainty in any quoted savings.'],
  ['Describe an approach you rejected and the practical constraint that ruled it out.','Explain the competing implementation, selection criterion and a situation where the alternative would win.'],
  ['What failure escaped your first test and how did you change the test plan?','Give the symptom, smallest reproducer, correction and the check that would catch a recurrence. If hypothetical, say so.'],
  ['How could another engineer reproduce the outcome without you?','Explain dependencies, version choices, an acceptance test and a handoff. Close with the part you would improve next.']
 ];
 const used=new Set(),pool=bank().filter(q=>q.c&&(q.t<5||q.sc43)&&!q.key);
 const list=prompts.map(([p,a],i)=>{
   const bullet=entries[i%entries.length];
   const terms=[...new Set(bullet.toLowerCase().match(/[a-z][a-z0-9+#-]*/g)||[])]
    .filter(w=>w.length>2&&!/^(and|the|with|for|from|this|that|used|our|new|worked|built|using|through|was|have|project|team|which|their|helped|implemented|designed)$/.test(w));
   const ranked=pool.filter(q=>!used.has(q.family)).map(q=>[q,bestMatch(q,terms)]).sort((a,b)=>b[1]-a[1]);
   const [example,score]=ranked[0]||[];
   const technical=score>=3&&(i===1||i===3||k==='resume'&&entries.length>=3&&i>=2);
   if(technical)used.add(example.family);
   return {q:'“'+bullet+'” '+(technical?'Apply your experience to this hypothetical. '+example.q:p),
     a:technical?example.a+' '+cases[example.id][4]+' Relate this to your experience without claiming the example happened.':a,
     t:technical?example.t:5,label:technical?example.sub:'Project discussion',choices:[],personal:true};
 });
 start(list,'Mock interview',10,{style:k,name:styleName(k),personal:true});
}
function personalReview(s){
 show(modalHead('Experience review')+basic85(s)+feedback64('Self-review','Project defense','Compare each claim with an example and separate personal work from team results.',true)+'<p class="hint">Closing this review discards unsaved text.</p>'+
 s.list.map((q,i)=>'<section class="review-item"><h3>'+html(q.q)+'</h3>'+voice41.replay(s,i)+'<p class="written">' +html(s.answers[i]||'No written response.')+'</p><details><summary>Answer guide</summary><p>'+html(q.a)+'</p></details></section>').join('')+
 action('close','Close review','btn primary'));
}
