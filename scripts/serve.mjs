// Local preview. Only the selected public directory is reachable.
import {createServer} from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {extname,join,sep} from 'node:path';
const pages=process.argv.includes('--pages');
const dir=fileURLToPath(new URL(pages?'../.pages':'../dist',import.meta.url));
if(pages)await stat(join(dir,'index.html')).catch(()=>{throw Error('Run npm run build:pages first.')});
const root=await realpath(dir);
const prefix=pages?'/vlsi-prep/':'/';
const port=Number(process.env.PORT||8080);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.txt':'text/plain; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json',
 '.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff':'font/woff'};
const server=createServer(async(req,res)=>{
 const fail=(code)=>{res.writeHead(code,{'Content-Type':'text/plain'});res.end(code===404?'Not found':'Method unavailable')};
 if(!['GET','HEAD'].includes(req.method))return fail(405);
 try{
  const p=new URL(req.url,'http://localhost').pathname;
  if(pages&&(p==='/'||p===prefix.slice(0,-1))){res.writeHead(302,{Location:prefix});return res.end()}
  if(!p.startsWith(prefix))return fail(404);
  const name=p.slice(prefix.length)||'index.html';
  if(!/^(assets\/)?[\w-]+\.[\w]+$/.test(name)||!Object.hasOwn(types,extname(name)))return fail(404);
  const file=await realpath(join(root,name));
  if(!file.startsWith(root+sep))return fail(404);
  const bytes=await readFile(file);
  res.writeHead(200,{'Content-Type':types[extname(name)],'Content-Length':bytes.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch{fail(404)}
}).listen(port,'127.0.0.1',()=>console.log('VLSI Prep V101 · http://127.0.0.1:'+server.address().port+prefix));
