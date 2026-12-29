'use strict';
// The 6 legacy topic indices and their rating keys stay intact. Analog is appended.
// Additional semiconductor questions join the existing device topic.
const subjects43=[
 'DC sweeps & bias','AC response','Transient waveforms','Feedback & stability','Noise analysis','PVT corners','Monte Carlo & mismatch','Convergence','SPICE netlist debug','Parameter sweeps','Measurement errors',
 'Current mirrors','Differential pairs','Common-source & cascode','Op amps','Oscillators','References & regulators','Switching & settling','Post-layout simulation','SPICE model cards','Silicon correlation','PDK model qualification',
 'Energy bands & Fermi level','Doping & carrier density','Drift & diffusion','Generation & recombination','PN junction electrostatics','Diodes & breakdown','MOS capacitor','C–V measurement','Threshold voltage','MOSFET operating regions','BJT physics',
 'Short-channel electrostatics','High-field transport','Leakage paths','Small-signal parameters','FinFET & GAA','CMOS switching','Device reliability','Noise & variability','Temperature & geometry','Parameter extraction'
];
// Include common ASCII spellings for keyboard searches without altering the displayed units.
const aliases43={0:'DC analysis DC sweep operating point',1:'AC analysis frequency response',2:'transient analysis waveform',3:'phase margin Bode plot stability analysis',6:'Monte-Carlo statistical variation',8:'SPICE debugging netlist',13:'common source',18:'post layout PEX',22:'energy band diagram',23:'semiconductor doping',24:'carrier transport',26:'p-n junction',27:'diode I-V IV curve',28:'MOSCAP MOS capacitance',29:'C-V CV curve C–V capacitance voltage',30:'I-V IV curve I–V threshold extraction Vth',31:'MOSFET I-V IV curve operating region',32:'bipolar junction transistor',33:'short channel effects',34:'high field transport',36:'small signal',37:'gate all around nanosheet',39:'reliability aging',42:'I-V IV curve I–V model extraction'};
const anglesLabels43=['Mechanism','Numerical reasoning','Prediction','Test design','Diagnosis','Implementation','Engineering trade-off','Challenge','Qualification','Release decision'];
const domain43=t=>t===6?'Analog simulation':'Semiconductor physics';
function career43(i,k){
 // Adjacent levels share certain task types, never the same opening.
 if(i<110){
  const n=(i*41)%110;
  return [0,0,n<30?1:0,1,1,n>=100?2:1,2,2,n<40?3:2,3][k];
 }
 const n=((i-110)*37)%105;
 return [0,0,0,n<35?0:1,1,1,n>=85?1:2,2,n<45?3:2,3][k];
}
const subjectCases43=siliconData43.map(([story,...qa],i)=>{
 const sub=subjects43[Math.floor(i/5)];
 return {story,sub,title:sub+' · '+(i%5+1),pairs:Array.from({length:10},(_,k)=>qa.slice(k*2,k*2+2)),i};
});
function follow43(q){
 const orders=[
  [1,2,0,3,4,5,6,7,8,9],[4,5,3,2,7,6,8,1,0,9],
  [6,7,8,4,5,3,2,9,1,0],[8,9,7,6,4,5,3,1,2,0]];
 const order=orders[q.mode].filter(k=>k!==q.slot);
 const near=subjectCases43[q.c.i-q.c.i%5+(q.c.i+q.slot+1+q.mode)%5];
 const transfer=near===q.c?subjectCases43[q.c.i-q.c.i%5+(q.c.i+1)%5]:near;
 const out=order.slice(0,7).map(k=>({label:anglesLabels43[k],p:q.c.pairs[k][0],a:q.c.pairs[k][1],context:q.c.story}));
 const [p,a]=transfer.pairs[[2,4,7,9][q.mode]];
 out.push({label:'Changed case',context:transfer.story,p,a});
 return out;
}
function guide43(q){
 const f=follow43(q),other=f.at(-1);
 return [
  ['Spoken answer',[['Direct answer',q.a],['What to demonstrate',criteria(q)],['Be ready for this question · '+f[0].p,f[0].a]]],
  ['2-minute answer',[[q.c.pairs[q.slot][0],q.a],...f.slice(0,3).map((x,i)=>[[(i+1)*30+' sec',x.p].join(' · '),x.a])]],
  ['Technical detail',[[q.c.pairs[q.slot][0],q.a],...f.slice(3,7).filter(x=>x.p!==trap(q)[0]).map(x=>[x.p,x.a]),['Common trap · '+trap(q)[0],trap(q)[1]]]],
  ['Field example',[[other.label,other.context],[other.p,other.a],...subjectCases43.find(c=>c.story===other.context).pairs.slice(5,9).filter(x=>x[0]!==other.p).map(x=>x.slice())]],
  ['8 follow-ups',f.map((x,i)=>[(i===7?x.context+' ':'')+x.p,x.a])]
 ];
}
const siliconRows43=(t,mode=data.mode)=>roleBanks[mode].filter(q=>q.sc43&&q.t===t);
function install43(){
 tracks.forEach((labels,m)=>{
  labels.push('Analog simulation');
  labels[2]=['Semiconductor physics','Device physics & modeling','Device physics & qualification','Device physics & model risk'][m];
  roleBanks[m].filter(q=>q.t===2).forEach(q=>{q.label=labels[2];q.search+=' '+q.label.toLowerCase()});
 });
 const newRows=roles.map(()=>[]);
 for(const c of subjectCases43){
  const i=c.i,t=i<110?6:2;
  const related=c.pairs.flat().join(' ').toLowerCase().replace(/[–−]/g,'-');
  c.pairs.forEach(([p,a],slot)=>{
   const mode=career43(i,slot),id='sc43-'+i+'-'+slot,sub=c.sub,label=tracks[mode][t];
   const q={id,family:'sc43-'+i,sc43:true,c,t,slot,mode,sub,label,kind:anglesLabels43[slot],choices:[],q:c.story+' '+p,a};
   const f=follow43(q);
   cases[id]=[f[0].p,f[0].a,f[1].p,f[1].a,f[2].a];
   q.direct=[q.q,sub,domain43(t)].join(' ').toLowerCase();
   q.search=[q.direct,label,q.kind,a,related,aliases43[Math.floor(i/5)]||''].join(' ').toLowerCase();
   questions.push(q);questionIndex.set(id,q);newRows[mode].push(q);
  });
 }
 const jobTopics=[
  [0,5,6,8,18,19,20,21,30,31,37,39,42],[18,21,27,37,39],[37,39],[11,12,27,31,32,37],[9,19,31,37,41,42],
  [0,1,2,7,8,9,10,18,19],[0,5,6,7,8,9,10,19,20,21,42],
  [...subjects43.keys()],[3,4,6,11,12,13,14,15,16,17,18,36,40],[0,1,2,3,4,5,6,7,8,9,10,18,19,20,21,37,39,41,42],[1,2,10,17,18,20,29,36,38,42],[5,6,19,20,21,30,37,39,40,41,42]];
 for(const [j,ix] of jobTopics.entries())targetJobs[j].topics.push(...ix.map(i=>subjects43[i]));
 for(const [m,extra] of newRows.entries()){
  // Interleave subjects and slot numbers without moving old questions relative to one another.
  const key=q=>q.slot*1000+(q.c.i%5)*100+Math.floor(q.c.i/5)*2%43;
  extra.sort((a,b)=>key(a)-key(b));
  const prior=roleBanks[m],offset=i=>Math.floor(extra.length*i/prior.length);
  roleBanks[m]=prior.flatMap((q,i)=>[q,...extra.slice(offset(i),offset(i+1))]);
  for(const t of [6,2]){
   const list=siliconRows43(t,m),used=new Set();
   for(let k=0;k<5;k++){
    const selected=new Set(),items=[];
    for(let j=0;j<5;j++){
     const candidates=list.filter(q=>q.c.i%5===j&&!selected.has(q.sub)&&!used.has(q.family));
     const q=candidates[(k+7*j)%candidates.length];
     items.push(q);selected.add(q.sub);used.add(q.family);
    }
    setLibrary[m].push({t,name:domain43(t)+' · '+(k+1),items});
   }
  }
 }
}
install43();
