'use strict';
// Independent expected populations from the brief, threshold tests in integer nm.
const deckDialects=['SVRF','RS','PVL'],deckBrand={SVRF:'SVRF',RS:'ICV RS',PVL:'PVL'};
function deckProject(p,index,lang){
 const names=p.layers.split(' '),tags=names.map((_,i)=>(10+index*5+i)+'/'+(i===2?1:0));
 const [width,op,limit]=p.limits,ref=names[3];
 const mapping=names.map((n,i)=>n+' = '+tags[i]).join('\n');
 const bridge=p.links.split(';').map(a=>a.split(' ')),[a,k,b]=bridge[0],[c,l,d]=bridge[1];
 const checks=['Map','Derive','Width',{space:'Spacing',external:'Clearance',enclose:'Enclosure'}[op],'Connect'];
 const make=bad=>[
  bad?mapping.replace(tags[2],tags[2].split('/')[0]+'/0'):mapping,
  ruleLab.write(lang,bad?p.broken:p.derive),ruleLab.write(lang,'! width C '+(width+Number(bad))),
  ruleLab.write(lang,'! '+op+' C '+(op==='space'?'':ref+' ')+(limit-Number(bad))),
  ruleLab.write(lang,bad?a+' '+k+' '+b+';'+c+' '+l+' '+a:p.links,true)
 ];
 const files=make(false),starter=make(true),rows=[];
 const add=(name,sources,expected,fence='-')=>{
  const spans=expected==='-'?[]:expected.split(' ').map(s=>s.split(':').map(Number));
  const [u,v]=fence==='-'?[]:fence.split(':').map(Number);
  const w=spans.some(([x,y])=>y-x<width);
  const fail=spans.some(([x,y],i)=>{
   if(op==='space')return i>0&&x-spans[i-1][1]<limit;
   if(op==='external')return (u>=y&&u-y<limit)||(x>=v&&x-v<limit);
   return x>=u&&y<=v&&Math.min(x-u,v-y)<limit;
  });
  rows.push({name,input:Object.fromEntries([...sources,fence].map((s,i)=>[tags[i],s])),expected:[expected,w?'marker':'clear',fail?'marker':'clear']});
 };
 for(const [i,[x,y,z,target]] of p.samples.entries())add('Population '+(i+1),[x,y,z],target,op==='enclose'?'-100:500':'-');
 add('Empty control',['-','-','-'],'-');
 const direct=(name,ranges,container)=>{
  const output=ranges.map(r=>r.join(':')).join(' ');
  add(name,p.direct(output,ranges.map(([x,y])=>(x-10)+':'+(y+10)).join(' ')),output,container);
 };
 for(const delta of [-1,0,1]){
  const w=width+delta,g=limit+delta;
  direct('Width · '+w+' nm',[[0,w]],op==='enclose'?'-200:500':'-');
  if(op==='space')direct('Spacing · '+g+' nm',[[0,200],[200+g,400+g]],'-');
  else if(op==='external')direct('Clearance · '+g+' nm',[[0,200]],(200+g)+':'+(500+g));
  else direct('Enclosure · '+g+' nm',[[0,200]],(-g)+':400');
 }
 if(op==='external')direct('Opposite edge',[[0,200]],'-350:'+(1-limit));
 if(op==='enclose')direct('Far margin',[[0,200]],'-240:'+(199+limit));
 const node=(layer,n=1)=>layer+'.'+n,group=(...nodes)=>nodes.sort().join(' + '),net=(...groups)=>groups.sort().join(' / ');
 const first=[node(a),node(b)],second=[node(c),node(d)],shared=second.find(n=>first.includes(n));
 const split=second.map((n,i)=>n===shared||(!shared&&!i)?node(n.split('.')[0],2):n);
 const links=[
  ['Full stack',first,second,shared?group(...new Set([...first,...second])):net(group(...first),group(...second))],
  ['Lower cut missing',null,second,group(...second)],
  ['Upper cut missing',first,null,group(...first)],
  ['Both absent',null,null,'open'],
  [shared?'Split islands':'Independent islands',first,split,net(group(...first),group(...split))],
  ['Wrong landing',[node(a),node('WRONG')],second,group(...second)]
 ].map(([name,left,right,expected])=>({name,input:{[k]:left?.join(' ')||'-',[l]:right?.join(' ')||'-'},expected}));
 const rule=op==='space'?'Flag a gap below '+limit+' nm between adjacent C spans.':op==='external'?'Flag a gap below '+limit+' nm between disjoint C and '+ref+' spans.':'Flag a margin below '+limit+' nm on either side of C inside '+ref+'. Only contained pairs are measured.';
 const instructions=['Bind all four names to their tags using NAME = layer/datatype. This is a lab mapping file.',p.brief+' Assign the final population to C.','Flag a width below '+width+' nm on C.',rule,'Declare both conductor pairs with the given cuts. Only matching landing layers connect.'];
 return {index,lang,p,names,tags,checks,files,starter,rows,links,bridge,instructions};
}
const deckProjects=deckDialects.flatMap(lang=>deckBriefs.map((p,i)=>deckProject(p,i,lang)));
function deckGrade(project,files){
 const {lang,names,tags,rows,links}=project,stage=project.checks.map(()=>[]);
 const push=(i,name,input,want,got)=>stage[i].push({name,input,want,got,ok:want===got});
 const map=new Map();
 let error;
 for(const line of files[0].split('\n')){
  const s=line.replace(/\/\/.*/,'').trim();
  if(!s)continue;
  const m=s.match(/^([A-Z][A-Z0-9_]*)\s*=\s*(\d+\/\d+)$/);
  if(!m||!names.includes(m[1])||map.has(m[1])){error='Use each listed name exactly once. Check layer/datatype.';break}
  map.set(m[1],m[2]);
 }
 names.forEach((n,i)=>push(0,n,{},tags[i],error||map.get(n)||'Unmapped'));
 for(const row of rows){
  const input=Object.fromEntries(names.map(name=>[name,row.input[map.get(name)]??'-']));
  let c;
  try{c=ruleLab.evaluate({lang,cat:'geom'},files[1],input);push(1,row.name,input,row.expected[0],c)}
  catch(e){push(1,row.name,input,row.expected[0],e.message)}
  for(const pos of [2,3]){
   const source={...input,C:c??'-'};
   let result;
   try{result=c==null?'Resolve the derivation first.':ruleLab.evaluate({lang,cat:'drc'},files[pos],source)}
   catch(e){result=e.message}
   push(pos,row.name,source,row.expected[pos-1],result);
  }
 }
 for(const row of links){
  let got;
  try{got=ruleLab.evaluate({lang,cat:'connect'},files[4],row.input)}
  catch(e){got=e.message}
  push(4,row.name,row.input,row.expected,got);
 }
 const checks=stage.flat(),n=checks.filter(x=>x.ok).length;
 return {stage,n,total:checks.length,ok:n===checks.length};
}
