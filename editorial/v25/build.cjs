// Refresh the interview assets from the project root.
const fs=require('node:fs'),assert=require('node:assert/strict');
function read(name,fields,count){
 const rows=fs.readFileSync(__dirname+'/'+name+'.psv','utf8').trim().split(/\r?\n/).map(line=>line.split('|').map(x=>x.trim()));
 assert.equal(rows.length,count,name);
 for(const row of rows){assert.equal(row.length,fields,row[1]);assert(row.every(Boolean),row[1])}
 return rows;
}
const lifecycle=[...read('kit',18,18),...read('qualification',18,18)];
const companies=read('companies',10,8);
for(const row of companies)assert.equal(new URL(row[3]).protocol,'https:');
assert.equal(new Set(companies.map(r=>r[0])).size,8);
for(const category of ['PDK development','Kit integration','PDK qualification','Release decisions'])assert.equal(lifecycle.filter(r=>r[0]===category).length,9,category);
const speaking=read('speaking',9,16);
fs.writeFileSync('dist/coach-data.js','// Generated from editorial/v25 with node editorial/v25/build.cjs\nconst interviewAssets='+JSON.stringify({lifecycle,companies,speaking})+';\n');
