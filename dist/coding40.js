'use strict';
// Freeze the original library and append after the V30 and V31 ID tables.
// Existing saved editor indices and language cursors keep their original meaning.
const legacyCode40=codingTasks.slice();
for(const t of [...python38(),...linux38(),...metrics38()]){
 t.index=codingTasks.length;
 t.added38=true;
 codingTasks.push(t);
}
function openExercise40(index){
 const t=codingTasks[index];
 if(!t)return;
 if(!codeBands.size)buildCodeBands();
 data.mode=codeBands.get(index);libraryView=false;
 desk().codeAt=index;save();go('code');
}
function codeRow40(t){
 const track=codeBands.get(t.index);
 const sub=[t.lang,t.area,t.stage,t.focus].filter(Boolean).join(' · ');
 const badge=explorer.all?roles[track]:codeStatus(t);
 return action(explorer.all?'hExercise':'codeOpen',languageIcon(t.lang)+'<span><b>'+html(t.title)+'</b><small>'+html(sub)+'</small></span><span class="lib-status '+(badge==='Passed'?'passed':'')+'">'+html(badge)+'</span>','code-row',t.index);
}
