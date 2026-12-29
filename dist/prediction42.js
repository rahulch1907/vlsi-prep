'use strict';
let marker42=null;
function markerMenu42(){
 voice41.reset('modal');marker42=null;
 const solved=track42().markers;
 show(modalHead('Predict the markers')+'<div class="v41-prompt"><p>Trace a cross-section, predict the two checks, then repair the faulty line. These exercises run entirely in your browser.</p>'+
 contracts40.slice(data.mode*3,data.mode*3+3).map(([title,,desc],i)=>'<section class="v42-block"><h3>'+html(title)+'</h3><p>'+html(desc)+'</p><div class="actions">'+
 deckDialects.map((lang,j)=>action('xPredict',deckBrand[lang]+(solved[i*3+j]?' ✓':''),'btn secondary small',i*3+j)).join('')+'</div></section>').join('')+
 '<p class="v42-muted">'+roles[data.mode]+' · Each language has a different planted error. Simplified interview syntax and dimensions apply.</p></div>','guide-modal');
}
function makeMarker42(mode,id){
 const index=mode*3+Math.floor(id/3),dialect=deckDialects[id%3],p=port40(index,dialect);
 const fault=1+(index+id%3)%3,files=p.files.slice();files[fault]=p.starter[fault];
 const run=deckGrade(p,files),first=run.stage[fault].findIndex(r=>!r.ok);
 const indices=[first];
 // Include both a violating and a legal boundary independently of the broken file.
 for(const n of [3,4,5,6,7,8,0,1]){
  if(indices.length===4)break;
  if(!indices.includes(n))indices.push(n);
 }
 return {p,id,mode,fault,files,run,indices:shuffled(indices),guesses:{},choice:0,checked:false};
}
function diagram42(p,row){
 const layers=p.tags.map(tag=>row.input[tag]==='-'?[]:row.input[tag].split(' ').map(pair=>pair.split(':').map(Number)));
 const flat=layers.flat(2),min=Math.min(0,...flat),max=Math.max(...flat,min+1),colors=['#739df4','#59cca8','#ed9876','#b087ff'];
 return '<div class="x42-profile">'+layers.map((spans,i)=>'<div><b>'+html(p.names[i])+'</b><span aria-hidden="true">'+spans.map(([a,b])=>'<i style="left:'+100*(a-min)/(max-min)+'%;width:'+100*(b-a)/(max-min)+'%;background:'+colors[i]+'"></i>').join('')+'</span><small>'+html(row.input[p.tags[i]])+'</small></div>').join('')+'</div>';
}
function presentMarker42(){
 const s=marker42,p=s.p;
 show(modalHead('Predict the markers')+'<div class="v41-prompt"><div class="desk-top"><h2>'+html(p.p.title)+'</h2><span class="tag mint">'+deckBrand[p.lang]+'</span></div>'+
 '<p>'+html(p.p.brief+' '+p.instructions[2]+' '+p.instructions[3])+'</p>'+
 '<p class="v42-muted">Predict the intended result, before the bug. Coordinates are start:end in nm. A dash means empty. Touching spans merge. Mark a check if any eligible feature violates it.</p>'+
 s.indices.map((n,i)=>'<section class="v42-block"><h3>Window '+(i+1)+'</h3>'+diagram42(p,p.rows[n])+
 [2,3].map(k=>'<div class="x42-pick"><b>'+html(p.checks[k])+'</b><div class="desk-strip">'+
 ['clear','marker'].map(v=>action('xGuess',v==='clear'?'Clear':'Marker','desk-option',i+'|'+k+'|'+v,'aria-label="Window '+(i+1)+' '+p.checks[k]+' '+v+'" aria-pressed="false"')).join('')+'</div></div>').join('')+'</section>').join('')+
 '<h3>Which stage needs repair?</h3><p class="v42-muted">The deck uses µm. One of the following stages differs from the contract.</p>'+
 [1,2,3].map(j=>'<section>'+codeText(s.files[j])+action('xBlame',p.checks[j],'btn secondary small',j,'aria-pressed="false"')+'</section>').join('')+
 '<div class="actions">'+action('xJudge','Check predictions','btn primary small')+action('xMarkers','All briefs','btn secondary small')+'</div><p id="xHint" role="status"></p></div>','guide-modal');
}
function judgeMarker42(){
 const s=marker42,p=s.p;
 if(Object.keys(s.guesses).length<8||!s.choice){$('#xHint').textContent='Choose all eight outcomes and the stage you would fix.';return}
 s.checked=true;
 let points=0;
 const cards=s.indices.map((n,i)=>{
  const err=[2,3].map(k=>{
   const pick=s.guesses[i+'|'+k],target=p.rows[n].expected[k-1],actual=s.run.stage[k][n].got;
   if(pick===target)points++;
   return '<p><b>'+html(p.checks[k])+'</b> · Your call '+pick+' · Expected '+target+' · Faulty deck '+html(actual)+'</p>';
  }).join('');
  return fold('Window '+(i+1)+' · C = '+p.rows[n].expected[0],diagram42(p,p.rows[n])+err,true);
 }).join('');
 const fault=s.fault,wrong=s.run.stage[fault].find(r=>!r.ok);
 s.predicted=points===8&&s.choice===fault;
 show(modalHead('Repair the deck')+'<div class="v41-prompt"><h2>'+points+' / 8 predictions · '+(s.choice===fault?'Stage identified':'Revisit the stage')+'</h2>'+
 '<p>'+html(p.instructions[fault])+'</p>'+callout('First failing stage · '+p.checks[fault],wrong.name+' · Expected '+wrong.want+' · Received '+wrong.got)+
 '<label>Fix the '+html(p.checks[fault])+' stage<textarea rows="4" id="xRepair" class="code-input" aria-label="Repair source" spellcheck="false" maxlength="1600">'+html(s.files[fault])+'</textarea></label>'+
 '<div class="actions">'+action('xVerify','Test repair','btn primary small')+action('xPredict','Retry predictions','btn secondary small',s.id)+action('xMarkers','All briefs','btn secondary small')+'</div>'+
 '<div id="xRepairResult" role="status"></div>'+fold('Reference repair',codeText(p.files[fault]))+cards+'</div>','guide-modal');
}
function repair42(){
 const s=marker42,files=s.files.slice();files[s.fault]=$('#xRepair').value;
 const result=deckGrade(s.p,files),bad=result.stage.flat().find(r=>!r.ok);
 if(s.predicted&&result.ok){track42().markers[s.id]=true;save()}
 const out=$('#xRepairResult');
 out.innerHTML='<div class="v42-block"><h3>'+result.n+' / '+result.total+' checks passed</h3>'+
 (bad?callout(bad.name,'Expected '+bad.want+' · Received '+bad.got):
 '<p>'+(s.predicted?'Round complete.':'Repair passed. Retry the predictions to complete this round.')+'</p>'+
 callout('Defend the fix',s.p.p.proof+' What counterexample would have exposed the original rule?')+voice41.box(s,0,'What counterexample would have exposed the original rule?',45,'modal','Deck repair'))+'</div>';
}
document.addEventListener('input',e=>{if(e.target.id==='xRepair'&&$('#xRepairResult')?.innerHTML){voice41.turn();$('#xRepairResult').innerHTML=''}});
