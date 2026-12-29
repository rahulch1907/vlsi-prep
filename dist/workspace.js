// Browser, revision queue and subtopic readiness.
let areaFilter='',formatFilter='',resultPage=0;
const perPage=16;
function resetBrowser(){areaFilter='';formatFilter='';resultPage=0;}
function hasSeen(q){
 return !!(data.seen[q.id]||data.scores[q.id]||deepState(q)||data.dives[q.id]||oldAttempts.has(q.id));
}
function weak(q){
 return !!(data.scores[q.id]==='review'||gaps(deepState(q))||data.dives[q.id]?.marks.includes('-'));
}
function covered(q){
 return !weak(q)&&(data.scores[q.id]==='got'||complete(deepState(q))||data.dives[q.id]?.marks==='+++++++++');
}
function markSeen(q){if(!data.seen[q.id]){data.seen[q.id]=1;save();}}
function matchesStatus(q){
 if(statusFilter.startsWith('stage85-'))return level85(q)===Number(statusFilter.slice(8));
 switch(statusFilter){
 case 'All':return true;
 case 'new':return !hasSeen(q);
 case 'weak':return weak(q);
 case 'covered':return covered(q);
 case 'gaps':return !!gaps(deepState(q));
 case 'incomplete':return hasDraft(deepState(q))||data.dives[q.id]?.marks.includes('.');
 case 'bookmarked':return data.saved.includes(q.id);
 default:return statusFilter===data.scores[q.id];
 }
}
const formats=[['','All formats'],['mine85','My questions'],['spoken','Interview'],['silicon','Simulation & physics cases'],['specialist','Specialist panels'],['white75','Whiteboard'],['challenge75','Spot the mistake'],['check75','Test design'],['compare75','Comparison'],['decide75','Decision'],['debug','Debugging'],['code','Coding'],['behavior','Behavioral'],['mcq','Multiple choice']];
function inFormat(q,f){
 if(!f)return true;
 if(f==='mine85')return !!q.personal85;
 if(f==='mcq')return !!q.key;
 if(q.key)return false;
 if(f==='spoken')return true;
 if(f==='specialist')return !!q.sp75;
 if(f.endsWith('75'))return !!q.sp75&&['white75','challenge75','check75','compare75','decide75'][q.slot]===f;
 if(f==='silicon')return !!q.sc43;
 if(f==='code')return q.kind==='Coding';
 if(f==='behavior')return q.t===5;
 if(f==='debug')return isDebug(q);
 return false;
}
function subSelector(deck=false){
 const rows=bankRows().filter(q=>(topicFilter<0||q.t===topicFilter)&&(!deck||!q.key)&&(page!=='saved'||data.saved.includes(q.id)));
 const names=new Map();
 for(const q of rows)names.set(questionGroup(q),(names.get(questionGroup(q))||0)+1);
 const options=[...names].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,n])=>[k,k.slice(2)+' ('+n+')']);
 return selectBox('areaFilter',[['','All subtopics'],...options],areaFilter,'Filter by subtopic');
}
function filtered(){
 return findQuestions(bankRows().filter(q=>(page!=='saved'||data.saved.includes(q.id))&&(topicFilter<0||q.t===topicFilter)&&
  (!areaFilter||questionGroup(q)===areaFilter)&&inFormat(q,formatFilter)&&matchesStatus(q)),filter);
}
function diveName(q){
 const marks=data.dives[q.id]?.marks;
 return !marks?'Deep dive':marks.includes('.')?'Resume dive':marks.includes('-')?'Retry dive':'Review dive';
}
function diveButton(q){
 const label=diveName(q);
 return action('dive',icon('layers',15)+label,'btn secondary small dive-button',q.id,'aria-label="'+label+' · '+html(q.q)+'"');
}
function pager(count){
 const end=Math.ceil(count/perPage)-1;
 if(!end)return '';
 return '<div class="pager">'+action('paginate','Previous','btn secondary small',-1,resultPage?'':'disabled')+'<span>Page '+(resultPage+1)+' of '+(end+1)+'</span>'+action('paginate','Next','btn secondary small',1,resultPage<end?'':'disabled')+'</div>';
}
function questionList(){
 const rows=filtered(),n=rows.length;
 if(!n)return '<section class="empty card"><h3>'+(page==='saved'?'No matching bookmarks':'No questions in this selection')+'</h3><p>Try a different topic, status or format.</p>'+action('clearBank','Clear filters','btn secondary')+(page==='saved'?action('go','Question bank','btn primary','bank'):'')+'</section>';
 resultPage=Math.max(0,Math.min(resultPage,Math.ceil(n/perPage)-1));
 const first=resultPage*perPage,visible=rows.slice(first,first+perPage);
 const status=q=>label85[level85(q)];
 return '<div class="panel-top bank-top"><span aria-live="polite">'+(first+1)+'–'+(first+visible.length)+' of '+many(n)+'</span><div class="actions">'+action('clearBank','Clear filters','text-btn')+action('practiceList',icon('play',14,true)+'Quick set · '+Math.min(n,5),'btn primary small')+'</div></div>'+
 '<div class="card question-rows bank-list">'+visible.map(q=>'<div class="row">'+
  action('question',topicTile(q.t,20)+'<div><small class="category-line '+topicIcons[q.t][1]+'">'+html(q.sub)+'<span> · '+html(q.kind)+'</span></small><b>'+html(q.q)+'</b><small>'+html(q.label)+' · '+status(q)+drillMeta(q)+'</small></div>','row-link',q.id)+
  '<div class="row-practice">'+personalActions85(q)+(q.personal85?entry85('edit85','Edit',q.id):guideButton(q)+drillButton(q,true)+diveButton(q))+'</div>'+marked(q)+'</div>').join('')+'</div>'+pager(n);
}
function catalog(){
 const rows=bankRows(),unseen=rows.filter(q=>level85(q)===0).length,needs=rows.filter(q=>level85(q)===3).length;
 return heading(nav[page][0],page==='saved'?'Revisit your saved questions.':(jobIndex()>=0&&focusBank35?html(role49())+' · ':'')+rows.length.toLocaleString('en-US')+' questions · '+unseen.toLocaleString('en-US')+' unseen · '+needs+' to review')+
 (page==='bank'?mineBar85()+scope62():'')+'<div class="filters bank-filters"><label class="field-search">'+icon('search',18)+'<input type="search" id="filter" aria-label="Search questions" placeholder="Search questions and answers" value="'+html(filter)+'"></label>'+
 topicSelect()+subSelector()+selectBox('formatFilter',formats.filter(([v])=>data.mode!==3||!['debug','code'].includes(v)),formatFilter,'Filter by format')+
 selectBox('statusFilter',[['All','All statuses'],...label85.map((l,i)=>['stage85-'+i,l]),['new','Never opened'],['weak','Needs work'],['incomplete','Unfinished drills'],['covered','Covered'],['gaps','Drill gaps'],['bookmarked','Bookmarked']],statusFilter,'Filter by status')+'</div><div id="results">'+questionList()+'</div>';
}
function refillBank(reset=true){
 if(reset)resultPage=0;
 const target=$('#results');if(target)target.innerHTML=questionList();
}
function practicePicks(pool,n=5){
 const seen=new Set(),first=[],rest=[];
 for(const q of shuffled(pool)){(seen.has(q.family)?rest:first).push(q);seen.add(q.family);}
 return first.concat(rest).slice(0,n);
}
function retryQueue(pool=bank().filter(weak)){
 if(!pool.length){toast('No weak answers in this track yet.');return;}
 const deep=pool.find(q=>data.dives[q.id]?.marks.includes('-'));
 if(deep){openDive(deep.id);return;}
 const round=pool.find(q=>complete(deepState(q))&&gaps(deepState(q)));
 if(round){launchDrill(round.id,'weak');return;}
 const pending=pool.find(q=>hasDraft(deepState(q))&&gaps(deepState(q)));
 if(pending){launchDrill(pending.id);return;}
 start(practicePicks(pool,8),'Weak-area revision');
}
function readiness(){
 const rows=bank(),unseen=rows.filter(q=>!hasSeen(q)),review=rows.filter(weak);
 return '<section class="card padded readiness"><div class="panel-top"><h2>'+icon('chart',20)+'Interview readiness</h2><b>'+rows.filter(covered).length+' / '+rows.length+' covered</b></div>'+
 '<p>Based on your ratings. A question stays in review while any angle needs work.</p>'+
 '<div class="actions">'+action('runWeak','Retry weak answers · '+review.length,'btn primary small','',review.length?'':'disabled')+action('runNew','Practice unseen · '+unseen.length,'btn secondary small','',unseen.length?'':'disabled')+'</div>'+
 topics().map((name,t)=>{
  const group=rows.filter(q=>q.t===t),done=group.filter(covered).length;
  return '<details class="breakdown"><summary>'+html(name)+'<span>'+done+' / '+group.length+'</span></summary>'+
   [...new Set(group.map(q=>q.sub))].map(s=>{
    const items=group.filter(q=>q.sub===s);
    if(!items.length)return '';
    const n=items.filter(covered).length;
    return action('areaLink','<span>'+html(s)+'<small>'+n+' of '+items.length+' covered · '+items.filter(weak).length+' weak</small></span><progress aria-label="Covered" max="'+items.length+'" value="'+n+'"></progress>'+icon('right',15),'break-row',questionGroup(items[0]));
   }).join('')+'</details>';
 }).join('')+'</section>';
}
function deepHistory(){
 const dives=bank().filter(q=>data.dives[q.id]).sort((a,b)=>data.dives[b.id].updated-data.dives[a.id].updated);
 if(!dives.length)return '';
 return '<section class="card padded dive-list"><h2>Recent deep dives</h2>'+dives.slice(0,5).map(q=>'<div><span><b>'+html(q.c?.title||q.sub)+'</b><small>'+(data.dives[q.id].marks.split('+').length-1)+' / 9 covered</small></span>'+diveButton(q)+'</div>').join('')+'</section>';
}

// Each deep dive stores nine ratings and only the current draft.
let diving=null;
function openDive(id,repeat=false){
 const q=byId(id);
 if(!q||q.mode!==data.mode)return;
 if(drill)closeDrill();
 clearInterval(interval);session=null;
 if(repeat||!data.dives[id])data.dives[id]={version:q.kit&&!libraryView?31:29,marks:'.........',updated:Date.now(),draft:''};
 const state=data.dives[id],i=state.marks.indexOf('.');
 const prompts=[{label:'Opening',p:q.q,a:(q.key?q.key+'. ':'')+q.a},...(state.version===31?kitPanel(q):state.version===29?revisedAngles(q,legacyAngles(q),true):legacyAngles(q))];
 diving={q,prompts,state,retry:i<0,i:i>=0?i:state.marks.indexOf('-'),shown:false};
 state.updated=Date.now();save();drawDive();
}
function drawDive(){
 const {q,state,prompts,i,shown}=diving;
 const top=drillHeader(q,'Deep dive');
 const n=state.marks.split('+').length-1;
 if(i<0){
  const weak=state.marks.includes('-');
  show(top+feedback64('Self-review',n+' of 9 covered',weak?'Retry the angles you flagged.':'Try a timed defense without the guide.',true)+'<p class="hint">'+(weak?'Retry the angles you marked for review.':'You covered the opening and all eight follow-ups.')+'</p>'+
  prompts.map((a,k)=>'<details class="turn-review"><summary>'+html(a.label)+'<span class="'+(state.marks[k]==='-'?'retry':'yes')+'">'+(state.marks[k]==='-'?'Needs work':'Covered')+'</span></summary>'+(a.context?'<p>'+html(a.context)+'</p>':'')+'<h3>'+html(a.p)+'</h3>'+voice41.replay(diving,k)+'<p>'+html(a.a)+'</p></details>').join('')+
  '<div class="drill-footer">'+(weak?action('dive','Retry weak angles','btn primary',q.id):action('diveAgain','Practice again','btn secondary',q.id))+action('close','Done','btn secondary')+'</div>','deep');
  return;
 }
 const part=prompts[i],text=state.draft||'',original=part.context||q.c?.story||q.q;
 const progress='<div class="dive-track">'+prompts.map((p,k)=>'<i class="'+(i===k?'current':state.marks[k]==='+'?'done':state.marks[k]==='-'?'miss':'')+'"></i>').join('')+'</div>';
 show(top+progress+'<div class="turn-top"><b>'+html(part.label)+' · '+(i+1)+' of 9</b><span>'+n+' covered</span></div>'+
 (i?'<p class="context">'+html(original)+'</p>':'')+
 '<h3 class="turn-prompt" tabindex="-1">'+html(part.p)+'</h3>'+
 (shown?voice41.replay(diving,i):voice41.box(diving,i,part.p,0,'modal','Deep dive · '+part.label))+
 (shown?
    (text?'<section class="your-answer"><b>Your answer</b><p class="written">'+html(text)+'</p></section>':'')+
    inline42(diving,i,text,part.a,part.p,q.t===5,previous52(diving,i))+'<section class="benchmark"><b>Answer guide</b><p>'+html(part.a)+'</p><span>'+html(criteria(q))+'</span>'+(i?'':answerGuide(q))+'</section>'+
    '<div class="drill-footer">'+action('diveMark','Needs work','btn secondary','-')+action('diveMark',icon('check',16)+'Covered it','btn primary','+')+'</div>':
    '<p class="turn-note">Answer aloud or write your response. The draft stays on this device until you rate it.</p>'+
    '<textarea id="diveDraft" aria-label="Deep dive response" rows="4" maxlength="2000" placeholder="Your answer or key points">'+html(text)+'</textarea>'+
    '<div class="drill-footer">'+action('diveMark','Skip & revisit','text-btn','-')+action('diveReveal','Compare answer','btn primary')+'</div>'),'deep');
 $('.turn-prompt').focus({preventScroll:true});
}
function rateDive(value){
 const d=diving;if(!d)return;
 const {i,state}=d;
 state.marks=state.marks.slice(0,i)+value+state.marks.slice(i+1);
 state.updated=Date.now();state.draft='';
 const day=data.mode+'_'+dayKey();data.days[day]=(data.days[day]||0)+1;
 d.i=state.marks.indexOf(d.retry?'-':'.',i+1);
 d.shown=false;
 save();drawDive();
}
function closeDive(){if(diving){diving=null;save();refreshBehind();}}
document.addEventListener('input',e=>{
 if(e.target.id==='diveDraft'&&diving){diving.state.draft=e.target.value;diving.state.updated=Date.now();save();}
});
function browserAction(el){
 const v=el.dataset.v;
 switch(el.dataset.do){
 case 'dive':openDive(v);break;
 case 'diveAgain':openDive(v,true);break;
 case 'diveReveal':diving.shown=true;drawDive();break;
 case 'diveMark':rateDive(v);break;
 case 'clearBank':go(page);break;
 case 'paginate':resultPage+=Number(v);refillBank(false);window.scrollTo(0,0);$('.bank-list .row-link')?.focus({preventScroll:true});break;
 case 'areaLink':go('bank',Number(v[0]));areaFilter=v;$('#page').innerHTML=catalog();break;
 case 'runWeak':retryQueue();break;
 case 'runNew':start(practicePicks(bank().filter(q=>!hasSeen(q)),8),'Unseen questions');break;
 }
}
