// Each topic starts with interview prompts and ends in multiple choice drills.
// Fields are prompt | answer guide | correct choice | three alternatives.
// A prompt with no choices is a spoken practice question.
const roles = ['Fresher','Engineer','Senior Engineer','Manager'];
const tracks = [
 ['PDK Fundamentals','Physical Verification','Device Physics','Analog Layout','Scripting & Automation','Behavioral & HR'],
 ['PDK Integration','DRC & LVS Debug','Device Modeling','Layout & Extraction','EDA Automation','Project Experience'],
 ['PDK Architecture','Signoff Strategy','Model Qualification','Parasitic Correlation','Flow Architecture','Technical Leadership'],
 ['PDK Release Planning','Verification Risk','Model Governance','Cross-team Delivery','Automation Strategy','People Management']
];
const questions=[];
function topic(mode,t,lines){
  lines.trim().split('\n').forEach((line,i)=>{
    const [q,a,...picks]=line.split('|');
    if(!q||!a||![0,4].includes(picks.length)) throw Error('Check content for '+q);
    const id=mode+'-'+t+'-'+i;
    const choices=picks.slice();
    if(choices.length) {
      const pos=(i*3+t+mode*3+1)%4;
      choices.splice(pos,0,choices.shift());
    }
    questions.push({mode,t,id,q,a,choices,key:picks[0],label:tracks[mode][t]});
  });
}
topic(0,0,`
What is a PDK, and why does a designer need it?|A process design kit translates a foundry process into data and tools a designer can use. For example, I can draw a transistor with a parameterized cell, simulate it with the supplied model and check its layout with the process rule decks.
What would you look for inside a new PDK?|I would start with the release notes and tool compatibility table. Then I would locate the technology files, layer maps, device library, simulation models, verification decks and examples for the selected process option.
How does a layer map affect a GDS export?|It translates design layers and purposes to stream layer numbers and datatypes. A wrong entry can send a valid drawing to a layer the verification deck ignores. I would round-trip a small test layout and inspect the output.
Explain a PCell using a MOS transistor.|A parameterized cell generates geometry from inputs such as width, length and finger count. Changing the finger count can change diffusion sharing, contacts and routing. I would verify the generated shape and its extracted dimensions.
How does a technology file differ from a DRC deck?|The technology file configures the editor with layers, units and constraints. A design rule checking deck evaluates geometry against encoded rules. A drawing can snap to the editor grid and still fail a spacing check.
What is a process option?|It is a supported manufacturing configuration such as a particular metal stack or additional device family. I would check that the technology file, models and rule decks all describe that configuration.
How would you test your first PDK installation?|Open an example in a clean setup, instantiate a supported device, export the layout, run DRC and LVS and simulate a simple circuit. Record the versions and compare the results with the kit’s example outputs.
Which PDK component generates geometry from width and length?|A PCell creates a layout from validated parameter values. A compact model predicts electrical behavior.|PCell|SPICE model|Layer map|LVS report
What maps an editor’s layer and purpose to a GDS layer and datatype?|The stream map carries layer identities between representations. Verify it with a round trip.|Stream layer map|Model library|Extraction report|Timing library
`);
topic(0,1,`
Can a layout pass DRC and fail LVS? Give an example.|Yes. Two legal metal routes can be separated by a legal gap where a connection was intended. Geometry checks may pass while the extracted circuit has an open compared with the schematic.
Walk through an LVS run from inputs to report.|Select the top cells, layout, source netlist and matching rule deck. Extract devices and connectivity from the layout, compare the resulting netlist with the source and inspect unmatched nets, devices and properties.
How would you distinguish a short from an open in a report?|A short joins nets that should be separate. An open splits a net that should be continuous. I would cross-probe the suspect net, inspect vias and junctions, and verify the repair in a new run.
What is a derived layer in physical verification?|It is computed from other geometry. For a simple MOS process, the overlap of gate material and active diffusion can be a starting point for gate recognition. Additional markers determine the device type.
What do width, spacing and enclosure measure?|Width checks the thickness of a shape. Spacing checks the gap between features. Enclosure measures how far an outer layer extends around an inner shape, for example metal around a via.
Why might LVS report a transistor width mismatch?|Check units, the convention for width per finger versus total width, parallel device reduction and the actual gate geometry. Compare one extracted device with its intended schematic entry before changing anything.
What can cause a large number of errors at the start of an LVS run?|A wrong top cell, missing library or layer mapping issue can propagate into many mismatches. I would check the run log, input versions and device counts before chasing individual markers.
Which check compares the extracted layout netlist with the schematic?|Layout versus schematic compares devices and connectivity with a reference circuit. DRC checks geometric rules.|LVS|DRC|PEX|STA
Which layout issue is most likely to cause an open circuit?|A required via connects routing layers. Leaving it out can split a net into two disconnected pieces.|Missing via|Wide metal|Extra metal bridge|Excessive overlap
`);
topic(0,2,`
Name the four terminals of a MOSFET and explain the body connection.|The terminals are gate, drain, source and body. The gate controls channel charge. The body forms junctions with source and drain, and its bias influences threshold voltage.
What is threshold voltage?|It is a reference gate-to-source voltage associated with channel inversion under specified conditions. The extracted value depends on the measurement convention and bias. Subthreshold current still flows below it.
How does a CMOS inverter work?|A low input turns on the PMOS pull-up and turns off the NMOS pull-down, driving the output high. A high input reverses the roles. Both devices can conduct briefly during a transition.
What does a process corner represent?|A corner is a model set representing a specified combination of process variations. I would combine the required models with supply and temperature points and check each circuit specification.
What is the body effect in a bulk NMOS?|Increasing the reverse bias between source and body generally increases the threshold voltage. At a fixed gate-to-source voltage, that can reduce inversion charge and drive current.
When does an ideal long-channel NMOS enter saturation?|For a device above threshold, the textbook boundary is VDS = VGS − VTH. At higher VDS the channel pinches off near the drain. Short-channel devices need the supplied model for accurate prediction.
What does the V in a PVT sweep represent?|A PVT sweep varies process, supply voltage and temperature to examine operating limits.|Voltage|Velocity|Via count|Volume
Which MOS terminal primarily controls channel inversion?|The electric field from the gate changes the surface charge across the gate dielectric.|Gate|Drain|Source|Body contact
`);
topic(0,3,`
Why use a common-centroid layout?|Interleave equal unit devices so the weighted centers of the groups coincide. A linear spatial gradient then shifts their averages similarly. Routing, orientation and local surroundings still matter.
What is a guard ring used for?|A contacted ring tied to an appropriate low-impedance potential can collect injected substrate current and improve isolation. Polarity, placement and spacing depend on the process.
Why add dummy elements at array edges?|They make the surroundings of active edge elements more similar to interior elements. I would follow the kit’s rules for tying the dummies and verify how the extractor treats them.
Why can a circuit slow down after layout?|Wires and vias add resistance and capacitance. Added loading and RC delay can shift poles or slow transitions. Compare pre-layout and extracted simulations using the same stimulus and corner.
How would you lay out a matched current mirror?|Use identical units, common orientation and similar surroundings. Match gate and source routing, provide suitable contacts, and inspect drain voltage differences and extracted resistance.
Why place several vias on a supply connection?|Parallel paths can reduce effective resistance and share current. Check enclosure, current limits and current distribution in the surrounding wires.
Which arrangement helps cancel a linear spatial gradient in a matched pair?|Equal unit arrays with coincident weighted centers experience the same average linear gradient.|Common centroid|One-sided routing|Unequal orientation|Separated groups
What does RC extraction add to a connectivity-only netlist?|It models parasitic resistances and capacitances from the physical interconnect.|Wire resistance and capacitance|Clock constraints|Manufacturing masks|Pin names only
`);
topic(0,4,`
How would you summarize hundreds of LVS logs using Python?|Enumerate runs, parse each report with a tested adapter and emit a row with run ID, top cell, status and evidence. Keep missing and incomplete outputs separate from genuine mismatches.
How do you process a report too large to fit in memory?|Read one line at a time, track the active section and keep only counts and selected examples. Write detailed output incrementally and test the last section when the file ends.
When would you use a regular expression in a report parser?|I would match a stable summary line with anchored fields. Test whitespace, negative cases and version changes. Use explicit state for nested sections so text in a warning cannot masquerade as a result.
Why keep scripts under version control?|A commit identifies the exact implementation that produced a result. A small reviewed change with fixtures lets another engineer reproduce a failure or revert a regression.
How would you run the same check for a list of cells?|Validate the cell list, create a separate run directory for each cell and invoke the tool with an explicit argument list. Capture exit status and logs, then collect results in input order.
A truncated report contains no mismatch lines. How should a parser classify it?|Without completion evidence, absence of errors proves very little. Record an incomplete run and preserve its log.|Incomplete|LVS clean|Waived|Mismatch confirmed
Which Python approach uses the least memory for counting lines in a huge log?|Iteration reads the file incrementally and keeps just a counter and the current line.|Iterate over the file|Read all lines into a list|Sort the whole report|Duplicate the file in memory
`);
topic(0,5,`
How would you introduce yourself as a PDK intern in 45 seconds?|Start with your M.Tech focus and your PDK team role. Describe one approved task, your contribution and what you learned. End with the type of verification or automation work you want to own next.
Tell me about a bug you investigated during your internship.|Use a real example. Set up the symptom, explain your first hypothesis and name the test that changed your mind. Finish with how you confirmed the fix. Keep company names and process details private.
How do you ask a senior engineer for help?|Explain what you expected, what happened and what you have tried. Offer a small sanitized example and ask one precise question. Follow up with the result and add the lesson to your notes.
Describe a time you received difficult feedback.|Pick a concrete review comment. Explain why it mattered, what you changed and how you verified the change. Mention one habit you adopted in later work.
Why do you want to work in PDK development?|Connect the interface between device physics, layout and software with one task you enjoyed. Name an engineering problem you want to learn to solve and why it matters to designers.
Which example best shows your individual contribution?|A specific action and its test give the interviewer something concrete to evaluate. Use only facts you can support.|I added a failing test and verified the fix|We worked hard|The team delivered a kit|I attended every meeting
What should you share when an interviewer asks about a confidential deck?|Use a made-up layout and public concepts to explain your reasoning. Keep proprietary values and material private.|A synthetic example|Internal rule text|A customer layout|A private release log
`);
topic(1,0,`
A kit upgrade breaks an existing layout. How do you isolate the change?|Freeze the failing design, tool and environment. Reproduce with the previous and candidate kits. Diff the resolved technology files, PCells and maps, then reduce the issue to a small reproducer with a known expected result.
A PCell opens correctly but exports empty geometry. What do you inspect?|Check evaluation warnings, generated layers, selected view and stream map. Compare an explicit polygon and an instance on the same layer. Read the exported file in a clean environment to isolate display issues.
How do you qualify a new via generator?|Sweep legal sizes, array dimensions and boundary cases. Check cuts, pitch, enclosure and grid alignment. Verify expected failures for unsupported inputs and test connectivity after export and reimport.
Two users see different layers in the same design. What is your first check?|Compare resolved technology bindings and layer-purpose display files. Inspect actual polygon counts and stream identities. A visibility preference can hide valid data without changing geometry.
How would you migrate a library to a new metal stack?|Inventory layer usage, map supported equivalents and flag removed features. Migrate a copy, regenerate dependent cells, verify connectivity, repeat extraction and secure review for electrical changes.
A width changes by a factor of 1,000 after import. Where do you start?|Compare user units, database units and scaling at both file boundaries. Export a square of known size and measure it after each conversion.
How do you publish a reproducible integration failure?|Provide the smallest approved layout, exact invocation, resolved kit and tool builds, expected and actual results and a single command to verify the fix. Remove unrelated design data.
Which experiment best isolates a regression in a PDK update?|Keep the design, command and tool fixed. Switching just the kit makes the outcome interpretable.|Change only the kit version|Replace all tools|Use a different design|Upgrade the host too
What is the most direct test for geometry lost on export?|Reading the stream in a clean session reveals what was written. Compare both layer identities and polygon coverage.|Round-trip a known pattern|Restart the editor|Change the theme|Run timing analysis
`);
topic(1,1,`
How would you debug an LVS short involving two power domains?|Confirm how global names are expanded. Trace a path between the domains in the extracted network, inspecting labels, vias, abutting cells and bulk ties. Fix the cause and rerun with an intentional separation test.
A device is extracted as the wrong threshold flavor. What do you check?|Inspect implant or marker coverage, the stream mapping and overlaps used for recognition. Compare against a known-good isolated transistor and confirm the variant name in the source netlist.
How do you test a minimum-spacing rule at its boundary?|Construct pairs one database step below, at and above the threshold. State the expected result for the exact inequality. Add line ends, corners and any applicable exceptions as separate cases.
Why might hierarchical LVS fail when a flat run passes?|Check subcircuit boundaries, pin definitions, repeated cells, missing views and connectivity through the parent. Reduce to two instances to expose connections that depend on surrounding geometry.
How do you triage a difference between two LVS tools?|Match the inputs, deck intent and run options. Compare extraction counts and intermediate netlists before reduction, then inspect device equivalence, property tolerances and name normalization.
A diode disappears after a deck change. How do you narrow the issue?|Start with a known diode test structure. Inspect the derived recognition regions and terminals in both decks. Test the relevant marker present and absent, then compare extracted device class and connectivity.
What evidence do you need before accepting a DRC waiver?|Confirm the exact rule and context, identify the approving authority, record the justification and scope and set a review condition. Verify nearby real errors remain visible.
A required top-level pin is missing in extraction. What do you check first?|A supported text layer and correct attachment determine whether a label is recognized as a port.|Pin layer and label attachment|Metal density alone|Clock uncertainty|Model temperature
Which test catches an off-by-one-grid error in a spacing rule?|Testing both sides and the exact threshold exposes strict versus inclusive comparisons.|Three adjacent boundary values|One large legal gap|A single overlapping pair|Only the maximal size
`);
topic(1,2,`
How would you validate a MOS model update?|Sweep gate and drain voltage across representative lengths, widths and temperatures. Compare current, transconductance and leakage with reference curves and check a few circuits with explicit tolerances.
What is the difference between mismatch and process variation?|A process component can shift devices together. Local mismatch introduces differences between nearby nominally identical devices. Check the supplied statistical model and run each contribution separately when supported.
A simulation reports an unknown device model. How do you debug it?|Read the emitted netlist and follow the model name through the selected library section and include chain. Verify file order, spelling and supported simulator syntax in a minimal test.
Why compare operating points before transient waveforms?|A change in bias current or region can explain downstream timing or gain differences. Compare terminal voltages, currents and small-signal parameters first, then isolate dynamic effects.
What does transconductance tell you at a bias point?|It is the local change in drain current per change in gate-source voltage at fixed other biases. Estimate it from the slope of a fine sweep and compare it with the reported operating point.
What quantity is the local slope of ID versus VGS at fixed VDS and body bias?|Small-signal transconductance is this partial derivative evaluated at the operating point.|Transconductance|Output resistance|Threshold voltage|Gate charge
Which experiment isolates local device-to-device spread?|With global process fixed, mismatch-only samples estimate local differences for the specified model.|Mismatch-only Monte Carlo|One typical run|A supply sweep|A transient restart
`);
topic(1,3,`
How do you debug an extracted circuit with twice the expected delay?|Match corner, load and stimulus. Compare schematic, C-only and full RC results. Rank the largest parasitics on the critical net and inspect routing and duplicated loads.
How can coupling affect two adjacent signal wires?|Voltage transitions on one net inject charge through mutual capacitance. The effect depends on relative switching direction, timing and driver strength. Compare quiet and switching aggressor cases.
How would you reduce voltage drop in a long supply path?|Identify the dominant wire and via resistances and the current each segment carries. Evaluate wider or higher metal, added parallel paths and via arrays. Repeat extraction and current checks.
How do you check whether dummy fill affected a sensitive net?|Use the same extraction settings before and after fill. Compare ground and coupling components, inspect the nearby fill geometry and simulate the resulting circuit response.
Why might two matched devices have unequal source resistance?|Unequal contact counts, shared diffusion geometry or asymmetric routing can add different parasitics. Compare extracted paths back to a common reference and rebalance them.
Which comparison isolates the incremental impact of wire resistance?|With the capacitance network and conditions held fixed, adding wire resistance isolates its incremental effect.|C-only versus full RC|Two unrelated designs|Two supply voltages|Two schematic symbols
What evidence best explains a change after fill insertion?|A controlled comparison on the affected net links nearby fill with a change in its parasitic loading.|Before and after extracted capacitance|The file name|The shape color|The simulator banner
`);
topic(1,4,`
Design a common report format for ICV, Pegasus and Calibre.|Use tool-specific adapters to produce run ID, version, top cell, completion, comparison verdict, counts and source evidence. Retain raw statuses for ambiguous cases and test each adapter against approved examples.
How would you prevent stale reports from looking like successful reruns?|Use unique output directories and attach run identifiers. Require the current run’s completion evidence before consuming its report. Keep launch failures distinct from design mismatches.
How do you parallelize a regression with limited licenses?|Use a bounded queue sized to licenses and memory. Log wait and execution time separately, add bounded retries for transient resource failures and avoid rerunning deterministic mismatches.
How do you test a parser across tool versions?|Build sanitized fixtures for clean, dirty, incomplete, warning-only and changed summary formats. Assert both status and evidence location. Reject unfamiliar formats explicitly.
How would you speed up a slow report collector?|Measure file discovery, reading, parsing and writing independently. Remove repeated scans, stream large files and batch writes. Validate identical output against the baseline before claiming a speedup.
Which key best prevents two cells from overwriting each other’s results?|A run-specific folder with a unique cell identifier isolates outputs even during parallel execution.|Run ID and cell ID|Today’s date|Tool name|Current user
A tool exits normally but reports mismatches. How do you classify the run?|Tool completion and design verdict describe different things. Record both independently.|Completed with mismatches|Clean|Launch failed|Still running
`);
topic(1,5,`
Describe a tool you built that another engineer actually adopted.|Explain the original task and friction, who tried the first version and what changed after their feedback. Cite observed usage and a measured result if available.
How do you handle a bug report you cannot reproduce?|Acknowledge the impact, gather versions and a minimal example and compare environments. Agree on the next checkpoint and keep the reporter informed until both sides verify closure.
How do you explain an LVS issue to a circuit designer?|Identify the intended connection and show the extracted difference on a small example. Explain its consequence, propose the smallest repair and agree who verifies it.
Two urgent tickets arrive before release. How do you prioritize?|Assess tapeout impact, scope, reproducibility and availability of a workaround. Explain the order to both requesters and escalate a capacity conflict with options.
Tell me about an incorrect assumption in your automation.|Pick an actual assumption, the input that broke it and how you recognized the error. Show the new regression test and explain how future failures become visible.
What makes a speedup claim credible?|Use the same workload, environment and correctness checks. Compare multiple runs and report variability.|Repeated controlled measurements|One best-case run|A colleague’s estimate|Fewer lines of code
What should a useful issue handoff include?|A teammate can act immediately when they have reproducible evidence and know the next decision.|Reproducer, owner and next check|Only a log archive|Only the ticket title|A long meeting transcript
`);
topic(2,0,`
How would you support three toolchains with one PDK specification?|Maintain shared layer, device and rule identities with explicit units and versioning. Generate tool views where semantics match. Test remaining tool-specific logic against common positive and negative fixtures.
How would you evolve a PCell interface without breaking old libraries?|Archive representative instances and serialized parameters. Keep stable defaults or provide a versioned migration, compare geometry and connectivity, and publish a rollback path for unsupported cases.
How do you gate a release with dozens of process options?|Map dependencies, run core checks on every supported option and expand tests around changed interactions. Use risk-based combinations for expensive checks and disclose the configurations actually exercised.
How do you prevent a layer alias from changing device recognition?|Define canonical roles and validate aliases at conversion boundaries. Test colliding names and overlapping purposes in stream, editor and extraction views. Block unintended many-to-one mappings.
What is your design for tracing a foundry change to its consumers?|Assign stable requirement IDs. Link each change to affected artifacts, generators, tests and downstream owners. A release report should show both expected changes and unexplained differences.
Which artifact best exposes a breaking PCell change?|Reloading old instances tests stored parameters and geometry compatibility in the new environment.|A library of prior instances|A new empty view|Only the new manual|A tool splash screen
Which check catches unintended layer collisions early?|A mapping validator can detect two distinct drawing roles being written to a single unsupported destination.|Unique mapping validation|Circuit simulation|A timing exception|A density histogram
`);
topic(2,1,`
How would you resolve contradictory signoff results across engines?|Establish supported versions and align rule intent. Reduce the difference to one structure, compare derived layers or intermediate netlists, then resolve the expected result with the rule owner and add a cross-engine test.
How do you demonstrate that a rule fix did not mask real violations?|Pair the failing example with adjacent legal and illegal cases. Compare marker locations and rule IDs on a representative corpus and investigate every removed violation outside the intended change.
A deck optimization cuts runtime by 40 percent. What must remain invariant?|Check device and property equivalence, connectivity, marker semantics, waiver scope and error handling. Repeat measurements across different hierarchy depths and record peak memory as well as time.
How do you validate device reduction for parallel MOS devices?|Exercise matched and distinct gate, source, drain and body nets, variant markers, length and width combinations. Compare pre-reduction devices and verify that deliberately inequivalent devices stay distinct.
A late rule update affects one stack. What evidence permits a limited rerun?|Trace changed code and shared dependencies to affected configurations. Demonstrate isolation using controls on unchanged stacks, run the affected checks and obtain approval for any reduced signoff scope.
What best detects a silently disabled check?|A known violating structure must produce the expected marker. A clean layout alone cannot show that the check ran.|A deliberate violation|An empty top cell|A shorter runtime|A legal shape
Why compare marker geometry when counts match?|One new error can replace a previous error without changing the total. Location and rule identity expose that substitution.|A count can hide different errors|Counts are always invalid|It reduces polygon count|It removes hierarchy
`);
topic(2,2,`
How would you set model acceptance limits?|Translate circuit sensitivities and measurement uncertainty into limits by bias, geometry and temperature. Combine absolute floors near zero with relative limits elsewhere and reserve independent validation structures.
A model matches ID but misses analog gain. What do you inspect?|Compare derivatives such as transconductance and output conductance at the actual bias. Inspect body bias and parasitic effects, then separate intrinsic device discrepancies from circuit loading.
How do you validate model bin transitions?|Sweep just below and above each geometry boundary. Compare current, derivatives and charge over the operating range. Investigate discontinuities and test exact boundary selection in supported simulators.
When are more statistical samples insufficient?|Additional samples reduce sampling noise. A missing correlation, unsupported geometry or biased distribution persists. Compare model assumptions with measured joint distributions and separate uncertainty sources.
What would you include in a silicon correlation report?|Record lot and measurement conditions, geometry, model versions and de-embedding choices. Plot residuals against bias and geometry, show independent holdout results and state unsupported regions.
Which metric is robust for a current reference close to zero?|An absolute tolerance floor prevents small denominators from dominating a relative comparison.|Absolute plus relative tolerance|Percent error alone|Runtime|Sample count alone
What should be reserved for final validation of a model fit?|Independent measurements test generalization beyond the samples used to fit parameters.|A holdout dataset|Only fitting points|An identical copy|Only the nominal curve
`);
topic(2,3,`
How would you correlate an RC extractor with a reference solver?|Use isolated patterns for spacing, width, thickness, adjacent layers and shielding. Compare per-unit-length resistance, ground and coupling capacitance, then validate on unseen patterns and realistic nets.
Two extractors agree on total capacitance but disagree on delay. Why?|Check the distribution of capacitance along the resistance network, treatment of coupling and pin placement. Compare unreduced networks under identical switching assumptions.
How do you evaluate parasitic network reduction?|Compare delays, noise and sensitive analog transfer functions across representative loads and corners. Establish error budgets and measure the runtime and memory savings for each setting.
How would you debug a discontinuity in a spacing sweep?|Check exact generated distances after snapping, interpolation boundaries and coupling cutoffs. Refine the sweep near the jump and compare with a reference solution.
What can go wrong at a hierarchical extraction boundary?|Boundary wires may lose external coupling or be double counted. Use a flat control, identify ownership of crossing interactions and compare both connectivity and capacitance partitions.
Which measurement isolates an inter-wire coupling discrepancy?|A pairwise comparison on the same conductors avoids hiding an error in the total ground-plus-coupling sum.|Mutual capacitance|File size|Pin count|Layout area
What is the best control for a hierarchy-specific extraction issue?|Using the same small design flat removes the cell boundaries while retaining the physical geometry.|Flattened equivalent layout|Different metal stack|Another chip|Unrelated corner
`);
topic(2,4,`
Design a regression service for multiple verification engines.|Separate job planning, execution adapters, evidence storage and comparison. Use immutable inputs, bounded resources and versioned result schemas. Keep a replay path for disputed verdicts.
How do you make a cache safe for signoff regressions?|Include all resolved inputs, deck dependencies, tool build, environment switches and configuration in the key. Reuse only complete results and periodically compare fresh runs with cache hits.
How would you roll out a new comparison engine?|Run it alongside the accepted path on a fixed corpus. Classify disagreements, add fixtures and agree on exit criteria. Stage adoption with a rapid revert mechanism and visible ownership.
How do you diagnose intermittent regressions?|Replay the same frozen job in isolation and under load. Vary scheduling, directories and resource limits independently. Track all attempts and keep the original failure available.
How do you prioritize coverage improvements?|Map escaped defects to missing cases, examine high-impact dependencies and challenge assumptions with controlled faults. Measure detection of relevant errors per unit of runtime.
What must invalidate a cached verification result?|Included deck files affect the check semantics even if the main command line is unchanged.|A changed included rule file|A dashboard theme|A local bookmark|A report viewer resize
Which rollout provides evidence before switching tools?|A shadow run compares both verdicts on the same workload without changing the authoritative path.|Shadow comparison|Immediate replacement|Deleting old reports|Single demo
`);
topic(2,5,`
How do you influence a team you do not manage?|Identify a shared problem and agree on a measurable outcome. Offer a small pilot, incorporate objections and give the adopting team clear ownership and support.
A junior engineer keeps patching symptoms. How do you coach them?|Work through one incident together. Ask them to state a hypothesis, design a discriminating test and explain what would disprove it. Have them own the next review with feedback.
When do you reject a technically elegant redesign?|Compare migration risk and ownership cost against the observed problem. A smaller change can be preferable if it meets the requirement and keeps the release reversible.
How do you lead a review when data is incomplete?|Separate observations from assumptions, identify decisions that can wait and assign tests for the unknowns that could change the outcome. Record the decision owner and review date.
Describe a disagreement with a design lead.|Use a real case. Show the competing objectives, the evidence each side trusted and the decision you made together. Include a consequence you learned from.
What is the strongest outcome of technical mentoring?|Independent diagnosis and clear reasoning on a new case demonstrate transferable capability.|Independent problem solving|More meetings|A longer guide|Faster copying
What best resolves two competing technical proposals?|A shared workload and agreed success measures make the trade-offs visible to both teams.|A pilot with agreed criteria|Seniority alone|Slide count|A vote before testing
`);
topic(3,0,`
A PDK release conflicts with a customer tapeout. How do you decide what ships?|Identify affected customers, the severity of each change and the evidence available for their configurations. Compare a pinned release, qualified patch and delay. Name the decision owner, communication plan and rollback criteria.
How do you define readiness for a kit release?|Require ownership of the support matrix, traceable input versions, relevant passing regressions, disposition of anomalies and complete migration guidance. Designate who can accept residual risk.
How do you plan support for a legacy PDK?|Map active products, commitments and migration blockers. Establish a support window and criteria for critical fixes, communicate milestones and verify a supported path for remaining users.
How would you allocate capacity between new process work and support?|Estimate the cost of interruptions and scheduled work from past demand. Reserve a rotating support allocation, protect critical milestones and adjust using queue age and delivery outcomes.
What would your first month leading a PDK group look like?|Meet design, foundry and CAD partners. Review recent incidents and upcoming tapeouts, identify single-owner dependencies and agree on a few measurable improvements with the team.
Which decision needs explicit ownership before release?|Residual risk needs a named approver who understands affected configurations and consequences.|Acceptance of unresolved risk|Slide layout|Demo order|Meeting room choice
A deadline moves forward. What is the first planning decision?|Determine the smallest useful qualified scope and the evidence required. Changes in scope must be clear to consumers.|Review scope and exit criteria|Drop all reviews|Hide failing tests|Assume overtime
`);
topic(3,1,`
A critical LVS false pass is discovered. What happens in the first hour?|Assign an incident lead, preserve the reproducer, identify affected releases and alert teams to pause reliance on those results. Establish a verified alternate check if available and schedule the next update.
How do you decide whether a rule exception is acceptable?|Ask for the exact geometry, manufacturing impact, scope and expiry. Involve the responsible authority and affected design owner. Document the decision and require an auditable way to revisit it.
An engineer reports a possible issue hours before signoff. What do you do?|Protect time for rapid reproduction and acknowledge the escalation. Assess severity and affected configurations, establish a decision deadline and hold the affected signoff if essential evidence is missing.
How do you communicate an unresolved technical risk to leadership?|State what could happen, who is exposed, the confidence in the evidence and the time available. Offer options with consequences and a specific decision request.
What makes a post-incident review effective?|Reconstruct the timeline and the controls that failed. Assign corrective actions with owners, dates and verification tests. Revisit the changes after a release to confirm they work.
What should happen first after a credible false pass?|Stop decisions that depend on the questionable result and identify exposure while the team investigates.|Contain affected signoff decisions|Expand adoption|Discard the logs|Rename the test
Which measure shows a corrective action works?|A replay showing that the original failure is now detected directly tests the control.|Detection on incident replay|Ticket closure|Meeting attendance|New document count
`);
topic(3,2,`
A new model improves digital timing correlation but worsens analog gain. How do you lead the decision?|Review the evidence with both domain owners, quantify product impact and confirm the supported operating ranges. Consider a scoped release or additional fitting with clear version boundaries and retest obligations.
How do you govern model updates from an external partner?|Define provenance, supported tools, expected changes and acceptance data. Maintain an internal qualification suite and a formal path for unresolved discrepancies and urgent corrections.
How do you prioritize scarce characterization resources?|Rank gaps by product exposure, uncertainty and likelihood of changing a decision. Choose measurements that distinguish competing hypotheses and retain independent validation data.
What do you do when model owners disagree about acceptable error?|Link thresholds to circuit sensitivity, measurement limits and product needs. Ask each owner to quantify the consequence and establish who approves the resulting specification.
How would you prevent use of an obsolete model?|Publish the support matrix, identify current users, add version checks to normal flows and offer a tested migration path. Track remaining exceptions until closure.
Which input best anchors a model tolerance decision?|Errors matter in context. Product sensitivity and measurement uncertainty connect a limit to real consequences.|Circuit impact and measurement uncertainty|Model file size|Number of teams|Release name
Who needs to know about a model change that shifts bias current?|Affected circuit owners need a clear change description and a decision about what to revalidate.|Affected design owners|Only the author|Only procurement|No one until tapeout
`);
topic(3,3,`
Two teams disagree about ownership of an extracted timing miss. What do you do?|Name one coordinator, agree on a common failing case and split the analysis across layout, extraction and timing. Set a joint review based on controlled comparisons and assign the lasting fix.
How would you define the interface between layout and CAD support?|Agree on supported views and versions, handoff checks, required evidence for escalations and expected response times. Test the agreement on a real handoff and revise it together.
A foundry dependency slips by two weeks. How do you replan?|Identify blocked decisions, decouple work that can proceed with a provisional input and label anything needing revalidation. Negotiate a revised milestone and communicate the remaining uncertainty.
How do you choose between two urgent customer requests?|Compare tapeout exposure, workaround quality, response commitments and engineering cost. Tell both customers when they will receive the next update and escalate unresolvable trade-offs.
What should an escalation to an EDA vendor contain?|Provide an approved minimal reproducer, exact build, expected behavior, observed impact and decision date. Keep a local owner for tracking progress and validating candidate fixes.
What most improves a multi-team debugging handoff?|A shared failing test ensures all teams investigate the same behavior and can verify a resolution.|A shared reproducible case|Separate unexplained totals|More recipients|A longer subject line
Which work is safest to advance while waiting for a final deck?|Test scaffolding can be developed independently. Results that depend on the final deck need a later rerun.|Build reusable test fixtures|Approve final signoff|Declare full coverage|Retire the old release
`);
topic(3,4,`
How would you justify funding an LVS automation project?|Measure repeated manual effort, error exposure and turnaround. Estimate build, maintenance and validation cost, then pilot the highest-value task and compare actual savings with the baseline.
What is your build-versus-buy framework for a verification dashboard?|Evaluate fit with supported tools, evidence traceability, integration effort, maintenance capacity and exit options. Compare on the same real workload and include support cost over time.
How do you measure adoption without rewarding superficial usage?|Track completion of real workflows, time saved, unresolved exceptions and user confidence. Check whether users still duplicate the work manually and learn why.
A successful script has only one maintainer. How do you reduce that risk?|Assign a second owner, add representative tests and runbooks and rotate support. Ask the new maintainer to handle a release and an incident with the original author available.
How do you decide when to retire an internal tool?|Review active dependencies, support burden and reliability. Provide a validated replacement or migration plan, stage the deprecation and retain access to historical evidence.
What should a pilot compare to establish value?|Measure the same task before and after automation and check that both paths reach the right result.|Time and correctness on comparable work|Lines written|Button clicks|Demo duration
Which cost is easy to overlook in an automation proposal?|New tool releases can change report formats and behavior, creating recurring verification work.|Maintenance across tool upgrades|Initial coding time|The pilot date|Number of slides
`);
topic(3,5,`
How would you support an engineer who repeatedly misses deadlines?|Discuss examples privately, understand ambiguity or workload issues and agree on smaller milestones and support. Set a review date and assess the new pattern against explicit expectations.
Two strong engineers disagree in public reviews. How do you intervene?|Reinforce respectful behavior, hear each concern and restate the shared goal. Establish evaluation criteria and a decision owner. Follow up separately on behavior and technical results.
How do you build a growth plan for a PDK intern?|Agree on one scoped investigation, one automation task and one presentation. Pair the intern with a mentor, schedule feedback and gradually transfer responsibility for reproducibility and explanation.
How do you handle a high performer who resists documentation?|Explain the operational risk with examples, make maintainability part of delivery and allocate time for pairing. Recognize knowledge transfer and verify another engineer can support the work.
How do you foster early escalation of mistakes?|Thank the reporter, contain the issue and examine the system conditions that allowed it. Show the team what changed as a result and model the same candor about your own decisions.
What makes feedback actionable?|An observed behavior, its impact and a specific next step let both people evaluate improvement.|A concrete example and next step|A personality label|Anonymous hearsay|A vague comparison
Which milestone best shows an intern is ready for more ownership?|An independently validated result and a clear explanation demonstrate judgment, communication and execution.|Reproduce and explain a defect|Attend every call|Memorize file names|Copy an existing report
`);
