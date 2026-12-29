// Local test harness. Load as a deferred script AFTER app.js on a disposable preview.
// Uses a synthetic stream and a separate IDB name. Never requests a physical mic.
(()=>{
 const panel=document.createElement('div');
 panel.style.cssText='position:fixed;bottom:8px;right:8px;z-index:4000;background:#262542;color:white;padding:10px;border-radius:20px;max-width:95%;max-height:40vh;overflow:auto';
 const run=document.createElement('button');
 run.type='button';run.textContent='Test synthetic recording';panel.append(run);document.body.append(panel);
 const print=s=>{const p=document.createElement('div');p.textContent=s;panel.append(p)};
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
 const until=async(query)=>{for(let i=0;i<70;i++){if(query())return;await wait(100)}throw Error('Timeout '+String(query))};
 const need=(s)=>{const e=document.querySelector(s);if(!e)throw Error('Missing '+s);return e};
 const click=s=>need(s).click(),vox=s=>click('[data-vox="'+s+'"]'),act=s=>click('button[data-do="'+s+'"]');
 run.onclick=async()=>{
  run.disabled=true;
  let status='ok',perm,track,ctx;
  try{
   const tempName='qa-voice-'+Date.now();
   const original=indexedDB.open.bind(indexedDB);
   Object.defineProperty(indexedDB,'open',{value:(name,v)=>original(tempName,v)});
   const fake=async()=>{
    if(status==='blocked')throw new DOMException('Denied by test','NotAllowedError');
    if(status==='pending')await new Promise(ok=>{perm=ok});
    if(!ctx)ctx=new AudioContext();
    const dest=ctx.createMediaStreamDestination(),mono=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),samples=mono.getChannelData(0);
    for(let i=0;i<samples.length;i++){
     const sec=i/ctx.sampleRate;
     if(sec<.65||sec>2.5)samples[i]=.18*(Math.random()-.5);
    }
    const src=ctx.createBufferSource();src.buffer=mono;src.connect(dest);src.start();
    track=dest.stream.getAudioTracks()[0];return dest.stream;
   };
   Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:fake}});
   go('mock');act('vStart');act('vCase');
   status='blocked';vox('record');await until(()=>modal.textContent.includes('blocked'));print('Denied mic handled');
   status='pending';vox('record');vox('stop');perm();await until(()=>track?.readyState==='ended');print('Late permission released');
   status='ok';await ctx.resume();vox('record');await until(()=>modal.querySelector('time'));await wait(3260);vox('stop');
   await until(()=>modal.querySelector('audio'));
   if(track.readyState!=='ended')throw Error('Track did not close');
   if(!modal.querySelector('.vox-bars')||!modal.querySelector('[data-vox=gap]'))throw Error('No pause measurement');
   const first=need('audio');first.muted=true;await first.play();await until(()=>first.currentTime>.16);first.pause();
   print('Playback advanced and long pause detected');
   const link=need('.vox-download');
   if(link.href!==first.src||!link.download.endsWith('-take-1.webm')&&!link.download.match(/-take-1\.(ogg|m4a)$/))throw Error('Download does not match selected take');
   if(!need('.vox-keep').textContent.includes('Download this recording to keep it')||modal.querySelector('[data-vox=store]'))throw Error('Missing reminder or outdated store button');
   if((await readStore67()).length)throw Error('Temporary audio entered the library');
   print('Download matches the player and the library is empty');
   // Seed a legacy recording on this isolated test site to check backwards compatibility.
   const oldTake=voice41.take(voicePanel41,0),{blob,seconds,stats,no,title,target,mode,date,created}=oldTake;
   const db=await voice41.openDB();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('takes','readwrite');
    tx.objectStore('takes').add({blob,seconds,stats,no,title,target,mode,date,created});
    tx.oncomplete=resolve;tx.onabort=reject;
   });
   if(typeof checkTransfer70==='function')await checkTransfer70(print);
   vox('record');await until(()=>modal.querySelector('time'));await wait(600);
   act('vDecide');await until(()=>modal.querySelectorAll('[data-vox=take]').length===2);
   if(track.readyState!=='ended')throw Error('Track did not stop on question change');
   if(need('.vox-download').href===link.href)throw Error('Second take has wrong link');
   vox('take');if(need('.vox-download').href!==link.href)throw Error('Could not switch the download back');
   act('vChoose');act('vDecide');act('vChoose');act('vDecide');
   need('.vox-switch');need('audio');need('.vox-download');act('archive85');
   if(personal85().replays[0].turns.some(t=>t.audio)||(await readStore67()).length!==1)throw Error('Saving replay persisted audio');
   print('Compared two takes and saved a text-only replay');
   act('close');vox('library');await until(()=>modal.querySelector('[data-vox=open]'));vox('open');
   const saved=need('audio');if(need('.vox-download').href!==saved.src)throw Error('No download for earlier audio');
   saved.muted=true;await saved.play();await until(()=>saved.currentTime>.15);saved.pause();
   vox('delete');vox('erase');await until(()=>modal.textContent.includes('No recordings'));act('close');
   print('Legacy recording playback, download link and deletion passed');
   act('vStart');act('vCase');vox('record');await until(()=>modal.querySelector('time'));act('close');
   if(track.readyState!=='ended')throw Error('Mic remained active after close');
   // Simulate a local browser recognizer independently of the test device.
   class DeviceSpeechTest{
    get processLocally(){return this.local}
    set processLocally(v){this.local=v}
    static async available(opts){if(!opts.processLocally)throw Error('Non-local request');return 'available'}
    start(input){
     if(!this.local||input!==track)throw Error('Wrong audio source');
     this.onresult({results:[[{transcript:'A clean DRC guarantees LVS because every rule passed.'}]]});
    }
    stop(){this.onend()}
   }
   Object.defineProperty(window,'SpeechRecognition',{value:DeviceSpeechTest,configurable:true});
   act('xMenu');act('xBegin');vox('dictate');await until(()=>modal.querySelector('time'));await wait(650);vox('stop');
   await until(()=>modal.querySelector('[data-caption42]'));
   if(!need('[data-caption42]').value.includes('guarantees'))throw Error('No transcript');
   act('xRespond');if(!modal.innerText.includes('missing via'))throw Error('Answer branch not selected');
   for(let j=1;j<5&&modal.querySelector('[data-do=xSkip]');j++)act('xSkip');
   if(!modal.textContent.includes('coverage points')||!modal.querySelector('.rubric-row51'))throw Error('No rubric');
   act('close');print('Mock recognizer to adaptive interview passed');
   act('voice54');act('xPhrase');vox('record');await until(()=>modal.querySelector('time'));await wait(650);vox('stop');
   await until(()=>modal.querySelector('[data-caption42]'));
   const transcript=need('[data-caption42]');transcript.value='I verified the layer map before physical verification.';
   transcript.dispatchEvent(new Event('input',{bubbles:true}));
   act('xCheckPhrase');if(!modal.innerText.includes('8 / 8'))throw Error('Word alignment');
   act('close');
   print('Manual transcript and word alignment passed');
   voiceHub61();act('mic69');vox('record');await until(()=>modal.querySelector('time'));await wait(860);vox('stop');
   await until(()=>modal.querySelector('audio'));
   if(need('#signal69').textContent!=='Sound detected')throw Error('Device check did not detect audio');
   const sample=need('audio');sample.muted=true;await sample.play();await until(()=>sample.currentTime>.12);
   await until(()=>need('#play69').textContent==='Playback complete');
   act('close');print('Microphone check and playback status passed');
   if(typeof checkPreview70==='function')await checkPreview70(print);
   print('All media tests passed');
  }catch(e){if(modal.open)closeModal();print('Failed · '+e.message+' — '+e.stack?.slice(0,180))}
  finally{if(ctx)await ctx.close()}
 };
})();
