// Small, deterministic training language. Parse the candidate's own derivations.
// Expected answers are independently generated with integer sets in editorial/v17.
const ruleLab=(()=>{
 const families={layer:'Layer operations',drc:'DRC rule writing',geom:'Advanced geometry'};
 const syntax={
  SVRF:{and:'Z = AND A B',or:'Z = OR A B',sub:'Z = NOT A B',xor:'Z = XOR A B',hit:'Z = INTERACT A B',miss:'Z = NOT INTERACT A B',inside:'Z = INSIDE A B',grow:'Z = SIZE A BY D',shrink:'Z = SIZE A BY -D',width:'INTERNAL A < D',space:'EXTERNAL A < D SPACE',external:'EXTERNAL A B < D',enclose:'ENCLOSURE A B < D'},
  RS:{and:'Z = and(A, B);',or:'Z = or(A, B);',sub:'Z = not(A, B);',xor:'Z = or(not(A, B), not(B, A));',hit:'Z = interacting(A, B, include_touch = NONE);',miss:'Z = not_interacting(A, B, include_touch = NONE);',inside:'Z = inside(A, B);',grow:'Z = size(A, distance = D);',shrink:'Z = size(A, distance = -D);',width:'internal1(A, distance < D);',space:'external1(A, distance < D);',external:'external2(A, B, distance < D, extension = RADIAL);',enclose:'enclose(A, B, distance < D, extension = RADIAL);'},
  PVL:{and:'and A B Z;',or:'or A B Z;',sub:'not A B Z;',xor:'xor A B Z;',hit:'select -interact A B Z;',miss:'select -interact -not A B Z;',inside:'select -inside A B Z;',grow:'size A -by D Z;',shrink:'size A -by -D Z;',width:'width A -lt D;',space:'external A -lt D;',external:'external A B -lt D;',enclose:'enclosure A B -lt D;'}
 };
 const letters=/\b[ZABD]\b/g;
 const um=n=>String(Number(n)/1000);
 function printOne(lang,line){
  const [z,key,a,b,c]=line.replace('=',' ').split(/\s+/);
  const args={Z:z,A:a,B:b,D:um(c||b)};
  return syntax[lang][key].replace(letters,t=>args[t]);
 }
 function connectCode(lang,triples){
  const parts=triples.map(([a,v,b])=>lang==='SVRF'?'CONNECT '+a+' '+b+' BY '+v:lang==='PVL'?'connect '+a+' '+b+' -by '+v+';':'{{'+a+', '+b+'}, '+v+'}');
  return lang==='RS'?'cdb = connect(connect_items = {\n    '+parts.join(',\n    ')+'\n});':parts.join('\n');
 }
 function write(lang,recipe,net=false){
  const parts=recipe.split(';');
  return net?connectCode(lang,parts.map(s=>s.split(/\s+/))):parts.map(s=>printOne(lang,s)).join('\n');
 }
 const tokens=line=>line.match(/[a-zA-Z_]\w*|(?:\d+\.\d+|\.\d+|\d+)|<=|[^\s]/g)||[];
 const patterns=Object.fromEntries(ruleLanguages.map(lang=>[lang,Object.entries(syntax[lang]).map(([key,value])=>[key,tokens(value.replace(';',''))])]));
 const isName=t=>/^[a-zA-Z_]\w*$/.test(t);
 function statement(lang,line){
  const parts=tokens(line);
  for(const [key,pattern] of patterns[lang]){
   if(parts.length!==pattern.length)continue;
   const vars={key};
   let ok=true;
   for(const [i,p] of pattern.entries()){
    const t=parts[i];
    if(p==='D'){
     const n=Number(t)*1000;
     if(!Number.isFinite(n)||n<0||n>3000||Math.abs(Math.round(n)-n)>1e-6){ok=false;break}
     vars.D=Math.round(n);
    }else if(['Z','A','B'].includes(p)){
     if(!isName(t)||vars[p]&&vars[p]!==t){ok=false;break}
     vars[p]=t;
    }else if(t!==p){
     if((t==='<='&&p==='<')||(t==='le'&&p==='lt'))vars.equal=true;
     else {ok=false;break}
    }
   }
   if(ok)return vars;
  }
  throw Error('Unsupported statement. Check layer order, operation and units in Supported syntax.');
 }
 function parseNet(lang,src){
  if(lang==='RS'){
   const match=src.match(/^\s*[A-Za-z_]\w*\s*=\s*connect\s*\(\s*connect_items\s*=\s*\{([\s\S]+)\}\s*\)\s*;\s*$/);
   if(!match)throw Error('Use one connect call with a connect_items list.');
   const parts=match[1].trim().split(/\}\s*,\s*(?=\{\s*\{)/);
   return parts.map((s,i)=>{
    const m=(i===parts.length-1?s:s+'}').match(/^\s*\{\s*\{\s*(\w+)\s*,\s*(\w+)\s*\}\s*,\s*(\w+)\s*\}\s*$/);
    if(!m)throw Error('Each connection needs a conductor pair and one cut.');
    return [m[1],m[3],m[2]];
   });
  }
  return split(lang,src).map(s=>{
   const m=s.match(lang==='SVRF'?/^CONNECT\s+(\w+)\s+(\w+)\s+BY\s+(\w+)$/:/^connect\s+(\w+)\s+(\w+)\s+-by\s+(\w+)$/);
   if(!m)throw Error('Use two conductors and one cut per declaration.');
   return [m[1],m[3],m[2]];
  });
 }
 function split(lang,src){
  if(lang!=='SVRF'&&!src.endsWith(';'))throw Error('End each statement with a semicolon.');
  return src.split(lang==='SVRF'?/[\n;]/:/;/).map(s=>s.trim()).filter(Boolean);
 }
 function parse(t,source){
  if(source.length>3200)throw Error('Maximum length is 3,200 characters.');
  let src=source.replace(/\/\/[^\n]*/g,'').trim();
  if(!src)throw Error('Enter a rule fragment first.');
  if(t.lang==='SVRF')src=src.toUpperCase();
  if(t.cat==='connect')return parseNet(t.lang,src);
  const parts=split(t.lang,src);
  if(!parts.length||parts.length>18)throw Error('Use 1 to 18 statements.');
  if(t.cat==='opt'&&parts.length>t.limit)throw Error('Exceeds the '+t.limit+' statement budget. Look for a shared condition.');
  return parts.map((s,i)=>{
   try{return statement(t.lang,s)}catch(e){throw Error('Statement '+(i+1)+' · '+e.message)}
  });
 }
 // Connections bind islands only where the given cut has matching landing layers.
 function connections(links,input){
  const adj=new Map(),pairs=new Set();
  for(const [a,cut,b] of links){
   if(!Object.hasOwn(input,cut))throw Error('Unknown cut '+cut);
   const key=cut;
   if(pairs.has(key))throw Error('Duplicate connection on '+cut);
   pairs.add(key);
   const contact=input[cut];
   if(contact==='-')continue;
   const nodes=contact.trim().split(/\s+/);
   if(nodes.length!==2||!nodes.every(n=>/^[A-Z][A-Z_0-9]*\.\w+$/.test(n)))throw Error('Supply two layer.island labels or a single dash.');
   if(nodes.map(n=>n.split('.')[0]).sort().join(' ')!==[a,b].sort().join(' '))continue;
   for(const [i,x] of nodes.entries()){
    if(!adj.has(x))adj.set(x,new Set());
    adj.get(x).add(nodes[1-i]);
   }
  }
  const groups=[],seen=new Set();
  for(const x of adj.keys()){
   if(seen.has(x))continue;
   const stack=[x],net=[];
   while(stack.length){const y=stack.pop();if(seen.has(y))continue;seen.add(y);net.push(y);stack.push(...adj.get(y))}
   groups.push(net.sort().join(' + '));
  }
  return groups.sort().join(' / ')||'open';
 }
 function union(list){
  const out=[];
  for(const [l,h] of list.slice().sort((a,b)=>a[0]-b[0])){
   if(l>=h)continue;
   if(out.length&&l<=out.at(-1)[1])out.at(-1)[1]=Math.max(out.at(-1)[1],h);
   else out.push([l,h]);
  }
  if(out.length>128)throw Error('Too many strips.');
  return out;
 }
 function intervals(raw){
  if(raw==='-')return [];
  const values=raw.trim().split(/\s+/);
  if(values.length>16)throw Error('Use at most 16 spans per layer.');
  return union(values.map(pair=>{
   if(!/^-?\d{1,6}:-?\d{1,6}$/.test(pair))throw Error('Use start:end in integer nm, separated by spaces, or a dash.');
   const [x,y]=pair.split(':').map(Number);
   if(x>=y)throw Error('A span must end after its start.');
   return [x,y];
  }));
 }
 const asBits=raw=>[...raw.matchAll(/1+/g)].map(m=>[m.index,m.index+m[0].length]);
 const asText=list=>list.map(([x,y])=>x+':'+y).join(' ')||'-';
 const overlaps=([x,y],[l,h])=>x<h&&l<y;
 function combine(op,a,b,d){
  if(op==='grow'||op==='shrink'){
   const r=op==='grow'?d:-d;
   return union(a.map(([x,y])=>[x-r,y+r]));
  }
  if(op==='inside')return a.filter(([x,y])=>b.some(([l,h])=>l<=x&&h>=y));
  if(op==='hit'||op==='miss')return a.filter(s=>b.some(p=>overlaps(s,p))===(op==='hit'));
  if(op==='or')return union([...a,...b]);
  const edges=[...new Set([...a.flat(),...b.flat()])].sort((x,y)=>x-y),out=[];
  for(let i=0;i<edges.length-1;i++){
   const x=edges[i],u=a.some(([l,h])=>l<=x&&x<h),v=b.some(([l,h])=>l<=x&&x<h);
   if(({and:u&&v,sub:u&&!v,xor:u!==v})[op])out.push([x,edges[i+1]]);
  }
  return union(out);
 }
 function measure(op,a,b,d,equal){
  const fails=n=>equal?n<=d:n<d;
  if(op==='width')return a.filter(([x,y])=>fails(y-x));
  if(op==='space')return a.slice(1).flatMap(([x],i)=>fails(x-a[i][1])?[[a[i][1],x]]:[]);
  const marks=[];
  for(const [x,y] of a)for(const [l,h] of b){
   if(op==='enclose'&&x>=l&&y<=h){
    if(fails(x-l))marks.push([l,x]);
    if(fails(h-y))marks.push([y,h]);
   }else if(op==='external'&&(l>=y||x>=h)&&fails(Math.max(l-y,x-h)))marks.push(l>=y?[y,l]:[h,x]);
  }
  return marks;
 }
 const dimensional=t=>['drc','geom'].includes(t.cat);
 function evaluate(t,code,input,trace=null){
  const program=parse(t,code);
  if(t.cat==='connect')return connections(program,input);
  const dim=dimensional(t),layers=new Map();
  for(const [name,value] of Object.entries(input)){
   if(!dim&&!/^[01]{8}$/.test(value))throw Error('Use eight bits per input mask.');
   layers.set(name,dim?intervals(value):asBits(value));
  }
  const read=name=>{if(!layers.has(name))throw Error('Unknown layer '+name+'. Define it before use.');return layers.get(name)};
  for(const [i,{key,Z,A,B,D,equal}] of program.entries()){
   const a=read(A),b=B?read(B):[];
   if(!dim&&D!=null)throw Error('Use layer operations on binary masks.');
   if(!Z){
    if(t.cat!=='drc'||i!==program.length-1)throw Error('A measurement must end a DRC exercise.');
    const marks=measure(key,a,b,D,equal);
    if(trace)trace.push(['Markers',marks]);
    return marks.length?'marker':'clear';
   }
   if(layers.has(Z))throw Error('Assign each derived layer only once.');
   const out=combine(key,a,b,D);
   layers.set(Z,out);
   if(trace)trace.push([Z,out]);
  }
  if(t.cat==='drc')throw Error('Add the final measurement statement.');
  const result=read('C');
  if(dim)return asText(result);
  return Array.from({length:8},(_,i)=>Number(result.some(([x,y])=>x<=i&&i<y))).join('');
 }


 const model={
  connect:'Declare only the stated bridges. Each cut lists two layer.island endpoints. A dash means the cut is absent. The result lists connected groups, with isolated islands omitted.',
  mask:'Derive C. Each strip is a run of 1s. Selection uses positive overlap, and containment allows coincident ends. Edge-only contact is outside this model.',
  geom:'Derive C on horizontal cross-sections. Input and output spans use start:end in nm. A dash means empty. Write offsets in µm, applied per side. Touching spans merge.',
  drc:'Use µm in the rule. Test spans use start:end in nm. A dash means empty. The result is marker if any measured span violates the check, otherwise clear.'
 };
 function prompt(t){
  if(t.cat==='connect')return model.connect+' Bind each cut once.';
  if(t.cat==='drc')return model.drc;
  if(t.cat==='geom')return model.geom;
  return model.mask+(t.cat==='opt'?' Use at most '+t.limit+' assignments.':'');
 }
 function alternate(t){
  if(t.cat==='connect')return 'Trace the path again from the opposite terminal. Turn on one cut at a time, then split the shared island. A path must depend on the named landings.';
  if(t.cat==='drc')return 'Inspect the derived population before enabling the measurement. Check one nanometre below the limit, exact equality and one nanometre above it.';
  if(t.cat==='geom')return 'Track left and right endpoints in nanometres. Merge coincident spans after each expansion and drop collapsed spans before the next step.';
  const [out,op,a,b]=t.recipe.split(';').at(-1).replace('=',' ').split(' ');
  const idea={
   hit:'Remove from '+a+' all whole components that miss '+b+'.',
   miss:'Subtract from '+a+' the complete components selected by interaction with '+b+'.',
   and:'Cut '+b+' out of '+a+', then remove those leftovers from the original '+a+'.',
   sub:'Find the shared footprint first, then remove only that footprint from '+a+'.',
   or:'Merge the symmetric difference with the common area. This reconstructs the union.',
   xor:'Compute each directional difference separately, then combine them.',
   inside:'Find protrusions of '+a+' beyond '+b+'. Reject every whole '+a+' component containing a protrusion.'
  };
  return 'Independent check of the final step. '+idea[op]+(t.cat==='opt'?' Use this for comparison outside the statement budget.':'');
 }
 function syntaxGuide(t){
  if(t.cat==='connect')return connectCode(t.lang,[['L1','CUT1','L2'],['L2','CUT2','L3']]);
  const keys=['and','or','sub','xor','hit','miss','inside'];
  if(dimensional(t))keys.push('grow','shrink');
  if(t.cat==='drc')keys.push('width','space','external','enclose');
  return keys.map(op=>syntax[t.lang][op].replace(/\bD\b/g,'0.075')).join('\n');
 }
 function extend(){
  const count={};
  for(const task of codingTasks.slice(1000)){
   task.area=metricKeys[task.op]?families.drc:['grow','shrink'].includes(task.op)?families.geom:families.layer;
   task.trap='The starter uses “'+task.starter+'”. Check it on test '+(checkCode(task,task.starter).findIndex(r=>!r.ok)+1)+' and compare the output against the target.';
   task.other=metricKeys[task.op]?'Use a boundary control below, at and above 0.1 in the stated units. Check the measurement field as well as the inequality.':task.area===families.geom?'Move each edge independently and clamp a vanished strip to zero.':'Trace each run of covered cells, then compare complete shapes and clipped areas before choosing the operation.';
  }
  for(const item of rulePractice){
   const t={...item,index:codingTasks.length},net=t.cat==='connect';
   t.limit=t.recipe.split(';').length;
   t.solution=write(t.lang,t.recipe,net);
   t.starter=write(t.lang,t.broken,net);
   t.alternative=t.explain;
   t.other=alternate(t);
   t.complexity=net?'The connectivity walk visits each modeled island and link once before sorting the output. This example omits geometric extraction.':dimensional(t)?'Work depends on the number of derived intervals. Two-layer checks can compare each pair of intervals in this small simulator.':'Each step processes an eight-bin strip. Compare how many intermediate shapes your alternative creates before estimating any cost on real layouts.';
   t.model=prompt(t);
   const id=t.cat+t.lang;
   t.ordinal=count[id]||0;count[id]=t.ordinal+1;
   if(t.cat==='port'){
    t.from=ruleLanguages.filter(l=>l!==t.lang)[t.ordinal%2];
    t.sourceDeck=write(t.from,t.recipe);
   }
   codingTasks.push(t);
  }
 }
 extend();
 return {evaluate,write,intervals,asBits,asText,syntaxGuide,dimensional};
})();

