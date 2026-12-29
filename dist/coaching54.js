'use strict';
// No audio upload, speaker identification, accent score or guessed word timestamps.
let practice54=null;
const termNotes54=[
 [/\b(?:svrf|s v r f)\b/i,'SVRF','Name the rule operation, the operands and the expected marker.'],
 [/\b(?:pvl|p v l)\b/i,'PVL','State the geometry and expected output before giving the fragment.'],
 [/\b(?:icv|i c v|runset)\b/i,'IC Validator','Say “IC Validator runset” once so the interviewer knows what you mean by RS.'],
 [/\b(?:lvs|l v s)\b/i,'LVS','Name both inputs, then say which comparison failed.'],
 [/\b(?:drc|d r c)\b/i,'DRC','Separate the rule condition from the location of the marker.'],
 [/\b(?:pex|p e x)\b/i,'PEX','Name the parasitic quantity and its effect on the measured circuit.'],
 [/\b(?:vth|vt|threshold)\b/i,'Threshold voltage','State the extraction convention and the terminal biases.'],
 [/\b(?:gm|transconductance)\b/i,'Transconductance','Say “change in drain current per change in gate voltage” and name the fixed biases.'],
 [/\b(?:pvt|p v t)\b/i,'PVT','Say “process, voltage and temperature” before the corner label.'],
 [/\b(?:gds|datatype|data type)\b/i,'Layer mapping','Read a pair such as 17/5 as “layer seventeen, datatype five”.'],
 [/\b(?:ac analysis|phase margin|unity gain)\b/i,'AC response','Distinguish frequency in hertz, gain in decibels and phase in degrees.'],
 [/\b(?:pdk|p d k)\b/i,'PDK','Expand “process design kit” once, then name the file or tool in your example.']
];
function gaps54(stats){
 if(!stats||stats.quiet)return [];
 return [...(stats.gaps||[]),...(stats.breaks||[])].sort((a,b)=>a[0]-b[0]);
}
function audio54(stats){
 if(!stats||stats.quiet||!stats.duration)return '';
 const gaps=gaps54(stats),total=gaps.reduce((a,b)=>a+b[1],0);
 const labels=['Opening','Middle','Closing'];
 const slices=Array.from({length:3},(_,i)=>{
  const a=stats.duration*i/3,b=stats.duration*(i+1)/3;
  return gaps.reduce((sum,[time,len])=>sum+Math.max(0,Math.min(b,time+len)-Math.max(a,time)),0);
 });
 const peak=slices.indexOf(Math.max(...slices));
 const title=total?'Replay pauses · '+total.toFixed(1)+' s of quiet':'Recording timing';
 const lead=stats.lead||0;
 const suggestion=lead>=2?'Start with your result, then give the reason. Rehearse the first sentence once before recording.':
  total>=1.5?['Listen to the opening. Try stating the decision before the background.','Listen to the middle. Separate the mechanism from the test with one deliberate pause.','Listen to the ending. Close with a result or a decision, then stop.'][peak]:
  'Listen for a clear break between the conclusion and the evidence.';
 return fold(title,'<div class="timing54"><p class="hint">First sound at '+lead.toFixed(1)+' s'+(stats.tail!=null?' · '+stats.tail.toFixed(1)+' s of quiet at the end':'')+'. '+suggestion+'</p>'+
 (gaps.length?'<div class="v42-readout">'+slices.map((s,i)=>'<span>'+labels[i]+' · '+s.toFixed(1)+' s</span>').join('')+'</div>'+
 '<div class="actions">'+gaps.slice().sort((a,b)=>b[1]-a[1]).slice(0,6).sort((a,b)=>a[0]-b[0]).map(([time,len])=>action('listen54',icon('play',14)+fmtTime(Math.floor(time))+' · '+len.toFixed(1)+' s','btn secondary small',time,'aria-label="Replay pause at '+time.toFixed(1)+' seconds"')).join('')+'</div>':'')+
 '<p class="hint">Times are estimated from the sound level. '+(stats.breaks?'Breaks of 0.6 seconds or more are included.':'This recording includes long pauses of at least 1.5 seconds.')+' A pause may be intentional.</p></div>');
}
function audition54(el){
 const a=el.closest('.vox-clip,.vox-shelf')?.querySelector('audio');
 if(!a)return;
 for(const node of document.querySelectorAll('audio.vox-audio'))if(a!==node)node.pause();
 try{a.currentTime=Math.max(0,Number(el.dataset.v)-1.2);a.play().catch(()=>toast('Use the audio controls to play this take.'))}
 catch{toast('Open the recording and try again.')}
}
function speech54(text){
 const v=String(text||'').trim(),phrases=v.split(/(?<=[.?!])\s+|\n+/).filter(Boolean);
 const split=phrases.map((s,i)=>({s,i,n:english42(s).words,marks:english42(s)}));
 const long=split.find(t=>t.n>26);
 const repairs=split.filter(t=>t.marks.fillers||t.marks.repeats||t.n>26||/\b(?:i mean|let me start again|what i meant|sorry|how to say|actually actually)\b/i.test(t.s));
 const cues=termNotes54.filter(([pattern])=>pattern.test(v));
 const weakStart=/^(?:um+|uh+|well\b|actually\b|basically\b|so basically|let me think|you know)/i.test(v);
 const amount=v.match(/[+-]?\d+(?:\.\d+)?\s*(?:[mµunp]?[VA]|[kM]?Ω|[kMG]?Hz|[pnµum]s|dB|nm|µm|%)(?!\w)/)?.[0];
 const language=[];
 for(const [re,tip] of [
  [/\bi have did\b/i,'Use “I did” for completed work or “I have done” for experience.'],
  [/\bi am (?:working|doing|learning)\b.{0,65}\bsince\b/i,'For work that continues today, try “I have been working on this since …”.'],
  [/\b(?:i|we) (?:done|seen|written|ran into an errors?)\b/i,'Check the past tense. Try “I completed the check”, “I saw the error” or “I wrote the parser”.'],
  [/\b(?:we|the team)\b/i,'If this is a project answer, distinguish your own task from the team result.'],
  [/\b(?:very good|works fine|everything worked|correct output|it worked|it was fine)\b/i,'Replace a general success claim with the expected output and the observed result.'],
  [/\b(?:thing|stuff|something|somehow)\b/i,'Replace the vague noun with the exact signal, file, net or rule.']
 ]){if(re.test(v)&&(!re.source.includes('the team')||!/\b(?:I|my)\b/i.test(v)))language.push(tip)}
 return {repairs,cues,amount,language,weakStart,long};
}
function coach54(v,stats,seconds=0,target=0){
 if(!v?.trim())return '';
 const {repairs,cues,amount,language,weakStart,long}=speech54(v),x=delivery48(v,stats,seconds,target);
 const focus=weakStart?'Begin with the decision. Drop the introductory filler.':long?'Split sentence '+(long.i+1)+' after the result. Give the reason in a second sentence.':language[0]||
 (x.wpm>180?'Slow down at the measurement and unit. Leave the result audible.':x.outline.find(row=>!row[1])?.[2]||'Repeat the answer in fewer words while keeping the test and its result.');
 const flagged=repairs.slice(0,4).map(t=>'<li>Sentence '+(t.i+1)+' · '+html(t.s.slice(0,200))+(t.s.length>200?'…':'')+'<br><span class="hint">'+(t.n>26?'Split at a change of idea.':t.marks.repeats?'Remove the repeated word.':t.marks.fillers?'Pause silently instead of using the filler.':'Restart with the corrected statement.')+'</span></li>').join('');
 return '<section class="focus54"><b>Next take</b><p>'+html(focus)+'</p>'+
 (flagged?fold('Sentences to rehearse · '+repairs.length,'<ol class="v42-list">'+flagged+'</ol>'):'')+
 (cues.length||amount||language.length?fold('Technical English','<ul class="v42-list">'+
 cues.slice(0,4).map(([,name,tip])=>'<li><b>'+name+'</b> · '+tip+'</li>').join('')+
 (amount?'<li>Read “'+html(amount)+'” with its full unit. Say whether it is an input, a change or a result.</li>':'')+
 language.slice(0,3).map(y=>'<li>'+html(y)+'</li>').join('')+'</ul>'):'')+'</section>';
}
function delta54(a,b){
 if(!a?.words?.trim()||!b?.words?.trim()||!english42(a.words).words||!english42(b.words).words)return '';
 const record=t=>delivery48(t.words,t.stats,t.seconds,t.target);
 const x=record(a),y=record(b);
 const dropped=x.outline.filter((item,i)=>item[1]&&!y.outline[i][1]).map(row=>row[0].toLowerCase());
 const lost=termNotes54.filter(([test])=>test.test(a.words)&&!test.test(b.words)).map(([,title])=>title);
 const rates=[x,y].map(z=>(100*z.fillers/z.words).toFixed(1));
 return '<p class="hint">Fillers per 100 words · '+rates[0]+' → '+rates[1]+'. '+
 html(dropped.length?'Check for lost structure cues · '+dropped.join(', ')+'. ':'')+
 html(lost.length?'The second transcript leaves out '+lost.join(', ')+'. Check whether you still need this detail.':'Keep the test and outcome when shortening your response.')+'</p>';
}
function open54(id=''){
 if(practice54&&!voice41.ready(practice54,0)||repeat42&&!voice41.ready(repeat42,repeat42.i))return;
 const s=snapshot49(),q=byId(id)||queue49(s,1)[0]||s.rows[0];
 if(!q||q.mode!==data.mode)return;
 voice41.reset('modal');repeat42=null;
 const state=practice54={q},k=s.rows.indexOf(q),next=s.rows[(k+1)%s.rows.length];
 show(modalHead('Voice coaching')+'<div class="v41-prompt"><div class="desk-top"><span class="tag mint">'+html(q.sub)+'</span><small>'+roles[data.mode]+' · 60 sec target</small></div>'+
 '<h2 class="prompt">'+html(q.q)+'</h2><p>Give your answer, explain why and finish with a check. Record twice to compare the two takes.</p>'+
 voice41.box(state,0,q.q,60,'modal','Voice coaching · '+q.sub)+
 '<p class="hint">Use the selected recording’s transcript or type a rehearsal below. Download your recording before changing questions. This practice does not change readiness.</p>'+
 '<label class="draft54">Rehearsal text<textarea rows="4" maxlength="4000" autocomplete="off" id="draft54" placeholder="Try your spoken answer in writing."></textarea></label>'+
 '<div class="actions">'+action('review54','Review answer','btn primary small')+action('voice54','Next question','btn secondary small',next?.id)+action('xPhrase','Pronunciation practice','btn secondary small',0)+'</div>'+
 '<section id="result54" aria-live="polite"></section></div>','guide-modal');
}
function critique54(){
 const s=practice54;if(!s||!voice41.ready(s,0))return;
 const t=voice41.take(s,0),spoken=t?.words?.trim(),v=spoken||$('#draft54')?.value?.trim();
 if(!v)return toast('Add a transcript or type the words you want to rehearse.');
 const q=s.q,r=reviewText42(v,q.a,q.q,q.mode,q.t===5);
 const out=$('#result54');
 out.innerHTML='<h3>'+html(spoken?'Selected transcript · Take '+t.no:'Written rehearsal')+'</h3>'+coach54(v,spoken?t.stats:null,spoken?t.seconds:0,60)+
 (spoken?'':englishView42(v,0))+wording48(v,spoken?t.stats:null,spoken?t.seconds:0,60)+view51(r)+fold('Reference answer','<p>'+html(q.a)+'</p>');
 out.scrollIntoView?.({block:'nearest'});
}
function clearReview54(){
 const result=$('#result54');if(result)result.innerHTML='';
}
document.addEventListener('input',e=>{if(e.target.id==='draft54'||e.target.hasAttribute?.('data-caption42'))clearReview54()});

