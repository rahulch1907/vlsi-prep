'use strict';
// Personal inputs are deliberately outside data and never serialized.
const blankStory40=()=>({claim:'',action:'',proof:'',limit:'',step:-1,takes:[],scores:[]});
let story40=blankStory40();
function discardStory40(){voice41.reset('page');story40=blankStory40()}
const samples40=[
 ['Built a Python report that extracts layer names and numbers from test decks.','I parsed supported definitions and kept the source line for each match. My mentor reviewed ambiguous aliases.','I compared each pair against a small hand-checked list and tested duplicate definitions.','The two-column CSV does not preserve purpose or conditional context.'],
 ['I fixed a regression dashboard that counted incomplete runs as passes.','I joined the expected job list to terminal verdicts and separated unmatched attempts.','On 40 synthetic jobs the old report showed 40 passes. The corrected report showed 37 passes and three missing results.','I did not establish the cause of the three failures to complete.'],
 ['I designed a qualification matrix for a change in via recognition.','I paired isolated contacts and stacked arrays with flat and hierarchical runs. A second reviewer checked expected connectivity.','A missing middle cut failed on both paths. An unchanged stack stayed connected.','This evidence applies to the modeled stack and requires further validation on customer layouts.'],
 ['I led the review of a blocked release after a model include changed.','I assigned dependency tracing and an independent corner rerun to separate owners.','The manifest exposed two stale includes. We reopened the gate after approved models reproduced all affected corners.','One product option remained out of scope and retained its previous release.']
];
function storyQuestions40(s=story40,m=data.mode){
 const [theme,probe]=[
  ['What did you implement yourself, and what did a mentor check?','Show me the smallest input that would expose a mistake in your work.'],
  ['Which implementation choice was yours, and what did you reject?','Which test failed before the fix, and what changed on the same input?'],
  ['Which technical trade-off did you own, and who reviewed it?','What result would disprove your explanation even if the regression passed?'],
  ['Which decision did you retain, and which work did you delegate?','A team challenges your release decision. What evidence would make you reverse it?']
 ][m];
 const bullet=s.claim+' '+s.proof,number=(bullet.match(/\b\d+(?:\.\d+)?\s*(?:%|×|ms\b|x\b)/i)||bullet.match(/\b\d+(?:\.\d+)?\b/))?.[0];
 const issue=/\b(?:csv|pars\w*|python|script\w*)\b/i.test(bullet)?'Two records disagree on one key. How would your implementation make that conflict visible?':
 /\b(?:lvs|extract\w*|netlist\w*|via\w*)\b/i.test(bullet)?'The device counts agree, but one node has split. Which invariant would catch it?':
 /\b(?:drc|rule\w*|svrf|pvl|icv)\b/i.test(bullet)?'Which just-legal geometry proves that you did not overfix the rule?':
 /\b(?:model\w*|corner\w*|spice)\b/i.test(bullet)?'Both jobs ran the same corner by mistake. Which recorded artifact exposes that?':
 'A fresh run disagrees with your report. Which assumption would you check first?';
 return [
 ['Opening pitch','Introduce this project in 45 seconds. What was at stake and what changed?', 'State the problem, a personal action and one defensible result. Leave the implementation details for the follow-up.',45],
 ['Ownership',theme,'Distinguish your own decision from team work. Name a concrete input, output or review artifact.',30],
 ['Technical challenge',probe+' '+issue,'Give a specific failing control and an unchanged passing control. Predict an observable result for each.',60],
 ['Evidence',number?'You cited “'+number+'”. What did it measure? How could another person reproduce the comparison?':'What can you prove without inventing a percentage or time saving?','Describe the baseline, denominator or comparison set, fixed inputs and measurement method. A qualitative outcome is fine.',40],
 ['Technical English','Explain the limitation to a new teammate in two short sentences. Give one next action.','Use a concrete subject and an active verb. Expand an unfamiliar acronym once. End with a condition that can be checked.',30]
 ];
}
function storyField40(k,title,example){
 return '<label class="desk-field">'+title+'<textarea data-story40="'+k+'" rows="2" maxlength="800" autocomplete="off" spellcheck="false" placeholder="'+html(example)+'">'+html(story40[k])+'</textarea></label>';
}
function storyFeedback40(value,time){
 const words=value.trim()?value.trim().split(/\s+/).length:0;
 if(!words)return 'Speak aloud or type a draft for a word count and wording cues.';
 const sec=Math.ceil(words*60/130);
 return words+' words · about '+sec+' sec at 130 words/min. '+(sec>time?'Trim about '+Math.max(1,words-Math.floor(time*130/60))+' words. ':'')+coachEnglishTips(value);
}
function storyPage40(){
 const s=story40,questions=storyQuestions40(),sample=samples40[data.mode],i=s.step;
 const reset=action('hStoryClear','Clear personal text','text-btn');
 if(i===-1)return '<div class="desk-grid x40-grid"><section class="card desk-card x40-entry">'+coachLabel('Your project','On this page only','mint')+
 '<p>Use one anonymized internship or résumé claim. Leave out names, private paths and proprietary details.</p>'+
 storyField40('claim','What did you deliver?',sample[0])+storyField40('action','Which part was yours?',sample[1])+storyField40('proof','How did you verify it?',sample[2])+storyField40('limit','What remains unproven?',sample[3])+
 '<div class="actions">'+action('hStoryStart','Start rehearsal','btn primary small','',s.claim.trim()?'':'disabled')+reset+'</div></section>'+
 '<section class="card desk-card">'+coachLabel('Practice aloud','5 turns','purple')+
 '<p>Rehearse a short pitch and answer challenges about your role, tests and results. Your wording stays in memory until you leave this practice page.</p>'+
 callout('Fictional '+roles[data.mode]+' example',sample.join(' '))+
 action('hExample','Practice this example','btn secondary small')+
 '<p class="desk-caption">These prompts use local keyword matching. Recordings show your actual duration. Text estimates assume 130 words per minute.</p></section></div>';
 if(i===5){
  const marks=s.scores.filter(Boolean).length;
  return '<section class="card desk-card x40-summary">'+coachLabel('Rehearsal review',marks+' / 5 covered','mint')+
   '<p>Only your five ratings have been saved. Review the turns below or clear your text now.</p>'+
   questions.map(([label,q,hint],k)=>fold(label+(s.scores[k]?' · Covered':' · Retry'),voice41.replay(s,k)+callout(q,s.takes[k]||'Answered aloud')+'<p>'+html(hint)+'</p>'+action('hStoryRetry','Rehearse this turn','btn secondary small',k),!s.scores[k])).join('')+
   '<div class="actions desk-foot">'+reset+action('hHub','View readiness','btn secondary small',0)+'</div></section>';
 }
 const [label,ask,hint,sec]=questions[i];
 return '<div class="desk-grid x40-grid"><section class="card desk-card">'+coachLabel(label,(i+1)+' / 5 · '+sec+' sec','purple')+
 '<progress max="5" value="'+(i+1)+'" aria-label="Rehearsal progress"></progress><h2 class="guide-title">'+html(ask)+'</h2>'+
 voice41.box(s,i,ask,sec,'page','Personal rehearsal · '+label)+
 '<label class="desk-field">Your answer<textarea id="speech40" maxlength="2000" rows="6" spellcheck="false" autocomplete="off" placeholder="Answer aloud or type a practice take">'+html(s.takes[i])+'</textarea></label>'+
 '<p id="feedback40" class="desk-caption">'+html(storyFeedback40(s.takes[i]||'',sec))+'</p>'+
 (s.compare?inline42(s,i,s.takes[i],hint,ask,true)+callout('Check your answer',hint)+'<div class="actions">'+action('hStoryMark','Needs work','btn secondary small',0)+action('hStoryMark','Covered','btn primary small',1)+'</div>':action('hStoryCheck','Review my answer','btn primary small'))+
 '</section><section class="card desk-card">'+coachLabel('Claim under review',roles[data.mode],'peach')+
 ['claim','action','proof','limit'].map((k,j)=>s[k]?callout(['Résumé claim','Ownership','Evidence','Limitation'][j],s[k]):'').join('')+
 '<div class="actions">'+action('hStoryEdit','Edit brief','btn secondary small')+reset+'</div></section></div>';
}
function storyAction40(op,n){
 const s=story40;
 if(op==='hStoryClear')discardStory40();
 if(op==='hExample'){[s.claim,s.action,s.proof,s.limit]=samples40[data.mode];s.step=0}
 if(op==='hStoryStart'&&s.claim.trim())s.step=0;
 if(op==='hStoryRetry'){s.step=n;s.retry=true;s.compare=false}
 if(op==='hStoryEdit'){voice41.reset('page');s.step=-1;s.takes=[];s.scores=[];s.compare=false;s.retry=false}
 if(op==='hStoryCheck')s.compare=true;
 if(op==='hStoryMark'){
  s.scores[s.step]=!!n;s.step=s.retry?5:s.step+1;s.compare=false;s.retry=false;
  if(s.step===5)desk().speaking40={date:dayKey(),marks:s.scores.slice()};
 }
 drawHub40();
}
