'use strict';
// A short, reversible rehearsal suggestion. Never rewrite a saved answer.
const terms48=[
 [/\b(?:d\s*r\s*c|design rule check(?:ing)?)\b/i,'DRC','design rule checking'],
 [/\b(?:l\s*v\s*s|layout vers[ue]s schematic)\b/i,'LVS','layout versus schematic'],
 [/\b(?:p\s*d\s*k|process design kit)\b/i,'PDK','process design kit'],
 [/\b(?:p\s*e\s*x|parasitic extraction)\b/i,'PEX','parasitic extraction'],
 [/\b(?:e\s*r\s*c|electrical rule check(?:ing)?)\b/i,'ERC','electrical rule checking'],
 [/\b(?:pvt|process voltage (?:and )?temperature)\b/i,'PVT','process, voltage and temperature'],
 [/\b(?:p\s*cell|parameteri[sz]ed cell)\b/i,'PCell','parameterized cell'],
 [/\b(?:cmrr|common.mode rejection ratio)\b/i,'CMRR','common-mode rejection ratio'],
 [/\b(?:psrr|power.supply rejection ratio)\b/i,'PSRR','power-supply rejection ratio'],
 [/\b(?:gm|transconductance)\b/i,'gm','transconductance']
];
function delivery48(text,stats,seconds=0,target=0){
 const v=String(text||'').trim(),duration=stats?.duration||seconds||0;
 const m=english42(v,stats?.quiet?0:duration);
 const sentences=v.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
 const terms=terms48.filter(([pattern])=>pattern.test(v)).map(([,key,name])=>key+' · '+name);
 const short=v.replace(/\b(?:um+|uh+|erm+|basically|you know)\b[ ,]*/gi,'').replace(/\b([A-Za-z]+)\s+\1\b/gi,'$1')
 .replace(/\bin order to\b/gi,'to').replace(/\bdue to the fact that\b/gi,'because').replace(/\bat this point in time\b/gi,'now')
 .replace(/\bwas able to successfully\b/gi,'managed to').replace(/\bdiscussed about\b/gi,'discussed').replace(/\bI have ran\b/gi,'I ran')
 .replace(/\bI have wrote\b/gi,'I wrote').replace(/\s+([,.!?])/g,'$1').replace(/^[, ]+/,'').trim();
 const edits=[];
 if(/\bmyself\s+[a-z]+\b/i.test(v))edits.push('When introducing yourself, try “I’m …” followed by your role.');
 if(/\b(?:I|we)\s+(?:has|did)\s+been\b/i.test(v))edits.push('For ongoing work, try “I have been” or “we have been”.');
 if(/\b(?:check|verify|validate)\s+(?:the\s+)?(?:thing|stuff|everything)\b/i.test(v))edits.push('Name the artifact and pass condition. For example, “I compared the extracted pin list with the schematic.”');
 if(/\b(?:drc check|lvs verification check|pdk kit)\b/i.test(v))edits.push('Expand an acronym once and remove the repeated noun.');
 if(/\b(?:drc|lvs|pdk|erc|pex|icv|svrf)\b/i.test(v)&&!terms.length)edits.push('Introduce the tool or rule language by its full name before using the abbreviation.');
 const outline=[
  ['Opening',/\b(i|we|the|my|first|yes|no|because|this|our|expect|choose)\b|\d/i.test(sentences[0]||'')&&m.words>3,'Start with your conclusion or the problem you owned.'],
  ['Reason',/\b(because|so that|due to|therefore|since|means|implies|caused|if|to prevent|as a result|to avoid)\b|[=÷×]/i.test(v),'Explain why the observation led you to that conclusion.'],
  ['Evidence',observation51(v.toLowerCase()).checks||/\b(measured|tested|verified|observed|plot|report|compared|traced|reran|checked|log|control|reproduced)\b|\d+(?:\.\d+)?\s*(?:%|nm|µm|ns|mV|V|A)/i.test(v),'Give one test or measurement.'],
  ['Outcome',observation51(v.toLowerCase()).outcome||/\b(result|fixed|passed|failed|dropped|reduced|increased|confirmed|remained|prevented|found|resolved|improved|showed|returned|decision|conclude|expect|predict)\b/i.test(v),'Finish with the outcome or what would change your decision.']
 ];
 const longest=sentences.reduce((n,s)=>Math.max(n,s.split(/\s+/).length),0);
 if(longest>30)edits.push('Your longest sentence has '+longest+' words. Pause between the finding and how you checked it.');
 const goal=target?Math.round(target*2.4):0;
 if(goal&&m.words>goal*1.1)edits.push('Try cutting about '+(m.words-goal)+' words for a '+target+'-second answer at a rehearsal pace of 144 words per minute.');
 const silent=stats&&!stats.quiet?stats.gaps.reduce((s,x)=>s+x[1],0):null;
 return {...m,outline,terms,edits48:edits,duration,alternative:short&&short!==v?short:'',saved:Math.max(0,m.words-english42(short).words),gaps:silent==null?null:stats.gaps.length,silent};
}
function wording48(text,stats,sec=0,target=0){
 if(!text?.trim())return '';
 const x=delivery48(text,stats,sec,target),gap=x.outline.find(row=>!row[1]);
 return '<div class="feedback48">'+
  '<div class="v42-readout">'+x.outline.map(([label,ok])=>'<span class="'+(ok?'hit':'')+'">'+(ok?'✓ ':'○ ')+label+'</span>').join('')+'</div>'+
  '<p class="v42-muted">'+(gap?gap[2]:'Try delivering the same argument in one fewer sentence.')+' These are wording cues. Listen back to check delivery.</p>'+
  (x.edits48.length?'<ul class="v42-list">'+x.edits48.map(y=>'<li>'+html(y)+'</li>').join('')+'</ul>':'')+
  (x.alternative?fold('Try a tighter version'+(x.saved?' · '+x.saved+' fewer words':''),'<p>'+html(x.alternative)+'</p><p class="hint">Check that the technical meaning still holds before rehearsing.</p>'):'')+
  (x.terms.length?fold('Technical terms · '+x.terms.length,'<p>'+x.terms.map(html).join('<br>')+'</p><p class="hint">Replay the acronyms and confirm that the transcript caught them. The app checks wording. Pronunciation needs a listening review.</p>'):'')+'</div>';
}
function compare48(takes){
 if(takes.length<2)return '';
 const [a,b]=takes.map(t=>delivery48(t.words,t.stats,t.seconds,t.target));
 const timed=x=>x.duration?x.duration.toFixed(1)+' s':'—',speech=(x,k)=>x.words?x[k]:'—';
 const rows=[['Duration',timed],['Long pauses',x=>x.gaps??'—'],['Time in pauses',x=>x.silent==null?'—':x.silent.toFixed(1)+' s'],['Words',x=>speech(x,'words')],['Words / min',x=>x.wpm||'—'],['Fillers',x=>speech(x,'fillers')],['Repeated words',x=>speech(x,'repeats')],['Structure cues',x=>x.words?x.outline.filter(z=>z[1]).length+' / 4':'—']];
 const hint=!a.words||!b.words?'Add a transcript to each take for a wording comparison.':b.fillers<a.fillers&&b.outline.filter(x=>x[1]).length>=a.outline.filter(x=>x[1]).length?'The second take uses fewer fillers and keeps as many structure cues. Listen for any detail you lost.':b.gaps!=null&&a.gaps!=null&&b.gaps<a.gaps?'There are fewer long pauses in the second take. Replay both transitions before deciding which to keep.':b.words<a.words?'The second take is shorter in words. Check that the evidence is still there.':'Listen for the take that states a decision first and closes with a measurable result.';
 return fold('Compare both recordings','<div class="v42-table"><table><thead><tr><th>Measure</th><th>Take '+takes[0].no+'</th><th>Take '+takes[1].no+'</th></tr></thead><tbody>'+rows.map(([label,fn])=>'<tr><th>'+label+'</th><td>'+fn(a)+'</td><td>'+fn(b)+'</td></tr>').join('')+'</tbody></table></div><p class="hint">'+hint+' Long pauses are estimated periods of quiet of at least 1.5 seconds.</p>'+delta54(takes[0],takes[1]));
}
function notes48(t){
 return englishView42(t.words||'',t.stats?.quiet?0:t.stats?.duration||t.seconds)+wording48(t.words,t.stats,t.seconds,t.target)+coach54(t.words,t.stats,t.seconds,t.target);
}

