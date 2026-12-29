'use strict';
// Keep account binding, revision and dirty marker outside
// portable backups. The server, not a value in the backup, controls the owner.
let binding85='vlsi85.binding';
const chunk85=6*1024*1024;
let syncTimer85,busy85=false,connect85=null,prompt85=null,offline85='Checking offline availability…',feedback85='';
const linked85=()=>{try{
 const link=JSON.parse(localStorage.getItem(binding85)||'null');
 return link&&owns86(link.account)?link:null;
}catch{return null}};
function storeLink85(s){
 if(!ready86||s&&!owns86(s.account))return;
 if(s){
  localStorage.setItem(binding85,JSON.stringify(s));
  if(managed86&&s.revision&&paused87())localStorage.removeItem(offKey87());
 }else localStorage.removeItem(binding85);
 if(typeof google88!=='undefined'&&google88.watch)startWatch100();
}
let stageSync85='',rerun85=false,deferred85=false,lastAttempt85=0;
const connected85=()=>typeof navigator==='undefined'||navigator.onLine!==false;
const syncTime85=ms=>new Date(ms).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});
// V87 associates a fresh device with its verified account before the first edit.
// Empty devices never create a cloud document until there is a change to save.
const offKey87=()=>binding85+'.off';
const paused87=()=>managed86&&!!person86&&read86(offKey87())===person86.account;
let priorWork87=false;
async function autoConnect87(){
 if(!managed86||!person86||offlineUser86||!ready86||!storageOK||linked85()||paused87())return;
 const account=person86.account;
 try{
  // V86 gave unlinked users a local-only promise. This also protects a
  // recording-only workspace and old devices that explicitly disconnected.
  if(localStorage.getItem(binding85)!==null||localStorage.getItem(key)!==null||
     (await readStore67()).length){
   priorWork87=true;return;
  }
  if(!owns86(account)||stale67||paused87()||localStorage.getItem(binding85)!==null)return;
  if(localStorage.getItem(key)!==null){priorWork87=true;return}
  storeLink85({account,format:2,revision:'',dirty:'',media:false,time:0});
 }catch{
  feedback85='Automatic sync could not start. Check storage and reopen sync settings.';
  stageSync85='error';
 }
}
function syncAction87(){
 if(!managed86)return 'Set up sync';
 if(!person86)return 'Sign-in options';
 return priorWork87&&!paused87()?'Review sync':'Turn on sync';
}
function turnOff87(){
 if(busy85)return toast('Wait for sync to finish.');
 if(!person86||!write86(offKey87(),person86.account))return toast('Could not save your sync preference.');
 clearTimeout(syncTimer85);storeLink85(null);priorWork87=false;
 baseStore85(null).catch(()=>{});
 cloudState85('Sync is off on this device. The last account copy is kept.','off');
 if(modal.open)accountPanel86();
 paint85();
}
function signal85(s=linked85()){
 if(!s){
  if(managed86&&!person86)return ['off','Guest · this browser'];
  if(stageSync85==='error')return ['error','Sync needs attention'];
  if(priorWork87&&!paused87())return ['wait','Review sync'];
  return ['off','Sync off'];
 }
 if(!connected85())return ['wait',s.dirty?'Offline · saved locally':'Offline'];
 if(stageSync85==='error')return ['error','Sync needs attention'];
 if(deferred85)return ['wait','Update waiting'];
 if(s.dirty)return ['wait','Changes pending'];
 if(stageSync85==='busy')return ['wait','Syncing…'];
 return ['ok',s.time?'Synced · '+syncTime85(s.time):'Sync on'];
}
function syncLabel85(){
 const [state,label]=signal85();
 return '<span data-sync85="'+state+'">'+html(label)+'</span>';
}
function syncStrip85(){
 const s=linked85();
 return '<div class="sync-line85">'+action('openSync85',icon('layers',16)+syncLabel85(),'sync-link85')+
 (s?entry85('sync85','Sync now'):'')+'</div>';
}
function updateSignal85(){
 const [state,label]=signal85();
 for(const el of $$('[data-sync85]')){
  el.textContent=label;el.dataset.sync85=state;
 }
 for(const desc of $$('#syncText85,#accountSync87'))desc.textContent=syncDetail85();
 const heading=$('#autoStatus87');if(heading)heading.textContent=autoStatus87();

}
function syncDetail85(){
 const s=linked85();
 if(!s){
  if(!person86)return 'Guest work stays in this browser. Your personal workspace syncs automatically when you sign in.';
  if(paused87())return 'Sync is off for this account on this device. Your account copy stays available.';
  if(priorWork87)return 'This device has earlier local work. Review the copies before syncing so nothing gets replaced by mistake.';
  if(stageSync85==='error')return feedback85;
  return 'Connect to the internet to check sync for this account.';
 }
 const last=s.time?' Last successful check '+new Date(s.time).toLocaleString()+'.':'';
 return (feedback85||(s.dirty?'Saved locally. Waiting to send changes.':'Connected.'))+last;
}
function queue85(delay=400){
 clearTimeout(syncTimer85);
 if(linked85())syncTimer85=setTimeout(()=>sync85(),delay);
}
function dirty85(media=false){
 const link=linked85();if(!link||!link.account||stale67&&!busy67)return;
 link.dirty=id85();if(media)link.media=true;
 storeLink85(link);
 if(stageSync85!=='error')cloudState85('Saved locally. Waiting to send changes.','wait');
 else updateSignal85();
 // Send promptly even during a stream of edits.
 queue85(Date.now()-lastAttempt85>3000?120:400);
}
function cloudState85(v,state='wait'){
 feedback85=v;stageSync85=state;updateSignal85();
}
function paint85(){
 const a=$('#connection85'),strip=$('.sync-line85');
 if(strip?.isConnected&&!!strip.querySelector('[data-do="sync85"]')!==!!linked85())strip.outerHTML=syncStrip85();
 if(a?.isConnected&&!!a.querySelector('[data-do="sync85"]')!==!!linked85())a.outerHTML=cloudCard85();
 updateSignal85();
}
function cloudCard85(){
 const s=linked85();
 return '<section class="card padded cloud85" id="connection85"><h2>'+icon('layers',21)+' Offline &amp; sync</h2>'+
 (managed86?'<div class="desk-top accountbox86"><h3>'+html(who86())+'</h3>'+group60(button60('account86',person86?'My account':'Guest workspace')+button60('share86','Share site'))+'</div>':'')+
 (managed86&&!canSignIn101()?box60('<h3>Local practice</h3>'+hint60('This installation saves work in your browser. Download a backup for another device.')+group60(button60('transfer86','Backup & restore'))):
 box60('<div class="desk-top"><h3>Private workspace sync</h3>'+syncLabel85()+'</div><p id="syncText85" role="status">'+html(syncDetail85())+'</p>'+
 hint60(s?'Saved changes transfer while online. The other device checks on return and listens for updates while open. Finish an active interview or edit before applying incoming work.':
 'Use the same account on each device. Sync starts automatically on a new device. You can turn it off separately on each one.')+
 group60((s?entry85('sync85','Sync now','',true)+entry85('unlink85','Turn off sync'):'')+entry85('link85',s?'Account & conflicts':syncAction87(),'',!s))+
 hint60('Sync includes personal questions, notes, progress, answers, settings and previously saved audio. Download new recordings to keep them. Guest work stays on this device.')))+
 box60('<h3>Install VLSI Prep</h3><p id="offline85">'+html(offline85)+'</p>'+
 group60(entry85('install85','Install app','',true)+entry85('cache85','Check offline files')))+'</section>';
}
async function request85(path,account='',method='GET',body=null,rev='',keepalive=false){
 if(account)verifyOwner86(account);
 if(!person86)throw Object.assign(Error('Sign in with Google to sync.'),{status:401});
 try{
  const response=await google88.send(path,account||person86.account,method,body,rev);
  verifyOwner86(account||person86.account);
  return response;
 }catch(e){
  const status=e.status||(/permission.denied/i.test(e.code||'')?403:503);
  if(status===401||status===403)verifyUser86();
  throw Object.assign(Error(({401:'Sign in again to resume sync.',403:'Check the Google account and workspace permissions.',409:'Both workspaces changed. Open Account & conflicts to choose a copy.',413:'The workspace is too large to sync. Export a backup and free some space.',404:'This account copy is incomplete. Keep your local backup.'})[status]||'Sync unavailable. Your local changes will be retried.'),{status});
 }
}
async function identity85(){
 const r=await request85('identity'),id=await r.json();
 if(!id?.account||typeof id.revision!=='string')throw Error('Open the published site for account sync.');
 verifyOwner86(id.account);return id;
}
function syncMessage85(e){return e.status?e.message:e instanceof TypeError?'Cannot reach sync. Local work stays available.':e.message}
function sameLink85(a,b){return a?.account===b?.account&&a?.revision===b?.revision&&a?.dirty===b?.dirty}
async function pair85(){
 if(managed86&&!person86)return accountPanel86();
 if(busy85)return toast('A sync is in progress.');
 connect85=null;
 show85('Workspace sync',hint60('Checking your account…'));
 const title=$('#modalTitle');
 try{
  const a=await identity85();if(!modal.open||$('#modalTitle')!==title)return;
  connect85=a;
  const b=linked85(),other=b&&b.account!==a.account,clips=await readStore67();
  const remote=a.revision&&!other?await getCloud85(a):null;
  if(!modal.open||$('#modalTitle')!==title)return;
  show85('Workspace sync',briefTag75('Private · '+a.email)+
   hint60('Use the same Google account on both devices. Sync includes written work and previously saved audio. Download new recordings separately. Keep confidential employer data out of your workspace.')+
   box60('<h3>This device</h3>'+hint60(summary67(data,clips.length)))+
   box60('<h3>Account copy</h3>'+hint60(remote?summary67(remote.state,remote.audio.length)+' · Updated '+new Date(a.date).toLocaleString():'No workspace saved to this account.'))+
   (other?hint60('This workspace is paired to another account. Sign in with that account before continuing.'):
    (a.revision?hint60('If the same item changed on both devices, choose which workspace to keep. Replacing this device keeps an undo copy under Backup & restore. Download a backup before replacing an account copy.'):
    hint60('Enabling sync uploads this device’s saved workspace. Other devices can connect with the same sign-in.'))+
    group60((a.revision?entry85('pullAsk85','Use account copy','',true):'')+
    entry85('pushAsk85',a.revision?'Use this device’s copy':'Enable automatic sync','',!a.revision)+entry85('export67','Back up this device')+(remote?entry85('accountBackup85','Back up account copy'):''))+hint60('Backup files contain private work and saved recordings. Keep them in a safe place.'))+
   group60(button60('account86','My account')+foot60('Cancel')));
 }catch(e){
  if(!modal.open||$('#modalTitle')!==title)return;
  show85('Workspace sync',e.status===401?'<h3>Use the same account on your devices</h3>'+hint60('Sign in to resume automatic sync. Existing local-only work stays separate until you review it.')+
  group60(signIn86()+foot60('Cancel')):hint60(syncMessage85(e))+group60(entry85('link85','Try again')+foot60('Close')));
 }
}
function confirmPair85(pull){
 const a=connect85;if(!a)return;
 if(!a.revision&&!pull)return sync85(true,'push');
 show85(pull?'Replace local workspace?':'Replace account workspace?',hint60(pull?'Your account copy will replace the questions, recordings, settings and progress on this device. The previous local copy can be restored.':'Your current device will replace the entire account copy, including saved audio. Other linked devices will receive it. This does not combine edits.')+
  group60(entry85(pull?'pull85':'push85','Replace and sync','',true)+entry85('link85','Cancel')));
}
async function getCloud85(a){
 const r=await request85('workspace',a.account);
 if(r.headers.get('X-Revision')!==a.revision)throw Error('A newer copy is available. Check again.');
 const x=await r.json();
 if(x.version!==85||!Array.isArray(x.audio))throw Error('Unrecognized sync format.');
 checkState67(x.state);return x;
}
async function sendCloud85(a,state,clips){
 checkState67(state);
 const prev=a.revision?await getCloud85(a):{audio:[]};
 const known=new Set(prev.audio.flatMap(t=>t.parts)),audio=[];
 for(const clip of clips){
  checkClip67(clip);
  const {blob,...info}=clip;
  const old=prev.audio.find(t=>t.info.id===info.id&&t.info.created===info.created&&t.size===blob.size&&t.mime===blob.type);
  if(old){audio.push(old);continue}
  const parts=[];
  for(let i=0;i<blob.size;i+=chunk85){
   const piece=blob.slice(i,i+chunk85),name=await digest67(piece);
   if(!known.has(name)){await request85('part/'+name,a.account,'PUT',piece);known.add(name)}
   parts.push(name);
  }
  audio.push({info,parts,size:blob.size,mime:blob.type});
 }
 const r=await request85('workspace',a.account,'PUT',JSON.stringify({version:85,state,audio}),a.revision||'new');
 return r.json();
}
async function receiveCloud85(a,obj=undefined,existing=[]){
 obj??=await getCloud85(a);
 const clips=[];
 for(const item of obj.audio){
  checkClip67(item.info);
  const cached=existing.find(x=>x.id===item.info.id&&x.created===item.info.created&&x.blob?.size===item.size&&x.blob.type===item.mime);
  const parts=[];
  for(const hash of item.parts){
   if(!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid audio record.');
   const start=parts.length*chunk85;
   const local=cached?.blob.slice(start,start+chunk85);
   if(local&&await digest67(local)===hash){parts.push(local);continue}
   const piece=await (await request85('part/'+hash,a.account)).blob();
   if(await digest67(piece)!==hash)throw Error('Audio transfer interrupted. Retry sync.');
   parts.push(piece);
  }
  const blob=new Blob(parts,{type:item.mime});
  if(blob.size!==item.size)throw Error('Recording incomplete. Retry sync.');
  clips.push({...item.info,blob});
 }
 return {state:obj.state,clips};
}
// The last agreed text snapshot is private to this device. This key is separate
// from the single undo record. It contains no audio blobs or sign-in credentials.
async function baseStore85(value){
 const db=await voice41.openDB(),write=value!==undefined;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('recovery',write?'readwrite':'readonly'),table=tx.objectStore('recovery');
  const req=write?(value===null?table.delete('base85'):table.put(value,'base85')):table.get('base85');
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(Error('Sync history is unavailable on this device.'));
 });
}
const saveBase85=(account,revision,state)=>baseStore85({account,revision,state}).catch(()=>{});
const sameValue85=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
function conflict85(){
 throw Object.assign(Error('Both devices changed the same work or have no shared history. Open Account & conflicts and back up both copies before choosing one.'),{conflict:true});
}
function combineState85(base,local,remote){
 // Only combine disjoint edits. A delete versus edit, same-record changes,
 // uncertain history or ambiguous list order requires an explicit choice.
 const recordLists=['notes','plans','mocks','personal85.mine','personal85.replays'];
 function combine(b,l,r,path){
  if(path==='restored67')return r;
  if(sameValue85(l,b))return r;
  if(sameValue85(r,b)||sameValue85(l,r))return l;
  if(l===undefined||r===undefined)return conflict85();
  if(path==='personal85.events'&&[b||[],l,r].every(Array.isArray)){
   const n=b?.length||0;
   if(!sameValue85(l.slice(0,n),b||[])||!sameValue85(r.slice(0,n),b||[]))return conflict85();
   return [...r,...l.slice(n)].slice(-18000);
  }
  if(recordLists.includes(path)&&[b||[],l,r].every(Array.isArray)){
   const maps=[b||[],l,r].map(rows=>{
    const map=new Map(rows.map(x=>[x.id,x]));
    if(map.has(undefined)||map.size!==rows.length)return conflict85();
    return map;
   });
   const out=[];
   for(const id of new Set([...maps[2].keys(),...maps[1].keys()])){
    const [prev,left,right]=maps.map(m=>m.get(id));
    if(!sameValue85(prev,left)&&!sameValue85(prev,right)&&!sameValue85(left,right))return conflict85();
    const item=sameValue85(prev,left)?right:left;
    if(item)out.push(item);
   }
   if(path==='notes'){
    const refs=out.filter(n=>n.qid).map(n=>n.qid);
    if(new Set(refs).size!==refs.length)return conflict85();
   }
   return out;
  }
  if((path==='saved'||/^practice49\.\d\.days\./.test(path))&&[b||[],l,r].every(Array.isArray)){
   const old=new Set(b||[]),left=new Set(l),right=new Set(r);
   return [...new Set([...r,...l])].filter(k=>!old.has(k)||(left.has(k)&&right.has(k)));
  }
  if(/^days\./.test(path)&&[b??0,l,r].every(Number.isInteger)&&Math.min(l,r)>=(b??0))return l+r-(b??0);
  if(/^personal85\.cards\.[^.]+$|^practice49\.\d\.entries\.[^.]+$|^personal85\.goals\.\d$/.test(path))return conflict85();
  if((b===undefined||object67(b))&&object67(l)&&object67(r)){
   const out={};
   for(const k of new Set([...Object.keys(l),...Object.keys(r)])){
    const val=combine(b?.[k],l[k],r[k],path?path+'.'+k:k);
    if(val!==undefined)out[k]=val;
   }
   return out;
  }
  return conflict85();
 }
 const state=combine(base,local,remote,'');
 try{return checkState67(state)}catch{return conflict85()}
}
function idle85(){
 // Never reload over an interview, unsaved draft, recording or running timer.
 return !modal.open&&!busy67&&!pending67&&!active50&&!document.hidden&&
 ['home','progress','settings','bank','saved','notes','plan','mock'].includes(page)&&
 !document.activeElement?.matches?.('textarea,input,[contenteditable]')&&(!$('#filter')||!$('#filter').value);
}
function resumeSync85(){
 if(deferred85&&idle85())queue85(120);
}
function waitForIdle85(){
 deferred85=true;cloudState85('A newer copy is waiting. Finish the current activity or return to the dashboard.','wait');
}
function verifyLink85(before,local){
 if(!sameLink85(before,linked85())||localStorage.getItem(key)!==local||!fresh67())throw Error('Local work changed. Sync will retry.');
}
async function sendText85(binding,serialized){
 const creating=!binding.revision;
 const body='{"version":85,"state":'+serialized+(creating?',"audio":[]}':'}');
 // A conditional create protects an account copy that appeared on a different
 // device after our last check. One device cannot overwrite the other.
 const r=await request85(creating?'workspace':'state',binding.account,'PUT',body,binding.revision||'new',new Blob([body]).size<=60000);
 return r.json();
}
function commitRevision85(b,account,out,local,snapshot){
 const current=linked85();
 if(!out.revision||current?.account!==b?.account||current?.revision!==b?.revision)throw Error('Connection changed. Check sync again.');
 const dirty=local!==localStorage.getItem(key)||current?.dirty!==b?.dirty;
 storeLink85({account,revision:out.revision,time:Date.now(),format:2,dirty:dirty?(current?.dirty||id85()):'',media:dirty&&!!current?.media});
 if(dirty)rerun85=true;
 return saveBase85(account,out.revision,snapshot);
}
async function takeUpdate85(b,a,force){
 if(!a.revision)return conflict85();
 if(!force&&!idle85())return waitForIdle85();
 const local=localStorage.getItem(key),obj=await getCloud85(a);
 let state=obj.state,merged=false;
 if(b?.dirty&&!force){
  const mine=JSON.parse(local||JSON.stringify(data));
  if(b.media||b.format!==2)return conflict85();
  if(!sameValue85({...mine,restored67:0},{...obj.state,restored67:0})){
   const base=await baseStore85();
   if(base?.revision!==b.revision||base.account!==a.account)return conflict85();
   state=combineState85(base.state,mine,obj.state);
   merged=!sameValue85(state,obj.state);
  }
 }
 const next=await receiveCloud85(a,obj,obj.audio.length?await readStore67():[]);
 verifyLink85(b,local);
 if(!force&&!idle85())return waitForIdle85();
 // Adopt the latest server revision locally before sending any combined work.
 // A newer server write always fails the conditional update and is rechecked.
 const ready=()=>sameLink85(b,linked85())&&(force||idle85());
 await replace67({...next,state},local,ready);
 storeLink85({account:a.account,revision:a.revision,time:Date.now(),format:2,dirty:merged?id85():''});
 await saveBase85(a.account,a.revision,obj.state);
 try{sessionStorage.setItem(returnKey86(),JSON.stringify({page,merged}))}catch{}
 window.location.reload();
}
async function sync85(manual=false,force='',leaving=false){
 if(removing100)return;
 if(!ready86||managed86&&!person86)return;
 const b=linked85();if(!b&&!force)return;
 if(busy85){if(manual)toast('Sync is in progress.');return}
 if(stale67||!storageOK||busy67){
  const msg=stale67?'Reload to open the workspace updated in another tab.':busy67?'Backup in progress. Sync will retry.':'Storage unavailable. Check this browser’s storage settings.';
  cloudState85(msg,'error');if(manual)toast(msg);return;
 }
 if(!connected85()){
  cloudState85('Offline. Saved changes will sync when you reconnect.');
  if(manual)toast(feedback85);return;
 }
 if(!manual&&document.hidden&&!leaving)return;
 busy85=true;lastAttempt85=Date.now();rerun85=false;deferred85=false;
 cloudState85('Checking for changes…','busy');
 try{
  // The durable dirty marker survives page closure if an upload is interrupted.
  const current=localStorage.getItem(key);
  if(!force&&b?.dirty&&b.format===2&&!b.media&&current){
   const state=checkState67(JSON.parse(current));
   try{
    const out=await sendText85(b,current);
    await commitRevision85(b,b.account,out,current,state);
    cloudState85(linked85()?.dirty?'Another change is queued.':'Changes uploaded.',linked85()?.dirty?'wait':'ok');
    if(manual)toast('Changes uploaded');
    return;
   }catch(e){if(e.status!==409||leaving)throw e}
  }
  if(leaving)return cloudState85('Saved locally. Will try again when you return.');
  const a=await identity85();
  if((b&&a.account!==b.account)||(force&&(!connect85||a.account!==connect85.account||connect85.revision!==a.revision)))throw Error('Account or copy changed. Reopen Account & conflicts.');
  if(!sameLink85(b,linked85()))throw Error('Changes pending. Sync will retry.');
  if(force&&modal.open)closeModal();
  if(force==='pull'||(!force&&a.revision!==b.revision)){
   await takeUpdate85(b,a,force);
   return;
  }
  if(force==='push'||b?.dirty){
   const local=localStorage.getItem(key),snapshot=JSON.parse(local||JSON.stringify(data)),clips=await readStore67();
   verifyLink85(b,local);
   const out=await sendCloud85(a,snapshot,clips);
   await commitRevision85(b,a.account,out,local,snapshot);
  }else{
   // Migrate an already connected V85 browser without asking it to pair again.
   if(b.format!==2){
    const obj=await getCloud85(a);
    await saveBase85(a.account,a.revision,obj.state);
   }
   if(!sameLink85(b,linked85()))return;
   storeLink85({...b,format:2,time:Date.now()});
  }
  const queued=linked85()?.dirty;
  cloudState85(queued?'New changes queued.':'Up to date on this device.',queued?'wait':'ok');
  if(manual)toast(force?'Workspace sync enabled':queued?'New changes queued':'Workspace up to date');
 }catch(e){
  const msg=syncMessage85(e);cloudState85(msg,'error');if(manual)toast(msg);
 }finally{
  busy85=false;paint85();
  if(incoming100&&linked85()?.revision!==incoming100&&!deferred85&&stageSync85!=='error')rerun85=true;
  incoming100=null;
  if(rerun85&&!document.hidden)queue85(150);
 }
}
function leaveDevice85(){
 if(!busy85&&linked85()?.dirty){
  clearTimeout(syncTimer85);
  return sync85(false,'',true);
 }
}
function returnDevice85(){
 if(!document.hidden&&person86&&connected85()&&!removing100&&ready86)accountStart100();
 if(!document.hidden&&linked85())return sync85();
}
function openSync85(){
 if(page!=='settings'||document.body.classList.contains?.('open')||modal.open)go('settings');
 const card=$('#connection85');card?.scrollIntoView?.({block:'start'});
 card?.querySelector?.('button')?.focus?.({preventScroll:true});
}
function offlineState85(v){
 offline85=v;
 const el=$('#offline85');if(el)el.textContent=v;
}
async function register85(){
 if(!navigator.serviceWorker||!window.isSecureContext)return offlineState85('Offline access requires a supported browser over HTTPS.');
 try{
  const reg=await navigator.serviceWorker.register(appPath101+'sw85.js',{scope:appPath101,updateViaCache:'none'});
  const show=()=>offlineState85(reg.waiting?'An update is ready. Close all VLSI Prep tabs and reopen.':reg.active?'Ready offline on this device. Sign-in and sync need a connection.':'Preparing offline files. Keep this tab open.');
  show();reg.installing?.addEventListener('statechange',e=>e.target.state==='redundant'?offlineState85('Offline setup interrupted. Reconnect and check the files again.'):show());
  navigator.serviceWorker.ready.then(show);
 }catch{offlineState85('Could not prepare offline access in this browser. Try opening the site directly.')}
}
async function cloudAction85(op){
 switch(op){
  case 'accountBackup85':{
   const a=connect85;if(!a?.revision)return;
   try{
    const next=await receiveCloud85(a),blob=await pack67(next.state,next.clips);
    download85('VLSI-Prep-account-'+dayKey()+'-'+Date.now()+'.vlsiprep',blob);
   }catch(e){toast(syncMessage85(e))}
   return;
  }
  case 'openSync85':return openSync85();
  case 'link85':return pair85();
  case 'pullAsk85':return confirmPair85(true);
  case 'pushAsk85':return confirmPair85(false);
  case 'pull85':return sync85(true,'pull');
  case 'push85':return sync85(true,'push');
  case 'sync85':if(modal.open&&!busy85)closeModal();return sync85(true);
  case 'unlink85':return turnOff87();
  case 'cache85':return register85();
  case 'install85':
   if(prompt85){const p=prompt85;prompt85=null;await p.prompt();await p.userChoice;return}
   return show85('Install VLSI Prep',hint60(offline85)+box60('<h3>iPhone and iPad</h3><p>Open the site in Safari. Use Share, then Add to Home Screen.</p>')+
    box60('<h3>Android or computer</h3><p>In Chrome or Edge, open the browser menu and choose Install app or Add to home screen if available.</p>')+
    hint60('Open the installed app online once. Check Settings for offline readiness before disconnecting.')+group60(foot60()));
 }
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt85=e});
window.addEventListener('appinstalled',()=>offlineState85('Installed on this device.'));
window.addEventListener('online',()=>{register85();return returnDevice85()});
window.addEventListener('offline',()=>{if(linked85())cloudState85('Offline · Changes will sync when you reconnect.')});
window.addEventListener('load',async()=>{
 register85();
 if(managed86){
  try{await start86()}catch{
   ready86=false;root.dataset.opening='yes';
   const msg=$('#opening86 span');
   msg.textContent='Unable to open this workspace. Your saved work has been kept.';
   const retry=document.createElement('button');
   retry.className='btn primary';retry.textContent='Try again';
   retry.addEventListener('click',()=>location.reload());msg.after(retry);
   return;
  }
  setInterval(()=>{if(!document.hidden&&person86&&!linked85())verifyUser86()},30000);
 }
 let initialSync;
 {
  try{
   const r=JSON.parse(sessionStorage.getItem(returnKey86()));
   sessionStorage.removeItem(returnKey86());
   if(r&&linked85()){
    if(['settings','plan','notes','bank','saved','mock','progress'].includes(r.page))go(r.page);
    toast(r.merged?'Combined changes from both devices':'Updated from your other device');
   }
  }catch{}
  initialSync=returnDevice85();
 }
 setInterval(()=>{if(!watching100||Date.now()-lastAttempt85>=90000)return returnDevice85()},12000);
 document.addEventListener('visibilitychange',()=>document.hidden?leaveDevice85():returnDevice85());
 window.addEventListener('focus',returnDevice85);
 window.addEventListener('pageshow',e=>{if(e.persisted)return returnDevice85()});
 window.addEventListener('pagehide',leaveDevice85);
 window.addEventListener('storage',e=>{if(ready86&&(e.key===binding85||e.key===offKey87())){feedback85='';stageSync85='';paint85()}});
 return initialSync;
});
