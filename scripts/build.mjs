// No credentials are used in the default build. Only an allowlist of public
// Firebase web options may enter the opt-in deployment directory.
import {readFileSync as read,writeFileSync as write,readdirSync as list,existsSync,cpSync,rmSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const pages=process.argv.includes('--pages'),out=pages?(process.argv.includes('--test-pages')?'.pages-test':'.pages'):'dist';
const template=read('worker/sw-template.js','utf8');
const files=list('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name).slice(5).replaceAll('\\','/')).filter(p=>p!=='sw85.js'&&!p.startsWith('server/')).sort();
for(const f of files)if(!/^(?:assets\/)?[A-Za-z0-9_-]+\.(?:html|js|css|json|webmanifest|woff|txt|webp|svg|png)$/.test(f))throw Error('Unexpected file under dist: '+f);
const raw=pages&&(process.env.FIREBASE_WEB_CONFIG?.trim()||(existsSync('firebase88/firebase.local.json')&&read('firebase88/firebase.local.json','utf8')));
let settings=null;
if(raw){
 try{settings=JSON.parse(raw)}catch{throw Error('FIREBASE_WEB_CONFIG must contain JSON.')}
 const keys=['apiKey','authDomain','databaseURL','projectId','appId'];
 if(!settings||keys.some(k=>typeof settings[k]!=='string'||!settings[k].trim())||
  Object.keys(settings).some(k=>!keys.includes(k))||!/^[a-z][a-z0-9-]{4,29}$/.test(settings.projectId)||
  !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(settings.authDomain)||
  !/^https:\/\/[a-z0-9.-]+\.(?:firebaseio\.com|firebasedatabase\.app)\/?$/i.test(settings.databaseURL)||
  !/^AIza[\w-]{35}$/.test(settings.apiKey)||!/^\d+:\d+:web:[a-f0-9]+$/i.test(settings.appId))
  throw Error('Supply exactly the five Firebase web fields in firebase88/firebase.example.json. Never use service-account credentials.');
}
if(pages){
 rmSync(out,{recursive:true,force:true});mkdirSync(out+'/assets',{recursive:true});
 for(const f of files)cpSync('dist/'+f,out+'/'+f);
 write(out+'/.nojekyll','');
 if(settings)write(out+'/config101.js','globalThis.VLSI_FIREBASE_CONFIG = '+JSON.stringify(settings)+';\n');
}
const hash=createHash('sha256').update(template);
for(const p of files)hash.update(p+'\0').update(read(out+'/'+p));
const version=hash.digest('hex').slice(0,20);
const sw=template.replace('__VERSION__',version).replace('__PATHS__',JSON.stringify(files));
if(process.argv.includes('--check')){
 if(sw!==read(out+'/sw85.js','utf8'))throw Error('Run npm run build to regenerate the cache manifest.');
}else write(out+'/sw85.js',sw);
console.log(out+' · '+(settings?'Firebase enabled':'local guest')+' · '+files.length+' assets · '+version);

