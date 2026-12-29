const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {codingTasks,checkCode}=vm.runInNewContext(['runner','exercises'].map(f=>fs.readFileSync('dist/'+f+'.js','utf8')).join('\n')+'\n;({codingTasks,checkCode})');
let cross=0;
if(process.argv.includes('--native')){
 const os=require('node:os');
 const cwd=fs.mkdtempSync(os.tmpdir()+'/vlab-');
 try{
  // Only checked-in reference solutions. Never run visitor code.
  for(const {lang,solution,tests} of codingTasks)for(const {input,expected} of tests){
   const call=(bin,args,stdin)=>execFileSync(bin,args,{input:stdin,cwd,env:{PATH:process.env.PATH,LC_ALL:'C'},encoding:'utf8',timeout:2000}).trimEnd();
   const vars=Object.entries(input);let output;
   if(lang==='SKILL')continue;
   if(lang==='Python')output=JSON.parse(call('python3',['-c',solution+'\nimport json\nprint(json.dumps(solve('+JSON.stringify(input)+')))']));
   if(lang==='Linux'){
    fs.writeFileSync(cwd+'/run.log',input.map(s=>s+'\n').join(''));
    output=call('bash',['-c',solution]);
   }
   if(lang==='Perl')output=Number(call('perl',['-e',vars.map(([k,v])=>'my $'+k+'='+v+';').join('')+'sub solve {'+solution+'} print solve();']));
   if(lang==='Tcl')output=Number(call('tclsh',[],vars.map(([k,v])=>'set '+k+' '+v+'\n').join('')+'puts ['+solution+']\n'));
   if(lang==='Shell')output=Number(call('bash',['-c',vars.map(([k,v])=>k+'='+v+';').join('')+solution]));
   assert.equal(JSON.stringify(output),JSON.stringify(expected),solution);cross++;
  }
 }finally{fs.rmSync(cwd,{recursive:true,force:true})}
}
for(const t of codingTasks){
 assert.equal(t.tests.length,4);
 assert(checkCode(t,t.solution).every(x=>x.ok),t.title);
 assert(checkCode(t,t.starter).some(x=>!x.ok),t.title);
 assert(checkCode(t,'bad syntax').every(x=>!x.ok));
 assert(checkCode(t,'').every(x=>!x.ok));
}
console.log(codingTasks.length+' exercises with 4 fixtures each, all starters fail, all solutions pass. '+cross+' native checks.');
