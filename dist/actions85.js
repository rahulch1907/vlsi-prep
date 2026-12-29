'use strict';
function actions85(el){
 const op=el.dataset.do,v=el.dataset.v||'';
 if(!op?.endsWith('85'))return;
 const [id,k]=v.split('|'),n=+id;
 switch(op){
  case 'mine85':return mineView85();
  case 'create85':return editor85('');
  case 'edit85':return editor85(v);
  case 'files85':return files85();
  case 'preview85':return preview85();
  case 'accept85':return accept85();
  case 'export85':return export85(v);
  case 'toggle85':return toggle85(byId(v));
  case 'rev85':{
   const q=byId(v);
   if(commit85(()=>change85(q,3))){
    for(const b of $$('[data-do="toggle85"][data-v="'+v+'"]'))b.outerHTML=stamp85(q);
    for(const x of $$('[data-level85]'))x.textContent=label85[3];
    update85();toast('Added to revision queue');
   }return;
  }
  case 'copy85':{
   const t=voice41.take(session,session?.i)?.words?.trim()||$('#response')?.value||session?.answers?.[session.i];
   if(!t)return toast('Enter an answer or add a transcript first.');
   $('#myText85').value=t;$('#myText85').focus();return;
  }
  case 'write85':return write85(byId(v));
  case 'work85':return notebook85(v);
  case 'reviews85':return shelf85(true);
  case 'answers85':return shelf85();
  case 'dueStart85':return start(all85().filter(q=>level85(q)===3).slice(0,5),'Revision');
  case 'delete85':return show85('Delete personal question?',hint60('Remove this question, its answer, notes, ratings and its turns in written mock history. Separately archived replays and audio stay in their libraries.')+group60(entry85('drop85','Delete question',v,true)+entry85('edit85','Cancel',v)));
  case 'drop85':return drop85(v);
  case 'myMock85':{
   const rows=my85();
   if(!rows.length)return editor85('');
   return start(shuffled(rows).slice(0,5),'Mock interview',Math.min(5,rows.length)*2,{name:'My questions',style:'own85'});
  }
  case 'filter85':return filter85(n);
  case 'goal85':return goalForm85();
  case 'calendar85':return goalPage85();
  case 'removeGoal85':return show85('Remove schedule?',hint60('Practice history and individual revision dates will be preserved.')+group60(entry85('forgetGoal85','Remove schedule','',true)+entry85('calendar85','Cancel')));
  case 'forgetGoal85':delete personal85().goals[data.mode];save();closeModal();refreshBehind();return;
  case 'day85':return runDay85(n);
  case 'dayDone85':{
   const d=target85().days[n];d.done=!d.done;save();goalPage85();$('#day85-'+n)?.scrollIntoView({block:'nearest'});return;
  }
  case 'weekly85':return weekly85();
  case 'weekMove85':return weekly85(n);
  case 'pdf85':{
   const w=weekData85(offset85);
   return download85('VLSI-Prep-'+w.from+'-to-'+w.to+'.pdf',new Blob([pdf85(w)],{type:'application/pdf'}));
  }
  case 'replays85':return replays85();
  case 'turn85':return replayTurn85(id,+k);
  case 'archive85':return archive85(el);
  case 'removeReplay85':return removeReplay85(v);
  case 'eraseReplay85':return eraseReplay85(v);
  default:return cloudAction85(op,el);
 }
}
document.addEventListener('submit',e=>{
 if(e.target.id==='edit85'){e.preventDefault();submitEdit85(e.target)}
 if(e.target.id==='goalForm85'){e.preventDefault();makeGoal85()}
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='due85')$('#dueSet85').checked=true;
 if(['attach85','type85','fileTopic85'].includes(t.id)){
  pending85=null;$('#preview85').textContent='';
  if(t.id==='attach85'&&t.files?.[0]){
   const f=t.files[0];if(f.size>1600000)return toast('Choose a file under 1.6 MB.');
   try{const s=await f.text();if(t.isConnected){$('#paste85').value=s;preview85()}}catch{toast('Unable to open this file.')}
  }
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='paste85'){pending85=null;$('#preview85').textContent=''}
 if(e.target.id==='shelfSearch85')for(const x of $$('.shelf85 > section'))x.hidden=!same85(x.textContent).includes(same85(e.target.value));
});

