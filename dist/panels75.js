'use strict';
const extractName75='Layer mapping extractor mock';
const packFiles75=k=>files75.filter(c=>c.pack===k);
const subset75=i=>rows75[data.mode].slice(i*5,i*5+5);
const briefTag75=label=>'<div class="desk-top">'+chip60(label)+'<small>'+html(roles[data.mode])+'</small></div>';
function menu75(){
 modal60('Specialist panels',briefTag75('400 questions')+
 '<h2>Choose a panel</h2>'+hint60('Each case has five questions for your career level. Sketch an answer, challenge a claim, test it, compare explanations and make a decision.')+
 '<div class="packs75">'+packs75.map(([name,desc,ic,tone],k)=>{
  const n=packFiles75(k).length;
  return strip60('pack75',name,desc+' · '+n+' cases · '+(n*5)+' questions',ic,tone,k);
 }).join('')+'</div>'+
 box60('<h3>Defend your internship project</h3>'+hint60('Practise explaining your Python utility, its CSV output and the limits of your validation.')+group60(button60('extract75',extractName75,'',true)+button60('compareTools75','Cross-tool interview'))));
}
function pack75(k){
 const list=packFiles75(k);
 modal60(packs75[k][0],briefTag75(list.length+' cases · '+list.length*5+' questions')+
 group60(button60('special75','All panels')+button60('mix75','Mixed interview · 5',k,true)+(k===3?button60('extract75',extractName75):'')+(k===2?button60('compareTools75','Cross-tool interview'):''))+
 hint60('Choose a case, or practise one type of question across five different cases.')+
 group60(format75.map((s,i)=>button60('mix75',s,k+'|'+i)).join(''))+
 [...new Set(list.map(c=>c.sub))].map(name=>'<section class="area75"><h3>'+html(name)+'</h3><div class="picks75">'+list.filter(c=>c.sub===name).map(c=>{
  const seen=subset75(c.i).filter(q=>diary49().entries[q.id]||hasSeen(q)).length;
  return action('case75','<b>'+html(c.title)+'</b><small>'+seen+' / 5</small>','btn secondary small',c.i);
 }).join('')+'</div></section>').join(''));
}
function case75(i){
 const c=files75[i];
 modal60(c.title,briefTag75(c.sub)+box60('<p>'+html(c.story)+'</p>')+
 group60(button60('runCase75','Start five questions',i,true)+button60('pack75','All cases',c.pack))+
 '<h3>Practise one question</h3>'+subset75(i).map(q=>box60('<div class="desk-top"><b>'+html(q.kind)+'</b>'+marked(q)+'</div><p>'+html(c.panels[q.mode][q.slot][0])+'</p>'+
 group60(button60('runOne75','Answer',q.id)+guideButton(q)+diveButton(q)))).join(''));
}
function extractor75(){
 modal60(extractName75,briefTag75('Project defense · 8 turns')+
 '<h2>Defend your Python utility</h2>'+
 '<p>Explain how a rule deck becomes a CSV of layer names and numbers. The panel will ask about formats, duplicates, derived layers, validation, limits and scaling.</p>'+
 box60('<h3>Before you start</h3><p>Use synthetic examples. Describe only checks you actually ran. Keep employer details private and label proposed improvements clearly.</p>')+
 hint60('Seven core prompts and one follow-up based on your first answer. Speak or type. Review your takes and compare your reasoning at the end.')+
 group60(button60('runExtract75','Start project defense','',true)+button60('pack75','More internship cases',3)));
}
function compareTools75(){
 modal60('Cross-tool interview',briefTag75('Technical comparison · 5 turns')+
 '<h2>Calibre, IC Validator and Pegasus</h2><p>Compare a hypothetical SVRF, ICV RS and PVL port using the same input fixtures. Defend how you would isolate the first difference in mappings, thresholds, net partitions, device reduction and coverage.</p>'+
 hint60('This is a spoken or written interview. It uses no vendor software.')+
 group60(button60('runTools75','Start comparison','',true)+button60('pack75','Automation cases',2)));
}
const projectPrompts75=[
 ['Why did you automate this task? Explain the manual step, the output and your own contribution.','What motivated the automation, and how did you separate repeatable work from cases needing a reviewer?','How would you defend the choice of a scoped mapping extractor over a full interpreter?','What recurring problem warrants funding this utility, and what would the project explicitly exclude?'],
 ['How did you handle different rule-deck formats? Walk through one supported declaration and one limitation.','How would you add a new rule-deck format without breaking the existing CSV contract?','How would you detect two adapters that silently disagree on a mapping?','Who approves support for a new deck format, and what evidence do you require before announcing it?'],
 ['How would your script handle M1 mapped to 17 twice and then to 18? What have you actually tested?','How would you keep conflicting duplicates visible and make results deterministic?','When can multiple declarations of the same name coexist legitimately? Defend a conflict policy.','A new mapping conflicts with an existing one. Who decides whether it is an exception or a blocking error?'],
 ['How should a derived layer appear in your CSV if it has no physical assignment?','How would your implementation distinguish a derived layer from a directly assigned one?','How do you prevent a missed include from being misclassified as an unmapped derived layer?','A consumer wants every expression assigned a number. Which contract would you approve?'],
 ['What did you validate on Linux? How would you check the exported CSV for missing or incorrect rows?','Which independent check would catch an omitted mapping even when the utility exits successfully?','What could a successful Linux run miss? Defend a validation strategy independent of your parser.','What evidence supports adoption beyond a single validated environment? Who must review exceptions?'],
 ['What is the biggest limitation of exporting only layer names and numbers? Use one concrete example.','How would you extend the CSV schema for datatypes without disrupting users of the current file?','How would you prove a two-column export cannot safely reconstruct every stream purpose?','A downstream team wants to replace a full stream map with this CSV. What use would you authorize?'],
 ['How would you approach a deck ten times larger, and how would you measure your improvement?','Where could memory still grow after switching to a streaming reader, and how would you test that?','Compare streaming, indexed and disk-backed designs. What evidence would justify a change?','What performance targets and correctness evidence would justify investing in a larger-scale implementation?']
];
function projectItems75(){
 const items=[65,66,67,68,69,71,70].map((i,j)=>{
  const c=files75[i],r=c.row;
  return {label:c.title,personal:true,sec:75,ask:projectPrompts75[j][data.mode],
   facts:j===0?'Python utility for extracting layer names and numbers into a CSV file. Use only examples you can share.':'',
   answer:r[3]+' '+r[10]+' '+r[11]+(data.mode===3?' Assign a reviewer for exceptions and document who can approve wider use.':'')};
 });
 items.splice(1,0,null);
 return items;
}
function projectResponse75(s,j,v){
 if(j!==0)return;
 const prompt=ask52(v,data.mode);
 const more=prompt?{ask:prompt.prompt,answer:prompt.answer,quote:prompt.quote}:
 {ask:'Show me one tiny input and its two expected CSV fields. What information would be lost?',answer:'Use a fictional layer such as M_TEST with number 17. A two-field inventory omits the datatype and source location. Compare against independently expected rows.'};
 s.items[1]={label:'Interviewer follow-up',personal:true,follow:true,sec:60,...more};
 if(prompt?.branch==='map')s.items[1].answer='A name and layer number alone cannot preserve the datatype. If both use M_TEST, the rows both read M_TEST,17. A distinct name could be a clue, but recovering 0 and 5 would still require an external convention. Compare to the original pairs before relying on the CSV.';
}
function openPanel75(title,items,back,value='',respond=null){
 startRound60({title,items,kind:'specialist',respond,sketches:[],finish(s,score){
   const attempted=s.text.filter(Boolean).length;
   if(attempted)save60('specialist',title,score,{attempted,length:s.items.length});
   s.summary=hint60('Review the evidence for each turn below. Sketches appear only in this review. The estimate uses your text or selected transcript.');
  },links:()=>button60(back,'Back to panel',value)+button60('special75','All panels')});
}
function run75(title,rows,back,value=''){
 openPanel75(title,rows.map(q=>({q,label:q.kind,context:q.c.title,facts:q.c.story,ask:q.c.pairs[q.slot][0],answer:q.a,personal:q.t===5,sec:90})),back,value);
}
function actions75(el){
 const {do:op,v=''}=el.dataset;
 if(!op?.endsWith('75'))return;
 const [k,slot]=v.split('|').map(Number);
 switch(op){
  case 'special75':return menu75();
  case 'pack75':return pack75(k);
  case 'case75':return case75(k);
  case 'extract75':return extractor75();
  case 'compareTools75':return compareTools75();
  case 'runExtract75':return openPanel75('Layer mapping extractor',projectItems75(),'extract75','',projectResponse75);
  case 'runTools75':return openPanel75('Cross-tool interview',toolItems75(),'compareTools75');
  case 'runOne75':{
   const q=byId(v);
   if(q?.sp75&&q.mode===data.mode)return run75(q.c.title,[q],'case75',q.c.i);
   break;
  }
  case 'runCase75':return run75(files75[k].title,subset75(k),'case75',k);
  case 'mix75':{
   const order=shuffled(packFiles75(k)).slice(0,5);
   const rows=order.map((c,i)=>subset75(c.i)[slot??i]);
   return run75(packs75[k][0]+' · '+(format75[slot]||'Mixed round'),rows,'pack75',k);
  }
  case 'undo75':return undo75(false);
  case 'erase75':return undo75(true);
 }
}
// Pointer strokes live only on this round. Neither a transcript nor a sketch is saved.
function sketch75(s,i,review=false){
 if(!s.sketches)return '';
 const lines=s.sketches[i]??=[];
 if(review&&!lines.length)return '';
 const pad='<svg class="pad75" viewBox="0 0 800 360" aria-label="Interview sketch" role="img">'+
  lines.map(d=>'<path d="'+d+'"/>').join('')+'</svg>';
 if(review)return pad;
 return '<details class="fold draw75"><summary>Whiteboard · optional</summary>'+pad+
 group60(button60('undo75','Undo')+button60('erase75','Clear sketch'))+
 hint60('Draw here with a mouse, pen or finger. Describe your reasoning in the answer. The sketch stays in this round only.')+'</details>';
}
function ink75(s){
 if(!s.sketches)return;
 const pad=modal.querySelector('.draw75 .pad75');
 if(!pad?.getBoundingClientRect)return;
 const lines=s.sketches[s.i];let pointer=null,path=null,last='';
 const point=e=>{
  const r=pad.getBoundingClientRect();
  return Math.round(800*(e.clientX-r.left)/r.width)+' '+Math.round(360*(e.clientY-r.top)/r.height);
 };
 pad.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0)return;
  pointer=e.pointerId;pad.setPointerCapture(pointer);last=point(e);
  path=document.createElementNS('http://www.w3.org/2000/svg','path');
  lines.push('M'+last+'l0.1 0');path.setAttribute('d',lines.at(-1));pad.appendChild(path);
 });
 pad.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer)return;
  const p=point(e);if(p===last)return;last=p;
  const j=lines.length-1;lines[j]+='L'+p;path.setAttribute('d',lines[j]);
 });
 pad.addEventListener('lostpointercapture',()=>{pointer=null;path=null});
}
function undo75(clear){
 const pad=modal.querySelector('.draw75 .pad75'),lines=live60?.sketches?.[live60.i];
 if(!pad||!lines?.length)return;
 if(clear){lines.length=0;pad.replaceChildren()}else{lines.pop();pad.lastElementChild?.remove()}
}

// Use explicit synthetic ports. Do not infer product-specific behavior from a result.
function toolItems75(){
 const tests=[
  ['Map parity','A Calibre SVRF fixture and its IC Validator RS and Pegasus PVL ports each list 12 layer declarations. Only the PVL result loses a purpose.','Which two inputs would you compare before reading the rule logic?','Hold layout and options fixed. Put separated shapes on 17/0 and 17/5, trace each import map and inspect per-pair geometry before derivation. Equal counts can hide one duplicated or dropped purpose.'],
  ['Threshold parity','The agreed minimum is 40 nm. The SVRF and PVL fixtures accept 40 nm. The RS fixture reports it.','What three geometries would you send back, and how would you distinguish rounding from a comparator error?','Use 39, 40 and 41 nm straight gaps on the same 1 nm grid. Inspect measured integer distances before comparison. Identical measured gaps with only equality disputed point to the comparator. Below fails and equality passes.'],
  ['Connectivity','Two tools both report three nets, but the third tool gives the same internal names in a different order.','What test shows whether all three extracted graphs are actually equivalent for this fixture?','Compare corresponding terminal sets per connected component with external port identities fixed. Rename internal nets as a passing control and swap two endpoint assignments while preserving count as a failing control.'],
  ['Device reduction','The source extraction contains one merged device. A port reports two raw devices with half the width each.','How would you distinguish allowed parallel reduction from an unsafe merge?','Compare unreduced instances, model, length, width convention, multiplicity and all terminal nets. Run a compatible pair and a pair with one different body connection. Accept only the merge authorized by the comparison policy.'],
  ['Release decision','One port finishes faster and agrees on every reported mismatch. A block on the manifest is absent from its hierarchy report.','Which result do you publish to the migration review and what would reopen approval?','Report partial agreement and identify missing scope. Hold parity approval. Ask the port owner to reconcile hierarchy and exclusions, then detect a seeded error in the missing block and rerun the passing control.']
 ];
 return tests.map(([label,facts,ask,answer])=>({label,facts,ask:ask+' '+expectations47[data.mode],answer:answer+' '+reply60(data.mode),sec:90}));
}
