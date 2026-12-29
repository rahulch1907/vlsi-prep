'use strict';
// Create a separate engineering change order and regenerate the boundary fixtures.
const deckId56=p=>deckDialects.indexOf(p.lang)*deckBriefs.length+p.index;
function change56(base){
 const [w,op,g]=base.p.limits;
 const p=deckProject({...base.p,limits:[w+2+base.index%4,op,g-1-base.index%3]},base.index,base.lang);
 const old=p.tags[2],tag=old.replace('/1','/2');
 p.tags[2]=tag;p.files[0]=p.files[0].replace(old,tag);
 for(const row of p.rows){row.input[tag]=row.input[old];delete row.input[old]}
 return p;
}
function menu56(){
 const hist=history60('deck');
 modal60('Rule-deck interviews',bar60('Develop · Debug · Defend','mint')+'<h2>Implement a brief, then handle a spec change</h2>'+
 hint60('Choose a project for your career level. Start from scratch or repair a broken submission. The local interview simulator uses a small rule subset and one-dimensional fixtures. It cannot validate a production deck.')+
 deckDialects.map(lang=>'<h3>'+deckBrand[lang]+'</h3><div class="v41-opts">'+careerCatalog().decks.filter(p=>p.lang===lang).map(p=>{
 const id=deckId56(p),row=hist.find(e=>e.id===id);
 return action('project56','<span>'+html(p.p.title)+'</span><small>'+(row?(row.pass?row.score+' / 100':'Retry'):'Start')+'</small>','',id);
 }).join('')+'</div>').join(''));
}
function start56(i){
 const p=deckProjects[i];if(!p||!careerCatalog().decks.some(z=>deckId56(z)===i))return menu56();
 task56={i,p,files:p.files.map(()=>''),at:0,phase:0,assisted:false,tries:0};
 show56();
}
function show56(){
 const s=task56,{p,at:i,phase,report:r}=s;
 const spec=p.names.map((n,j)=>n+' = '+p.tags[j]).join('\n')+'\n'+p.bridge.map(([a,k,b])=>a+' to '+b+' via '+k).join('\n');
 const syntax=i===0?'NAME = layer/datatype\n// One binding per line':ruleLab.syntaxGuide({lang:p.lang,cat:i===4?'connect':i===1?'geom':'drc'});
 const bad=r?.stage[i].filter(z=>!z.ok);
 const msg=r?(r.ok?'All checks passed':r.n+' of '+r.total+' checks passed'):'No run yet';
 const changes=phase?callout('Engineering change · Revision B',s.change):'';
 const showFails=(rows)=>rows.map(z=>fold(z.name,codeText(suitePairs(z.input)+'\nExpected · '+z.want+'\nActual · '+z.got),z===rows[0])).join('');
 modal60(p.p.title,bar60(deckBrand[p.lang]+' · '+(phase?'Revision B':'Revision A'),'cyan')+
 changes+'<p>'+html(p.instructions[1])+'</p>'+codeText(spec)+hint60(p.instructions.slice(2).join(' '))+
 hint60('Use µm in rules and integer nm in fixtures. A dash means empty. Each section is a separate file. Edits stay here until you close the interview.')+
 optionStrip('file56',p.checks.map((n,k)=>[k,n+(r?(r.stage[k].every(z=>z.ok)?' ✓':' · '+r.stage[k].filter(z=>!z.ok).length+' failed'):'')]),i,'Deck sections')+
 '<label>'+html(p.instructions[i])+'<textarea id="code56" spellcheck="false" autocomplete="off" rows="5" maxlength="4000" placeholder="Write your '+deckBrand[p.lang]+' submission here">'+html(s.files[i])+'</textarea></label>'+
 fold('Simulator syntax',codeText(syntax))+
 group60(button60('run56','Run regression','',true)+(!phase&&s.files.every(x=>!x)?button60('starter56','Load broken deck'):'')+(s.tries?button60('ref56','Show reference for this file'):'')+button60('file56','Next file',(i+1)%5))+
 '<div id="results56" aria-live="polite"><h3>'+msg+'</h3>'+(s.note?hint60(s.note):'')+
 (r?.ok?group60(button60('advance56',phase?'Defend submission':'Accept spec change','',true)):r?hint60('Review each failed section. Repair mapping and derivation before interpreting downstream markers.'):'')+
 (s.exposed?callout('Assisted practice · '+p.checks[i],'Reference used. The final score is capped at 70.')+codeText(p.files[i]):'')+
 (bad?.length?showFails(bad):r?fold('Passing fixtures for this file',showFails(r.stage[i])):'')+'</div>');
}
function run56(transition=false){
 const s=task56,r=s.report=deckGrade(s.p,s.files),prev=s.last;
 s.tries++;
 s.note='';
 if(!transition&&prev&&prev.stage[0].some(z=>!z.ok)&&r.stage[0].every(z=>z.ok)&&!r.ok){
  s.note='Mapping is fixed. Restored shapes can expose additional failures. Check the C population before changing thresholds.';
 }
 s.last=r;
 if(!r.ok){
  s.at=r.stage.findIndex(a=>a.some(z=>!z.ok));
  if(!transition)save60('deck',s.i,Math.round((s.phase?30:0)+30*r.n/r.total),{pass:false,phase:s.phase});
 }
 show56();
 if(!transition)scroll56(r.ok?'#results56':'.desk-strip');
}
function scroll56(selector){
 const el=modal.querySelector('.interview60 '+selector);
 el?.scrollIntoView?.({block:'start'});
}
function advance56(){
 const s=task56;
 if(!s?.report?.ok||!deckGrade(s.p,s.files).ok)return;
 if(!s.phase){
  const a=s.p,b=change56(a);
  s.phase=1;s.exposed=false;s.p=b;s.change=b.names[2]+' moves from '+a.tags[2]+' to '+b.tags[2]+'. Width moves from '+a.p.limits[0]+' to '+b.p.limits[0]+' nm. '+b.checks[3]+' moves from '+a.p.limits[2]+' to '+b.p.limits[2]+' nm. Keep all other behavior stable. The first regression reuses your old code.';
  s.stale=deckGrade(b,s.files).stage.map((a,i)=>a.some(x=>!x.ok)?b.checks[i]:'').filter(Boolean);
  return run56(true);
 }
 const p=s.p,[width,op,g]=p.p.limits;
 const ask=p.checks[3]+' is measured in isolation. What happens at '+(g-1)+', '+g+' and '+(g+1)+' nm? Which old assumption would cause a false marker?';
 const guide='Only '+(g-1)+' nm is below the new limit. Equality at '+g+' and the larger value are clear. The old limit would incorrectly flag equality at the new limit. Verify the three fixtures and the empty control.';
 startRound60({title:deckBrand[p.lang]+' · Code defense',kind:'deck',items:[
 {label:'Regression boundary',facts:s.change,ask,answer:guide},
 {label:'Population review',facts:p.p.brief+' Your derivation uses '+s.files[1].slice(0,420),ask:p.p.question,answer:p.p.decisions[0]+' '+p.p.proof},
 {label:'Change approval',facts:s.change,ask:'The marker total matches the baseline. Is that enough? '+decision60(),answer:'Compare individual marker identities and layer tags, check the width at '+width+' nm and remove one cut to verify an open. '+reply60()}],
 respond(round,j,v,r){if(j===1&&v){round.items[2].quote=v.slice(0,190);round.items[2].follow=true;if(r.total<60)round.items[2].ask='How would you detect an incorrect population if the total still matches? '+decision60()}},
 finish(round,mean){
  round.total=Math.min(s.assisted?70:100,Math.round(60+.4*mean));
  save60('deck',s.i,round.total,{pass:true,complete:round.text.every(Boolean),assisted:s.assisted,spoken:mean});
  round.summary=callout('Revision A → B','Both regressions passed. Reusing the old deck broke '+s.stale.join(', ')+'. The changed map also affects C, even though the derivation code is unchanged. The tests contribute 60 points and the defense contributes 40.'+(s.assisted?' Reference used. Capped at 70.':''))+fold('Review your final submission',codeText(s.files.join('\n\n')));
 },links:()=>button60('menu56','Other projects')});
}
document.addEventListener('input',e=>{
 if(e.target.id!=='code56'||!task56)return;
 task56.files[task56.at]=e.target.value;task56.report=null;
 const out=$('#results56');out.textContent='Edited · Run regression again';
 modal.querySelectorAll('[data-do="file56"].desk-option').forEach((b,i)=>b.textContent=task56.p.checks[i]);
});

