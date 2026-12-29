'use strict';
// Visual debug and layout editing share the existing career-level storage and tabs.
const fieldMode=()=>pvStore().tab===4?'edit':'evidence';
const fieldState=(mode=fieldMode())=>(desk().field??={})[mode]??={pos:0,area:'All',items:{}};
function fieldRound(){
 const edit=fieldMode()==='edit',d=fieldState(),rows=edit?singleRows():visualRows();
 const list=rows.map((r,i)=>({r,i})).filter(({r})=>d.area==='All'||r.area===d.area);
 const k=Math.max(0,list.findIndex(({i})=>i===d.pos)),{r,i}=list[k];
 const s=d.items[i]??={};
 const missed=list.filter(o=>d.items[o.i]?.pass===false);
 const done=list.filter(o=>d.items[o.i]?.pass===true);
 return {edit,d,rows,list,k,i,r,s,missed,done};
}
function fieldPage(){
 const {edit,d,rows,list,k,i,r,s,missed,done}=fieldRound();
 const tabs=['All',...new Set(rows.map(r=>r.area))];
 return '<div class="fd-nav">'+optionStrip('fdArea',tabs.map(a=>[a,a]),d.area,'Engineering area')+
 '<span class="desk-caption">'+done.length+' / '+list.length+' passed</span>'+
 action('fdMiss','Retry missed · '+missed.length,'text-btn','',missed.length?'':'disabled')+'</div>'+
 deskPicker('fieldRound',list.map(({r,i},j)=>[j,r.area+' · '+r.title+(edit?' · '+r.version:'')+(d.items[i]?.pass?'  ✓':d.items[i]?.pass===false?'  · Retry':'')]),k,'fdOpen','round','Interview case')+
 (edit?editPage(r,s):evidencePage(r,s))+
 '<p class="hint pv-note">Synthetic interview case · Drawings are schematic. Only the stated measurements and assumptions apply.</p>';
}
function fieldFooter(s,label){
 return '<div class="actions fd-foot">'+(s.checked?action('fdRetry','Try again','btn secondary small')+action('fdOpen','Continue '+icon('right',14),'btn primary small','next'):action('fdCheck',label,'btn primary'))+'</div>';
}
const fieldNotes=s=>fold('Defend your answer','<label class="desk-field">'+html(trackPrompt())+'<textarea rows="3" id="fieldDraft" maxlength="1200" placeholder="Optional notes · saved on this device">'+html(s.draft)+'</textarea></label>',!!s.draft);
const fieldTitle=(title,color,area)=>'<div class="desk-top"><h2>'+html(title)+'</h2><span class="tag '+color+'">'+html(area)+'</span></div>';
function fieldSvg(inner,title){
 return '<svg viewBox="0 0 480 260" class="die" role="img" aria-label="'+html(title)+'">'+inner+'</svg>';
}
function editSvg(r,x,bad=false){
 const grid=Array.from({length:25},(_,i)=>'<path d="M'+i*20+' 0V260M0 '+i*20+'H480"/>').join('');
 return fieldSvg('<g stroke="#19283d" stroke-width="1">'+grid+'</g>'+r.draw(x)+
 (bad?'<rect x="4" y="4" width="472" height="252" fill="none" stroke="#ff637e" stroke-width="3" stroke-dasharray="7 5" rx="15"/>':'')+
 '<text x="240" y="250" text-anchor="middle" fill="#c9d7f0" font-family="Inter, sans-serif" font-size="14">'+html(r.edit+' · '+x+' '+r.units)+'</text>',r.title+' · '+x+' '+r.units);
}
function editTools(r,s){
 const x=s.value??r.start;
 return '<div class="fd-knob"><div class="desk-top"><label for="fdSlider">'+html(r.edit)+'</label><b id="fdValue">'+x+' '+r.units+'</b></div><div class="fd-step">'+
 action('fdStep','−','btn secondary small',-1,'aria-label="Decrease by one"')+'<input id="fdSlider" type="range" min="'+r.lo+'" max="'+r.hi+'" step="1" value="'+x+'">'+
 action('fdStep','+','btn secondary small',1,'aria-label="Increase by one"')+'</div><div class="fd-ends"><span>'+r.lo+'</span>'+action('fdReset','Reset to '+r.start,'text-btn')+'<span>'+r.hi+'</span></div></div>';
}
function editPage(r,s){
 const x=s.value??r.start,pass=r.start===r.best,changed=x!==r.start,ok=r.test(x).every(z=>z[1]);
 const target=editTarget(r);
 const limit=r.low===r.high?String(r.low):r.low+'–'+r.high;
 const checks=value=>r.test(value).map(([msg,valid])=>'<div class="fd-rule '+(valid?'good':'bad')+'"><b>'+(valid?'Pass':'Fail')+'</b> '+html(msg).replace(/([≥≤=])/g,(c)=>valid?c:({'≥':'&lt;','≤':'&gt;','=':'≠'})[c])+'</div>').join('');
 return '<div class="desk-grid fd-grid"><section class="card desk-card">'+fieldTitle(r.title,'cyan',r.area)+
 '<p>'+html(r.what)+'</p><div id="fdCanvas">'+editSvg(r,x,s.checked&&!ok)+'</div>'+
 '<div class="fd-ends"><span>Original · '+r.start+' '+r.units+'</span>'+ib('fdZoom','search','Enlarge drawing','edit')+'</div>'+
 (!s.checked?editTools(r,s):'<h3>Your edit · '+x+' '+r.units+'</h3>'+checks(x)+
 fold('Compare your target with the original','<b>Original</b>'+editSvg(r,r.start,!pass)+checks(r.start)+'<b>Target value</b>'+editSvg(r,target.value)+checks(target.value),!s.pass))+
 '</section><section class="card desk-card">'+fieldTitle('Signoff decision','purple','Integer steps')+
 '<p>'+html(r.rule)+'</p><h3>1. '+html(target.prompt)+'</h3><p>'+html(target.context)+'</p>'+
 (!s.checked?optionStrip('fdPredict',[[1,target.yes],[0,target.no]],s.predict,'Original verdict')+
 '<h3 class="fd-gap">2. '+html(target.title)+'</h3><p>'+html(target.detail)+'</p>':
 pvVerdict(s,'Your decision · '+(s.predict?target.yes:target.no)+'. Expected · '+(target.verdict?target.yes:target.no)+'. The original '+(pass?'passes.':'fails.')+(r.objective===3?' Minimum cost · '+Math.abs(r.best-r.start)+' ticks.':''))+
 callout('Legal value · '+limit+' '+r.units,(ok?(x===target.value?'You found the target.':'Your edit passes but misses the requested target.'):'Your edit leaves a failed check.')+' '+target.title+' · '+target.value+' '+r.units+'. '+r.logic)+
 fold('Interviewer follow-up',callout(r.ask,r.answer)))+fieldFooter(s,'Check decision')+
 fieldNotes(s)+'</section></div>';
}
function evidencePage(r,s){
 const choice=s.pick,correct=r.correct;
 const diagram=(key,label)=>'<div class="fd-figure"><div class="desk-top"><b>'+label+'</b>'+ib('fdZoom','search','Enlarge '+label,key)+'</div>'+fieldSvg(r[key],r.title+' · '+label)+'</div>';
 const net=(key,title)=>'<div><b>'+title+'</b>'+codeText(r[key])+'</div>';
 return '<section class="card desk-card fd-evidence">'+fieldTitle(r.title,'blue',r.area)+'<p>'+html(r.brief)+'</p>'+
 '<div class="fd-pair">'+diagram('layout','Layout')+diagram('schematic','Intended circuit')+'</div>'+
 '<div class="fd-pair">'+net('source','Source netlist')+net('extracted','Extracted netlist')+'</div></section>'+
 '<div class="desk-grid"><section class="card desk-card"><h2>1. Pin the decisive report line</h2><p>Choose the strongest evidence for the root cause.</p><div class="pv-lines">'+r.report.split('\n').map((line,j)=>action('fdLine','<b>'+String(j+1).padStart(2,'0')+'</b><code>'+html(line)+'</code><span>'+(s.checked&&j+1===r.clue?'✓':s.line===j+1?'●':'')+'</span>','pv-line '+(s.checked?(j+1===r.clue?'good':s.line===j+1?'bad':''):''),j+1,'aria-pressed="'+(s.line===j+1)+'" '+(s.checked?'disabled':''))).join('')+'</div>'+fieldNotes(s)+'</section>'+
 '<section class="card desk-card"><h2>2. Diagnose the failure</h2><div class="answers fd-options">'+r.choices.map((c,j)=>action('fdPick','<b>'+'ABC'[j]+'</b><span>'+html(c)+'</span>','choice '+(s.checked?(j===correct?'right':choice===j?'wrong':''):''),j,'aria-pressed="'+(choice===j)+'" '+(s.checked?'disabled':''))).join('')+'</div>'+
 (s.checked?pvVerdict(s,'Best evidence · line '+r.clue+'. '+r.why)+callout('Fix',r.fix)+callout('Proof',r.proof)+fold('Interviewer follow-up',callout(r.push,r.reply)):'')+
 fieldFooter(s,'Check diagnosis')+'</section></div>';
}
function fieldGrade(edit,r,s){
 if(!edit)return s.pick===r.correct&&s.line===r.clue;
 const target=editTarget(r);
 return s.predict===Number(target.verdict)&&(s.value??r.start)===target.value;
}
function fieldMove(value){
 const {list,d,k}=fieldRound();
 const index=value==='shuffle'?(k+1+Math.floor(Math.random()*(list.length-1)))%list.length:value==='next'?(k+1)%list.length:+value;
 d.pos=list[index].i;pvPaint(true);
}
function fieldSlide(value){
 const {r,s}=fieldRound();
 if(s.checked)return;
 s.value=Math.max(r.lo,Math.min(r.hi,+value));
 $('#fdSlider').value=s.value;$('#fdCanvas').innerHTML=editSvg(r,s.value);$('#fdValue').textContent=s.value+' '+r.units;
}
function fieldAction(el){
 const op=el.dataset.do;
 if(!op.startsWith('fd'))return;
 const v=el.dataset.v,n=+v,{d,edit,i,rows,s,r,missed}=fieldRound();
 switch(op){
  case 'fdArea':d.area=v;d.pos=v==='All'?0:rows.findIndex(a=>a.area===v);pvPaint();return;
  case 'fdOpen':fieldMove(v);return;
  case 'fdMiss':{
   const pos=(missed.find(o=>o.i>i)||missed[0])?.i;
   if(pos==null)return;
   d.pos=pos;d.items[pos]={draft:d.items[pos].draft,pass:false};pvPaint(true);return;
  }
  case 'fdStep':fieldSlide((s.value??r.start)+n);save();return;
  case 'fdReset':fieldSlide(r.start);save();return;
  case 'fdZoom':show(modalHead(html(r.title))+(edit?editSvg(r,s.value??r.start):fieldSvg(r[v],r.title))+'<p class="hint">'+html(r.rule||r.brief)+'</p>','wide-library');return;
  case 'fdPredict':s.predict=n;break;
  case 'fdPick':s.pick=n;break;
  case 'fdLine':s.line=n;break;
  case 'fdRetry':d.items[i]={pass:s.pass,draft:s.draft};break;
  case 'fdCheck':
   if(edit?s.predict==null:s.pick==null||!s.line){toast(edit?'Choose a verdict before checking the edit.':'Pin a report line and select a diagnosis.');return}
   s.pass=fieldGrade(edit,r,s);s.checked=true;break;
 }
 pvPaint(false,'[data-do="'+op+'"][data-v="'+v+'"]');
 if(s.checked)$('.pv-result')?.scrollIntoView({block:'nearest'});
}
document.addEventListener('change',e=>{
 if(e.target.id==='fieldRound')fieldMove(e.target.value);
 if(e.target.id==='fdSlider')save();
});
document.addEventListener('input',e=>{
 if(e.target.id==='fdSlider')fieldSlide(e.target.value);
 if(e.target.id==='fieldDraft'){fieldRound().s.draft=e.target.value;save()}
});
