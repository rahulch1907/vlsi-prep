// Check the result panel and the toolbar together. An obsolete result selector
// used to throw after the score rendered and before the review badge updated.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes={};
function node(){
 return {value:'',addEventListener(){},focus(){},classList:{toggle(){}},scrollIntoView(){},querySelector(){return null}};
}
const dom={addEventListener(){},querySelector(k){return nodes[k]??=node()},querySelectorAll(){return []}};
dom.documentElement=dom;
dom.body={classList:{remove(){},contains:()=>false}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(){}},
 assert,console,clearInterval,clearTimeout,setTimeout,setInterval:()=>null,crypto:globalThis.crypto,TextEncoder,TextDecoder};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
(async()=>{
 let scrolls=0;
 const checks=$('#checks');
 checks.isConnected=true;
 checks.querySelector=function(selector){
  return selector==='.feedback64'&&this.innerHTML.includes('class="feedback64"')?
   {scrollIntoView(){scrolls++}}:null;
 };
 toast=()=>{};
 page='code';
 for(let m=0;m<4;m++){
  data.mode=m;
  const task=codingTasks[desk().codeAt],state=codeState();
  state.source='';
  await runTests();
  assert.match(checks.innerHTML,/0 \/ \d+ tests passed/);
  assert.equal($('#statusText').textContent,practiceStatus(task,state));
  assert.equal($('#reviewButton').textContent,'Review · 1');
  state.source=task.solution;
  exam={until:Date.now()+1};
  finishExam(m%2===0);
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(exam,null);
  assert.equal(state.pass,true);
  assert.equal($('#statusText').textContent,practiceStatus(task,state));
  assert.equal($('#reviewButton').textContent,'Review · 0');
  assert(checks.innerHTML.includes(task.tests.length+' / '+task.tests.length+' tests passed'));
 }
 assert.equal(scrolls,8);
 console.log('PASS · coding results and review badge, manual and timed finish, all four careers.');
})()
`,env).catch(e=>{console.error(e);process.exitCode=1});
