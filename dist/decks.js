// Training fragments only. Interpret supported operations over one-dimensional sample masks
// and pre-measured gaps. This cannot qualify a foundry rule deck.
const ruleLanguages=['SVRF','RS','PVL'];
const deckSamples=[
 ['01110000','00111100'],['00011000','01111110'],['00111100','00011000'],['11000000','00000111'],['00110000','00110000'],['01111000','00011110']
];
const measureSamples=[99,100,101,80,200,20];
const metricKeys={width:'widthA',space:'gapAA',external:'gapAB',enclose:'enclosureOfAbyB',area:'areaA'};
function toyInput(op,i){
 if(op==="outside"&&i===5)return {A:"11100000",B:"00011100"};
 if(metricKeys[op]){
  const sample={};Object.keys(metricKeys).forEach((k,j)=>sample[metricKeys[k]]=measureSamples[(i+j)%6]/1000);
  return sample;
 }
 if(['grow','shrink'].includes(op))return {widthNm:[90,200,245,300,125,470][i]};
 return {A:deckSamples[i][0],B:deckSamples[i][1]};
}
function simulateMask(op,input,size=.1,equal=false){
 const key=metricKeys[op];
 if(key){
  if(input[key]==null)throw Error('Expected a measured rule fixture.');
  return (equal?input[key]<=size:input[key]<size)?'marker':'clear';
 }
 if(['grow','shrink'].includes(op)){
  if(input.widthNm==null)throw Error('Expected a rectangle width in nm.');
  return Math.max(0,Math.round(input.widthNm+(op==='grow'?1:-1)*size*2000));
 }
 const {A,B}=input;
 if(typeof A!=='string'||typeof B!=='string'||A.length!==B.length||!/^[0]*1+[0]*$/.test(A)||!/^[0]*1+[0]*$/.test(B))throw Error('Supply two equal-length binary strings with one continuous run of ones each.');
 const match=[...A].some((v,i)=>v==='1'&&B[i]==='1');
 const contained=[...A].every((v,i)=>v==='0'||B[i]==='1');
 const touches=A.lastIndexOf('1')+1===B.indexOf('1')||B.lastIndexOf('1')+1===A.indexOf('1');
 const keep={interact:match||touches,not_interact:!match&&!touches,inside:contained,outside:!match};
 if(Object.hasOwn(keep,op))return keep[op]?A:'0'.repeat(A.length);
 return [...A].map((v,i)=>Number({and:v==='1'&&B[i]==='1',or:v==='1'||B[i]==='1',not:v==='1'&&B[i]==='0',xor:v!==B[i]}[op])).join('');
}
function ruleTokens(text,lang){
 const parts=text.trim().match(/[a-zA-Z_]\w*|(?:\d+\.)?\d+|<=|[^\s]/g)||[];
 return parts.map(x=>lang==='SVRF'?x.toUpperCase():x);
}
function parseSnippet(lang,text){
 const tokens=ruleTokens(text,lang),source=tokens.join(' ');
 for(const task of expansion.rules.filter(t=>t.lang===lang)){
  const ideal=ruleTokens(task.solution,lang);
  if(ideal.length!==tokens.length)continue;
  let size=.1,equal=false,ok=true;
  for(let i=0;i<ideal.length;i++){
   const t=tokens[i],k=ideal[i];
   if(t===k)continue;
   if(k==='0.1'&&/^\d+(?:\.\d+)?$/.test(t)){size=Number(t);continue}
   if(k==='<'&&t==='<='||k==='lt'&&t==='le'){equal=true;continue}
   ok=false;break;
  }
  if(ok)return {op:task.op,size,equal};
 }
 if(!source)throw Error('Write a rule first.');
 throw Error('Outside the supported '+lang+' fragments. Check operands, keywords, options and punctuation in Supported syntax.');
}
function deckRun(lang,code,input){
 const {op,size,equal}=parseSnippet(lang,code);return simulateMask(op,input,size,equal);
}
function deckIntro(op){
 if(metricKeys[op])return 'Each fixture contains separate measurements in µm, or µm² for area. Return a marker only when the relevant measurement violates the rule.';
 if(['grow','shrink'].includes(op))return 'Fixtures give a rectangle width in nm. Return the resulting width in nm, or zero for a vanishing rectangle.';
 return 'The fixtures show single horizontal strips as binary masks. A 1 is covered. Return C as a mask of the same length. These fixtures omit corner-only contact.';
}
for(const lang of ruleLanguages){
 const label={SVRF:'Calibre SVRF',RS:'IC Validator runset (RS)',PVL:'Pegasus PVL'}[lang];
 syntaxHints[lang]=label+' practice fragments. Use A and B as input layers and C for a derived result. Choose the appropriate operator and threshold. Keep the example punctuation, units and options. Only the illustrated subset is interpreted. Use an approved vendor installation to verify full deck syntax and physical results.';
}
syntaxHints.Regex='One JavaScript regular expression without slash delimiters or flags. Match the whole record with anchors. A timed local worker checks each example.';
codingTasks.push(...expansion.tasks);
const difficultyNames=['Beginner','Intermediate','Advanced','Expert','Production'];
const ranking=codingTasks.map((t,i)=>[i,t.rank??(t.lang==='Linux'?t.solution.split('|').length*2:5)]).sort((a,b)=>a[1]-b[1]);
ranking.forEach(([idx],i)=>{codingTasks[idx].stage=difficultyNames[i<200?0:i<500?1:i<800?2:i<950?3:4]});
for(const rule of expansion.rules){
 const tests=Array.from({length:6},(_,i)=>{
  const input=toyInput(rule.op,i);return {input,expected:simulateMask(rule.op,input)};
 });
 codingTasks.push({...rule,brief:rule.brief+' '+deckIntro(rule.op),area:metricKeys[rule.op]?'Geometric checks':['grow','shrink'].includes(rule.op)?'Sizing':'Layer derivation',
  stage:['and','or','not'].includes(rule.op)?'Beginner':metricKeys[rule.op]?'Advanced':'Intermediate',
  tests,complexity:(metricKeys[rule.op]||['grow','shrink'].includes(rule.op)?'One calculation on a supplied measurement.':'O(n) for the n mask cells in this toy model.')+' Real deck runtime depends on the geometry, hierarchy and engine.',alternative:rule.explain});
}
for(const [index,t] of codingTasks.entries()){
 t.index=index;
 t.area??=t.lang==='Linux'?'Report pipelines':t.lang==='Python'?'Automation':'Design checks';
 t.complexity??=t.lang==='Python'?'A single scan takes O(n) time. Track the number of distinct keys and add O(k log k) if sorting k results.':t.lang==='Linux'?'Scanning costs O(n) for n input bytes. A sort adds comparison work and may need temporary storage.':'Constant time and space on this fixed-size record.';
 t.alternative??=t.lang==='Python'?'A grouped implementation can separate parsing, validation and aggregation for easier testing.':t.lang==='Linux'?'A structured report reader can validate malformed records before summarizing.':'Split the expression into intermediate quantities and check each boundary separately.';
}
function runFixture(t,source,input){
 if(t.recipe)return ruleLab.evaluate(t,source,input);
 if(ruleLanguages.includes(t.lang))return deckRun(t.lang,source,input);
 if(t.lang==='Regex')throw Error('Run this pattern through the timed checker.');
 return practiceVM.run(t.lang,source,input);
}
practiceData.incidents.push(...expansion.incidents);
practiceData.defence.push(...expansion.defence);
function taskForCase(c,i){
 if(i<24)return caseCode[i];
 if(c.sub==='Rule decks'||c.sub==='Calibre Pegasus and ICV'){
  const lang=['SVRF','RS','PVL'][i%3],pool=codingTasks.filter(t=>t.lang===lang);
  return pool[i%pool.length].index;
 }
 const label=({'Hierarchical verification':'LVS','Device extraction':'LVS','PDK architecture':'PDK delivery','Technology files':'PDK delivery','IR drop':'Power integrity','Model libraries':'Device models','Antenna':'DRC','ERC':'DRC','Density and DFM':'DFM','Matching':'Layout','Qualification':'PDK qualification','PCells':'PCells','Electromigration':'Reliability'})[c.sub]||c.sub;
 let pool=codingTasks.filter(t=>t.area===label);
 if(!pool.length)pool=codingTasks.filter(t=>t.area===(i>=87?'Device models':'Regression'));
 return pool[i%pool.length].index;
}
for(let i=24;i<practiceData.incidents.length;i++)caseCode.push(taskForCase(practiceData.incidents[i],i));
