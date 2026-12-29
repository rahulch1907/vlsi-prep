'use strict';
// The same feedback structure keeps exact checks, self-ratings and local estimates distinct.
function feedback64(method,score,next,links=false){
 return '<section class="feedback64" aria-label="Practice feedback"><div><span>'+icon('chart',16)+html(method)+'</span><b>'+html(score)+'</b></div>'+
 '<p><strong>Next step</strong> '+html(next)+'</p>'+
 (links?'<div class="next64">'+action('next64','Today’s practice','text-btn','today')+action('next64','Readiness','text-btn','ready')+'</div>':'')+'</section>';
}
function feedbackAction64(el){
 if(el.dataset.do!=='next64')return;
 const id=el.dataset.v;
 if(modal.open)closeModal();
 launch61(id);
}
function local64(results,items){
 const low=results.map((r,i)=>({r,i})).sort((a,b)=>a.r.total-b.r.total)[0];
 if(!low)return '';
 const {r,i}=low;
 const next=r.total>=80?'Defend the same conclusion with one changed assumption.':
 'Turn '+(i+1)+' · '+(items[i].label||items[i].kind||'Review')+'. '+(!r.words&&!r.measurement?'Try answering before revealing the guide.':r.warning||r.next?.[0]||'State a check and the outcome you expect.');
 return next;
}
function mock64(m,owner){
 const results=[];
 for(let i=0;i<m.ids.length;i++){
  const raw=voice41.take(owner,i)?.words?.trim()||m.answers[i]?.trim();
  if(!raw||m.attempted!=null&&i>=m.attempted)continue;
  const base=byId(m.ids[i]),pair=m.style==='pressure'&&i%2,q=pair?pressureQuestion(base):base;
  if(q.personal85)continue;
  const guide=q.a+(['debug','coding'].includes(m.style)?' '+cases[q.id][4]:'');
  const r=reviewText42(raw,guide,q.q,q.mode??data.mode,q.t===5,pair?previous52(owner,i,m.answers[i-1]):null);
  results.push({r,i});
 }
 if(!results.length)return feedback64('Self-review',Math.min(m.attempted??m.ids.length,m.ids.length)+' / '+m.ids.length+' reached','Compare each answer with its guide. Mark the questions that need another attempt.',true);
 const {r,i}=results.slice().sort((a,b)=>a.r.total-b.r.total)[0];
 return feedback64('Local estimate · '+results.length+' of '+m.ids.length+' answers scored',average49(results.map(o=>o.r.total))+' / 100',
 'Revisit question '+(i+1)+'. '+(r.warning||r.next?.[0]||'Explain one test that could change your answer.'),true);
}
function test64(n,total,i){
 return feedback64('Test results',n+' / '+total+' tests passed',n===total?'Defend the algorithm and give one input that the tests missed.':'Trace test '+(i+1)+'. Compare expected and actual output, then rerun the full set.');
}
function project64(s,p){
 const first=s.checks.findIndex(x=>!x);
 return feedback64('Assignment self-review',s.checks.filter(Boolean).length+' / '+p.checks.length+' checks',
 first>=0?p.checks[first]:!projectDone(s)?'Add your implementation and defense.':'Repeat your defense aloud without reading the draft.');
}
