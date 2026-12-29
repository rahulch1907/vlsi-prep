// Inline evidence for existing example, test and comparison sections.
function stripDiagram(rows,caption,unit='nm'){
 const widths=rows.flatMap(r=>r[1].flat());
 const first=Math.min(...widths,Infinity),last=Math.max(...widths,-Infinity);
 if(!widths.length)return '<p class="desk-caption">All layers are empty.</p>';
 const x=n=>121+Math.round(315*(n-first)/Math.max(1,last-first));
 const height=rows.length*35+46;
 return '<svg class="case-figure" role="img" aria-label="'+html(caption)+'" viewBox="0 0 450 '+height+'">'+
 rows.map(([name,spans],i)=>{
  const y=14+i*35,c=name==='Markers'?'#ff8698':name==='Target'?'#53ddaa':name==='Your C'?'#c9a4ff':['#7bb6ff','#ffbe68','#b09dff','#56cccd','#ff9fc4'][i%5];
  return '<text x="10" y="'+(y+17)+'" font-size="'+Math.min(15,156/name.length)+'" fill="#eceffd">'+html(name)+'</text>'+
  '<rect x="121" y="'+y+'" width="315" height="24" rx="6" fill="#222536"/>'+
  spans.map(([l,h])=>'<rect x="'+x(l)+'" y="'+(y+1)+'" width="'+Math.max(2,x(h)-x(l))+'" height="22" rx="4" fill="'+c+'"><title>'+html(name)+' '+l+' to '+h+' '+unit+'</title></rect>').join('');
 }).join('')+'<g font-size="14" fill="#bfc8dc"><text x="121" y="'+(height-9)+'">'+first+' '+unit+'</text><text x="436" text-anchor="end" y="'+(height-9)+'">'+last+' '+unit+'</text></g></svg>';
}
function connectionDiagram(input){
 const cuts=Object.entries(input);
 return '<svg class="case-figure" role="img" aria-label="Cut landings for each input" viewBox="0 0 460 '+(cuts.length*47+12)+'">'+cuts.map(([cut,contact],i)=>{
  const [a,b]=contact==='-'?['–','–']:contact.split(' '),y=i*47+9;
  return (contact==='-'?'':'<path stroke="#bab2f4" stroke-width="2" d="M138 '+(y+17)+'h184"/>')+
   [a,cut,b].map((s,j)=>'<rect x="'+(8+154*j)+'" y="'+y+'" width="136" height="34" rx="10" fill="'+['#223858','#4a3641','#213f3d'][j]+'"/><text font-size="'+Math.min(15,185/s.length)+'" x="'+(76+154*j)+'" y="'+(y+22)+'" fill="#f2f3ff" text-anchor="middle">'+html(s)+'</text>').join('');
 }).join('')+'</svg>';
}
function ruleFigure(t,input,expected,actual){
 if(t.cat==='connect')return connectionDiagram(input);
 if(t.recipe){
  if(ruleLab.dimensional(t)){
   const rows=Object.entries(input).map(([key,text])=>[key,ruleLab.intervals(text)]);
   const trace=[];ruleLab.evaluate(t,t.solution,input,trace);
   if(t.cat==='drc')rows.push(['Measured',trace.at(-2)[1]],trace.at(-1));
   else {
    rows.push(['Target',ruleLab.intervals(expected)]);
    if(actual!=null&&actual!==expected)rows.push(['Your C',ruleLab.intervals(actual)]);
   }
   return stripDiagram(rows,t.title+' · '+expected);
  }
  const rows=Object.entries(input).map(([n,v],i)=>[n,v,['blue','orange','periwinkle','cyan','pink'][i%5]]);
  rows.push(['Target',expected,'mint']);
  if(actual!=null)rows.push(['Your C',actual,actual===expected?'mint':'rose']);
  const w=Math.max(6,...rows.map(([name])=>name.length));
  return '<div class="mask-chart">'+rows.map(([title,mask,tone])=>'<div class="mask-row '+tone+'"><b style="flex-basis:'+Math.min(110,w*9)+'px;min-width:0;overflow-wrap:anywhere">'+html(title)+'</b>'+[...mask].map(bit=>'<span class="mask-bit bit-'+bit+'">'+bit+'</span>').join('')+'</div>').join('')+'</div>';
 }
 if(input.A)return maskChart(input,expected,actual);
 if(input.widthNm!=null)return stripDiagram([['Original',[[0,input.widthNm]]],['Target',expected?[[ (input.widthNm-expected)/2,(input.widthNm+expected)/2 ]]:[]]],t.title);
 const key=metricKeys[t.op],d=Math.round(input[key]*1000);
 const rows=[[key,[[0,d]]],['Limit',[[0,100]]]];
 if(d<100)rows.push(['Markers',[[d,100]]]);
 return stripDiagram(rows,'Observed value and threshold',t.op==='area'?'× 0.001 µm²':'nm');
}
function ruleContext(t){
 if(!t.recipe)return '';
 const source=t.sourceDeck?'<div class="desk-caption">Port this '+t.from+' fragment to '+t.lang+'</div>'+codeText(t.sourceDeck):'';
 return source+'<p class="desk-caption">'+html(t.area)+' · '+html(t.model)+'</p>';
}
function ruleTips(t){
 const ref=ruleLab.syntaxGuide(t);
 return '<p>Use the named inputs in the example. The local parser accepts these practice forms and arbitrary intermediate layer names. Keep one SVRF statement per line and end RS or PVL statements with semicolons.</p>'+codeText(ref)+
 (t.cat==='connect'?'':'<p>Z is the output, A and B are input layers. Replace them with the names for this problem. Sizing and measurement examples use µm.</p>')+
 '<p>Training fragments only. Layer checks use horizontal strips. Connectivity uses supplied landings. Confirm syntax, point contacts, corner cases and hierarchy in your authorized tool.</p>';
}
function deckLessons(t){
 return callout('Common mistake',t.trap)+callout('Another approach',t.other);
}

