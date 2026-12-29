'use strict';
// Pick the storage namespace before reading practice data. It stays fixed for
// this document's lifetime, including outstanding saves and audio callbacks.
const managed86=document.documentElement?.dataset?.accounts==='on';
// On GitHub Pages more than one project may share a host. Keep keys and caches separate.
const appPath101=typeof location!=='undefined'&&location.href?new URL('./',location.href).pathname:'/';
const canSignIn101=()=>typeof google88!=='undefined'&&google88.configured!==false;
const profilePrefix101=(appPath101==='/'?'':'vlsi101:'+appPath101+':')+
 (typeof google88!=='undefined'&&google88.projectId?'firebase:'+google88.projectId+':':'');
const legacyOwner86=profilePrefix101+'vlsi86.legacyOwner',trustKey86=profilePrefix101+'vlsi88.google.offlineOwner',sessionKey86=profilePrefix101+'vlsi88.google.identity';
const oldKey86=profilePrefix101+'vlsiprep.workspace.1',oldAudio86=profilePrefix101+'vlsi-interview-recordings',oldBinding86=profilePrefix101+'vlsi85.binding';
let locked86=false,ready86=!managed86,voiceStore86=oldAudio86,person86=null,offlineUser86=false,checking86=false;
const read86=k=>{try{return localStorage.getItem(k)}catch{return null}};
function write86(k,value){
 try{if(value==null)localStorage.removeItem(k);else localStorage.setItem(k,value);return true}catch{return false}
}
function owner86(){
 const pinned=read86(legacyOwner86);
 if(pinned)return pinned;
 const prior=read86(oldBinding86);
 if(!prior)return '';
 try{
  const account=JSON.parse(prior)?.account;
  if(typeof account==='string'&&account){
   write86(legacyOwner86,account);
   return account;
  }
 }catch{}
 // Do not expose an unreadable legacy account binding to the guest workspace.
 return '!';
}
function namespace86(id,owner){
 // A connected V85 installation keeps its files in place. A pre-account
 // workspace with no link remains a local guest, never claimed at sign-in.
 const legacy=!id&&!owner;
 if(legacy)return {workspace:oldKey86,audio:oldAudio86,binding:id?oldBinding86:profilePrefix101+'vlsi86.guest.sync'};
 const scope=profilePrefix101+(id?'vlsi88.google.'+id:'vlsi86.guest');
 return {workspace:scope+'.workspace',audio:scope+'.audio',binding:scope+'.sync'};
}
function select86(user,offline=false){
 const ns=namespace86(user?.account,owner86());
 key=ns.workspace;binding85=ns.binding;voiceStore86=ns.audio;
 person86=user;offlineUser86=offline;
}
const owns86=account=>!managed86||!!(ready86&&account&&person86?.account===account);
const returnKey86=()=>managed86?'vlsi86.return.'+binding85:'sync85.return';
const trusted86=()=>!!person86&&read86(trustKey86)===person86.account;
const who86=()=>data?.personal85?.profile100?.name||person86?.name||person86?.email?.split('@')[0]||(person86?'My account':'Guest');
const initials86=()=>person86?[...who86().split(/\s+/).slice(0,2)].map(t=>Array.from(t)[0]).join('').toUpperCase():'VP';
async function session86(){
 let timer;
 try{
  return await Promise.race([google88.session(),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('Account service unavailable')),13000);
  })]);
 }finally{clearTimeout(timer)}
}
function lock86(){
 if(!ready86)return;
 cleanup100();stopWatch100();release85();ready86=false;locked86=true;stale67=true;clearTimeout(syncTimer85);
 document.documentElement.dataset.opening='yes';
 const curtain=$('#opening86 span');if(curtain)curtain.textContent='Changing workspace…';
 if(modal.open)modal.close();
 voice41.reset();document.title='VLSI Prep';
 for(const id of ['#modal','#page','#sidebar','#toolbar','#toast'])$(id)?.replaceChildren();
}
function reload86(){
 if(!ready86)return;
 lock86();window.location.reload();
}
function changedSession86(user){
 return (user?.account||'')!==(person86?.account||'');
}
async function verifyUser86(){
 if(!managed86||!ready86||checking86||!connected85())return;
 checking86=true;
 try{
  const user=await session86();
  if(!ready86)return;
  if(changedSession86(user))return reload86();
  if(offlineUser86){
   offlineUser86=false;person86=user;
   if(user&&!linked85()){await autoConnect87();paint85();returnDevice85()}
   const profile=$('#sidebar .profile'),bar=$('.accountbar86');
   if(profile?.isConnected)profile.outerHTML=profile86();
   if(bar?.isConnected)bar.outerHTML=accountBar86();
  }
 }catch{/* Keep the active workspace intact through a network interruption. */}
 finally{checking86=false}
}
function verifyOwner86(id){
 if(!managed86)return;
 if(!owns86(id)){
  reload86();throw Error('Account changed. Reopening your workspace.');
 }
}
async function start86(){
 const params=new URL(location.href).searchParams,step=params.get('account86');
 let welcome=step==='welcome';
 if(step)history.replaceState(null,'',appPath101);
 let user=null,offline=false;
 try{
  if(!connected85())throw Error('Offline');
  user=await session86();
  welcome=welcome||google88.welcome();
 }catch{
  offline=true;
  const trusted=read86(trustKey86);
  if(trusted&&read86(sessionKey86)==='user:'+trusted)user={account:trusted,name:'Offline account',email:''};
 }
 if(!offline){
  if(!user||read86(trustKey86)!==user.account)write86(trustKey86,null);
  write86(sessionKey86,user?'user:'+user.account:'guest');
 }
 select86(user,offline);
 hydrate86();
 ready86=true;
 await autoConnect87();
 if(!ready86)return;
 render();delete root.dataset.opening;
 if(user&&!offline)accountStart100();
 if(typeof google88!=='undefined'){
  google88.listen(current=>{if(ready86&&changedSession86(current))reload86()});
  const notice=google88.notice();
  if(notice&&!user)return loginNotice86({message:notice});
 }
 if(welcome&&user&&!offline){
  if(linked85()||paused87())toast('Welcome, '+who86());
  else accountPanel86();
 }else if(step==='switch'||(welcome&&!user))accountPanel86();
 else if(step==='out'&&!user)toast('Signed out. Guest workspace open.');
 else if(offline&&!user)toast('Guest workspace · Reconnect to open your account.');
}
function profile86(){
 const line=person86?syncLabel85():canSignIn101()?'<span>Sign in or share</span>':'<span>Local workspace</span>';
 return action('account86','<span class="avatar">'+html(initials86())+'</span><div><b>'+html(who86())+'</b>'+line+'</div>','profile','','title="Account and workspace"');
}
function signIn86(){
 if(!canSignIn101())return '';
 return action('google86','<img alt="" width="20" height="20" src="assets/google.png"><span>Sign in with Google</span>','btn google88');
}
function loginNotice86(result){
 const retry=signIn86();
 show85('Google sign-in',hint60(result.message)+group60(retry+foot60('Continue as guest')));
}
let openingGoogle86=false;
async function openGoogle86(){
 if(openingGoogle86||person86)return;
 if(!connected85())return toast('Reconnect to sign in with Google.');
 if(typeof google88==='undefined')return toast('Reload the site to start Google sign-in.');
 openingGoogle86=true;
 const buttons=$$('[data-do="google86"],[data-do="redirect86"]');
 for(const b of buttons){b.disabled=true;b.setAttribute('aria-busy','true')}
 try{
  const result=await google88.enter();
  if(result)loginNotice86(result);
 }finally{
  openingGoogle86=false;
  for(const b of buttons){b.disabled=false;b.removeAttribute('aria-busy')}
 }
}
async function exitGoogle86(switching){
 if(!person86)return;
 if(!connected85())return toast('Reconnect to sign out.');
 write86(trustKey86,null);write86(sessionKey86,'leaving');
 lock86();
 try{
  await google88.leave();
  write86(sessionKey86,'guest');
  location.replace(appPath101+'?account86='+(switching?'switch':'out'));
 }catch{
  write86(sessionKey86,'user:'+person86.account);
  const curtain=$('#opening86 span');
  curtain.textContent='Sign-out did not finish. Reconnect and try again before sharing this device.';
  const retry=document.createElement('button');
  retry.className='btn primary';retry.textContent='Retry sign-out';
  retry.onclick=()=>{retry.remove();exitGoogle86(switching)};
  curtain.after(retry);
 }
}
function autoStatus87(){
 if(offlineUser86)return 'Offline workspace';
 if(!linked85())return syncDetail85();
 if(deferred85||stageSync85==='error')return signal85()[1]+' · Open My account';
 return 'Automatic sync on · New audio stays off your account';
}
function accountBar86(){
 const lead=person86?'<strong>'+html(who86())+'</strong><span id="autoStatus87">'+html(autoStatus87())+'</span>':
 canSignIn101()?'<strong>Guest workspace</strong><span>Guests share this browser. Sign in to sync your own practice history.</span>':'<strong>Local workspace</strong><span>Practice stays in this browser. Download a backup before switching devices.</span>';
 return '<section class="accountbar86" aria-label="Your workspace"><div class="who86"><span class="avatar">'+html(initials86())+'</span><div>'+lead+'</div></div>'+
 group60((person86?button60('account86','My account'):signIn86()+button60('account86','Guest options'))+button60('share86','Share site'))+'</section>';
}
function accountPanel86(){
 if(document.body.classList.contains('open'))drawer(false);
 const user=person86,s=linked85();
 const identity='<div class="who86"><span class="avatar">'+html(initials86())+'</span><div><strong>'+html(who86())+'</strong><span>'+html(user?.email||(user?'Offline workspace':'Local workspace'))+'</span></div></div>';
 let body=identity+group60(button100('profile','My profile & data')+button100('feedback','Report an issue')+adminLink100());
 if(!user&&!canSignIn101()){
  body+=box60('<h3>Saved in this browser</h3>'+hint60('This installation runs locally. Export your practice history to move it to another browser or device. Anyone using this browser profile can open guest practice.')+group60(button60('export67','Download guest backup')+button60('transfer86','Backup & restore')+button60('share86','Share site')));
 }else if(!user){
  body+=box60('<h3>Use your Google account</h3>'+hint60('Choose your Gmail or Google Workspace account. Only your basic profile and email are requested. Your inbox stays private.')+
    group60(signIn86()))+hint60('Sign in to the same account on each device. Your questions, notes and progress sync automatically. Earlier saved recordings still sync. Download new recordings to keep them.')+
    hint60('Guests share local practice in this browser. Guest work stays separate and never uploads automatically.')+
    group60(button60('export67','Download guest backup')+button60('share86','Share site'));
 }else{
  body+=box60('<div class="desk-top"><h3>Workspace sync</h3>'+syncLabel85()+'</div>'+
    '<p class="hint" id="accountSync87">'+html(syncDetail85())+'</p>'+
    group60((s?button60('sync85','Sync now','',true)+button60('unlink85','Turn off sync'):'')+button60('link85',s?'Account & conflicts':syncAction87(),'',!s)))+
   box60('<h3>Offline access</h3>'+hint60(trusted86()?'This account can open without signing in when offline. Sign out before sharing this device.':'Require an online sign-in when reopening this account. Allow offline access only on a personal device.')+
    group60(button60('trust86',trusted86()?'Turn off offline access':'Allow offline access')))+
   box60('<h3>Move your practice history</h3>'+hint60('Switching sites? Download a workspace backup from the original site, then restore it here. Review both copies before confirming.')+
    group60(button60('transfer86','Backup & restore')))+
   group60(button60('switch86','Switch account')+button60('signout86','Sign out')+button60('share86','Share site'));
 }
 show85(user?'My account':'Guest workspace',body+group60(foot60()));
}
function leaveAccount86(change){
 if(!person86)return;
 const status=linked85();
 const text=status?.dirty?'Changes are still waiting to sync. They will stay in this browser for your account. Sync before leaving to use them on another device.':'Saved work stays in this browser under your account. Leaving turns off offline access. You can sign back in to resume.';
 const label=change?'Sign out and switch':'Sign out';
 show85(change?'Switch account?':'Sign out?',hint60(text)+hint60('On shared computers, use a separate browser profile for sensitive work. Local data is not encrypted by this app.')+
   group60((status?.dirty?button60('sync85','Sync now','',true):'')+
   (connected85()?button60(change?'exitSwitch86':'exitGoogle86',label):hint60('Reconnect to sign out.'))+button60('account86','Cancel')));
}
function share86(){
 const link=location.origin+appPath101;
 show85('Share VLSI Prep',hint60('Anyone with this link can practise. Your answers and recordings stay out of the link.')+
 '<label>Public site link<input readonly id="shareUrl86" value="'+html(link)+'"></label>'+group60(button60('copySite86','Copy link','',true)+foot60())+'<span id="shareStatus86" role="status"></span>');
}
async function accountAction86(op){
 switch(op){
  case 'account86':return accountPanel86();
  case 'google86':return openGoogle86();
  case 'exitGoogle86':case 'exitSwitch86':return exitGoogle86(op==='exitSwitch86');
  case 'transfer86':{
   closeModal();go('settings');
   $('#backup67')?.scrollIntoView?.({block:'center'});
   $('#backup67 [data-do="import67"]')?.focus({preventScroll:true});
   return;
  }
  case 'switch86':case 'signout86':return leaveAccount86(op==='switch86');
  case 'share86':return share86();
  case 'copySite86':{
   const field=$('#shareUrl86');
   const label=$('#shareStatus86');
   try{await navigator.clipboard.writeText(field.value);label.textContent='Site link copied.'}
   catch{field.select();label.textContent='Link selected. Copy it to share.'}
   return;
  }
  case 'trust86':
   if(!person86)return;
   if(!trusted86()&&offlineUser86)return toast('Reconnect to confirm your account.');
   if(!write86(trustKey86,trusted86()?null:person86.account))return toast('Could not change offline access in this browser.');
   return accountPanel86();
 }
}
if(managed86){
 window.addEventListener('storage',e=>{
  if(locked86&&e.key===sessionKey86&&e.newValue!=='leaving'){window.location.reload();return}
  if(!ready86)return;
  if(e.key===sessionKey86||e.key===null){
   const active=person86?'user:'+person86.account:'guest';
   if(e.newValue==='leaving')lock86();
   else if(e.newValue!==active)reload86();
  }
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)window.location.reload()});
 window.addEventListener('focus',verifyUser86);
 window.addEventListener('online',verifyUser86);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifyUser86()});
}
