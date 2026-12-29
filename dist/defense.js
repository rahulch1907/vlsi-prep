// Personal text lives in this transient session only. No source bullets or answers in local storage.
const newDefense=()=>({text:'',list:[],index:0,current:null});
let defense=newDefense();
function suggestPanel(text){
 const value=' '+text.toLowerCase().replace(/[^a-z0-9-]+/g,' ')+' ';
 const weights=rolePanels().map((p,i)=>p.tags.reduce((score,term)=>score+(value.includes(' '+term+' ')?(i===0||i===1?1:term==='lvs'?5:2):0),0));
 if(/\d\s*%|\d\s*[x×]\b/i.test(text))weights[8]+=3;
 return Math.max(...weights)>0?weights.indexOf(Math.max(...weights)):1;
}
function panelOpen(i){
 defense=newDefense();desk().panelAt=Number(i);save();go('defense');
}
function planBullets(text){
 return text.split(/\n/).map(s=>s.replace(/^\s*[-•*]\s*/,'').trim()).filter(Boolean).map(text=>({text,index:suggestPanel(text)}));
}
function defensePage(){
 const top=heading('Resume defense','Explain your contribution, handle pushback and support each claim.');
 if(defense.current)return top+panelScreen();
 const choice=desk().panelAt;
 return top+group60(button100('resume','Open local résumé','',true))+strip60('extract75','Layer mapping extractor mock','Eight turns on Python, CSV validation and handling follow-up questions','mic','mint')+strip60('menu58','Interrogate my résumé','Challenge each contribution, tool choice and performance claim','case','orange')+launch40(3)+coachList(3,'Project defense and technical English','Rehearse a project pitch and handle a follow-up','mic','peach')+'<div class="desk-grid defend"><section class="card desk-card"><div class="desk-top">'+tile('case','orange',22)+'<span class="desk-caption">Session only</span></div>'+
 '<h2>Defend each resume bullet</h2><p>Use one anonymized claim per line. Remove company names, internal paths, process details and confidential numbers.</p>'+
 '<label class="desk-field">Your experience<textarea id="resumeClaims" autocomplete="off" spellcheck="false" rows="5" maxlength="3500" placeholder="Example · Wrote a Python script to group LVS mismatches by net.">'+html(defense.text)+'</textarea></label>'+
 '<div class="actions">'+action('mapClaims','Match to panels','btn primary','',defense.text.trim()?'':'disabled')+action('clearPanel','Clear text','text-btn')+'</div>'+
 '<p class="desk-caption">Local keyword matching. Changing pages, tracks or career modes clears personal text. Only panel progress is saved.</p>'+
 '<div id="claimList">'+claimList()+'</div></section>'+
 '<section class="card desk-card"><div class="desk-top"><h2>Practice without a resume</h2><span class="tag orange">5 rounds</span></div>'+
 '<p>Choose a panel and answer from experience. Describe a hypothetical if you haven’t done the work.</p>'+
 '<label class="desk-field">Interview panel'+selectBox('panelIndex',rolePanels().map((p,i)=>[i,p.title+(desk().panels[i]?.done?'  ✓':'')]),choice,'Interview panel')+'</label>'+
 '<div id="panelIntro">'+panelIntro(choice)+'</div></section></div>';
}
function panelIntro(i){
 const p=rolePanels()[i];
 return '<p>'+html(p.brief)+'</p><ol class="turn-index">'+p.turns.map(t=>'<li>'+html(t.label)+'</li>').join('')+'</ol>'+
 action('startDefense','Start panel','btn primary',i);
}
function claimList(){
 if(!defense.list.length)return '';
 return '<p class="desk-caption">Change any suggested panel before starting.</p>'+defense.list.map(({text,index,done},i)=>'<div class="claim-row"><b>'+html(text)+'</b>'+
 selectBox('claim-'+i,rolePanels().map((p,k)=>[k,p.title]),index,'Panel for bullet '+(i+1))+action('claimStart',done?'Repeat bullet':'Defend bullet','btn secondary small',i)+'</div>').join('');
}
function beginPanel(index,claim=-1){
 voice41.reset('page');
 const c=defense.current={index,claim,turn:0,items:rolePanels()[index].turns.map(()=>({draft:'',reply:'',checks:[false,false,false],stage:0}))};
 desk().panelAt=index;save();paintDesk(true);
}
function panelScreen(){
 const c=defense.current,p=rolePanels()[c.index],bullet=defense.list[c.claim],i=c.turn,entry=c.items[i],t=p.turns[i];
 const total=c.items.flatMap(item=>item.checks).filter(Boolean).length;
 const head='<div class="desk-top"><span class="tag orange">'+html(p.title)+'</span>'+action('returnPanel','Back to panels','text-btn')+'</div>'+
 (bullet?callout('Bullet '+(c.claim+1)+' of '+defense.list.length,bullet.text):'');
 if(i>=p.turns.length){
  const next=defense.list.findIndex(x=>!x.done),missed=c.items.findIndex(a=>a.checks.includes(false));
  return '<section class="card desk-card panel-main">'+head+feedback64('Panel review',total+' / 15 points covered',missed<0?'Rehearse your answer without notes.':'Repeat '+p.turns[missed].label+' with a concrete example.')+'<p>Your ratings reflect what you covered. Refine any missing evidence before the next interview.</p>'+
   p.turns.map((turn,j)=>{
    const item=c.items[j],gaps=turn.cues.filter((x,n)=>!item.checks[n]);
    return fold(turn.label+' · '+(3-gaps.length)+' / 3',voice41.replay(c,j*2)+voice41.replay(c,j*2+1)+guideBlocks([[turn.q,item.draft||'Answered aloud'],[item.probe52?.prompt||turn.probe,item.reply||'Answered aloud'],['Still to cover',gaps.join(' ')||'All three points covered.']])+action('retryTurn','Rehearse again','btn secondary small',j),j===missed);
   }).join('')+
   '<div class="actions desk-foot">'+(next>=0?action('claimStart','Next bullet','btn primary',next):'')+action('clearPanel','Finish & clear text','btn secondary')+'</div></section>';
 }
 const reviewed=entry.stage===2,challenge=entry.probe52,probe=challenge?.prompt||t.probe;
 return '<div class="desk-grid defend"><section class="card desk-card panel-main">'+head+
 '<div class="desk-top"><span class="desk-caption">Round '+(i+1)+' of 5 · '+html(t.label)+'</span><b>'+['Opening','Pushback','Self-review'][entry.stage]+'</b></div><progress max="5" value="'+(i+1)+'"></progress>'+
 (entry.stage?callout(t.q,entry.draft||'Answered aloud')+voice41.replay(c,i*2):'')+
 (reviewed?callout(probe,entry.reply||'Answered aloud')+voice41.replay(c,i*2+1)+inline42(c,i*2,entry.draft,t.cues.join(' '),t.q,true)+inline42(c,i*2+1,entry.reply,challenge?.answer||t.cues.join(' '),probe,challenge?.personal??true,previous52(c,i*2+1,entry.draft))+(challenge?callout('What to address',challenge.answer):'')+'<h2>What did you cover?</h2><p>Check only points you can back up.</p>'+
 t.cues.map((cue,n)=>'<label class="cue"><input type="checkbox" data-cue="'+n+'" '+(entry.checks[n]?'checked':'')+'><span>'+html(cue)+'</span></label>').join('')+
 callout('Avoid this mistake',t.trap):
 '<h2>'+html(entry.stage?probe:t.q)+'</h2>'+voice41.box(c,i*2+entry.stage,entry.stage?probe:t.q,entry.stage?30:60,'page','Résumé · '+(i+1)+(entry.stage?' follow-up':' opening'))+'<label class="desk-field">Answer aloud or type<textarea autocomplete="off" spellcheck="false" rows="5" id="panelDraft" maxlength="2200" placeholder="Use only details you can share.">'+html(entry.stage?entry.reply:entry.draft)+'</textarea></label>')+
 '<div class="actions desk-foot">'+(entry.stage?action('panelBack','Back','btn secondary'):'')+action('panelStep',entry.stage===0?'Get follow-up':entry.stage===1?'Check my answer':i===4||c.retry?'Review panel':'Next round','btn primary')+'</div></section>'+
 '<section class="card desk-card side-round"><h2>Interview plan</h2><ol class="turn-index">'+p.turns.map((x,j)=>'<li '+(j===i?'aria-current="step"':'')+'>'+html(x.label)+'</li>').join('')+'</ol>'+
 callout('Your brief',p.brief)+callout(roles[data.mode]+' focus',[
 'Distinguish what you built, what you observed and what your mentor checked.',
 'Explain a decision you owned, the first failure and a test that caught it.',
 'Describe how you handled uncertainty and made the next review easier for others.',
 'Explain the risk, who owned the decision and how you measured its effect on the team.'][data.mode])+
 '<p class="desk-caption">Personal text clears when you leave this page.</p></section></div>';
}
function advancePanel(){
 const c=defense.current,item=c.items[c.turn];
 if(item.stage<2&&!voice41.ready(c,c.turn*2+item.stage))return;
 if(!item.stage)defend52(c,item);
 if(item.stage<2)item.stage++;
 else{
  c.turn=c.retry?5:c.turn+1;
  if(c.turn===5){
   if(c.claim>=0)defense.list[c.claim].done=true;
   desk().panels[c.index]={done:true,count:c.items.flatMap(x=>x.checks).filter(Boolean).length};save();
  }
 }
 paintDesk(true);
}
