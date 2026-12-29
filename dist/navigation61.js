'use strict';
// Tools that open dialogs keep the current workspace and its scroll position.
const groups61=[
 ['Home',['home','today']],
 ['Practice',['bank','cards','code','lab','decks','debug','projects']],
 ['Interviews',['mock','companies','coach','defense','voice','simulation']],
 ['Intelligence',['ready','memory','weakness','progress']],
 ['Personal',['plan','saved','notes','settings']]
];
const shortcuts61={
 today:['Today’s practice','calendar','mint'],decks:['Rule decks','layers','periwinkle'],
 companies:['Company mocks','case','blue'],voice:['Voice practice','wave','cyan'],
 simulation:['Recruitment simulation','people','purple'],memory:['Interview memory','spark','peach'],
 weakness:['Weak areas','bolt','orange']
};
const items61=id=>nav[id]||shortcuts61[id];
const group61=id=>groups61.find(([,ids])=>ids.includes(id))?.[0]||'Home';
const active61=()=>page==='coach'&&coachView===2?'companies':page==='ready'&&hubTab40===6?'weakness':page;
function navigation61(){
 return groups61.map(([title,ids],i)=>{
  const open=ids.includes(active61())||!data.closed61?.includes(i);
  return '<section class="nav-group" aria-label="'+title+'">'+action('section61','<span>'+title+'</span>'+icon('down',14),'section61',i,'aria-expanded="'+open+'" aria-controls="links61-'+i+'"')+
   '<div class="links61" id="links61-'+i+'">'+ids.map(menuItem).join('')+'</div></section>';
 }).join('');
}
function highlight61(){
 const id=active61();
 for(const link of side.querySelectorAll('.nav-link')){
  const selected=link.dataset.v===id;
  link.classList.toggle('selected',selected);
  if(selected){
   link.setAttribute('aria-current','page');
   const toggle=link.closest('.nav-group')?.querySelector('.section61');
   toggle?.setAttribute('aria-expanded','true');
   const list=link.closest('nav');
   if(list&&list.clientHeight){
    const bounds=list.getBoundingClientRect(),row=link.getBoundingClientRect();
    if(row.bottom>bounds.bottom)list.scrollTop+=row.bottom-bounds.bottom+8;
    else if(row.top<bounds.top)list.scrollTop-=bounds.top-row.top+38;
   }
  }else link.removeAttribute('aria-current');
 }
}
function section61(el){
 const i=+el.dataset.v,hidden=new Set(data.closed61||[]);
 const open=el.getAttribute('aria-expanded')!=='true';
 el.setAttribute('aria-expanded',String(open));
 if(open)hidden.delete(i);else hidden.add(i);
 data.closed61=[...hidden];leaveNav();save();
}
function launch61(id){
 if(!items61(id))return;
 if(document.body.classList.contains('open'))drawer(false);
 if(nav[id]){
  if(id==='ready')hubTab40=0;
  if(id==='coach')coachView=0;
  go(id);return;
 }
 switch(id){
 case 'today':plan49();break;
 case 'decks':menu56();break;
 case 'companies':libraryView=false;coachView=2;go('coach');break;
 case 'voice':voiceHub61();break;
 case 'simulation':menu50();break;
 case 'memory':menu57();break;
 case 'weakness':hubTab40=6;go('ready');break;
 }
}
function voiceHub61(){
 modal60('Voice practice',bar60('Speaking & delivery','mint')+
 strip60('mic69','Microphone check','Test recording and playback on this device','mic','purple')+
 strip60('vStart','Voice interview','Record, defend and replay a decision','mic','mint')+
 strip60('voice54','Voice coaching','Compare two takes and review technical English','wave','blue')+
 strip60('hHub','Personal rehearsal','Rehearse a project in five turns','case','orange',3)+
 group60(voice41.libraryButton()+foot60()));
}
function target61(){
 return '<div class="target61" title="'+html('Target role · '+role49())+'">'+icon('case',16)+jobPicker()+'</div>';
}
function applyJob61(i){
 if(!targetJobs[i]&&i!==-1)return;
 data.job35=i;
 if(['bank','mock','cards','plan'].includes(page)){
  focusBank35=i>=0;topicFilter=-1;areaFilter='';filter='';formatFilter='';statusFilter='All';resultPage=0;
  if(page==='cards')cardDeck=[];
 }
 save();
 const picker=$('#job35');
 if(picker){
  if(picker.closest?.('.target61'))picker.closest('.target61').title='Target role · '+role49();
  if(String(i)!==picker.value)picker.outerHTML=jobPicker();
 }
 if(side.querySelectorAll)updateCounts();
 // Do not discard a code buffer, a speaking draft or a running timer for a change of job.
 if(['home','bank','mock','plan','coach','ready','progress','cards'].includes(page)){
  if(page==='cards')$('#page').innerHTML=flashPage();
  else if(!(page==='ready'&&hubTab40===3))refreshBehind();
 }
 if(!modal.open)$('#job35')?.focus({preventScroll:true});
}
function handle61(el){
 switch(el.dataset.do){
  case 'section61':section61(el);break;
  case 'nav61':launch61(el.dataset.v);break;
  case 'scope61':focusBank35=!focusBank35;areaFilter='';topicFilter=-1;resultPage=0;$('#page').innerHTML=catalog();break;
 }
}

