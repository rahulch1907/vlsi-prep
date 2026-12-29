'use strict';
// Optional device dictation. Never start recognition unless the implementation
// explicitly supports local processing. The plain record button stays independent.
const dictation42=(()=>{
 const Engine=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 const config={langs:['en-US'],processLocally:true};
 function supported(){const C=Engine();return !!(C&&C.prototype&&'processLocally' in C.prototype)}
 async function check(){
  const C=Engine();
  if(!supported())return 'unavailable';
  try{return typeof C.available==='function'?await C.available(config):'available'}catch{return 'unavailable'}
 }
 async function install(){try{return await Engine().install(config)}catch{return false}}
 function listen(r){
  const C=Engine(),d=r.words={text:'',note:'',done:false};
  if(!supported()){d.note='Use a typed transcript on this device.';return}
  try{
   const recog=new C();
   recog.processLocally=true;
   if(recog.processLocally!==true)throw Error('No local dictation');
   recog.lang=config.langs[0];recog.continuous=true;recog.interimResults=true;
   let settle;
   d.ready=new Promise(resolve=>{settle=resolve});
   const end=()=>{if(!d.done){d.done=true;settle()}};
   recog.onresult=e=>{
    if(d.done)return;
    d.text=Array.from(e.results,x=>x[0].transcript.trim()).join(' ').trim().slice(0,4000);
    const el=document.querySelector('[data-voice="'+r.s.id+'"] .v42-live');
    if(el)el.textContent=d.text.slice(-170);
   };
   recog.onend=()=>{if(!d.stopped)d.note='Dictation ended early. Check the words against playback.';end()};
   recog.onerror=()=>{d.note='Dictation was interrupted. Check or type the transcript.';end()};
   d.stop=()=>{
    if(d.done)return;
    d.stopped=true;try{recog.stop()}catch{end()}
    setTimeout(()=>{if(!d.done){try{recog.abort()}catch{}end()}},1200);
   };
   recog.start(r.stream.getAudioTracks()[0]);
  }catch{
   d.done=true;d.ready=null;d.note='Local dictation could not start. Add the words manually.';
  }
 }
 return {supported,check,install,listen};
})();
function english42(text,secs=0){
 const words=text.trim().match(/[a-z0-9]+(?:[’'.-][a-z0-9]+)*/gi)||[];
 const fillers=(text.match(/\b(?:um+|uh+|erm+|basically|you know|sort of|kind of)\b/gi)||[]).length;
 const repeats=(text.match(/\b([a-z]+)\s+\1\b/gi)||[]).length;
 const wpm=secs>=5&&words.length>=5?Math.round(words.length*60/secs):0;
 const edits=[];
 const rules=[
  [/\bI (?:has|have) (?:wrote|ran|took|did)\b/i,'Use “I wrote” or “I have written”. For a completed test, say “I ran the test”.'],
  [/\bI (?:has|is|are)\b/i,'Check subject agreement. Use “I have” or “I am”.'],
  [/\b(?:it|the (?:script|tool|report|layout|deck|job)) (?:do not|don['’]t|have|are)\b/i,'Use a singular verb for one script, tool or report. For example, “The script has two checks.”'],
  [/\b(?:results|checks|errors|devices|nets) (?:is|was|has)\b/i,'Use a plural verb with that plural noun. Try “The results were consistent.”'],
  [/\b(?:did|didn['’]t|did not) (?:ran|found|went|got|worked|checked|tested|verified)\b/i,'After “did”, use the base verb. Try “I did not find a mismatch.”'],
  [/\b(?:many|several|two|three|four|five|[2-9]) (?:issue|device|violation|error|job|marker|file|net)\b/i,'Check the plural after a count. For example, “three violations”.'],
  [/\b(?:more better|most best)\b/i,'Use “better” or “best” without another modifier.'],
  [/\bdiscuss(?:ed|ing)? about\b/i,'Say “I discussed the result” or “I talked about the result”.'],
  [/\bwas able to successfully\b/i,'Lead with the action. “I isolated the first mismatch” is easier to follow.']
 ];
 for(const [re,note] of rules){
  const match=text.match(re);if(match)edits.push('“'+match[0]+'” · '+note);
 }
 if(fillers)edits.push('Try a silent beat in place of “'+text.match(/\b(?:um+|uh+|erm+|basically|you know|sort of|kind of)\b/i)[0]+'”.');
 if(repeats)edits.push('You repeated “'+text.match(/\b([a-z]+)\s+\1\b/i)[0]+'”. Replay that transition.');
 if(wpm>180)edits.push('Try a slower second take. Leave space after each measurement.');
 if(wpm&&wpm<85)edits.push('Check for a long start or pause. Rehearse one sentence per point.');
 if(text.split(/[.!?]/).some(s=>s.trim().split(/\s+/).length>28))edits.push('Try splitting your longest thought into a decision and a reason.');
 return {words:words.length,wpm,fillers,repeats,edits};
}
function englishView42(text,seconds){
 const r=english42(text,seconds);
 if(!r.words)return '<p class="v42-muted">Enter the words you spoke for a pace estimate and wording checks. Audio downloads do not include transcripts.</p>';
 return '<div class="v42-readout">'+[r.words+' words',r.wpm?'~'+r.wpm+' wpm':'',r.fillers+' filler'+(r.fillers===1?'':'s'),r.repeats+' repetition'+(r.repeats===1?'':'s')].filter(Boolean).map(t=>'<span>'+t+'</span>').join('')+'</div>'+
 (r.edits.length?'<ul class="v42-list">'+r.edits.slice(0,4).map(t=>'<li>'+html(t)+'</li>').join('')+'</ul>':'<p class="v42-muted">No common wording flags detected. Listen for a clear opening and a specific result.</p>');
}
function wordsBox42(t){
 const text=t.words||'';
 return '<details class="v42-transcript" '+(text||t.caption?'open':'')+'><summary>'+(text?'Check transcript & fluency':'Add transcript & check fluency')+'</summary>'+
 (t.caption?'<p class="v42-muted">'+html(t.caption)+'</p>':'')+
 '<textarea maxlength="4000" rows="3" data-caption42 aria-label="Spoken transcript" autocomplete="off" spellcheck="false" placeholder="Type or correct the words you spoke">'+html(text)+'</textarea>'+
 '<div class="v42-english">'+notes48(t)+'</div></details>';
}
const phrases42=[
 ['Verification','veh-ri-fi-KAY-shun','I verified the layer map before physical verification.'],
 ['Schematic','ski-MAT-ik','The extracted circuit matches the schematic.'],
 ['Hierarchy','HY-uh-rar-kee','The error appears at the top of the hierarchy.'],
 ['Parasitic','pair-uh-SIT-ik','We measured parasitic capacitance on the output net.'],
 ['Threshold','THRESH-hold','The threshold voltage changed at this corner.'],
 ['Enclosure','en-KLOH-zhur','The via enclosure meets the minimum rule.'],
 ['Regression','ri-GRESH-un','The regression caught a missing connection.'],
 ['Redundancy','ri-DUN-dun-see','We checked via redundancy near the boundary.'],
 ['Connectivity','kon-ek-TIV-uh-tee','Connectivity changed after the layout edit.'],
 ['Qualification','kwol-uh-fi-KAY-shun','The qualification report includes both controls.'],
 ['Discrepancy','dis-KREP-un-see','I isolated the discrepancy in a smaller cell.'],
 ['Reproducible','ree-pruh-DOO-suh-bul','The issue is reproducible with the same inputs.'],
 ['Extraction','ik-STRAK-shun','Extraction split one net into two disconnected islands.'],
 ['Capacitance','kuh-PASS-ih-tuhns','The extra capacitance reduced the bandwidth.'],
 ['Transconductance','trans-kun-DUK-tuhns','I measured transconductance at a fixed drain voltage.'],
 ['Depletion','di-PLEE-shun','Reverse bias widens the depletion region.'],
 ['Inversion','in-VUR-zhun','The channel is in strong inversion.'],
 ['Oscillation','os-uh-LAY-shun','I checked for oscillation at the highest load.'],
 ['Convergence','kun-VUR-juhns','I checked convergence by reducing the maximum time step.'],
 ['Differential','dif-uh-REN-shul','Both branches see opposite differential signals.'],
 ['Mismatch','mis-MATCH','I traced the mismatch to the source netlist.'],
 ['Polarity','poh-LAIR-uh-tee','The current polarity follows the reference direction.'],
 ['Attenuation','uh-ten-yoo-AY-shun','The filter increases attenuation above the corner frequency.'],
 ['Simulation','sim-yuh-LAY-shun','I compared the simulation against a measured waveform.']
];
function wordMatch42(target,heard){
 const words=s=>s.toLowerCase().match(/[a-z0-9]+/g)||[];
 const a=words(target),b=words(heard).slice(0,250);
 const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)d[i][j]=a[i]===b[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1]);
 const hits=[];let i=0,j=0;
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){hits.push(i++);j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++;
 }
 return {a,b,hits};
}
let repeat42=null;
function repeatPage42(i=0){
 voice41.reset('modal');repeat42={i};
 const [word,sounds,line]=phrases42[i];
 show(modalHead('Pronunciation practice')+'<div class="v41-prompt"><div class="desk-top"><span class="tag purple">Technical English</span><small>'+(i+1)+' / '+phrases42.length+'</small></div>'+
 '<h2>'+word+' <span class="v42-muted">'+sounds+'</span></h2><p>'+line+'</p>'+
 '<p class="v42-muted">Listen to the example, then repeat it. Capitals mark the stressed syllable. Use local dictation if available, or transcribe your recording by ear.</p>'+
 voice41.box(repeat42,i,line,0,'modal','Technical English · '+word)+
 '<div class="actions">'+action('xCheckPhrase','Compare words','btn primary small')+action('xPhrase','Next phrase','btn secondary small',(i+1)%phrases42.length)+action('voice54','Voice coaching','btn secondary small')+'</div>'+
 '<div id="phrase42" role="status"></div><p class="v42-muted">Word matching can flag a term to replay. Recognition mistakes are possible. Accent and phonemes are not scored. Download your recording before changing phrases.</p></div>','guide-modal');
}
function compareWords42(){
 const s=repeat42,t=voice41.take(s,s.i),out=$('#phrase42');
 if(!voice41.ready(s,s.i))return;
 if(!t?.words?.trim()){out.textContent='Record or import a take and add its transcript before comparing.';return}
 const [word,,target]=phrases42[s.i],{a,hits,b}=wordMatch42(target,t.words);
 const matched=hits.includes(a.indexOf(word.toLowerCase()));
 out.innerHTML='<div class="v42-block"><b>'+hits.length+' / '+a.length+' target words in order · '+(t.automatic?'Local recognition':'Edited or typed text')+'</b>'+
 '<p class="v42-terms">'+a.map((w,i)=>'<span class="'+(hits.includes(i)?'hit':'miss')+'">'+html(w)+'</span>').join(' ')+'</p>'+
 '<p>'+(matched?'“'+word+'” matched. Try the full line at a comfortable pace.':'Replay “'+word+'” in context. Stress the capitalized syllable and compare the next take.')+
 (b.length>hits.length?' The transcript also has '+(b.length-hits.length)+' extra or substituted word(s).':'')+'</p></div>';
}
