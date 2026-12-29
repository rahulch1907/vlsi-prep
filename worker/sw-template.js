// Only static resources belonging to this app and this path are in the cache.
const root=new URL(self.registration.scope);
const prefix='vlsi-prep-101:'+root.pathname+':';
const version=prefix+'__VERSION__',paths=__PATHS__;
const publicFiles=new Set(paths.map(p=>new URL(p,root).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{
  const urls=[...publicFiles];
  for(let i=0;i<urls.length;i+=8)await Promise.all(urls.slice(i,i+8).map(async url=>{
   const r=await fetch(new Request(url,{cache:'reload',credentials:'omit'}));
   if(!r.ok||r.redirected||(url.endsWith('.js')&&!r.headers.get('content-type')?.includes('javascript')))throw Error('Unavailable practice asset');
   await cache.put(url,r);
  }));
 }catch(e){await caches.delete(version);throw e}
 await self.skipWaiting?.();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const url=new URL(req.url);
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
 if(url.pathname===root.pathname)url.pathname+='index.html';
 if(url.pathname===root.pathname+'index.html')url.search='';
 if(!publicFiles.has(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  return (await cache.match(url.href))||fetch(req);
 })());
});

