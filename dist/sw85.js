// Only static resources belonging to this app and this path are in the cache.
const root=new URL(self.registration.scope);
const prefix='vlsi-prep-101:'+root.pathname+':';
const version=prefix+'4c41919ecd0650eaa961',paths=["accounts86.css","accounts86.js","actions85.js","adaptive47.js","algorithms42.js","angles.js","app.js","assets/Inter-400Regular.woff","assets/Inter-700Bold.woff","assets/OFL.txt","assets/chip.svg","assets/google.png","assets/icon192.png","assets/icon512.png","assets/idb-license.txt","assets/pdf-license100.txt","assets/pdf-worker100.js","assets/pdf100.js","assets/pdk.webp","backup67.js","blind55.js","career.css","career.js","casebook.js","change56.js","claims58.js","claims66.js","cloud85.js","coach-data.js","coach.css","coach.js","coaching54.css","coaching54.js","coding40.js","community100.js","companies.js","company-mocks.css","company-mocks.js","config101.js","deck-briefs.js","deck-suite.js","decks.js","defense.js","delivery48.js","depth.js","device69.js","documents100.js","drill.css","drill.js","evidence41.js","exercises.js","expansion.js","fault-data.js","feedback64.js","field-data.js","field.js","figures.js","final60.js","firebase88.js","guide.js","hub62.js","icons.js","import85.js","incidents40.js","index.html","interview41.js","interview50.css","interview50.js","interviewer52.js","interviews.js","interviews60.css","keys46.js","lab.css","lab.js","layouts.js","library.js","lifecycle.js","linux.js","manifest.webmanifest","masks.js","memory57.js","metrics.js","motion.css","motion.js","navigation61.js","networks.js","panel-content.js","panel-data.js","panel35.css","panel35.js","panels59.js","panels75.css","panels75.js","pattern-worker.js","personal85.js","pickers.css","pickers.js","plan85.js","ports40.js","practice-data.js","practice.js","practice42.css","practice49.js","prediction42.js","prep40.css","privacy.html","python.js","quality46.js","questions.js","readiness40.js","release.css","release42.js","release70.css","replays85.js","review42.js","role-data.js","round-data.js","round60.js","rounds43.js","rubric51.js","rule-bank.js","rule-data.js","rule-figures.js","rule-lab.js","runner.js","scenarios75.js","score46.js","search63.js","signoff.js","silicon-data.js","silicon43.css","silicon43.js","speaking42.js","specialist75.js","story40.js","studio.css","studio.js","studio100.css","studio100.js","style.css","tools68.js","trace46.js","voice41.css","voice41.js","workbench.css","workbench.js","workshop.css","workshop.js","workspace.css","workspace.js","workspace65.css","workspace85.css"];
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

