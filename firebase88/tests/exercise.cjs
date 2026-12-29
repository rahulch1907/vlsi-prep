// Run the independent suites in sequence. Each resets its own demo data.
const {spawnSync}=require('node:child_process');
const {resolve}=require('node:path');
if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIREBASE_DATABASE_EMULATOR_HOST||''))throw Error('Use the local Realtime Database emulator.');
for(const name of ['rules','cloud85','peer101','load101']){
 const cwd=resolve(__dirname,name==='cloud85'?'../..':'..');
 const result=spawnSync(process.execPath,['tests/'+name+'.cjs'],{cwd,stdio:'inherit',timeout:180000});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
