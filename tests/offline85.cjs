// Install the public files at a domain root and under a Pages repository name.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
async function check(path,folder='dist'){
 const scope='https://practice.example'+path,events={},files=new Map(),deleted=[];
 const other='vlsi-prep-101:/different/:123',old='vlsi-prep-101:'+path+':old';
 const read=p=>fs.readFileSync(folder+'/'+p);
 let online=true;
 const ctx={self:{registration:{scope},clients:{claim(){}},addEventListener:(name,fn)=>events[name]=fn},
  URL,Request,fetch:async req=>{
   assert(online);assert(req.url.startsWith(scope));assert.equal(req.credentials,'omit');
   const k=req.url.slice(scope.length);
   return new Response(read(k),{headers:{'content-type':k.endsWith('.js')?'application/javascript':'application/octet-stream'}});
  },caches:{open:()=>({put:(k,v)=>files.set(k,v),match:k=>files.get(k)}),keys:()=>[old,other,'unrelated'],delete:k=>deleted.push(k)}};
 vm.runInNewContext(read('sw85.js').toString(),ctx);
 for(const name of ['install','activate'])await new Promise((res,rej)=>events[name]({waitUntil(p){p.then(res,rej)}}));
 assert.deepEqual(deleted,[old]);assert(files.size>140);
 const page=read('index.html').toString();
 for(const [,v] of page.matchAll(/(?:src|href)="([^"]+)"/g))assert(files.has(new URL(v,scope).href),v);
 const manifest=JSON.parse(read('manifest.webmanifest'));
 for(const k of ['scope','id','start_url'])assert.equal(new URL(manifest[k],scope).href,scope);
 for(const icon of manifest.icons)assert(files.has(new URL(icon.src,scope).href));
 for(const [url,r] of files)assert.deepEqual(Buffer.from(await r.clone().arrayBuffer()),read(url.slice(scope.length)));
 online=false;
 for(const suffix of ['','?account86=out','index.html','privacy.html','assets/pdf-worker100.js','assets/icon192.png','config101.js','personal85.js']){
  let response;events.fetch({request:new Request(scope+suffix),respondWith:p=>response=p});
  assert((await response).ok,suffix);
 }
 for(const name of ['__/auth/handler','api/v85/workspace','/other-project/index.html','https://example.firebaseio.com/users.json','https://accounts.google.com/']){
  events.fetch({request:new Request(new URL(name,scope)),respondWith:()=>assert.fail(name)});
 }
 for(const req of [new Request(scope+'index.html',{method:'POST'}),new Request(scope+'index.html',{headers:{Range:'bytes=0-10'}})])events.fetch({request:req,respondWith:()=>assert.fail('private request')});
 console.log('PASS · '+files.size+' offline files and isolated caches at '+path);
}
module.exports=check;
if(require.main===module)check('/').then(()=>check('/vlsi-prep/')).catch(e=>{console.error(e);process.exitCode=1});

