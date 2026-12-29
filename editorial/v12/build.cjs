const fs=require('node:fs'),assert=require('node:assert/strict');
const incidents=require('./reports.json').concat(require('./kit.json')),defence=require('./defence.json'),guides=require('./guides.json');
assert.equal(guides.length,60);
assert.equal(incidents.length,24);
assert.equal(defence.length,12);
for (const c of incidents){
 assert(c.files.length>=2&&c.files.every(f=>f.name&&f.text));
 assert(c.choices.length===4&&c.why.length===4&&c.choices[c.correct]);
 assert(c.follow.length===3&&c.follow.every(p=>p.length===2));
}
for (const p of defence)assert(p.turns.length===5&&p.turns.every(t=>t.cues.length===3&&t.probe&&t.q&&t.trap));
fs.writeFileSync('dist/practice-data.js','// Compiled from editorial/v12. All incidents are synthetic.\nconst practiceData='+JSON.stringify({incidents,defence,guides})+';\n');
