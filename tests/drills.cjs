// Run with node tests/drills.cjs from the site root. No third-party dependencies.
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const scripts=['questions','panel-content','drill'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const env={document:{addEventListener(){}},window:{addEventListener(){}},assert,console};
const specs=`
assert.equal(questions.length,178);
assert.equal(Object.keys(cases).length,questions.length);
assert.equal(new Set(questions.map(q=>q.id)).size,178);
const prompts=new Set();
const references=new Set();
for (const q of questions) {
 const turns=makeTurns(q);
 assert.equal(turns.length,5);
 assert.equal(turns[0][0].startsWith(q.q),true);
 for(const turn of turns) {
   assert.equal(turn.length,3);
   for(const item of turn) assert.ok(item.length>=8 && !item.includes('undefined'),q.id);
 }
 for(const i of [1,2]) prompts.add(turns[i][0]);
 references.add(turns[3][1]);
 if(q.key)assert.ok(turns[0][1].startsWith(q.key));
}
assert.equal(prompts.size,356);
assert.equal(references.size,178);
const data={rounds:{},mode:0};
const bank=()=>questions.filter(q=>q.mode===data.mode);
for(let i=0;i<4;i++){
 data.mode=i;
 const q=nextDrill();
 assert.equal(q.mode,i);
 const r=data.rounds[q.id]=newRound(true);
 assert.ok(hasDraft(r));
 assert.equal(nextDrill().id,q.id);
 r.answers=r.queue.map(j=>({grade:j===2?'retry':'yes'}));
 r.pos=5;r.grading=true;
 assert.equal(complete(r),false);
 r.grading=false;
 assert.ok(complete(r));
 assert.equal(good(r),4);
 assert.equal(gaps(r),1);
 assert.notEqual(nextDrill().id,q.id);
 assert.equal(historyForMode().length,1);
 console.log(roles[i],bank().length+' drills validated');
}
console.log('Verified '+questions.length+' base prompts, '+prompts.size+' distinct scenario and pushback prompts, and '+references.size+' evidence checks.');
`;
vm.runInNewContext(scripts+'\n'+specs,env);
