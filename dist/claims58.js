'use strict';
const metric58=t=>[...t.matchAll(/\b\d+(?:\.\d+)?\s*(?:%|×|times\b|x\b|hours?\b|hrs?\b|minutes?\b|mins?\b|seconds?\b|secs?\b|ms\b|s\b|runs?\b|tests?\b|cells?\b|cases?\b|jobs?\b|files?\b|errors?\b|layers?\b|rules?\b|corners?\b|blocks?\b|days?\b)/gi)].map(m=>m[0]);
const demo58='Built a Python script to export layer names and numbers from rule decks into a CSV file.\nValidated the exported mapping on Linux.\nReduced report preparation time by 25% in a synthetic benchmark.';
function parse58(text){
 const list=[];
 for(const line of text.split(/\r?\n|[;•]+|(?<=[.!?])\s+(?=[A-Z])/)){
  const row=line.replace(/^\s*(?:[-*]|\d+[.)])\s*/,'').trim();if(!row)continue;
  for(const claim of row.split(/(?:,\s*(?:and\s+)?|\s+and\s+)(?=(?:I\s+)?(?:built|led|owned|saved|implemented|developed|managed|designed|debugged|verified|automated|deployed|improv\w*|increas\w*|reduc\w*|test\w*|wrote|validat\w*|achieved|cut|accelerated|maintained|delivered|optimized|created|migrated)\b)/i)){
   const metrics=metric58(claim),tools=[...new Set(claim.match(/\b(?:SVRF|Calibre|ICV(?: RS)?|PVL|Pegasus|Tcl|Perl|Python|bash|shell|SKILL|LVS|DRC|PDK|PEX|SPICE|Virtuoso|Linux|Cadence|C\+\+|Verilog|SystemVerilog|MATLAB|Git)\b/gi)||[])];
   const area=metrics.length?0:/\b(led|owned|drove|managed|mentored|coordinated)\b/i.test(claim)?1:/test|validat|verifi|compar|regression|qualif/i.test(claim)?2:tools.length?3:4;
   list.push({claim,row,metrics,tools,area});
  }
 }
 return list;
}
const types58=['Measured impact','Ownership','Validation','Technical claim','Project scope'];
function menu58(text=claim58?.text??(page==='defense'?defense.text:'')){
 claim58={text,list:[],sample:text===demo58};
 modal60('Interrogate my résumé',bar60('Session only','orange')+
 '<h2>Choose the claims you want to defend</h2><p>Paste anonymized project bullets. Include only information you can discuss publicly. Use separate lines for distinct claims.</p>'+
 '<label>Project or experience<textarea id="claims58" autocomplete="off" maxlength="6000" rows="7" placeholder="Built a Python parser for layer maps…">'+html(text)+'</textarea></label>'+
 hint60('Remove employer names, file paths and private process details. Only scores and claim categories enter your history. The sample uses fictional metrics.')+
 group60(button60('parse58','Review claims','',true)+button100('resume','Open local résumé')+button60('sample58','Try a PDK example')+button60('clear58','Clear')));
}
function list58(){
 const {list,sample}=claim58,done=list.filter(x=>x.score!=null).length;
 modal60('Claim review',bar60((sample?'Sample · ':'')+done+' of '+list.length+' defended')+
 hint60('Check the split before starting. Edit the text to separate missed claims. Every interview includes ownership, evidence, technical pushback and a concise restatement.')+
 '<div class="v41-opts">'+list.map((x,i)=>action('defend58','<span><b>'+html(types58[x.area])+'</b><br>'+html(x.claim)+'<br><small>'+html(x.metrics.concat(x.tools).join(' · '))+'</small></span><b>'+(x.score??'Start')+'</b>','',i)).join('')+'</div>'+
 group60(button60('edit58','Edit bullets')+button60('clear58','Clear')+foot60()));
}
function check58(x,v){
 const numbers=metric58(v),simple=s=>s.toLowerCase().replace(/\s/g,'').replace(/times|×/g,'x');
 const ratios=a=>a.map(simple).filter(s=>/[x%]$/.test(s));
 const original=ratios(x.metrics),said=ratios(numbers);
 const drift=original.length&&said.some(n=>!original.includes(n));
 const team=/\b(we|our|team)\b/i.test(v)&&!/\b(I|my|mine)\b/i.test(v);
 return {drift:!!drift,team,numbers};
}
function defend58(i){
 const c=claim58,x=c.list[i];if(!x)return;
 const tools=x.tools.join(', '),metrics=x.metrics.join(' and '),kind=types58[x.area];
 const focus=[
 'For '+metrics+', reconstruct the baseline, final measurement, sample size and calculation. Which inputs stayed fixed?',
 'Who made the final decision? Tell me about a disagreement and what your contribution changed.',
 'Which failing input would still look successful to your test? Show how you would detect that false pass.',
 'Walk through the inputs and outputs of '+tools+'. Which part did you implement and where could information be lost?',
 'Which artifact could a reviewer inspect to distinguish a prototype from a delivered feature?'
 ][x.area];
 const answer=[
 'State comparable before and after measurements with units, identical workloads, sample count, and the formula. If a number was estimated, label it and explain what is missing.',
 'Name the decision, your authority and the separate reviewer. Identify a specific trade-off and how the team verified the outcome.',
 'State an expected result and deliberately corrupt one input. Check that the test rejects it and still accepts the known good input.',
 'Identify one input record, the transformation, the emitted fields and an unsupported case. Compare the output against a manually checked fixture.',
 'Name a versioned artifact, a user, the acceptance check and the evidence of use. Limit the claim to what was verified.'
 ][x.area];
 startRound60({kind:'resume',title:'Claim '+(i+1)+' · '+kind,items:[
 {label:'Your contribution',context:'Résumé excerpt',facts:x.row,ask:'For “'+x.claim+'”, what did you personally build or decide? Separate your work from the team’s contribution.',personal:true,answer:'I would identify my exact change, an artifact that shows it, the team dependency and a result I could reproduce.'},
 {label:kind,facts:x.claim,ask:focus,answer,personal:true},
 {label:'Technical challenge',facts:x.claim,ask:'What is one condition under which this claim fails? '+decision60(),answer:reply60()+' Describe the specific limitation and its effect on the result.'},
 {label:'Restate the claim',facts:x.claim,ask:'Give a defensible 30-second version. Keep only the evidence you can support.',answer:'I would name my own contribution, the test I ran, the observed result and its limits. Omit unsupported numbers.',sec:30,personal:true,follow:true}],
 respond(s,j,v,r){
  if(j===3||!v)return;
  const flags=check58(x,v),t=s.items[j+1];t.quote=v.slice(0,200);
  if(j===0&&flags.team){s.team=true;t.ask='I heard a team result. What was yours alone? '+t.ask}
  if(flags.drift){
   s.drift=true;t.ask='Your résumé lists '+metrics+'. You also mentioned '+flags.numbers.join(' and ')+'. Are these different metrics? Reconcile the units and denominators or correct the claim. '+t.ask;t.follow=true;
  }else if(j===1){
   const b=ask52(v,data.mode,[],null,x.claim);
   if(b)Object.assign(t,{ask:b.prompt,answer:b.answer,quote:b.quote,personal:b.personal,follow:true});
   else if(tools)t.ask='An independent reviewer gets a different result with '+tools+'. Which input or setting would you compare first? '+decision60();
  }
 },
 finish(s,mean){
  x.score=mean;
  if(!c.sample)save60('resume',x.area,mean,{complete:s.text.every(Boolean),drift:!!s.drift,team:!!s.team});
  s.summary=callout(kind,(s.team?'Recheck the distinction between team and individual work. ':'')+(s.drift?'The figures changed. Check whether their baselines are comparable. ':'')+'The rubric assesses the explanation. It cannot verify your employment or project results.'+(c.sample?' This sample is excluded from readiness.':''));
 },links:()=>{
  const next=c.list.findIndex(z=>z.score==null);
  return (next>=0?button60('defend58','Next claim',next,true):button60('defend58','Retry claim',i))+button60('list58','All claims')+button60('clear58','Clear');
 }});
}

