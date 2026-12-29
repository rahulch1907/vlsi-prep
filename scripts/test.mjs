// Each suite has a separate process so browser simulations cannot share state.
import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const suites=readdirSync('tests').filter(p=>p.endsWith('.cjs')&&p!=='cloud85.cjs').sort();
let failures=0;
for(const suite of suites){
 const run=spawnSync(process.execPath,['tests/'+suite],{timeout:240000,encoding:'utf8',maxBuffer:8*1024*1024});
 const ok=run.status===0;
 console.log((ok?'PASS ':'FAIL ')+suite);
 if(!ok){
  failures++;
  console.error(run.error||run.signal||'',run.stdout?.slice(-2000),run.stderr?.slice(-4000));
 }
}
console.log((suites.length-failures)+'/'+suites.length+' local test suites passed. Run npm run test:firebase for the emulator suites.');
if(failures)process.exitCode=1;
