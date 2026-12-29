const fs=require('node:fs'),assert=require('node:assert/strict');
const read=k=>JSON.parse(fs.readFileSync(__dirname+'/'+k+'.json','utf8'));
const visualCases=read('lvs').concat(read('device')),extraProbes=read('probes');
assert.equal(visualCases.length,24);
assert.equal(new Set(visualCases.flatMap(r=>[r.layout,r.schematic])).size,48);
for(const r of visualCases){
 assert.equal(r.choices.length,3);assert(r.choices[r.correct]);
 assert(r.report.split('\n')[r.clue-1]);assert(r.source&&r.extracted&&r.why&&r.proof&&r.fix&&r.reply);
 assert(!/<script|<foreignObject|\bon\w+\s*=|href=/i.test(r.layout+r.schematic));
}
assert.equal(extraProbes.length,60);
assert.equal(new Set(extraProbes.flatMap(r=>[r.question,r.challenge])).size,120);
fs.writeFileSync('dist/field-data.js','// Built from editorial/v29\nconst visualCases='+JSON.stringify(visualCases)+';\nconst extraProbes='+JSON.stringify(extraProbes)+';\n');
