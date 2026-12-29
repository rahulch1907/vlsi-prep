'use strict';
// Each entry adds a distinct scope condition and an independent check to one
// five-case subject. The answer itself comes from the selected prompt.
const scope46=[
 ['At a DC solution the net current at each node must balance. An ideal capacitor carries no settled current.', 'Repeat the sweep in reverse and inspect branch currents at the first unexpected point. A jump that moves with direction suggests multiple solutions or state.'],
 ['AC analysis linearizes around the DC operating point. A voltage ratio in dB is 20 log₁₀|Vout/Vin|.', 'Drive a small sine at the measured frequency. Reduce the amplitude and check whether the transient gain approaches the AC result.'],
 ['A transient depends on initial energy and the input history. Charge balance gives ΔV = ∫i dt / C for constant C.', 'Halve the maximum internal time step while holding the stimulus and output sampling fixed. Compare the same edge and crossing number.'],
 ['For a conventional negative-feedback loop, measure phase margin at unity return magnitude, using a consistent sign convention.', 'Preserve DC bias and loading at the injection point. Check every crossover, then challenge the result with a small load step.'],
 ['Integrate power spectral density over the actual noise bandwidth before taking a square root. Correlated sources require cross terms.', 'Compare input- and output-referred spectra through the frequency-dependent gain. Check whether the reported unit is per Hz or per √Hz.'],
 ['A corner is a defined combination of models and operating conditions. Passing its endpoints does not establish monotonicity.', 'Sweep one variable near the worst result and log the operating region that changes first. Retain valid process combinations.'],
 ['Separate global shifts from local mismatch. For paired samples, Var(A − B) = Var(A) + Var(B) − 2 Cov(A,B).', 'Replay the failing seed and preserve sample pairing. Compare process-only and mismatch-only runs before inferring yield.'],
 ['A small residual at one solution does not imply uniqueness or stability. Ideal constraints can make the equations inconsistent.', 'Remove one idealization at a time. If an added conductance helps, bound its current and sweep it back toward zero.'],
 ['Pin order, model resolution, value suffixes and current reference direction all affect what a simulator solves.', 'Read the expanded instance line and test a single element at known bias before rerunning the hierarchy.'],
 ['A parameter label in the sweep table does not establish that the resolved instance changed.', 'Inspect the expanded netlist at both endpoints. Refine the interval where a constraint first changes sign.'],
 ['Specify edge, polarity, start time, record length and the condition that ends the measurement.', 'Recompute from raw samples using a second method. Check whether interpolation or a later crossing changes the result.'],
 ['Current ratios assume matched devices with the intended effective widths and adequate output compliance.', 'Sweep output voltage at fixed reference current. Record where the current ratio exits its allowed range.'],
 ['In a balanced pair with fixed tail current, a small symmetric differential input gives opposite branch increments.', 'Compare the sum and difference of the branch currents while moving the common-mode voltage. Loss of tail compliance changes the result.'],
 ['An inverting common-source stage sees the parallel combination of all small-signal drain loads. A cascode trades headroom for resistance.', 'Inject a small AC current with the signal input grounded. Compare measured output impedance against the loaded gain estimate.'],
 ['Feedback can reduce linear gain error. Current limits, slew rate and output swing still constrain a large excursion.', 'Repeat at two input amplitudes and fixed load. A slope that barely changes as amplitude rises suggests a slew limit.'],
 ['The startup condition concerns infinitesimal perturbations. Nonlinear limiting sets the sustained amplitude.', 'Change the initial perturbation and inspect cycle-to-cycle growth, settled period and rail current separately.'],
 ['A nominal DC output can hide weak startup, limited dropout margin or poor ripple rejection.', 'Try both slow and fast supply ramps. Apply a load step after settling and record the minimum rail voltage and recovery time.'],
 ['Charge sharing sets the immediate voltage. Finite resistance sets settling time and leakage sets hold drift.', 'Measure immediately after switching and again at the end of hold. Vary the hold time to separate the two errors.'],
 ['Interconnect resistance changes local bias. Coupling capacitance also depends on the neighboring transition.', 'Keep the stimulus and pin order fixed. Compare schematic, C-only and full RC results, then inspect the largest changed node.'],
 ['The model level determines the equations. Check the selected section, geometry bounds, units and temperature convention.', 'Netlist one instance at two geometries and compare the expanded parameters and operating-point report.'],
 ['Compare at the same electrical reference plane, temperature and loading. Measurement uncertainty limits what a residual proves.', 'Repeat on held-out devices after correcting fixture loading. Plot residuals versus bias, die and temperature.'],
 ['Qualification is limited to the tested process, voltage, geometry, model and simulator versions.', 'Test both sides of a bin boundary and compare derivatives as well as values. Keep an earlier qualified run for comparison.'],
 ['At thermal equilibrium the Fermi level is spatially constant. An energy step can also reflect different materials.', 'Choose an energy reference and mark the positive direction. Check the inferred field against the change in equilibrium carrier density.'],
 ['Use charge neutrality and, for nondegenerate equilibrium carriers, np = ni². Net active dopants can differ from the implanted dose.', 'Substitute both densities back into neutrality and the mass-action relation. Check whether compensation or incomplete ionization matters.'],
 ['Particle flux and conventional current have opposite signs for electrons. In equilibrium drift and diffusion currents cancel.', 'Write the positive direction beside each term. Remove the concentration gradient and verify that only drift remains.'],
 ['In a low-injection single-lifetime model, excess density decays exponentially. Independent first-order recombination rates add.', 'Plot log excess density against time. A slope that changes with injection or thickness challenges the single-lifetime fit.'],
 ['For an abrupt junction under depletion, W scales with √(Vbi + VR) and equal charge magnitudes occupy unequal widths.', 'Check charge balance and integrate the electric field over distance. The area must recover the total potential drop.'],
 ['The ideal exponential law neglects series loss, heating and breakdown. A measured slope may include several mechanisms.', 'Compare logarithmic slopes at low and high current under fixed temperature. Repeat with shorter pulses to reduce heating.'],
 ['Oxide and semiconductor voltage drops add. Use either total capacitances or densities consistently throughout the series calculation.', 'Check accumulation and depletion limits, then repeat at a second oxide thickness to test the predicted scaling.'],
 ['Frequency, sweep rate, series resistance and trap response can all change measured capacitance.', 'Compare forward and reverse sweeps at two frequencies after fixture correction. Check conductance before assigning a trap density.'],
 ['Threshold depends on the extraction criterion, body potential, drain bias and temperature.', 'Keep the criterion fixed, vary one bias and compare the threshold shift with the direction predicted by electrostatics.'],
 ['For a long-channel enhancement NMOS above threshold, compare VDS with VGS − VT. Reverse polarities consistently for a PMOS.', 'Evaluate the current from both sides of the ideal region boundary. It must be continuous at VDS = Vov.'],
 ['Forward-active equations assume a forward-biased emitter junction and a reverse-biased collector junction.', 'Check both junction voltages and verify terminal-current conservation before using a measured current gain.'],
 ['Short gates weaken gate control of the source barrier. Threshold movement and subthreshold slope measure different effects.', 'Compare two drain biases at the same current criterion and temperature, then repeat on a longer channel.'],
 ['High lateral field can limit carrier speed. Vertical field affects mobility and access resistance changes terminal slopes.', 'Compare low-field and high-field slopes at matched overdrive. Remove the known series drop before attributing the change to transport.'],
 ['Several leakage paths can coexist. A drain-current measurement alone cannot locate the compensating terminal.', 'Record signed gate, drain, source and body currents. Sweep one terminal at a time and check their sum.'],
 ['A small-signal derivative is local to its operating point and depends on which other terminal voltages stay fixed.', 'Compare a centered finite difference with the operating-point value. Halve the perturbation to check linearity and numerical resolution.'],
 ['Gated perimeter is a geometric approximation. The compact model may normalize current per fin, sheet or instance.', 'Compare consecutive legal fin or sheet counts and check current, capacitance and model normalization together.'],
 ['Separate supply energy, stored energy and dissipation. Use the specified edge convention for delay or activity.', 'Integrate supply current over a complete cycle and compare with a quiet-input run at the same load.'],
 ['Stress time, temperature and delay to readout affect apparent degradation. Recovery can mask part of the shift.', 'Use a fresh control and a matched readout delay. Include surviving samples in any lifetime analysis.'],
 ['Variances add only for uncorrelated terms. Spectral power and amplitude density have different units.', 'Check the square of the reported amplitude against integrated power. Keep paired samples together when estimating mismatch.'],
 ['Temperature can change mobility, threshold and contact resistance in different directions. Geometry can introduce systematic offsets.', 'Compare slopes within each geometry or region before pooling results. Use a second temperature to check the assumed dependence.'],
 ['An extracted parameter belongs to a specified model and fitting window. Several parameter combinations can fit the same curve.', 'Refit over a narrower interval and predict an unused bias or geometry. Check the largest residual and its sign.']
];
const refs46={
 layers:['KLayout · Layer and datatype pairs','https://www.klayout.de/doc-qt5/about/layer_specs.html'],
 fields:['MIT · Dielectrics and boundary conditions','https://www.ocw.mit.edu/courses/res-6-001-electromagnetic-fields-and-energy-spring-2008/pages/chapter-6/'],
 device:['MIT 6.012 · Microelectronic devices and circuits','https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2005/pages/lecture-notes/'],
 spice:['ngspice · User manual','https://ngspice.sourceforge.io/docs/ngspice-41-manual.pdf'],
 amp:['Analog Devices · Basic Linear Design, op amps','https://www.analog.com/media/en/training-seminars/design-handbooks/basic-linear-design/chapter1.pdf'],
 pdk:['Open PDKs · Technology and tool setup','https://opencircuitdesign.com/open_pdks/reference.html'],
 drc:['KLayout · DRC operations','https://www.klayout.de/doc/about/drc_ref_layer.html'],
 lvs:['KLayout · Netlist comparison','https://www.klayout.de/doc/manual/lvs_compare.html'],
 pex:['OpenRCX · Extraction calibration','https://openroad.readthedocs.io/en/latest/main/openroad/rcx/doc/calibration.html'],
 sky:['SkyWater · Open PDK documentation','https://skywater-pdk.readthedocs.io/en/main/'],
 SVRF:['Siemens · Calibre rule writing','https://training.plm.automation.siemens.com/ilt/iltdescription.cfm?pID=304088________EDA__2025.4_1252'],
 RS:['Synopsys · IC Validator','https://www.synopsys.com/implementation-and-signoff/physical-verification.html'],
 PVL:['Cadence · PVL connectivity','https://support1.cadence.com/public/docs/content/20418251.html'],
 Python:['Python · Standard library','https://docs.python.org/3/library/'],
 Tcl:['Tcl · Commands','https://www.tcl-lang.org/man/tcl8.6/TclCmd/contents.htm'],
 Perl:['Perl · Functions','https://perldoc.perl.org/perlfunc'],
 Shell:['GNU · Bash manual','https://www.gnu.org/software/bash/manual/bash.html'],
 Linux:['GNU · Coreutils manual','https://www.gnu.org/software/coreutils/manual/'],
 Git:['Git · Command reference','https://git-scm.com/docs']
};
function sources46(q){
 if(q.sp75)return q.c.links;
 if(q.sub==='Layer maps')return ['layers','pdk'];
 if(q.sc43&&q.c.i===144)return ['fields','device'];
 if(q.sc43){
  const i=Math.floor(q.c.i/5);
  if(i===18)return ['pex','spice'];
  if(q.t===2)return ['device'];
  return [1,3,4,12,13,14,16].includes(i)?['amp','device']:['device','spice'];
 }
 if(q.deck)return [q.deck.lang,q.deck.t.cat==='connect'?'lvs':'drc'];
 if(q.kit)return ['pdk','sky'];
 if(q.t===4)return Object.hasOwn(refs46,q.sub)?[q.sub]:[];
 if(q.t===1)return q.sub==='PEX'?['pex']:['LVS','Device extraction','Hierarchical verification'].includes(q.sub)?['lvs']:['drc','sky'];
 return [['pdk','sky'],[],['device','spice'],['sky','pex'],[],[]][q.t];
}
const audience46=[
 'Lead with the result and name the assumption that makes it valid. Walk through one example aloud.',
 'Give the input you would change, the measurement you would take and the result you expect.',
 'Compare two plausible explanations. Name a check whose outcome would change your recommendation.',
 'Identify who owns the decision, the evidence needed to proceed and the fallback if that evidence is missing.'
];
function trace46(q){
 const t=q.deck.t,idx=q.mode===0&&!q.deck.origin?(pvIssue(t)+1)%t.tests.length:pvIssue(t);
 return [pvInput(t.tests[idx]),traces46[t.index][idx]];
}
function enrich46(q,parts){
 const [brief,long,tech,field,follow]=parts.map(x=>x[1]),role=roles[q.mode];
 const metric=numerical46[q.id],proof=cases[q.id][4];
 let assumption='',test='',risk='';
 if(q.sc43){
  [assumption,test]=scope46[Math.floor(q.c.i/5)];
  const take=[0,3,7,9],pick=(k,alt)=>q.c.pairs[q.slot===k?alt:k];
  const why=pick(0,4),check=pick(3,5),limit=pick(7,6),decision=pick(take[q.mode],[2,4,8,8][q.mode]);
  brief[0]=['30-second answer',q.a+' '+(metric||q.slot===0?assumption:why[1])];
  const steps=[[q.c.pairs[q.slot][0],q.a],metric?['Show the calculation',metric.calc]:why,check,decision,limit,pick(8,9),pick(6,4)];
  const used=new Set();
  long.splice(0,long.length,...steps.filter(([,a])=>!used.has(a)&&used.add(a)).slice(0,4).map(([p,a],k)=>[k*30+'–'+(k+1)*30+' sec · '+p,a]));
  risk=limit[0]+' '+limit[1];
  follow.forEach((row,i)=>{
   const k=q.c.pairs.findIndex(([p])=>row[0]===p);
   const calc=numerical46['sc43-'+q.c.i+'-'+k]?.calc;
   if(calc)row[1]+=' '+calc;
  });
 }else if(q.deck){
  const [given,steps]=trace46(q);
  if(!q.mode&&!q.deck.origin)brief[0][1]=q.a.split(' '+q.sub+' · ')[0];
  assumption=q.deck.t.model||'Evaluate the fragment only under the fixture conventions. Layer mapping, dimensions and edge treatment must be specified before comparing tools.';
  test='For '+given+', '+steps;
  risk=q.deck.mistake;
  tech.splice(1,0,[(q.deck.origin?'Related exercise · ':'')+'Trace the intermediate results',test]);
  long[2]=['60–90 sec · '+(q.deck.origin?'Check a related example':'Trace a test case'),test];
 }else if(q.kit){
  assumption=q.kit.row[2];test=q.kit.row[15];risk=q.kit.row[16];
  brief[0][1]=q.a+' '+test;
  brief.splice(2,1);
  tech.unshift(['Decision for this case',q.a]);
 }else{
  const note=subjectNotes[q.t].get(q.sub);
  assumption=note.limit;test=proof;risk=note.redFlag;
  if(!spokenExamples[q.id]){
   const answer=(q.key?q.key+'. ':'')+q.a;
   brief[0][1]=answer+(answer.includes(proof)?'':' '+proof);
   long[0]=['0–30 sec · Answer the question',answer];
   long[1]=['30–60 sec · '+cases[q.id][0],cases[q.id][1]+' '+note.limit];
   long[2]=['60–90 sec · '+cases[q.id][2],cases[q.id][3]+' '+note.trade];
   long[3]=['90–120 sec · Verify the outcome',proof+' '+note.senior];
  }
  if(q.key)tech.splice(1,0,['Defend the choice',q.key+' · '+q.a+' Compare it against '+q.choices.filter(x=>x!==q.key).join(', ')+'. Which clue rules out the closest alternative?']);
 }
 if(q.sub==='Layer maps')tech.push(['Distinguish layer from purpose','A GDS polygon uses a layer number and a datatype. A CSV that records only names and layer numbers can hide the difference between 17/0 and 17/5. Test both pairs and state which fields the export preserves.']);
 if(metric){
  tech.splice(1,0,['Worked calculation',metric.calc]);
  if(!q.sc43)long[0][1]+=' '+metric.calc;
  if(q.sc43||q.c)brief.push(['Numerical check',metric.calc]);
 }
 const add=(list,h,b)=>{if(b&&!list.some(x=>x[1]===b))list.push([h,b])};
 add(tech,'Assumption to state',assumption);
 add(field,'Independent check',test);
 add(field,'Challenge to anticipate',risk);
 add(brief,role+' · What to emphasize',audience46[q.mode]);
 const sources=sources46(q);
 if(sources.length)tech.push(['Method references',q.deck?'The examples use a reduced interview model. Vendor material gives context for the tool. The trace checks the stated fixture only.':'These references cover the method. The interview values and limits belong to this example.',sources]);
 return parts;
}
function links46(keys){
 return keys?'<p>'+keys.map(k=>'<a rel="noopener noreferrer" target="_blank" href="'+html(refs46[k][1])+'">'+html(refs46[k][0])+' ↗</a>').join(' · ')+'</p>':'';
}

