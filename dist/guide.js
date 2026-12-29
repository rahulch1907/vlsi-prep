// Reuse the existing stable question records. Supporting examples are scoped to their specialty.
const subjectNotes=specialty.map((group,t)=>{
 const offset=specialty.slice(0,t).flat().length;
 return new Map(group.map((sub,i)=>[sub,practiceData.guides[offset+i]]));
});
const spokenExamples={
 '0-1-1':"I’d start with the layout, the intended circuit and the approved LVS deck for this process. I’d check the two top cells and run options before comparing anything. The extractor builds devices and nets from the layout. I’d compare that result with the source, then trace the first unmatched connection back to geometry. For example, both inverter gates might be tied together but disconnected from the input. I’d confirm the repair with a fresh comparison and a geometry check.",
 'b0-4-0-0':"I’d read the file once in order. For each valid failure I’d split the line at most twice so the full reason stays together. Then I’d use setdefault on a dictionary keyed by cell. A second failure for that cell leaves the original reason intact. I’d test two reasons for INV and one for NOR, and keep malformed records separate.",
 'b0-0-0-0':"Placing a transistor tells me the editor found the component. The simulator still needs to find the matching model or subcircuit. I’d read the instance in the generated netlist, then look at the actual model section loaded by the run. A single-transistor test would help separate a setup problem from the rest of the design.",
 'b1-1-17-2':"I’d highlight both drain islands, then walk from each drain toward the intended join. At the first layer transition I’d inspect the metal, cut and landing in the streamed data. If the cut is there, I’d check the layer mapping and connectivity rule with a known-good transition. Then I’d repeat extraction and confirm that both drains reach the same output.",
 'b1-4-0-2':"I’d enumerate the input stream from one and save the source line alongside the first cause for each cell. I’d include the run and file identity so another engineer can reproduce the finding. To check it, I’d insert a header and a duplicate failure. The recorded position should move with the header and still point to the first failure.",
 'b2-1-17-3':"I’d run a known connected via chain and a deliberately broken copy through the same stream map, deck and options. I’d inspect raw cut shapes as well as the extracted connectivity. A failed positive control points me toward the setup. If both controls behave as expected, I’d compare the inverter transition with the passing example before deciding which owner should act.",
 'b2-0-3-3':"I’d align the input state, supply, process and temperature with the characterization setup. Then I’d check whether the library number is state specific or an aggregate. I’d measure settled supply current on the matching transistor netlist and convert it to the same units and power convention. A discrepancy only matters after those definitions agree.",
 'b3-5-100-4':"I’d identify the layouts affected by each interpretation and ask the rule owner for a written decision. I’d set a deadline based on how much rework and verification each outcome requires. If mandatory approval cannot be secured inside that window, I’d revise the milestone, identify the impacted teams and give them a new decision date.",
 'b3-1-17-4':"I’d want a rerun on the exact revision being integrated. Both drains must reach the intended output, and the comparison and affected geometry checks must pass. Before lifting the hold I’d ask whether the issue was local or shared through a generator or deck. A shared cause expands the regression scope and needs a named owner."
};
const lvsStory=[
 ['Set up the run','I’d first freeze the layout and source revisions, confirm the intended top cells, select the qualified deck for the process option and record any hierarchy or black-box settings. If the source is stale, a correct layout could look wrong.'],
 ['Trace the first difference','I’d check that extraction recognized the expected devices before interpreting the comparison. Take an inverter with two recognized transistors. The source has both gates on IN, but the extracted netlist puts them on G_FLOAT and gives IN no loads. OUT and the supplies still match. That makes a split input a better starting hypothesis than two unrelated device failures.'],
 ['Test the hypothesis','I’d highlight both islands and inspect the streamed metal and cut layers at the intended crossing. If a via is visible in the editor but absent in the stream, I’d check the export map. If it is present in the stream, I’d test recognition on a known connected via chain using the same options.'],
 ['Close the issue','After a controlled fix I’d rerun DRC and LVS, confirm the gates reconnect to IN and check that OUT and the supplies did not change. I’d keep the broken example as a negative test. A successful tool exit alone would not tell me that the circuit matched.']
];
function guideContent(q){if(q.personal85)return ownGuide85(q);if(q.sp75)return guide75(q);return enrich46(q,q.sc43?guide43(q):deeperGuide(q,initialGuide(q)));}
function initialGuide(q){
 if(q.kit)return kitGuide(q);
 if(q.deck)return deckGuide(q);
 const note=subjectNotes[q.t].get(q.sub);
 const [p,a,push,defence,proof]=cases[q.id],direct=(q.key?q.key+'. ':'')+q.a;
 const first=spokenAction(direct),test=spokenAction(proof);
 const spoken=spokenExamples[q.id]||[first,test].join(' ');
 const long=q.id==='0-1-1'?lvsStory:[
  ['0–30 sec · State your position',(q.c?q.c.story+' ':'')+first],
  ['30–60 sec · '+p,spokenAction(a)+' '+note.limit],
  ['60–90 sec · '+push,spokenAction(defence)+' '+note.trade],
  ['90–120 sec · Close with evidence',test+' '+note.senior]
 ];
 const extension=q.c?relatedPairs(q).slice(2).map(([prompt,reply])=>[prompt,reply]):[];
 return [
  ['Spoken answer',[[q.t===5?'Practice wording · Adapt to your own experience':'30-second target · Suggested wording',spoken],['What the interviewer expects',criteria(q)],[spokenExamples[q.id]?'Evidence to have ready':'Related example · '+q.sub,spokenExamples[q.id]?proof:note.example]]],
  ['2-minute answer',long],
  ['Technical detail', [['Direct answer',direct],['Practical implementation · '+p,a],['Changed condition · '+push,defence],['Verification',proof],...extension,['Common trap · '+trap(q)[0],trap(q)[1]]]],
  ['Field example',[['Related example · '+q.sub,note.example],['Edge case',note.limit],['Alternative and trade-off',note.trade],['Senior perspective',note.senior],['Red flag',note.redFlag]]],
  ['8 follow-ups',angles(q).map(x=>[(x.context?x.context+' ':'')+x.p,x.a])]
 ];
}
const guideBlocks=parts=>parts.map(([title,body,refs])=>'<section class="guide-block"><h3>'+html(title)+'</h3><p>'+html(body)+'</p>'+links46(refs)+'</section>').join('');
function answerGuide(q){
 return '<details class="answer-depth"><summary>Detailed answer · 2 min and follow-ups</summary>'+
 guideContent(q).map(([title,parts])=>'<details><summary>'+title+'</summary>'+guideBlocks(parts)+'</details>').join('')+'</details>';
}
const guideButton=(q,label='Guide')=>action('guide',icon('book',16)+label,'btn secondary small read-guide',q.id,'aria-label="Answer guide · '+html(q.q)+'"');
function relatedDesk(q){
 if(q.sp75)return button60('case75','Practise this case',q.c.i);
 if(q.sc43)return action('scMenu','Practice scenarios','btn secondary small');
 if(q.kit)return action('bankRelated','More '+html(q.sub),'btn secondary small',q.sub);
 if(q.deck)return action('codeOpen',(!libraryView&&codeBands.get(q.deck.t.index)!==data.mode?'Practice code · Shared library':q.deck.origin?'Related exercise':'Practice code'),'btn secondary small',q.deck.t.index);
 const index=caseTrack().find(i=>incidents[i].sub===q.sub&&!(q.t===4&&i>11))??-1;
 if(q.t===4){
  const task=focusCode().find(c=>c.lang===q.sub)?.index??-1;
  return task<0?action('go','Coding desk','btn secondary small','code'):action('codeOpen','Try '+q.sub,'btn secondary small',task);
 }
 if(q.t===5)return action('go','Resume defense','btn secondary small','defense');
 return index<0?'':action('caseOpen','Debug '+html(q.sub),'btn secondary small',index);
}
function displayGuide(id,tab=0){
 if(byId(id)?.personal85)return notebook85(id);
 const q=byId(id),group=guideContent(q);
 markSeen(q);
 show('<div class="modal-head"><h2 id="modalTitle">Answer guide</h2>'+marked(q)+ib('close','close','Close')+'</div>'+
 '<div class="actions"><span class="tag '+topicIcons[q.t][1]+'">'+html(q.sub)+'</span><span class="desk-caption">'+html(roles[q.mode])+'</span></div>'+
 '<h2 class="guide-title">'+html(q.q)+'</h2>'+
 optionStrip('guideTab',group.map(([title],i)=>[id+'|'+i,title]),id+'|'+tab,'Guide sections')+
 '<div class="guide-body">'+(tab===1&&id!=='0-1-1'?'<p class="hint">Use these timed prompts to build your own answer. Explain each step in your own words.</p>':'')+(tab===4?group[tab][1].map(([p,a])=>'<details class="fold"><summary>'+html(p)+'</summary><p>'+html(a)+'</p></details>').join(''):guideBlocks(group[tab][1]))+'</div>'+
 inlineWork85(q)+'<div class="actions guide-foot">'+(tab<2?action('rehearse',icon('clock',16)+'Rehearse · '+(tab?'2 min':'30 sec'),'btn primary small',id+'|'+tab):'')+action('long47','Adaptive interview','btn secondary small',id)+(!q.key?action('voice54','Voice coaching','btn secondary small',id):'')+drillButton(q,true)+diveButton(q)+relatedDesk(q)+'</div>','guide-modal');
 modal.querySelector('.desk-strip [aria-pressed=true]')?.focus({preventScroll:true});
}

function spokenAction(line){
 // Keep acronyms, statements and existing first-person descriptions intact.
 return line.replace(/^(Add|Align|Apply|Ask|Assign|Audit|Avoid|Build|Capture|Check|Choose|Clarify|Collect|Compare|Confirm|Consider|Construct|Convert|Count|Create|Define|Describe|Document|Estimate|Explain|Extract|Find|Flag|Focus|Freeze|Generate|Give|Group|Hold|Identify|Include|Inspect|Isolate|Keep|Limit|List|Load|Locate|Log|Make|Map|Match|Measure|Name|Obtain|Open|Pair|Parse|Pass|Pick|Plan|Plot|Present|Preserve|Prevent|Probe|Propose|Provide|Read|Record|Reduce|Reject|Remove|Repeat|Replace|Report|Reproduce|Request|Require|Resolve|Retain|Review|Run|Save|Select|Separate|Set|Share|Show|Specify|Split|Start|State|Store|Sweep|Take|Test|Trace|Track|Try|Use|Validate|Vary|Verify|Write)\s/,v=>'I’d '+v.toLowerCase());
}
let pitch41;
function rehearseGuide(id,tab){
 const q=byId(id),target=tab===1?120:30;
 clearInterval(interval);
 show(modalHead('Spoken rehearsal')+'<div class="desk-top"><span class="tag purple">'+html(q.sub)+'</span><strong id="speakTimer">'+fmtTime(target)+'</strong></div>'+
 '<h2 class="guide-title">'+html(q.q)+'</h2><p>Answer aloud or type. The timer is a target. Closing clears your draft and audio.</p>'+
 voice41.box(pitch41={},0,q.q,target,'modal','Spoken rehearsal')+
 '<textarea id="pitchText" maxlength="3000" rows="5" aria-label="Rehearsal draft" placeholder="Optional talking points" autocomplete="off"></textarea>'+
 '<div class="actions end">'+action('pitchDone','Compare my answer','btn primary',id+'|'+tab)+'</div>','guide-modal');
 const until=Date.now()+target*1000;
 interval=setInterval(()=>{
  const timer=$('#speakTimer'),seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
  if(!timer||!seconds)clearInterval(interval);
  if(timer)timer.textContent=seconds?fmtTime(seconds):'Time’s up · finish your thought';
 },250);
}
function finishPitch(id,tab){
 clearInterval(interval);
 const text=$('#pitchText').value.trim(),q=byId(id),parts=guideContent(q)[tab][1];
 show(modalHead('Compare your answer')+'<h2 class="guide-title">'+html(q.q)+'</h2>'+
 voice41.replay(pitch41,0)+callout('Your rehearsal',text||'Answered aloud')+inline42(pitch41,0,text,q.a,q.q,q.t===5)+
 guideBlocks(parts)+'<div class="actions guide-foot">'+action('rehearse','Try again','btn primary',id+'|'+tab)+action('guide','Back to guide','btn secondary',id)+'</div>','guide-modal');
}
