'use strict';
// Rebuild from the repository root with node editorial/v31/build.cjs
const fs=require('node:fs'),assert=require('node:assert/strict');
const coach=require('./coach.json'),panels=require('./panels.json'),projects=require('./projects.json');
const unique=(values,n)=>{
 assert.equal(values.length,n);
 assert(values.every(v=>typeof v==='string'&&v.trim()));
 assert.equal(new Set(values).size,n);
};
for(const group of [coach,panels,projects])assert.equal(group.length,4);
for(let i=0;i<4;i++){
 assert.equal(coach[i].companies.length,8);
 assert.equal(coach[i].speaking.length,16);
 for(const row of coach[i].companies){assert.equal(row.length,10);assert.match(row[3],/^https:\/\//)}
 for(const row of coach[i].speaking)assert.equal(row.length,9);
 assert.equal(panels[i].length,30);
 for(const p of panels[i]){
  assert(p.title&&p.tags.length&&p.brief);assert.equal(p.turns.length,5);
  for(const t of p.turns)assert(t.q&&t.probe&&t.trap&&t.cues.length===3&&t.label);
 }
 assert.equal(projects[i].length,100);
 for(const p of projects[i]){
  assert(p.area&&p.files.length&&p.files.every(f=>f.name&&f.text)&&p.hint);
  assert.equal(p.checks.length,3);
 }
}
for(const k of ['title','brief','probe'])unique(projects.flat().map(x=>x[k]),400);
unique(projects.flat().map(p=>p.checks[0]),400);
for(const field of ['q','probe'])unique(panels.flat().flatMap(p=>p.turns.map(t=>t[field])),600);
unique(coach.flatMap(c=>[...c.companies.flatMap(row=>[row[4],row[6],row[8]]),...c.speaking.flatMap(row=>[row[2],row[4]])]),224);
fs.writeFileSync('dist/role-data.js','// Generated from editorial/v31. Preserve array order for saved attempts.\nconst careerSets='+JSON.stringify({coach,panels,projects})+';\n');
console.log('Verified 400 take-homes, 600 panel turns and 224 coaching turns.');

