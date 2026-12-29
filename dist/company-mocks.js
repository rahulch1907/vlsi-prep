'use strict';
// Fictional cases, scenario calculations and curated bank selections. No network or account needed.
const firmSectors={
 eda:['EDA & verification','Rule decks|Calibre Pegasus and ICV|EDA integration|Regression|SVRF|ICV RS|PVL|Python|LVS|DRC'],
 fab:['Foundries & process','PDK development|PDK qualification|PDK architecture|Density and DFM|Layer maps|Technology files|Device extraction|DRC|Model libraries'],
 compute:['Processors & systems','IR drop|Electromigration|Floorplanning|Hierarchical verification|PEX|Regression|ERC|Python|Corners and temperature'],
 ip:['IP & FPGA','Hierarchical verification|Kit integration|ERC|Floorplanning|Regression|LVS|Tcl|Model libraries'],
 analog:['Analog & sensors','Matching|Small signal|Noise and mismatch|Common centroid and orientation|Substrate and isolation|Layout parasitics|SPICE model validation|PEX'],
 power:['Power devices','Reliability|IR drop|Electromigration|Junctions and passives|MOS operation|Corners and temperature|ERC|SPICE model validation'],
 rf:['RF & connectivity','Shielding|Small signal|Capacitance|Noise and mismatch|Substrate and isolation|PEX|Layout parasitics|Matching'],
 embedded:['Embedded & automotive','ERC|Reliability|Regression|Corners and temperature|Python|Kit integration|IR drop|Qualification'],
 memory:['Memory & storage','Capacitance|Short-channel effects|Noise and mismatch|Reliability|IR drop|MOS operation|Regression|Hierarchical verification'],
 equipment:['Fab equipment & materials','Density and DFM|Technology files|Layer maps|Qualification|Regression|Python|Device extraction|Release and migration'],
 test:['Test & measurement','Qualification|Regression|Python|SPICE model validation|Corners and temperature|Reliability|Release decisions|Noise and mismatch'],
 package:['Assembly & packaging','IR drop|Electromigration|Reliability|Layer maps|Hierarchical verification|LVS|Layout parasitics|Corners and temperature'],
 design:['Design services','Kit integration|LVS|DRC|PEX|EDA integration|Regression|Python|Tcl|Release decisions']
};
const companyFormats=[...coachFormats,['Extended panel',12,25],['Full interview',20,45]];
const firmUI={query:'',sector:'all',scope:'mixed'};
const customOffset=10000;
const firmList=()=>interviewDirectory.map((p,i)=>({...p,id:i})).concat((data.firmExtras||[]).map((p,i)=>({...p,id:customOffset+i})));
const getFirm=i=>i>=customOffset?data.firmExtras?.[i-customOffset]:interviewDirectory[i];
const firmName=i=>getFirm(i)?.name||'Company practice';
const sectorItems=()=>Object.entries(firmSectors).map(([k,v])=>[k,v[0]]);
const firmText=s=>s.toLowerCase().replace(/[^a-z0-9\u0080-\uffff]/g,'');
function matchingFirms(){
 const parts=firmUI.query.toLowerCase().trim().split(/\s+/).map(firmText);
 return firmList().filter(p=>{
  if(firmUI.sector!=='all'&&firmUI.sector!==p.group)return false;
  const content=[p.name,p.aliases,p.title,p.metric,...firmSectors[p.group]].map(firmText);
  return parts.every(k=>content.some(s=>s.includes(k)));
 }).sort((a,b)=>Number(!!b.custom)-Number(!!a.custom)||Number(!firmText(a.name).startsWith(parts[0]))-Number(!firmText(b.name).startsWith(parts[0])));
}
// Each item can be attempted independently, including a missed item from a longer panel.
function companyCases(id,mode){
 const p=getFirm(id),out=[];
 const add=(k,title,detail,q,a)=>out.push({id:['co32',id,mode,k].join('~'),label:title,detail,q,a});
 if(!p.custom)for(const n of [0,1])add(n,p.title,p.story,p.prompts[4*mode+2*n],p.prompts[4*mode+2*n+1]);
 const {limit:l,units:u,metric:x,population:pop}=p,delta=1+id%3;
 const ctx='The '+x+' limit is '+l+' '+u+' inclusive. A reads '+(l-delta)+', B reads '+l+' and C reads '+(l+delta)+' '+u+'. Each reading has an uncertainty of ±'+delta+' '+u+'. To clear a sample, its entire interval must meet the limit.';
 const interval=[
  [
   ['Which readings meet the nominal limit before uncertainty?','A and B pass nominally. C exceeds the limit by '+delta+' '+u+'.'],
   ['What is the uncertainty interval for B?',(l-delta)+' to '+(l+delta)+' '+u+'. It crosses the upper limit.'],
   ['Which sample can you clear under the stated rule?','Only A. Its upper bound is exactly '+l+' '+u+', which is allowed.'],
   ['Does the reading for C prove the true value is above the limit?','No. Its lower bound touches '+l+' '+u+'. It fails the clearance rule but the true value could equal the limit.']
  ],[
   ['Write the check for '+x+' that includes uncertainty.','Clear only when measured value plus '+delta+' '+u+' is at most '+l+' '+u+'. Reject missing data before comparing.'],
   ['What highest reading could pass without reducing uncertainty?',(l-delta)+' '+u+'. Keep the inclusive boundary in the comparison.'],
   ['Which two integer readings test whether the acceptance boundary is shifted?','Test '+(l-delta)+' and '+(l-delta+1)+' '+u+'. The first must pass and the next must be held.'],
   ['A script clears B. What would you inspect first?','Trace units and the addition of the uncertainty term. Comparing B alone with '+l+' would incorrectly clear it.']
  ],[
   ['Why would a mean-only gate hide a problem with '+x+'?','The mean is '+l+' '+u+' and appears compliant. C exceeds nominal and B also lacks clearance margin. The requirement is per sample.'],
   ['Can halving the uncertainty clear B with the same central value?','No positive uncertainty works for B. It is already at the limit. Verify the measurement chain and require sufficient margin.'],
   ['An extra positive bias of '+delta+' '+u+' was omitted from every upper bound. What changes?','A now reaches '+(l+delta)+' '+u+'. None of the three can clear under the corrected bounds.'],
   ['How would you catch a premature rounding step in this check?','Test '+(l-delta)+' and '+(l-delta+0.1)+' '+u+' at full resolution. Only the exact boundary should clear. Compare raw values to the reported decision.']
  ],[
   ['What can ship if traceability permits independent disposition?','Clear A only for this gate. Hold B and C, trace the affected samples and assign measurement review. Other release checks still apply.'],
   ['Which sample would you prioritize for process investigation and why?','C exceeds even the nominal limit by '+delta+' '+u+'. Confirm measurement integrity and investigate the process. B still needs resolution.'],
   ['The team requests a lot-wide waiver using the mean. How do you respond?','Decline it. The mean of '+l+' '+u+' hides individual exposure. Require traceable dispositions and documented approval for any exception.'],
   ['A retest returns exactly '+(l-delta)+' '+u+' for B. What would allow release?','The new upper bound equals '+l+' '+u+'. Check that the retest is authorized and traceable, reconcile the original reading and verify all remaining gates.']
  ]
 ];
 interval[mode].forEach(([q,a],i)=>add(i+2,'Measurement margin',ctx,q,a));
 const rows=4+id%7,cols=3+id%4,count=rows*cols,dup=1+(id%3);
 const matrix='Qualify '+rows+' '+pop+' under '+cols+' conditions each on revision R2. There are '+count+' passing records. Exactly '+dup+' are extra copies and one other record is from R1. All remaining pairs are distinct, required R2 pairs.';
 const valid=count-dup-1,missing=dup+1;
 const coverage=[
  [
   ['How many distinct R2 results are required?',rows+' × '+cols+' = '+count+'. Each condition needs a result for every item.'],
   ['How many results count toward the gate?',valid+' count after removing '+dup+' duplicates and one stale result.'],
   ['How many required pairs still lack evidence?',missing+' pairs are missing. Their status is unknown, even though every reported row passed.'],
   ['What makes the R1 record unusable?','It covers a different revision. The gate requires a matching R2 result for that pair.']
  ],[
   ['Which fields should identify a coverage record?','Use a stable item ID, condition and revision. Keep attempt IDs for traceability and collapse duplicate pass records only after validation.'],
   ['What would your reconciliation script report?','Report '+valid+' of '+count+' R2 pairs, '+dup+' duplicate records, one stale result and '+missing+' missing pairs by ID.'],
   ['What is the smallest successful recovery run?','Run the '+missing+' absent pairs on the exact R2 configuration and reconcile the resulting key set against the plan.'],
   ['How would you stop a duplicate R1 result from inflating the pass count?','Check revision and expected membership before deduplication. Count only qualifying R2 keys and retain a separate stale-record list.']
  ],[
   ['What negative control would expose a raw row-count comparison?','Remove one required passing row and duplicate another. The total stays '+count+' while unique coverage drops by one.'],
   ['Could all missing pairs belong to one item?','Yes. '+missing+' missing pairs fit within '+cols+' conditions. Inspect the missing keys before assuming independent random losses.'],
   ['If one required condition is added for every item, how many valid results are still needed?',rows+' new pairs plus '+missing+' existing gaps gives '+(rows+missing)+' results. The denominator becomes '+(count+rows)+'.'],
   ['What if two workers emit inconsistent verdicts for a single R2 pair?','Keep the attempt history and flag the conflict for adjudication. A set of passing keys alone would hide the opposing result.']
  ],[
   ['Can you approve the full R2 matrix today?','Hold full qualification. '+valid+' of '+count+' pairs have current evidence. Assign the '+missing+' gaps and set a review time.'],
   ['A lead calls the missing pairs failures. How would you communicate the status?','Separate missing evidence from measured failures. All '+valid+' valid pairs pass and '+missing+' remain unverified.'],
   ['What should the validation owner deliver before reopening the gate?','The complete R2 key set, reconciled duplicates, excluded R1 data and traceable passing results for the '+missing+' missing pairs.'],
   ['The team proposes removing one condition to meet the deadline. What would you require?','Review the risk and which '+pop+' depend on that condition. Any scope change needs recorded approval and an updated plan before recalculating coverage.']
  ]
 ];
 coverage[mode].forEach(([q,a],i)=>add(i+6,'Qualification matrix',matrix,q,a));
 const workers=2+id%5,waves=3+id%4,time=6+id%7,jobs=waves*workers-1,deadline=waves*time;
 const wave=n=>Math.ceil(jobs/n)*time;
 const schedule='A regression for '+pop+' has '+jobs+' independent jobs. Each needs one worker for '+time+' minutes. All '+workers+' workers start free. No setup cost or preemption. The deadline is '+deadline+' minutes.';
 const capacity=[
  [
   ['How much total worker time is required?',jobs+' × '+time+' = '+(jobs*time)+' worker-minutes. Parallelism changes elapsed time.'],
   ['How many waves does a full-speed schedule need?','Round '+jobs+' / '+workers+' up to '+waves+' waves.'],
   ['When will the last job finish at full capacity?',waves+' waves at '+time+' minutes finish at minute '+deadline+', exactly on time.'],
   ['How many workers are idle during the last wave?','One. '+(workers-1)+' jobs remain in that wave.']
  ],[
   ['How would you distribute these jobs deterministically?','Assign each zero-based index modulo '+workers+'. One worker handles '+(waves-1)+' jobs and the rest handle '+waves+' jobs each.'],
   ['One worker is unavailable for the entire run. When will the batch finish?','With '+(workers-1)+' workers the minimum is '+wave(workers-1)+' minutes, missing the deadline by '+(wave(workers-1)-deadline)+' minutes.'],
   ['Can you schedule one extra job known at launch?','Yes. There is one free slot in the last wave. The total would be '+(jobs+1)+' jobs with the same '+deadline+' minute finish.'],
   ['What if two additional jobs arrive at launch?','A further wave is needed, moving completion to minute '+(deadline+time)+'.']
  ],[
   ['Why is total work divided by worker count an optimistic estimate?','The '+jobs+' indivisible jobs leave one slot idle. The bound must be rounded to whole waves, giving '+deadline+' minutes.'],
   ['Does one additional worker shorten the critical completion time?','With '+(workers+1)+' workers completion is '+wave(workers+1)+' minutes. '+(wave(workers+1)<deadline?'It removes at least one wave.':'The final wave still runs.')],
   ['One known job needs twice the normal time. Is the deadline feasible?','Yes. Start it immediately. It fills two consecutive slots on the same worker and consumes the one spare slot. All others fit by minute '+deadline+'.'],
   ['A failure is detected at the end of the last wave. Can the idle slot absorb a retry?','No. The retry depends on a result that arrives at minute '+deadline+'. Earliest completion is minute '+(deadline+time)+'.']
  ],[
   ['What commitment can you make with no overtime?','The ideal plan finishes at minute '+deadline+' with no time margin. Make the commitment conditional on worker availability and escalation for late failures.'],
   ['A competing team requests a worker for the whole window. What do you negotiate?','With one fewer worker the finish moves to minute '+wave(workers-1)+'. Offer the spare last-wave slot or renegotiate the milestone.'],
   ['What budget covers a single retry discovered at the deadline?','Reserve a worker and extend the window by '+time+' minutes. A free earlier slot cannot run a dependent retry before detection.'],
   ['What would you show at the halfway review?','Compare completed job IDs with the expected '+(Math.floor(waves/2)*workers)+' completions by then. Surface blockers, failing jobs and the latest recovery time separately.']
  ]
 ];
 capacity[mode].forEach(([q,a],i)=>add(i+10,'Regression planning',schedule,q,a));
 return out;
}

const firmCache=new Map();
function companyPool(id,mode=data.mode){
 const cacheKey=id+'~'+mode;
 if(firmCache.has(cacheKey))return firmCache.get(cacheKey);
 const p=getFirm(id),cases=companyCases(id,mode);
 const drills=cases.map(c=>c.id);
 if(id<8)drills.push(...[0,1,2].map(k=>'firm~'+id+'~'+k));
 // Walk all specialties first, then deepen each topic. A profile always has the same review IDs.
 function take(subjects,n,seed){
  const available=roleBanks[mode].filter(q=>!q.key);
  const buckets=subjects.map((sub,k)=>{
   const pool=available.filter(q=>q.sub===sub),start=(seed*13+k*7+mode)%pool.length;
   return pool.slice(start).concat(pool.slice(0,start));
  });
  const keys=[];
  for(let layer=0;keys.length<n;layer++){
   const size=keys.length;
   for(const bucket of buckets){
    if(bucket[layer])keys.push(bucket[layer].id);
    if(keys.length===n)break;
   }
   if(keys.length===size)throw Error('Incomplete company pool '+p.name);
  }
  return keys;
 }
 const people=[...new Set(roleBanks[mode].filter(q=>q.t===5&&!q.key).map(q=>q.sub))];
 const soft=take(people,10,id+3);
 const subs=firmSectors[p.group][1].split('|');
 if(id<3)subs.unshift(...subs.splice(subs.indexOf(['ICV RS','PVL','SVRF'][id]),1));
 const tech=take(subs,60-drills.length-soft.length,id);
 const all=[...drills,...tech,...soft];
 const pool={cases,drills,tech,soft,all};
 firmCache.set(cacheKey,pool);return pool;
}
function companyResolve(id){
 const [,i,m]=id.split('~');
 return companyPool(+i,+m).cases.find(c=>c.id===id);
}
const companyScope=(pool,scope=firmUI.scope)=>scope==='mixed'?pool.all:pool[scope];
function companyResults(id){
 const state=coachState();
 state.firmRatings??={};
 if(!state.firmRatings[id]){
  const values=state.firmRatings[id]={};
  // Retain V31 ratings for questions that still belong to this company.
  for(const log of state.logs.slice().reverse())if(log.kind==='firm'&&log.subject===id){
   log.keys.forEach((k,i)=>{if(i<log.reached)values[k]=log.marks[i]?1:-1});
  }
 }
 return state.firmRatings[id];
}
function companyProgress(id,scope='mixed'){
 const keys=companyScope(companyPool(id),scope),ratings=companyResults(id);
 const missed=keys.filter(k=>ratings[k]===-1);
 const covered=keys.filter(k=>ratings[k]===1).length;
 return {missed,covered,total:keys.length,seen:missed.length+covered};
}
function saveCompanyRatings(s){
 const results=companyResults(s.subject);
 s.keys.forEach((key,i)=>{if(i<s.reached)results[key]=s.marks[i]?1:-1});
}
function buildCompany(retry=false){
 const s=coachState(),id=s.firm,pool=companyPool(id),allowed=companyScope(pool);
 const [format,n,mins]=companyFormats[s.format]?.[1]<=allowed.length?companyFormats[s.format]:companyFormats[1],values=companyResults(id);
 const count=Math.min(n,allowed.length),keys=[];
 if(retry){
  keys.push(...companyProgress(id,firmUI.scope).missed.slice(0,n));
  if(!keys.length)return null;
 }else{
  const [lead,follow,...rest]=pool.drills;
  const cases=[lead,follow,...shuffled(rest)],core=shuffled(pool.tech),people=shuffled(pool.soft);
  // Interleave case, technical and behavioral turns. Exhaust unrated questions first.
  const order=[];
  const arrays=[cases,core,cases,core,people,core,core];
  while(cases.length||core.length||people.length)for(const a of arrays)if(a.length)order.push(a.shift());
  const eligible=order.filter(k=>allowed.includes(k));
  for(const rating of [undefined,-1,1]){
   const bucket=eligible.filter(k=>values[k]===rating);
   if(rating===1&&bucket.length>1)keys.push(...shuffled(bucket));else keys.push(...bucket);
  }
  keys.length=count;
 }
 const title=firmName(id)+' · '+(retry?'Review missed':format);
 const minutes=Math.max(2,Math.ceil(mins*keys.length/n));
 return {kind:'firm',subject:id,title,minutes,keys};
}
function firmFilters(){
 return '<div class="firm-filters"><label class="field-search">'+icon('search',18)+'<input type="search" id="firmQuery" aria-label="Search companies" value="'+html(firmUI.query)+'" autocomplete="off" placeholder="Search a company, tool or topic"></label>'+
 selectBox('firmSector',[['all','All sectors'],...sectorItems()],firmUI.sector,'Company sector')+'</div>';
}
function firmButtons(){
 const list=matchingFirms(),id=coachState().firm;
 return '<div class="desk-top firm-result"><small class="desk-caption" role="status">'+list.length+' of '+firmList().length+' companies</small>'+
  (firmUI.query||firmUI.sector!=='all'?action('firmReset','Clear filters','text-btn'):'')+'</div>'+
 (list.length?'<div class="coach-firms profile-grid">'+list.map(p=>action('firmSelect','<b>'+html(p.name)+'</b><small>'+html(firmSectors[p.group][0])+'</small>','coach-firm',p.id,'aria-pressed="'+(p.id===id)+'"')).join('')+'</div>':
 '<p>No match. Clear the filters or add a company to practice by sector.</p>');
}
function alignFirm(){
 const list=matchingFirms(),s=coachState();
 if(!list.length)return false;
 if(!list.some(p=>p.id===s.firm))s.firm=list[0].id;
 return true;
}
function firmSetup(){
 if(!alignFirm())return '<h2>Find another company</h2><p>Try a shorter name or select a different sector. You can also create a practice set for this employer.</p><div class="actions">'+action('firmAdd','Add company','btn primary')+action('firmReset','Show all companies','btn secondary')+'</div>';
 const s=coachState(),id=s.firm,p=getFirm(id),pool=companyPool(id),all=companyProgress(id);
 const {missed,total}=companyProgress(id,firmUI.scope);
 const options=[['mixed','Mixed · 60'],['drills','Case questions · '+pool.drills.length],['tech','Technical · '+pool.tech.length],['soft','Behavioral · '+pool.soft.length]];
 const formats=companyFormats.map(([title,n,min],i)=>[i,title+' · '+n+' questions · '+min+' min']).filter((_,i)=>companyFormats[i][1]<=total);
 const chosen=formats.some(([k])=>k===s.format)?s.format:1;
 const preview=pool.cases[0];
 const background=id<8?'<a class="coach-source" href="'+html(coachContent().companies[id][3])+'" target="_blank" rel="noopener noreferrer">Company background ↗</a>':'';
 if(firmUI.advanced)return firmTabs35(id)+companyBadge100(id)+firmCaseCard(id);
 return firmTabs35(id)+companyBadge100(id)+
 '<div class="firm-meter"><div class="desk-top"><b>'+all.seen+' / 60 practiced</b><small>'+all.covered+' covered · '+all.missed.length+' missed</small></div><progress aria-label="Questions practiced" value="'+all.seen+'" max="60"></progress></div>'+
 '<div class="firm-case"><span class="desk-caption">Sample case</span><h3>'+html(preview.label)+'</h3><p>'+html(preview.detail)+'</p><b class="firm-prompt">'+html(preview.q)+'</b></div>'+
 '<div class="firm-fields"><label class="desk-field">Question mix'+selectBox('firmScope',options,firmUI.scope,'Question mix')+'</label>'+
 '<label class="desk-field">Interview format'+selectBox('firmFormat',formats,chosen,'Interview format')+'</label></div>'+
 '<div class="actions firm-actions">'+action('firmBegin',icon('play',16)+' Start '+companyFormats[chosen][0].toLowerCase(),'btn primary')+
 action('firmReview','Retry missed · '+missed.length,'btn secondary small','',missed.length?'':'disabled')+'</div>'+
 '<div class="desk-top firm-explore">'+action('firmBrowse',icon('book',16)+' Browse questions','text-btn')+background+'</div>';
}
function expandedCompanies(){
 const s=coachState();if(!getFirm(s.firm))s.firm=0;alignFirm();
 return '<div class="coach-split firm-board"><section class="card desk-card firm-left"><div class="desk-top"><h2>Choose a company</h2>'+
 action('firmAdd','+ Add company','text-btn')+'</div>'+firmFilters()+'<div id="firmGrid">'+firmButtons()+'</div></section>'+
 '<section class="card desk-card" id="firmSetup">'+firmSetup()+'</section></div>'+
 '<p class="hint firm-note">Original practice interviews. Company cases use fictional data. Sector drills and question bank topics may overlap across employers. Saved ratings prioritize new questions in your next panel.</p>'+panelHistory35()+coachHistory('firm');
}
function paintCompanyPicker(){
 const target=$('#firmGrid');
 if(!target)return;
 alignFirm();target.innerHTML=firmButtons();paintFirmSetup();
}
function paintFirmSetup(){
 const el=$('#firmSetup');if(!el)return;
 const s=coachState(),n=companyScope(companyPool(s.firm)).length;
 if(!companyFormats[s.format]||companyFormats[s.format][1]>n)s.format=1;
 el.innerHTML=firmSetup();save();
}
function addFirmDialog(){
 show(modalHead('Add a company')+'<p class="hint">Build a 60-question set from a sector and your career level. Custom companies are saved only in this browser.</p>'+
 '<div class="firm-fields"><label class="desk-field">Company name<input id="firmNewName" maxlength="70" value="'+html(firmUI.query.trim().slice(0,70))+'" autocomplete="off"></label>'+
 '<label class="desk-field">Sector'+selectBox('firmNewSector',sectorItems(),firmUI.sector==='all'?'design':firmUI.sector,'New company sector')+'</label></div>'+
 '<p id="firmWarning" role="alert"></p><div class="actions end">'+action('close','Cancel','btn secondary')+action('firmCreate','Add company','btn primary')+'</div>');
}
function createFirm(){
 const name=$('#firmNewName').value.trim(),group=$('#firmNewSector').value;
 if(!firmText(name)||!firmSectors[group]){$('#firmWarning').textContent='Enter a company name and choose a sector.';return}
 const match=firmList().find(p=>firmText(p.name)===firmText(name));
 const extras=data.firmExtras??=[];
 if(!match){
  extras.push({name,group,custom:true,title:'Measurement margin',metric:'validation runtime',limit:40+extras.length%40,units:'s',population:'test configurations',aliases:''});
 }
 coachState().firm=match?match.id:customOffset+extras.length-1;
 if(match)toast('Opened the existing company.');
 firmUI.query=name;firmUI.sector='all';firmUI.scope='mixed';
 save();closeModal();coachOpenTab(2);
}
function browseFirm(){
 const id=coachState().firm,keys=companyScope(companyPool(id)),values=companyResults(id);
 const rows=keys.map((k,i)=>{
  const q=coachResolve(k);
  const status=values[k]===1?'Covered':values[k]===-1?'Missed':'New';
  const prompt=q.q.length>106?q.q.slice(0,103).trimEnd()+'…':q.q;
  return fold((i+1)+' · '+status+' · '+prompt,
   (q.story?callout('Case',q.story):'')+'<h3>'+html(q.q)+'</h3>'+fold('Suggested answer','<p>'+html(q.a)+'</p>')+
   action('firmSingle','Practice this question','btn secondary small',k));
 }).join('');
 show(modalHead(html(firmName(id)))+'<p class="hint">'+roles[data.mode]+' · '+keys.length+' questions. Open an item to check your answer or practice it on a two-minute timer.</p>'+rows,'guide-modal coach-dialog');
}
function companyAction(el){
 const op=el.dataset.do;
 if(!op?.startsWith('firm')||libraryView)return;
 const s=coachState(),v=el.dataset.v;
 switch(op){
  case 'firmSelect':
   s.firm=+v;
   $$('#firmGrid .coach-firm').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
   paintFirmSetup();springs.enter($('#firmSetup'));
   if(matchMedia('(max-width: 900px)').matches)$('#firmSetup').scrollIntoView({block:'start'});
   break;
  case 'firmBegin':case 'firmReview':{
   const cfg=buildCompany(op==='firmReview');if(cfg)coachBegin(cfg);break;
  }
  case 'firmSingle':coachBegin({kind:'firm',subject:s.firm,title:firmName(s.firm)+' · Single question',minutes:2,keys:[v]});break;
  case 'firmBrowse':browseFirm();break;
  case 'firmReset':firmUI.query='';firmUI.sector='all';coachOpenTab(2);break;
  case 'firmAdd':addFirmDialog();break;
  case 'firmCreate':createFirm();break;
 }
}
document.addEventListener('input',e=>{
 if(e.target.id!=='firmQuery')return;
 firmUI.query=e.target.value;paintCompanyPicker();
});
document.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='firmSector'){firmUI.sector=value;paintCompanyPicker()}
 if(id==='firmScope'){firmUI.scope=value;paintFirmSetup()}
 if(id==='firmFormat'){coachState().format=+value;paintFirmSetup()}
});

