// Subtopic-specific traps for spoken cross-questioning. Values are interview examples.
const redFlags=[
`Does a placement test exercise the whole kit?|It proves the editor resolved the component. Netlist, simulate, stream out and verify one instance to check the rest of the path.
Could a display setting repair this rule violation?|Visibility cannot alter stored geometry. Check units, grid and rule limits independently.
Is a round trip through one editor conclusive?|Inverse mapping mistakes can cancel. Inspect actual layer and datatype pairs with an independent reader.
Why test more than the default PCell?|A legal default can conceal parameter interactions. Check boundary combinations, rejected inputs and generated terminals.
Can the dialog value differ from the netlist?|A callback or a unit conversion can change the emitted parameter. Trace it into the simulator input.
Does the model filename prove the selected corner?|Confirm the resolved include path, active section and simulator log against the intended corner.
Does success in the maintainer’s shell prove a clean install?|Private paths and caches can hide a missing dependency. Reproduce with a fresh supported environment.
Are zero error reports enough to qualify a kit?|Check that the intended inputs and rules ran. Include a known violation and a known clean example.
Can unchanged regression totals conceal a defect?|A resolved failure can be replaced by a new failure. Diff stable test identities, settings and verdicts.
Would you replace the previous kit in place?|Keep a reproducible prior build. Pilot the migration on representative libraries and define a rollback trigger.`,
`Does legal width guarantee a legal route?|Check spacing, enclosure, area, end effects and context separately. Width covers one constraint.
Does passing LVS prove identical electrical performance?|The comparison covers specified connections, devices and properties. Parasitics and operating conditions can still change performance.
Can connectivity alone rule out voltage stress?|Check device limits and legal voltage combinations, including startup, shutdown and isolation states.
Is equal total capacitance sufficient for correlation?|Compare coupling partners, distributed resistance and endpoint waveforms at the same corner.
Can metal added later protect a gate during an earlier etch?|Check the conductive path as it exists at the vulnerable manufacturing step under the applicable process rule.
Can average density pass while a local window fails?|Recompute the prescribed windows, steps, origins and exclusions. An average can conceal local voids.
What can matching error counts miss?|Compare rule identifiers, marker locations and geometry. Verify legal and violating boundaries independently.
Should a missing device be addressed by loosening comparison tolerances?|Inspect recognition layers and terminal mapping before reduction. Tolerances cannot restore an unrecognized device.
Do clean child blocks prove the assembled top is clean?|Boundary geometry, parent connections and inter-instance effects only exist in the assembled context.
Is agreement between two engines enough to overrule a third?|Align decks, options, hierarchy and inputs. Inspect the first semantic difference against the approved specification.`,
`Does zero overdrive imply zero current?|Subthreshold conduction persists. State the threshold definition and bias conditions.
Why might a square-law hand estimate fail?|Short-channel electrostatics, mobility reduction and velocity saturation may matter. State the model’s assumptions.
Can one capacitance describe every bias point?|Charge and terminal partition depend on bias, frequency and operating region.
Does twice the junction area mean twice the capacitance?|Sidewall capacitance depends on perimeter. Compare at fixed bias and account for both terms.
Is transconductance enough to predict voltage gain?|Include output conductance, external load, bias point and frequency.
Can repeating the typical corner measure mismatch?|Use an appropriate local variation model and independent samples. Separate systematic offsets.
Is the slowest corner necessarily worst for leakage?|Different metrics reach extrema under different conditions. Check each across supported combinations.
Does a good fit to training data prove the model is predictive?|Hold out devices, geometries or bias points and apply an independent application-specific limit.`,
`Will symmetric placement eliminate mismatch?|Symmetry helps systematic differences. Random spread still depends on device area and statistics.
Will a shared centroid cancel every gradient?|It balances first moments for linear variation. Curvature, orientation and boundary effects remain.
Can shielding degrade performance?|A shield can add capacitance or inject return noise. Check the shield potential and return impedance.
Do equal lengths imply matched delay?|Compare widths, layers, via counts, coupling, drivers and loads as well as length.
Can the smallest floorplan be worse?|Allow for current paths, local heating, sensitive nets, isolation and pin access.
Is a visible guard ring proof of effective isolation?|Trace the tap and metal return to the intended low-impedance reference. Check the process structure.
Do four vias guarantee equal current sharing?|Access geometry can crowd current. Inspect each branch at relevant temperature and load.
Could a DC drop check miss a supply problem?|Switching currents, package inductance and decoupling affect transient droop. Inspect peak activity.
Is nominal operation enough for a reliability claim?|Check allowed stress, duty cycle, temperature and supported extremes against process guidance.`,
`Is streaming a log always constant memory?|State how many keys and records you retain. A grouping table can grow with the input.
Can any Tcl argument list be replaced with a space-joined string?|Use Tcl lists and expand at the command boundary. Test spaces, braces and literal brackets.
Why can an old capture corrupt a parsed row?|Check the match result before reading captures. Test a malformed record between valid ones.
Why test a path containing spaces and a wildcard?|Unquoted expansion can split words and expand globs. Preserve argument boundaries and check return status.
Does empty output prove a clean input?|Verify path selection, permissions, errors and completion status before concluding there were no matches.
Can a successful regular expression match the wrong line?|Check anchors, token boundaries, misleading prefixes and truncated records.
Would you test a database edit in a shared library?|Use a disposable copy. Confirm view and access mode and compare database objects before and after.
Does a Git commit alone identify a reproducible run?|Include local changes, tool versions, external kit, configuration and generated inputs.
Does an exit status of zero prove signoff?|Execution success and verification success differ. Confirm current report identity, completeness and verdict.
Should a passing retry erase an earlier failure?|Keep both outcomes. Compare inputs and resolve nondeterminism before granting trust.`,
`How would you keep team credit accurate?|Name the shared objective, your own decision and a result that someone else could verify.
What if the audience cannot interpret a log?|Explain the impact and next decision first. Keep a reproducible example ready for technical review.
Can you close an issue after fixing one report?|Reproduce it, test a nearby control and show how a recurrence would be caught.
Is delivering an artifact the end of ownership?|Identify a user, acceptance test, handoff and follow-up on actual use.
How would you avoid taking credit away from peers?|State the division of responsibility, your own action and who verified the outcome.
What makes two interviews comparable?|Use job-relevant evidence and a shared rubric. Record independent observations before discussing opinions.
How would you measure increased independence?|Ask the learner to handle a related case unaided and explain when to escalate.
Should a majority vote settle technical disagreement?|Agree on a discriminating test, acceptance criteria and an accountable decision maker.
Whose commitment changes if you take on this task?|Name the displaced work and discuss a revised date or scope with its owner.
When does a risk exception expire?|Record an owner, affected scope, approval, review date and closure test.
How would you communicate uncertainty?|Separate observations from assumptions. Give the next decision point, owner and update time.
What would make the plan unsustainable?|Budget for review, support and variability. Compare actual throughput with commitments.
Can a metric improve while quality declines?|Check denominators and escapes. Pair throughput with rework or user impact.`
].map(text=>text.split('\n').map(s=>s.split('|')));
const trap=q=>q.sp75?[q.c.row[4],q.c.row[5]]:q.sc43?q.c.pairs[q.slot===7?6:7]:q.kit?['What assumption could mislead you?',q.kit.row[16]]:q.deck?[cases[q.id][2],q.deck.mistake]:redFlags[q.t][specialty[q.t].indexOf(q.sub)];
function criteria(q){
 if(q.t===5)return 'Use a real example or label it hypothetical. Show your contribution, the trade-off and an observable outcome.';
 if(q.kind==='Coding')return 'Trace an input, show the key operation and test a boundary or failure. Estimate time and memory where relevant.';
 return ['Explain the mechanism and state when it applies. Give an example you can defend.',
 'Give a reproducible procedure and a predicted result. Explain what would change your diagnosis.',
 'Compare alternatives, quantify the trade-off where possible and name a failure that would block adoption.',
 'State your decision, accountable owner, risk and evidence that would change your plan.'][q.mode];
}
const lvsPanel=[
 ['Scope','The geometry passed DRC. What defect could LVS still expose?','Two individually legal wires can remain separated where an electrical connection was intended. Look for a split net in the comparison.'],
 ['Extraction','No MOS devices were extracted. How would you find the first failing stage?','Confirm the top and nonempty input. Inspect active and gate inputs, device markers and derived recognition layers on one known transistor before comparison.'],
 ['Debugging','Which symptom points to a short rather than an open?','Two independent reference nets reaching one conductor suggest a short. One reference net mapping to disconnected pieces suggests an open.'],
 ['Properties','Four 2 µm fingers are compared to one 8 µm device. Can they match?','Check width convention, model, length, bulk and connected terminals. Verify that the qualified reduction rules allow merging. Inspect the raw devices first.'],
 ['Hierarchy','The block passes alone and fails at top level. What do you check first?','Map child ports to parent connections. Trace supplies, inherited labels, power domains and assumed parent-level connections. Compare a small assembled example with a flat control.'],
 ['Tool disagreement','Calibre and Pegasus disagree on the same cell. How would you investigate?','Freeze geometry, reference and top. Align deck releases and options, then compare recognized devices, terminal nets and reduction before final verdicts. Locate the first differing intermediate result.'],
 ['Automation','A job returned zero with no mismatch text. Would you record a pass?','Require a complete current report, expected top, executed checks and an explicit matching verdict. Classify missing or truncated evidence separately from a circuit mismatch.'],
 ['Signoff','What could a clean comparison miss, and how would you test the flow?','A comparison can omit parasitics, unchecked properties or excluded cells. Verify scope and run a clean reference and seeded open, short and wrong-device tests.']
];
function angles(q){const prior=legacyAngles(q);return typeof revisedAngles==='function'?revisedAngles(q,prior):prior;}
function legacyAngles(q){
 if(q.sp75)return follow75(q);
 if(q.sc43)return follow43(q);
 if(q.kit)return kitAngles(q);
 if(q.deck)return deckAngles(q);
 if(q.id==='0-1-1')return lvsPanel.map(([label,p,a])=>({label,p,a,context:''}));
 const [scenario,reply,push,defense,proof]=cases[q.id];
 const list=[],seen=new Set([q.q,q.c?.pairs[q.slot][0]]);
 const add=(label,p,a,context='')=>{
  if(!seen.has(p)&&list.length<8){list.push({label,p,a,context});seen.add(p);}
 };
 add('Scenario',scenario,reply);
 add('Pushback',push,defense,q.c?'':scenario);
 const verify=q.t===5?'What would you follow up on to see whether your response worked?':
    q.kind==='Coding'?'Give an example input and the expected result that would expose a faulty implementation.':
    [proofQuestions,proofQuestions,seniorProof,managementProof][q.mode][q.t];
 add('Evidence',verify,proof,q.c?'':scenario);
 add('Common trap',...trap(q));
 if(q.c)for(const pair of relatedPairs(q).slice(2,4))add('Cross-question',...pair);
 const near=related[q.t][q.sub];
 const idx=q.c?near.indexOf(q.c):Number(q.id.split('-')[2])%near.length;
 for(let n=1;list.length<8&&n<near.length;n++){
   const other=near[(idx+n)%near.length];
   for(const k of [[0,1,2,3],[2,1,3,0],[3,2,4,1],[4,3,1,0]][q.mode])add('Related case',...other.pairs[k],other.story);
 }
 return list;
}
