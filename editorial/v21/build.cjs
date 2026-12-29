// Run from the project root. Freeze deliberate failing examples against the shipped evaluator.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const content={};
for(const lang of ['SVRF','RS','PVL','migration']){
 const rows=fs.readFileSync(__dirname+'/'+lang+'.psv','utf8').trim().split(/\r?\n/).map(r=>r.split('|').map(s=>s.trim()));
 const port=lang==='migration';
 assert.equal(rows.length,port?24:50);
 for(const row of rows){assert.equal(row.length,port?10:8);assert(row.every(Boolean))}
 if(!port)assert.deepEqual([0,1,2,3].map(i=>rows.filter(r=>+r[0]===i).length),[12,18,14,6]);
 content[lang]=rows;
}
const dom={addEventListener(){},querySelector(){return this},querySelectorAll(){return []}};
dom.documentElement=dom;
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>m[1]);
const src=scripts.slice(0,scripts.indexOf('workbench.js')+1).map(p=>fs.readFileSync('dist/'+p,'utf8')).join('\n');
content.results=vm.runInNewContext(src+'\nObject.fromEntries(codingTasks.filter(t=>ruleLanguages.includes(t.lang)).map(t=>[t.index,checkCode(t,t.starter).map(r=>r.ok?null:r.actual??r.error)]))',{document:dom,window:dom,matchMedia:()=>dom});
fs.writeFileSync('dist/round-data.js','// Generated with node editorial/v21/build.cjs\nconst pvEditorial='+JSON.stringify(content)+';\n');
