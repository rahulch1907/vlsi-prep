'use strict';
// The statements used for follow-ups live only in the current interview.
// Every branch contains its own evidence target and a second, changed condition.
const branches52=[
 ['map',/\b(?:layer|layers|gds|stream)\b.{0,120}\b(?:extract\w*|pars\w*|csv|map\w*|data\s*type|number\w*)\b|\b(?:csv|pars\w*|extract\w*|mapp\w*)\b.{0,120}\blayers?\b/i,
  'Two polygons use GDS pairs 17/0 and 17/5. Would your layer export preserve the distinction? Show the two output rows you would expect.',
  'Treat the layer number and datatype as a pair. Keep both 17/0 and 17/5 in a fixture, compare each row against a reviewed map and report fields the export omits.',
  'A downstream script keys records by layer number and silently replaces one row. How would you detect the loss before signoff?',
  'Use a composite key, reject conflicting mappings, compare input and output multiplicities and test the two datatypes in both orders.'],
 ['gate',/\b(?:poly|polysilicon)\b.{0,68}\b(?:active|diffusion)\b|\b(?:active|diffusion)\b.{0,68}\bpoly\b/i,
  'The intersection looks correct, but a dummy crossing is counted as a device. Which layer or condition would you inspect?',
  'Check device purpose, exclusion and recognition markers against the deck. Compare one intended gate with a dummy crossing that should be excluded.',
  'Now both crossings disappear after applying the exclusion. Which minimal test shows whether the polarity is reversed?',
  'Use one valid and one excluded gate with identical geometry except for the marker. Inspect the intersection and the result after subtraction independently.'],
 ['via',/\b(?:missing|absent|broken|dropped|removed|lost)\s+(?:a |the )?(?:via|cut)|\bvia.{0,35}(?:missing|absent|open|dropped)/i,
  'The via is visible in the editor. Which two artifacts would tell you whether the cut vanished during export or during extraction?',
  'Compare the streamed cut layer and datatype with the intended map. If the cut survives, inspect the extraction connectivity rule and cross-probe the netlist against a connected control.',
  'The cut and its mapping are correct. What else could stop the two metal layers from connecting?',
  'Inspect overlaps, enclosure and the actual metal purposes on both sides. Run a known good stack and a deliberately broken one with identical extraction settings.'],
 ['markers',/\b(?:same|equal|matching|fewer|identical|unchanged|zero)\b.{0,34}\b(?:errors?|markers?|violations?|counts?|failures?)\b|\b(?:markers?|errors?|violations?)\b.{0,30}\bcounts?\b/i,
  'Suppose one old violation disappears and a new one appears elsewhere. How would your comparison expose this?',
  'Compare a multiset of normalized rule identifiers, cell paths and coordinates. Report added and removed markers separately and include both changes in a test.',
  'One report uses cell coordinates and the other uses the top level. How would you avoid false differences?',
  'Apply each instance transform, normalize database units and preserve hierarchy identifiers. Check a rotated and a mirrored instance against a known marker.'],
 ['exit',/\b(?:exit (?:code|status)|return code|zero exit|job (?:finished|completed)|empty (?:report|log))\b/i,
  'The process returned zero, but a worker never started. Which evidence establishes that the run is complete?',
  'Match expected partitions against current completion records, inputs and timestamps. Reject missing jobs and require a deliberate failure to appear in the report.',
  'A previous run left a valid report at the same path. How can you rule out stale output?',
  'Use a unique run directory and manifest. Verify the job identifier, input revision and output creation before accepting the report.'],
 ['parser',/\b(?:pars(?:e|ing|er|ed)|regex|regular expression|setdefault|dictionary|csv|log files?)\b/i,
  'Now the input contains a repeated key and a malformed record. What do you keep, what do you reject, and how do you prove it?',
  'State the duplicate policy and preserve line numbers. Test repeated keys with different values, reject malformed input visibly and compare the output with a small reference.',
  'The file is larger than memory. Which state must remain in memory and what can be streamed?',
  'Read one record at a time and keep only required state per distinct key. Bound memory with partitioning or external storage if unique keys also exceed the limit.'],
 ['sweep',/\b(?:pvt|corners?|dc sweep|monte carlo|temperature sweep)\b/i,
  'Both endpoints pass but a middle point fails. Which quantity would you plot to explain the reversal?',
  'Keep the stimulus, model options and load fixed. Sweep one input through the failure and plot the metric with operating region, bias current or another causal variable.',
  'The failure moves when you reverse the sweep. What would distinguish circuit history from a numerical artifact?',
  'Compare independent operating points, forward and reverse sweeps, different initial conditions and smaller steps. Test physical hysteresis with a controlled transient ramp.'],
 ['ac',/\b(?:phase margin|unity gain|loop gain|ac (?:analysis|sweep|simulation)|bode)\b/i,
  'The small-signal response looks good, yet a large step settles slowly. Which experiment separates a bandwidth limit from slew limiting?',
  'Repeat a transient step at two amplitudes with identical bias and load. Compare normalized waveforms, initial slopes and clipping against the small-signal prediction.',
  'If the small step also rings, what would you inspect before changing compensation?',
  'Preserve the operating point, verify loop injection and loading, inspect every crossover and compare the ringing frequency with the loop response.'],
 ['parasitic',/\b(?:pex|extracted rc|post[- ]layout|parasitic\w*|coupling capacitance)\b/i,
  'Delay changed only after extraction. Which comparison could isolate added resistance from added capacitance?',
  'Keep the identical model, stimulus and load. Compare schematic, capacitance-only and full RC runs, then inspect the node whose waveform first moves.',
  'The error depends on a neighboring clock. How would you test coupling specifically?',
  'Repeat with the aggressor quiet and with opposite edge directions. Retain identical victim loading and inspect the coupled waveform near the crossing.'],
 ['device',/\b(?:vth|threshold voltage|overdrive|triode|subthreshold|dibl|body (?:bias|effect)|drain current)\b/i,
  'Which terminal voltages and temperature must stay fixed to test the device claim you just made?',
  'State the source reference, geometry, body bias and temperature. Sweep only the chosen terminal, record operating region and compare the local current or slope.',
  'A different extraction method changes the apparent threshold. How would you make the comparison fair?',
  'Use the same normalized current criterion, drain and body bias, sweep resolution and temperature. Compare transfer curves before interpreting the extracted shift.'],
 ['layout',/\b(?:common.centroid|matching layout|dummy devices?|interdigit\w+|linear gradient)\b/i,
  'The centroids coincide, but the measured pair still has offset. Give a layout effect the centroid check cannot eliminate.',
  'Inspect orientation, local environment, contact resistance, edge effects and routing. Compare extracted terminal voltages with matched ideal connections.',
  'How would you tell a random offset from a repeatable routing imbalance?',
  'Compare nominal extracted and schematic results, swap the routes and run paired mismatch samples. Compare the mean shift with the spread.'],
 ['baseline',/\b(?:improved?|saved?|cut|faster|reduced?|decreased?|increased?|speedup|runtime|optimized?)\b.{0,80}\d|\d+(?:\.\d+)?\s*(?:%|percent|times faster|hours?|minutes?)\b/i,
  'Defend the number you gave. What was the baseline, what stayed fixed and which measurement would reproduce the improvement?',
  'State the original and revised measurements, input size, machine and tool settings. Compare repeated runs and check that output quality and coverage remain unchanged.',
  'The new run used a warm cache and more workers. Can you still attribute the improvement to your change?',
  'Repeat both versions with matched cache state and worker count. Separate the resource effect, report variation and correct the claim if the advantage disappears.'],
 ['release',/\b(?:waiv\w+|release|sign[- ]?off|rollback|approved|deadline|ship)\b/i,
  'A customer reports one reproducible failure just before release. Which evidence would reverse your decision?',
  'Identify affected configurations, severity, failing and passing controls and a named owner. Hold the affected scope until an agreed release criterion is met.',
  'The schedule cannot move. What could be isolated safely, and who accepts the residual risk?',
  'Document a constrained scope, exclusion checks, owner approval, rollback trigger and a retest deadline. Hold the release if isolation cannot be shown.'],
 ['ownership',/\b(?:our team|we implemented|we built|we designed|we decided|we developed|my team)\b/i,
  'Separate your own work from the team result. Which change could a reviewer trace to you?',
  'Identify one decision you owned, a test you ran and an artifact showing the result. Credit what the other team members delivered.',
  'A teammate disagrees with the way you assigned credit. How would you resolve it?',
  'Reconcile responsibilities with the actual review history. Correct the description, identify shared work and explain the part you can defend.']
];
function ask52(text,mode,used=[],last=null,claim=''){
 const v=String(text||'').trim();if(!v)return null;
 const src=v.replace(/\s+/g,' '),prior=last?.branch;
 const modeLine=expectations47[mode];
 let b=branches52.find(row=>row[0]===prior);
 const limited=/only|just|omit|skip|without|ignore|missing|not (?:capture|include|save)|do(?:es)?n.t|no datatype/i.test(v);
 const quoteFor=re=>{
  const part=src.split(/(?<=[.?!])\s+/).find(t=>re.test(t))||src;
  const pos=Math.max(0,part.search(re)-42);
  return (pos?'…':'')+part.slice(pos,pos+200)+(part.length>pos+200?'…':'');
 };
 const build=(row,k,ask,ref)=>({kind:['Claim check','Changed condition','Scope and limitations'][k]+' · '+roles[mode],branch:row[0],step:k,prompt:ask+' '+modeLine,answer:ref,quote:quoteFor(row[1]),personal:['ownership','baseline'].includes(row[0])});
 if(b&&last.step===0){
  if(prior==='map'&&limited)return build(b,2,'You described a limited export. What would you tell a downstream user before they rely on it, and how would you prevent an unsafe comparison?','Document that the file is an inventory of names and numbers. Flag repeated layer numbers, preserve datatype in a separate check or extend the schema, and block comparisons that need missing fields.');
  if(prior==='baseline'&&/\b(?:did not|no baseline|never measured|didn.t|estimate only)\b/i.test(v))return build(b,2,'How would you restate the improvement honestly while you collect a reproducible baseline?','Withdraw the measured percentage, explain the observed change as a hypothesis and propose a matched comparison with an owner and deadline.');
  return build(b,1,b[4],b[5]);
 }
 b=branches52.find(row=>!used.includes(row[0])&&row[1].test(src))||branches52.find(row=>!used.includes(row[0])&&row[1].test(claim));
 if(!b)return null;
 const response=build(b,0,b[2],b[3]);
 if(!b[1].test(src)&&claim)response.quote=claim.slice(0,200);
 return response;
}
function link52(s,v){
 const x=s.items[s.j];
 if(s.j>1||s.j+1>=s.count||x.recovery||!v)return;
 if(s.count===3&&s.j===1&&!x.branch)return;
 const probe=ask52(v,s.q.mode,s.items.map(a=>a.branch),x);
 if(probe&&!s.items.some(a=>a.prompt===probe.prompt))return probe;
}
function recap52(s){
 const answered=s.results.slice(1);
 const marks=answered.reduce((sum,r)=>sum+(r.points[6]||0),0);
 const n=answered.length*5;
 return '<p class="hint">Handling follow-ups · '+marks+' / '+n+' points across '+answered.length+' replies. '+(marks>=.8*n?'Keep the evidence when you shorten your answers.':'Respond to the new condition before repeating your original conclusion.')+'</p>';
}
function defend52(c,item){
 const heard=voice41.take(c,c.turn*2)?.words?.trim()||item.draft;
 const claim=defense.list[c.claim]?.text||'';
 const earlier=c.items.slice(0,c.turn).map(y=>y.probe52).filter(Boolean);
 const probe=ask52(heard||claim,data.mode,earlier.map(y=>y.branch),null,claim);
 item.probe52=probe||null;
}
function previous52(owner,index,fallback){
 return index>0?{previous:voice41.take(owner,index-1)?.words?.trim()||fallback||''}:null;
}

