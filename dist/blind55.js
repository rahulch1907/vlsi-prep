'use strict';
// Incident, opening fragment, two independent failures, misleading signal and control.
const incidents55=[
 ['LVS · Split output','A standard cell looks correct in the editor. The nightly comparison reports a split output and a missing body connection.',
 'cell=INV_X2  DRC=0  LVS=FAIL\nOUT fragments=2  bulk=?\n… stream summary truncated …',
 ['Stream inventory','OUT cut 24/0 · editor 1 · GDS 0\nexport 24/0 = skip','Restore the cut mapping in the export','OUT returns to one net.','OUT still has two pieces.'],
 ['Bulk extraction','TAP → VSS continuity present\nbulk recognition expects TAP/1 · stream TAP/0','Align the tap purpose with the approved recognition map','The body matches VSS.','The bulk remains unresolved.'],
 ['Cell orientation','Viewer notice · mirrored instance\nflattened and mirrored endpoints match by coordinate','Replace the mirrored instance with an unrotated copy','The mirror did not change endpoints.'],
 ['Run identity','Top INV_X2 · source and GDS both ECO 17','Switch to an earlier schematic revision','The source already matches the intended revision.']],
 ['DRC · Lost edge cases','A width regression reports one missing marker and another marker exactly on the legal limit. The rule flags widths below 40 nm.',
 'expected markers=1  observed=1\nW39 missing · W40 flagged\n… option trace missing …',
 ['Input sample list','Required 39,40,41 nm\nselector includes only width >= 40','Add the missing 39 nm sample to the job input','The 39 nm case now flags.','The 39 nm sample is still absent.'],
 ['Compiled predicate','width(C) <= 0.040 µm\nspecified operator is strict <','Use a strict less-than comparison','The legal 40 nm edge is clear.','The 40 nm edge still flags.'],
 ['Grid report','WARNING display precision 0.01 µm\nstored widths in nm = 39,40,41','Increase the viewer precision to change the stored edges','Stored widths already have the required precision.'],
 ['Waiver inventory','Active waivers = 0 · ignored results = 0','Delete the waiver file','No waiver was applied.']],
 ['Automation · An empty report','Two blocks appear clean after a job-array change. One output is old and one never ran.',
 'batch R18 · exit 0 · collected=2\nA markers=0 · B markers=0\nworker list unavailable',
 ['Run provenance','A/report · run R16 · copied from reused workspace\nR18/A failed before output','Reject stale A output and rerun A in a fresh directory','A has a current failing-control report.','A still points to R16.'],
 ['Scheduler manifest','Requested A,B · dispatched A\nloop stop excludes final index B','Include the final dispatch index and rerun B','B now has a worker completion record.','B still has no worker.'],
 ['License status','Warning · queue wait 41 s\nA token acquired before read failure','Increase the number of license tokens','The only dispatched worker got a token.'],
 ['Parser replay','Known nonempty test · 2 of 2 violations retained','Rewrite the marker parser','A controlled parser input is counted correctly.']],
 ['PEX · Coupling vanished','The extracted path is faster than expected and one segment has half its characterized resistance. Two changes landed together.',
 'RF_PATH Ccouple 0 fF · Rseg 6 Ω\nreference 18 fF · 12 Ω\nnet names unchanged',
 ['Reduction settings','drop coupling < 20 fF · pair contribution 18 fF\nungrounded coupling requested by reference','Restore explicit coupling for this reference run','The 18 fF pair is restored.','The coupling term is still missing.'],
 ['Resistance table','Selected Rfast 0.06 Ω/sq · expected Rtyp 0.12 Ω/sq\n100 squares measured','Bind the specified typical sheet-resistance table','Segment resistance returns to 12 Ω.','The segment remains at 6 Ω.'],
 ['Route audit','New database timestamp · geometry coordinates identical','Reroute the victim to increase separation','Geometry is unchanged and rerouting would hide the setup error.'],
 ['Stimulus audit','Driver, load, input edge and supply match the baseline','Increase driver resistance to recover delay','A changed driver cannot restore the missing extracted element.']],
 ['PDK · A stale device view','The symbol previews correctly. The netlist has the wrong width and the simulator reports an unknown model.',
 'instance M7 · intended W=4 µm\nnetlist W=1u model=N_FAST\nmodel N_FAST missing',
 ['Callback trace','form displays 4 µm · stored w=1u\nbatch update writes only the form field','Write the validated width to the stored instance parameter','The exported width is 4 µm.','Width remains 1 µm.'],
 ['Include resolution','runset includes passive_only.lib\nN_FAST declared in active.lib under approved section','Load the approved active model section','N_FAST resolves.','The model is unresolved.'],
 ['Pin audit','Symbol drawn differently · D G S B order preserved in netlist','Swap drain and gate pin order','The emitted pin sequence is already correct.'],
 ['Parameter syntax','Probe W=4u parsed as 4e−6 m','Remove the micro suffix','The simulator interprets the suffix correctly.']],
 ['Analog · Promising bandwidth','A small-signal gain plot appears 6 dB high. A large-signal settling report also stops before a late excursion.',
 'AC magnitude = 20 log10 |Vout|\nsettling PASS at 2 µs · simulation ends at 3 µs\nraw stimulus omitted',
 ['AC source','Input AC magnitude 2 V · report assumes 1 V\nreference gain is Vout/Vin','Normalize the output by the applied input phasor','Gain shifts down by about 6.02 dB.','The displayed gain stays about 6 dB high.'],
 ['Extended transient','At 4.5 µs the output leaves the band\nrequired observation window 8 µs','Run the full window and use the last band reentry','The early pass is rejected.','The truncated settling pass remains.'],
 ['Corner log','Label warning in screenshot · model section and temperature match','Change the process corner until the gain agrees','The recorded operating conditions match the target.'],
 ['Time-step study','2 ns and 1 ns steps reproduce the same late excursion','Tighten only the time step','Step refinement cannot extend a truncated run.']],
 ['Hierarchical LVS · Two clean leaves','Two leaf cells compare cleanly. At the top a control input is swapped and two local reference nets merge.',
 'leaves 2/2 clean · TOP fail\nU2 EN ↔ SLEEP · VREF_A = VREF_B\nblack boxes 0',
 ['Binding cache','Interface D EN SLEEP Q\nU2 positional cache D SLEEP EN Q','Invalidate and rebuild the U2 positional binding','Control inputs bind correctly.','The EN and SLEEP pins remain swapped.'],
 ['Global alias expansion','VREF_* → VREF global\nspecification keeps A and B isolated','Restrict supply aliases to the approved names','The references remain independent.','The references are still merged.'],
 ['Leaf reductions','Warning · parallel devices combined\ncomparison without reduction has the same two failures','Disable all device reduction','The unreduced comparison reproduces both defects.'],
 ['Standalone leaf test','Both cells compare with identical pin lists and devices','Modify both leaf schematics','The leaf interfaces agree before top-level binding.']],
 ['Modeling · Two apparent outliers','A new extraction flow reports a threshold shift and an optimistic transconductance at one geometry.',
 'NMOS 2 × 1 µm · ΔVth = +32 mV\ngm normalized = 2.0 × reference\nmeasurement conditions partially missing',
 ['Threshold criterion','Reference ID/W = 1 µA/µm\ncandidate ID/W = 4 µA/µm\nsame current sweep','Re-extract threshold at the agreed normalized current','Threshold aligns at the common criterion.','The threshold criterion is still different.'],
 ['Geometry normalization','measured gm = 2 mS across two 1 µm fingers\nscript divides by one finger width','Normalize conductance by the total active width','Normalized gm becomes 1 mS/µm.','The normalized gm remains twice the reference.'],
 ['Temperature history','Warning · chuck warmup\nboth sweeps repeated at stabilized 300 K with identical deltas','Apply an empirical temperature offset','The discrepancy survives a matched temperature test.'],
 ['Calibration','Raw voltage readback matches the source within 0.1 mV','Subtract 32 mV from every raw gate voltage','The measured gate bias does not support this correction.']],
 ['Deck migration · Equal totals','Two decks each emit 312 violations. Reconciliation finds missing boundary hits and duplicates along tile seams.',
 'baseline 312 · candidate 312 · unique candidate 306\n6 exact-limit cases differ\nmerge log not retained',
 ['Threshold trace','Rule checks inclusive ≤ 70 nm\ncandidate operator < 0.070 µm · 6 equality cases','Restore the inclusive comparison','Six boundary markers return.','Exact-limit hits are still missing.'],
 ['Tile provenance','Six shapes share global coordinates and rule IDs across adjacent tiles\nboth jobs own the same boundary','Assign each seam to a single tile owner','Six duplicate marker copies disappear.','Six duplicate copies remain.'],
 ['Rule names','Deprecated label warning · one-to-one ID translation verified','Merge all markers with identical rule names','A rule name alone cannot identify a location.'],
 ['Layout identity','Flattened checksums agree per cell and per layer','Regenerate all input layouts','The two jobs see the same layout.']],
 ['Release · A false green dashboard','A release candidate appears fully qualified. Two teams raise independent concerns about traceability and a customer setup.',
 'matrix 144/144 · dashboard green\ncustomer installation smoke test absent\nrelease window 45 min',
 ['Run manifest','144 rows · 142 unique combinations\n2 repeated passes replace required cold runs','Reconcile the required matrix and rerun both missing cold cases','All 144 required pairs have current evidence.','Two cold combinations are unverified.'],
 ['Customer install','Package links model.lib to staging path\nclean host has no staging mount','Bundle the approved file at a relative path and retest a clean install','The package works without staging.','The customer setup remains dependent on staging.'],
 ['Performance notice','Runtime +8% · permitted increase 12%','Block only on the runtime increase','The change is inside its stated allowance.'],
 ['Approval register','Version and signatures match the candidate build','Collect duplicate signatures from both teams','The correct signatures do not resolve missing technical coverage.']],
 ['Signoff · Two waiver escapes','The waiver report shows zero unresolved violations after a hotfix. A customer macro has new geometry and a second exception has expired.',
 'exceptions accepted=21 · unresolved=0\nrelease R9 · branch B\ncomparison key not displayed',
 ['Scope join','waiver W8 approved for R8/M1/X3 only\nmatcher joins on rule ID alone and suppresses R9/M1/X9','Require release, scope and geometry identity before applying W8','The new X9 violation is exposed.','The unrelated X9 violation is still hidden.'],
 ['Expiry audit','W4 expired before R9 · importer treats missing renewal as permanent','Quarantine expired W4 until fresh disposition','W4 returns to review.','An expired waiver remains active.'],
 ['Foundry note','Warning on optional density recommendation · already reviewed','Waive all mandatory checks in that family','A recommendation does not authorize unrelated mandatory exceptions.'],
 ['Tool manifest','Deck build and input hash match the signed candidate','Rollback the entire tool installation','The matching build gives no evidence of a tool change.']],
 ['Integration · Disputed timing closure','A partner blocks a handoff after the signoff summary goes green. The clock endpoint count dropped and one macro appears faster.',
 'WNS +18 ps · endpoints 494/500\nmacro read delay −12%\nreport footer says COMPLETE',
 ['Constraints diff','Six required paths newly matched by test-mode wildcard\nfunctional mode forbids this exception','Scope the exception to test mode and reanalyze all endpoints','Functional coverage returns to 500 endpoints.','Six required endpoints are still unconstrained.'],
 ['Library selection','Expected slow library · macro resolves to typical fallback\nexact path absent on worker B','Restore the qualified slow macro view and block fallback','Macro delay uses the required slow view.','The macro still uses a typical view.'],
 ['Clock audit','Warning · unused debug clock\nall required clocks propagate correctly','Remove the debug warning and sign off','The unused debug clock cannot establish functional coverage.'],
 ['Netlist diff','Partner and integration netlist identities match','Request a new partner netlist','The defect is in analysis configuration.']]
];
const cases55=()=>incidents55.map((_,i)=>i).filter(i=>Math.floor(i/3)===data.mode);
function menu55(){
 const past=history60('debug');
 modal60('Blind investigations',bar60('Incident desk','cyan')+'<h2>Find both faults</h2><p>Start with an incomplete log. Request evidence, make one change and inspect the rerun before addressing the second fault.</p>'+
 '<div class="v41-opts">'+cases55().map(i=>action('case55','<span><b>'+html(incidents55[i][0])+'</b><br><small>'+html(incidents55[i][1])+'</small></span><b>'+(past.find(y=>y.id===i)?.score??'Start')+'</b>','',i)).join('')+'</div>'+hint60('Synthetic cases. An inconclusive check costs a request, and an unsupported repair loses evidence credit. No vendor tools are required.'));
}
function start55(i){
 if(!cases55().includes(i))return;
 lab55={i,order:shuffled([0,1,2,3]),tests:shuffled([0,1,2,3]),open:[],picks:[],linked:[],link:-1};
 show55();
}
function show55(){
 const s=lab55,[title,brief,log,...rows]=incidents55[s.i],stage=s.picks.length;
 const used=stage?s.picks[0]:-1;
 const progress=stage?callout('Rerun after your first change',(used<2?rows[used][3]:'Both symptoms remain. '+rows[used][3])+' '+(used<2?rows[1-used][4]:'')):'';
 modal60(title,bar60('Change '+(stage+1)+' of 2','cyan')+'<p>'+html(brief)+'</p>'+codeText(log)+progress+
 '<div class="desk-top"><h3>Request evidence</h3><small>'+s.open.length+' / '+(2+stage)+' requests</small></div>'+
 group60(s.tests.map(i=>button60('inspect55',html(rows[i][0]),i,false,s.open.includes(i)||s.open.length>=2+stage?'disabled':'')).join(''))+
 (s.open.length?'<p>Choose the evidence supporting your next change.</p><div class="v41-opts">'+s.open.map(i=>action('link55','<span><b>'+html(rows[i][0])+'</b><br><span class="log60">'+html(rows[i][1])+'</span></span>','',i,'aria-pressed="'+(i===s.link)+'"')).join('')+'</div>':'')+
 '<h3>Choose one repair</h3>'+hint60('Each choice commits a change. A rerun reveals what remains.')+
 '<div class="v41-opts">'+s.order.filter(i=>i!==used).map(i=>action('repair55',html(rows[i][2]),'',i,s.link<0?'disabled':'')).join('')+'</div>');
}
function commit55(i){
 const s=lab55;if(!s||s.link<0||s.picks.includes(i)||!s.order.includes(i)||s.picks.length>=2)return;
 s.picks.push(i);s.linked.push(s.link);s.link=-1;
 if(s.picks.length===1)return show55();
 const [title,brief,log,...r]=incidents55[s.i],repaired=s.picks.filter(j=>j<2).length,proven=s.picks.filter((j,k)=>j<2&&s.linked[k]===j).length;
 const outcome=r.slice(0,2).map((row,k)=>row[s.picks.includes(k)?3:4]).join(' ');
 const answer=r.slice(0,2).map(row=>row[2]+'. '+row[3]).join(' ')+' '+reply60();
 startRound60({title:'Defend the rerun',kind:'debug',items:[{label:'Incident handoff',facts:brief+' '+s.picks.map(i=>r[i][2]).join('. ')+'.',change:outcome,ask:(repaired===2?'Both observed failures cleared. What still needs verification?':'Which failure remains? Explain how you would contain it.')+' '+decision60(),answer}],
 finish(round,mean){
  round.total=Math.round(25*repaired+10*proven+.30*mean);
  save60('debug',s.i,round.total,{repaired,proven,attempted:!!round.text[0]});
  round.summary=box60('<h3>'+html(title)+'</h3><p>'+repaired+' / 2 faults repaired · '+proven+' / 2 supporting records linked</p>'+hint60('25 points per correct repair, 10 per linked record and 30 for your handoff.')+s.picks.map((j,k)=>callout('Change '+(k+1)+' · '+r[s.linked[k]][0],r[j][2]+'. '+(j<2&&s.linked[k]===j?'Supported by this record.':'Check the evidence below.'))).join('')+r.map((row,j)=>fold((j<2?'Root cause':'Distraction')+' · '+row[0],codeText(row[1])+'<p>'+html((j<2?row[2]+'. ':'')+row[3])+'</p>')).join(''));
 },links:()=>button60('case55','Retry case',s.i)+button60('menu55','Other cases')});
}

