'use strict';
// Scores reflect observed evidence. A single response has 95 observable points.
// Only an actual follow-up has an additional five points for handling the challenge.
const weights51=[30,20,15,10,10,10,5];
const dimensions51=['Technical correctness','Depth of understanding','Practical application','Logical reasoning','Verification and evidence','Communication','Handling follow-ups'];
const concepts51=[
 ['source',/\b(?:golden|reference|intended|source|schematic)(?: circuit| netlist)?\b/],
 ['compare',/\b(?:contrast|cross[- ]?check|compare|diff|reconcile|match|check against|versus)\w*\b/],
 ['extract',/\b(?:extract\w*|derive\w*|reconstruct\w*|layout netlist|physical netlist)\b/],
 ['layout',/\b(?:gds(?:ii|2)?|oasis|mask geometry|layout|physical design)\b/],
 ['connect',/\b(?:connect\w*|wiring|net topology|electrical path|pin groups?)\b/],
 ['device',/\b(?:mosfets?|transistors?|instances?|devices?|fets?)\b/],
 ['mismatch',/\b(?:discrepanc\w+|differences?|deltas?|unmatched|mismatches?|nonmatching)\b/],
 ['open',/\b(?:broken (?:path|connection|wire)|split nets?|discontinuit\w+|opens?|disconnect\w*)\b/],
 ['short',/\b(?:bridged? nets?|unintended connection|merged nets?|shorts?)\b/],
 ['via',/\b(?:via(?:s| cut)?|interlayer contacts?|cut layers?)\b/],
 ['triode',/\b(?:triode|ohmic|linear region|non[- ]?saturation)\b/],
 ['transconductance',/\b(?:g_m|gm|transconductance)\b/],
 ['threshold',/\b(?:v_?th|v_t|threshold(?: voltage)?)\b/],
 ['capacitance',/\b(?:capacitive load|load capacitance|capacitance)\b/],
 ['bias',/\b(?:quiescent point|operating point|bias|q[- ]point)\b/],
 ['parasitic',/\b(?:pex|extracted rc|parasitics?)\b/],
 ['layer',/\b(?:layers?|gds pair|stream map)\b/],
 ['datatype',/\b(?:data[- ]?type|purpose code|type field)\b/],
 ['tolerance',/\b(?:allowable deviation|error band|tolerance|acceptance limit)\b/],
 ['regression',/\b(?:regression|reference suite|baseline runs?)\b/]
];
// Look for a specific check and an observable result, including negative controls.
function observation51(v){
 const action=/\b(?:check(?:ed|ing)?|test(?:ed|ing)?|verif(?:y|ied)|confirm(?:ed)?|inspect(?:ed)?|validat(?:e|ed)|look for|cross[- ]?check(?:ed)?)\b/;
 const result=/\b(?:produces?|yields?|shows?|returns?|reports?|gives?|generates?|finds?|leaves?|creates?|found|expect(?:ed)?|remains?|becomes?|stays?|gets?)\b.{0,52}\b(?:no|zero|none|nothing|one|empty|unchanged|the same|different|fewer|more|higher|lower|two|an? (?:open|short|error|marker|match|mismatch|gate|channel)|\d+)\b|\b(?:should|must|would|will) (?:not |never )?(?:generate|produce|create|appear|change|yield|match|return|fail|pass|connect|conduct|trigger)\b|\b(?:without|no) (?:channels?|violations?|markers?|matches|errors?|opens?|shorts?)\b/i;
 const checks=action.test(v)&&!/\b(?:do not|did not|never|forgot to|don.t|didn.t) (?:check|verify|inspect|test)\b/.test(v)&&!/\bcheck(?:ed)? (?:it|everything|something|things|stuff)[.!]?$/i.test(v);
 return {checks,outcome:result.test(v)};
}
function semantic51(v,ref,hits){
 const common=[];
 for(const [name,re] of concepts51)if(re.test(v)&&re.test(ref)&&!hits.includes(name))common.push(name);
 return common;
}
// Equivalent routes require a method, not just the name of a tool.
function alternative51(q,v){
 if(!q||/\b(?:never|cannot|wrong|avoid|without|does not)\b/.test(v))return '';
 const has=(...patterns)=>patterns.every(re=>re.test(v));
 if(q.id==='b0-1-80-0'&&has(/\bpoly(?:silicon)?\b/,/\bactive|diffusion\b/,/\b(?:intersect\w*|boolean and|logical and|overlap|and operation|and of)\b|poly\s*&\s*active/) && !/\bunion\b/.test(v))return 'Boolean AND identifies the poly–active overlap. Recognition markers can further qualify that candidate.';
 if(q.id==='0-1-1'&&has(/gds|layout|physical/,/schematic|source|reference|golden/,/extract|derive|reconstruct/,/diff|match|compare|cross.check|against/,/device|transistor|mosfet|connect|topology|net/))return 'You described reconstructing the physical circuit and checking it against a reference.';
 if(q.id==='0-1-0'&&has(/drc|geometry|spacing|legal/,/missing (?:cut|via)|disconnected|broken connection|open|split net/,/lvs|electrical|connect|schematic|netlist/))return 'A concrete missing connection can distinguish geometric legality from circuit equivalence.';
 if(q.id==='b0-4-0-0'&&has(/cell|key/,/setdefault|not in|if absent|if missing|first (?:entry|cause|failure|occurrence)|keep.*earliest/,/fail|reason|cause|line|record/) && !/overwrite|last failure/.test(v))return 'A first-insertion guard and setdefault both preserve the earliest record in an ordered stream.';
 if(q.id==='b0-1-17-0'&&has(/drain|island|output/,/highlight|trace|walk|probe|cross.probe/,/break|discontinuity|gap|meet|split|cut|via|disconnect/))return 'Following both islands to their first missing connection is a valid localization route.';
 if(q.id==='b0-2-0-0'&&has(/triode|ohmic|linear region/,/overdrive|vov|vgs|0\.4/,/below|less|smaller|</))return 'The long-channel ohmic and triode region names describe the same operating regime here.';
 return '';
}
const misconceptions51=[
 [/\b(?:a |the )?(?:gds(?:ii|2)? )?layer number (?:alone )?(?:is (?:always )?(?:unique|sufficient|enough)|uniquely identifies (?:a |the )?(?:stream )?layer)\b/,'A GDS layer number can occur with different datatypes.','What happens if a stream contains 17/0 and 17/5?','Preserve the layer and datatype together. Compare both pairs against the intended mapping and report any discarded purpose.'],
 [/\b(?:a |the )?(?:missing|absent) via (?:always |necessarily )?(?:shorts|merges|joins|connects) (?:the |two )?(?:nets|wires|nodes)/,'Removing a required via can interrupt a connection.','What happens if that cut was the only conducting path?','With no alternate path the two sides become separate connected components.'],
 [/\b(?:a |the )?(?:clean )?lvs (?:pass )?(?:always )?(?:proves|guarantees|ensures|validates) (?:the )?(?:correct )?(?:parasitics|delay|analog gain|rc values|noise margin)\b/,'An LVS comparison alone cannot validate extracted parasitics or circuit performance.','Which controlled experiment could expose a loading error after LVS passes?','Compare schematic, capacitance-only and full extracted responses at identical bias, load and stimulus.'],
 [/\b(?:ac|small.signal ac) (?:analysis|simulation) (?:can |will |always )?(?:show|reveal|measure|capture|model|predict)s? (?:the |large.signal )?(?:clipping|slew rate|slewing)\b/,'A linearized response cannot establish large-signal slew or clipping.','Which time-domain experiment would test that assertion?','Sweep input amplitude in transient analysis at fixed load and bias. Compare the slope and peak swing.'],
 [/\b(?:mosfet |mos |nmos )?saturation (?:always )?(?:means|implies|gives) (?:that )?(?:zero drain current|no drain current|the device is off)/,'MOS saturation and cutoff describe different bias regimes.','At positive overdrive, what happens to current at the long-channel saturation boundary?','With strong inversion the current is finite at the boundary. Compare VDS against overdrive and inspect ID.'],
 [/\b(?:one|a single|one passing) (?:passing )?(?:corner|sample|simulation|test|seed) (?:pass )?(?:guarantees|proves|covers) (?:all (?:corners|cases|conditions)|yield|signoff|perfect yield)\b/,'A single trial only covers its own input and operating conditions.','Which additional case is most likely to falsify your claim?','Choose an opposing control or a limiting operating point, state the expected output and compare.'],
 [/\b(?:zero errors|an? empty (?:log|report)|no markers) (?:always )?(?:guarantees?|proves?|means?) (?:a |the )?(?:clean|complete|successful|valid|pass)\b/,'An empty result can also mean the intended check did not run.','How could an empty report hide a skipped partition?','Compare the input manifest with completion records. Require a current report and run a known failing control.']
];
function assertions51(v){
 const parts=v.split(/[.!?]\s+|[\n;]/);
 return parts.filter((s,i)=>!/^\s*(?:(?:that|this|it|that statement) (?:is |was )?(?:false|wrong|incorrect|a myth|not true)|i (?:disagree|was wrong)|correction\b)/.test(parts[i+1]||'')&&!/\b(?:wrong|false|myth|misconception|not true|disagree|does not mean|incorrect)\b/.test(s));
}
function contradiction51(v,q){
 const pairs=[
  ['the net|this net|the circuit','open','short(?:ed)?'],
  ['the (?:nmos|transistor|device)|it','in (?:the )?(?:triode|linear|ohmic)(?: region)?','in (?:the )?saturation(?: region)?'],
  ['the (?:gain|delay|current|resistance|capacitance|threshold)','increases|rises','decreases|falls']
 ];
 if(q?.id==='b0-1-80-0'&&/\b(?:union|boolean or|logical or|xor|exclusive or)\b/.test(v)&&!/\b(?:not|instead of|rather than|reject|avoid|incorrect|wrong|would include|fails|false)\b/.test(v))return ['The proposed operation does not isolate the common area.','What should happen to a poly line entirely outside active?','Intersect poly with active. The field-only line should produce no candidate channel. Apply the recognition markers required by the deck.'];
 if(q?.id==='b0-2-0-0'&&/\b(?:is in |operates? in |predict |region is |in )?(?:saturation|cutoff)\b/.test(v)&&!/\b(?:not|instead|rather than|below|triode|ohmic|linear|unless|if|boundary|avoid|never)\b/.test(v))return ['At this bias, the long-channel device has positive overdrive and VDS is smaller than that overdrive.','Compute VGS − VTH, then compare VDS with that boundary.','The overdrive is 0.40 V. With 0.25 V across the channel, the ideal transistor operates in triode.'];
 if(q?.id==='b0-4-0-0'&&/\b(?:overwrite|replace) (?:the )?(?:previous|first|existing) (?:entry|reason|cause|value)|keep (?:only )?the last failure\b/.test(v)&&!/\b(?:not|never|avoid)\b/.test(v))return ['Overwriting a prior entry can lose the earliest failure.','Trace the same cell with two different failures. Which reason survives?','Record only the first cause for each cell and test a duplicate with a different reason.'];
 if(!v.includes('.')&&!v.includes(' and ')&&!v.includes(' but '))return;
 if(/\b(?:if|unless|after|before|initially|then|previously|instead|different|changed|while|now|except|at first|correction|but not|under|when|higher|lower|from|may|might|could|would)\b/.test(v))return;
 for(const [subject,a,b] of pairs){
  const p='\\b('+subject+')\\s+(?:(?:is|was)\\s+)?';
  const first=v.match(new RegExp(p+'(?:'+a+')\\b'));
  const second=v.match(new RegExp(p+'(?:'+b+')\\b'));
  if(first&&second&&first[1]===second[1])return ['Two statements about '+first[1]+' point in opposite directions.','Are these conclusions for the same condition? State what changed or correct one claim.','Fix the input and reference condition, state a single prediction and describe the observation that separates the two interpretations.'];
 }
}
function score51(ctx){
 let {r,typed,v,ref,exact,q,match,conflict,incomplete,result,personal,reason,support,specific,boundary,action,role,relevant,hits,concept,arithmetic,follow}=ctx;
 const raw=typed.length>0,hasWords=r.words>=5,substantive=r.words>=8;
 const shared=raw&&!personal?semantic51(v,ref,hits):[],alternate=raw&&!personal?alternative51(q,v):'';
 const count=new Set([...hits,...shared]).size;
 const fraction=count/Math.max(1,Math.min(7,concept.length));
 const onTopic=personal?relevant:!!(raw&&(exact||match||alternate||relevant||result?.state==='unit'||count>=2||count&&fraction>=.34));
 const mechanical=/\b(?:because|caus\w*|leads? to|results? in|therefore|implies|due to|since|so that|which (?:means|makes)|hence)\b/.test(v)||arithmetic;
 const implementation=action||arithmetic||/\b(?:read|stream|trace|apply|use|sweep|vary|inject|derive|probe|highlight|estimate|cross.check|guard|setdefault|compute|calculate|measure|reconstruct|inspect)\w*\b/.test(v);
 const observed=observation51(v);
 const check=support||observed.checks||/\b(?:reproduc\w*|probe|instrument\w*|negative control|cross.check|against|diff|assert\w*|reference run|demonstrat\w*|repeat\w*|baseline)\b/.test(v);
 const detail=specific||observed.outcome||/\b(?:raised|dropped|caught|detected|decreased|improved|increased|prevented|isolated|separated|split|joins?|missing|logged)\b/.test(v);
 const listOnly=r.words>=6&&!mechanical&&!reason&&!arithmetic&&!/\b(?:is|are|should|can|must|will|if|use|check|verify|extract|compare|test|run|need|measure|match|then|first)\b/.test(v)&&!exact;
 const drift=raw&&(r.words>10&&new Set(v.split(/\s+/)).size/r.words<.32||listOnly&&(v.match(/[,|]/g)||[]).length>=3);
 const concise=r.words<=150&&typed.split(/[.!?]\s+|\n/).every(t=>t.split(/\s+/).length<=45);
 const flow=english42(typed,0);
 const quality=personal?(onTopic ? .55+(check ? .2:0)+(detail ? .25:0):0):
  match||exact?1:alternate ? .95:result?.state==='unit' ? .55:Math.min(.92,fraction);
 const context=follow?.previous?.trim()||'',same=context&&normalize42(context)===v;
 const defensible=!!(follow&&onTopic&&!conflict&&!same&&hasWords);
 const points=[
  conflict?0:Math.round(Math.min(incomplete?16:30,30*quality)),
  (mechanical?8:reason?5:0)+(boundary?6:0)+(substantive&&quality>=.4?6:0),
  (implementation?6:0)+(implementation&&substantive?4:0)+(role&&substantive?5:0),
  (reason||mechanical?6:0)+((reason||mechanical)&&detail?4:0),
  (check?5:0)+(check&&detail?5:0),
  raw?(drift?1:Math.max(1,(hasWords?concise?10:6:4)-Math.min(4,flow.repeats+flow.fillers))):0
 ];
 if(follow)points.push(defensible?2+Number(check)+Number(mechanical||reason)+Number(boundary||detail):0);
 if(!raw||!onTopic)points.forEach((_,i)=>points[i]=raw&&i===5?Math.min(4,points[i]):0);
 const limit=conflict?29:drift?30:same?40:incomplete?59:ctx.absolute?79:100;
 const max=follow?100:95;
 const sum=()=>points.reduce((a,b)=>a+b,0);
 const before=sum();
 if(before>limit*max/100)points.forEach((n,i)=>points[i]=Math.floor(n*(limit*max/100)/before));
 const total=Math.round(100*sum()/max);
 const missing=r.missing.filter(x=>!shared.includes(x));
 const messages=[
  personal?'Describe your own decision and separate it from the team’s work.':r.warning||result?.msg||(alternate?'State one assumption or limit of the alternative method.':'')||(missing.length?'Explain the role of '+missing.slice(0,3).join(', ')+' in this case.':'Give a direct conclusion and support it with the case facts.'),
  !mechanical?'Describe the physical mechanism or calculation.':'State the assumption under which the result holds.',
  !implementation?'Name an operation you would perform on the input.':audience46[ctx.mode],
  !detail?'State the outcome you expect and connect it to the cause.':'Use a cause or calculation to justify the result.',
  !check?'Name the artifact, measurement or test you would inspect.':'Say what the test should show and what would disprove the answer.',
  !concise?'Split the longest sentence and lead with the result.':flow.fillers||flow.repeats?'Replace fillers and repeated words with a short pause.':'Express your conclusion in one complete sentence.',
  same?'The opening was repeated. Address the new constraint directly.':'Resolve the objection with a changed condition, a test and an expected outcome.'
 ];
 if(!onTopic&&raw)messages[0]=personal?'Explain what you did personally.':'Connect the proposed solution to the actual question and state the outcome.';
 const gaps=points.map((p,i)=>({i,delta:weights51[i]-p})).filter(o=>o.delta>0).sort((a,b)=>b.delta-a.delta);
 const next=gaps.filter(x=>x.i!==0||!result&&!conflict).slice(0,2).map(o=>messages[o.i]);
 if(!conflict&&onTopic&&r.band==='scope')r.band=reason?'proof':'why';
 if(same&&!conflict)r.band='scope';
 if(!conflict&&onTopic&&observed.checks&&observed.outcome&&substantive){
  if(!r.rows[2][1]&&!ctx.absolute&&!incomplete)r.score=Math.min(4,r.score+1);
  r.rows[2][1]=true;
  if(r.band==='proof'&&!incomplete)r.band=role?'challenge':'role';
 }
 if(alternate&&r.band!=='conflict')r.score=Math.max(r.score,1);
 const proof=drift?'Give a connected explanation with one example in place of a list or repeated words.':alternate||(!personal&&onTopic&&!match&&shared.length?'Equivalent terms recognized · '+shared.slice(0,4).join(', '):'');
 return {...r,personal,points,total,max,earned:sum(),next,proof,messages,limit:before>sum()?limit:null,measurement:result?.msg,matched:match,uncertain:!match&&!conflict,conflict};
}
function view51(r){
 if(!r.words&&!r.measurement)return '<p class="v42-muted">No text to check. Add a typed answer or a transcript on the next take.</p>';
 const labels=dimensions51.slice();
 if(r.personal)labels[0]='Relevance and personal evidence';
 else if(r.uncertain)labels[0]='Reference coverage';
 const table=r.points.map((n,i)=>'<div class="rubric-row51"><div class="desk-top"><b>'+labels[i]+'</b><span>'+n+' / '+weights51[i]+'</span></div><progress max="'+weights51[i]+'" value="'+n+'" aria-label="'+labels[i]+'"></progress>'+(n<weights51[i]?'<p>'+html(r.messages[i])+'</p>':'')+'</div>').join('');
 return '<div class="v42-block"><div class="desk-top"><b>Answer feedback</b><span class="tag '+(r.total>=75?'mint':'peach')+'">'+r.total+' / 100</span></div>'+
 (r.warning?'<p class="v42-warning">'+html(r.warning)+'</p>':'')+
 (r.measurement&&r.measurement!==r.warning?'<p>'+html(r.measurement)+'</p>':'')+
 (r.uncertain&&!r.personal?'<p class="hint">This estimate measures how well your answer covers the reference. Check the conclusion against the guide.</p>':'')+
 (r.proof&&!r.conflict?'<p>'+html(r.proof)+'</p>':'')+
 (r.next.length?'<ul class="v42-list">'+r.next.map(y=>'<li>'+html(y)+'</li>').join('')+'</ul>':'')+
 fold('Score breakdown · '+r.earned+' / '+r.max+' points',table+
 '<p class="hint">'+(r.max===95?'No follow-up on this turn. The score uses 95 available points and scales to 100.':'Five points assess how you handled the follow-up.')+
 (r.limit?' A score cap of '+r.limit+'% also applies for a contradiction, missing result, repeated answer or unqualified claim.':'')+'</p>')+
 '<p class="v42-muted">'+(r.personal?'This checks your wording and cannot confirm a personal claim. ':r.matched?'Only the matched result was checked directly. ':'')+'This local estimate can miss sound alternatives and faulty reasoning. Compare your explanation with the guide.</p></div>';
}
