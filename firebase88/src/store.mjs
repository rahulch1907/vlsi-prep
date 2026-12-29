import {get,ref,serverTimestamp,set,update} from 'firebase/database';

// Save the text, audio manifest and revision as one conditional change.
// Rules compare head.base to the last server revision, including first save.
// The content of each audio part is checked again by the app after download.
function error(status){return Object.assign(new Error('Workspace request failed'),{status})}
const segment = /^[a-f0-9]{64}$/;
function encode(bytes){
 let text='';
 for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(text);
}
function revision(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}
export function workspaces(db,readUser){
 return async function request(path,account,method='GET',body=null,rev=''){
  const user=readUser();
  if(!user)throw error(401);
  const uid=user.uid;
  if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid)||account!==uid)throw error(403);
  const check=()=>{if(readUser()?.uid!==uid)throw error(403)};
  const root='vlsi88/'+uid;
  const read=async suffix=>{
   check();
   const snapshot=await get(ref(db,root+'/'+suffix));
   check();
   return snapshot.val();
  };
  const head=()=>read('current/head');
  if(path==='identity'&&method==='GET'){
   const meta=await head();
   return Response.json({account:uid,email:user.email||'Google account',revision:meta?.revision||'',date:meta?.date||null});
  }
  if(path.startsWith('part/')&&segment.test(path.slice(5))){
   const key='parts/'+path.slice(5);
   if(method==='GET'){
    const encoded=await read(key);
    if(!encoded)throw error(404);
    const text=atob(encoded),bytes=new Uint8Array(text.length);
    for(let i=0;i<text.length;i++)bytes[i]=text.charCodeAt(i);
    return new Response(bytes);
   }
   if(method!=='PUT'||!body?.size||body.size>6*1024*1024)throw error(413);
   const bytes=new Uint8Array(await body.arrayBuffer());
   check();
   await set(ref(db,root+'/'+key),encode(bytes));check();
   return Response.json({ok:true});
  }
  if(path==='workspace'&&method==='GET'){
   const data=await read('current');
   if(!data)throw error(404);
   return Response.json({version:85,state:JSON.parse(data.state),audio:JSON.parse(data.audio)},
      {headers:{'X-Revision':data.head.revision}});
  }
  if(method!=='PUT'||!rev||!['workspace','state'].includes(path))throw error(400);
  const input=JSON.parse(body);
  if(input.version!==85||!input.state?.settings)throw error(400);
  const next=revision(),value=JSON.stringify(input.state);
  const changes={'current/head':{base:rev,revision:next,date:serverTimestamp()},'current/state':value};
  if(path==='workspace'){
   if(!Array.isArray(input.audio)||input.audio.some(row=>!Array.isArray(row.parts)||row.parts.some(k=>!segment.test(k))))throw error(400);
   changes['current/audio']=JSON.stringify(input.audio);
   if(rev!=='new'){
    const previous=JSON.parse(await read('current/audio')||'[]');
    const used=new Set(input.audio.flatMap(row=>row.parts));
    for(const hash of previous.flatMap(row=>row.parts)){
     if(segment.test(hash)&&!used.has(hash))changes['parts/'+hash]=null;
    }
   }
  }
  if(new Blob([value]).size>10*1024*1024||new Blob([JSON.stringify(changes)]).size>16*1024*1024)throw error(413);
  check();
  try{await update(ref(db,root),changes)}
  catch(e){
   check();
   if(/permission.denied/i.test(e.code||e.message)){
    const current=await head();
    if((current?.revision||'new')!==rev)throw error(409);
   }
   throw e;
  }
  check();
  return Response.json({revision:next,date:Date.now()});
 };
}
