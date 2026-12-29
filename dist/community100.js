'use strict';
let owner100=false,checked100=0,membership100=0,removeWatch100=null,watching100=false,removing100=false,memberTask100,incoming100;
let peer100=null,adminRows100=[],adminGeneration100=0;
const signed100=()=>ready86&&person86?.account&&connected85()&&typeof google88!=='undefined'&&google88.member;
function stopWatch100(){
 removeWatch100?.();removeWatch100=null;watching100=false;incoming100=null;
}
function startWatch100(){
 const b=linked85();
 if(!b||removing100)return stopWatch100();
 if(!signed100()||!google88.watch||removeWatch100)return;
 try{
  removeWatch100=google88.watch(b.account,revision=>{
   const before=linked85();if(!before||before.account!==b.account||removing100)return;
   watching100=true;
   if(revision===before.revision||document.hidden)return;
   if(!revision&&before.revision){
    stopWatch100();cloudState85('Account copy unavailable. Reconnect to check the account.','error');verifyUser86();return;
   }
   if(busy85){incoming100=revision;return}
   queue85(350);
  },stopWatch100);
 }catch{stopWatch100()}
}
function accountStart100(){
 if(!signed100()||removing100)return;
 startWatch100();
 const uid=person86.account,now=Date.now();
 if(!checked100||now-checked100>900000){
  checked100=now;
  google88.owner(uid).then(ok=>{if(owns86(uid))owner100=ok}).catch(()=>{owner100=false});
 }
 if(!membership100||now-membership100>900000){
  membership100=now;
  const bytes=linked85()?.revision?new Blob([read86(key)||'']).size:0;
  memberTask100=google88.member(uid,bytes).catch(()=>{membership100=Date.now()-840000});
 }
}
function cleanup100(){
 clips100.clear();leavePeer100();adminRows100=[];adminGeneration100++;
}
const adminLink100=()=>owner100&&signed100()?button100('admin','Owner dashboard'):'';
function profile100(){
 const profile=personal85().profile100||{};
 modal60('My profile & data',bar60(person86?'Google account':'Guest workspace')+
 '<label>Display name<input class="text100" id="name100" maxlength="60" value="'+html(profile.name||'')+'" placeholder="'+html(who86())+'"></label>'+
 '<label>Target position<input class="text100" id="target100" maxlength="60" value="'+html(profile.target||'')+'" placeholder="PDK engineer"></label>'+
 hint60('Used on your practice certificate. Set the interview track separately using the career and role controls.')+
 group60(button100('saveProfile','Save profile','',true)+button100('certificate','Preview certificate')+adminLink100())+
 box60('<h3>Your data</h3>'+hint60('Export your practice history, notes, questions, preferences, replays and earlier saved audio. New recordings stay in your downloads. Submitted reports and temporary rooms are separate.')+
 group60(button60('export67','Download workspace')+button60('account86',person86?'Account & sync':canSignIn101()?'Sign in options':'Local workspace')))+
 (person86?hint60('For usage counts, the site records your account ID, creation date, last active time and estimated synced text size. The owner dashboard displays totals and submitted feedback. It does not display your workspace.')+group60(button100('delete','Delete my account')):'')+home100());
}
function saveProfile100(){
 const name=$('#name100').value.trim().slice(0,60),target=$('#target100').value.trim().slice(0,60);
 if(commit85(()=>personal85().profile100={name,target})){
  const foot=$('#sidebar .side-foot');if(foot)foot.innerHTML=profile86();
  if(page==='home'||page==='settings')refreshBehind();
  profile100();toast('Profile saved');
 }
}
function deletePrompt100(){
 if(!signed100())return toast('Reconnect and sign in to manage this account.');
 modal60('Delete my VLSI Prep account',bar60('Permanent action','orange')+
 callout('Account to remove',person86.email||who86())+
 '<p>After Google confirms your identity, VLSI Prep will erase this account’s cloud workspace, earlier synced recordings, reports, hosted room, profile and account on this site. It also clears this browser’s account copy.</p>'+
 hint60('This keeps your Google account, guest work, downloaded files and other site copies. Offline copies on other devices must be cleared there. Close other sessions first. Export a backup if you need it.')+
 group60(button60('export67','Download workspace'))+
 '<label>Type DELETE to confirm<input class="text100" id="delete100" autocomplete="off" spellcheck="false"></label><p role="alert" id="deleteStatus100"></p>'+
 group60(button100('profile','Cancel')+button100('confirmDelete','Verify & permanently delete')));
}
async function eraseBrowser100(){
 const keys=[key,binding85,returnKey86(),offKey87(),sessionKey86];
 if(trusted86())keys.push(trustKey86);
 let success=true;
 for(const k of keys)if(!write86(k,null))success=false;
 try{
  if(typeof indexedDB!=='undefined'){
   const db=await voice41.openDB();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(['takes','recovery'],'readwrite');
    tx.oncomplete=resolve;tx.onerror=tx.onabort=reject;
    for(const s of ['takes','recovery'])tx.objectStore(s).clear();
   });
   db.close();
  }
 }catch{success=false}
 return success;
}
async function delete100(){
 const out=$('#deleteStatus100');
 if(!out||removing100||!signed100())return;
 if($('#delete100').value!=='DELETE'){out.textContent='Enter DELETE exactly to continue.';return}
 if(busy85||busy67){out.textContent='Let sync or backup finish first, then retry.';return}
 removing100=true;stopWatch100();clearTimeout(syncTimer85);
 for(const e of modal.querySelectorAll('button,input'))e.disabled=true;
 out.textContent='Confirm the account in Google to continue.';
 let incomplete=false;
 try{await google88.deleteProfile(person86.account)}
 catch(e){
  if(!e.erased){
   removing100=false;startWatch100();
   for(const el of modal.querySelectorAll('button,input'))el.disabled=false;
   out.textContent='Deletion could not be confirmed. Check your Google account and connection, then retry.';return;
  }
  incomplete=true;
 }
 lock86();
 const cleaned=await eraseBrowser100();
 if(incomplete||!cleaned){
  const msg=(incomplete?'Your cloud workspace was erased. Sign in again to finish removing the identity. ':'Account removed. ')+(!cleaned?'Some device data may remain. Clear site data on this browser. ':'')+'Reload to continue.';
  const curtain=$('#opening86 span');if(curtain)curtain.textContent=msg;return;
 }
 location.replace(appPath101);
}
const issues100=['Technical answer','Unclear question','Site problem','Suggestion'];
function feedback100(id=''){
 const q=questionIndex.get(id);
 modal60('Report an issue',bar60(q?'Question feedback':'Site feedback')+
 (q?callout(q.sub,q.q):'')+
 '<label>Category'+selectBox('issue100',issues100.map((s,i)=>[i,s]),q?0:2,'Issue category')+'</label>'+
 '<label>What should we check?<textarea rows="5" id="detail100" maxlength="900" placeholder="Describe the issue, the expected result and the evidence."></textarea></label>'+
 hint60(canSignIn101()?'Only this description, category, career, public question ID, account ID and time go to the site owner. Leave out names, private project details and company material.':'Download a local copy of your feedback. No report is sent from this edition.')+
 '<p class="hint" id="feedbackStatus100" role="status"></p>'+
 group60((person86?button100('send','Send to owner',q?.id||'',true):'')+button100('draft','Download report',q?.id||'')+(!person86&&canSignIn101()?button60('account86','Sign in to submit'):'')+home100()));
}
async function report100(el,id,send){
 const q=questionIndex.get(id),detail=$('#detail100').value.trim(),status=$('#feedbackStatus100');
 if(!detail){status.textContent='Enter an issue first.';return}
 const report={qid:q?.id||'site',kind:+$('#issue100').value,mode:q?.mode??data.mode,detail};
 if(!send)return download85('VLSI-Prep-report-'+dayKey()+'.txt',new Blob([[issues100[report.kind],roles[report.mode],report.qid,q?.q||'',detail].join('\n')],{type:'text/plain'}));
 if(!signed100()){status.textContent='Connect to send your report, or download a copy.';return}
 el.disabled=true;status.textContent='Sending…';
 try{
  await google88.report(person86.account,report);
  if(status.isConnected)modal60('Report sent',bar60('Received','mint')+hint60('The owner can now review this issue. Thank you for helping improve the practice material.')+group60(home100()+foot60()));
 }catch(e){status.textContent=e.message?.includes('ten open')?e.message:'Unable to confirm delivery. Check your connection or download a copy.';el.disabled=false}
}
async function admin100(offset=0){
 if(!signed100())return toast('Connect to the owner account.');
 const uid=person86.account,generation=++adminGeneration100;
 modal60('Owner dashboard',hint60('Checking access…'));
 try{
  if(!(await google88.owner(uid)))throw Error();
  await memberTask100;
  const result=await google88.adminData(uid);
  if(generation!==adminGeneration100||!owns86(uid))return;
  const rows=Object.values(result.members),now=Date.now(),active=days=>rows.filter(x=>x.seen>=now-86400000*days).length;
  const reports=Object.entries(result.reports).flatMap(([author,slots])=>Object.entries(slots).filter(([,r])=>r&&!r.closed).map(([slot,r])=>({...r,slot,author}))).sort((a,b)=>b.at-a.at);
  adminRows100=reports;
  const amt=rows.reduce((n,x)=>n+(x.bytes||0),0);
  modal60('Owner dashboard',bar60('Owner only','mint')+
   metrics100([[rows.length,'Accounts seen'],[rows.filter(x=>x.created>=now-2592000000).length,'Joined · 30 days'],[active(7),'Active · 7 days'],[active(30),'Active · 30 days'],[(amt/1048576).toFixed(2)+' MB','Est. synced text'],[reports.length,'Open reports']])+
   hint60('Includes signed-in accounts that opened this installation. Storage estimates use the last reported workspace size per account and exclude audio and database overhead. Check Firebase for billing and complete registration totals.')+
   group60(button100('admin','Refresh')+'<a class="btn secondary small" href="https://console.firebase.google.com/project/'+encodeURIComponent(google88.projectId||'')+'/authentication/users" target="_blank" rel="noopener noreferrer">All accounts ↗</a><a class="btn secondary small" href="https://console.firebase.google.com/project/'+encodeURIComponent(google88.projectId||'')+'/usage" target="_blank" rel="noopener noreferrer">Firebase usage ↗</a>')+
   '<h3>Student reports</h3>'+
   (reports.length?reports.slice(offset,offset+6).map((x,i)=>box60('<b>'+html(issues100[x.kind])+'</b>'+hint60(roles[x.mode]+' · '+new Date(x.at).toLocaleDateString()+' · '+x.qid)+
    (questionIndex.has(x.qid)?callout('Question',byId(x.qid).q)+fold('Answer guide',hint60(byId(x.qid).a)):'')+
    '<p>'+html(x.detail)+'</p>'+button100('resolve','Mark resolved',i+offset))).join(''):hint60('No open reports.'))+
   group60((offset?button100('admin','Previous',offset-6):'')+(reports.length>offset+6?button100('admin','Next',offset+6):'')+button100('profile','My profile')));
 }catch{if(generation===adminGeneration100&&owns86(uid))modal60('Owner dashboard',hint60('Unable to verify owner access or load data. Check your account and connection.')+foot60())}
}


const cue100=['','Which assumption could change your answer?','What failure would disprove that claim?','Describe the evidence you would hand to the reviewer.'];
const grades100=['','Retry the reasoning','Add evidence','Well defended'];
const pool100=mode=>roleBanks[mode].filter(q=>!q.key&&q.t!==5);
function leavePeer100(){
 const s=peer100;peer100=null;
 if(s){clearTimeout(s.expiry);s.connection?.leave().catch(()=>{})}
}
function peers100(){
 leavePeer100();
 modal60('Peer interview',bar60('3 questions')+
 '<p>One person interviews and the other answers aloud. Use the same device or stay on a separate call. Swap roles for another round.</p>'+
 box60('<h3>Share one screen</h3>'+hint60('Work together offline. Reveal the guide only after an answer.')+group60(button100('local','Start together','',true)))+
 box60('<h3>Two devices</h3>'+hint60('Use two different Google accounts. An invite lasts up to one hour while the host stays connected. Share it only with your partner. Participants share account IDs, the question position, prompts and ratings. No audio or written response is shared.')+
 (person86?group60(button100('host','Create room','',true))+'<label>Invitation code<input class="text100" id="invite100" autocomplete="off" autocapitalize="none" spellcheck="false"></label>'+group60(button100('join','Join room')):canSignIn101()?group60(button60('account86','Sign in to pair')):hint60('This copy supports shared-screen practice. Connect Firebase to enable two-device rooms.')))+
 home100());
}
function endPeer100(){
 leavePeer100();modal60('Peer interview',hint60('The session has ended. You can start a new one or rejoin with a valid invitation.')+button100('peers','Back'));
}
async function beginPeer100(kind){
 const local=kind==='local100',lead=kind!=='join100',uid=person86?.account;
 if(!local&&!signed100())return toast('Sign in and reconnect to use two devices.');
 const options={mode:data.mode,start:Math.floor(Math.random()*pool100(data.mode).length)};
 const code=local?'':lead?uid+'.'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''):$('#invite100').value.trim();
 if(!local&&!/^[\w-]{1,128}\.[a-f0-9]{32}$/.test(code))return toast('Paste the full invitation code.');
 leavePeer100();
 const p=peer100={local,code,marks:[]};
 const renderPeer=state=>{
  if(peer100!==p)return;
  if(!state)return endPeer100();
  clearTimeout(p.expiry);
  if(!local)p.expiry=setTimeout(()=>{if(peer100===p)endPeer100()},Math.max(1,state.created+3600000-Date.now()));
  p.state=state;
  if(state.grade&&state.turn<3)p.marks[state.turn]=state.grade;
  peerTurn100();
 };
 if(local)return renderPeer({...options,leading:true,joined:true,spoken:false,cue:0,grade:0,turn:0});
 modal60('Peer interview',hint60('Connecting to the private room…')+button100('peers','Cancel'));
 try{
  const connection=await google88.pair(uid,code,lead?options:null,renderPeer);
  if(peer100!==p)return connection.leave();
  p.connection=connection;
 }catch{
  if(peer100!==p)return;
  leavePeer100();modal60('Room unavailable',hint60('Check your connection and invitation. Only a different signed-in account can join a vacant seat. A room may have closed or expired.')+button100('peers','Try again'));
 }
}
function peerTurn100(){
 const p=peer100,x=p.state,host=x.leading,control=p.local||host;
 const header='<div class="desk-top">'+chip60(roles[x.mode])+'<small>'+html(p.local?'Together':host?'Interviewer':'Candidate')+'</small></div>';
 if(!p.local&&!x.joined)return modal60('Invite your partner',header+hint60('Keep this screen open while your partner enters this private code in Interview studio → Peer interview.')+
 '<label>Invitation code<textarea id="peerCode100" rows="2" readonly>'+html(p.code)+'</textarea></label>'+
 group60(button100('copy','Copy code','',true)+button100('peers','End room'))+hint60('Waiting for a partner…'));
 if(x.turn>=3){
  return modal60('Peer review',header+
   [0,1,2].map(i=>box60('<b>Question '+(i+1)+'</b>'+hint60(grades100[p.marks[i]]||'Reviewed on another device'))).join('')+
   hint60('Peer ratings are temporary and separate from practice scores. Start another session with the roles reversed.')+group60(button100('peers','Finish session','',true)+foot60()));
 }
 const rows=pool100(x.mode),q=rows[(x.start+31*x.turn)%rows.length];
 const buttons=control?(x.grade?group60(button100('nextPeer',x.turn===2?'Finish round':'Next question','',true)):
 group60(cue100.slice(1).map((c,i)=>button100('cue',['Assumption','Counterexample','Handoff'][i],i+1,x.cue===i+1)).join(''))+
 (x.spoken?callout('Reference for the interviewer',q.a)+'<h3>Rate the response</h3>'+group60(grades100.slice(1).map((g,i)=>button100('grade',g,i+1)).join('')):hint60('Ask for an answer before rating the response.'))):'';
 modal60('Peer interview',header+
 '<progress aria-label="Round progress" value="'+(x.turn+1)+'" max="3"></progress><small>Question '+(x.turn+1)+' of 3 · '+html(q.sub)+'</small><h2>'+html(q.q)+'</h2>'+
 (x.cue?callout('Follow-up',cue100[x.cue]):'')+
 (x.grade?callout('Partner feedback',grades100[x.grade])+(!control?callout('Answer guide',q.a):''):x.spoken?hint60(control?'Answer complete. Review it together.':'Waiting for feedback…'):(!host||p.local)?group60(button100('spoken','I’ve answered','',true)):hint60('Waiting for your partner to answer…'))+
 buttons+group60(button100('peers',host?'End session':'Leave session')));
}
async function changePeer100(op,n){
 const p=peer100,x=p?.state;if(!x||p.sending)return;
 const patch=op==='nextPeer100'?{turn:x.turn+1,cue:0,grade:0,spoken:false}:op==='cue100'?{cue:n,spoken:false}:op==='grade100'?{grade:n}:{spoken:true};
 if(p.local){
  Object.assign(x,patch);if(x.grade)p.marks[x.turn]=x.grade;return peerTurn100();
 }
 if(!p.connection||!connected85())return toast('Check your connection and retry.');
 p.sending=true;
 try{await p.connection.change(patch)}catch{if(peer100===p)endPeer100()}finally{p.sending=false}
}
function studioStrip100(){
 return '<section class="card padded strip85 studio100"><div><h2>Interview studio</h2>'+hint60('Practise with a panel, rehearse with a peer or revisit missed answers.')+'</div>'+
 group60(button100('hub','Open studio','',true)+button100('smart','Smart revision')+button100('notebook','Mistake notebook'))+'</section>';
}
async function dispatch100(el){
 const op=el.dataset.do,v=el.dataset.v||'',n=+v;
 switch(op){
  case 'hub100':return hub100();
  case 'panel100':return panel100();
  case 'startPanel100':return startPanel100();
  case 'notebook100':{const [f,o]=v.split('|');return notebook100(f||'mistakes',+o||0)}
  case 'note100':return note100(v);
  case 'saveNote100':return saveNote100(v);
  case 'smart100':return smart100();
  case 'confidence100':return confidence100();
  case 'companies100':return companies100(v?n:undefined);
  case 'firm100':coachState().firm=n;firmUI.query='';firmUI.sector='all';libraryView=false;coachView=2;return go('coach');
  case 'resume100':return resume100();
  case 'certificate100':return certificate100();
  case 'pdf100':return download85('VLSI-Prep-Readiness-'+dayKey()+'.pdf',new Blob([certificatePDF100()],{type:'application/pdf'}));
  case 'profile100':return profile100();
  case 'saveProfile100':return saveProfile100();
  case 'feedback100':return feedback100(v);
  case 'draft100':case 'send100':return report100(el,v,op==='send100');
  case 'admin100':return admin100(n);
  case 'resolve100':{
   const r=adminRows100[n];if(!r||!owner100||!signed100())return;
   el.disabled=true;
   try{await google88.resolveReport(person86.account,r.author,r.slot,r.at);if(el.isConnected)return admin100()}catch{el.disabled=false;toast('Refresh before resolving this issue.')}return;
  }
  case 'delete100':return deletePrompt100();
  case 'confirmDelete100':return delete100();
  case 'detach100':return refreshClip100(v);
  case 'peers100':return peers100();
  case 'host100':case 'join100':case 'local100':return beginPeer100(op);
  case 'grade100':case 'nextPeer100':case 'cue100':case 'spoken100':return changePeer100(op,n);
  case 'copy100':{
   const el=$('#peerCode100');
   try{await navigator.clipboard.writeText(el.value);toast('Invitation copied')}catch{el.select();toast('Copy the selected invitation.')}return;
  }
 }
}
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='company100')companies100(+el.value);
 if(el.id==='attach100'&&el.files?.length)refreshClip100(el.dataset.key,el.files[0]);
 if(el.id==='document100')openDoc100(el);
});

