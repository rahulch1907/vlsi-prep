'use strict';
// Stable topic offsets distinguish PDK regression from automation regression.
function depthProbe(q){
 const offset=specialty.slice(0,q.t).flat().length;
 return extraProbes[offset+specialty[q.t].indexOf(q.sub)];
}
function transferCases(q,skip=0){
 const group=related[q.t][q.sub]||[];
 const ix=q.c?group.indexOf(q.c):+q.id.split('-').at(-1);
 const others=group.filter(c=>c!==q.c);
 if(!others.length)return [];
 const start=(ix+skip+q.mode+1+(q.slot||0)*3)%others.length;
 return [0,1].map((j)=>{
  const c=others[(start+j)%others.length],keys=c.pairs.map((_,k)=>k).filter(k=>c.pairs[k]?.[0]);
  const pair=c.pairs[keys[(ix+3*q.mode+(q.slot||0)+j*5)%keys.length]];
  return {p:c.story+' '+pair[0],a:pair[1]+' '+c.proof,label:'Transfer · '+c.title,context:'Apply your reasoning to a different case in '+q.sub+'.'};
 });
}
function revisedAngles(q,legacy,original=false){
 if(q.sc43||q.sp75)return legacy;
 if(q.kit&&!original&&!libraryView)return kitPanel(q);
 if(q.id==='0-1-1')return legacy;
 const out=[],used=new Set([q.q,q.c?.pairs[q.slot]?.[0]]);
 function add(o){
  if(o?.p&&o.a&&!used.has(o.p)&&out.length<8){used.add(o.p);out.push(o)}
 }
 if(q.kit){
  // Replace a generic evidence prompt with a direct review of this case's artifact.
  const r=q.kit.row;
  legacy.forEach((o,i)=>add(i===2?{...o,p:'Review this example. '+r[17]+' What evidence would you request before closing the case?',a:r[15]}:o));
 }else if(q.deck){
  const {origin,t}=q.deck,idx=pvIssue(t),bad=pvTrace(t,idx),other=pvTrace(t,(idx+3+q.mode)%t.tests.length);
  if(origin){
   legacy.forEach((o,i)=>add(i===5?{...o,p:'Design a control for this objection. '+legacy[4].p}:o));
  }else{
   const miss=pvEditorial.results[t.index].filter(x=>x!=null).length;
   const audit=[
    {label:'Trace',p:'Trace this '+q.sub+' fragment on '+bad.given+'. What will the candidate return?\n'+t.starter,a:bad.full+' '+t.explain},
    {label:'Review',p:'A colleague wants to keep this implementation for “'+t.title+'”. Which of the supplied examples would you use to reject it?\n'+t.starter,a:bad.full+' '+miss+' of '+t.tests.length+' supplied cases disagree. '+t.trap},
    {label:'Control',p:'A second reviewer tests '+other.given+'. Does this distinguish the two implementations?',a:other.full+' '+(String(other.actual)===String(other.want)?'This case alone cannot discriminate. '+bad.full:'Keep this input as a regression case.')},
    {label:'Design',p:'What independent calculation would you use to check “'+t.title+'” before trusting its reference?',a:t.other+' '+other.full}
   ];
   [legacy[0],legacy[1],audit[0],legacy[3],legacy[4],audit[2],audit[3],legacy[6],audit[1]].forEach(add);
  }
 }else{
  const extra=depthProbe(q),transfer=transferCases(q);
  add(legacy[0]);add(legacy[1]);
  if(q.c){
   const cross=relatedPairs(q).slice(2);
   // Use unused prompts from the incident itself in place of repeated generic stems.
   for(const [p,a] of cross.slice(0,4))add({p,a,label:'Case review',context:q.c.story});
   transfer.forEach(add);
   for(const [p,a] of cross.slice(4))add({p,a,label:'Control',context:q.c.story});
  }else{
   if(extra){add({label:'Field test',p:extra.question,a:extra.answer,context:q.sub});add({label:'Challenge',p:extra.challenge,a:extra.reply,context:extra.question})}
   add(legacy[2]);add(legacy[3]);transfer.forEach(add);
  }
 }
 legacy.forEach(add);
 return out;
}
function deeperGuide(q,base){
 const parts=base.map(([label,items])=>[label,items.slice()]);
 if(q.deck){
  const t=q.deck.t,i=pvIssue(t);
  const stats=pvEditorial.results[t.index].flatMap((x,k)=>x!=null?[k+1]:[]);
  parts[3][1].push(['Audit the proposed fragment',stats.length+' / '+t.tests.length+' synthetic tests disagree. Review '+(stats.length===1?'test ':'tests ')+stats.join(', ')+'.'],
  ['Additional control',pvTrace(t,(i+3+q.mode)%t.tests.length).full],
  ['Limit of this evidence','These tests exercise the local model. Confirm layer mapping, units and options on a qualified installation before accepting a real deck.']);
 }else if(q.kit){
  const row=q.kit.row;
  parts[3][1].push(['What could invalidate that evidence?',row[16]],['Handoff',row[10]]);
 }else{
  const item=depthProbe(q);
  if(item)parts[3][1]=[['Transfer case · '+item.question,item.answer],['Interviewer challenge · '+item.challenge,item.reply],...parts[3][1].slice(1)];
  const example=transferCases(q,2)[0];
  if(example)parts[2][1].push(['Contrast case · '+example.p,example.a]);
 }
 parts[4][1]=angles(q).map(z=>[(z.context&&z.context!==q.c?.story?z.context+' ':'')+z.p,z.a]);
 // Keep each response once within a section, even when two guide sources overlap.
 return parts.map(([name,rows],i)=>{
  if(i===4)return [name,rows];
  const seen=new Set();
  return [name,rows.filter(([h,a])=>{const k=a.toLowerCase().replace(/\s+/g,' ').trim();if(seen.has(k)&&!h.includes('Common trap'))return false;seen.add(k);return true})]
 });
}
