'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav={
  home:['Dashboard','grid','purple'], bank:['Question bank','book','blue'], mock:['Mock interviews','mic','mint'],
  cards:['Flashcards','cards','orange'], plan:['Practice planner','calendar','pink'],
  coach:['Interview coach','spark','peach'], lab:['Layout & rules','layout','ice'], debug:['Debug cases','shield','cyan'], code:['Coding desk','terminal','jade'], defense:['Resume defense','case','orange'],
  projects:['Assignments','layers','periwinkle'], ready:['Readiness','chart','mint'], progress:['My progress','chart','jade'], saved:['Bookmarks','bookmark','rose'], notes:['Notes','note','yellow'],
  settings:['Settings','settings','periwinkle']
};
const topicIcons=[['layers','purple'],['shield','blue'],['atom','mint'],['layout','orange'],['terminal','pink'],['chat','cyan'],['wave','ice']];
const defaults={theme:'Dark',motion:'Expressive',accent:'#925ff4',button:'#6754DA',match:false,background:'Black',
 cursor:false,lighting:true,glass:true,magnetic:true,ripple:true,liquid:true,illumination:false,processor:true,glow:'Off',lastGlow:'Low',surfaceVersion:2,performance:'Full'};
let key='vlsiprep.workspace.1';
const data={studio:{},mode:0,settings:{...defaults},collapsed:false,saved:[],scores:{},daily:{},notes:[],plans:[],mocks:[],days:{},rounds:{},seen:{},dives:{}};
let storageOK=true;
let cfg=data.settings,oldAttempts=new Set();
function hydrate86(){
 try{Object.assign(data,JSON.parse(localStorage.getItem(key)));}catch{storageOK=false;}
 oldAttempts=new Set(data.mocks.flatMap(m=>m.ids.slice(0,m.attempted??m.ids.length)));
 const legacySurface=!data.settings?.surfaceVersion;
 cfg=data.settings={...defaults,...data.settings};
 if(legacySurface){
  cfg.background='Black';cfg.illumination=false;setGlow('Off');
 }else setGlow(cfg.cursor?cfg.glow:'Off');
}
const glowLevels={Off:0,Low:.09,Medium:.17,High:.27};
const glowEffects=['lighting','illumination','processor'];
const pausedByGlow=k=>!cfg.cursor&&glowEffects.includes(k);
function setGlow(level){
 if(!Object.hasOwn(glowLevels,level))level=defaults.glow;
 if(level==='Off'&&glowLevels[cfg.glow])cfg.lastGlow=cfg.glow;
 cfg.glow=level;
 cfg.cursor=level!=='Off';
}
if(!managed86)hydrate86();
let page='home',topicFilter=-1,filter='',statusFilter='All',session=null,interval,toastTimer,editId,cardDeck=[],cardAt=0,flipped=false;
const modal=$('#modal'),root=document.documentElement,side=$('#sidebar');
const systemLight=matchMedia('(prefers-color-scheme: light)'),limited=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 900px)');
const byId=id=>questionIndex.get(id)||(typeof id==='string'&&id.startsWith('my-')?own85(data.personal85?.mine.find(x=>x.id===id)):undefined), bank=()=>roleBanks[data.mode], topics=()=>tracks[data.mode];
const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dayNumber=()=>Math.floor(Date.parse(dayKey())/86400000);
const displayDay=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const many=(n,unit='question')=>n+' '+unit+(n===1?'':'s');
const shuffled=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function save(){
 if(stale67||!ready86)return;
 try{const serialized=JSON.stringify(data),changed=serialized!==localStorage.getItem(key);localStorage.setItem(key,serialized);storageOK=true;if(changed)dirty85();}catch{storageOK=false;toast('Storage unavailable. Changes will last for this tab only.');}
}
function onDark(color){
 const c=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*c[0]+.7152*c[1]+.0722*c[2]<.18?'#ffffff':'#090910';
}
function theme(){
 const dark=cfg.theme==='Dark'||(cfg.theme==='System'&&!systemLight.matches);
 root.dataset.theme=dark?'dark':'light';
 root.dataset.bg=cfg.background;
 const eco=cfg.performance==='Eco'||(cfg.performance==='Automatic'&&(navigator.hardwareConcurrency||8)<=4);
 const motion=cfg.motion!=='Minimal'&&!limited.matches;
 const buttonColor=cfg.match?cfg.accent:cfg.button;
 root.dataset.motion=motion?cfg.motion:'Minimal';
 springs.configure(eco);
 root.style.setProperty('--accent',cfg.accent);
 root.style.setProperty('--button',buttonColor);
 root.style.setProperty('--ink',onDark(buttonColor));
 root.dataset.glow=cfg.glow;
 root.style.setProperty('--strength',glowLevels[cfg.glow]);
 for(const attr of ['cursor','lighting','glass','magnetic','ripple','liquid','illumination','processor']){
   const animated=!['glass','illumination'].includes(attr);
   root.classList.toggle(attr,!!cfg[attr]&&!pausedByGlow(attr)&&(!animated||motion)&&(!eco||!['cursor','lighting','magnetic','processor'].includes(attr)));
 }
 if(!root.classList.contains('cursor'))$('#cursor').style.opacity=0;
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(root).backgroundColor;
}
const activeFX=k=>root.classList.contains(k);
function action(what,label,cls='',v='',extra=''){
 return '<button type="button" class="'+cls+'" data-do="'+what+'" data-v="'+html(v)+'" '+extra+'>'+label+'</button>';
}
function ib(what,ic,label,v='',cls='',size=19,filled=false){
 return action(what,icon(ic,size,filled),'ib '+cls,v,'aria-label="'+html(label)+'" title="'+html(label)+'"');
}
function tile(ic,c,size=19){return '<span class="tile '+c+'">'+icon(ic,size)+'</span>';}
const topicTile=(t,s=25)=>tile(...topicIcons[t],s);
function marked(q){
 const yes=data.saved.includes(q.id);
 return ib('save','bookmark',yes?'Remove bookmark':'Bookmark question',q.id,'save '+(yes?'marked':''),20,yes);
}
const countedPages=['bank','cards','saved','notes'];
function menuItem(id){
 const [label,ic,color]=items61(id);
 const count=countedPages.includes(id)?'<span class="nav-count" aria-hidden="true"></span>':'';
 return action('nav61',tile(ic,color)+'<span class="nav-label">'+label+'</span>'+count,'nav-link '+color,id,'aria-label="'+label+'"');
}
function updateCounts(){
 const rows=jobRows();
 const counts={bank:rows.length+my85().length,cards:rows.filter(q=>!q.key).length,
   saved:all85().filter(q=>data.saved.includes(q.id)).length,notes:data.notes.filter(n=>n.mode===data.mode).length};
 for(const badge of side.querySelectorAll('.nav-count')){
   const number=counts[badge.parentElement.dataset.v];
   badge.textContent=number;
   badge.parentElement.setAttribute('aria-description',String(number));
 }
}
function syncSidebar(){
 const overlay=document.body.classList.contains('open');
 const compact=data.collapsed&&!mobile.matches&&!overlay;
 document.body.classList.toggle('collapsed',compact);
 side.inert=mobile.matches&&!overlay;
 $('.workspace').inert=overlay;
 const close=$('.mobile-close'),toggle=$('.side-toggle');
 close.title=overlay||mobile.matches?'Close sidebar':'Collapse sidebar';
 close.setAttribute('aria-label',close.title);
 toggle.setAttribute('aria-controls','sidebar');
 toggle.setAttribute('aria-expanded',String(overlay||(!compact&&!mobile.matches)));
 side.querySelectorAll('.nav-link').forEach(btn=>{
   if(compact)btn.title=items61(btn.dataset.v)[0];else btn.removeAttribute('title');
 });
 leaveNav();
}
function drawer(open){
 document.body.classList.toggle('open',open);
 syncSidebar();
 const focus=open?$('.mobile-close'):mobile.matches?$('.side-toggle'):$('.rail-trigger');
 focus.focus({preventScroll:true});
}
// A direct click on the native backdrop works on touch screens and cannot
// toggle the drawer back open or pass the tap through to the workspace.
$('#shade').addEventListener('click',()=>{
 if(ready86&&document.body.classList.contains('open'))drawer(false);
});
function shell(){
 // Preserve the brand artwork and scroll position on navigation.
 if(!side.querySelector('.brand')){
   const chip='<img src="assets/chip.svg" width="40" height="40" alt="">';
   const wordmark=chip+'<span class="brand-copy"><strong>VLSI Prep<small>V101</small></strong><span>Interview Hub</span></span>';
   side.innerHTML='<div class="brand">'+action('go',wordmark,'brand-home','home','aria-label="VLSI Prep" title="Go to dashboard"')+
    action('drawer',chip,'rail-trigger','','aria-label="Open sidebar" title="Open sidebar" aria-controls="sidebar"')+
    ib('menu','close','Close sidebar','','mobile-close',18)+'</div>'+
    '<nav aria-label="Main navigation">'+navigation61()+'</nav>'+
    '<div class="side-foot">'+profile86()+'</div><div id="liquid"></div>';
 }
 highlight61();
 updateCounts();
 toolbar();
}
function toolbar(){
 const dark=root.dataset.theme==='dark';
 const active=active61();
 $('#toolbar').innerHTML=ib('menu','panel','Toggle sidebar','','side-toggle',21)+'<span class="pipe"></span><div class="crumb"><span class="bare">'+group61(active)+'</span>'+icon('right',14)+'<b>'+html(items61(active)[0])+'</b></div><div class="tools">'+
 target61()+action('search',icon('search',17)+'<span>Search everything</span><kbd>Ctrl K</kbd>','search','','aria-label="Search the hub" aria-keyshortcuts="Control+k Meta+k"')+
 ib('go','palette','Appearance settings','settings','tool palette')+ib('theme',dark?'sun':'moon',dark?'Switch to light theme':'Switch to dark theme','','tool',20)+'</div>';
 syncSidebar();
}
function modeSwitch(){
 return '<div class="modes" role="group" aria-label="Career mode">'+roles.map((r,i)=>action('mode',icon(['cap','case','layers','people'][i],17)+'<span>'+r+'</span>',data.mode===i?'active':'',i,'aria-pressed="'+(data.mode===i)+'"')).join('')+'</div>';
}
function heading(title,subtitle,extra=modeSwitch()){
 return '<div class="heading"><div><h1>'+title+'</h1>'+(subtitle?'<p>'+subtitle+'</p>':'')+'</div>'+extra+'</div>'+trackBar();
}
function go(id,t=-1){
 voice41.reset('page');
 if(page==='code'||id==='code')resetPractice();
 if(page==='code'&&exam)endExam();
 floatingMenu.close();
 if(page==='defense')defense=newDefense();
 if(page==='ready')discardStory40();
 if(!prepPages.includes(id))libraryView=false;
 if(modal.open) closeModal();
 document.body.classList.remove('open');
 resetBrowser();page=id;focusBank35=id==='bank'&&t<0&&jobIndex()>=0;topicFilter=t;filter='';statusFilter='All';cardDeck=[];
 render();resumeSync85();if(id==='home'&&side.querySelector('nav'))side.querySelector('nav').scrollTop=0;window.scrollTo(0,0);$('#page').focus({preventScroll:true});
}
function render(){
 if(!ready86)return;
 theme();shell();
 $('#page').innerHTML=({home,ready:readyPage40,coach:coachPage,lab:labPage,debug:casePage,code:codePage,defense:defensePage,projects:projectPage,bank:catalog,mock:mockPage,cards:flashPage,plan:planner,progress:progressPage,saved:catalog,notes:notesPage,settings:settingsPage})[page]();
 springs.page();
 document.title=nav[page][0]+' · VLSI Prep';
 if(!storageOK)$('#page').insertAdjacentHTML('afterbegin','<p role="alert">Storage unavailable. Changes last for this tab only.</p>');
}
function dayQuiz(){
 const q=bank().filter(q=>q.key);
 return q[(dayNumber()+q.length+3)%q.length];
}
function processorArt(){
 return `<div class="art" aria-hidden="true">
  <svg viewBox="346 26 574 348" focusable="false">
   <defs><clipPath id="chipOutline">
    <path d="M617 43Q637 34 658 43L861 135Q872 141 871 151V164Q878 166 877 175V189L896 197Q909 201 908 212V230L682 356L666 354Q632 369 598 354L588 356L358 230V209Q359 201 370 196L391 187V174Q390 168 398 164V151Q398 143 410 137Z"/>
   </clipPath></defs>
   <image href="assets/pdk.webp" width="1200" height="400" clip-path="url(#chipOutline)"/>
  </svg>
 </div>`;
}
function home(){
 const focus=nextDrill(jobRows());
 const date=new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 return heading('Interview dashboard<span class="period">.</span>',icon('calendar',16)+date)+accountBar86()+
 '<section class="hero">'+processorArt()+'<div class="hero-copy"><div class="eyebrow">'+icon('spark',18)+' '+((hasDraft(deepState(focus))||data.dives[focus.id]?.marks.includes('.'))?'Continue your interview':'Interview drill')+'</div>'+
 '<h2>'+html(focus.sub)+'</h2><p>'+html(focus.q)+'</p>'+
 '<div class="meta"><span>'+icon('mic',16)+'1 question</span><em></em><span>'+icon('layers',17)+'8 follow-ups</span><em></em><span>'+icon('clock',16)+'5–10 min</span></div>'+
 '<div class="actions">'+drillButton(focus)+action('dive',icon('layers',18)+diveName(focus),'btn hero-ghost',focus.id,'title="Eight follow-ups"')+'</div></div></section>'+
 dash85()+studioStrip100()+steps62()+
 '<div class="dashboard"><section><div class="section-heading"><h2>Practice by topic</h2>'+action('go','View all','text-btn','bank')+'</div>'+
 '<div class="topic-grid">'+dashboardTopics62()+'</div></section><section class="challenge"><div class="section-heading"><h2>'+icon('bolt',20,true)+'Daily challenge</h2></div><div class="card quiz" id="daily">'+quiz(dayQuiz())+'</div></section></div>';
}
function quiz(q){
 const chosen=data.daily[data.mode+dayKey()];
 return '<div class="quiz-meta"><span class="tag '+topicIcons[q.t][1]+'">'+html(q.label)+'</span><span class="level">'+['Easy','Medium','Hard','Leadership'][data.mode]+'</span>'+marked(q)+'</div>'+
 '<h3>'+html(q.q)+'</h3><div class="answers">'+q.choices.map((answer,i)=>{
  let state=chosen!==undefined?(answer===q.key?'right':i===chosen?'wrong':''):'';
  return action('answer','<b>'+('ABCD'[i])+'</b>'+html(answer)+(state?icon(state==='right'?'check':'close',17):''),'choice '+state,i,chosen!==undefined?'disabled':'');
 }).join('')+'</div>'+(chosen!==undefined?'<div role="status" class="explanation"><b>'+(q.choices[chosen]===q.key?'Correct!':'Correct answer · '+q.key)+'</b><p>'+html(q.a)+'</p>'+drillButton(q,true)+'</div>':'');
}
function record(q,value){
 data.scores[q.id]=value;rate85(q,value==='got');
 if(!q.key){
  const active=session?.list[session.i]?.id===q.id?session:null;
  const raw=active&&(voice41.take(active,active.i)?.words?.trim()||active.answers[active.i]?.trim());
  if(raw&&!q.personal85){const r=reviewText42(raw,q.a,q.q,q.mode,q.t===5);mark57(q,r);log49(q,value==='review'?Math.min(55,r.total):r.total,mistake49(r)||(value==='review'?'recall':''),'practice')}
  else log49(q,value==='got'?80:35,value==='got'?'':'recall','rating');
 }
 const k=data.mode+'_'+dayKey();data.days[k]=(data.days[k]||0)+1;save();
}
function focusTopics35(){
 const rows=['mock','cards','plan'].includes(page)?jobRows().filter(q=>!q.key):bankRows();
 const available=new Set(rows.map(q=>q.t));
 return [[-1,'All topics'],...topics().map((name,t)=>[t,name]).filter(([t])=>available.has(t))];
}
const topicSelect=()=>selectBox('topicFilter',focusTopics35(),topicFilter,'Filter by topic');
const empty=(title,sub,link='bank',label='Browse questions')=>'<div class="card empty"><h3>'+title+'</h3><p>'+sub+'</p>'+action('go',label,'btn secondary',link)+'</div>';
function show(content,cls=''){
 voice41.turn();
 floatingMenu.close();
 const fresh=!modal.open;
 const previous=modal.querySelector('.turn-prompt,.prompt')?.textContent;
 modal.className=cls;modal.innerHTML=content;voice41.refresh(modal);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 springs.dialog(modal,fresh,previous);
}
function closeModal(){
 if(removing100)return;
 cleanup100();
 release85();pendingReplay85=null;pending85=null;
 if(busy67&&pending67)return;
 pending67=null;
 if(active50)pause50(false);
 lastReport50=null;practice54=null;clear60();finder63=null;
 voice41.reset('modal');voicePanel41=null;clear42();
 panelRun=null;coachRun=null;assessment40=null;round43=null;
 floatingMenu.close();
 closeDrill();closeDive();clearInterval(interval);
 if(session&&!session.personal||modal.classList.contains('guide-modal')&&['bank','saved'].includes(page))refreshBehind();
 session=null;modal.close();modal.replaceChildren();resumeSync85();
 if(['home','mock','plan','progress','ready'].includes(page))refreshBehind();
}
function modalHead(title){return '<div class="modal-head"><h2 id="modalTitle">'+title+'</h2>'+ib('close','close','Close')+'</div>';}
// Sessions keep interview answers on the device. A mock is reviewed after the final question.
function start(list,type='Practice',minutes=0,options={}){
 if(!list.length)return;
 clearInterval(interval);
 session={list,type,i:0,started85:Date.now(),times85:[],answers:[],ratings:[],shown:false,ends:minutes?Date.now()+minutes*60000:0,...options};
 if(session.turnSeconds)session.ends=Date.now()+session.turnSeconds*1000;
 if(session.ends)interval=setInterval(tick,300);
 drawSession();
}
function nextMock(){
 const s=session;if(!s||s.type!=='Mock interview')return;
 s.times85[s.i]=Math.round((Date.now()-s.started85)/1000);s.started85=Date.now();
 if(++s.i>=s.list.length){finishMock();return;}
 if(s.turnSeconds)s.ends=Date.now()+s.turnSeconds*1000;
 drawSession();
}
function tick(){
 if(!session?.ends)return;
 const sec=Math.max(0,Math.ceil((session.ends-Date.now())/1000));
 if($('#timer'))$('#timer').textContent=fmtTime(sec);
 if(!sec){if(session.turnSeconds)nextMock();else finishMock(true);}
}
function drawSession(){
 const s=session,q=s.list[s.i],mock=s.type==='Mock interview',choice=q.choices.length>0,last=s.i===s.list.length-1;
 if(!s.personal)markSeen(q);
 const given=s.answers[s.i];
 let content=modalHead(html(s.name||s.type)+' · '+(s.i+1)+' of '+s.list.length)+
 '<progress max="'+s.list.length+'" value="'+(s.i+1)+'"></progress><div class="quiz-meta"><span class="tag '+topicIcons[q.t][1]+'">'+html(q.label)+'</span>'+(mock?'<b id="timer"></b>':'')+(s.personal?'':marked(q))+'</div><h2 class="prompt">'+html(q.q)+'</h2>';
 if(choice){
  content+='<div class="answers">'+q.choices.map((a,i)=>action('pick','<b>'+'ABCD'[i]+'</b>'+a,'choice '+(s.shown?(a===q.key?'right':a===given?'wrong':''):''),i,s.shown?'disabled':'')).join('')+'</div>';
 }else{
  content+=(s.shown?voice41.replay(s,s.i):voice41.box(s,s.i,q.q,s.turnSeconds||0,'modal',s.personal?'Experience round':s.type+' · Q'+(s.i+1)))+'<p class="hint">'+html(sessionHint(s,q))+'</p><textarea id="response" class="'+(s.style==='coding'?'code-input':'')+'" rows="'+(s.style==='coding'?8:4)+'" maxlength="4000" placeholder="Your answer (optional)" aria-label="Your answer">'+html(given)+'</textarea>';
 }
 if(s.shown){
  content+='<div class="explanation" role="status"><b>'+(choice?(given===q.key?'Correct!':'Correct answer · '+q.key):'Short answer · 30 sec')+'</b><p>'+html(!choice&&byId(q.id)===q?guideContent(q)[0][1][0][1]:q.a)+'</p>'+(choice||q.personal85?'':inline42(s,s.i,given,q.a,q.q,q.t===5))+answerGuide(q)+(s.list.length===1&&!q.personal85?'<div class="actions">'+drillButton(q,true)+diveButton(q)+'</div>':'')+'</div>';
 }
 content+='<div class="actions end">'+(mock?action('nextMock',last?'Finish & review':'Next question','btn primary'):s.shown?(choice?action('rate',last?'Finish':'Next question','btn primary',given===q.key?'got':'review'):action('rate','Review again','btn secondary','review')+action('rate',icon('check',17)+'Got it','btn primary','got')):choice?'':action('reveal','Show answer','btn primary'))+'</div>';
 if(!mock&&!s.personal&&q.id)content+=inlineWork85(q);
 show(content);tick();
}
function finishPractice(){
 dayComplete85(session);
 const s=session,n=s.ratings.filter(r=>r==='got').length;
 const repeat=s.list.filter((_,i)=>s.ratings[i]==='review');
 show(modalHead('Practice complete')+feedback64('Recall review',n+' / '+s.list.length+' covered',repeat.length?'Retry the missed prompts before checking their guides.':'Defend the answer in a different scenario.',true)+'<div class="actions end">'+(repeat.length?action('redo','Retry review set','btn secondary'):'')+action('close','Done','btn primary')+'</div>');
 refreshBehind();
}
function mockPage(){
 const past=data.mocks.filter(m=>m.mode===data.mode);
 return heading('Mock interviews','Choose a format or rehearse a fixed set for your career level.')+group60(entry85('replays85','Interview replay','',true)+entry85('myMock85','Mock with my questions')+entry85('answers85','My answers')+button100('panel','Virtual panel')+button100('peers','Peer interview')+home100())+'<div class="coach-entry">'+entry50()+coachList(2,'Company mocks','Choose from 96 companies or add your own','people','peach')+'</div>'+voiceStart41()+group60(button60('p35Five','Practise five')+button60('p35Open','Pressure rounds')+button60('scMenu','Analog &amp; physics rounds'))+interviewOptions()+
 '<section class="card padded"><h2>Mixed interview</h2><p>Answer aloud or type a response. Compare your answers with the guides at the end. Select Record answer to replay each take at the end.</p><div class="filters"><label>Focus'+topicSelect()+'</label><label>Questions'+selectBox('length',[[3,'3 questions'],[5,'5 questions']],5,'Number of questions')+'</label><label>Time limit'+selectBox('duration',[[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes']],10,'Duration')+'</label></div>'+action('startMock',icon('mic',17)+'Start interview','btn primary')+'</section>'+
 '<section class="card padded panel-box"><h2>'+icon('people',22)+'Panel interview</h2><p>Answer one question from your selected focus and handle four follow-ups. Compare your responses only after the final pitch. Each turn has a time target.</p><div class="panel-setup"><label>Panel topic'+selectBox('panelTopic',focusTopics35(),-1,'Panel topic')+'</label>'+action('startPanel',icon('mic',17)+'Start or resume panel','btn primary')+action('go','Review drills','text-btn','progress')+'</div></section>'+
 (past.length?'<div class="section-heading"><h2>Previous interviews</h2></div><div class="line-list card">'+past.map(m=>'<div class="row">'+action('pastMock',tile('mic','mint')+'<div><b>'+html(m.name)+'</b><small>'+displayDay(m.date)+' · '+many(m.ids.length)+'</small></div>','row-link',m.id)+ib('removeMock','trash','Delete interview',m.id)+'</div>').join('')+'</div>':'');
}
function finishMock(expired=false){
 clearInterval(interval);
 const s=session;
 if(s.personal){session=null;personalReview(s);return;}
 dayComplete85(s);
 const entry={times85:s.times85||[],id:Date.now(),mode:data.mode,style:s.style,ids:s.list.map(q=>q.id),attempted:Math.min(s.i+1,s.list.length),date:dayKey(),name:s.name||(topicFilter===-1?'Mixed topics':topics()[topicFilter]),answers:s.answers};
 s.list.forEach((q,i)=>{if(q.personal85){if(i<entry.attempted)data.seen[q.id]=1;return}if(q.key||s.style==='pressure'&&i%2||i>=entry.attempted)return;const text=voice41.take(s,i)?.words?.trim()||s.answers[i]||'';const r=reviewText42(text,q.a,q.q,q.mode,q.t===5);mark57(q,r);log49(q,r.total,mistake49(r),'mock')});
 data.mocks.unshift(entry);save();session=null;refreshBehind();reviewMock(entry,expired,s);
}
function reviewMock(m,expired=false,owner=null){
 show(modalHead(expired?'Time’s up · Review':'Interview review')+(owner?basic85(owner,m):group60(entry85('turn85','Replay interview','m-'+m.id)))+mock64(m,owner)+'<p class="hint">'+html(m.name)+' · Compare each response with its guide and rate your recall.</p>'+m.ids.map((id,i)=>{
  const base=byId(id),pair=m.style==='pressure';
  const q=pair&&i%2?pressureQuestion(base):base;
  const reached=m.attempted==null||i<m.attempted;
  const grade=(!pair||i%2)&&reached?'<div class="actions">'+action('mockRate','Review again','btn secondary small',id+'|review','aria-pressed="'+(data.scores[id]==='review')+'"')+action('mockRate',pair?'Covered both':'Got it','btn secondary small',id+'|got','aria-pressed="'+(data.scores[id]==='got')+'"')+'</div>':'';
  const guide=q.a+(['debug','coding'].includes(m.style)?' '+cases[q.id][4]:'');
  return '<section class="review-item"><h3>'+html(q.q)+'</h3>'+voice41.replay(owner,i)+'<b>Your answer</b><p class="written">'+html(m.answers[i]||(reached?'No written response.':'Time ended before this question.'))+'</p><details><summary>Answer guide &amp; feedback</summary><p>'+html(guide)+'</p>'+inline42(owner,i,m.answers[i],guide,q.q,q.t===5,m.style==="pressure"&&i%2?previous52(owner,i,m.answers[i-1]):null)+answerGuide(base)+grade+drillButton(base,true)+'</details></section>';
 }).join('')+action('close','Done','btn primary'));
}
function refreshBehind(){
 updateCounts();
 if(page==='bank'||page==='saved')$('#page').innerHTML=catalog();
 else if(page!=='cards')$('#page').innerHTML=({home,ready:readyPage40,coach:coachPage,lab:labPage,debug:casePage,code:codePage,defense:defensePage,projects:projectPage,mock:mockPage,settings:settingsPage,progress:progressPage,notes:notesPage,plan:planner})[page]();
}
function flashPage(){
 if(!cardDeck.length)resetCards();
 const q=cardDeck[cardAt];
 return heading('Flashcards','Recall the answer before flipping each card.')+'<div class="filters">'+topicSelect()+subSelector(true)+action('shuffle',icon('shuffle',17)+'Shuffle','btn secondary')+'</div>'+
 (!q?empty('Deck complete','You reviewed '+many(cardDeck.length,'card')+'.','cards','Practice again'):
 '<div class="flash-wrap"><div class="panel-top"><span>'+html(q.sub)+' · '+(cardAt+1)+' / '+cardDeck.length+'</span>'+marked(q)+'</div>'+
 action('flip',topicTile(q.t,28)+'<span class="overline">'+(flipped?'Answer guide':'Question')+'</span><span class="flash-copy">'+html(flipped?q.a:q.q)+'</span><small>'+icon('reset',16)+' Flip card</small>','card flash '+(flipped?'back':''))+
 (flipped?feedback64('Self-review','Flashcard','Compare your recall with the guide. Mark a gap for review or defend it in a drill.'):'')+
 '<div class="actions center">'+(flipped?action('cardRate','Review again','btn secondary','review')+action('cardRate','Got it','btn primary','got')+drillButton(q,true):action('flip','Show answer','btn primary'))+'</div></div>');
}
function resetCards(){cardDeck=jobRows().filter(q=>!q.key&&(topicFilter<0||q.t===topicFilter)&&(!areaFilter||questionGroup(q)===areaFilter));cardAt=0;flipped=false;}
function progressPage(){
 const qs=bank(),got=qs.filter(q=>data.scores[q.id]==='got').length,review=qs.filter(q=>data.scores[q.id]==='review').length;
 return heading('My progress','Your latest ratings for the '+roles[data.mode]+' track.')+dash85()+group60(button100('notebook','Mistake notebook')+button100('confidence','Confidence check')+button100('certificate','Readiness certificate')+button60('nav61','Readiness','ready')+button60('nav61','Weak areas','weakness')+button60('menu57','Interview memory'))+(libraryView?'':panelHistory35())+deskShortcuts(true)+pvProgress()+readiness()+deepHistory()+drillSummary()+'<div class="section-heading"><h2>Quick practice &amp; mixed interviews</h2></div>'+
 '<div class="stats">'+[['Quick recall',got+' / '+qs.length],['To review',review],['Mock interviews',data.mocks.filter(m=>m.mode===data.mode).length],['Practice days',Object.keys(data.days).filter(k=>k.startsWith(data.mode+'_')).length]].map(([l,n])=>'<div class="card"><span>'+l+'</span><strong>'+n+'</strong></div>').join('')+'</div>'+
 '<section class="card padded"><h2>Quick recall by topic</h2>'+topics().map((name,i)=>{
  const a=qs.filter(q=>q.t===i),n=a.filter(q=>data.scores[q.id]==='got').length;
  return '<div class="meter"><div>'+name+'<b>'+n+' / '+a.length+'</b></div><progress max="'+a.length+'" value="'+n+'"></progress></div>';
 }).join('')+action(review?'reviewSet':'go',review?'Practice review set':'Browse questions','btn primary','bank')+'</section>';
}
function planner(){
 const items=data.plans.filter(x=>x.mode===data.mode).sort((a,b)=>a.date.localeCompare(b.date));
 return heading('Practice planner','Schedule a practice set for the '+roles[data.mode]+' track.')+goalStrip85()+'<div class="coach-entry">'+entry49()+weekly62()+'</div>'+
 '<form class="card padded" id="planForm"><h2>Add a study session</h2><div class="filters"><label>Topic'+topicSelect()+'</label><label>Date'+dateField()+'</label><button class="btn primary">'+icon('plus',18)+'Add session</button></div></form>'+
 (items.length?'<div class="section-heading"><h2>Study sessions</h2></div><div class="line-list card">'+items.map(x=>'<div class="row plan-row"><label><input type="checkbox" data-plan="'+x.id+'" '+(x.done?'checked':'')+'><span class="'+(x.done?'done':'')+'">'+(topics()[x.t]||'Mixed topics')+'<small>'+displayDay(x.date)+' · '+html(role49(x.job??-1))+' · 5 questions</small></span></label>'+action('runPlan','Practice','btn secondary small',x.id)+ib('deletePlan','trash','Remove session',x.id)+'</div>').join('')+'</div>':'');
}
function notesPage(){
 const notes=data.notes.filter(x=>x.mode===data.mode);
 return heading('Notes','Personal notes for your '+roles[data.mode]+' interviews.')+group60(entry85('answers85','My answers')+entry85('mine85','My questions'))+
 action('editNote',icon('plus',18)+'New note','btn primary')+'<div class="notes-grid">'+notes.map(x=>'<div class="card note"><div class="panel-top"><small>'+displayDay(x.date)+'</small>'+ib('deleteNote','trash','Delete note',x.id)+'</div>'+action('editNote','<h3>'+html(x.title)+'</h3><p class="written">'+html(x.body)+'</p>','bare',x.id)+(x.qid&&byId(x.qid)?entry85('work85','Open question',x.qid):'')+'</div>').join('')+'</div>'+
 (!notes.length?'<p class="hint">Capture a debugging story, an answer outline, or a question for your mentor.</p>':'');
}
function editNote(id){
 const x=data.notes.find(n=>n.id==id);editId=x?.id;
 show(modalHead(x?'Edit note':'New note')+'<form id="noteForm"><label>Title<input id="noteTitle" required maxlength="140" pattern=".*\\S.*" value="'+html(x?.title)+'"></label><label>Notes<textarea id="noteBody" rows="7" required maxlength="20000" placeholder="Write your notes here...">'+html(x?.body)+'</textarea></label><button class="btn primary">Save note</button></form>');
 $('#noteTitle').focus();
}

// Appearance controls.
const colors={Blue:'#377cf3',Green:'#18bb80',Violet:'#925ff4',Teal:'#11b7b0',Orange:'#f69a14',Pink:'#ed477f',Gray:'#898b9d',White:'#ffffff'};
const effects={cursor:'Cursor glow',lighting:'Card lighting',glass:'Glass reflections',magnetic:'Magnetic buttons',ripple:'Click ripples',liquid:'Liquid sidebar',illumination:'Background illumination',processor:'Processor animation'};
function segment(title,k,values){
 return '<div class="setting"><h3>'+title+'</h3><div role="group" aria-label="'+title+'" class="segment">'+values.map(v=>action('setting',v,cfg[k]===v?'active':'',k+'|'+v,'aria-pressed="'+(cfg[k]===v)+'"')).join('')+'</div></div>';
}
function palette(k){
 const btn=k==='button',value=btn&&cfg.match?cfg.accent:cfg[k];
 const name=Object.keys(colors).find(c=>colors[c].toLowerCase()===value.toLowerCase());
 return '<div class="setting swatches"><h3>'+(btn?'Button':'Accent')+' color <span>'+(btn?value.toUpperCase():name||value.toUpperCase())+'</span></h3><div class="color-row">'+
 Object.entries(colors).filter(([n])=>btn||n!=='White').map(([n,c])=>action('setting',name===n?icon('check',19):'','swatch '+(name===n?'chosen':''),k+'|'+c,'title="'+n+'" aria-label="'+n+' '+k+' color" aria-pressed="'+(name===n)+'" style="background:'+c+';color:'+onDark(c)+'"')).join('')+
 '<label class="custom '+(!name?'chosen':'')+'">'+icon('palette',18)+'Custom<input type="color" value="'+value+'" data-color="'+k+'" aria-label="Custom '+k+' color"></label></div>'+
 (btn?action('switch',(cfg.match?icon('check',15):'')+'Match theme','bare match','match','aria-pressed="'+cfg.match+'"'):'')+'</div>';
}
function effectSwitch([k,label]){
 const paused=pausedByGlow(k);
 return action('switch',label+'<span class="track"></span>','switch',k,
   'role="switch" aria-checked="'+(!paused&&cfg[k])+'"'+(paused?' disabled aria-describedby="glow-help"':''));
}
function settingsPage(){
 if(typeof queueMicrotask==="function")queueMicrotask(recovery67);
 return heading('Workspace settings','Customize how your interview workspace looks and feels.')+
 '<section class="card preferences"><h2>'+icon('palette',22)+'Appearance</h2><div class="settings-grid">'+
 segment('Appearance mode','theme',['Dark','Light','System'])+segment('Motion','motion',['Minimal','Balanced','Expressive'])+
 palette('accent')+palette('button')+segment('Dark background','background',['Black','Charcoal'])+
 '<div class="setting"><h3>Button preview</h3>'+action('dailyPractice','Start practice','btn primary preview')+'</div></div>'+
 '<p class="fine">Applies across the hub on this device. Topic icons and illustrations keep their own colors.</p><hr><h2 class="subhead">Visual effects</h2>'+
 '<div class="switch-grid">'+Object.entries(effects).map(effectSwitch).join('')+'</div>'+
 '<div class="settings-grid">'+segment('Glow intensity','glow',Object.keys(glowLevels))+segment('Performance','performance',['Automatic','Full','Eco'])+'</div>'+
 '<p class="fine" id="glow-help">Off pauses all glow, including card lighting, background illumination and processor animation. Turn Cursor glow back on to restore your last level.</p>'+
 '<p class="fine motion-help">Balanced softens the bounce. Eco limits effects. Minimal and your device’s reduced motion setting stop animations.</p>'+
 action('defaults',icon('reset',16)+'Restore appearance defaults','text-btn')+'</section>'+cloudCard85()+group60(button100('profile','My profile & data')+button100('feedback','Report an issue')+adminLink100())+backupCard67();
}
function changeSetting(k,value){
 if(k==='cursor'||k==='glow'){
    setGlow(k==='glow'?value:value?(cfg.lastGlow||defaults.lastGlow):'Off');
    save();theme();
    // Reflect both controls immediately, without discarding individual effect choices.
    for(const el of $$('.switch')){
      const name=el.dataset.v;
      el.disabled=pausedByGlow(name);
      el.setAttribute('aria-checked',String(!el.disabled&&cfg[name]));
      if(el.disabled)el.setAttribute('aria-describedby','glow-help');else el.removeAttribute('aria-describedby');
    }
    const group=$('.segment[aria-label="Glow intensity"]');
    group.querySelector('.glider')?.remove();
    for(const el of group.querySelectorAll('button')){
      const active=el.dataset.v==='glow|'+cfg.glow;
      el.classList.toggle('active',active);
      el.setAttribute('aria-pressed',String(active));
    }
    return;
 }
 if(Object.hasOwn(effects,k)){
    cfg[k]=value;save();theme();
    const option=$('.switch[data-v="'+k+'"]');
    if(option)option.setAttribute('aria-checked',String(value));
    return;
 }
 cfg[k]=value;if(k==='button')cfg.match=false;save();theme();toolbar();
 if(page==='settings'){
   const el=document.activeElement,selector=el?.dataset.do?'[data-do="'+el.dataset.do+'"][data-v="'+el.dataset.v+'"]':'';
   $('#page').innerHTML=settingsPage();if(selector)$('#page').querySelector(selector)?.focus({preventScroll:true});
 }
}
function practiceSet(t,count=5,job=jobIndex()){
 const list=jobRows(job).filter(q=>!q.key&&(t<0||q.t===t));
 const rank=q=>data.scores[q.id]==='got'?2:data.scores[q.id]==='review'?0:1;
 list.sort((a,b)=>rank(a)-rank(b));
 if(t<0)return practicePicks(list,count);
 return list.slice(0,count);
}
function confirmDelete(list,v,noun){
 show(modalHead('Delete '+noun+'?')+'<p>This will remove the saved '+noun+' from this browser.</p><div class="actions end">'+action('close','Cancel','btn secondary')+action('remove','Delete','btn primary',list+'|'+v)+'</div>');
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||!ready86)return;
 if(el.dataset.do?.endsWith('100')){dispatch100(el).catch(e=>{console.error(e?.code||'Practice action unavailable');toast('This action could not finish. Please retry.')} );return}
 if(el.dataset.do?.endsWith('86')){accountAction86(el.dataset.do);return}
 const v=el.dataset.v||'',n=Number(v),[a,b]=v.split('|');
 const slideFrom=springs.measure(el);
 handleDrillAction(el);browserAction(el);interviewAction(el);studioAction(el);coachActionHandler(el);fieldAction(el);practiceAction(el);workshopAction(el);companyAction(el);panelAction35(el);hubAction40(el);panelAction41(el);action42(el);action43(el);follow50(el);actions60(el);handle61(el);handle63(el);feedbackAction64(el);actions75(el);actions85(el);
 switch(el.dataset.do){
  case 'go':if(v==='ready')hubTab40=0;if(v==='coach')coachView=0;go(v);break;
  case 'drawer':drawer(true);break;
  case 'menu':
    if(document.body.classList.contains('open'))drawer(false);
    else if(mobile.matches)drawer(true);
    else {
      data.collapsed=!data.collapsed;save();syncSidebar();
      $('.side-toggle').focus({preventScroll:true});
    }
    break;
  case 'mode':if(data.mode!==n||libraryView)changeTrack(n,false);break;
  case 'careerScope':changeTrack(data.mode,!!n);break;
  case 'trackTest':recordTrackTest(n);break;
  case 'theme':changeSetting('theme',root.dataset.theme==='dark'?'Light':'Dark');break;
  case 'search':openSearch();break;
  case 'topic':go('bank',n);if(jobIndex()>=0){focusBank35=true;$('#page').innerHTML=catalog()}break;
  case 'close':closeModal();break;
  case 'save':{
    const was=data.saved.includes(v);
    if(was)data.saved=data.saved.filter(id=>id!==v);else data.saved.push(v);
    save();$$('.save[data-v="'+v+'"]').forEach(btn=>btn.outerHTML=marked(byId(v)));
    if(page==='saved')refreshBehind();else updateCounts();toast(was?'Bookmark removed':'Question bookmarked');break;
  }
  case 'answer':{
    const q=dayQuiz();data.daily[data.mode+dayKey()]=n;
    record(q,q.choices[n]===q.key?'got':'review');$('#daily').innerHTML=quiz(q);break;
  }
  case 'dailyPractice':start(practiceSet(0));break;
  case 'practiceList':start(practicePicks(filtered()));break;
  case 'question':start([byId(v)]);break;
  case 'reveal':session.shown=true;drawSession();break;
  case 'pick':session.answers[session.i]=session.list[session.i].choices[n];session.shown=true;drawSession();break;
  case 'rate':{
    record(session.list[session.i],v);session.ratings.push(v);session.shown=false;
    if(++session.i<session.list.length)drawSession();else finishPractice();break;
  }
  case 'redo':start(session.list.filter((_,i)=>session.ratings[i]==='review'));break;
  case 'reviewSet':start(bank().filter(q=>data.scores[q.id]==='review'));break;
  case 'startMock':{
    const count=Number($('#length').value);
    const picks=mixedRows35(count);
    const focus=topicFilter===-1?'Mixed topics':topics()[topicFilter];
    const name=jobIndex()<0?focus:targetJobs[jobIndex()].name+' · '+focus;
    start(picks,'Mock interview',Number($('#duration').value),{name});break;
  }
  case 'nextMock':nextMock();break;
  case 'pastMock':reviewMock(data.mocks.find(x=>x.id===n));break;
  case 'removeMock':confirmDelete('mocks',v,'interview');break;
  case 'mockRate':record(byId(a),b);refreshBehind();el.parentElement.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',btn===el));break;
  case 'shuffle':resetCards();cardDeck=shuffled(cardDeck);$('#page').innerHTML=flashPage();break;
  case 'flip':markSeen(cardDeck[cardAt]);flipped=!flipped;$('#page').innerHTML=flashPage();$('.flash').focus({preventScroll:true});break;
  case 'cardRate':record(cardDeck[cardAt++],v);flipped=false;$('#page').innerHTML=flashPage();break;
  case 'editNote':editNote(v);break;
  case 'deleteNote':confirmDelete('notes',v,'note');break;
  case 'deletePlan':confirmDelete('plans',v,'session');break;
  case 'remove':data[a]=data[a].filter(x=>x.id!==Number(b));save();closeModal();refreshBehind();break;
  case 'runPlan':{const item=data.plans.find(x=>x.id===n);start(practiceSet(item.t,5,item.job??-1));break}
  case 'setting':changeSetting(a,b);break;
  case 'switch':changeSetting(v,!cfg[v]);break;
  case 'export67':prepare67('save');break;
  case 'import67':$('#archive67').click();break;
  case 'undo67':prepare67('undo');break;
  case 'apply67':apply67();break;
  case 'mic69':device69();break;
  case 'defaults':cfg=data.settings={...defaults};save();render();toast('Appearance defaults restored');break;
 }
 springs.after(el,slideFrom);
});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='planForm'){
   const id=Date.now();
   data.plans.push({mode:data.mode,job:jobIndex(),id,date:$('#planDate').value,done:false,t:topicFilter});save();refreshBehind();
   springs.enter($('[data-plan="'+id+'"]')?.closest('.row'));
 }else if(e.target.id==='noteForm'){
   const x={...data.notes.find(n=>n.id===editId),id:editId||Date.now(),mode:data.mode,title:$('#noteTitle').value.trim(),body:$('#noteBody').value,date:dayKey()};
   data.notes=[x,...data.notes.filter(y=>y.id!==editId)];save();closeModal();refreshBehind();
   springs.enter($('.notes-grid .note'));
 }
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.color)changeSetting(el.dataset.color,el.value);
 if(['topicFilter','areaFilter','statusFilter','formatFilter'].includes(el.id)){
  if(el.id==='topicFilter'){
   topicFilter=Number(el.value);areaFilter='';
   if(formatFilter==='silicon'&&![2,6].includes(topicFilter)){formatFilter='';$('#page').innerHTML=catalog();return;}
   if($('#areaFilter'))$('#areaFilter').outerHTML=subSelector(page==='cards');
  }
  if(el.id==='areaFilter')areaFilter=el.value;
  if(el.id==='statusFilter')statusFilter=el.value;
  if(el.id==='formatFilter')formatFilter=el.value;
  if(page==='cards'){resetCards();$('#page').innerHTML=flashPage();}
  refillBank();
 }
 if(el.dataset.plan){data.plans.find(x=>x.id===Number(el.dataset.plan)).done=el.checked;save();refreshBehind();}
 springs.changed(el);
});
document.addEventListener('input',e=>{
 if(e.target.id==='filter'){filter=e.target.value;refillBank();}
 if(e.target.id==='globalSearch')updateSearch63();
 if(e.target.id==='response'&&session)session.answers[session.i]=e.target.value;
});
document.addEventListener('keydown',e=>{
 if(!ready86)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal.open){if(document.body.classList.contains('open'))drawer(false);openSearch();}}
 if(e.key==='Escape'&&document.body.classList.contains('open'))drawer(false);
 if(e.target.id==='globalSearch')keys63(e);
});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
for(const media of [systemLight,limited,mobile])media.addEventListener('change',()=>{if(!ready86)return;if(media===mobile)document.body.classList.remove('open');theme();shell();});

// The highlight follows the pointer between items. Overshoot and settle on each crossing.
let lastNav;
function hoverNav(link){
 if(!link){leaveNav();return;}
 if(link===lastNav)return;
 const previous=lastNav;
 previous?.classList.remove('tracking');
 lastNav=link;
 link.classList.add('tracking');
 if(root.dataset.motion==='Minimal')return;
 const pill=$('#liquid');
 if(activeFX('liquid')){
  pill.className=items61(link.dataset.v)[2];
  // Follow the resting position in panel coordinates, even during a spring.
  const y=link.offsetTop-(link.closest('nav')?.scrollTop||0);
  pill.style.transitionProperty=previous?'transform,opacity':'opacity';
  pill.style.transitionTimingFunction=previous&&Math.abs(link.offsetTop-previous.offsetTop)>150?'var(--settle),ease':'';
  pill.style.width=link.offsetWidth+'px';pill.style.left=link.offsetLeft+'px';
  pill.style.height=link.offsetHeight+'px';pill.style.opacity=1;
  pill.style.transform='translateY('+y+'px)';
 }
 springs.nav(link);
}
function leaveNav(){lastNav?.classList.remove('tracking');lastNav=null;const l=$('#liquid');if(l)l.style.opacity=0;}
side.addEventListener('pointerover',e=>{
 const item=e.target.closest('.nav-link');
 if(item||!e.target.closest('nav'))hoverNav(item);
});
// On touch screens a slide previews each item. Leave scroll gestures available on short displays.
let sliding=null;
side.addEventListener('pointerdown',e=>{
 const link=e.target.closest('.nav-link');
 if(!link||e.pointerType!=='touch')return;
 sliding={y:e.clientY,moved:false};hoverNav(link);
});
side.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'||!sliding)return;
 if(Math.abs(e.clientY-sliding.y)>9)sliding.moved=true;
 hoverNav(document.elementFromPoint(e.clientX,e.clientY)?.closest('.nav-link'));
});
side.addEventListener('click',e=>{
 if(sliding?.moved&&e.pointerType==='touch')e.stopPropagation();
 sliding=null;
},true);
side.addEventListener('pointerleave',leaveNav);
window.addEventListener('resize',leaveNav,{passive:true});
side.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leaveNav();});
side.addEventListener('pointercancel',()=>{sliding=null;leaveNav();});
side.addEventListener('scroll',leaveNav,true);
side.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hoverNav(e.target.closest('.nav-link'));});
side.addEventListener('focusout',leaveNav);
let magnet=null;
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 if(activeFX('cursor')){
   const cur=$('#cursor'),link=e.target.closest('.nav-link');
   const tint=link?'nav-glow '+items61(link.dataset.v)[2]:'';
   if(cur.className!==tint)cur.className=tint;
   cur.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';cur.style.opacity=1;
 }
 const btn=e.target.closest('.btn:not(:disabled),.tool');
 if(magnet&&(btn!==magnet||!activeFX('magnetic'))){magnet.style.translate='';magnet=null;}
 if(btn&&activeFX('magnetic')){
  const r=btn.getBoundingClientRect();magnet=btn;
  btn.style.translate=((e.clientX-r.left-r.width/2)*.055)+'px '+((e.clientY-r.top-r.height/2)*.13)+'px';
 }
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{$('#cursor').style.opacity=0;});
document.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('button');
 if(!activeFX('ripple')||!btn||btn.disabled||btn.id==='shade')return;
 const r=btn.getBoundingClientRect(),dot=document.createElement('i');
 dot.className='ripple-dot';dot.style.left=e.clientX-r.left+'px';dot.style.top=e.clientY-r.top+'px';
 btn.append(dot);dot.addEventListener('animationend',()=>dot.remove(),{once:true});setTimeout(()=>dot.remove(),700);
});
render();
