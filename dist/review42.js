'use strict';
// Local, inspectable answer rubric. Report observable evidence and explicit
// counterexamples. A coverage score is not a correctness verdict.
const stop42=new Set(('the this these those for from then first next between one same before after each both any every other all can may could must should also only without change answer include use with into about where why how what which when that than they them you your their would will has have had were was are does did over through under across instead need make more some and but not selected select used our out like until check start show result example compare using match design case name because expected choose specific different should require test whether identify explain value such find look because apply state').split(' '));
const synonym42={connectivity:'connect',connected:'connect',connections:'connect',connection:'connect',wiring:'connect',links:'connect',extracted:'extract',extracting:'extract',extraction:'extract',mismatched:'mismatch',unmatched:'mismatch',mismatches:'mismatch',schematic:'source',golden:'source',reference:'source',terminal:'pin',terminals:'pin',port:'pin',ports:'pin',pin:'pin',violations:'marker',violation:'marker',markers:'marker',rules:'rule',threshold:'limit',minimum:'limit',smaller:'below',less:'below',wider:'above',greater:'above',islands:'island',reproduced:'reproduce',verified:'verify',ownership:'owner',geometry:'shape',geometries:'shape',polygons:'shape',failures:'fail',failure:'fail',fails:'fail',failed:'fail',passing:'pass',passes:'pass',passed:'pass',compared:'compare',comparing:'compare',comparison:'compare',timing:'time',properties:'property',devices:'device',cut:'via',cuts:'via',traces:'trace',splits:'open',split:'open',shorted:'short',releases:'release',checks:'check',checked:'check',tests:'test'};
function normalize42(t){
 return String(t||'').toLowerCase().replace(/[’]/g,"'").replace(/\bl\s*v\s*s\b|layout versus schematic/g,'lvs').replace(/\bd\s*r\s*c\b|design rule check(s|ing)?/g,'drc').replace(/\bp\s*d\s*k\b|process design kit/g,'pdk').replace(/µ/g,'u').replace(/\bnet[ -]list/g,'netlist');
}
function terms42(t){
 const map=new Map();
 for(const word of normalize42(t).match(/[a-z][a-z0-9]+|\d+(?:\.\d+)?/g)||[]){
  const k=synonym42[word]||(word.length>4?word.replace(/s$/,''):word);
  if(stop42.has(k)||k.length<3&&!['rc','id','io','dc','ac','nm','um','pv'].includes(k)&&!/\d/.test(k))continue;
  if(!map.has(k))map.set(k,word);
 }
 return map;
}
const counterGuides42=[
 'If the via is the only connection, extraction can split one schematic net into two layout nets. Trace the open in the LVS report and compare the pin groups before and after restoring the via.',
 'Compare the expected check manifest against per-check completion records for the current run. Check skipped partitions and stale timestamps even if the process returned zero.',
 'For example, markers on nets A and B can be replaced by markers on A and C. Compare rule, cell path and physical location to identify the missing and added markers.',
 'Use timing constraints, delay models, extracted parasitics and the intended corners. Inspect the path report for setup and hold slack under the stated conditions.',
 'A single break in an otherwise continuous wire without a parallel path creates two components. Trace the endpoints in the extracted netlist to verify the split.'
];
const flags42=[
 [/\b(?:clean drc|drc (?:pass|passes|is clean)) (?:always |also )?(?:guarantees?|proves?|ensures?|means) (?:a |that )?(?:clean )?lvs\b/,'DRC alone does not establish netlist equivalence.','Two legal conductors have a missing via. What could LVS report?'],
 [/\b(?:exit (?:status|code) (?:of )?(?:0|zero)|zero exit (?:status|code)) (?:always )?(?:means|proves|guarantees|is) (?:a |the )?(?:clean|pass|success|signoff)\b/,'An exit status alone cannot verify coverage.','Which artifact proves the expected checks actually ran?'],
 [/\b(?:same|matching|equal|identical) (?:marker |device |error )?counts? (?:always )?(?:means?|proves?|guarantees?|confirms?) (?:a |the )?(?:match|pass|equivalence|same|correct|identical)/,'Matching counts can hide a swap or a change of location.','Give two different populations with the same total. Which identity field would you check?'],
 [/\b(?:lvs (?:alone )?(?:measures|checks|verifies|proves) (?:all )?(?:timing|setup time|signal integrity))\b/,'Connectivity comparison alone cannot establish timing.','What extra data would you need to verify timing?'],
 [/\b(?:an? )?open (?:always )?(?:connects|joins|merges) (?:two|different)/,'An open separates a required connection. An unintended connection can merge nets.','How many extracted components would a broken wire create if it had no parallel path?']
];
function reviewText42(input,reference,prompt='',mode=data.mode,personal=false,follow=null){
 const raw=(input||'').trim().slice(0,5000),v=normalize42(raw),words=english42(raw).words;
 const source=terms42(reference),given=terms42(raw),ask=terms42(prompt);
 const concept=[...source.keys()].sort((a,b)=>Number(ask.has(a))-Number(ask.has(b))).slice(0,18);
 const hits=concept.filter(k=>given.has(k)),miss=concept.filter(k=>!given.has(k));
 const conflict=flags42.find(([re])=>re.test(v)&&assertions51(v).some(x=>re.test(x)));
 const absolute=/(?:^|[ .])(?:always|never|guarantees?|all cases|100%|perfectly)(?:\s|\.|$)/.test(v.replace(/\b(?:not|cannot|can't|doesn't|don't|no) (always|guarantee)\b/g,''));
 const reason=/\b(because|since|therefore|if|so|due to|unless|prevent\w*|caus\w*|to avoid|to isolate|leads? to|means|implies|otherwise|by comparing|whereas|rather than|in order to|as a result|hence|so that)\b/.test(v);
 const evidence=/\b(report\w*|logs?|measur\w+|tested|rerun\w*|re-ran|reproduc\w+|confirm\w*|verif\w+|assert\w*|test\w*|observ\w+|inspect\w*|compar\w*|count\w*|trac\w*|validat\w*|replay\w*|manifest\w*|diff\w*|control\w*|example|before|after)\b/.test(v);
 const result=/\b(expect\w*|result\w*|mismatch\w*|unchanged|dropped|return\w*|should|would see|must|block\w*|match\w*|pass\w*|fail\w*|show\w*|reject\w*|reduc\w*|detect\w*|eliminat\w*|became|found|caught|identified|prevent\w*|stop\w*|remain\w*|improv\w*)\b|\d/.test(v);
 const action=/\b(i|my|we|check\w*|select\w*|hold\w*|explain\w*|choose|use\w*|compar\w*|set|extract\w*|mark\w*|keep\w*|trace\w*|return\w*|flag\w*|collect\w*|reject\w*|release\w*|run\w*|isolate\w*|record\w*)\b/.test(v);
 const role=[action||reason,evidence&&action,/\b(if|risk|unless|versus|but|however|instead|control|boundary|trade.?off|alternative|limit\w*|fail\w*|rollback|otherwise|reject\w*)\b/.test(v),/\b(owner\w*|team|assign\w*|accountable|approv\w*|escalat\w*|delegate\w*|lead|responsible|reviewer)\b/.test(v)&&action][mode];
 const who=personal&&/\b(i|my)\b/.test(v);
 const relevant=words>=5&&(personal?who&&action:hits.length>=Math.min(2,concept.length||2)&&!!hits.length);
 const facts=personal?'Personal action':'Reference coverage';
 const roleHint=['State a concrete action or explain the mechanism.','Describe your own test or implementation step.','Name a boundary, alternative or release risk.','Identify an owner and the decision they must make.'][mode];
 const labels=hits.map(k=>source.get(k)),missing=miss.map(k=>source.get(k));
 const rows=[
  [facts,relevant,personal?'Describe what you personally did.':missing.length?'Revisit the guide around '+missing.slice(0,3).join(', ')+'.':'Connect the answer to the technical prompt.'],
  ['Reasoning',reason&&words>=8,'Explain why your decision follows from the evidence.'],
  ['Verification',evidence&&result&&words>=8,'Give one check and predict what it should show.'],
  [['Explanation','Execution','Trade-off','Ownership'][mode],role&&words>=8,roleHint]
 ];
 let score=rows.filter(x=>x[1]).length;
 if(!relevant||conflict)score=Math.min(score,1);
 if(absolute)score=Math.min(score,3);
 const band=conflict?'conflict':!relevant?'scope':absolute?'boundary':!reason?'why':!evidence||!result?'proof':!role?'role':'challenge';
 return evaluate46(raw,reference,prompt,mode,personal,{score,band,labels,missing,rows,words,warning:conflict?.[1]||(absolute?'An absolute claim needs a boundary or counterexample.':''),counter:conflict?.[2],counterGuide:conflict&&counterGuides42[flags42.indexOf(conflict)],personal},{follow,reason,evidence,action,result,role,relevant,absolute,hits,concept});
}
function report42(r){return report46(r)}
function inline42(owner,i,text,ref,ask,personal=false,follow=null){
 const take=owner&&voice41.take(owner,i),v=take?.words?.trim()||text?.trim();
 if(!v||!ref)return '';
 const r=reviewText42(v,ref,ask,data.mode,personal,follow);
 return fold('Answer feedback · '+r.total+' / 100',report42(r)+englishView42(v,take?.words?.trim()?take.stats?.duration||take.seconds:0)+(take?.words?'':wording48(v)));
}
let adaptive42=null;
function clear42(){
 adaptive42=null;repeat42=null;exercise42=null;incident42=null;marker42=null;
}
function startBar42(){
 return '<div class="coach-entry v42-launch">'+action('xMenu',tile('spark','purple',22)+'<span><b>Adaptive interview</b><small>Quick or in-depth follow-ups based on your answer</small></span>','card pv-launch')+
 action('voice54',tile('mic','orange',22)+'<span><b>Voice coaching</b><small>Replay pauses, compare takes and practise pronunciation</small></span>','card pv-launch')+'</div>';
}
const progress42=()=>data.review42??={};
const track42=()=>progress42()[data.mode]??={adaptive:{},code:{},incidents:{},markers:{}};
function menu42(){
 const pool=pool40(),rec=track42(),seen=Object.keys(rec.adaptive).length;
 const weakRows=pool.filter(q=>(rec.adaptive[q.id]?.total??rec.adaptive[q.id]?.score*100/12)<67);
 show(modalHead('Adaptive interview')+'<div class="v41-prompt"><div class="desk-top"><span class="tag purple">'+html(roles[data.mode])+'</span><small>'+seen+' reviewed in this career</small></div>'+
 '<p>Choose a topic. Speak with local transcription or type your answer. Your reasoning determines the next question.</p>'+switch47()+
 '<p class="v42-muted">'+html(jobIndex()<0?'All roles':targetJobs[jobIndex()].name)+' · Six dimensions score the opening. A seventh measures how you handle follow-ups. Only scores and question IDs are saved automatically.</p>'+
 '<div class="v41-opts">'+topics().map((title,t)=>{
  const n=pool.filter(q=>q.t===t).length;
  return n?action('xBegin',topicTile(t,19)+'<span><b>'+html(title)+'</b><br><small>'+many(n)+'</small></span>','',t):'';
 }).join('')+'</div>'+
 (weakRows.length?'<div class="actions">'+action(length47===5?'long47':'xExact','Retry a weak question · '+weakRows.length,'btn secondary small',weakRows.sort((a,b)=>rec.adaptive[a.id].score-rec.adaptive[b.id].score)[0].id)+'</div>':'')+
 '<p class="v42-muted">For a specific question, use Answer guide → Adaptive interview.</p></div>','guide-modal');
}
function begin42(id,topic,count=3){
 const rec=track42().adaptive,pool=pool40().filter(q=>q.t===topic);
 const q=id?byId(id):shuffled(pool).sort((a,b)=>(rec[a.id]?.score??-1)-(rec[b.id]?.score??-1))[0];
 if(!q||q.mode!==data.mode)return;
 clearInterval(interval);voice41.reset('modal');
 const opening=q.q+(q.key?' Explain the choice without relying on options.':'');
 adaptive42={q,count,items:[{prompt:opening,answer:(q.key?q.key+'. ':'')+q.a,kind:'Opening'}],j:0,results:[],text:[]};
 present42();
}
function present42(){
 const s=adaptive42,q=s.q,j=s.j,x=s.items[j],target=[60,45,45,60,45][j];
 show(modalHead('Adaptive interview')+'<div class="v41-prompt">'+
 '<div class="desk-top"><span class="tag purple">'+html(q.sub)+'</span><small>'+(j+1)+' / '+s.count+' · '+target+' sec target</small></div>'+
 '<progress aria-label="Panel progress" max="'+s.count+'" value="'+(j+1)+'"></progress>'+
 (j?fold('Opening question','<p>'+html(s.items[0].prompt)+'</p>'):'')+
 (x.quote?callout('From your answer',x.quote):'')+'<h3>'+html(x.kind)+'</h3><h2 class="prompt">'+html(x.prompt)+'</h2>'+
 voice41.box(s,j,x.prompt,target,'modal','Adaptive · '+q.sub+' · '+(j+1))+
 '<textarea rows="5" id="xAnswer" maxlength="3600" autocomplete="off" aria-label="Interview answer" placeholder="Type your answer here if you are not using the spoken transcript."></textarea>'+
 '<p class="v42-muted">If both are present, the selected take’s transcript is evaluated. Review the wording before continuing.</p>'+
 forecast100()+'<div class="actions end">'+action('xSkip','Skip','text-btn')+action('xRespond',j===s.count-1?'Review interview':'Ask follow-up','btn primary small')+'</div></div>','guide-modal');
}
function probe42(s,r,v){
 const q=s.q,base=s.items[s.j],turns=makeTurns(q);
 const quote=(v.split(/(?<=[.?!])\s+|\n+/).find(t=>/\d|\balways\b|\bnever\b|\bbecause\b/i.test(t))||v).slice(0,165);
 const detail=terms42(v);
 const options=[...turns.slice(1,4).map(([prompt,answer],i)=>({prompt,answer,kind:['Applied case','Pushback','Proof'][i]})),
  ...angles(q).map(a=>({prompt:(a.context?a.context+' ':'')+a.p,answer:a.a,kind:a.label||'Follow-up'}))].filter(x=>x.prompt&&x.answer&&!s.items.some(t=>t.prompt.includes(x.prompt)));
 const ranked=options.map(x=>({...x,strength:[...terms42(x.prompt+' '+x.answer).keys()].filter(k=>detail.has(k)).length})).sort((a,b)=>b.strength-a.strength);
 const chosen=ranked[0]||{prompt:turns[3][0],answer:turns[3][1],kind:'Proof'};
 const anchor=r.labels.find(x=>!normalize42(base.prompt).includes(x))||q.sub;
 const num=v.match(/\b\d+(?:\.\d+)?\s*(?:%|nm\b|ps\b|ns\b|ms\b|mv\b|x\b)/i)?.[0];
 const kind={scope:'Clarify the answer',conflict:'Check the claim',boundary:'Find a limit',why:'Explain why',role:'Defend your role',proof:'Show evidence',challenge:'Changed condition'}[r.band];
 const same=(prompt)=>({quote,kind,prompt,answer:base.answer});
 if(r.counter&&!s.items.some(x=>x.prompt.includes(r.counter)))return {quote,kind,prompt:r.counter+' Explain how this changes your original claim.',answer:r.counterGuide,personal:false};
 if(!v)return {kind:'Work through a case',prompt:turns[1+s.j][0],answer:turns[1+s.j][1]};
 if(s.j===0){
  if(r.band==='scope')return same(q.t===5?'What action did you own and what did someone observe afterward?':'Bring this back to '+q.sub+'. Which input or condition determines the answer? Give the result you expect.');
  if(r.band==='boundary')return same('You made an absolute claim. Give one condition where it breaks and explain its effect on '+anchor+'.');
  if(num)return same('How did you establish “'+num+'”? State the baseline, what stayed fixed and how you would reproduce the result.');
  if(r.band==='why')return same('You mentioned '+anchor+'. What mechanism links it to your conclusion? Give one case where that link changes.');
  if(r.band==='role')return same(['What check would you carry out yourself?','What implementation did you own and how did you verify it?','Which alternative did you reject? Give a failure that would reverse your choice.','Who owns the final decision, and what evidence would stop release?'][data.mode]);
  if(r.band==='proof')return {quote,kind,prompt:'What would prove your statement about '+anchor+'? '+turns[3][0],answer:turns[3][1]};
 }
 const prefix=r.band==='scope'||r.band==='why'?'Use this case to make the mechanism explicit. ':r.band==='boundary'?'Test the boundary of your claim. ':r.band==='proof'?'Predict a result that would disprove your answer. ':'';
 return {...chosen,quote,prompt:prefix+chosen.prompt};
}
function next42(skip){
 const s=adaptive42;if(!s||s.done||!voice41.ready(s,s.j))return;
 const j=s.j,x=s.items[j],t=voice41.take(s,j);
 const v=skip?'':t?.words?.trim()||$('#xAnswer').value.trim();
 if(!v&&!skip){toast('Add your answer or a transcript, or choose Skip.');return}
 const r=reviewText42(v,x.answer,x.prompt,s.q.mode,x.personal??(s.q.t===5),j?{previous:s.text[j-1]}:null);
 recordConfidence100(s,r.total,j===0?s.q:null,skip);
 s.results.push(r);s.text.push(v);
 if(j+1<s.count){s.items.push(challenge47(s,r,v));s.j++;present42();return}
 s.done=true;const score=s.results.reduce((n,x)=>n+x.score,0),rec=track42().adaptive,previous=rec[s.q.id]?.score;
 const total=Math.round(s.results.reduce((n,x)=>n+x.total,0)/s.results.length);
 recordAdaptive49(s,total);
 rec[s.q.id]={total,score:Math.round(score*3/s.count),attempts:(rec[s.q.id]?.attempts||0)+1};save();
 show(modalHead('Interview review')+offerAdaptive85(s)+estimateLine100(s)+'<div class="v41-prompt"><div class="desk-top"><h2>'+total+' / 100</h2><small>'+score+' / '+(4*s.count)+' coverage points</small><span class="tag mint">'+(previous==null?'First attempt':'Previous coverage · '+previous+' / 12')+'</span></div>'+
 feedback64('Local estimate',s.count+' turns',local64(s.results,s.items),true)+path47(s)+recap52(s)+'<p>Compare each answer with the guide. The score averages your weighted answers. Coverage points track the original four checks per answer. A technical reviewer may reach a different conclusion.</p>'+
 s.items.map((item,i)=>{
  const clip=voice41.take(s,i);
  return '<section class="v41-review"><h3>'+html(item.prompt)+'</h3>'+voice41.replay(s,i)+callout('Answer evaluated',s.text[i]||'Skipped')+report42(s.results[i])+
   (s.text[i]&&!clip?.words?englishView42(s.text[i],0)+wording48(s.text[i]):'')+callout('Reference reasoning',item.answer)+'</section>';
 }).join('')+'<div class="actions">'+action(s.count===5?'long47':'xExact','Try again','btn primary small',s.q.id)+action('xMenu','Change topic','btn secondary small')+action('daily49','Today’s practice','btn secondary small')+action('close','Done','btn secondary small')+'</div></div>','guide-modal');
}


function action42(el){
 const op=el.dataset.do;if(!op?.startsWith('x'))return;
 const val=el.dataset.v||'',n=Number(val);
 switch(op){
  case 'xMenu':voice41.reset('modal');adaptive42=null;menu42();break;
  case 'xBegin':{const q=choose49(n);if(q)begin42(q.id,n,length47);break}
  case 'xExact':begin42(val);break;
  case 'xRespond':case 'xSkip':next42(op==='xSkip');break;
  case 'xPhrase':if(!practice54||voice41.ready(practice54,0)){practice54=null;repeatPage42(n)}break;
  case 'xCheckPhrase':compareWords42();break;
  case 'xCodes':algorithmsMenu42();break;
  case 'xCode':editAlgo42(n);break;
  case 'xRun':runAlgo42();break;
  case 'xMarkers':markerMenu42();break;
  case 'xPredict':voice41.reset('modal');marker42=makeMarker42(data.mode,n);presentMarker42();break;
  case 'xGuess':{
   const [row,k,pick]=val.split('|');
   marker42.guesses[row+'|'+k]=pick;
   el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el));break;
  }
  case 'xBlame':marker42.choice=n;$$('[data-do="xBlame"]').forEach(b=>b.setAttribute('aria-pressed',b===el));break;
  case 'xJudge':judgeMarker42();break;
  case 'xVerify':repair42();break;
  case 'xReleases':releaseMenu42();break;
  case 'xIncident':openIncident42(n);break;
  case 'xCsv':exportEvents42(val);break;
  case 'xPage':incident42.offset=Math.max(0,incident42.offset+n);filter42();break;
  case 'xFilter':incident42.view=val;incident42.offset=0;
   $$('[data-do="xFilter"]').forEach(b=>b.setAttribute('aria-pressed',b===el));filter42();break;
  case 'xPatch':{
   const c=incident42.chosen;
   if(c.has(n))c.delete(n);else if(c.size<3)c.add(n);else{toast('Deselect an action before replacing it.');break}
   el.setAttribute('aria-pressed',c.has(n));resetImpact42();break;
  }
  case 'xRerun':rerun42();break;
  case 'xDefend':{
   const s=incident42;if(!voice41.ready(s,0))break;
   const text=voice41.take(s,0)?.words?.trim()||$('#xDefense').value;
   $('#xDefenseResult').innerHTML=report42(reviewText42(text,s.spec[10],s.spec[9]))+callout('Reference reasoning',s.spec[10]);break;
  }
 }
}
