'use strict';
// Single portable file. JSON describes the workspace and exact lengths of the
// audio blobs that follow. Digests detect corruption, not authorship.
const signature67='VLSIPREP/1\n',header67=signature67.length+12+64;
const valid67=(ok,msg='This file is incomplete or has an unsupported format.')=>{if(!ok)throw Error(msg)};
const object67=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const mode67=x=>Number.isInteger(x)&&x>=0&&x<=3;
const validDate67=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s));
function checkState67(d){
 valid67(object67(d)&&mode67(d.mode)&&typeof d.collapsed==='boolean');
 const personalIDs85=d.personal85?checkPersonal85(d.personal85):new Set();
 const safe=new Set('personal85 studio mode settings collapsed saved scores daily notes plans mocks days rounds seen dives career31 closed61 firmExtras job35 panelPrefs practice49 review42 silicon43 voiceChecks restored67'.split(' '));
 valid67(Object.keys(d).every(k=>safe.has(k)),'This workspace contains fields from a different version.');
 let count=0;
 function inspect(x,depth){
  valid67(++count<900000&&depth<46);
  if(!x||typeof x!=='object'){valid67(typeof x!=='number'||Number.isFinite(x));return}
  for(const [k,v] of Object.entries(x)){
   valid67(!['__proto__','constructor','prototype'].includes(k)&&!/[<>"\x00-\x1f]/.test(k));
   inspect(v,depth+1);
  }
 }
 inspect(d,0);
 for(const k of ['studio','settings','scores','daily','days','rounds','seen','dives'])valid67(object67(d[k]));
 for(const k of ['notes','saved','plans','mocks'])valid67(Array.isArray(d[k]));
 for(const k of ['career31','practice49','review42','voiceChecks','panelPrefs','silicon43'])if(k in d)valid67(object67(d[k]));
 if('job35'in d)valid67(Number.isInteger(d.job35)&&d.job35>=-1&&d.job35<targetJobs.length);
 if('closed61'in d)valid67(Array.isArray(d.closed61)&&d.closed61.every(v=>Number.isInteger(v)&&v>=0&&v<5));
 if(d.firmExtras)valid67(Array.isArray(d.firmExtras)&&d.firmExtras.every(x=>x.custom===true&&typeof x.name==='string'&&Object.hasOwn(firmSectors,x.group)));
 const c=d.settings;
 valid67(/^#[\da-f]{6}$/i.test(c.accent)&&/^#[\da-f]{6}$/i.test(c.button));
 valid67(['Dark','Light','System'].includes(c.theme)&&['Minimal','Balanced','Expressive'].includes(c.motion)&&['Low','Medium','High','Off'].includes(c.glow));
 valid67(d.saved.every(x=>typeof x==='string'&&(questionIndex.has(x)||personalIDs85.has(x))));
 for(const n of d.notes)valid67(Number.isSafeInteger(n.id)&&mode67(n.mode)&&typeof n.title==='string'&&typeof n.body==='string'&&validDate67(n.date));
 for(const p of d.plans)valid67(Number.isSafeInteger(p.id)&&mode67(p.mode)&&validDate67(p.date)&&Number.isInteger(p.t)&&p.t>=-1&&p.t<7&&typeof p.done==='boolean');
 for(const m of d.mocks)valid67(mode67(m.mode)&&Array.isArray(m.ids)&&m.ids.every(x=>questionIndex.has(x)||personalIDs85.has(x))&&Array.isArray(m.answers));
 for(const group of [d.studio,d.career31||{}])for(const [m,s] of Object.entries(group)){
  valid67(mode67(+m)&&object67(s)&&object67(s.code)&&object67(s.cases)&&object67(s.panels));
  valid67(Number.isInteger(s.codeAt)&&codingTasks[s.codeAt]&&Number.isInteger(s.caseAt)&&incidents[s.caseAt]);
 }
 for(const x of Object.values(d.practice49||{})){
  valid67(object67(x)&&object67(x.entries)&&object67(x.days)&&Array.isArray(x.runs));
  if(x.studio100)checkStudio100(x.studio100);
 }
 return d;
}
function checkClip67(t){
 valid67(Number.isSafeInteger(t.id)&&t.id>0&&mode67(t.mode)&&Number.isSafeInteger(t.no)&&t.no>0&&typeof t.title==='string'&&validDate67(t.date));
 valid67(Number.isFinite(t.created)&&Number.isFinite(t.seconds)&&Number.isFinite(t.target));
 if(t.stats){
  const a=t.stats;
  valid67([a.duration,a.lead,a.tail].every(Number.isFinite)&&Array.isArray(a.bars)&&a.bars.every(Number.isFinite));
  for(const g of [a.gaps,a.breaks||[]])valid67(Array.isArray(g)&&g.every(r=>Array.isArray(r)&&r.length===2&&r.every(Number.isFinite)));
 }
}
async function digest67(blob){
 valid67(globalThis.crypto?.subtle,'Open the site over HTTPS to verify a backup.');
 const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
 return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
async function pack67(state,clips){
 checkState67(state);
 const rows=[],blobs=[];
 for(const t of clips){
  const {blob,...info}=t;checkClip67(info);
  valid67(blob?.size>0&&blob.size<=128*1024*1024,'Check for a missing recording or a recording over 128 MB.');
  rows.push({info,type:blob.type,length:blob.size,digest:await digest67(blob)});
  blobs.push(blob);
 }
 const meta=new Blob([JSON.stringify({version:1,created:new Date().toISOString(),state,rows})]);
 valid67(meta.size<=64*1024*1024,'The saved metadata exceeds the 64 MB backup limit.');
 return new Blob([signature67,String(meta.size).padStart(12,'0'),await digest67(meta),meta,...blobs],{type:'application/octet-stream'});
}
async function unpack67(file){
 const s=await file.slice(0,header67).text();
 valid67(s.startsWith(signature67)&&s.length===header67,'Choose a VLSI Prep .vlsiprep backup.');
 const length=Number(s.slice(signature67.length,-64));
 valid67(Number.isInteger(length)&&length>0&&length<=64*1024*1024&&length+header67<=file.size);
 const meta=file.slice(header67,header67+length);
 valid67(await digest67(meta)===s.slice(-64),'Backup verification failed. Choose an undamaged copy.');
 const {state,rows,created,version}=JSON.parse(await meta.text());
 valid67(version===1&&Array.isArray(rows)&&Number.isFinite(Date.parse(created)));
 checkState67(state);
 const clips=[],ids=new Set();
 let offset=header67+length;
 for(const {info,type,length:n,digest} of rows){
  checkClip67(info);
  valid67(!ids.has(info.id)&&Number.isSafeInteger(n)&&n>0&&n<=128*1024*1024&&offset+n<=file.size);
  valid67(typeof type==='string'&&type.length<200&&!/[\n\r<>]/.test(type));
  const blob=file.slice(offset,offset+n,type);
  valid67(await digest67(blob)===digest,'A saved recording is damaged. Choose another copy.');
  clips.push({...info,blob});ids.add(info.id);offset+=n;
 }
 valid67(offset===file.size);
 return {state,clips,created};
}
async function readStore67(undo=false){
 const db=await voice41.openDB();
 return new Promise((resolve,reject)=>{
  const store=undo?'recovery':'takes',tx=db.transaction(store,'readonly'),table=tx.objectStore(store);
  const req=undo?table.get('previous'):table.getAll();
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(Error('Could not read local recordings. Allow browser storage and retry.'));
 });
}
let busy67=false,pending67=null,stale67=false;
const marker67=()=>JSON.parse(localStorage.getItem(key)||'{}').restored67;
function fresh67(){
 try{return !stale67&&marker67()===data.restored67}catch{return !stale67}
}
window.addEventListener('storage',e=>{
 if(e.key===key&&!fresh67()){
  stale67=true;toast('The workspace was restored in another tab. Reload before continuing.');
 }
});
// A single IndexedDB transaction replaces the recordings and keeps the entire
// old workspace for undo. A failed localStorage write aborts that transaction.
async function replace67(next,previous,guard=()=>true){
 const db=await voice41.openDB();
 checkState67(next.state);
 const serialized=JSON.stringify({...next.state,restored67:Date.now()});
 const before=localStorage.getItem(key);
 valid67(fresh67()&&previous===before,'This workspace changed after the preview. Reopen the backup.');
 const oldState=JSON.parse(JSON.stringify(data));
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['takes','recovery'],'readwrite'),table=tx.objectStore('takes');
  let written=false,problem;
  tx.onabort=()=>{
   if(written)try{if(before==null)localStorage.removeItem(key);else localStorage.setItem(key,before)}catch{}
   reject(problem||Error('Restore failed. Check available storage and close other tabs.'));
  };
  tx.oncomplete=()=>{stale67=true;resolve()};
  const current=table.getAll();
  current.onsuccess=()=>{
   try{
    tx.objectStore('recovery').put({state:oldState,created:new Date().toISOString(),clips:current.result},'previous');
    table.clear();
    for(const c of next.clips)table.add(c);
    const count=table.count();
    count.onsuccess=()=>{
     try{
      valid67(ready86&&guard()&&count.result===next.clips.length&&localStorage.getItem(key)===before,'The workspace changed. Review the backup again.');
      localStorage.setItem(key,serialized);written=true;
     }catch(e){problem=e;tx.abort()}
    };
   }catch(e){problem=e;tx.abort()}
  };
 });
}
function backupCard67(){
 return '<section class="card padded pack67" id="backup67"><h2>'+icon('layers',21)+' Backup &amp; restore</h2>'+
 '<p>Keep a copy of all four careers, settings, progress, notes, bookmarks, plans, coding drafts, personal questions, answers, replays and earlier saved recordings. New audio downloads are separate from this backup.</p>'+
 '<div class="actions">'+action('export67','Download backup','btn primary')+action('import67','Restore from file','btn secondary')+
 action('undo67','Undo last restore','text-btn','','hidden')+'</div>'+
 '<input hidden id="archive67" type="file" aria-label="Choose a VLSI Prep backup" accept=".vlsiprep,application/octet-stream">'+
 '<p class="hint">Backups are unencrypted and may contain personal data and audio. Keep the file private and restore only your own copies. Clearing this site’s data also clears the local undo copy.</p>'+
 '<p id="status67" role="status" aria-live="polite"></p></section>';
}
function status67(s){
 const el=$('#status67');if(el)el.textContent=s;
}
async function recovery67(){
 const b=$('[data-do="undo67"]');if(!b)return;
 try{const db=await voice41.openDB(),req=db.transaction('recovery').objectStore('recovery').count('previous');
  req.onsuccess=()=>{b.hidden=!req.result};
 }catch{}
}
function busyBackup67(on){
 busy67=on;
 for(const b of $$('#backup67 button,#modal .confirm67 button,#modal .modal-head button'))b.disabled=on;
}
function summary67(d,n){
 return [many(d.personal85?.mine.length||0,'personal question'),many(d.personal85?.replays.length||0,'saved replay'),many(d.notes.length,'note'),many(d.saved.length,'bookmark'),many(d.plans.length,'plan'),many(d.mocks.length,'mock'),many(n,'recording')].join(' · ');
}
async function prepare67(type,file){
 if(busy67)return;
 pending67=null;busyBackup67(true);status67(type==='save'?'Preparing your backup…':'Verifying backup…');
 try{
  valid67(fresh67(),'The workspace changed in another tab. Reload this page first.');
  const previous=localStorage.getItem(key);
  const clips=await readStore67();
  if(type==='save'){
   const blob=await pack67(JSON.parse(JSON.stringify(data)),clips);
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='VLSI-Prep-'+dayKey()+'-'+Date.now()+'.vlsiprep';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   status67('Backup prepared · '+summary67(data,clips.length)+'. Check your downloads.');return;
  }
  const next=type==='undo'?await readStore67(true):await unpack67(file);
  valid67(next,'No previous workspace is stored in this browser.');
  if(page!=='settings'||modal.open)return;
  pending67={next,previous};status67('');
  show(modalHead(type==='undo'?'Undo last restore?':'Restore workspace?')+
   '<div class="confirm67"><p>'+html(new Date(next.created).toLocaleString())+' · All four careers</p>'+
   '<h3>Incoming workspace</h3><p>'+html(summary67(next.state,next.clips.length))+'</p>'+
   '<h3>On this browser now</h3><p>'+html(summary67(data,clips.length))+'</p>'+
   '<p>This replaces the current workspace and saved recordings. Close other VLSI Prep tabs first. Keep your own backup. One local undo copy will remain.</p>'+
   (linked85()?'<p><strong>Sync is on.</strong> This restore will also update '+html(person86?.email||'your Google account')+' and its other connected devices.</p>':'')+
   '<div class="actions">'+action('close','Cancel','btn secondary')+action('apply67',type==='undo'?'Undo restore':'Replace workspace','btn primary')+'</div>'+
   '<p role="alert" id="error67"></p></div>','guide-modal');
 }catch(e){status67('Could not '+(type==='save'?'export':'open')+' the backup. '+e.message)}
 finally{busyBackup67(false)}
}
async function apply67(){
 if(!pending67||busy67)return;
 const {next,previous}=pending67;
 busyBackup67(true);
 try{
  await replace67(next,previous);
  dirty85(true);pending67=null;window.location.reload();
 }catch(e){busyBackup67(false);const p=$('#error67');if(p)p.textContent='Restore failed. '+e.message}
}
document.addEventListener('change',e=>{
 if(e.target.id!=='archive67')return;
 const f=e.target.files?.[0];e.target.value='';if(f)prepare67('file',f);
});
