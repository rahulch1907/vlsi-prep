'use strict';
// The index is built from stable content IDs. Answers and private notes never leave the browser.
let finder63=null;
const tabs63=['All','Tools','Questions','Coding','Layout','Debug','Interviews','Companies','Personal'];
const decor63=[['grid','purple'],['layers','periwinkle'],['book','blue'],['terminal','jade'],['layout','ice'],['shield','cyan'],['mic','mint'],['case','orange'],['note','yellow']];
const norm63=s=>String(s??'').toLowerCase().replace(/\bruledecks?\b/g,'rule deck').replace(/\b(?:mic|mike)\b/g,'microphone').replace(/\bback[ -]+up\b/g,'backup').replace(/[’']/g,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9µΩΔ+%]+/gi,' ').trim();
const source63=new Map();
function content63(mode,shared=false){
 const key=mode+'_'+shared;
 if(source63.has(key))return source63.get(key);
 const rows=[],c=careerCatalogs[mode]??=buildCatalog(mode);
 function add(group,kind,value,title,subtitle,terms='',role=false){
  if(!title)return;
  rows.push({group,kind,value,mode,shared,title,subtitle,sub:role,head:norm63(title),body:norm63(subtitle+' '+terms)});
 }
 if(!shared){
  for(const q of roleBanks[mode])add(2,'q',q.id,q.q,q.sub+' · '+(q.kind||q.label),q.search,q.sub);
  setLibrary[mode].forEach((s,i)=>add(6,'set68',i,s.name,'Interview set · 5 questions',tracks[mode][s.t]+' set '+(i+1)+' '+s.items.map(q=>q.sub).join(' ')));
  c.decks.forEach(p=>add(6,'deck68',deckId56(p),p.p.title,'Rule-deck interview · '+deckBrand[p.lang],'spec change develop debug defend'));
  exerciseList43.forEach(([title,desc],i)=>add(6,'sc',i,title,'Analog simulation & device physics',desc));
  investigations40.slice(mode*4,mode*4+4).forEach(([title,...rs],i)=>add(5,'investigate',i,title,'Multi-failure investigation',rs.join(' ')));
  incidents55.forEach(([title,desc],i)=>{if(Math.floor(i/3)===mode)add(5,'blind',i,title,'Blind investigation',desc)});
  releases42.forEach(([title,desc],i)=>{if(Math.floor(i/2)===mode)add(5,'release',i,title,'Release incident',desc)});
  algorithms42.forEach((a,i)=>{if(Math.floor(i/4)===mode)add(3,'algo',i,a.title,'Python · Algorithm round',a.pattern+' '+a.brief)});
  contracts40.slice(mode*3,mode*3+3).forEach(([title,,desc],i)=>routes40.forEach((route,j)=>add(4,'port',[i,j],title,'Deck migration · '+routeText40(route),desc)));
  packets41[mode].forEach(([title,sub,story],i)=>add(6,'voice',i,title,'Voice interview · '+sub,story));
  kitAreas.forEach((name,i)=>add(6,'kit',i,name,'PDK lifecycle'));
 }
 for(const t of shared?legacyCode40:c.tasks)add(3,'code',t.index,t.title,(deckBrand[t.lang]||t.lang)+' · '+t.area,[t.brief,t.stage,t.focus,t.probe].join(' '),t.lang);
 for(const i of shared?allCaseIds:caseOrder[mode]){const a=incidents[i];add(5,'case',i,a.title,'Debug case · '+a.sub,a.brief,a.sub)}
 (shared?assignments:careerSets.projects[mode]).forEach((t,i)=>add(6,'project',i,t.title,'Assignment · '+t.area,t.brief));
 (shared?panelBank:careerSets.panels[mode]).forEach((t,i)=>add(6,'defense',i,t.title,'Resume defense',t.tags.join(' ')+' '+t.brief));
 (shared?interviewAssets:careerSets.coach[mode]).speaking.forEach(([k,title,desc],i)=>add(6,'speech',i,title,k+' · Project & English',desc));
 const pages=shared?[...pvLists,[],signoffRounds,visualCases,pairLayouts,compoundCases,deckProjects]:[...c.pv,[],c.single,c.visual,c.pairs,c.faults,c.decks];
 pages.forEach((items,tab)=>items.forEach((r,i)=>{
  const desc=[...pvTabs,'Layout edit','Visual debug','Two-control edit','Multi-fault case','Deck project'][tab];
  const detail=tab===8?deckBrand[r.lang]:r.to?pvRoute(r):r.area;
  add([5,7].includes(tab)?5:4,'layout',[tab,i],(r.p||r).title,desc+(detail?' · '+detail:''),[r.rule,r.brief,r.what,r.facts,r.task?.brief,r.p?.brief].join(' '));
 }));
 source63.set(key,rows);return rows;
}
function local63(modes){
 const rows=[];
 function add(g,kind,value,title,subtitle,words='',mode=null){
  rows.push({group:g,kind,value,title,subtitle,mode,head:norm63(title),body:norm63(subtitle+' '+words)});
 }
 for(const [section,ids] of groups61)for(const id of ids)add(1,'go',id,items61(id)[0],section,keywords68[id]||'');
 for(const [key,title,terms] of [
  ['evidence','Final readiness','score evidence review'],['week','Seven-day plan','my seven day plan weekly preparation schedule build'],
  ['adaptive','Adaptive interview','practice probing follow ups'],['assessment','Role assessment','revision self assessment'],
  ['baseline','Topic check','baseline score'],['analog','Analog simulation & device physics','transient DC AC MOS semiconductor circuits'],
  ['markers','Predict the markers','rule deck layout'],['claims','Interrogate my résumé','claim review resume defense'],
  ['coach','Voice coaching','pronunciation replay speaking technical english'],['bank','All coding exercises','3000 coding desk'],
  ['settings','Appearance settings','dark theme light cursor glow intensity visual effects button accent color dark background glass reflections liquid sidebar performance motion']
 ])add(1,'tool',key,title,'Practice tool',terms);
 for(const [id,[title,terms]] of Object.entries(destinations68))add(1,'route',id,title,'Workspace tool',terms);
 phrases42.forEach(([title,hint,line],i)=>add(6,'phrase68',i,title,'Pronunciation practice',hint+' '+line));
 for(const firm of firmList())add(7,'company',firm.id,firm.name,firmSectors[firm.group][0]+' · Company mocks',[firm.aliases,firm.title,firm.story,...firmSectors[firm.group],firmStage(firm.id).title].join(' '));
 for(const mode of modes){
  for(const q of my85(mode))add(8,'q',q.id,q.q,'My question · '+q.sub,q.search,mode);
  for(const [id,c] of Object.entries(data.personal85?.cards||{})){const q=byId(id);if(c.answer&&q?.mode===mode)add(8,'work85',id,q.q,'Saved answer',c.answer,mode)}
  for(const note of data.notes.filter(n=>n.mode===mode))add(8,'note',note.id,note.title,'Personal note',note.body,mode);
  for(const id of data.saved){const q=byId(id);if(q?.mode===mode)add(8,'q',id,q.q,'Bookmark · '+q.sub,q.search,mode)}
  for(const s of data.plans.filter(x=>x.mode===mode))add(8,'session',s.id,(tracks[mode][s.t]||'Mixed topics')+' · '+displayDay(s.date),'Planner · '+role49(s.job??-1),'practice scheduled session',mode);
 }
 return rows;
}
function load63(f){
 const modes=f.scope==='all'?[data.mode,...[0,1,2,3].filter(m=>m!==data.mode)]:[data.mode];
 const shared=f.scope==='shared';
 f.rows=modes.flatMap(m=>content63(m,shared)).concat(shared?[]:local63(modes));
}
function matches63(f){
 const terms=norm63(f.query).split(' ').filter(Boolean),prefix=terms.join(' '),role=targetJobs[jobIndex()];
 const hits=[];
 for(let i=0;i<f.rows.length;i++){
  const r=f.rows[i];let rank=0;
  if(!terms.length&&!f.tab&&f.scope!=='shared'&&(r.group!==1||r.kind!=='go'))continue;
  if(!terms.every(w=>r.head.includes(w)||r.body.includes(w)))continue;
  for(const term of terms)if(r.head.includes(term))rank+=20;
  if(terms.length)rank+=r.head===prefix?200:r.head.startsWith(prefix)?60:r.head.includes(prefix)?35:0;
  if(r.sub&&role?.topics.includes(r.sub))rank+=8;
  if(r.mode!=null&&r.mode!==data.mode)rank-=10;
  if(r.group===1)rank+=5;
  if(terms.length>1&&r.kind==='route'&&r.body.includes(prefix))rank+=55;
  if(terms.length&&r.kind==='go'&&norm63(keywords68[r.value]).includes(prefix))rank+=33;
  hits.push({i,rank});
 }
 hits.sort((a,b)=>b.rank-a.rank);
 const counts=tabs63.map(()=>0);counts[0]=hits.length;
 for(const x of hits)counts[f.rows[x.i].group]++;
 let list=f.tab?hits.filter(x=>f.rows[x.i].group===f.tab):hits;
 if(!f.tab&&terms.length){
  // Include the strongest match in each collection before the long bank results.
  const seen=new Set(),top=[],tail=[];
  for(const h of list){const group=f.rows[h.i].group;(seen.has(group)?tail:top).push(h);seen.add(group)}
  list=top.concat(tail);
 }
 return {list,counts};
}
function searchResults(){
 const f=finder63,{list,counts}=matches63(f);
 f.cursor=-1;
 const pages=Math.max(1,Math.ceil(list.length/18));
 f.page=Math.min(f.page,pages-1);
 const start=f.page*18,end=Math.min(start+18,list.length);
 const shown=list.slice(start,end);
 const filters=optionStrip('filter63',tabs63.map((t,i)=>[i,t+(i&&counts[i]&&(norm63(f.query)||f.tab||f.scope==='shared')?' · '+counts[i]:'')]),f.tab,'Search categories');
 return filters+'<div class="desk-top results63"><small role="status">'+(!norm63(f.query)&&!f.tab&&f.scope!=='shared'?'Quick access · '+(start+1)+'–'+end+' of '+list.length:list.length===1?'1 result':list.length?(start+1)+'–'+end+' of '+list.length+' results':'No matches')+'</small>'+
 (pages>1?group60(button60('page63','Previous',-1,false,f.page?'':'disabled')+button60('page63','Next',1,false,f.page+1<pages?'':'disabled')):'')+'</div>'+
 (shown.length?'<div class="list63" id="choices63">'+shown.map(({i})=>{
  const r=f.rows[i],suffix=r.shared?'Shared library':r.mode!=null?roles[r.mode]:'';
  const color=r.kind==='go'?items61(r.value).slice(1):decor63[r.group];
  return action('hit63',tile(...color,18)+'<span><b>'+html(r.title)+'</b><small>'+html([r.subtitle,suffix].filter(Boolean).join(' · '))+'</small></span>','hit',i,'id="item63-'+i+'"');
 }).join('')+'</div>':callout('No results in this section','Try fewer words, choose All or switch to All careers.'));
}
function updateSearch63(reset=true){
 const f=finder63;if(!f||!$('#globalSearch'))return;
 f.query=$('#globalSearch').value;
 if(reset)f.page=0;
 $('#hits').innerHTML=searchResults();
 $('#globalSearch').removeAttribute('aria-activedescendant');
}
function openSearch(){
 const f=finder63={scope:'current',query:'',tab:0,page:0,cursor:-1};
 load63(f);
 show(modalHead('Search the hub')+'<div class="search63"><label class="field-search">'+icon('search',18)+'<input type="search" autocomplete="off" id="globalSearch" placeholder="Search cases, questions, code, companies…" aria-label="Search the hub" aria-controls="hits" maxlength="160"></label>'+
 selectBox('scope63',[['current',roles[data.mode]],['all','All careers'],['shared','Shared library']],f.scope,'Search scope')+'</div><div id="hits">'+searchResults()+'</div>','finder finder63');$('#globalSearch').focus();
}
function keys63(e){
 if(!finder63||e.isComposing)return;
 const list=$$('#hits .hit'),f=finder63;
 if(!list.length)return;
 if(e.key==='Enter'){e.preventDefault();list[Math.max(f.cursor,0)]?.click();return}
 if(!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 list[f.cursor]?.classList.remove('focus63');
 f.cursor=f.cursor<0?(e.key==='ArrowDown'?0:list.length-1):(f.cursor+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;
 const hit=list[f.cursor];hit.classList.add('focus63');hit.scrollIntoView({block:'nearest'});e.target.setAttribute('aria-activedescendant',hit.id);
}
function openResult63(r){
 const v=r.value;
 closeModal();
 if(r.mode!=null&&(r.mode!==data.mode||!!r.shared!==libraryView)){
  data.mode=r.mode;libraryView=!!r.shared;save();
  if(!['layout','project','code','case','speech','defense','kit','investigate','port'].includes(r.kind))go('home');
 }
 switch(r.kind){
 case 'go':launch61(v);return;
 case 'route':return destinations68[v][2]();
 case 'set68':
  go('mock');$('#setSelector').innerHTML=setOptions(-2,v);
  $('#setIndex').scrollIntoView({block:'center'});$('#setIndex').focus({preventScroll:true});return;
 case 'deck68':return start56(v);
 case 'phrase68':return repeatPage42(v);
 case 'tool':return ({
  evidence:final60,week:()=>logbook60().plans[jobIndex()]?actions60({dataset:{do:'week60'}}):final60(true),
  adaptive:menu42,assessment:()=>{hubTab40=5;go('ready')},baseline:()=>{hubTab40=7;go('ready')},
  analog:menu43,markers:markerMenu42,claims:menu58,coach:open54,bank:()=>browseCode('',true),settings:()=>go('settings')
 })[v]();
 case 'work85':return notebook85(v);
 case 'q':start([byId(v)]);return;
 case 'code':codeOpen(v);return;
 case 'case':caseOpen(v);return;
 case 'project':projectOpen(v);return;
 case 'defense':panelOpen(v);return;
 case 'voice':startVoice41(v);return;
 case 'blind':start55(v);return;
 case 'sc':open43(v);return;
 case 'algo':editAlgo42(v);return;
 case 'release':openIncident42(v);return;
 case 'investigate':room40().selected=v;hubTab40=1;save();go('ready');return;
 case 'port':Object.assign(ports40(),{which:v[0],route:v[1],method:'port'});hubTab40=2;save();go('ready');return;
 case 'kit':coachState().area=v;coachView=1;save();go('coach');return;
 case 'speech':coachState().speech=v;coachView=3;save();go('coach');return;
 case 'company':
  libraryView=false;firmUI.query='';firmUI.sector='all';coachState().firm=v;coachView=2;save();go('coach');return;
 case 'note':editNote(v);return;
 case 'session':go('plan');$('[data-plan="'+v+'"]')?.scrollIntoView({block:'center'});return;
 case 'layout':{
  const [tab,i]=v,store=pvStore();store.tab=tab;
  if(tab>=6){const {track,rows}=workshopInfo(tab);track.filter=tab===8?rows[i].lang:'All';track.at=i}
  else if(tab>=4){const d=fieldState();d.area='All';d.pos=i}
  else store.pos[tab]=i;
  save();go('lab');return;
 }
 }
}
function handle63(el){
 const op=el.dataset.do;
 if(!finder63||!['hit63','page63','filter63'].includes(op))return;
 const f=finder63,n=+el.dataset.v;
 if(op==='hit63'){const row=f.rows[n];if(row)openResult63(row);return}
 if(op==='filter63')f.tab=n;
 if(op==='page63')f.page=Math.max(0,f.page+n);
 updateSearch63(op!=='page63');modal.scrollTop=0;$('#globalSearch').focus({preventScroll:true});
}
document.addEventListener('change',e=>{
 if(e.target.id!=='scope63'||!finder63)return;
 finder63.scope=e.target.value;load63(finder63);updateSearch63();$('#globalSearch').focus();
});

