'use strict';
// Each row describes an independent physical, electrical and run-control defect.
// The two candidates for each repair are kept together in the author's fixture.
const investigations40=[
 ['Clock spine break','M3','width',52,48,
 'XBUF A CLK VDD VSS BUF','XBUF A CLK_2 VDD VSS BUF','M3 islands CLK and CLK_2 · via V2_17 absent',
 'Restore V2_17 on the clock landing','Rename CLK_2 as a global clock',
 'Requested top CLK_TOP · loaded CLK_TOP · 7 of 8 tile reports complete · NE aborted',
 'Rerun NE and reconcile eight tile IDs','Clear the seven completed tiles as a block',
 'Would widening the spine also restore the clock?','No. The via is a separate missing connection. Verify the V2 landing and continuity from XBUF after the width fix.'],
 ['Mirror with a floating body','M1','gap',36,31,
 'M2 OUT REF VSS VSS NMOS','M2 OUT REF VSS B_9 NMOS','Tap T9 is on B_9 · no contact to VSS',
 'Add the missing tap contact to VSS','Suppress the bulk terminal in comparison',
 'Required TT and SS · resolved TT and TT · section fallback enabled',
 'Resolve SS explicitly and reject fallback','Average the two TT measurements',
 'Which nets would you trace after the spacing fix?','Trace B_9 through the tap to VSS and make sure moving the metal did not short OUT to REF. A second TT run cannot replace SS.'],
 ['Pad bank pin drift','RDL','enclosure',15,12,
 'XPAD IO_3 P3 VIO PAD','XPAD IO_8 P3 VIO PAD','Pad shape connects to IO_3 · imported pin text reads IO_8',
 'Bind terminal text to the placed pad ID','Swap P3 and VIO on the reference',
 'Map release 4 required · map release 3 loaded from cached launch script',
 'Regenerate the launcher with map 4','Change the report header to release 4',
 'Could an enclosure marker explain the pin name?','The pad still connects to IO_3. Check transformed pin identity and repeat the import with map 4 separately.'],
 ['Poly resistor bypass','POLY','width',60,54,
 'R7 IN SENSE 1k','R7 IN IN 1k','Recognition body present · ideal sheet traverses resistor body',
 'Remove the resistor body from ideal sheet connectivity','Set resistance tolerance to 20%',
 'Run R42 requires 12 devices · dashboard reads R41 summary · R42 summary absent',
 'Require an R42 terminal report before publishing','Count the R41 summary as a cache hit',
 'What proves the device was not bypassed?','Verify two distinct terminal nets on the recognized resistor. An unmarked control stripe must stay a single conductor.'],
 ['Offset guard ring','M2','enclosure',20,13,
 'XGR SUB AVSS TAP','XGR SUB DVSS TAP','Guard ring contacts end on DVSS strap at cell R7',
 'Reconnect the R7 guard strap to AVSS','Merge AVSS and DVSS in the alias table',
 'Guard input requires 50/2 · actual layer 50/0 · marker population 0',
 'Correct the guard marker datatype and compare populations','Treat the zero-marker run as a pass',
 'How would you prove both rail isolation and tap continuity?','Extract separate AVSS and DVSS components, trace SUB to AVSS and insert a deliberate cross-tie in a failing control. Check coverage on 50/2.'],
 ['Mirrored crossbar','M4','gap',72,61,
 'XBAR D0 D1 Y SW','XBAR D1 D0 Y SW','Two data terminals sorted by world x after MY transform',
 'Carry D0 and D1 by master pin identity','Declare the data ports interchangeable',
 'Eight orientations requested · report set R0 R90 R180 R270 · mirrored jobs filtered out',
 'Restore and verify all four mirrored jobs','Duplicate the four rotation results',
 'Show a test that would fail only on a pin swap.','Drive D0 and D1 with different values and compare selected Y in paired mirrored and unmirrored layouts, then verify pin IDs before equivalence rules.'],
 ['Capacitor split after fill','M5','width',84,75,
 'C11 REF VSS 80f','C11 REF VSS 40f','Two 40 fF units expected · unit U2 lacks CAP_ID after fill',
 'Restore CAP_ID on U2 and extract both units','Double all extracted capacitor values',
 'Fill revision B requested · extraction opened prefill.gds · fill polygon count 0',
 'Pin extraction to the post-fill revision B stream','Reuse prefill parasitics for the filled design',
 'What would you rerun to separate recognition from parasitic change?','Use matched pre/post-fill geometry, check the two recognized units independently and compare coupling after recognition is stable.'],
 ['Switched rail leakage','M6','gap',100,88,
 'XSW VIN VSW EN PSW','XSW VIN VIN EN PSW','Global alias VSW=VIN applied before power-state checks',
 'Remove the cross-domain alias and trace the power switch','Drop the enable pin from the switch model',
 'ON and OFF required · OFF reported as skipped · summary says PASS',
 'Gate completion on explicit ON and OFF verdicts','Use ON-state continuity as proof of OFF isolation',
 'Which paired controls expose the false pass?','A valid switch must isolate in OFF and conduct in ON. Inject a metallic bypass and require an OFF failure without changing state coverage.'],
 ['Stacked-via reduction','M3','enclosure',25,21,
 'RPATH PAD TAP 2','RPATH PAD TAP 4','Four 8 ohm vias expected · reduction table keeps only two parallel cuts',
 'Retain all four cut identities before reduction','Scale the sheet resistance by half',
 'Approved RC corner CMAX · generated include CMIN · local override active',
 'Remove the override and verify resolved CMAX','Rename the CMIN report CMAX',
 'How can the total resistance be right while the model is still wrong?','A compensating sheet error could mask lost branches. Compare per-cut currents and a 1, 2, 4 cut sweep at fixed plate probe points.'],
 ['HV recognition leak','ACTIVE','width',96,90,
 'M9 D G S B NHV','M9 D G S B NLV','HV marker clipped at hierarchy boundary · flat reference retains HV',
 'Preserve the parent HV context at the child boundary','Compare NHV and NLV as a single model',
 'Full and incremental checks required · incremental cache key omits hierarchy options',
 'Rebuild the cache with hierarchy settings in its key','Keep all cached cells whose names match',
 'How do you distinguish a cache artifact from context clipping?','Cross cold and warm runs with flat and hierarchical views. Compare marker extent and device flavor at the same boundary with identical source geometry.'],
 ['Shield coupling discrepancy','M7','gap',90,81,
 'CSH BUS SHIELD 14f','CSH BUS VSS 14f','Reduction replaces floating SHIELD with ground before export',
 'Preserve the floating shield node in the coupled netlist','Compare only the capacitance totals',
 'Strict coupling threshold 10 fF · effective threshold 20 fF · report is from an unfiltered probe',
 'Regenerate the delivery at 10 fF and check retained edges','Certify the exported network from the unfiltered probe',
 'Which quantities should a reconciliation compare?','Check endpoint pairs, element values and shield connectivity before and after thresholding. A grounded capacitor has a different load under switching.'],
 ['Hierarchical well split','NWELL','enclosure',45,39,
 'MP1 O A VDD VDD PMOS','MP1 O A VDD NW_2 PMOS','Well islands split only with child boundary clipping at x=410',
 'Restore cross-boundary well continuity in the hierarchy operation','Force every well island to VDD',
 'A and B options enabled · switch log B silently overrides A · target A',
 'Reject conflicting switches and rerun option A','Accept whichever option completes last',
 'What is the negative control for the well repair?','A deliberate isolation gap must remain split. Compare flat and hierarchical connectivity near the seam while holding the option and context halo fixed.'],
 ['Dual-source release','M1','gap',50,44,
 'XIO VDDIO PAD VSS IO','XIO VDD PAD VSS IO','Supply template uses core strap for IO bank 2',
 'Assign IO bank 2 to the VDDIO template owner for correction','Approve one global alias for both voltage domains',
 '24 release jobs expected · 24 summaries · 22 distinct IDs · two duplicates',
 'Hold release until the two missing IDs have valid results','Accept the total of 24 green summaries',
 'A customer needs the unaffected bank today. What do you authorize?','Limit any release to independently qualified scope. Require evidence the unaffected bank shares neither faulty template nor missing checks. Name a rollback owner.'],
 ['Obsolete bump map','UBM','enclosure',32,22,
 'XB19 A19 DATA BUMP','XB19 A91 DATA BUMP','Bump map revision C required · assembly database uses swapped B19 and B91 from B',
 'Restore map C and reconcile both endpoints with assembly','Accept symmetric bump geometry as proof of pin equivalence',
 'Package and die coordinates must be in µm · package report exported in mil · overlay skipped',
 'Normalize units and require a three-anchor overlay check','Waive the overlay for a symmetric footprint',
 'What stops two teams from signing incompatible revisions?','Freeze a joint package and die manifest with units, mirror convention and map revision. Require a common connectivity diff and named signatories.'],
 ['Regression baseline drift','M2','width',40,37,
 'XREF BIAS VSS REF_V2','XREF BIAS VSS REF_V1','Release manifest specifies REF_V2 · library fallback loaded REF_V1',
 'Bind REF_V2 explicitly and rerun all dependent cells','Change the intended reference to REF_V1',
 'Candidate C compared with C · approved golden G stored separately',
 'Restore G as independent baseline and review every delta','Promote C immediately because C versus C is clean',
 'Which deliverables must be quarantined?','Hold results using the old library or self-comparison. Reproduce against G and the approved model, then require independent electrical review of unexplained changes.'],
 ['Isolation waiver escape','ISO','gap',110,103,
 'XISO A Y EN VISO ISO','XISO A Y EN VCORE ISO','VISO tie dropped by power intent export · default VCORE substituted',
 'Restore the VISO tie and verify domain propagation','Approve both supplies as interchangeable',
 'Exception only for macro C revision 2 · run applies wildcard C* to revision 4',
 'Restrict exceptions by instance, version and geometry','Extend the waiver to revision 4 without review',
 'What evidence do you request before lifting the hold?','Require correct power-state intent, an unwaived revision 4 report, proof that the spacing defect was fixed and a test in which a forbidden cross-domain tie fails.']
];

function measured40(row,corrected){
 const [,layer,type,min,original]=row;
 const actual=corrected?min:original;
 const gap=type==='gap',width=type==='width';
 const span=width?actual:gap?actual+100:actual+90;
 const scale=254/span,len=actual*scale,x=gap?63+50*scale:63;
 const rect=(left,y,w,h,c)=>'<rect x="'+left+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+c+'" fill-opacity=".27" stroke="'+c+'" stroke-width="1.5"/>';
 const edge=corrected?'#66edbc':'#ffb45d';
 return '<svg class="x40-plot" viewBox="0 0 380 156" role="img" aria-label="'+layer+' '+type+' '+actual+' nm, minimum '+min+' nm">'+
 '<text x="15" y="22">'+layer+' · '+type+'</text><text x="364" y="22" text-anchor="end">Min '+min+' nm</text>'+
 rect(63,43,gap?50*scale:254,62,'#78b6ff')+(gap?rect(x+len,43,50*scale,62,'#78b6ff'):width?'':rect(x+len,59,44*scale,30,'#69f3da'))+
 '<path d="M'+x+' 80v48m0 -7h'+len+'m0 7V80" fill="none" stroke="'+edge+'" stroke-width="1.4"/><text x="'+(x+len/2)+'" y="143" text-anchor="middle" style="fill:'+edge+'">'+actual+' nm</text></svg>';
}
function incidentPlan40(row){
 const [,layer,type,min,actual]=row;
 const physical=type==='gap'?'Increase the edge gap':type==='width'?'Widen the local neck':'Increase the left enclosure';
 const wrong=type==='gap'?'Shorten both lines without moving their facing edges':type==='width'?'Lengthen the wire at the same width':'Extend only the right enclosure';
 return [physical+' on '+layer+' by '+(min-actual)+' nm',wrong,row[8],row[9],row[11],row[12]];
}
const room40=()=>desk().investigations??={selected:0,work:{}};
function currentRoom40(){
 const room=room40(),i=data.mode*4+room.selected,r=investigations40[i];
 const s=room.work[i]??={choices:[],runs:0};
 return {s,r,i};
}
function inspect40(choices){
 return [0,2,4].map(k=>choices.includes(k)&&!choices.includes(k+1));
}
function investigationsPage40(){
 const {s,r,i}=currentRoom40(),room=room40(),actions=incidentPlan40(r),out=s.report||[false,false,false];
 const order=[[3,4,1,2,5,0],[2,0,5,3,1,4],[1,5,4,0,3,2],[4,2,3,1,0,5],[5,3,0,4,2,1]][i%5];
 const choice=selectBox('incident40',investigations40.slice(data.mode*4,data.mode*4+4).map((c,j)=>[j,c[0]+(room.work[data.mode*4+j]?.pass?' ✓':'')]),room.selected,'Investigation');
 const [,,,,,required,extracted,detail,,,log,,,question,key]=r;
 const labels=['First observation','Repair plan','Isolation strategy','Release decision'];
 return '<div class="x40-row">'+choice+action('hNextCase','Next investigation','btn secondary small')+'</div>'+
 '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel(r[0],'Synthetic evidence','cyan')+
 '<p>Three independent defects block this handoff. The diagram shows the critical cross-section. All lengths are in nm and equality passes.</p>'+
 measured40(r,out[0])+'<h3>Connectivity diff</h3>'+codeText('Required    '+required+'\nExtracted   '+(out[1]?required:extracted))+
 '<p class="desk-caption">'+html(out[1]?'Connectivity restored in the model.':detail)+'</p><h3>Run log · baseline</h3>'+codeText(log)+
 (s.report?callout('Latest simulated run · '+s.runs,['Geometry','Connectivity','Run controls'].map((v,k)=>v+' '+(out[k]?'passed':'failed')).join(' · ')):'')+'</section>'+
 '<section class="card desk-card">'+coachLabel(labels[data.mode],s.choices.length+' / 3 selected','purple')+
 '<p>'+html(trackPrompt())+' Select exactly three changes, then rerun the original case with those changes.</p><div class="answers">'+order.map((j,k)=>
 action('hPatch','<b>'+String.fromCharCode(65+k)+'</b><span>'+html(actions[j])+'</span>','choice x40-choice',j,'aria-pressed="'+s.choices.includes(j)+'"')).join('')+'</div>'+
 '<div class="actions desk-foot">'+action('hRerun',icon('play',16)+'Rerun checks','btn primary small','',s.choices.length===3?'':'disabled')+
 action('hResetCase','Start over','text-btn')+'</div><div role="status">'+
 (s.pass?'<p class="passed">All three checks passed.</p>'+callout('Defend the fix',question)+fold('Compare answer','<p>'+html(key)+'</p>'):
 s.report?'<p class="failed">Review the failing checks on the left. Change your repair set and rerun.</p>':s.runs?'<p>Changes pending. The diagram shows the original case.</p>':'')+
 '</div></section></div>';
}
function incidentAction40(op,n){
 const {s,i}=currentRoom40();
 if(op==='hNextCase')room40().selected=(room40().selected+1)%4;
 if(op==='hPatch'){
  if(s.choices.includes(n))s.choices=s.choices.filter(k=>k!==n);
  else if(s.choices.length<3)s.choices.push(n);
  else return toast('Deselect a change before adding another.');
  delete s.report;delete s.pass;
 }
 if(op==='hResetCase')delete room40().work[i];
 if(op==='hRerun'&&s.choices.length===3){
  s.report=inspect40(s.choices);s.runs++;s.pass=s.report.every(Boolean);
 }
 drawHub40();
}
