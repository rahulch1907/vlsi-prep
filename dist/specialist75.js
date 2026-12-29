'use strict';
// The four packs reuse existing topic IDs. Stable case IDs also group variants
// for the mock sampler, so a mixed round can avoid repeating a case.
const packs75=[
 ['Fabrication','Lithography, deposition, etch, CMP and implantation','layers','blue'],
 ['Advanced PDK','GDSII, OASIS, technology files, PCells, CDF and portability','grid','purple'],
 ['LVS & DRC automation','Parsing, cross-tool checks, regressions and Linux','terminal','jade'],
 ['Internship defense','Layer extraction, validation, ownership and cross-questioning','mic','mint']
];
const groups75=[
 // Last case, pack, topic, subtopic, accountable role, relevant job profiles, references.
 [4,0,2,'Lithography','lithography lead',[0,1,2,7,8,9,11],['fab75','process75']],
 [9,0,2,'Deposition & fill','thin-film lead',[0,1,2,7,8,9,10,11],['fab75','process75']],
 [12,0,2,'Etching','etch engineer',[0,1,2,3,7,8,9,11],['fab75','process75']],
 [15,0,2,'CMP & planarity','CMP lead',[0,1,2,7,8,9,10,11],['fab75']],
 [19,0,2,'Implantation & anneal','implant lead',[0,3,7,9,11],['fab75','device']],
 [26,1,0,'GDSII & OASIS','stream interface owner',[0,1,2,3,4,5,6,8,9,10,11],['layers','stream75']],
 [31,1,0,'Technology file integration','technology file maintainer',[0,1,2,3,4,5,6,8,9,10,11],['pdk','sky']],
 [36,1,0,'PCell qualification','PCell developer',[0,1,3,4,5,6,7,8,9,11],['pcell75','pdk']],
 [40,1,0,'CDF & netlisting','netlisting owner',[0,3,4,5,6,7,8,9,10,11],['pcell75','spice']],
 [44,1,0,'PDK interoperability','kit integration lead',[0,1,2,3,4,5,6,7,8,9,10,11],['pdk','sky']],
 [49,2,4,'Rule-deck parsing','parser maintainer',[0,1,2,3,5,6,9,10,11],['layers','drc']],
 [52,2,1,'LVS regression coverage','verification lead',[0,1,2,3,5,6,8,9,10,11],['lvs']],
 [55,2,1,'DRC automation','DRC deck owner',[0,1,2,5,6,8,9,11],['drc']],
 [57,2,1,'LVS automation','LVS deck owner',[0,1,3,5,6,7,8,9,10,11],['lvs']],
 [59,2,4,'Regression infrastructure','regression owner',[0,1,2,3,4,5,6,7,9,10,11],['Python','Linux']],
 [64,2,4,'Linux batch debugging','batch flow owner',[0,1,2,3,4,5,6,7,9,10,11],['Shell','Linux']],
 [72,3,5,'Layer mapping extractor','project mentor',targetJobs.map((_,i)=>i),['csv75','layers']],
 [79,3,5,'Internship project defense','project mentor',targetJobs.map((_,i)=>i),[]]
];
Object.assign(refs46,{
 fab75:['MIT · Micro/Nano Processing Technology','https://ocw.mit.edu/courses/6-152j-micro-nano-processing-technology-fall-2005/pages/lecture-notes/'],
 process75:['ASML · How microchips are made','https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made'],
 stream75:['KLayout · Saving layouts','https://www.klayout.de/doc-qt5/manual/save.html'],
 pcell75:['Cadence community · PCell parameters and CDF','https://community.cadence.com/cadence_technology_forums/f/custom-ic-skill/27374/change-parameters-in-pcdefinepcell-code-body'],
 csv75:['Python · CSV reader and writer','https://docs.python.org/3/library/csv.html']
});
const format75=['Whiteboard','Challenge','Test design','Comparison','Decision'];
const groupsByLevel75=[
 ['Whiteboard','Spot the mistake','Predict the result','Second explanation','First recommendation'],
 ['Reproduce the issue','Code & process review','Implement a check','Isolate the failure','Propose a fix'],
 ['Design review','Challenge an assumption','Qualify the change','Competing hypotheses','Signoff decision'],
 ['Review briefing','Push back on a shortcut','Allocate the investigation','Resolve a disagreement','Decision under pressure']
];
// Each panel goes from representation to challenge, test, comparison and decision.
// Use the same facts for the four candidates, with a different responsibility in each.
function panel75(c,m){
 const {pack:k,owner}=c;
 const [,story,board,why,claim,objection,test,signal,other,check,change,gate]=c.row;
 const pick=(...values)=>values[k];
 const blunt='“'+claim+'”';
 const alternative='A second possibility is '+other+'.';
 const illustration=pick('Label the measurement points and reference.','Label the parameters and the representation at each interface.','Label the input, intermediate state and observable result.','Separate your work from the proposed validation steps.');
 const restrict=pick('Keep untested lots outside the conclusion.','Limit the decision to the tested kit, tool versions and options.','Keep runs without complete evidence out of the passing set.','Avoid extrapolating beyond the work the candidate can demonstrate.');
 const hold=pick('Keep the affected process split on hold.','Keep the affected kit configuration on the last qualified version.','Withhold the affected result from signoff.','Keep the unsupported claim out of the interview summary.');
 const reference=pick('a matched control wafer','the last qualified kit','a known-good job with a recorded manifest','a manually reviewed synthetic example');
 const decision=pick('Which process change would you consider, and what must stay in spec?','What would you change before handing the design back to its owner?','What would you change before trusting the next run?','What would you recommend as a next step without overstating the work?');
 const compare=pick('A second engineer suspects ','The receiving team suspects ','A second log review points to ','Your interviewer suggests ');
 const alt=compare+other+'. ';
 const answers=[
 [
  [board,why],
  ['A colleague says '+blunt+' What is wrong with that reasoning?',objection+' '+why],
  [test+' What result would you expect and why?',signal+' '+why],
  [alt+'What single check would help you decide?',check+' '+objection],
  [decision,change+' '+gate]
 ],
 [
  [board+' '+illustration+' Where would you take your first independent reading?',why+' '+test],
  ['A reviewer proposes this shortcut. '+blunt+' How would you demonstrate its weakness using a small example?',objection+' '+test+' '+signal],
  [pick('Design a controlled split with a predicted result. Which variables would you record?','Construct a minimal reproducer. What do you vary and what would a failing run show?','Describe a regression fixture, its expected output and the evidence to archive.','How would you make this example independently reproducible? State your expected result.'),test+' '+signal+' Record the inputs, the observed result and the difference from '+reference+'.'],
  [alt+'How would you isolate that possibility before making a change?',check+' Then repeat the original comparison. '+test+' '+signal],
  [change+' How would you implement this safely and catch an incomplete fix?',test+' Keep the before and after evidence beside '+reference+'. '+gate]
 ],
 [
  [board+' '+pick('Show which extra measurement could overturn your interpretation.','Mark a boundary at which an apparently correct result could still be wrong.','Show a failure path that a passing headline result could hide.','Explain which part a skeptical technical reviewer should verify independently.'),why+' '+alternative+' '+check],
  ['The review recommendation rests on this claim. '+blunt+' What risk survives a nominal pass and how would you contain it?',objection+' '+change+' '+restrict],
  [test+' A pilot looks encouraging. What evidence would justify wider use and what would invalidate it?',signal+' '+check+' '+gate+' '+restrict],
  [alt+'Compare it with your leading interpretation. In what order would you test both, and why?',why+' '+test+' '+signal+' Before attributing the cause, rule out the alternative. '+check],
  [change+' Defend a limited rollout or a hold. Specify the rollback trigger.',gate+' '+restrict+' If independent results disagree, reopen the review. '+hold+' '+check]
 ],
 [
  [pick('A process review starts in two minutes.','You are chairing the kit readiness meeting.','You need to brief a project lead on verification risk.','You are reviewing an intern’s technical presentation.')+' '+board+' What should the audience take away, and who owns the next check?',why+' Ask the '+owner+' to verify the conclusion. '+test+' '+restrict],
  ['A deadline is driving this recommendation. '+blunt+' How do you respond without blocking unrelated work?',objection+' '+hold+' Continue only work shown to be independent. '+gate],
  ['You have one investigation slot. What should the '+owner+' do first, what should be reported back and when do you escalate?',test+' '+signal+' If the evidence is inconclusive, escalate to an independent reviewer. '+check],
  [alt+'The teams disagree. Assign independent checks and define how you will reconcile their results.','Have the '+owner+' document the baseline. '+test+' Ask a second reviewer to examine the alternative. '+check+' Reconcile results against the same inputs. '+gate],
  [pick('The next lot is waiting.','A design team wants this kit today.','The release dashboard closes today.','A decision panel wants a recommendation today.')+' What can you approve now, what must wait and who can reopen the decision?',hold+' '+change+' Ask the '+owner+' to bring back this evidence. '+gate+' '+restrict]
 ]];
 return answers[m];
}
const files75=briefs75.map((row,i)=>{
 const [,pack,t,sub,owner,,links]=groups75.find(([end])=>i<=end);
 const c={i,row,title:row[0],story:row[1],pack,t,sub,owner,links};
 c.panels=roles.map((_,m)=>panel75(c,m));
 return c;
});
function follow75(q){
 const {mode:m,c,slot}=q;
 const probes=[];
 const take=(mode,s,file=c)=>{
  const [p,a]=file.panels[mode][s];
  probes.push({label:groupsByLevel75[mode][s],p,a,context:file.story});
 };
 // Preserve the original situation for the drill, then test transfer on a related case.
 const order=[[1,3,2,4,0],[2,1,3,4,0],[3,1,2,4,0],[3,1,4,2,0]][m].filter(j=>j!==slot);
 for(const s of order)take(m,s);
 for(let j=1;j<=3;j++)take((m+j)%4,(slot+j)%5);
 const adjacent=files75[c.i+1]?.sub===c.sub?files75[c.i+1]:files75.find(x=>x.sub===c.sub);
 take(m,0,adjacent);
 probes[7].label='Apply it to '+adjacent.title;
 return probes;
}
function guide75(q){
 const c=q.c,probes=follow75(q),transfer=probes[7];
 const [,story,board,why,claim,objection,test,signal,other,check,change,gate]=c.row;
 const unique=new Set();
 const outline=[[c.pairs[q.slot][0],q.a],['Explain the mechanism',why],['Challenge the claim',objection],['Check a competing explanation',check],['Verify the decision',gate]];
 const parts=[
  ['Spoken answer',[['30-second answer',q.a],[roles[q.mode]+' · What to emphasize',audience46[q.mode]],['If pressed · '+probes[0].p,probes[0].a]]],
  ['2-minute answer',outline.filter(([,s])=>!unique.has(s)&&unique.add(s)).slice(0,4).map(([p,a],i)=>[i*30+'–'+(i+1)*30+' sec · '+p,a])],
  ['Technical detail',[[board,why],['Common trap · '+claim,objection],['Assumption to state',limits75[c.pack]],['Test plan',test+' '+signal],['Alternative · '+other,check],['Proposed action',change],['Acceptance evidence',gate]]],
  ['Field example',[[c.title,story],['Independent check',check],[transfer.label,transfer.context],[transfer.p,transfer.a]]],
  ['8 follow-ups',probes.map(({p,a,context},i)=>[(i===7?context+' ':'')+p,a])]
 ];
 if(numerical46[q.id])parts[2][1].splice(1,0,['Worked calculation',numerical46[q.id].calc]);
 if(c.links.length)parts[2][1].push(['Method references','These resources provide background. The scenarios and acceptance criteria are practice examples.',c.links]);
 return parts;
}
const limits75=[
 'Use the stated process assumptions and measurement references. Confirm them on a control before applying the conclusion to a lot.',
 'State the effective technology, units and interface contract. Defaults can differ by tool or release.',
 'Name the selected configurations and verify that every required check actually ran. Tool comparisons here are interview exercises.',
 'Use only facts you can substantiate. Label proposed steps as hypothetical and use synthetic examples in place of company data.'
];
const rows75=roles.map(()=>[]);
for(const c of files75)for(let mode=0;mode<4;mode++){
 const {i,pack,t,sub,title,story}=c;
 const variant={...c,pairs:c.panels[mode]};
 variant.pairs.forEach(([p,a],slot)=>{
  const id='sp75-'+i+'-'+mode+'-'+slot;
  const q={id,sp75:true,mode,t,slot,sub,c:variant,kind:groupsByLevel75[mode][slot],family:'sp75-'+i,label:tracks[mode][t],q:story+' '+p,a,choices:[]};
  const [s,b,e]=follow75(q);
  cases[id]=[s.p,s.a,b.p,b.a,e.a];
  q.direct=[q.q,sub,title,packs75[pack][0]].join(' ').toLowerCase();
  q.search=[q.direct,q.kind,format75[slot],q.label,q.a,...c.row].join(' ').toLowerCase();
  questions.push(q);questionIndex.set(id,q);rows75[mode].push(q);
 });
}
for(const [,,,sub,,jobs] of groups75)for(const j of jobs){
 const topics=targetJobs[j].topics;
 if(!topics.includes(sub))topics.push(sub);
}
for(const [m,added] of rows75.entries()){
 const prev=roleBanks[m],position=i=>Math.floor(added.length*i/prev.length);
 const mixed=added.slice().sort((a,b)=>(a.c.i*37%80+80*a.slot)-(b.c.i*37%80+80*b.slot));
 roleBanks[m]=prev.flatMap((q,i)=>[q,...mixed.slice(position(i),position(i+1))]);
}

// The first panel question has a single requested scalar in these scenarios.
// Other multi-result questions retain the worked reasoning without forcing
// one numeric verdict on an answer containing several legitimate quantities.
const worked75=[
 [9,2.5,'Ω','At constant resistivity, R₂ = R₁ × t₁ / t₂ = 2 × 50 / 40 = 2.5 Ω per square.'],
 [10,1,'nm','The total etch time is 1.2 × 100 / 50 = 2.4 minutes. Remaining mask = 25 − 10 × 2.4 = 1 nm.'],
 [16,1e17,'cm^-3','100 nm = 10⁻⁵ cm. Average active concentration = 10¹² / 10⁻⁵ = 10¹⁷ cm⁻³.'],
 [23,9,'µm','Four origins define three intervals. Span = (4 − 1) × 3 µm = 9 µm.'],
 [29,130,'nm','Two cuts, one gap and two outer enclosures require 2 × 40 + 30 + 2 × 10 = 130 nm.']
];
for(const [i,value,unit,calc] of worked75){
 numerical46['sp75-'+i+'-0-0']={value,unit,calc,tol:value*1e-6};
}
function acceptedTrap75(q,raw){
 // Be conservative with quoted, hypothetical and explicitly corrected claims.
 if(!q?.sp75)return;
 const clean=x=>normalize42(x).trim().replace(/[.!,\s]+$/g,'').replace(/\s+/g,' ');
 const assertion=clean(raw).replace(/^(?:yes[, ]+|i agree(?: that)?[, ]+|i think )/,'');
 if(assertion===clean(q.c.row[4]))return [q.c.row[5],'Which control could show the problem with this assumption?',q.c.row[6]+' '+q.c.row[7]];
}
