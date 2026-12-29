const {readFileSync}=require('node:fs');
const {spawn,execFileSync}=require('node:child_process');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=p=>readFileSync(p,'utf8');
async function check(){
 const html=read('dist/index.html');
 assert(html.includes('© 2027 Chinta Rahul Reddy’s VLSI Prep'));
 assert(html.includes('href="./privacy.html"'));
 assert(read('dist/app.js').includes('V101'));
 const scripts=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]);
 assert(scripts.includes('config101.js'));
 assert(scripts.indexOf('config101.js')<scripts.indexOf('firebase88.js'));
 assert(scripts.indexOf('firebase88.js')<scripts.indexOf('accounts86.js'));
 const rules=execFileSync(process.execPath,['firebase88/rules100.cjs'],{encoding:'utf8',env:{...process.env,VLSI_ADMIN_EMAIL:''}});
 assert.deepEqual(JSON.parse(rules),JSON.parse(read('firebase88/database.rules.json')));
 const client=read('dist/firebase88.js');
 const context={console,URL,setTimeout,clearTimeout,TextEncoder,TextDecoder,fetch,atob,btoa,crypto:globalThis.crypto,AbortController,Headers,Response,Request};
 context.global=context;
 vm.runInNewContext(read('dist/config101.js')+'\n'+client,context);
 assert.equal(context.google88.configured,false);
 assert.equal(await context.google88.session(),null);
 const server=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']});
 const timeout=setTimeout(()=>{server.kill();throw Error('Preview startup timed out')},10000);
 try{
  const [message]=await once(server.stdout,'data');
  const url=message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  assert.equal(await (await fetch(url)).text(),html);
  for(const p of ['firebase88/database.rules.json','README.md','.env','scripts/serve.mjs','node_modules/','missing.html'])
   assert.equal((await fetch(url+p)).status,404,p);
  for(const p of ['privacy.html','manifest.webmanifest','assets/icon512.png','sw85.js','config101.js','assets/pdf-worker100.js']){
   const r=await fetch(url+p,{method:'HEAD'});
   assert.equal(r.status,200,p);
   if(p.endsWith('.js'))assert.match(r.headers.get('Content-Type'),/javascript/);
  }
 }finally{clearTimeout(timeout);server.kill()}
 console.log('PASS · release identity, privacy, Firebase guest adapter, default rules and local preview isolation.');
}
check().catch(e=>{console.error(e.stack?.slice(-1300));process.exitCode=1});
