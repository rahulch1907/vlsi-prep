// Publish authored case records as plain data for the static site.
// Case array order and slot indices form persistent question IDs. Append, never reorder.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const names=['pdk','pv','dev','layout','auto','people'],sizes=[100,135,80,72,100,130];
const targets=[[200,250,150,120,180,100],[200,270,100,130,200,100],[180,250,80,130,180,180],[150,200,60,90,120,380]];
const old=vm.runInNewContext(fs.readFileSync('dist/questions.js','utf8')+'\nquestions');
function read(file){
 return fs.readFileSync('editorial/'+file+'.tsv','utf8').trim().split(/\r?\n/).filter(x=>x.trim()).map(row=>row.split('|').map(f=>f.trim().replaceAll('⎮','|')));
}
const subjects=names.map((name,t)=>{
 const base=read(name),plus=read(name+'-plus'),more=read(name+'-more');
 assert.equal(base.length,sizes[t],name);assert.equal(plus.length,base.length,name);
 return base.map((row,i)=>{
  assert.equal(row.length,8,name+(i+1));assert.equal(plus[i].length,6,name+' plus '+(i+1));
  const [sub,title,story,p1,a1,p2,a2,proof]=row;
  const fields=[p1,a1,p2,a2,...plus[i],...more[i]||[]];
  assert([sub,title,story,proof,...fields].every(Boolean),name+' '+(i+1));
  const pairs=[];
  for(let j=0;j<fields.length;j+=2)if(fields[j]!=='-'){
   assert(fields[j+1]&&fields[j+1]!=='-');pairs[j/2]=[fields[j],fields[j+1]];
  }
  return {sub,title,story,proof,pairs};
 });
});
const assignments=[];
function spread(list,n){
 assert(n>=0&&n<=list.length,'Cannot select '+n+' from '+list.length);
 return Array.from({length:n},(_,i)=>list[Math.floor((i+.5)*list.length/n)]);
}
for(let m=0;m<4;m++)for(let t=0;t<6;t++){
 const table=subjects[t],indexes=table.map((_,i)=>i);
 const n=targets[m][t]-old.filter(q=>q.mode===m&&q.t===t).length;
 function put(i,k){
  assert(table[i]?.pairs[k],names[t]+' missing row '+(i+1)+' slot '+k);
  assignments.push([m,t,i,k]);
 }
 if(m===0&&t===1){
  const need={DRC:34,LVS:43,ERC:20,PEX:25,Antenna:15,'Density and DFM':15,'Rule decks':29,'Device extraction':20,'Hierarchical verification':15,'Calibre Pegasus and ICV':25};
  for(const [sub,total] of Object.entries(need)){
    const list=indexes.filter(i=>table[i].sub===sub);
    list.forEach(i=>put(i,0));spread(list,total-list.length).forEach(i=>put(i,1));
  }
 }else if(t===5){
  const early=indexes.slice(0,50),lead=indexes.slice(50),first=spread(early,43);
  if(m===0){early.forEach(i=>put(i,0));first.forEach(i=>put(i,1));}
  if(m===1){
    early.forEach(i=>put(i,2));early.filter(i=>!first.includes(i)).forEach(i=>put(i,1));
    lead.slice(0,36).forEach(i=>put(i,2));
  }
  if(m===2){indexes.forEach(i=>put(i,3));lead.slice(36,79).forEach(i=>put(i,2));}
  if(m===3){
    indexes.forEach(i=>put(i,4));lead.forEach(i=>put(i,0));
    indexes.slice(0,83).forEach(i=>put(i,5));lead.forEach(i=>put(i,1));
  }
 }else{
   spread(indexes,Math.min(n,indexes.length)).forEach(i=>put(i,m?m+1:0));
   const k=m?m+4:1;
   if(n>indexes.length)spread(indexes.filter(i=>table[i].pairs[k]),n-indexes.length).forEach(i=>put(i,k));
 }
}
assert.equal(assignments.length+old.length,4000);
assert.equal(new Set(assignments.map(a=>a.slice(1).join(':'))).size,assignments.length);
fs.writeFileSync('dist/casebook.js','// Rebuild with node editorial/build.cjs\nconst situations='+JSON.stringify(subjects)+';\nconst allocation='+JSON.stringify(assignments)+';\n');
