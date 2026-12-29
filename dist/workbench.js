// Coding explorer and editor. No client source ever leaves the page.
const editorColors=['blue','mint','orange','purple','pink','cyan','yellow','rose','jade','periwinkle'];
const langNames=['Python','Tcl','Perl','Shell','Linux','SKILL','Regex','SVRF','RS','PVL'];
const languageIcon=lang=>tile(ruleLanguages.includes(lang)?'layers':lang==='Regex'?'search':'terminal',editorColors[langNames.indexOf(lang)],17);
const byLanguage=Object.fromEntries(langNames.map(l=>[l,codingTasks.filter(t=>t.lang===l)]));
let explorer={lang:'',stage:'',status:'',area:'',q:'',offset:0},exam=null,examClock,runnerJob=0;
const codeStatus=t=>{const st=desk().code[t.index];return st?.pass?'Passed':st?.review||st?.tried?'Review':st?.edited?'Draft':'Unseen'};
const snippetList=()=>desk().snippets??=[];
const chooseLang=lang=>codeOpen(roleLang()[lang].find(t=>codeStatus(t)!=='Passed')?.index??roleLang()[lang][0].index);
function codeOpen(index){
 if(exam)endExam();
 if(index!=='shuffle'&&!libraryView&&codingTasks[index]&&codeBands.get(+index)!==data.mode)libraryView=true;
 const d=desk(),pool=roleLang()[codingTasks[d.codeAt].lang];
 d.codeAt=index==='shuffle'?shuffled(pool.filter(x=>x.index!==d.codeAt))[0].index:Number(index);
 if(!codingTasks[d.codeAt])d.codeAt=pool[0].index;
 save();go('code');
}
function codeState(){
 const d=desk(),i=d.codeAt;
 if(recallBuffer?.id===i&&recallBuffer.mode===data.mode)return recallBuffer.draft;
 return d.code[i]??={pass:false};
}
function sourceText(t,s){return s.source??t.starter}
function selectionRows(){
 const {lang,stage,status,area,q,all,focus,track}=explorer;
 const terms=q.toLowerCase().trim().split(/\s+/);
 return (all?codingTasks:focusCode()).filter(t=>(!focus||t.focus===focus)&&(!track||roles[codeBands.get(t.index)]===track)&&(!lang||t.lang===lang)&&(!stage||stage===t.stage)&&(!status||status===codeStatus(t))&&(!area||area===t.area)&&terms.every(w=>[t.title,t.brief,t.area,t.lang].join(' ').toLowerCase().includes(w)));
}
function exerciseRows(){
 const rows=selectionRows(),n=rows.length;
 if(!n)return '<div class="empty"><h3>No exercises match</h3>'+action(explorer.all?'hAllCode':'browseCode','Reset filters','text-btn')+'</div>';
 const first=explorer.offset=Math.max(0,Math.min(explorer.offset,Math.floor((n-1)/15)*15));
 return '<div class="desk-top"><span class="desk-caption">'+(first+1)+'–'+Math.min(n,first+15)+' of '+n.toLocaleString('en-US')+'</span><div class="actions">'+action('libMove','Previous','btn secondary small',-15,first?'':'disabled')+action('libMove','Next','btn secondary small',15,first+15<n?'':'disabled')+'</div></div>'+
 rows.slice(first,first+15).map(codeRow40).join('');
}
function browseCode(status='',all=false){
 if(!codeBands.size)buildCodeBands();
 explorer={all,focus:'',track:'',lang:'',stage:'',area:'',q:'',status,offset:0};
 const pick=(id,list,label,sel='')=>selectBox(id,[['',label],...list.map(v=>[v,v])],sel,label);
 show(modalHead(all?'All 3,000 exercises':'Exercise explorer')+(all?'<p class="hint">Opening an exercise switches to its career track. Your current draft stays saved.</p>':'')+'<label class="field-search">'+icon('search',18)+'<input id="exerciseSearch" type="search" aria-label="Search exercises" placeholder="Search by title, skill or requirement"></label>'+
 '<div class="lib-filters">'+pick('libLang',langNames,'All languages')+pick('libArea',[...new Set((all?codingTasks:focusCode()).map(t=>t.area))].sort(),'All topics')+pick('libStage',difficultyNames,'All difficulties')+(all?pick('libTrack',roles,'All careers'):pick('libStatus',['Unseen','Draft','Review','Passed'],'All statuses',status))+(libraryView&&!all?'':pick('libFocus',['Debugging','Implementation','Optimization'],'New exercise types'))+'</div><div id="libraryRows">'+exerciseRows()+'</div>','wide-library');
 $('#exerciseSearch').focus({preventScroll:true});
}
function showProgress(){
 const review=focusCode().filter(t=>codeStatus(t)==='Review');
 show(modalHead('Language progress')+'<p>These results track saved drafts. Editing a draft resets its result. Coding insights also tracks temporary recall attempts.</p><div class="progress-list">'+langNames.map(k=>{
  const rows=roleLang()[k],n=rows.filter(t=>codeStatus(t)==='Passed').length;
  return action('codeLanguage',languageIcon(k)+'<b>'+k+'</b><progress value="'+n+'" max="'+rows.length+'"></progress><span>'+n+' / '+rows.length+'</span>','lang-track',k);
 }).join('')+'</div>'+action('browseCode','Review queue · '+review.length,'btn primary','Review'),'guide-modal');
}
function rewindCode(next){
 const s=codeState(),t=codingTasks[desk().codeAt];
 s.previous=sourceText(t,s);s.source=next;s.edited=true;s.tried=false;s.pass=false;
 save();paintDesk();$('#scriptBox').focus({preventScroll:true});
}
function showSnippets(){
 const items=snippetList();
 show(modalHead('Personal snippets')+'<p>Saved in this browser for this career mode. Save only practice code.</p>'+
 items.map(({index,text},i)=>fold(codingTasks[index].lang+' · '+codingTasks[index].title,codeText(text)+'<div class="actions">'+action('restoreSnippet','Open in editor','btn secondary small',i)+action('deleteSnippet','Remove','text-btn',i)+'</div>')).join('')+
 (!items.length?'<p class="hint">Use Save snippet in the editor to keep your first solution.</p>':''));
}
function colored(s){
 return s.split(/(#[^\n]*|"[^"\n]*"|'[^'\n]*'|\$[a-zA-Z_]\w*|\b(?:def|solve|return|if|then|else|in|for|continue|or|and|not|interacting|not_interacting|inside|size|select|connect|enclosure|width|xor|INSIDE|CONNECT|BY|SPACE|expr|echo|print|while|grep|cut|uniq|sort|wc|tail|head|cat|AND|NOT|OR|XOR|ENCLOSURE|SIZE|INTERACT|INTERNAL|EXTERNAL|enclose|external\d?|internal\d?)\b|\b\d+(?:\.\d+)?\b)/g).map((v,i)=>!(i%2)?html(v):'<span class="tok-'+(/^\d/.test(v)?'num':/^['"]/.test(v)?'str':v[0]==='$'?'var':v[0]==='#'?'comment':'word')+'">'+html(v)+'</span>').join('');
}
function syncEditor(){
 const el=$('#scriptBox'),g=$('#gutter'),surface=$('#codeColor');
 if(el&&surface){surface.style.right=el.offsetWidth-el.clientWidth+'px';surface.style.bottom=el.offsetHeight-el.clientHeight+'px';surface.scrollLeft=el.scrollLeft;surface.scrollTop=el.scrollTop;g.scrollTop=el.scrollTop}
}
function formatFixture(t,input){
 if(t.lang==='Regex')return JSON.stringify(input);
 if(t.lang==='Linux')return input.join('\n')||'(empty file)';
 if(t.lang==='Python')return 'rows = '+JSON.stringify(input);
 return Object.entries(input).map(([k,v])=>k+' = '+v).join('\n');
}
function testOutput(t,results){
 const passed=results.filter(x=>x.ok).length;
 return test64(passed,results.length,results.findIndex(x=>!x.ok))+results.map((r,i)=>{
  const {input,expected}=t.tests[i];
  return fold((r.ok?'Pass':'Fail')+' · Test '+(i+1),(ruleLanguages.includes(t.lang)?ruleFigure(t,input,expected,r.actual)+(input.A?'':codeText(formatFixture(t,input))):'<div class="desk-caption">Input</div>'+codeText(formatFixture(t,input)))+
  '<div class="diff"><div><b>Expected</b>'+codeText(showData(expected))+'</div><div><b>'+(r.error?'Error':'Your output')+'</b>'+codeText(r.error||showData(r.actual))+'</div></div>',!r.ok);
 }).join('');
}
function editorResults(t,s){
 if(!s.tried)return '<p class="desk-caption">'+(s.review?'In your review queue. ':'')+'Run '+t.tests.length+' tests to compare actual and expected outputs.</p>';
 if(t.lang==='Regex')return '<div class="run-count">'+(s.pass?'All tests passed':'Needs review')+' · Run again for details.</div>';
 return testOutput(t,checkCode(t,sourceText(t,s)));
}
function executeList(t,source,inputs){
 if(t.lang!=='Regex')return Promise.resolve(inputs.map(input=>{
  try{return {actual:runFixture(t,source,input)}}catch(e){return {error:e.message}}
 }));
 return new Promise(resolve=>{
  let worker,timeout;
  const done=msg=>{clearTimeout(timeout);worker?.terminate();resolve(inputs.map((x,i)=>msg.error?{error:msg.error}:{actual:msg.results[i]}))};
  try{
   worker=new Worker('pattern-worker.js');
   worker.onmessage=e=>done(e.data);
   worker.onerror=()=>done({error:'Pattern worker unavailable.'});
   timeout=setTimeout(()=>done({error:'Pattern exceeded the time limit. Simplify alternatives and quantifiers.'}),1500);
   worker.postMessage({pattern:source,inputs});
  }catch{done({error:'Pattern worker unavailable.'})}
 });
}
async function runTests(){
 const i=desk().codeAt,s=codeState(),t=codingTasks[i],source=sourceText(t,s),target=$('#checks'),job=++runnerJob;
 const results=await executeList(t,source,t.tests.map(x=>x.input));
 if(job!==runnerJob||!target.isConnected||source!==sourceText(t,s))return;
 results.forEach((r,i)=>r.ok=!r.error&&JSON.stringify(r.actual)===JSON.stringify(t.tests[i].expected));
 s.tried=true;s.pass=results.every(x=>x.ok);s.review=!s.pass;rememberRun(t,source,results);save();
 target.innerHTML=testOutput(t,results)+(!exam?(s.pass?callout('Next review',displayDay(codePractice().schedule[t.index].date)):failedProbe(t,results))+action('cpTab','View schedule','text-btn',1):'');
 springs.enter(target);
 if($('#statusText'))$('#statusText').textContent=practiceStatus(t,s);
 const badge=$('#reviewButton');if(badge)badge.textContent='Review · '+focusCode().filter(t=>codeStatus(t)==='Review').length;
 (target.querySelector('.feedback64')||target).scrollIntoView?.({block:'nearest'});
}
function customFixture(t){
 const sample=t.tests[0].input,lines=['Linux','Python'].includes(t.lang),raw=t.lang==='Regex';
 return fold('Custom input','<label>'+(lines?'One record per line':raw?'One input line':'Edit values in the JSON object')+'<textarea id="customIn" rows="4" class="code-input" maxlength="1600" spellcheck="false">'+html(lines?sample.join('\n'):raw?sample:JSON.stringify(sample,null,2))+'</textarea></label>'+action('customRun','Run custom input','btn secondary small')+'<div id="customOut" aria-live="polite"></div>');
}
async function runCustom(){
 const t=codingTasks[desk().codeAt],val=$('#customIn').value,el=$('#customOut');
 try{
  const input=t.lang==='Regex'?val:['Python','Linux'].includes(t.lang)?(val?val.split('\n'):[]):JSON.parse(val);
  if(!['Python','Linux','Regex'].includes(t.lang)&&(!input||typeof input!=='object'||Array.isArray(input)))throw Error('Use an object with the sample keys.');
  if(typeof input==='object'&&!Array.isArray(input)){
   const keys=Object.keys(t.tests[0].input);
   if(!input||Object.keys(input).length!==keys.length||keys.some(k=>!(k in input)||typeof input[k]!==typeof t.tests[0].input[k]))throw Error('Keep the sample keys and value types.');
  }

  const [r]=await executeList(t,$('#scriptBox').value,[input]);
  el.innerHTML=callout(r.error?'Check your input':'Output',r.error||showData(r.actual));
 }catch(e){el.innerHTML=callout('Input error',e.message)}
}
function challengeContext(i){
 const j=caseTrack().find(idx=>caseTask(idx)===i)??-1;
 if(j<0)return '';
 return '<div class="actions desk-foot">'+action('caseOpen',icon('shield',16)+'Case file · '+html(incidents[j].title),'text-btn',j)+'</div>';
}
function deckInfo(t){
 if(t.recipe)return ruleTips(t);
 const samples=expansion.rules.filter(r=>r.lang===t.lang);
 return '<p>'+html(syntaxHints[t.lang])+'</p>'+fold('Supported examples',codeText(samples.map(x=>x.solution).join('\n')))+
 '<p>Checks use simplified masks and measurements. '+(t.explain.toLowerCase().includes('sketch')?'This example is a syntax sketch. ':'')+'A passing exercise does not verify vendor compatibility.</p>';
}
function codePage(){
 const d=desk(),i=d.codeAt,t=codingTasks[i],s=codeState(),src=sourceText(t,s),pool=roleLang()[t.lang],pos=pool.indexOf(t),rules=ruleLanguages.includes(t.lang);
 const next=pool[(pos+1)%pool.length];
 const toolbar=exam?action('endExam','Finish interview','btn primary small')+'<strong id="examTimer">'+fmtTime(Math.ceil((exam.until-Date.now())/1000))+'</strong>':
 action('cpTab',icon('chart',16)+'Coding insights','btn primary small',0)+action('browseCode',icon('book',17)+'Explore track','btn secondary small')+action('hAllCode','All 3,000','btn secondary small')+button60('menu56','Rule-deck interviews')+action('xCodes','Algorithm rounds','btn secondary small')+action('vCoding',icon('mic',16)+'Code & explain','btn secondary small')+action('browseCode','Review · '+focusCode().filter(t=>codeStatus(t)==='Review').length,'btn secondary small','Review','id="reviewButton"')+
 action('langProgress',icon('chart',16)+'Progress','btn secondary small')+action('snippets',icon('note',15)+'Snippets','btn secondary small');
 return heading('Coding desk',exam?'Timed interview · Help is hidden until you finish.':focusCode().length.toLocaleString('en-US')+' exercises · 10 languages and rule formats',exam?'<div class="actions code-tools">'+toolbar+'</div>':modeSwitch())+
 (!exam?'<div class="actions code-tools track-tools">'+toolbar+'</div>':'')+
 (recallBuffer&&!exam?'<div class="card cp-banner"><span><b>Recall practice</b><small>Temporary editor. Your saved draft stays intact. Run tests to log a version.</small></span>'+action('cpExit','Return to draft','btn secondary small')+'</div>':'')+
 (!exam&&rules?action('wsFromCode','Open '+deckBrand[t.lang]+' deck projects','text-btn',t.lang):'')+
 (!exam&&d.lab?.code===i?action('go',icon('left',14)+' Back to layout &amp; rules','text-btn','lab'):'')+
 (!exam?'<div class="language-bar">'+langNames.map(l=>action('codeLanguage',languageIcon(l)+'<span>'+l+'</span><small>'+roleLang()[l].length+'</small>','lang-pill',l,'aria-pressed="'+(t.lang===l)+'"')).join('')+'</div>'+
 '<div class="desk-picker code-picker"><label>Exercise'+selectBox('exerciseIndex',pool.map(x=>[x.index,x.title]),i,'Exercise')+'</label>'+
 action('codeOpen',icon('shuffle',16)+'Shuffle','btn secondary small','shuffle')+action('codeOpen','Next exercise','btn secondary small',next.index)+'</div>':'')+
 '<div class="desk-grid coding"><section class="card desk-card"><div class="desk-top"><div class="actions"><span class="tag '+editorColors[langNames.indexOf(t.lang)]+'">'+t.lang+'</span><span class="desk-caption">'+t.stage+'</span></div><span id="statusText" class="desk-caption">'+practiceStatus(t,s)+'</span></div>'+
 '<h2>'+html(t.title)+'</h2>'+(t.focus?'<span class="desk-caption">'+html(t.focus)+' · '+t.tests.length+' tests'+(Array.isArray(t.tests.at(-1).input)?' · Up to '+t.tests.at(-1).input.length+' rows':'')+'</span>':'')+'<p>'+html(t.brief)+'</p>'+
 (!exam&&!libraryView?trackTest(t,s):'')+(rules&&/sketch/i.test(t.explain)?'<p class="desk-caption">PVL syntax sketch · Verify the command in your installed version.</p>':'')+(rules?ruleContext(t):'')+exerciseExample(t)+
 (!exam?fold('Supported syntax',rules?deckInfo(t):'<p>'+html(syntaxHints[t.lang])+'</p>')+
 practiceHints(t)+fold('Interviewer follow-up','<h3>'+html(t.probe)+'</h3>'+fold('Compare answer','<p>'+html(t.hint)+'</p>'))+
 fold('Compare solutions','<div class="diff"><div><b>Your code</b><pre class="mono-sample" id="compareCode">'+html(src)+'</pre></div><div><b>Reference solution</b>'+codeText(t.solution)+'</div></div>'+callout(rules?'Rule logic':'Another approach',t.alternative)+(rules?deckLessons(t):'')+callout('Complexity',t.complexity))+
 challengeContext(i)+(rules?ruleTransfer(t):'')+'<div class="actions desk-foot">'+action('go','Assignments','btn secondary small','projects')+action('defOpen',rules?'Defend your rule':'Architecture interview','text-btn',rules?13+ruleLanguages.indexOf(t.lang):7)+relatedQuestions(t)+'</div>':'')+'</section>'+
 '<section class="card desk-card editor"><div class="desk-top"><h2>'+icon('terminal',20)+' Editor</h2><div class="actions">'+(!exam?action('beginExam',icon('clock',15)+'15 min interview','text-btn'):'')+action('editorMenu',icon('settings',17),'ib','','aria-label="Editor actions" aria-haspopup="listbox"')+'</div></div>'+
 '<div class="code-surface"><pre aria-hidden="true" id="gutter">'+lineNumbers(src)+'</pre><pre aria-hidden="true" id="codeColor">'+colored(src)+'\n</pre><textarea aria-label="Code editor" id="scriptBox" rows="11" maxlength="3200" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" wrap="off">'+html(src)+'</textarea></div>'+
 '<div class="actions desk-run">'+action('runTests',icon('play',16,true)+'Run tests','btn primary')+'<span class="desk-caption">Ctrl + Enter</span>'+(!exam?action('saveSnippet','Save snippet','text-btn'):'')+(s.previous!=null?action('undoCode','Undo edit','text-btn'):'')+'</div>'+
 '<div id="checks" aria-live="polite">'+editorResults(t,s)+'</div>'+customFixture(t)+
 '<p class="desk-caption">'+(rules?'Practice syntax · Simulated results only. Verify in your tool version.':t.lang==='Regex'?'JavaScript patterns · Local worker.':'Local simulator · Limited syntax.')+' Practice drafts stay in this browser.</p></section></div>';
}
function updateScript(el){
 const s=codeState(),t=codingTasks[desk().codeAt];s.source=el.value;s.pass=false;s.edited=true;
 if(s.tried){s.tried=false;$('#checks').innerHTML=editorResults(t,s)}
 $('#statusText').textContent=practiceStatus(t,s);
 $('#gutter').textContent=lineNumbers(el.value);$('#codeColor').innerHTML=colored(el.value)+'\n';
 if($('#compareCode'))$('#compareCode').textContent=el.value;
 if($('#customOut'))$('#customOut').textContent='';
 syncEditor();save();
}
function endExam(){clearInterval(examClock);exam=null}
function editorMenu(){
 const el=$('[data-do=editorMenu]'),t=codingTasks[desk().codeAt];
 floatingMenu.open(el,{'Restore starter':()=>rewindCode(t.starter),'Clear editor':()=>rewindCode(''),'Select code':()=>{$('#scriptBox').focus();$('#scriptBox').select()},'Mark for review':()=>{const s=codeState();s.pass=false;s.review=true;s.tried=false;save();paintDesk()}});
}
document.addEventListener('contextmenu',e=>{if(e.target.id==='scriptBox'){e.preventDefault();editorMenu()}});
document.addEventListener('scroll',e=>{if(e.target.id==='scriptBox')syncEditor()},true);
document.addEventListener('keydown',e=>{
 const el=e.target;if(el.id!=='scriptBox')return;
 if(e.key==='Enter'){
  e.preventDefault();
  if(e.metaKey||e.ctrlKey){runTests();return}
  const line=el.value.slice(0,el.selectionStart).split('\n').at(-1),spaces=line.match(/^\s*/)[0]+(line.trim().endsWith(':')?'    ':'');
  if(el.value.length+spaces.length<3200){el.setRangeText('\n'+spaces,el.selectionStart,el.selectionEnd,'end');updateScript(el)}
 }
 if(e.key==='Tab'&&!e.shiftKey&&el.value.length<3197&&el.selectionStart!==el.value.length){
  e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');updateScript(el);
 }
});

const assignments=expansion.projects;
function projectState(){
 const d=desk();d.projectAt??=0;d.projectEntries??={};
 return d.projectEntries[d.projectAt]??={draft:'',reply:'',checks:[false,false,false]};
}
const projectDone=s=>Boolean(s?.draft.trim()&&s.reply.trim()&&s.checks.every(Boolean));
function projectOpen(i){
 const d=desk();
 d.projectAt=i==='shuffle'?((d.projectAt||0)+1+Math.floor(Math.random()*(roleProjects().length-1)))%roleProjects().length:+i;
 save();go('projects');
}
function projectStatus(s){
 return projectDone(s)?'Self-review complete':s.checks.filter(Boolean).length+' / 3 checks · Add your solution and defense';
}
function projectPage(){
 const d=desk(),s=projectState(),i=d.projectAt,p=roleProjects()[i];
 const submission=['Findings and supporting evidence','Implementation and test results','Test design and acceptance criteria','Decision, owner and release conditions'][libraryView?1:data.mode];
 return heading('Assignments','100 take-home interviews · Review your solution against each requirement.')+
 workshopLaunch(8,(suiteRows().length/3)+' briefs in SVRF, ICV RS and PVL · build, test and defend your deck')+
 deskPicker('projectIndex',roleProjects().map((q,k)=>[k,q.area+' · '+q.title+(projectDone(d.projectEntries[k])?'  ✓':'')]),i,'projectOpen','assignment','Assignment')+
 '<div class="desk-grid"><section class="card desk-card"><div class="desk-top"><span class="tag periwinkle">'+html(p.area)+'</span><span class="desk-caption">'+(i+1)+' / '+roleProjects().length+'</span></div>'+
 '<h2>'+html(p.title)+'</h2><p>'+html(p.brief)+'</p>'+
 p.files.map((f,n)=>'<div class="desk-top"><b>'+html(f.name)+'</b>'+action('projectFile','Download file','text-btn',n)+'</div>'+codeText(f.text)).join('')+
 fold('Show hint','<p>'+html(p.hint)+'</p>')+
 '<p class="desk-caption">Use the synthetic inputs in your own test environment. Use only practice data. Drafts and checks stay in this browser for the selected track.</p></section>'+
 '<section class="card desk-card panel-main"><h2>Your submission</h2><label class="desk-field">'+html(submission)+'<textarea class="code-input" id="projectDraft" rows="9" maxlength="12000" spellcheck="false" autocapitalize="off" placeholder="Support your answer with details from the supplied files.">'+html(s.draft)+'</textarea></label>'+
 '<label class="desk-field">'+html(p.probe)+'<textarea id="projectReply" maxlength="2000" rows="3" placeholder="Defend your approach">'+html(s.reply)+'</textarea></label>'+
 '<h3>Self-review</h3><p>Check each result you verified. This assignment is self-assessed.</p>'+
 p.checks.map((item,n)=>'<label class="cue"><input type="checkbox" data-project-check="'+n+'" '+(s.checks[n]?'checked':'')+'>'+html(item)+'</label>').join('')+
 '<div id="project64">'+project64(s,p)+'</div><div class="desk-top desk-foot"><span id="projectStatus" aria-live="polite" class="'+(projectDone(s)?'passed':'desk-caption')+'">'+projectStatus(s)+'</span>'+action('projectOpen','Next assignment','btn primary small',(i+1)%roleProjects().length)+'</div></section></div>';
}
function captureProject(){
 const s=projectState(),el=$('#projectStatus');
 s.draft=$('#projectDraft').value;s.reply=$('#projectReply').value;
 s.checks=$$('[data-project-check]').map(c=>c.checked);
 el.textContent=projectStatus(s);el.className=projectDone(s)?'passed':'desk-caption';
 $('#project64').innerHTML=project64(s,roleProjects()[desk().projectAt]);
 const picker=$('#projectIndex'),list=JSON.parse(picker.dataset.list);
 const idx=desk().projectAt;
 list[idx][1]=list[idx][1].replace(/  ✓$/,'')+(projectDone(s)?'  ✓':'');
 picker.dataset.list=JSON.stringify(list);picker.querySelector('span').textContent=list[idx][1];save();
}
function finishExam(automatic=false){
 endExam();paintDesk(true);runTests();toast(automatic?'Time is up. Checking your code.':'Interview finished. Checking your code.');
}
function workAction(el){
 const v=el.dataset.v||'',n=+v;
 switch(el.dataset.do){
  case 'browseCode':browseCode(v);break;
  case 'libMove':explorer.offset+=n;$('#libraryRows').innerHTML=exerciseRows();modal.scrollTop=0;break;
  case 'langProgress':showProgress();break;
  case 'editorMenu':editorMenu();break;
  case 'customRun':runCustom();break;
  case 'snippets':showSnippets();break;
  case 'saveSnippet':{
   const item={index:desk().codeAt,text:$('#scriptBox').value};
   if(!item.text.trim()){toast('Write some code first.');break}
   if(snippetList().some(s=>s.index===item.index&&s.text===item.text)){toast('This snippet is already saved.');break}
   snippetList().unshift(item);save();if(storageOK)toast('Snippet saved');break;
  }
  case 'restoreSnippet':{
   const item=snippetList()[n];closeModal();codeOpen(item.index);rewindCode(item.text);break;
  }
  case 'deleteSnippet':show(modalHead('Remove snippet?')+'<p>'+html(codingTasks[snippetList()[n].index].title)+'</p><div class="actions">'+action('snippets','Cancel','btn secondary')+action('removeSnippet','Remove','btn primary',n)+'</div>');break;
  case 'removeSnippet':snippetList().splice(n,1);save();showSnippets();break;
  case 'beginExam':
   exam={until:Date.now()+900000};paintDesk(true);
   examClock=setInterval(()=>{
    if(!exam||page!=='code'){endExam();return}
    const left=Math.ceil((exam.until-Date.now())/1000);
    if(left<=0){finishExam(true);return}
    const label=$('#examTimer');if(label)label.textContent=fmtTime(left);
   },400);break;
  case 'endExam':finishExam();break;
  case 'projectOpen':projectOpen(v);break;
  case 'projectFile':{
   const file=roleProjects()[desk().projectAt].files[n],a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([file.text],{type:'text/plain;charset=utf-8'}));
   a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break;
  }
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='exerciseSearch'){explorer.q=e.target.value;explorer.offset=0;$('#libraryRows').innerHTML=exerciseRows()}
 if(['projectDraft','projectReply'].includes(e.target.id))captureProject();
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(/^lib(Lang|Stage|Area|Status|Focus|Track)$/.test(el.id)){explorer[el.id.slice(3).toLowerCase()]=el.value;explorer.offset=0;$('#libraryRows').innerHTML=exerciseRows()}
 if(el.id==='projectIndex')projectOpen(el.value);
 if(el.dataset.projectCheck!=null)captureProject();
});


function maskChart(input,expected,actual){
 const rows=[['A',input.A,'blue'],['B',input.B,'orange'],['Target',expected,'mint']];
 if(typeof actual==='string'&&/^[01]+$/.test(actual)&&actual.length===input.A.length)rows.push(['Your C',actual,actual===expected?'mint':'rose']);
 return '<div class="mask-chart">'+rows.map(([title,mask,tone])=>'<div class="mask-row '+tone+'"><b>'+title+'</b>'+[...mask].map(bit=>'<span class="mask-bit bit-'+bit+'">'+bit+'</span>').join('')+'</div>').join('')+'</div>';
}
function exerciseExample(t){
 const {input,expected}=t.tests[0];
 if(t.recipe||ruleLanguages.includes(t.lang)&&!input.A)return '<div class="desk-caption">Example · '+html(t.area)+'</div>'+ruleFigure(t,input,expected)+codeText(formatFixture(t,input))+'<div class="desk-caption">Expected output</div>'+codeText(showData(expected));
 if(ruleLanguages.includes(t.lang)&&input.A)return '<div class="desk-caption">Example · Input layers and target C</div>'+maskChart(input,expected);
 return '<div class="desk-caption">Example input'+(t.lang==='Linux'?' · run.log':'')+'</div>'+codeText(formatFixture(t,input))+'<div class="desk-caption">Expected output</div>'+codeText(showData(expected));
}
function ruleTransfer(t){
 const peers=t.recipe?ruleLanguages.filter(l=>l!==t.lang).map(l=>{const list=roleLang()[l].filter(r=>r.cat===t.cat);return list[t.ordinal%list.length]}).filter(Boolean):focusCode().filter(r=>r.op===t.op&&r.lang!==t.lang&&ruleLanguages.includes(r.lang));
 if(!peers.length)return '';
 return '<section class="rule-transfer"><h3>'+(t.recipe?'Practice this topic in another deck':'Try the same operation in another deck')+'</h3><div class="actions">'+peers.map(r=>action('codeOpen',languageIcon(r.lang)+r.lang,'btn secondary small',r.index)).join('')+'</div></section>';
}
function relatedQuestions(t){
 const subject=ruleLanguages.includes(t.lang)?pvName(t.lang):t.lang;
 return bank().some(q=>q.sub===subject)?action('bankRelated','More '+html(subject)+' questions','text-btn',subject):'';
}
