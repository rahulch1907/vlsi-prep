'use strict';
// Stable lookup for practice, mock, typed, transcript and follow-up reviews.
// Do not send text or audio to an external service.
const opening46=new Map(),reply46=new Map();
for(const q of questions){
 opening46.set(q.q,q);
 reply46.set(q.a,q);
 if(q.key)reply46.set(q.key+'. '+q.a,q);
}
const prefixes46={f:1e-15,p:1e-12,n:1e-9,u:1e-6,m:1e-3,k:1e3,M:1e6,G:1e9,T:1e12};
function symbol46(s){
 return s.replace(/\b(kilo|mega|micro|milli|nano|pico|femto|giga)[ -]+(?=ohms?|volts?|amps?|amperes?|seconds?|farads?|watts?|hertz)/gi,'$1').replace(/\bkilohms?\b/gi,'kΩ').replace(/\bmegohms?\b/gi,'MΩ').replace(/\bminus\s+(?=\d)/gi,'-').replace(/[μµ]/g,'u').replace(/mV per decade/gi,'mV/decade').replace(/mV threshold reduction per volt/g,'mV/V').replace(/Ω per (?:additional )?micromet(?:er|re)/g,'Ω/um').replace('cm²/V·s','cm²/(V·s)').replace(/[−–]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,t=>'^'+[...t].map(c=>'0123456789-+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(c)]).join(''))
 .replace(/(\d),(?=\d{3}(?:[^\d]|$))/g,'$1').replace(/(\d)\s*[×x*]\s*10\^?([+-]?\d+)/g,'$1e$2')
 .replace(/(\d)\s*·\s*10\^([+-]?\d+)/g,'$1e$2')
 .replace(/(?:holes?|electrons?|carriers?)?\s*per cubic centimete?rs?/gi,' cm^-3')
 .replace(/(?:holes?|electrons?|carriers?)?\s*\/\s*cm(?:\^?3)\b/gi,' cm^-3')
 .replace(/\b(kilo|mega|micro|milli|nano|pico|femto|giga)?(ohms?|volts?|amps?|amperes?|seconds?|farads?|watts?|hertz|degrees?|percent|microns?)\b/gi,(_,x,y)=>({kilo:'k',mega:'M',micro:'u',milli:'m',nano:'n',pico:'p',femto:'f',giga:'G'}[x?.toLowerCase()]||'')+({ohm:'Ω',volt:'V',amp:'A',ampere:'A',second:'s',farad:'F',watt:'W',hertz:'Hz',degree:'°',percent:'%',micron:'um'}[y.toLowerCase().replace(/s$/,'')]))
 .replace(/([kMG])\s*(?:ohms?|Ω)/gi,(_,x)=>(x==='K'?'k':x)+'Ω').replace(/\bcm-3\b/g,'cm^-3').replace(/\bcm3\b/g,'cm^3')
 .replace(/([fuµpnmkM])\s+(?=[VAΩsFWSC]\b)/g,'$1');
}
const unit46=/^\s*(percentage points?|trials?|cycles?|cm\^2\/(?:\(V·s\)|V·s|Vs)|cm\^-2·s\^-1|cm\^-3|cm\^2\/s|A\/cm\^2|V\/cm|cm\/s|eV|meV|°C|°|K\^-1|s\^-1|V\^-1|dB|%|[fpnumkMGT]?(?:Hz|Ω|V|A|S|s|F|C|W|J|m|K)(?:\^2)?(?:\/(?:√Hz|sqrt\(Hz\)|decade|dec|°C|V|us|um|cm\^2|cm))?)(?![a-zA-Z0-9_])/;
function base46(s){
 const x=symbol46(s).replace('sqrt(Hz)','√Hz').replace(/\/dec$/,'/decade');
 if(x==='%'||x==='V/V'||x===''||/^(trials?|cycles?)$/.test(x))return ['ratio',x==='%'?.01:1];
 if(x==='mV/V')return ['ratio',.001];
 if(x==='percentage point')return ['percentage points',1];
 if(x.length>1&&prefixes46[x[0]]&&/^(Hz|Ω|[VASFmCsWJ]|eV)/.test(x.slice(1)))return [x.slice(1),prefixes46[x[0]]**(x.endsWith('^2')?2:1)];
 return [x,1];
}
function quantities46(text){
 const raw=symbol46(text).replace(/\b10\^([+-]?\d+)/g,'1e$1').replace(/\bone half\b/gi,'0.5').replace(/\bone third\b/gi,'0.3333333').replace(/\bone quarter\b/gi,'0.25').replace(/\btenfold\b/gi,'10').replace(/\bhundredfold\b/gi,'100').replace(/\beleven\b/gi,'11').replace(/\b(?:excess )?(?:electrons|holes|carriers)\s+(?=cm\^-3)/gi,'').replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/gi,w=>String('zero one two three four five six seven eight nine ten'.split(' ').indexOf(w.toLowerCase())));
 const pattern=/(?<![A-Za-z0-9_^])[-+]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/g;
 let match,out=[];
 while((match=pattern.exec(raw))){
  const m=raw.slice(pattern.lastIndex).match(unit46);
  if(m)pattern.lastIndex+=m[0].length;
  const u=m?.[1]||'',n=Number(match[0]);
  if(!Number.isFinite(n))continue;
  out.push({u,n,label:match[0]+(u?' '+u:''),end:pattern.lastIndex});
 }
 return out;
}
function measurement46(v,d){
 const [dim,scale]=base46(d.unit),all=quantities46(v);
 if(!all.length)return {state:'absent',msg:'Supply a numerical result'+(d.unit?' in '+d.unit:'')+' and show how you obtained it.'};
 const matching=all.filter(x=>x.u&&base46(x.u)[0]===dim);
 const last=all.at(-1);
 const final=/\b(?:answer|result|finally|therefore|so|gives|equals|hence|obtain)\b|[=≈]/i;
 const end=symbol46(v).split(final).at(-1);
 const answer=quantities46(end);
 const conclusion=(answer.length&&end.length<symbol46(v).length)?answer[0]:null;
 const x=conclusion&&(conclusion.u||!d.unit)?conclusion:matching.at(-1)||last;
 if(matching.length>1&&matching.some(t=>t!==x&&Math.abs(t.n*base46(t.u)[1]/scale-d.value)<=(d.tol+1e-12))&&/\b(?:or|either|maybe|possibly)\b/i.test(v)){
   return {state:'absent',msg:'Several possible results appear here. Pick one final value and state what assumption it uses.'};
 }
 let val=x.n;
 const explain='The worked result is '+Number(d.value.toPrecision(5))+(d.unit?' '+d.unit:'')+'.';
 if(!x.u&&dim!=='ratio'){
   if(Math.abs(val-d.value)>d.tol)return {state:'wrong',msg:'Check the magnitude and specify the unit. '+explain};
   return {state:'unit',msg:'The magnitude matches in '+d.unit+'. State the unit explicitly.'};
 }
 if(!x.u&&['%','mV/V'].includes(d.unit)&&Math.abs(val-d.value)<=d.tol)return {state:'unit',msg:'Make the scale explicit with '+d.unit+'.'};
 const [xd,xs]=base46(x.u);
 if(xd!==dim)return {state:'wrong',msg:'I read “'+x.label+'”. Check the physical dimension. '+explain};
 val*=xs/scale;
 const ok=Math.abs(val-d.value)<=d.tol+Math.abs(d.value)*1e-12;
 if(ok)return {state:'match',msg:'“'+x.label+'” agrees with the worked result within the rounding allowance.'};
 const off=Math.abs(val/d.value);
 return {state:'wrong',msg:'I read “'+x.label+'”. '+(val*d.value<0?'Check the sign and reference direction. ':off>90||off<.011?'Check engineering prefixes and powers of ten. ':'')+explain};
}
function output46(v,q){
 const t=q.deck.t,want=String(t.tests[(pvIssue(t)+1)%t.tests.length].expected);
 const raw=v.toLowerCase().trim(),mask=/^[01]{8}$/.test(want);
 const found=mask?raw.match(/\b[01]{8}\b/):['marker','clear','open'].includes(want)?raw.match(/\b(marker|clear|open)\b/):null;
 if(!found)return;
 if(/\b(not|no|without|isn.t)\s+(?:a\s+)?$/.test(raw.slice(0,found.index)))return;
 return found[0]===want?{state:'match',msg:'The predicted output matches the fixture.'}:{state:'wrong',msg:'The fixture gives '+want+'. Check the intermediate layers in Technical detail.'};
}
const pitfalls46=[
 [/\b(?:drc|geometry) (?:alone |pass |clean )?(?:guarantees?|proves?|ensures?) (?:that )?(?:the )?(?:circuit|connectivity|netlist|lvs)\b/,'A geometry check alone cannot prove electrical equivalence.','What happens if a required via is missing between legal shapes?',counterGuides42[0]],
 [/\b(?:lvs (?:pass(?:es)? |alone )?|clean lvs )(?:proves?|guarantees?|ensures?) (?:a )?(?:clean )?(?:drc|timing|performance|reliability)\b/,'A netlist match leaves geometry and performance unproven.','Give a connected layout that violates a spacing rule.','Two correctly routed nets can be closer than the allowed gap. Check spacing independently.'],
 [/\b(?:an? )?short (?:always )?(?:splits|separates|disconnects) (?:a|two|one|the)\b/,'A short joins nodes that should be separate.','Which net count changes when a single bridge joins two isolated nets?','With no other changes two components merge into one. Locate the first new conducting path.'],
 [/\b(?:an? )?(?:ideal )?capacitor (?:is (?:a )?short(?: circuit)?|conducts (?:steady )?current) (?:at|in|under) (?:steady[- ]state )?dc\b/,'For an ideal capacitor, constant voltage gives zero displacement current.','What does i = C dV/dt predict after settling?','At fixed voltage the derivative vanishes. A leakage path requires another model element.'],
 [/\b(?:ac (?:analysis|simulation)|small.signal analysis) (?:always )?(?:captures|models|predicts|simulates) (?:large.signal |nonlinear )?(?:clipping|slew rate|saturation distortion)\b/,'Linearized AC analysis does not reproduce large-signal limiting.','Which analysis would expose clipping as input amplitude increases?','Use a transient amplitude sweep at the same bias and load. Inspect the time waveform for rail limits.'],
 [/\b(?:zero|0|no) failures? (?:always )?(?:prove|guarantee|mean)s? (?:a )?(?:100%|perfect yield|zero risk|no risk)\b/,'A finite sample cannot establish perfect yield.','How would you bound the failure probability after zero failures?','For n independent trials, an approximate one-sided 95% upper bound is 3/n for large n.'],
 [/\b(?:electron|electrons) drift (?:in the same direction as|along|with) (?:the )?(?:applied )?electric field\b/,'Electron drift velocity opposes the electric field. Conventional drift current has the opposite sign to electron flux.','What changes if holes carry the current?','Hole drift and conventional current point along the applied field for positive mobility.'],
 [/\b(?:a |an )?(?:positive )?phase margin (?:always )?(?:guarantees?|proves?) (?:stability|a stable)\b/,'Check the feedback convention, open-loop poles and additional crossovers.','What would you inspect if loop gain crosses unity more than once?','Check the full loop response including Nyquist encirclements and open-loop right-half-plane poles.'],
 [/\b(?:temperature|tnom) (?:and|is the same as) (?:tnom|temperature|temp) (?:are interchangeable|are identical|are the same)\b/,'Distinguish the model reference temperature from the operating temperature.','Which setting changes the operating temperature in ngspice?','Use .temp for operating temperature and retain the specified TNOM for model data.']
];
function error46(v,ref,q){
 const claims=assertions51(v).filter(x=>!/\b(?:incorrect|myth|false|wrong|not true|disagree|misconception|untrue|does not mean)\b/.test(x));
 for(const s of claims){
  const pit=pitfalls46.find(([re])=>re.test(s));
  if(pit)return pit.slice(1);
  const extra=misconceptions51.find(([re])=>re.test(s)&&!/\b(?:not|never|doesn.t|cannot|can.t|no)\s*$/.test(s.slice(0,s.search(re))));
  if(extra)return extra.slice(1);
 }
 if(!v||v===ref)return;
 const opposing=contradiction51(v,q);
 if(opposing)return opposing;
 if(!q)return;
 if(/^(?:yes|no)\b/.test(ref)&&/^(?:yes|no)\b/.test(v)&&ref.split(/\b/)[0]!==v.split(/\b/)[0])
  return ['The opening yes or no differs from the reference. Check whether your answer assumes a different condition.','Which condition would reverse your decision?',q.a];
 
 const dir=[['increases','decreases'],['rises','falls'],['doubles','halves'],['positive','negative'],['higher','lower'],['open','short'],['triode','saturation'],['passes','fails']];
 const key=ref.split(/[.;]/)[0];
 const flat=t=>t.replace(/\b(?:does not|do not|is not|not|never|cannot|no|doesn't|isn't|don't)\b/g,'').replace(/\s+/g,' ').trim();
 const inverted=flat(v)===flat(ref)&&v!==ref;
 const opposed=dir.some(([a,b])=>{
  const ra=new RegExp('\\b'+a+'\\b'),rb=new RegExp('\\b'+b+'\\b');
  if(/\b(?:not|no|never|unless|if|without|rather than|instead|avoid|cannot)\b/.test(v+' '+key))return false;
  const sameWords=[...terms42(key).keys()].filter(t=>terms42(v).has(t)).length;
  return sameWords>=2&&((ra.test(key)&&!rb.test(key)&&rb.test(v)&&!ra.test(v))||(rb.test(key)&&!ra.test(key)&&ra.test(v)&&!rb.test(v)))&&flat(v).replace(ra,'#').replace(rb,'#')===flat(key).replace(ra,'#').replace(rb,'#');
 });
 if(inverted||opposed)return ['Your conclusion appears to reverse the guide. Check the stated condition and sign.','What observation distinguishes the two opposite conclusions?',q.a];
}
function evaluate46(raw,reference,prompt,mode,personal,r,features){
 const q=opening46.get(prompt)||reply46.get(reference);
 const typed=raw.trim(),v=normalize42(typed),ref=normalize42(reference);
 const exact=!!typed&&typed===String(reference).trim();
 const d=numerical46[q?.id];
 let result,err;
 if(!personal&&typed){
  if(d?.value!=null)result=exact?{state:'match',msg:'The supplied answer matches the numerical guide.'}:measurement46(typed,d);
  else if(q?.deck&&!q.deck.origin&&q.mode===0)result=output46(typed,q);
  if(!exact&&r.band!=='conflict'){
   err=error46(v,ref,q);
   const claims=!err&&result?.state!=='wrong'&&reasoning66(v,ref,q);
   if(claims?.error)err=claims.error;
   else if(claims&&!result)result=claims.checked?{state:'match',msg:claims.checked}:{state:'absent',msg:claims.missing};
  }
  if(!err&&q&&typed.trim().length>10&&normalize42(prompt).trim()===v){
   result={state:'absent',msg:'This repeats the question. Give a conclusion in your own words.'};
  }
  if(!exact&&q?.key){
   const choice=q.choices.find(s=>v===normalize42(s)||v.startsWith(normalize42(s)+' because'));
   if(choice)result=choice===q.key?{state:'match',msg:'The choice agrees with the key.'}:{state:'wrong',msg:'Revisit the selected option. The key is '+q.key+'.'};
  }
 }
 if(!exact&&q?.sp75)err=acceptedTrap75(q,raw)||err;
 let {reason,evidence,action,result:outcome,role,relevant,absolute,hits,concept}=features;
 let match=result?.state==='match',incomplete=['absent','unit'].includes(result?.state);
 const conflict=!!err||r.band==='conflict'||result?.state==='wrong';
 if(conflict){match=false;incomplete=false;if(result?.state!=='wrong')result=null;}
 if(err||result?.state==='wrong'){
   [r.warning,r.counter,r.counterGuide]=err||[result.msg,'Recalculate the disputed result from the original inputs. Which unit, sign or intermediate step determines the answer?',d?.calc||q?.a||reference];
   r.band='conflict';r.score=Math.min(1,r.score);
 }else if(incomplete){
   r.counter=d?'State the final quantity and its unit. What relationship did you use to get there?':'What conclusion can you draw from the information given?';r.counterGuide=d?.calc||reference;
   r.band='proof';r.score=Math.min(2,r.score);
 }
 const arithmetic=/(?:\d\s*[-×*/+÷]\s*\d|√|\d\s*=|[a-z]\s*=\s*[-\d]|divid\w+|multipl\w+|subtract\w+|parallel|square root|reciprocal|logarithm|proportional)/i.test(typed);
 reason=reason||arithmetic||/\b(explains?|consequently|thus|produces?|implies?|makes?|forces?|depends?|limits?|leaves?|reduces?|increases?)\b/.test(v);
 const support=evidence||/\b(sweep|plot|print|measure|rerun|simulate|inspect|verify|experiment|test|diff|probe|compare)\w*\b/.test(v);
 const specific=outcome||match||/\b(fall|rise|grow|drop|stable|higher|lower|unchanged|visible|equal|open|short|reduce|increase)\w*\b/.test(v);
 const boundary=/\b(assuming|given|unless|only|under|constant|fixed|ideal|ignoring|except|if|but|otherwise|trade.off|risk|limit\w*|neglect\w*)\b/.test(v);
 return score51({r,typed,v,ref,exact,q,match,conflict,incomplete,result,personal,reason,support,specific,boundary,action,role,relevant,hits,concept,arithmetic,mode,absolute,follow:features.follow});
}
function report46(r){return view51(r)}
