'use strict';
// Check the relationship between a quantity and its verdict, or a physical
// variable and its direction. A bag of keywords cannot resolve either one.
function clauses66(s){
 const parts=normalize42(s).replace(/\b(?:don't|doesn't|shouldn't|isn't|won't|can't|wouldn't)\b/g,'not')
  .split(/[;!\n]|\.(?=\s|$)|\s+but\s+/).map(x=>x.trim()).filter(Boolean);
 const correction=parts.findLastIndex(x=>/^(?:correction\b|i meant\b|i was wrong\b|let me correct|actually\b)/.test(x));
 return parts.slice(Math.max(0,correction)).filter((s,i,a)=>!/\?$/.test(s)&&
  !/^(?:that|this|it) (?:(?:claim|result|statement) )?(?:is |was )?(?:false|wrong|incorrect|a myth|not true)\b/.test(a[i+1]||'')&&
  !/\b(?:incorrect to say|myth|mistakenly|it is false|wrong to say|someone claims|i disagree|it is wrong|incorrectly|previously thought)\b/.test(s))
  .map(x=>x.replace(/\b(?:rather than|instead of|as opposed to)\b.*/,'').trim());
}
const quantity66=/\b(\d+(?:\.\d+)?)\s*(nm|nanomet(?:er|re)s?|um|microns?|micromet(?:er|re)s?)\b/gi;
const verdict66=/\b(pass(?:es)?|legal|valid|allowed|meets?|acceptable|clear|compliant|satisf(?:y|ies)|permitted|ok|accepted|fail(?:s)?|illegal|invalid|rejected|violate(?:s)?|a violation|too narrow|below (?:the )?minimum|flagged|a marker)\b/;
function widthClaims66(s){
 const facts=[];
 for(const part of clauses66(s.replace(/[µμ]/g,'u'))){
  const lengths=[...part.matchAll(quantity66)];
  for(const [i,m] of lengths.entries()){
   const n=Math.round(+m[1]*(m[2][0]==='n'?1:1000)*1e6)/1e6;
   const left=part.slice(i?lengths[i-1].index+lengths[i-1][0].length:0,m.index);
   const right=part.slice(m.index+m[0].length,lengths[i+1]?.index);
   // Separate the reported tool behavior from the candidate's decision.
   const observed=/\b(?:deck|run|tool|report|drc)\b.*\b(?:flags?|marked|reports?|flagged|failed|shows?)\b/.test(left);
   const after=right.match(verdict66);
   const rev=left.match(/\b(pass|fail|reject|allow|flag|accept|mark|clear|violates?) (?:only )?(?:the )?(?:strip (?:at|of) )?$/);
   let word=after?.[0],prefix=right.slice(0,after?.index);
   if(/\b(?:false positive|incorrect marker|erroneous (?:marker|violation)|should be clean|should be unflagged)\b/.test(right)){
    facts.push([n,true]);continue;
   }
   if(!after||prefix.length>60||/\b(?:and|while|whereas|only|because|since|so|if|before|above)\b/.test(prefix)){
    if(!rev||observed)continue;
    word=rev[1];prefix=left.slice(0,rev.index);
   }else if(observed&&!/\b(?:should|must|actually|supposed)\b/.test(prefix))continue;
   if(/\b(?:was|reported|got|is being|has been|currently|did|might|could|may)\b/.test(prefix)&&!/\b(?:should|must)\b/.test(prefix))continue;
   if(word==='flagged'&&!/\b(?:should|must|expect)\b/.test(prefix))continue;
   const positive=/^(?:pass|legal|valid|allow|meet|accept|clear|compliant|satisf|permit|ok)/.test(word);
   facts.push([n,positive!==/\b(?:not|never|cannot|no)\b/.test(prefix)]);
  }
 }
 return facts;
}
function boundary66(v,ref,q){
 const facts=widthClaims66(ref);
 if(!facts.some(x=>x[1])||!facts.some(x=>!x[1]))return;
 const legal=Math.min(...facts.filter(x=>x[1]).map(x=>x[0]));
 if(!facts.every(([n,pass])=>(n>=legal)===pass)||!/\bminimum\b/.test(ref))return;
 const observed=widthClaims66(v);
 const problem=observed.find(([n,pass])=>pass!==(n>=legal));
 const op=clauses66(v).join('; ').replace(/≤/g,'<=').replace(/≥/g,'>=').match(/\b(?:fail|violat\w*|marker|flag|reject)\w*[^.;]{0,32}?(<=|>=|<|>)\s*(\d+(?:\.\d+)?)\s*(nm|um)\b/);
 const wrongOp=op&&+op[2]*(op[3]==='um'?1000:1)===legal&&op[1]!=='<';
 if(problem||wrongOp||/\b(?:equality|equal width|the minimum itself)\s+(?:is |should )?(?:fail|illegal|forbidden|a violation|invalid)/.test(v)){
  const reason=problem?problem[0]+' nm '+(problem[0]<legal?'is below the minimum and should fail.':'meets the minimum and should pass.'):'A width equal to the minimum is allowed.';
  return {error:[reason+' The violation condition is width < '+legal+' nm.','Which of the three test widths would an inclusive comparison flag by mistake?',q.a]};
 }
 if(observed.length)return {checked:'The width verdict'+(observed.length===1?' agrees':'s agree')+' with the inclusive '+legal+' nm minimum.'};
 if(!op&&!/\b(?:equality is (?:permitted|allowed|legal)|false positive|strictly (?:less|below))\b/.test(v))
  return {missing:'State which width should pass and which should fail. A reported marker alone does not establish a violation.'};
}
const quantities66='drain current|drain voltage|gate voltage|output voltage|output resistance|channel resistance|total capacitance|depletion capacitance|capacitance|resistance|threshold voltage|mobility|bandwidth|power dissipation|delay|gain|current';
const up66='increase[sd]?|increasing|rise[sn]?|rose|grow[sn]?|go(?:es)? up|went up|higher|raise[sd]?|raising|more|larger|up';
const down66='decrease[sd]?|decreasing|fall[sn]?|fell|drop(?:s|ped)?|shrink[sn]?|go(?:es)? down|went down|lower(?:s|ed|ing)?|reduce[sd]?|reducing|less|smaller|down';
const dir66=new RegExp('\\b('+up66+'|'+down66+')\\b','g');
const subj66=new RegExp('\\b('+quantities66+')\\b','g');
function directions66(s,stage){
 const facts=[];
 for(let part of clauses66(s)){
  if(/\b(?:unless|hypothetical|would be wrong|may|might|could|previously)\b/.test(part))continue;
  if(stage)part=part.replace(/\b(?:v_?gs|v_?g|vin|input(?: voltage)?|gate[- ]source voltage|gate(?: bias| voltage)?)\b/g,'gate voltage')
   .replace(/\b(?:i_?d(?:s)?|channel current|current through (?:the )?(?:load|resistor))\b/g,'drain current')
   .replace(/\b(?:v_?d(?:s)?|v_?out|output(?: voltage)?|drain node|drain potential)\b/g,'drain voltage');
  const subjects=[...part.matchAll(subj66)],verbs=[...part.matchAll(dir66)];
  const local=[];
  for(const m of verbs){
   const left=part.slice(0,m.index),right=part.slice(m.index+m[0].length);
   if(/\b(?:not|never|neither|nor|cannot|without|no|avoid|unlikely to|not necessarily)\s+(?:a |an |the |be |to )?$/.test(left))continue;
   const pre=subjects.findLast(t=>t.index<m.index),post=subjects.find(t=>t.index>m.index);
   const isPre=/^(?:higher|lower|more|less|larger|smaller|raise|reduc|lowering|raising|increas|decreas)/.test(m[0]);
   const before=pre&&left.slice(pre.index+pre[0].length),after=post&&right.slice(0,post.index-m.index-m[0].length);
   const useBefore=before!=null&&/^\s*(?:(?:will|would|should|to|must|can|is|gets?|becomes?|also|then|slightly|magnitude|has|goes|to be|will be|tends to)\s+)*$/.test(before);
   const useAfter=after!=null&&/^\s*(?:(?:the|a|an|in|of|its|my|this|that)\s+)*$/.test(after);
   const t=useAfter&&(isPre||!useBefore)?post:useBefore?pre:null;
   if(!t)continue;
   let k=t[0];if(stage&&k==='current')k='drain current';
   local.push([k,new RegExp('^(?:'+up66+')$').test(m[0])?1:-1]);
  }
  const gate=local.find(x=>x[0]==='gate voltage')?.[1]||1;
  if(stage&&new Set(local.filter(x=>x[0]==='gate voltage').map(x=>x[1])).size>1)continue;
  for(const [k,d] of local)if(!stage||k!=='gate voltage')facts.push([k,d*(stage?gate:1)]);
 }
 return facts;
}
function reasoning66(v,ref,q){
 if(!q||v===ref)return;
 if(/\b(?:nm|um|nanomet\w+)\b/.test(ref)&&ref.includes('minimum'))return boundary66(v,ref,q);
 const stage=/grounded.source nmos|common.source (?:nmos|stage|amplifier)/i.test(q.q)&&/gate voltage|drain voltage/.test(ref);
 if(!stage&&/\b(?:if|unless|assuming|instead of|might|could|may|would have|under different|compared to|initially|previously|then|after)\b/.test(v))return;
 if(!stage&&!/\b(?:rises|falls|increases|decreases|drops|raises|lowers)\b/.test(ref))return;
 if(!stage&&/\b(?:unless|if|while|except|depending|may|might|could|before|after|either|or|first|until|then)\b/.test(ref))return;
 const expected=stage?[['drain current',1],['drain voltage',-1]]:directions66(ref,false);
 if(!expected.length)return;
 const given=directions66(v,stage);
 const bad=given.find(([k,d])=>expected.some(([s,sign])=>k===s&&d!==sign)&&!expected.some(([s,sign])=>k===s&&d===sign));
 const gain=stage&&clauses66(v).some(t=>/\b(?:gain is positive|positive (?:voltage )?gain|non.inverting stage|output (?:is )?in phase)\b/.test(t)&&!/\b(?:not|never|without)\b/.test(t));
 if(bad||gain){
  if(stage)return {error:['Check the inversion. At this bias a higher gate voltage increases drain current. The larger drop across the load pulls the drain voltage down.','Hold the supply fixed and increase the gate bias slightly. Which voltage drop grows?',q.a]};
  return {error:['Check the direction of the change in '+bad[0]+' under the stated conditions.','Which measurement would distinguish an increase from a decrease in '+bad[0]+'?',q.a]};
 }
 if(stage){
  if(new Set(given.filter(([s])=>expected.some(x=>x[0]===s)).map(x=>x[0])).size===2)return {checked:'The stated direction agrees with the common-source response.'};
  if(given.some(([s])=>expected.some(x=>x[0]===s)))return;
  if(!/\b(?:negative gain|gain (?:is )?negative|invert\w*|out of phase|180°|opposite)\b/.test(v))return {missing:'Explain how gate voltage changes drain current and the voltage at the drain.'};
 }
}
