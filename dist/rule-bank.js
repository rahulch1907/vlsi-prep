'use strict';
// Preserve the original bank, user IDs and fixed mock sets. Cases use the same
// fixtures as the editor, so a candidate can run the counterexample afterwards.
const pvName=l=>l==='RS'?'ICV RS':l;
const pvAlias={SVRF:'Calibre SVRF',RS:'Synopsys IC Validator ICV RS runset',PVL:'Cadence Pegasus PVL'};
const pvInput=r=>Object.entries(r.input).map(([k,v])=>k+'='+v).join(', ');
const pvIssue=t=>pvEditorial.results[t.index].findIndex(x=>x!=null);
function pvTrace(t,i){
 const r=t.tests[i],actual=pvEditorial.results[t.index][i]??r.expected;
 return {given:pvInput(r),actual,want:r.expected,full:'For '+pvInput(r)+', the target is '+r.expected+'. The proposed fragment gives '+actual+'.'};
}
function pvSelect(lang,mode){
 const list=byLanguage[lang].filter(t=>!String(pvEditorial.results[t.index][0]).startsWith('Outside'));
 // Weave subject areas to avoid dozens of identical operations in sequence.
 const groups=Array.from(new Set(list.map(t=>t.cat))).map(key=>list.filter(t=>t.cat===key));
 const order=groups.map(a=>[...a.slice(mode*3%a.length),...a.slice(0,mode*3%a.length)]);
 return Array.from({length:Math.max(...groups.map(x=>x.length))},(_,i)=>order.map(x=>x[i]).filter(Boolean)).flat();
}
function pvTaskQuestion(t,mode){
 const bad=pvIssue(t),trace=pvTrace(t,bad),lang=pvName(t.lang);
 const control=pvTrace(t,(bad+1+mode) % t.tests.length);
 const conventions={connect:'A dash means no cut. Omit isolated islands.',geom:'Spans are in nm. A dash means empty. Touching spans merge.',drc:'Use start:end spans in nm and a dash for empty.'};
 const units=conventions[t.cat]||(t.cat?'A 1 marks a covered bin. Use positive overlap.':'');
 const prefix=lang+' · '+t.title+'. '+t.brief+' '+(units?units+' ':'');
 const predict={connect:'which islands are actually joined?',geom:'what spans survive the geometry operations?',drc:'would you report a marker or a clear result?',reg:'what difference mask should the regression record?',device:'which candidate regions survive selection?',port:'which output must both tools reproduce?',opt:'which mask must the optimized version preserve?',debug:'what should a corrected check report?',layer:'which bins should be returned?'};
 const expect=t.cat==='connect'&&control.want==='-'?'no connected groups':t.cat==='geom'&&control.want==='-'?'no surviving span':control.want;
 const frag=t.starter.split('\n').join(' / ');
 const q=[
  'With '+control.given+', '+(predict[t.cat]||'what should the output be and why?'),
  'The candidate returns '+trace.actual+' for '+trace.given+'. What would you change in “'+frag+'”?',
  'Review “'+frag+'”. Which input would expose a mistake and how would you independently verify the fix?',
  'A release candidate gives '+trace.actual+' where the agreed target is '+trace.want+' on '+trace.given+'. Who should own this difference and what would you require before rollout?'
 ][mode];
 const a=[
  'I expect '+expect+'. '+t.explain+' '+lang+' · '+traces46[t.index][(bad+1)%t.tests.length],
  'I would use “'+t.solution.split('\n').join(' / ')+'”. '+t.explain+' On this input I expect '+trace.want+'.',
  trace.full+' '+t.explain+' '+t.other,
  'I would hold affected flows and assign reproduction to the '+lang+' owner. '+t.explain+' I would ask an independent reviewer to confirm '+trace.want+' on the disputed case, check neighboring rules and keep the previous qualified deck available for rollback.'
 ][mode];
 const proof=trace.full+' A second input, '+control.given+', must produce '+control.want+'.';
 return [mode,t.area,prefix+q,a,t.probe,t.cat?t.hint:t.hint+' '+t.explain,t.trap,proof];
}
function registerPV(lang,mode,row,t,origin){
 const [,topic,opening,a,p,reply,mistake,proof]=row;
 const sub=pvName(lang),id='deck-'+mode+'-'+lang+'-'+(origin?'oral'+origin:'task'+t.index);
 const q={id,family:origin?id:'deck-task-'+t.index,mode,t:1,sub,label:tracks[mode][1],
 kind:origin?'Interview':['Field test','Debugging','Design review','Decision'][mode],choices:[],q:opening,a,
 deck:{lang,topic,t,origin,mistake,proof,p,reply}};
 const challenge=origin?'Which shortcut would weaken your answer about '+topic.toLowerCase()+'?':'What could a reviewer overlook in “'+t.title+'”?';
 cases[id]=[p,reply,challenge,mistake+' '+proof,proof];
 q.direct=[opening,sub,topic].join(' ').toLowerCase();
 q.search=[q.direct,pvAlias[lang],q.label,q.kind,a,p,reply,mistake,proof,t.solution,t.area].join(' ').toLowerCase();
 questionIndex.set(id,q);questions.push(q);
 return q;
}
for(const mode of [0,1,2,3]){
 const count=[100,150,150,50][mode];
 const groups=ruleLanguages.map(lang=>{
  const list=pvSelect(lang,mode);
  const oral=pvEditorial[lang].filter(r=>+r[0]===mode).map((row,i)=>{
   const terms=(row[1]+' '+row[2]).toLowerCase().match(/[a-z]{4,}/g)||[];
   const weight=t=>terms.filter(w=>!['what','would','could','this','that','when','should','from','does','your','with','which'].includes(w)&&(t.title+' '+t.area+' '+t.brief).toLowerCase().includes(w)).length;
   const related=list.reduce((best,t)=>weight(best)<weight(t)?t:best,list[i]);
   return registerPV(lang,mode,row,related,i+1);
  });
  return oral.concat(list.slice(0,count-oral.length).map(t=>registerPV(lang,mode,pvTaskQuestion(t,mode),t,0)));
 });
 const merged=Array.from({length:count},(_,i)=>groups.map(group=>group[i])).flat();
 const prior=roleBanks[mode];
 roleBanks[mode]=prior.flatMap((q,i)=>[q,...merged.slice(Math.floor(i*merged.length/prior.length),Math.floor((i+1)*merged.length/prior.length))]);
}
function deckAngles(q){
 const {origin,topic,lang,t,mistake,p,reply,proof}=q.deck;
 const [,,challenge]=cases[q.id],i=pvIssue(t),trace=pvTrace(t,i),control=pvTrace(t,(i+2)%t.tests.length);
 const pair=pvEditorial[lang].filter(r=>+r[0]===q.mode);
 const adjacent=pair[origin%pair.length];
 const angles=origin?[
  ['Pushback',p,reply],
  ['Evidence','Give one observable check for '+topic.toLowerCase()+'.',proof],
  ['Common trap',challenge,mistake],
  ['Second case',adjacent[2],adjacent[3]],
  ['Objection',adjacent[4],adjacent[5],adjacent[2]],
  ['Controls','What would you preserve for the second case?',adjacent[7],adjacent[2]],
  ['Applied example',t.brief+' Which '+q.sub+' fragment would you try?',t.solution+'\n'+t.explain],
  ['Counterexample','What test would distinguish it from this alternative?\n'+t.starter,trace.full,t.brief]
 ]:[
  ['Pushback',p,reply],
  ['Reference','How would you express the intended behavior in '+q.sub+'?',t.solution+'\n'+t.explain],
  ['Counterexample','What input distinguishes the reference from this candidate?\n'+t.starter,trace.full],
  ['Changed input','Predict the reference output for '+control.given+'.',String(control.want)+'. '+t.explain],
  ['Common trap',challenge,mistake],
  ['Independent check','How else would you check the result?',t.other],
  ['Scope','Which assumptions limit what this test can prove?',t.model||t.brief+' This exercise only checks the supplied fixtures.'],
  ['Cost','Can we infer full-chip runtime from this example?',t.complexity]
 ];
 return angles.map(([label,p,a,context=''])=>({label,p,a,context}));
}
function deckGuide(q){
 const {origin,topic,t,mistake,p,reply,proof}=q.deck;
 const sample=pvTrace(t,pvIssue(t));
 return [
 ['Spoken answer',[['30-second target · '+topic,q.a],['What the interviewer expects',criteria(q)],['Evidence',proof]]],
 ['2-minute answer',[['0–30 sec · Position',q.a],['30–60 sec · '+p,reply],['60–90 sec · Pitfall to avoid',mistake],['90–120 sec · Verify',proof]]],
 ['Technical detail',[['Direct answer',q.a],[p,reply],['Common trap',mistake],['Verification',proof],[(origin?'Related exercise · ':'Reference fragment · ')+t.title,t.brief+'\n\n'+t.solution],['Why it works',t.explain]]],
 ['Field example',[[q.sub+' · '+t.title,t.brief],['Synthetic model',t.model||'Use the fixture conventions in the prompt.'],['Proposed fragment',t.starter],['Counterexample',sample.full],['Correction',t.solution+'\n'+t.explain],['Independent check',t.other]]],
 ['8 follow-ups',deckAngles(q).map(x=>[(x.context?x.context+' ':'')+x.p,x.a])]
 ];
}
