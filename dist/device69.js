'use strict';
// Use the interview recorder itself. No separate permission prompt on open.
function device69(){
 voice41.reset('modal');
 const owner={},prompt='I checked the layout against the schematic and traced the first mismatch.';
 const can=!!(globalThis.navigator?.mediaDevices?.getUserMedia&&globalThis.MediaRecorder);
 show(modalHead('Microphone check')+'<div class="v41-prompt probe69">'+
 '<p>Record the sentence below, stop, then press play to hear your answer. This check has no effect on your scores.</p>'+
 box60('<b>'+prompt+'</b>')+
 '<div role="status" class="checks69"><p><b>Input</b><span id="capture69">'+(can?'Ready to test':'Live capture unavailable')+'</span></p>'+
 '<p><b>Sound</b><span id="signal69">Waiting for audio</span></p><p><b>Playback</b><span id="play69">Waiting for a take</span></p></div>'+
 voice41.box(owner,0,prompt,0,'modal','Microphone check')+
 '<p class="hint">For a phone interview, check the input and speaker with your usual headphones. Closing this check clears your takes.</p>'+
 group60(button60('vStart','Voice interview','',true)+foot60())+'</div>','guide-modal');
}
function refresh69(s,running){
 const target=$('#capture69');if(!target)return;
 const take=s.takes.find(t=>t.no===s.pick);
 target.textContent=running?'Checking microphone…':s.busy?'Processing…':take?take.imported?'Imported file · mic untested':'Microphone captured audio':s.message?'Check input options':'Ready to test';
 $('#signal69').textContent=running?'Speak now':!take?'Waiting for audio':!take.stats?'Check by listening':take.stats.quiet?'Very quiet · try again':'Sound detected';
 $('#play69').textContent=!running&&take?'Press play to check':'Waiting for a take';
}
document.addEventListener('timeupdate',e=>{
 if(e.target.currentTime>0&&!e.target.paused&&e.target.closest?.('.probe69')&&$('#play69'))$('#play69').textContent='Playing · listen for clarity';
},true);
document.addEventListener('ended',e=>{
 if(e.target.closest?.('.probe69')&&$('#play69'))$('#play69').textContent='Playback complete';
},true);
document.addEventListener('error',e=>{
 if(e.target.closest?.('.probe69')&&$('#play69'))$('#play69').textContent='Try another audio format';
},true);
