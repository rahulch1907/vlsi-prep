'use strict';
const levels59=['Guided','Standard','Pressure'];
const push59={
 eda:['Two tools agree on the count but disagree on locations. How would you isolate a translation issue?','Normalize coordinates and hierarchy. Compare rule IDs and geometry on the same boundary cell and check each layer translation.'],
 fab:['A process option changes and only one reference cell fails. Which qualification evidence can carry over?','Trace affected layers, devices and options. Compare changed and unchanged controls under both kits and quarantine the exposed scope.'],
 compute:['A nominal block improves while a distant endpoint goes unreported. Can you claim closure?','Reconcile required paths and active corners before comparing delays. Bound the missing endpoint and rerun its mode.'],
 ip:['The block passes alone but fails in a wrapper. What interface contract would you inspect?','Compare pin purposes and global supplies across the abstraction boundary, then repeat with the same port map in a minimal wrapper.'],
 analog:['A matched pair diverges only after extraction. Which layout variable would you isolate first?','Compare branch parasitics under a common bias. Swap a single unequal load and check whether the offset follows it.'],
 power:['A rail passes average current and fails a burst. What waveform and condition would you request?','Check peak current and duration against the applicable limit. Compare transient drop at the weakest branch under the worst supported load.'],
 rf:['A spur moves when a digital neighbor is disabled. Which control distinguishes substrate coupling from supply interaction?','Hold switching activity fixed and vary one supply or substrate path in the model. Observe the spur with identical bias and termination.'],
 embedded:['A reset failure appears only during brownout. Which qualifying condition is missing?','Compare the power ramp, reset threshold and release order. Repeat with bounded slopes and observe reset at the first functional edge.'],
 memory:['A single bit fails in a long burst. What separates a weak cell from a decoder issue?','Change the address pattern while holding data fixed and then invert the data. Compare the physical fail map and shared decode path.'],
 equipment:['A shift appears after a monitor change. How would you distinguish drift from a measurement offset?','Remeasure a stable reference with both monitors, then cross-check matched samples and timestamps before changing the recipe.'],
 test:['Yield improves after a retest. Which denominator would keep the comparison honest?','Track unique units, preserve first-pass outcomes and report recovered failures separately with identical test limits.'],
 package:['A continuity test passes before assembly. Which boundary would you inspect after a package open?','Trace the failing bump and redistribution path to the ball map. Compare the pin mapping and continuity on both sides of that boundary.'],
 design:['The client and implementation teams get different signoff results. What handoff would make the failure reproducible?','Freeze layout, hierarchy, tool builds, kit, deck switches and a current check manifest. Compare the first differing intermediate result.']
};
function recommend59(last,level){
 return !last?level:last.score>=80?Math.min(2,last.level+1):last.score<60?Math.max(0,last.level-1):last.level;
}
function plan59(id,job,level,mode=data.mode){
 const firm=getFirm(id),sector=firmSectors[firm.group],pool=companyPool(id,mode),personal=diary49(mode).entries;
 const recent=history60('company',job,mode).filter(e=>e.id===id),visit=recent.length;
 const role=job>=0?targetJobs[job]:null;
 const candidates=pool.tech.map(byId).filter(q=>!q.key);
 const fit=q=>!role||role.topics.includes(q.sub);
 const weight=q=>Number(fit(q))*100+Number(personal[q.id]?.score<65)*34-Number(personal[q.id]!=null)*12-Math.abs(tier49(q)-level)*12;
 const sorted=candidates.slice(visit%candidates.length).concat(candidates.slice(0,visit%candidates.length)).sort((a,b)=>weight(b)-weight(a));
 const q=sorted[0],rotation=visit%2&&id<customOffset;
 const [a,b]=pool.cases,stage=rotation?{title:a.label,facts:a.detail,ask:a.q,guide:a.a,change:'The reviewer now wants a second check on the same case.',push:b.q,reply:b.a}:firmStage(id,mode);
 const offset=rotation?2:0;
 const extras=pool.cases.slice(offset);
 const other=extras[(id+visit)%extras.length];
 const alt=role?unpackPanel(role.cases[visit%2],mode,role.name):{title:other.label,facts:other.detail,ask:other.q,guide:other.a};
 const [ask,answer]=push59[firm.group],cap=[100,75,45][level];
 const items=[
  {label:stage.title,facts:stage.facts,ask:stage.ask,answer:stage.guide},
  {label:'Changed evidence',facts:stage.facts,change:stage.change,ask:stage.push,answer:stage.reply,follow:true},
  {label:alt.title,context:role?.name||'Company case',facts:alt.facts,ask:alt.ask,answer:alt.guide},
  {label:'Role follow-up',facts:alt.facts,change:alt.change,ask:alt.push||ask,answer:alt.reply||answer,follow:true}
 ];
 if(level>0)items.push({label:q.sub,q,ask:q.q,answer:q.a},{label:'Challenge',ask:decision60(mode),answer:reply60(mode),follow:true});
 if(level>1){
  const d=extras[(id+visit+1)%extras.length];
  items.push({label:role?sector[0]:d.label,facts:role?'Independent handoff for '+role.name:d.detail,ask:role?ask:d.q,answer:role?answer:d.a},
  {label:'Decision under pressure',facts:stage.facts,change:stage.change,ask:'Return to '+stage.title+'. You have 30 seconds. '+decision60(mode),answer:stage.reply+' '+reply60(mode),sec:30});
 }
 for(const t of items)t.sec=t.sec||cap;
 return {id,job,level,mode,items,sector:sector[0],q,stage,alt};
}
function configure59(id=coachState().firm,job=jobIndex(),level=null){
 if(!getFirm(id))id=0;
 const past=history60('company',job).find(x=>x.id===id),auto=recommend59(past,snapshot49(data.mode,job).level);
 const s=setup59=plan59(id,job,level??auto);
 modal60('Role-tailored panel','<div class="desk-top">'+chip60('Company mocks','blue')+'<small>'+html(roles[data.mode])+'</small></div>'+
 '<label class="desk-field">Company'+selectBox('firm59',firmList().map(f=>[f.id,f.name]),id,'Company')+'</label>'+
 '<label class="desk-field">Workspace target role'+jobPicker('jobPanel61',job)+'</label>'+
 '<h3>Interview difficulty</h3>'+optionStrip('level59',levels59.map((n,i)=>[i,n]),s.level,'Interview difficulty')+
 hint60('Suggested · '+levels59[auto]+(past?' after your last '+firmName(id)+' score of '+past.score+'/100.':' based on available practice in this role.'))+
 box60('<b>'+html(s.sector)+' · '+s.items.length+' turns</b><p>'+html([s.stage.title,s.alt.title,...s.level?[s.q.sub]:[]].join(' → '))+'</p>'+
 hint60(s.items[0].sec+' sec per opening. '+['Guided prompts include a clue.','Expect a technical challenge based on your answer.','Expect a sector case and a 30-second closing decision.'][s.level]))+
 hint60('These are original practice cases. Employers have not supplied or endorsed them. Your workspace role determines the role case.')+
 group60(button60('start59','Start panel','',true)+foot60('Cancel')));
}
function pushAnswer59(t,v,r,mode,level){
 if(v)t.quote=v.slice(0,180);
 const prompt=!v?'Start with one observation. ':r.conflict?(r.counter?r.counter+' Then apply that check here. ':'Reconsider the disputed claim. '):
  r.band==='boundary'?'First name an exception to your claim. ':r.band==='why'?'Explain the mechanism behind your last result. ':
  r.band==='proof'?'Name one control for the last result. ':r.total<60?'State which observation matters first. ':level===2?'Say what could overturn your position. ':'';
 if(r.conflict&&r.counterGuide)t.answer=r.counterGuide+' '+t.answer;
 t.ask=prompt+t.ask+(level===0?' '+expectations47[mode]:'');
}
function start59(){
 const p=setup59;if(!p)return;
 const {id,job,level,mode,q,items}=p;
 if(job!==jobIndex())setJob35(job);
 if(!level){items[0].ask+=' Identify the limiting condition first.';items[2].ask+=' Start with one observable fact.'}
 startRound60({kind:'company',title:firmName(id)+' · '+levels59[level],items,
 respond(s,j,v,r){
  if(j===0||j===2)pushAnswer59(items[j+1],v,r,mode,level);
  if(j===4){
   const b=challenge47({items:[{prompt:q.q,answer:q.a}],j:0,q,count:5},r,v);
   Object.assign(items[5],{label:b.kind||'Technical follow-up',facts:q.q,ask:b.prompt,answer:b.answer||q.a,quote:b.quote||v.slice(0,160),personal:b.personal});
  }
  if(j===6){const low=s.results[1].total<s.results[3].total?1:3,origin=items[low];if(origin.change)Object.assign(items[7],{facts:origin.facts,change:origin.change,ask:'Revisit '+items[low-1].label+'. '+decision60(mode),answer:origin.answer+' '+reply60(mode),quote:s.text[low].slice(0,170)})}
 },
 finish(s,mean){
  const attempts=s.text.filter(Boolean).length;
  const row=save60('company',id,mean,{level,attempts,length:items.length});
  s.summary=callout(role49(job)+' · '+p.sector,'Recommended next panel · '+levels59[recommend59(row,level)]+'. '+(s.results[1].total<s.results[0].total?'Practise changing your conclusion when new facts arrive.':'Rehearse your lowest-scoring turn first.'));
 },links:()=>button60('configure59','Build another panel',id)});
}
document.addEventListener('change',e=>{
 if(e.target.id==='firm59')configure59(+e.target.value,setup59.job);
 if(e.target.id==='jobPanel61'&&setup59){
  const {id,level}=setup59;
  setJob35(+e.target.value);configure59(id,jobIndex(),level);
  $('#jobPanel61')?.focus({preventScroll:true});
 }
});

