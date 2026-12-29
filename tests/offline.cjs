const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const check=require('./offline85.cjs');
(async()=>{
 const ctx={};ctx.globalThis=ctx;
 vm.runInNewContext(fs.readFileSync('dist/config101.js','utf8'),ctx);
 assert.equal(ctx.VLSI_FIREBASE_CONFIG,null);
 const sample={projectId:'demo-vlsiprep',authDomain:'demo-vlsiprep.firebaseapp.com',databaseURL:'https://demo-vlsiprep.firebaseio.com',apiKey:'AIza'+'x'.repeat(35),appId:'1:12345:web:000000ab'};
 const build=v=>execFileSync(process.execPath,['scripts/build.mjs','--pages','--test-pages'],{stdio:'pipe',env:{...process.env,FIREBASE_WEB_CONFIG:JSON.stringify(v)}});
 assert.throws(()=>build({...sample,private_key:'unacceptable'}));
 assert.throws(()=>build({...sample,databaseURL:'https://other.example/'}));
 build(sample);
 try{
  vm.runInNewContext(fs.readFileSync('.pages-test/config101.js','utf8'),ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.VLSI_FIREBASE_CONFIG)),sample);
  assert.notEqual(fs.readFileSync('dist/sw85.js','utf8'),fs.readFileSync('.pages-test/sw85.js','utf8'));
  await check('/fork/','.pages-test');
 }finally{fs.rmSync('.pages-test',{recursive:true,force:true})}
 const assets=fs.readdirSync('dist',{recursive:true}).filter(x=>/\.(js|html)$/.test(x));
 for(const file of assets)assert(!/signin-with-chatgpt|signout-with-chatgpt|oai-authenticated|Sign in with ChatGPT|\/api\/v85\/|AIza[\w-]{35}|BEGIN PRIVATE KEY/.test(fs.readFileSync('dist/'+file,'utf8')),file);
 console.log('PASS · Firebase opt-in, no production identifiers, secrets rejected.');
})().catch(e=>{console.error(e);process.exitCode=1});

