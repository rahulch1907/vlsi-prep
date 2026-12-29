'use strict';
// Keep original indices for all links and figures, including tasks opened from the question bank.
// The library uses V30's unmodified storage. New interview attempts live under career31.
let libraryView=false;
const rolePanels=()=>libraryView?panelBank:careerSets.panels[data.mode];
const roleProjects=()=>libraryView?assignments:careerSets.projects[data.mode];
const coachContent=()=>libraryView?interviewAssets:careerSets.coach[data.mode];
const prepPages=['coach','lab','debug','code','defense','projects','progress'];
const careerCatalogs=[];
const caseOrder=[
 // Trace a visible symptom back to a file, measurement or operating condition.
 [0,4,12,21,22,31,33,34,36,38,43,45,52,54,57,63,67,70,72,77,83,87,91,94,96,99,102,105,117,118,121,125,126,129,130,132,138,145],
 // Reproduce the fault, implement a correction, and rerun the failing path.
 [1,3,5,7,8,13,14,27,30,35,40,41,47,50,53,55,61,65,69,74,76,81,84,90,93,98,101,106,111,119,120,123,127,128,131,135,139,147],
 // Isolate correlated faults, compare hypotheses and design discriminating tests.
 [11,2,6,10,19,20,23,29,37,39,42,48,51,56,62,68,73,78,79,80,82,85,92,97,100,103,104,113,122,124,133,134,136,142,143,144,148],
 // Evaluate coverage, release impact, ownership and rollback criteria.
 [15,9,16,17,18,24,25,26,28,32,44,46,49,58,59,60,64,66,71,75,86,88,89,95,107,108,109,110,112,114,115,116,137,140,141,146,149]
];
const allCaseIds=incidents.map((_,i)=>i);
const caseTrack=()=>libraryView?allCaseIds:caseOrder[data.mode];
const pickCase=i=>{
 const ids=caseTrack(),pos=ids.indexOf(i);
 return ids[(pos+1+Math.floor(Math.random()*(ids.length-1)))%ids.length];
};
const codeBands=new Map();
function buildCodeBands(){
 // Separate each migration direction and each rule topic before ranking.
 // This keeps all ten languages and all six migration routes in every track.
 const groups=new Map();
 for(const t of codingTasks){
  const key=[t.added38?'v38':'legacy',t.lang,t.cat||'general',t.cat==='port'?t.from:''].join('/');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(t);
 }
 for(const pool of groups.values()){
  const score=t=>difficultyNames.indexOf(t.stage)*100+
   (/release|rollback|qualif|regression|escalat|persistent|status|handoff|approval|budget|waiver|coverage/i.test(t.title)?35:0)+
   Math.min(30,t.solution.length/15);
  pool.sort((a,b)=>score(a)-score(b)||a.index-b.index);
  pool.forEach((t,k)=>codeBands.set(t.index,Math.floor(4*(k+.5)/pool.length)));
 }
}
function buildCatalog(m){
 if(!codeBands.size)buildCodeBands();
 const tasks=codingTasks.filter(t=>codeBands.get(t.index)===m);
 const first=t=>m===3?(/release|rollback|qualif|regression|escalat|persistent|status|handoff|approval|budget|waiver|coverage/i.test(t.title)?0:1):difficultyNames.indexOf(t.stage);
 tasks.sort((a,b)=>first(a)-first(b)||a.index-b.index);
 const languages=Object.fromEntries(langNames.map(l=>[l,tasks.filter(t=>t.lang===l)]));
 const pick=(rows,ids)=>ids[m].map(i=>rows[i]);
 const pairs=pick(pairLayouts,[
  [0,4,9,15,21,17,25,31],[1,3,8,10,16,18,26,28],
  [2,6,11,13,19,23,27,30],[5,7,12,14,20,22,24,29]
 ]).map(r=>({...r,objective:m}));
 const faults=pick(compoundCases,[[1,5,8,12],[0,4,9,14],[2,6,10,15],[3,7,11,13]]);
 const visual=pick(visualCases,[[1,5,10,13,18,22],[0,6,9,14,15,19],[2,8,11,12,16,23],[3,4,7,17,20,21]]);
 const decks=[[1,2,7],[0,5,9],[3,8,10],[4,6,11]][m];
 // Keep variants of each geometry together so no role gets another's rescaled drawing.
 const singleFamilies=[[0,2,7,14,18,20],[1,4,6,9,17,19],[5,8,10,16,21,22],[3,11,12,13,15,23]][m];
 const masks=[[0,1,2,6,11],[5,8,9,10,15],[3,4,14,16,18],[7,12,13,17,19]][m];
 const moves=pick(pvPairs,[[1,4,8,14,18,22],[0,7,9,13,19,23],[2,6,10,15,16,21],[3,5,11,12,17,20]]);
 const owned=r=>codeBands.get(r.task.index)===m;
 const routes=pvLists[1].filter(r=>!r.facts&&owned(r));
 const migration=moves.map(r=>({...r,task:routes.find(a=>a.from===r.from&&a.to===r.to).task}));
 return {tasks,languages,pairs,faults,visual,decks:deckProjects.filter(r=>decks.includes(r.index)),
  single:signoffRounds.filter((_,i)=>singleFamilies.includes(i%24)).map(r=>({...r,objective:m})),
  pv:[pvLayouts.filter((_,i)=>masks.includes(i%20)),migration.concat(routes),pvLists[2].filter(owned)]};
}
const careerCatalog=()=>careerCatalogs[data.mode]??=buildCatalog(data.mode);
const focusCode=()=>libraryView?legacyCode40:careerCatalog().tasks;
const roleLang=()=>libraryView?byLanguage:careerCatalog().languages;
const rolePV=()=>libraryView?pvLists:careerCatalog().pv;
const singleRows=()=>libraryView?signoffRounds:careerCatalog().single;
const visualRows=()=>libraryView?visualCases:careerCatalog().visual;
const pairRows=()=>libraryView?pairLayouts:careerCatalog().pairs;
const faultRows=()=>libraryView?compoundCases:careerCatalog().faults;
const suiteRows=()=>libraryView?deckProjects:careerCatalog().decks;
function activeDesk(){
 if(libraryView)return data.studio[data.mode]??=freshDesk();
 const progress=data.career31??={};
 return progress[data.mode]??={...freshDesk(),projectAt:[0,22,56,91][data.mode],caseAt:caseTrack()[0],codeAt:roleLang().Python[0].index};
}
function trackBar(){
 if(!prepPages.includes(page)||exam)return '';
 const desc=['Trace the first clue and explain what it proves.','Implement a fix and show how you verified it.','Test competing explanations and defend the trade-offs.','Decide what can ship, who owns the risk and when to stop.'];
 return '<div class="track-bar">'+optionStrip('careerScope',[[0,roles[data.mode]+' track'],[1,'Shared library']],+libraryView,'Interview sets')+
  '<span class="desk-caption">'+(libraryView?'Shared questions and your original progress for '+roles[data.mode]+'.':desc[data.mode])+'</span></div>';
}
function changeTrack(mode,library){
 if(data.mode===mode&&libraryView===library)return;
 const lab=page==='lab',tab=lab?pvStore().tab:null;
 const filter=tab>=6?workshopInfo(tab).track.filter:tab===4||tab===5?fieldState().area:null;
 const lang=page==='code'?codingTasks[desk().codeAt].lang:null;
 const coach=page==='coach'?coachState():null;
 data.mode=mode;libraryView=library;
 if(library&&coachView===4)coachView=2;
 if(lab){
  pvStore().tab=tab;
  if(tab>=6)workshopInfo(tab).track.filter=filter;
  if(tab===4||tab===5)fieldState().area=filter;
 }
 if(lang&&codingTasks[desk().codeAt].lang!==lang)desk().codeAt=roleLang()[lang][0].index;
 if(coach){
  const {area,firm,format,speech}=coach;
  Object.assign(coachState(),{area,speech});
  if(library){coachState().firm=firm<8?firm:0;coachState().format=Math.min(format,2)}
  else if(!library&&coach!==data.studio[mode]?.coach)Object.assign(coachState(),{firm,format});
 }
 save();go(page);
}
function caseTask(i){
 const assigned=codingTasks[caseCode[i]];
 if(libraryView||codeBands.get(assigned.index)===data.mode)return assigned.index;
 const pool=focusCode().filter(t=>t.area===assigned.area);
 const group=pool.length?pool:roleLang()[assigned.lang];
 return group[i%group.length].index;
}

function caseQuestion(c){
 if(libraryView)return c.question;
 return c.question+' '+[
  'Identify the first fact that supports your choice.',
  'Explain how you would reproduce and correct the fault.',
  'Which alternative could give the same symptom, and what test separates it?',
  'What is the impact of a wrong call, and who must confirm closure?'
 ][data.mode];
}
function caseFollow(c){
 const file=c.files.map(f=>f.name).join(' and '),why=c.why[c.correct];
 return [
  [['What observation matters most in '+file+'?',why],
   ['How would you explain the change to a teammate?',c.fix],
   ['What would you look for on the next run?',c.proof],
   ['How would you summarize the issue in one minute?',c.brief+' '+why]],
  [['What must stay fixed when you reproduce this?', 'Capture the versions and inputs behind '+file+'. Reproduce the original observation first. '+why],
   ['What exact change belongs in the patch?',c.fix],
   ['How would you test that change?',c.proof],
   ['What would you put in the ticket for the next shift?', 'Attach '+file+' and the before and after results. '+c.proof]],
  [['What evidence rules out a competing explanation?',why],
   ['What negative test would prevent a false pass?', 'Keep the failing case as a control. Verify that it still triggers the original symptom before applying the change. '+c.proof],
   ['How would you bound the change under review?', c.fix+' Compare the affected results against an unchanged control.'],
   ['How would you detect a recurrence after a tool upgrade?', 'Replay '+file+' against both revisions with identical inputs. '+c.proof]],
  [['What decision would you record before the next milestone?', 'Flag the affected scope until this evidence is available. '+c.proof],
   ['What does the team know, and what is still unproven?',why+' Check other users of the same inputs before extending that conclusion.'],
   ['What work would you assign, and to whom?', 'Have the '+c.sub+' owner reproduce the issue using '+file+'. '+c.fix],
   ['What must an independent reviewer confirm before closure?', c.proof+' Record the tested revision and the decision owner.']]
 ][data.mode];
}
// A short role-specific question scored independently of the editor's implementation tests.
// Both candidates are real outputs from the same exercise, and differ on the chosen fixtures.
function testBrief(t,m=data.mode){
 const a=t.tests[1],x=showData(a.expected);
 const b=t.tests.slice(2).find(f=>showData(f.expected)!==x)||t.tests.find(f=>showData(f.expected)!==x);
 const y=showData(b.expected),flip=((t.index*13+Math.floor(t.index/5))%7)<3;
 const aText='A · '+formatFixture(t,a.input),bText='B · '+formatFixture(t,b.input);
 const target='A should return '+x+'. B should return '+y+'.';
 switch(m){
  case 0:return {label:'Trace an input',q:'What should this input return?',input:aText,choices:flip?[y,x]:[x,y],key:+flip,reason:'The expected value for A is '+x+'.'};
  case 1:return {label:'Reproduce the failure',q:'The candidate returned the same output twice. Which input belongs in the bug report?',input:aText+'\n'+bText+'\nObserved for both · '+(flip?x:y),choices:['Input A','Input B'],key:+flip,reason:target};
  case 2:return {label:'Challenge the regression',q:'A proposed optimization always returns '+(flip?y:x)+'. Which single test disproves equivalence?',input:aText+'\n'+bText,choices:['Test A','Test B'],key:+!flip,reason:target+' The other fixture alone would let the constant output pass.'};
  case 3:{
   const bad=flip?(t.index%2?1:2):0;
   return {label:'Make a release decision',q:'Both mandatory checks must match exactly. All other gates passed. Which disposition is supported?',input:aText+'\nObserved A · '+(bad===1?y:x)+'\n\n'+bText+'\nObserved B · '+(bad===2?x:y),choices:['Approve','Hold for A','Hold for B'],key:bad,reason:target+(bad?' Ask the automation owner to fix and rerun both checks.':' Both observed results match.')};
  }
 }
}
function trackTestBody(t,s){
 const item=testBrief(t),rated=s.verdict!=null,ok=item.key===s.verdict;
 return '<p>'+html(item.q)+'</p>'+codeText(item.input)+optionStrip('trackTest',item.choices.map((v,i)=>[i,v]),s.verdict,'Interview answer')+
  (rated?'<p role="status"><b class="'+(ok?'passed':'failed')+'">'+(ok?'Correct':'Try again')+'</b> · '+html(item.reason)+'</p>':'');
}
function trackTest(t,s){
 return fold(testBrief(t).label+' · '+(s.verdict==null?'Quick check':s.verdict===testBrief(t).key?'Passed':'Review'),'<div id="trackTest">'+trackTestBody(t,s)+'</div>',s.verdict==null);
}
function recordTrackTest(n){
 const s=codeState(),t=codingTasks[desk().codeAt],el=$('#trackTest');
 if(!el||exam||libraryView)return;
 s.verdict=n;save();
 el.innerHTML=trackTestBody(t,s);
 el.closest('details').querySelector('summary').textContent=testBrief(t).label+' · '+(n===testBrief(t).key?'Passed':'Review');
 el.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}


// The legacy fixtures retain their original nearest-edit grading.
function editTarget(r){
 const common={verdict:r.start===r.best,prompt:'Does the original pass?',context:'Judge the original '+r.edit.toLowerCase()+' of '+r.start+' '+r.units+'.',yes:'Pass',no:'Fail',value:r.best,title:'Make the smallest legal edit',detail:'If the original passes, keep it unchanged.'};
 if(r.objective===0)return {...common,value:r.low,title:'Find the lowest passing value',detail:'Start at the lower end of the range. Find the first integer that passes every check.'};
 if(r.objective===2)return {...common,value:Math.floor((r.low+r.high)/2),title:'Maximize the margin to both limits',detail:'Choose the center of the legal interval. For a half-step tie, select the lower integer.'};
 if(r.objective===3){
  const cap=1+r.version%2;
  return {...common,verdict:Math.abs(r.best-r.start)<=cap,prompt:'Can you approve this change within budget?',context:'Allow at most '+cap+' slider tick'+(cap===1?'':'s')+' from the original. Approve only if a passing value is reachable.',yes:'Approve',no:'Hold',title:'Show the lowest-cost plan',detail:'Demonstrate the nearest passing value even if you need to request more budget. Leave a passing design unchanged.'};
 }
 return common;
}
function pairCost(r,v){
 const [a,b]=v.map((x,i)=>Math.abs(x-r.knobs[i][4]));
 return r.objective===1?2*a+b:r.objective===2?Math.max(a,b):r.objective===3?a+3*b:a+b;
}
function pairInstruction(r){
 const common='Find the smallest legal repair. Count one step per tick of either control from its starting value.';
 const [a,b]=r.knobs.map(k=>k[0]);
 return [common,
  'Minimize rework. Each tick of '+a+' costs two steps. Each tick of '+b+' costs one. Add both costs.',
  'Minimize parallel repair time. Both controls move simultaneously by one tick per step. Cost is the larger of the two absolute displacements.',
  'Choose the least costly plan for signoff. Each tick of '+b+' needs three review steps. Each tick of '+a+' needs one. Minimize their sum.'
 ][r.objective??0]+' All tied minimum repairs count.';
}


// PDK cases share a process fact pattern. New rounds assess eight decisions at the chosen level.
// Legacy deep dives use their original question sequence so saved marks still mean the same thing.
function kitPanel(q){
 const r=q.kit.row,name='“'+r[1]+'”',sample=r[17];
 const prompts=[
  [
   ['First clue','Which detail in '+sample+' would you highlight for a new teammate?',r[4]],
   ['Check the claim','A teammate asks, “'+r[11]+'” What observation settles it?',r[12]],
   ['Changed setup','Read this change aloud. '+r[13]+' Explain your first check.',r[14]],
   ['Demonstrate','What small example would help you reproduce '+name+'?',r[15]],
   ['Common mistake','What shortcut would you avoid when explaining '+name+'?',r[16]],
   ['Next action','What would you ask a teammate to check after you report '+name+'?',r[6]],
   ['Escalate','What would you include when escalating '+name+' to a reviewer?',sample+'. '+r[4]+' A useful review step is the following. '+r[8]],
   ['Handoff','What is the most important result to pass on with your example?',r[4]+' '+r[15]]
  ],
  [
   ['Reproduce','How would you make '+name+' repeatable on a second machine?',r[6]+' Record the input, tool and kit revisions. '+r[15]],
   ['Test','Turn this objection into a regression. '+r[11],r[12]+' '+r[15]],
   ['Isolate','What changes in your procedure for this variation? '+r[13],r[14]],
   ['Trace','Which step would you instrument to explain '+sample+'?',r[6]+' Compare the captured result with the intended behavior. '+r[4]],
   ['Repair','Walk a reviewer through a safe correction for '+name+'.',r[8]],
   ['Prevent','What implementation shortcut could hide '+name+'? How would you catch it?',r[16]+' '+r[15]],
   ['Verify','What should a colleague be able to demonstrate from your handoff for '+name+'?',r[15]],
   ['Delivery','What would you flag to the integration owner before handing off '+name+'?',r[10]]
  ],
  [
   ['Hypothesis','What assumption would you challenge in a proposed fix for '+name+'?',r[16]+' '+r[8]],
   ['Counterexample','How would you demonstrate a false conclusion using this objection? '+r[11],r[12]],
   ['Scope','Where would you move the investigation boundary here? '+r[13],r[14]+' '+r[6]],
   ['Independent check','Which independent observation would corroborate the diagnosis from '+sample+'?',r[15]],
   ['Review','Which parts of the implementation for '+name+' deserve a second reviewer?',r[6]+' '+r[8]],
   ['Regression','What result on '+name+' would make you reject a superficially successful patch?',r[16]+' Insist on the following control. '+r[15]],
   ['Risk','What dependency could widen the impact of '+name+' beyond this fixture?',r[10]],
   ['Mentoring','How would you explain the key distinction in '+name+' and show a junior engineer how to test it?',r[4]+' '+r[15]]
  ],
  [
   ['Exposure','Which consumers should the team contact first about '+name+'?',r[10]],
   ['Decision','A reviewer challenges the hold. '+r[11]+' What would you cite before reconsidering?',r[12]+' '+r[15]],
   ['Replan','Does this new information change the work you assign? '+r[13],r[14]+' Have the owner confirm the revised scope before changing the decision.'],
   ['Acceptance','What must an independent reviewer demonstrate before clearing '+name+'?',r[15]],
   ['Ownership','What narrow work package would you give the engineer investigating '+name+'?',r[6]],
   ['Waiver','Which argument would be insufficient to justify a waiver for '+name+'?',r[16]+' Require a documented risk assessment and evidence. '+r[15]],
   ['Escalation','When reviewing '+sample+', what technical recommendation would you seek from your lead?',r[8]],
   ['Communication','Give customers a short explanation of '+name+' and the next action.',r[4]+' '+r[10]]
  ]
 ];
 return prompts[q.mode].map(([label,p,a])=>({label,p,a,context:r[2]}));
}

