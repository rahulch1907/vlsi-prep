'use strict';
// Synthetic interview packets. Each has an opening decision, a new constraint,
// a diagnostic alternative and a short spoken handoff. Shuffle the choices
// when presenting them, retaining the original index for deterministic review.
const packets41=[
 [
 ['Layer map export','Python · CSV',
  'A report must retain each distinct (name, layer number) pair. Read this Python loop aloud and trace its output.',
  "rows = [('M1', 17), ('PIN', 17), ('M1', 17)]\nout = {}\nfor name, num in rows:\n    out[num] = name",
  ['Which mapping survives, and why?','Only PIN on 17','Only M1 on 17','Both names on 17','All writes target one dictionary key. The last assignment sets 17 to M1.'],
  ['A reviewer adds M1 on layer 19. How do you retain both numbers and remove only exact repeats?','Group by name and retain the last number','Keep distinct pairs and sort them before writing','Group by number and retain the first name','A pair preserves both dimensions. Sorting the unique pairs makes the export reproducible.'],
  ['Stop the loop after the first two assignments. Which value does out[17] contain?','M1','PIN','A list of both names','The PIN assignment overwrites M1. A later M1 assignment overwrites PIN again.'],
  'Explain why this CSV alone cannot establish which shapes are pin shapes.',
  'The two columns preserve names and numbers. To distinguish geometry from pin text I would check the layer purpose or datatype in a separate source and validate a known pin.'],
 ['Incomplete LVS run','Regression triage',
  'A nightly LVS batch should compare every block once. Repeated terminal reports for the same block count once.',
  'Expected blocks  480\nPASS rows        480\nDistinct IDs     478, all in scope\nRepeated IDs     U17, U34',
  ['What can you conclude about coverage?','478 covered and 2 missing','480 covered','476 covered and 4 missing','Distinct expected IDs determine coverage. Two repeated rows conceal two untested blocks.'],
  ['Two missing IDs are rerun. One has a clean comparison and the other exits during extraction. How many blocks now have a clean comparison?','480','478','479','Only the successful comparison adds coverage. An extraction exit has no LVS verdict.'],
  ['For a miniature batch with expected IDs A, B and C, the passing log reads A, A and C. Which ID needs a result?','B','A','C','Taking the set difference leaves B. A duplicate pass cannot cover another block.'],
  'Give a 30-second update to your mentor. Say what you checked and what remains unknown.',
  'I reconciled the expected block list against passing IDs. The row total included duplicates. I would identify each missing comparison, rerun it and hold the summary until every block has a valid verdict.'],
 ['The 40 nm boundary','DRC · Port review',
  'Two engines receive the same isolated rectangles. The exercise contract flags widths strictly below 40 nm. All coordinates are exact integers in nm.',
  'Width (nm)       39     40     41\nSource           hit    clear  clear\nTarget           hit    hit    clear',
  ['Which fixture proves a mismatch at the legal boundary?','39 nm','40 nm','41 nm','Equality is legal. Both engines flag 39 and clear 41, so only 40 distinguishes their behavior.'],
  ['A target patch now clears all three fixtures. What regression remains?','A false marker on 40','A false marker on 41','A missed violation on 39','The known bad fixture must still fire. Clearing everything hides the defect.'],
  ['The spec says width < 40. At exact equality, should a marker appear?','No','Yes','Only in the source','40 < 40 is false. At that width both implementations must be clear.'],
  'Defend a minimal boundary test to a rule-deck reviewer.',
  'I would keep the violating, equal and above-limit rectangles and compare coordinates and rule IDs. I would check resolution before inferring which expression caused the mismatch.']
 ],
 [
 ['Retry reconciliation','Python · Batch control',
  'A dashboard consumes completion events in arrival order. The contract uses the highest attempt number for each job.',
  "events = [('A',2,'FAIL'), ('B',1,'PASS'), ('A',1,'PASS')]\nlast = {}\nfor job, attempt, status in events:\n    last[job] = status",
  ['Which job does the implementation report incorrectly?','A, reported PASS instead of FAIL','B, reported PASS instead of FAIL','Neither job','The stale A1 event arrives last. A2 remains authoritative by the stated contract.'],
  ['Now A2 has two conflicting terminal verdicts with no trusted tie-breaker. What must the reducer do?','Accept the later event','Flag A2 as inconsistent and withhold its verdict','Choose the passing event','A max-attempt reducer still needs conflict detection at equal attempt numbers. Quarantine the ambiguity.'],
  ['Replay A1 PASS after A2 FAIL. Which condition should permit replacement under the contract?','Any arrival for A','A later line number','A higher attempt number','The application order is independent of event arrival order. Compare attempt numbers per job.'],
  'Describe a regression that proves the reducer is independent of event arrival order.',
  'I would permute a known event set and assert the same per-job verdicts. I would include stale events, exact repeats, equal-number conflicts and a job with no terminal event.'],
 ['Supply pin split','LVS · Debug',
  'A large macro fails top-level LVS after an abstract update. Both devices and labels are in the input. The comparison expects one VSS component containing pads A and B.',
  'Expected  VSS = {A, B, C}\nExtracted N4  = {A, C}\n          N9  = {B}\nDevice counts match. Pin names match.',
  ['Which failure is directly supported by the evidence?','A missing device','A short to another supply','An open between B and the rest of VSS','The expected single component is split into two extracted components. Matching device totals do not imply connectivity.'],
  ['The old abstract passes in the same run. What isolates the change without hiding the split?','Force both nodes to a global net','Compare B’s pin shape, layer purpose and overlap across abstract revisions','Waive all unmatched supply names','Changing only the abstract localizes the problem. Compare physical pin access before forcing name equivalence.'],
  ['Ignore labels. How many extracted components must be joined to recover the expected VSS set?','Two','Three','None','N4 and N9 are two distinct components. The split is visible without net names.'],
  'Your manager wants to waive the mismatch. Explain one test that would make you comfortable closing it.',
  'I would isolate the changed pin access in a reduced top, reproduce the split, restore the connection and verify the original integration. A deliberately disconnected control must still fail.'],
 ['False equivalence','PVL · SVRF · ICV RS',
  'A deck port produces the same headline marker total as its reference on 2,000 windows. A marker key includes the rule, cell and exact box coordinates.',
  'Distinct source keys  370\nDistinct target keys  370\nShared keys           362',
  ['How many keys appear on only one side across the whole comparison?','8','16','0','Each side has eight unmatched keys. The symmetric difference contains sixteen keys.'],
  ['All unmatched keys occur in translated instances. What is the next discriminating test?','Normalize both reports to the same top coordinates and compare keys again','Compare only totals by rule','Remove all repeated instances','Normalize the coordinate frame before interpreting differences. Preserve instance identity for diagnostic traces.'],
  ['If source keys are A, B and target keys are A, C, which keys differ?','A alone','B alone','B and C','Set subtraction in both directions finds the missing B and extra C.'],
  'Outline the smallest rerun that distinguishes geometry drift from report conversion.',
  'I would use one translated instance and an unshifted control with known marker boxes. I would compare each native result with its normalized coordinates before changing a deck.']
 ],
 [
 ['Streaming violation merge','Algorithms · Scale',
  'Each of 64 sorted shards contains markers in canonical key order. The 38 million rows exceed memory. Emit each distinct key once in sorted order.',
  'Key = (rule, cell, box)\nShard order is stable within each file.\nA key may appear in several shards.',
  ['Which design streams the result with memory proportional to shard count?','Concatenate shards and compare adjacent rows','Merge a heap of shard heads and compare with the last emitted key','Accumulate a global set then sort it','A heap advances the smallest remaining key. Equal keys become adjacent, so one previous key is sufficient for deduplication.'],
  ['One exporter sorts boxes as text while the merge reads integers. Which property must be restored?','All shards must be sorted by the same comparator as the merge','Shard row counts must match','Shard file names must include the rule','A lexically sorted shard can violate numeric key order. Reject non-monotone inputs or regenerate them using the canonical comparator.'],
  ['Shard A contains 1, 9 and B contains 1, 3. Which output meets the contract?','1, 9, 1, 3','1, 1, 3, 9','1, 3, 9','Taking the smallest head produces 1, 1, 3, 9 before duplicate suppression.'],
  'How would you qualify the streaming implementation before replacing the batch report?',
  'I would compare small randomized outputs against a sorted set oracle, test empty and overlapping shards, then measure peak memory while increasing row count with shard count fixed.'],
 ['Late parasitic drift','Extraction · Diagnosis',
  'A large integration sees a 12% change in coupling. A matched run matrix holds the layout, corners and reporting units fixed.',
  '                   Deck A   Deck B\nFlat                100      100\nHierarchical        100      112\nValues are in fF.',
  ['What does this matrix isolate?','A layout-only change','A uniform deck scale factor','An interaction between deck B and hierarchical processing','Only one cell differs. Neither a uniform multiplier nor a change affecting both hierarchical paths explains the matrix.'],
  ['Drift disappears if boundary coupling is disabled. What is the most discriminating follow-up?','Disable boundary coupling in production','Trace one crossing pair through both ownership paths and compare its sum with flat extraction','Increase the acceptance tolerance','One pair with known ownership can expose duplication or omission. The disable switch alone cannot establish which mechanism occurred.'],
  ['Hold deck B fixed. Which two results demonstrate sensitivity to processing mode?','100 flat and 112 hierarchical','100 flat on both decks','100 hierarchical on A and 100 flat on B','Change one factor at a time. Using the same deck removes the deck revision as a confounder.'],
  'Defend your release decision if only one of nine product blocks shows the drift.',
  'I would bound exposure by hierarchy use and corner, reduce one failing pair and keep the affected configuration gated. I need equivalent flat and hierarchical totals plus unchanged controls before expanding scope.'],
 ['Overlapping exceptions','Rule derivation · Signoff',
  'A migrated width rule applies to drawn D outside either exclusion X or Y. Sets below identify disjoint unit regions. Overlap of two exclusions must stay excluded.',
  'D = {1,2,3,4,5}\nX = {1,2}     Y = {2,3}\nTarget = D minus (X XOR Y)',
  ['Which region is incorrectly checked by the target?','2','4','1','XOR drops region 2 from the exclusion because both masks cover it. The correct checked set is {4,5}.'],
  ['A proposed patch is (D minus X) minus Y. Is it equivalent to subtracting the union?','Only when X and Y do not overlap','Yes, for every set in this model','Only when X is inside Y','Sequential set subtraction leaves only regions outside both exclusions. It is equivalent for arbitrary overlap in this set model.'],
  ['At region 2 both exclusions are true. What are the union and XOR values there?','Both true','Both false','Union true and XOR false','Union retains a doubly covered region. XOR excludes it from its result.'],
  'What evidence would you demand beyond the set example for a port review?',
  'I would sweep disjoint, nested, intersecting and touching masks on the real grid. I would also inspect cut edges and marker coordinates on an unchanged hierarchy control.']
 ],
 [
 ['Dashboard rollback','Automation · Release',
  'A new dashboard summarizes 12,000 required jobs. Every required job needs a terminal verdict. The parser silently drops malformed rows.',
  'Expected IDs       12,000\nUnique PASS IDs    11,980, all expected\nUnparsed rows      20\nDashboard          100% passed',
  ['Which status should go to the release meeting?','All jobs passed','Verification incomplete, 20 expected IDs lack a confirmed pass','Exactly 20 jobs failed','A missing confirmed pass does not identify the verdict. Report the coverage gap separately from known failures.'],
  ['An independent audit recovers 19 clean verdicts. No artifact exists for the last required ID. What closes the gate?','Round up the success rate','Remove the ID from the denominator','Assign an owner to rerun that ID and verify the terminal result before approval','The last required verdict must be established. Separate the immediate rerun from the permanent parser correction.'],
  ['Which denominator prevents an apparent perfect pass when rows disappear?','The frozen manifest of 12,000 required IDs','The number of parsed records','Only records ending in PASS','Anchor coverage to the planned population. Count unique in-scope results and reconcile omissions.'],
  'Give the release lead a concise update with ownership and a stop condition.',
  'Keep the release gated. The verification lead owns missing verdicts, and automation owns the parser correction and malformed-row tests. Reopen after independent manifest reconciliation.'],
 ['Shared voltage option','Program risk · LVS',
  'An integration release covers 18 packages. Six consume a changed high-voltage option. Independent manifests prove that the other twelve have no dependency. Separate releases are allowed.',
  'In scope with option     6\nRerun clean              4\nSupply mismatch          1\nRun aborted              1',
  ['Pending investigation, what is the narrowest safe hold if consumers share an unqualified option?','All six consumers','Only the aborted package','All eighteen packages','The shared dependency is unqualified. Hold that population while the independently isolated twelve follow their normal gates.'],
  ['A manifest audit finds a seventh consumer among the twelve. How should the plan change?','Retain the six-package hold','Expand the hold and revalidate the dependency inventory','Accept the seventh if it has a previous pass','The audit invalidates the population boundary. Freeze the revised population and confirm which evidence remains applicable.'],
  ['Does an aborted run establish a clean comparison for its package?','Yes, if device totals match','Yes, if no marker file exists','No, recover a terminal verdict','A run without a completed comparison leaves the package unqualified.'],
  'A customer asks for a ship date. State what you can commit to now.',
  'I would commit to the next evidence review with named owners for the mismatch, aborted run and dependency audit. I would avoid promising a release date until the shared option meets its exit criteria.'],
 ['Waiver renewal','Deck governance',
  'A new deck revision retires two checks and splits one old check into three. Policy requires every waiver to be tied to a stable physical location and approved rule intent.',
  'Legacy waivers     740\nExact matches      712, approved\nAmbiguous matches   28\nUnwaived summary      0 after auto-transfer',
  ['Which records need a decision before accepting the transfer?','None because the summary is clean','Only retired rules','All 28 ambiguous mappings','A clean filtered total can hide false suppressions. Reconcile ambiguous mappings against unfiltered results and intent.'],
  ['An owner proposes cloning a waiver across all three child checks. What is the approval criterion?','Document matching intent and geometry separately for each proposed child','The child IDs share a prefix','The count stays below the old total','A split may change the failure modes. One approved exception cannot automatically suppress all three.'],
  ['Which artifact can expose false suppressions before waivers are applied?','The final zero-count PDF','The raw marker inventory keyed by rule and location','The release calendar','Use an independent pre-waiver inventory to compare what was hidden at each location.'],
  'Describe the minimum audit trail and who can authorize the release.',
  'Record revision, old and new rule intent, marker location, exposure, owner, approval and expiry. A designated reviewer signs off only after reconciliation and a clean unwaived control check.']
 ]
];
// Original option positions of the correct answer, by career and case.
const keys41=[[[1,1,1],[0,2,0],[1,2,0]],[[0,1,2],[2,1,0],[1,0,2]],[[1,0,2],[2,1,0],[0,1,2]],[[1,2,0],[0,1,2],[2,0,1]]];


let voicePanel41=null;
const categories41=['Automation','Debugging','Rule decks'];
const history41=()=>data.voiceChecks?.[data.mode]||[];
function voiceStart41(){
 return '<section class="card padded v41-start">'+tile('mic','mint',24)+
  '<div><h2>Voice interview</h2><p>Defend a decision, handle a follow-up and replay your answers.</p></div>'+
  '<div class="actions">'+action('vStart',icon('mic',16)+'Start voice interview','btn primary small')+voice41.libraryButton()+'</div></section>'+startBar42();
}
function voicePick41(){
 voice41.reset('modal');voicePanel41=null;
 const rows=history41();
 show(modalHead('Voice interview')+'<div class="v41-prompt">'+
 '<div class="desk-top"><span class="tag mint">'+html(roles[data.mode])+'</span><span class="desk-caption">3 turns · about 3 min</span></div>'+
 '<p>Answer each prompt aloud. Then choose the decision you defended. Your first choice changes the next question.</p>'+
 '<div class="v41-opts">'+packets41[data.mode].map((p,i)=>{
  const last=rows.find(r=>r.case===i);
  return action('vCase',tile(['terminal','shield','layers'][i],['mint','blue','purple'][i])+
   '<span><b>'+html(p[0])+'</b><br><small>'+html(categories41[i])+(last?' · Last score '+last.score+' / 2':' · '+html(p[1]))+'</small></span>','',i);
 }).join('')+'</div>'+
 '<p class="v41-note">Recording is optional. Only the two technical choices are scored. Delivery feedback uses sound levels and timing. Transcription is optional and runs on supported devices.</p>'+
 '<div class="actions">'+button60('mic69','Microphone check')+voice41.libraryButton()+'</div></div>','guide-modal');
}
function startVoice41(i){
 if(!Number.isInteger(i)||!packets41[data.mode][i])return;
 voice41.reset('modal');
 voicePanel41={i,mode:data.mode,p:packets41[data.mode][i],keys:keys41[data.mode][i],branch:[0],drafts:[],choices:[],turn:0};
 presentVoice41();
}
function turnVoice41(s,j){
 const closing=j===2,row=s.p[4+s.branch[j]];
 return closing?{prompt:s.p[7],answer:s.p[8],target:30}:
 {prompt:row[0],answer:row[4],target:j?45:60,options:row.slice(1,4),correct:s.keys[s.branch[j]]};
}
function presentVoice41(){
 voice41.turn();
 const s=voicePanel41,j=s.turn,p=s.p,q=turnVoice41(s,j);
 const context=j===0?'<p>'+html(p[2])+'</p><pre class="v41-code">'+html(p[3])+'</pre>':
  fold('Case facts','<p>'+html(p[2])+'</p><pre class="v41-code">'+html(p[3])+'</pre>')+
  (j===1?'<p class="v41-note">Your position · '+html(s.choices[0].selected)+'</p>':'');
 show(modalHead(html(p[0]))+'<div class="v41-prompt">'+
 '<div class="desk-top"><span class="tag purple">'+['Opening decision','Follow-up','Closing pitch'][j]+'</span><span class="desk-caption">'+(j+1)+' / 3 · '+q.target+' sec target</span></div>'+
 '<progress max="3" value="'+(j+1)+'" aria-label="Interview progress"></progress>'+context+
 '<h2 class="prompt">'+html(q.prompt)+'</h2>'+
 voice41.box(s,j,(j===0?p[2]+' ':'')+q.prompt,q.target,'modal',p[0]+' · '+(j+1))+
 '<textarea id="vDraft" rows="3" maxlength="1800" autocomplete="off" spellcheck="false" aria-label="Answer notes" placeholder="Optional answer notes">'+html(s.drafts[j])+'</textarea>'+
 '<div class="actions end">'+action('vDecide',j===2?'Finish & review':'Check my decision','btn primary small')+'</div></div>','guide-modal');
}
function decide41(){
 const s=voicePanel41;if(!s||s.done||s.picking)return;
 const j=s.turn,q=turnVoice41(s,j);
 s.drafts[j]=$('#vDraft')?.value.trim()||'';
 voice41.turn();
 if(j===2){finishVoice41();return}
 s.picking=true;
 show(modalHead('Which decision did you defend?')+'<div class="v41-prompt">'+
 '<h3>'+html(q.prompt)+'</h3>'+voice41.replay(s,j)+(s.drafts[j]?callout('Your notes',s.drafts[j]):'')+
 '<div class="v41-opts">'+shuffled([0,1,2]).map((n,i)=>action('vChoose','<b>'+'ABC'[i]+'</b><span>'+html(q.options[n])+'</span>','',n)).join('')+'</div>'+
 '<p class="v41-note">Your choice counts toward the technical score. You can listen again before you choose.</p>'+
 '<div class="actions">'+action('vReturn','Back to answer','btn secondary small')+'</div></div>','guide-modal');
}
function chooseVoice41(n){
 const s=voicePanel41;
 if(!s?.picking||![0,1,2].includes(n))return;
 const q=turnVoice41(s,s.turn),ok=n===q.correct;
 s.choices.push({selected:q.options[n],ok});s.picking=false;
 if(!s.turn)s.branch.push(ok?1:2);
 s.turn++;presentVoice41();
}
function finishVoice41(){
 const s=voicePanel41;if(!s||s.done||s.turn!==2)return;
 s.done=true;
 const score=s.choices.filter(c=>c.ok).length;
 data.voiceChecks??={};const rows=data.voiceChecks[s.mode]??=[];
 rows.unshift({case:s.i,score,date:dayKey()});rows.splice(60);save();
 const tip=!s.choices[0].ok?'Retry the opening. Trace the supplied evidence before committing to a decision.':
  !s.choices[1].ok?'Retry the follow-up. Say which assumption changed and recheck the result.':
  'Listen to your closing pitch. Does it identify a remaining risk and a check that would resolve it?';
 show(modalHead('Voice interview review')+offerVoice85(s)+'<div class="v41-prompt">'+
 '<div class="desk-top"><h2>'+html(s.p[0])+'</h2><span class="tag mint">'+score+' / 2 decisions</span></div>'+
 feedback64('Decision check',score+' / 2 correct',tip,true)+'<p class="v41-note">The score covers selected decisions only. Compare your spoken reasoning with the guides. Download any takes you want to keep before closing or starting over.</p>'+
 fold('Review case facts','<p>'+html(s.p[2])+'</p><pre class="v41-code">'+html(s.p[3])+'</pre>')+
 [0,1,2].map(j=>{
  const q=turnVoice41(s,j),c=s.choices[j];
  return '<section class="v41-review"><h3>'+html(q.prompt)+'</h3>'+voice41.replay(s,j)+
   (s.drafts[j]?callout('Your notes',s.drafts[j]):'')+
   inline42(s,j,s.drafts[j],q.answer,q.prompt,false,j===1?previous52(s,j,s.drafts[j-1]):null)+
   (c?'<strong class="'+(c.ok?'':'v41-miss')+'">'+(c.ok?'Correct':'Revisit')+' · '+html(c.selected)+'</strong>'+
    (!c.ok?'<p>Expected decision · '+html(q.options[q.correct])+'</p>':''):'')+
   callout(c?'Evidence':'Sample closing pitch',q.answer)+'</section>';
 }).join('')+
 '<div class="actions">'+action('vCase','Retry case','btn secondary small',s.i)+(s.i===0?action('vCoding','Code & explain','btn secondary small'):'')+action('vStart','Choose another','btn secondary small')+action('close','Done','btn primary small')+'</div></div>','guide-modal');
}
function panelAction41(el){
 const v=Number(el.dataset.v);
 switch(el.dataset.do){
  case 'vCoding':challenge41();break;
  case 'vRun':runChallenge41();break;
  case 'vExternal':external41();break;
  case 'vCompare':externalAction41(false);break;
  case 'vTemplate':externalAction41(true);break;
  case 'vStart':voicePick41();break;
  case 'vCase':startVoice41(v);break;
  case 'vDecide':decide41();break;
  case 'vChoose':chooseVoice41(v);break;
  case 'vReturn':if(voicePanel41?.picking){voicePanel41.picking=false;presentVoice41()}break;
 }
}

