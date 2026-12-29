// From the repository root, run node editorial/v32/build.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const specs=fs.readFileSync(__dirname+'/profiles.txt','utf8').trim().split(/\r?\n/).map(line=>line.split('|'));
const cases=['eda','chips','devices','equipment'].flatMap(name=>require('./'+name+'.json'));
const unique=xs=>assert.equal(new Set(xs).size,xs.length);
assert.equal(specs.length,96);assert.equal(cases.length,96);
unique(cases.map(c=>c[0]));unique(cases.flatMap(c=>c.filter((_,i)=>i>=3&&i%2)));
const directory=cases.map(([name,title,story,...prompts],i)=>{
 const [key,group,aliases,metric,units,limit,population]=specs[i];
 assert.equal(key,name);assert.equal(specs[i].length,7);assert(+limit>=8);
 assert.equal(prompts.length,16);assert([name,title,story,...prompts].every(t=>typeof t==='string'&&t.trim()));
 return {name,group,aliases,metric,units,limit:+limit,population,title,story,prompts};
});
fs.writeFileSync('dist/companies.js','// Built from editorial/v32. Preserve IDs and question order for past sessions.\nconst interviewDirectory='+JSON.stringify(directory)+';\n');
console.log('Verified '+directory.length+' companies and '+directory.length*8+' original profile questions with answers.');

