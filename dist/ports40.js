'use strict';
// Independent expected geometry. The two reference implementations share only the
// stated geometry contract, not any candidate source or candidate output.
const contracts40=[
 ['Landing pad clean-up','PAD EXT HOLE GUARD','Combine PAD and EXT, then cut out HOLE.','T=or PAD EXT;C=sub T HOLE','T=or PAD EXT;C=xor T HOLE',0,[45,'external',26],
 ['0:100','90:150','70:80 175:190','0:70 80:150'],['-','25:70','0:30','30:70'],'A cut beyond both shapes must never add metal.'],
 ['Active pin stripe','PIN ACTIVE BLOCK WELL','Clip PIN to ACTIVE and remove BLOCK from the clipped stripe.','T=and PIN ACTIVE;C=sub T BLOCK','T=or PIN ACTIVE;C=sub T BLOCK',1,[34,'enclose',14],
 ['20:160','0:110','75:90','20:75 90:110'],['10:50','60:90','-','-'],'Disjoint PIN and ACTIVE must produce an empty result.'],
 ['Split strap window','STRAP TRIM SLOT FENCE','Subtract TRIM and SLOT from STRAP.','T=sub STRAP TRIM;C=sub T SLOT','T=sub STRAP TRIM;C=or T SLOT',0,[55,'space',29],
 ['0:180','40:60','120:140','0:40 60:120 140:180'],['15:60','-','80:100','15:60'],'A slot crossing a strap creates two independent edges to check.'],
 ['Power island screening','PWR ENABLE CUT SEAL','Keep whole PWR components overlapping ENABLE, then subtract CUT.','T=hit PWR ENABLE;C=sub T CUT','T=and PWR ENABLE;C=sub T CUT',1,[72,'external',38],
 ['0:110 130:220','5:10','60:70','0:60 70:110'],['0:70','70:90','-','-'],'Positive overlap selects the whole island. Touching alone does not qualify.'],
 ['Unprotected contact','LAND CAP VOID RING','Keep whole LAND components with no CAP overlap, then remove VOID.','T=miss LAND CAP;C=sub T VOID','T=sub LAND CAP;C=sub T VOID',0,[42,'enclose',19],
 ['0:90 100:210','60:80','130:155','100:130 155:210'],['0:50','50:60','-','0:50'],'A partially capped component must disappear completely.'],
 ['Shield patch audit','SHIELD TRIM PATCH SUB','Remove TRIM from SHIELD first, then union PATCH even where it crosses TRIM.','T=sub SHIELD TRIM;C=or T PATCH','T=or SHIELD PATCH;C=sub T TRIM',0,[61,'space',35],
 ['0:150','40:80','35:50','0:50 80:150'],['-','25:40','10:50','10:50'],'A patch crossing the trim reveals whether the operations ran in the required order.'],
 ['Dual mask reconciliation','LEFT RIGHT EXCL SINK','Find regions belonging to exactly one of LEFT and RIGHT, then remove EXCL.','T=xor LEFT RIGHT;C=sub T EXCL','T=or LEFT RIGHT;C=sub T EXCL',0,[41,'external',22],
 ['0:120','65:190','25:35','0:25 35:65 120:190'],['10:70','10:70','-','-'],'Identical masks must cancel, even when a union looks plausible on disjoint samples.'],
 ['Deep well population','TAP WELL BAN MARK','Keep TAP components wholly contained in WELL, then subtract BAN.','T=inside TAP WELL;C=sub T BAN','T=hit TAP WELL;C=sub T BAN',1,[31,'enclose',16],
 ['20:90 110:175','0:140','45:60','20:45 60:90'],['0:80','10:50','-','-'],'A tap protruding at one end must be dropped rather than clipped.'],
 ['Contact context','MESH VOID VIA BOX','Subtract VOID from MESH. Keep only resulting whole islands that overlap VIA.','T=sub MESH VOID;C=hit T VIA','T=hit MESH VIA;C=sub T VOID',2,[65,'space',46],
 ['0:200','90:120','0:20','0:90'],['0:200','60:80','60:80','-'],'A cut before selection can strand a previously connected island.'],
 ['Repair overlay release','WIRE ECO BAN ZONE','Remove BAN only from ECO, then combine the result with WIRE.','T=sub ECO BAN;C=or WIRE T','T=or WIRE ECO;C=sub T BAN',0,[49,'space',32],
 ['0:100','80:200','40:120','0:100 120:200'],['0:110','-','10:80','0:110'],'The base wire is protected even where a repair exclusion overlaps it.'],
 ['Product option screening','BUMP OPT NOFILL VIASTOP','Select complete BUMP islands that overlap OPT. Discard any selected island overlapping NOFILL.','T=hit BUMP OPT;C=miss T NOFILL','T=hit BUMP OPT;C=sub T NOFILL',1,[77,'external',58],
 ['0:100 110:250','0:200','80:90','110:250'],['0:80','90:100','-','-'],'A tiny exclusion should suppress one whole island only.'],
 ['Isolation handoff','ISO LIMIT WAIVE OXIDE','Intersect ISO with LIMIT. Reject any resulting component that overlaps WAIVE.','T=and ISO LIMIT;C=miss T WAIVE','T=miss ISO WAIVE;C=and T LIMIT',1,[58,'enclose',21],
 ['0:120','25:110','5:15','25:110'],['0:120','25:110','25:26','-'],'A waiver outside the clipped interval cannot suppress a valid internal check.']
];
const routes40=deckDialects.flatMap(a=>deckDialects.filter(b=>a!==b).map(b=>[a,b]));
const routeText40=([a,b])=>deckBrand[a]+' to '+deckBrand[b];
const ports40=()=>desk().ports??={which:0,route:0,method:'port',work:{}};
const portCache40=new Map();
function port40(i,lang){
 const key=i+'/'+lang;
 if(portCache40.has(key))return portCache40.get(key);
 const [title,layers,brief,derive,broken,mode,limits,first,second,proof]=contracts40[i];
 const [base]=layers.split(' ');
 const spec={title,layers,brief,derive,broken,limits,proof,links:base+' K1 M9;M9 K2 TOP',
  direct:(s,big)=>mode===1?[s,big,'-']:mode===2?[s,'-',big]:[s,'-','-'],samples:[first,second]};
 const p=deckProject(spec,i+12,lang);
 // An additional translated fixture for every nonempty population verifies invariance.
 const shift=t=>t.replace(/-?\d+/g,n=>String(Number(n)+37));
 const moved=p.rows.filter(r=>r.expected[0]!=='-').map(r=>({name:'Offset · '+r.name,
   input:Object.fromEntries(Object.entries(r.input).map(([k,v])=>[k,shift(v)])),
   expected:[shift(r.expected[0]),...r.expected.slice(1)]}));
 p.rows=p.rows.concat(moved);portCache40.set(key,p);
 return p;
}
function portView40(){
 const root=ports40(),[a,b]=routes40[root.route],i=data.mode*3+root.which;
 const key=[i,a,b,root.method].join('/');
 const s=root.work[key]??={file:0,files:{}},p=port40(i,b),ref=port40(i,a);
 const files=p.checks.map((_,j)=>s.files[j]??(root.method==='port'?p.starter[j]:''));
 return {root,s,p,ref,files,key};
}
function gradePort40(ref,p,files){
 const baseline=deckGrade(ref,ref.files),result=deckGrade(p,files);
 const diff=result.stage.map((stage,j)=>stage.filter((r,k)=>r.got!==baseline.stage[j][k].got));
 return {baseline,result,diff,pass:baseline.ok&&result.ok&&diff.every(a=>!a.length)};
}
function runPort40(){
 const {ref,p,s,files}=portView40();
 const report=gradePort40(ref,p,files);
 s.ran=true;s.attempts=(s.attempts||0)+1;s.pass=report.pass;
 return report;
}
function portReport40(p,s,report){
 if(!report)return '<p class="desk-caption">Run the full suite to compare the source and target against the same expected results.</p>';
 const {result,diff,pass,baseline}=report;
 const count=diff.flat().length;
 return '<div class="x40-report" role="status"><b class="'+(pass?'passed':'failed')+'">'+result.n+' / '+result.total+' target checks passed</b>'+
 '<p class="desk-caption">Reference · '+baseline.n+' / '+baseline.total+' passed · '+count+(count===1?' difference':' differences')+'</p>'+
 diff.map((errs,j)=>errs.length?fold(p.checks[j]+' · '+errs.length+(errs.length===1?' difference':' differences'),errs.slice(0,3).map(row=>'<b>'+html(row.name)+'</b>'+codeText(suitePairs(row.input)+'\nExpected  '+row.want+'\nReceived  '+row.got)).join('')+
 action('hFile','Edit '+p.checks[j],'btn secondary small',j),j===diff.findIndex(rows=>rows.length)):'').join('')+
 (pass?callout('Defend the migration',p.p.proof+' Explain which failing fixture would detect the old implementation and which production checks are still missing.'):'')+'</div>';
}
function migrationPage40(){
 const {root,s,p,ref,files}=portView40(),i=s.file;
 const report=s.ran?gradePort40(ref,p,files):null;
 const syntax=i===0?'NAME = layer/datatype':ruleLab.syntaxGuide({lang:p.lang,cat:i===4?'connect':i===1?'geom':'drc'});
 const picker=selectBox('spec40',contracts40.slice(data.mode*3,data.mode*3+3).map((r,j)=>[j,r[0]]),root.which,'Deck assignment');
 const route=selectBox('route40',routes40.map((r,k)=>[k,routeText40(r)]),root.route,'Migration route');
 const mapping=p.names.map((name,j)=>name+' = '+p.tags[j]).join('\n');
 return '<div class="x40-row">'+picker+route+optionStrip('hMethod',[['port','Repair port'],['blank','Write from scratch']],root.method,'Assignment type')+'</div>'+
 '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel(p.p.title,deckBrand[ref.lang],'blue')+
 '<p>'+html(p.p.brief)+' '+html(p.instructions[2]+' '+p.instructions[3])+'</p>'+
 '<h3>Drawing map and connections</h3>'+codeText(mapping+'\n'+p.bridge.map(([a,cut,b])=>a+' to '+b+' through '+cut).join('\n'))+
 '<p class="desk-caption">Cross-sections use nm. Write lengths in µm. Touching intervals merge and a dash means empty.</p>'+
 '<h3>Source · '+deckBrand[ref.lang]+' · '+p.checks[i]+'</h3>'+codeText(ref.files[i])+
 fold('Review all five source files',codeText(ref.files.join('\n\n')))+
 fold('Geometry and connectivity fixtures',codeText(p.rows.map(r=>r.name+'\n'+suitePairs(r.input)+'\nExpected  '+r.expected.join(' · ')).concat(p.links.map(r=>r.name+'\n'+suitePairs(r.input)+'\nExpected  '+r.expected)).join('\n\n')))+
 '<p class="desk-caption">These are interview simulations of selected operations. Practice the reasoning behind each rule and its boundary cases.</p></section>'+
 '<section class="card desk-card">'+coachLabel('Target · '+deckBrand[p.lang],'5 files','purple')+
 '<div class="x40-tabs">'+optionStrip('hFile',p.checks.map((label,j)=>[j,label+(report?(report.diff[j].length?' · Retry':' ✓'):'')]),i,'Target files')+'</div>'+
 '<label class="ws-editor">'+html(p.instructions[i])+'<textarea id="portText40" aria-label="Target source" spellcheck="false" autocomplete="off" rows="7" maxlength="2400">'+html(files[i])+'</textarea></label>'+
 '<div class="actions desk-foot">'+action('hRunPort','Run comparison','btn primary small')+action('xMarkers','Predict markers','btn secondary small')+action('hExport','Export handoff','btn secondary small')+action('vExternal','Check external results','btn secondary small')+'</div>'+
 '<p class="desk-caption">Ctrl + Enter to run. Practice drafts save on this browser.</p>'+
 fold('Supported target syntax',codeText(syntax))+
 fold('Compare target answer',codeText(p.files[i])+'<p>'+html(p.p.proof)+'</p>')+
 '<div id="portResult40">'+portReport40(p,s,report)+'</div></section></div>';
}
function downloadPort40(){
 const {ref,p,files,root}=portView40();
 const report=gradePort40(ref,p,files);
 const pack={title:p.p.title,brief:p.p.brief,route:routeText40(routes40[root.route]),scope:'Simulated interview fixtures only',files:p.checks.map((name,i)=>({name,original:ref.files[i],target:files[i]})),...report};
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));
 a.href=url;a.download='VLSI-Prep-'+ref.lang+'-to-'+p.lang+'-'+p.index+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function editPort40(text){
 const {s}=portView40();s.files[s.file]=text;s.ran=false;delete s.pass;save();
 $('#portResult40').innerHTML='<p class="desk-caption">Changes pending. Run comparison to refresh the results.</p>';
 $$('.x40-tabs button').forEach((b,i)=>b.textContent=portView40().p.checks[i]);
}
