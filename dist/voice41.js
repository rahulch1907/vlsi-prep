'use strict';
// New takes live only in this session. The database still serves recordings
// from earlier versions and restores of older workspaces.
function levels41(samples,hz){
 const width=Math.max(1,Math.round(hz/20)),rms=[],duration=samples.length/hz;
 for(let n=0;n<samples.length;n+=width){
  let energy=0;const stop=Math.min(n+width,samples.length);
  for(let i=n;i<stop;i++)energy+=samples[i]*samples[i];
  rms.push(Math.sqrt(energy/(stop-n)));
 }
 const ordered=rms.slice().sort((a,b)=>a-b),at=p=>ordered[Math.floor((ordered.length-1)*p)]||0;
 const peak=at(.95),threshold=Math.max(.003,Math.min(peak*.3,Math.max(peak*.065,at(.1)*2.4)));
 const bars=Array.from({length:64},(_,i)=>{
  let m=0;for(let j=Math.floor(i*rms.length/64);j<Math.ceil((i+1)*rms.length/64);j++)m=Math.max(m,rms[j]);
  return Math.min(100,Math.round(Math.sqrt(m/Math.max(.01,peak))*86))||0;
 });
 // Ignore isolated spikes. Only count gaps bounded by sustained sound.
 const on=rms.map((x,i)=>x>=threshold&&(rms[i-1]>=threshold||rms[i+1]>=threshold));
 let last=-1,first=-1,active=0;const gaps=[],breaks=[];
 on.forEach((v,i)=>{
  if(!v)return;
  if(first<0)first=i;
  if(last>=0&&i-last-1>=30)gaps.push([(last+1)/20,(i-last-1)/20]);
  else if(last>=0&&i-last-1>=12)breaks.push([(last+1)/20,(i-last-1)/20]);
  last=i;active++;
 });
 const quiet=active<4||peak<.003;
 return {duration,bars,quiet,breaks:quiet?[]:breaks,tail:last<0?0:Math.max(0,duration-(last+1)/20),lead:first<0?0:first/20,gaps:quiet?[]:gaps.sort((a,b)=>b[1]-a[1])};
}
function advice41(a,target=0){
 if(!a)return '';
 if(a.quiet)return 'Very little sound detected. Check playback and try moving closer to the mic.';
 const lines=[];
 if(target>0){
  const d=Math.round(a.duration)-target;
  lines.push(d>0?d+' sec over target. Lead with the result and cut one detail.':'Within the '+target+' sec target.');
 }
 if(a.lead>=2)lines.push('Sound starts after '+a.lead.toFixed(1)+' sec. Try opening with your decision.');
 if(a.gaps.length)lines.push(a.gaps.length+' estimated pause'+(a.gaps.length===1?'':'s')+' of 1.5 sec or more. Listen for a break in your reasoning.');
 if(!lines.length||(!a.gaps.length&&a.lead<2&&a.duration<=target+0.5))lines.push('Replay your opening. Did you give a specific reason for your decision?');
 return lines.join(' ');
}
const voice41=(()=>{
 const slots=new Map(),keys=new WeakMap(),limit=180;
 let serial=0,active=null,reader=null,archive=null,reviewURL=null,liveDB=null;
 const micAvailable=()=>!!(globalThis.navigator?.mediaDevices?.getUserMedia&&globalThis.MediaRecorder);
 const localVoice=()=>globalThis.speechSynthesis?.getVoices?.().find(v=>v.localService&&/^en(-|_|$)/i.test(v.lang));
 function openDB(){
  if(liveDB)return Promise.resolve(liveDB);
  return new Promise((ok,fail)=>{
   const req=indexedDB.open(voiceStore86,2);
   req.onupgradeneeded=()=>{
    const conn=req.result;
    if(!conn.objectStoreNames.contains('takes'))conn.createObjectStore('takes',{keyPath:'id',autoIncrement:true});
    if(!conn.objectStoreNames.contains('recovery'))conn.createObjectStore('recovery');
   };
   req.onerror=req.onblocked=()=>fail(new Error('Storage unavailable'));
   req.onsuccess=()=>{liveDB=req.result;liveDB.onversionchange=()=>{liveDB.close();liveDB=null};ok(liveDB)};
  });
 }
 async function db(op,value){
  const conn=await openDB();
  return new Promise((ok,fail)=>{
   const tx=conn.transaction('takes',op==='delete'?'readwrite':'readonly');
   const store=tx.objectStore('takes'),r=op==='getAll'?store.getAll():store[op](value);
   tx.oncomplete=()=>ok(r.result);tx.onabort=tx.onerror=()=>fail(new Error('Storage unavailable'));
  });
 }
 function key(owner,i){
  let id=keys.get(owner);if(!id)keys.set(owner,id=++serial);
  return id+'-'+i;
 }
 const find=(id)=>document.querySelectorAll('[data-voice="'+id+'"]');
 const btn=(op,t,cls='secondary',extra='')=>'<button type="button" data-vox="'+op+'" class="btn small '+cls+'" '+extra+'>'+t+'</button>';
 const size=t=>fmtTime(Math.max(1,Math.round(t.stats?.duration||t.seconds||0)));
 function nameOf(t){
  const type=t.blob.type.toLowerCase().split(';')[0];
  const extension=({'audio/mp4':'m4a','video/mp4':'m4a','audio/m4a':'m4a','audio/x-m4a':'m4a',
   'audio/ogg':'ogg','audio/opus':'opus','audio/wav':'wav','audio/wave':'wav','audio/x-wav':'wav',
   'audio/mpeg':'mp3','audio/mp3':'mp3','audio/webm':'webm','video/webm':'webm','audio/flac':'flac',
   'audio/aac':'aac','audio/aiff':'aiff','audio/x-aiff':'aiff','audio/3gpp':'3gp'})[type]||'audio';
  const time=new Date(t.created);
  const stamp=[time.getHours(),time.getMinutes(),time.getSeconds()].map(v=>String(v).padStart(2,'0')).join('');
  return 'VLSI-Prep-'+t.date+'-'+stamp+'-take-'+t.no+'.'+extension;
 }
 function downloadLink(t,url){
  return '<a class="btn primary small vox-download" href="'+html(url)+'" download="'+html(nameOf(t))+'" aria-label="Download recording, take '+html(t.no)+'">'+icon('wave',17)+'Download recording</a>';
 }
 function stopReading(){
  if(!reader)return;
  const {slot}=reader;reader=null;
  speechSynthesis.cancel();
  for(const el of find(slot.id)){
   const b=el.querySelector('[data-vox="read"]');
   if(b){b.innerHTML=icon('play',15)+'Hear question';b.setAttribute('aria-pressed','false')}
  }
 }
 function stopSound(){
  for(const a of document.querySelectorAll('audio.vox-audio'))a.pause();
  stopReading();
 }
 function narrate(s){
  const was=reader?.slot===s;stopSound();if(was)return;
  const v=localVoice();if(!v){s.message='No English voice is installed for offline reading. You can still record your answer.';update(s);return}
  const u=new SpeechSynthesisUtterance(s.prompt);u.voice=v;u.lang=v.lang;u.rate=.96;
  reader={slot:s,u};
  const done=()=>{if(reader?.u===u)stopReading()};
  u.onend=done;u.onerror=()=>{if(reader?.u===u){done();s.message='Question audio is unavailable here.';update(s)}};
  speechSynthesis.speak(u);
 }
 function line(t){
  const a=t.stats;
  return '<div class="vox-clip" data-clip="'+t.no+'"><div class="vox-cap"><b>Take '+t.no+' · '+size(t)+'</b>'+
    (t.target?'<span>Target '+fmtTime(t.target)+'</span>':'')+'</div>'+
    (a?'<div class="vox-bars" aria-hidden="true">'+a.bars.map(v=>'<i style="height:'+Math.max(8,v)+'%"></i>').join('')+'</div>':'')+
    '<audio playsinline class="vox-audio" preload="metadata" aria-label="Play take '+t.no+'" controls src="'+t.url+'"></audio>'+
    '<div class="vox-keep">'+downloadLink(t,t.url)+
    '<p class="vox-info">Download this recording to keep it. VLSI Prep won’t save a copy.</p></div>'+
    (a?'<p class="vox-info">'+html(advice41(a,t.target))+'</p>':'')+
    audio54(a)+wordsBox42(t)+
    '<div class="vox-actions">'+(a?.gaps.length?btn('gap','Hear pause at '+fmtTime(a.gaps[0][0]),'vox-link'):'')+
    btn('remove','Discard take','vox-link')+'</div></div>';
 }
 function contents(s,review){
  const on=active?.s===s,recording=on&&active.started,waiting=on&&!recording;
  const items=on?[]:s.takes;
  if(review&&!on&&!items.length&&!s.busy&&!s.message)return '';
  const live=on?'<div class="vox-row"><span class="vox-time"><i></i>'+(waiting?'Allow microphone access':'<time>00:00</time>')+'</span>'+
    (recording?'<meter min="0" max="1" value="0" aria-label="Microphone level"></meter>':'')+
    btn('stop',waiting?'Cancel':'Stop recording','vox-stop')+'</div>'+(active.words?'<p class="v42-live" aria-label="Live dictation"></p>':''):'';
  const controls=review||on||s.busy?'':'<div class="vox-row">'+
    (micAvailable()?btn('record',icon('mic',17)+(items.length?'Record again':'Record answer'),'vox-mic'):'')+
    (micAvailable()&&dictation42.supported()?btn(s.pack?'pack':'dictate',s.pack?'Install English on device':'Record + transcribe','vox-link'):'')+
    (globalThis.speechSynthesis&&globalThis.SpeechSynthesisUtterance?btn('read',icon('play',15)+'Hear question','vox-link','aria-pressed="false"'):'')+
    btn('import','Use audio file','vox-link')+'<input type="file" hidden accept="audio/*,.m4a,.webm" aria-label="Select an audio answer"></div>';
  const hint=!review&&!on&&!s.busy?'<p class="vox-info">'+(!micAvailable()?'Live recording is unavailable here. Use an audio file or type your answer. ':'')+
    (items.length===2?'A new take replaces the oldest one. ':'')+
    'Up to 3 min · '+(dictation42.supported()?'Transcription runs on this device. ':'Type a transcript after recording for wording feedback. ')+(items.length?'':'Download any recording you want to keep.')+'</p>':'';
  return '<div class="vox-panel">'+live+controls+hint+
    '<div class="vox-info vox-msg" role="status">'+html(s.busy?'Preparing playback…':s.message)+'</div>'+
    (items.length>1?'<div class="vox-row vox-switch" role="group" aria-label="Compare takes">'+items.map(t=>btn('take','Take '+t.no+' · '+size(t),'vox-link','data-no="'+t.no+'" aria-pressed="'+(s.pick===t.no)+'"')).join('')+'</div>':'')+
    (items.length?line(items.find(t=>t.no===s.pick)||items.at(-1)):'')+(items.length>1?'<div class="compare48">'+compare48(items)+'</div>':'')+'</div>';
 }
 function update(s){
  if(slots.get(s.id)!==s)return;
  if(s.title?.startsWith("Technical English · ")){const result=document.querySelector("#phrase42");if(result)result.textContent="";}
  for(const el of find(s.id))el.innerHTML=contents(s,el.dataset.review==='1');
  if(s.title==='Microphone check')refresh69(s,active?.s===s);
 }
 function box(owner,i,prompt,target=0,scope='modal',title='Interview'){
  const id=key(owner,i);
  let s=slots.get(id);
  if(!s){
   s={id,scope,prompt,target,title,takes:[],number:0,pick:0,message:'',busy:false,mode:data.mode};
   slots.set(id,s);
  }
  s.prompt=prompt;
  return '<div class="vox" data-voice="'+id+'">'+contents(s,false)+'</div>';
 }
 function replay(owner,i){
  if(!owner)return '';
  const id=key(owner,i),s=slots.get(id);if(!s)return '';
  return '<div class="vox" data-review="1" data-voice="'+id+'">'+contents(s,true)+'</div>';
 }
 function release(r){
  r.words?.stop?.();clearInterval(r.timer);clearTimeout(r.deadline);
  for(const t of r.stream?.getTracks()||[])t.stop();
  if(r.context)r.context.close().catch(()=>{});
 }
 function free(t){if(t.url)URL.revokeObjectURL(t.url)}
 function reset(scope){
  turn();
  for(const [k,s] of slots)if(!scope||s.scope===scope){
   slots.delete(k);s.takes.forEach(free);s.takes.length=0;s.prompt='';
  }
  if(scope!=='page'){archive=null;if(reviewURL)URL.revokeObjectURL(reviewURL);reviewURL=null}
 }
 function turn(){
  for(const s of slots.values())s.ticket=null;
  stopSound();if(active)stop();
 }
 async function decode(blob){
  const C=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
  if(!C)return null;
  const ctx=new C(1,1,16000);
  const audio=await ctx.decodeAudioData(await blob.arrayBuffer());
  if(audio.duration>limit+1)return {tooLong:true};
  return levels41(audio.getChannelData(0),audio.sampleRate);
 }
 async function finish(s,blob,seconds=0,imported=false,d=null,interrupted=false){
  if(slots.get(s.id)!==s)return;
  try{
   if(d?.ready)await d.ready;
   if(slots.get(s.id)!==s)return;
   if(!blob?.size)throw Error('No audio was captured. Check the microphone and try again.');
   let stats=null;
   try{stats=await decode(blob)}catch{}
   if(imported&&!stats)throw Error('This audio file could not be decoded. Try a short WAV, MP3 or M4A file.');
   if(stats?.tooLong&&imported)throw Error('Choose an answer under three minutes.');
   if(slots.get(s.id)!==s)return;
   const t={blob,words:d?.text||'',automatic:!!d?.text,caption:d?.note||(d&&!d.text?'No words recognized. Listen back and type the transcript.':''),url:URL.createObjectURL(blob),seconds,stats:stats?.tooLong?null:stats,no:++s.number,
    title:s.title,target:s.target,mode:s.mode,date:dayKey(),created:Date.now(),imported};
   if(s.takes.length>=2)free(s.takes.shift());
   clearReview54();s.pick=t.no;s.takes.push(t);s.message=interrupted?'Microphone disconnected. Replay the captured audio or record again.':'';
   const check=document.querySelector('#spoken');
   if(check&&document.querySelector('#deepAnswer')&&s.title==='Interview drill'&&check.dispatchEvent){
    check.checked=true;check.dispatchEvent(new Event('input',{bubbles:true}));
   }
  }catch(err){s.message=err.message}
  finally{s.busy=false;update(s)}
 }
 function stop(){
  const r=active;if(!r)return;
  active=null;const s=r.s;
  if(r.started){
   r.seconds=Math.max(0,(Date.now()-r.started)/1000);s.busy=true;
   try{if(r.rec.state!=='inactive')r.rec.stop()}catch{s.busy=false;s.message='Recording stopped unexpectedly. Try another take.'}
  }
  release(r);update(s);
 }
 const failure=err=>({
  NotAllowedError:'Microphone access is blocked. Allow it in site settings, or choose an audio file below.',
  NotFoundError:'No microphone found. Connect one or choose a local audio file.',
  NotReadableError:'Microphone busy. Close other apps using it, then try again.',
  SecurityError:'This browser blocked recording. Open the site directly or use an audio file.'
 })[err?.name]||'Could not record here. Try another browser or choose a local audio file.';
 async function prepare(s,install){
  if(active||s.busy)return;
  const ticket=s.ticket={};s.message=install?'Installing the English language pack…':'Checking local speech support…';update(s);
  if(install){
   const ok=await dictation42.install();
   if(s.ticket!==ticket)return;
   s.pack=!ok;s.message=ok?'Language pack ready. Choose Record + transcribe.':'Language pack unavailable. Record normally and add your own transcript.';update(s);return;
  }
  const status=await dictation42.check();
  if(slots.get(s.id)!==s||s.ticket!==ticket||active||document.hidden||!find(s.id).length)return;
  if(status==='available'){s.message='';start(s,true);return}
  s.pack=status==='downloadable';
  s.message=s.pack?'Your browser needs an English language pack. Select Install English on device to download it.':status==='downloading'?'The language pack is downloading. Try again in a moment.':'On-device speech recognition is unavailable. Record normally and type your transcript.';
  update(s);
 }
 async function start(s,transcribe=false){
  if(s.busy||active||!micAvailable())return;
  stopSound();s.message='';const r=active={s,chunks:[]};update(s);
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
   if(active!==r||slots.get(s.id)!==s){stream.getTracks().forEach(t=>t.stop());return}
   r.stream=stream;
   const mimeType=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(m=>MediaRecorder.isTypeSupported?.(m));
   const rec=r.rec=new MediaRecorder(stream,mimeType?{mimeType}:{});
   rec.ondataavailable=e=>{if(e.data?.size)r.chunks.push(e.data)};
   rec.onstop=()=>{
    if(active===r)stop();
    if(!r.failed)finish(s,new Blob(r.chunks,{type:rec.mimeType||r.chunks[0]?.type||mimeType}),r.seconds,false,r.words,r.interrupted);
    r.chunks=[];
   };
   rec.onerror=()=>{r.failed=true;if(active===r)stop();s.busy=false;s.message='Capture failed. Check the input device and retry.';update(s)};
   for(const track of stream.getAudioTracks())track.addEventListener?.('ended',()=>{
    if(active===r){r.interrupted=true;stop()}
   },{once:true});
   rec.start(1000);r.started=Date.now();if(transcribe)dictation42.listen(r);update(s);
   try{
    const C=globalThis.AudioContext||globalThis.webkitAudioContext;
    r.context=new C();r.meter=r.context.createAnalyser();r.meter.fftSize=1024;
    r.context.createMediaStreamSource(stream).connect(r.meter);r.samples=new Uint8Array(r.meter.fftSize);
   }catch{r.meter=null}
   r.timer=setInterval(()=>{
    const sec=(Date.now()-r.started)/1000;
    if(sec>=limit||!find(s.id).length){if(active===r)stop();return}
    for(const el of find(s.id)){
     const time=el.querySelector('time'),meter=el.querySelector('meter');if(time)time.textContent=fmtTime(sec);
     if(meter&&r.meter){r.meter.getByteTimeDomainData(r.samples);meter.value=Math.min(1,Math.max(...r.samples.map(n=>Math.abs(n-128)))/48)}
     else if(meter)meter.hidden=true;
    }
   },120);
   r.deadline=setTimeout(()=>{if(active===r)stop()},limit*1000);
  }catch(error){if(active===r){active=null;release(r);s.message=failure(error);update(s)}}
 }

 function showShelf(pick=-1,confirm=false){
  const list=archive.filter(x=>x.mode===data.mode),current=list.find(t=>t.id===pick);
  if(reviewURL)URL.revokeObjectURL(reviewURL);reviewURL=null;
  if(current)reviewURL=URL.createObjectURL(current.blob);
  const clip=current?'<section class="vox-panel"><h3>'+html(current.title)+' · Take '+current.no+'</h3>'+
   '<audio playsinline class="vox-audio" controls aria-label="Saved answer" src="'+reviewURL+'"></audio>'+
   '<p class="vox-info">'+html(advice41(current.stats,current.target))+'</p>'+audio54(current.stats)+
   '<div class="vox-actions">'+(confirm?'Delete this recording and its synced copy if linked? '+btn('keep','Cancel','secondary')+btn('erase','Delete recording','vox-stop'):
   downloadLink(current,reviewURL)+btn('delete','Delete','vox-link'))+'</div></section>':'';
  show(modalHead('My recordings')+'<div class="vox-shelf" data-chosen="'+pick+'"><p class="hint">'+html(roles[data.mode])+' · Recordings saved in earlier versions appear here. Download new takes from the player before you leave.</p>'+clip+
   (list.length?list.map(t=>btn('open',icon('play',16)+'<span><b>'+html(t.title)+' · Take '+t.no+'</b><small>'+html(new Date(t.created).toLocaleString())+'</small></span>'+size(t),'vox-file','data-id="'+t.id+'" aria-pressed="'+(pick===t.id)+'"')).join(''):
   '<p class="hint">No recordings from earlier versions for this career.</p>')+'</div>','guide-modal');
 }
 async function library(){
  reset('modal');archive=[];
  const list=archive;
  show(modalHead('My recordings')+'<p class="hint">Opening earlier recordings…</p>');
  try{
   const clips=await db('getAll');if(archive!==list||!modal.open)return;
   archive=clips.reverse();showShelf();
  }catch{
   if(archive===list&&modal.open)show(modalHead('My recordings')+'<p>Local storage is unavailable. Use Download after recording to keep a copy.</p>');
  }
 }
 async function selectClip(op,b){
  if(!archive)return;
  const id=Number(b.closest('.vox-shelf').dataset.chosen);
  if(op==='open')showShelf(+b.dataset.id);
  if(op==='delete'||op==='keep')showShelf(id,op==='delete');
  if(op==='erase'){
   const list=archive;b.disabled=true;
   try{
    await db('delete',id);dirty85(true);
    if(archive===list){archive=list.filter(t=>t.id!==id);showShelf()}
   }catch{b.disabled=false;toast('Could not delete the recording. Please try again.')}
  }
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button[data-vox]');if(!b)return;
  const op=b.dataset.vox;
  if(['record','take','remove','pack','dictate','import'].includes(op))clearReview54();
  if(op==='library'){library();return}
  if(b.closest('.vox-shelf')){selectClip(op,b);return}
  const root=b.closest('[data-voice]'),s=slots.get(root?.dataset.voice);if(!s)return;
  const t=s.takes.find(t=>t.no===s.pick);
  if(op==='record'){s.ticket=null;start(s)}
  if(op==='pack'||op==='dictate')prepare(s,op==='pack');
  if(op==='read'&&!active){
   const was=reader?.slot===s;narrate(s);b.setAttribute('aria-pressed',String(!was&&!!reader));
   b.innerHTML=icon(was?'play':'pause',15)+(was?'Hear question':'Stop reading');
  }
  if(op==='stop'&&active?.s===s)stop();
  if(op==='import')root.querySelector('input[type=file]').click();
  if(op==='take'){s.pick=+b.dataset.no;s.message='';update(s)}
  if(op==='remove'&&t){
   free(t);s.takes=s.takes.filter(a=>a!==t);s.pick=s.takes.at(-1)?.no||0;s.message='';update(s);
  }
  if(op==='gap'){
   const audio=root.querySelector('audio');audio.currentTime=Math.max(0,t.stats.gaps[0][0]-1.2);audio.play().catch(()=>{});
  }
 });
 document.addEventListener('change',e=>{
  const el=e.target;
  if(el.type!=='file'||!el.files?.length)return;
  const s=slots.get(el.closest?.('[data-voice]')?.dataset.voice);if(!s||s.busy||active)return;
  const file=el.files[0];el.value='';
  if(file.size>12*1024*1024){s.message='Choose an audio file under 12 MB.';update(s);return}
  stopSound();s.busy=true;update(s);finish(s,file,0,true);
 });
 document.addEventListener('play',e=>{
  if(!e.target.matches?.('audio.vox-audio'))return;
  if(active){e.target.pause();return}
  stopReading();
  for(const audio of document.querySelectorAll('audio.vox-audio'))if(audio!==e.target)audio.pause();
 },true);
 document.addEventListener('error',e=>{
  if(e.target.matches?.('audio.vox-audio'))toast('Playback unavailable here. Download the recording to listen.');
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)turn()});
 window.addEventListener('pagehide',()=>{turn()});
 function refresh(node){
  for(const el of node.querySelectorAll?.('[data-voice]')||[]){
   const slot=slots.get(el.dataset.voice);
   if(slot&&(slot.busy||el.querySelector('[data-vox="stop"]')))el.innerHTML=contents(slot,el.dataset.review==='1');
  }
 }
 function take(owner,i){
  if(!owner)return null;
  const s=slots.get(key(owner,i));
  return s?.takes.find(t=>t.no===s.pick)||null;
 }
 function ready(owner,i){
  const s=slots.get(key(owner,i));
  if(s&&(active?.s===s||s.busy)){
   if(active?.s===s)stop();
   toast('Check playback and the transcript, then submit your answer.');return false;
  }
  return true;
 }
 document.addEventListener('input',e=>{
  const el=e.target;if(!el.hasAttribute?.('data-caption42'))return;
  const s=slots.get(el.closest('[data-voice]')?.dataset.voice),t=s?.takes.find(t=>t.no===s.pick);
  if(t){
   t.words=el.value.slice(0,4000);t.automatic=false;
   el.parentElement.querySelector('.v42-english').innerHTML=notes48(t);
   const delta=el.closest('[data-voice]').querySelector('.compare48');if(delta){const open=delta.querySelector('details')?.open;delta.innerHTML=compare48(s.takes);if(open)delta.querySelector('details').open=true;}
   const feedback=document.querySelector('#phrase42');if(feedback)feedback.textContent='';
  }
 });
 return {box,replay,turn,reset,refresh,take,ready,openDB,library,downloadLink,get85:id=>db('get',id),libraryButton:()=>btn('library',icon('mic',16)+'My recordings','secondary')};
})();

