// Only call from the disposable media test site. Never use the live database.
async function checkTransfer70(print){
 if(!key.startsWith('qa-v70-'))throw Error('Disposable preview required');
 const check=(ok,why)=>{if(!ok)throw Error('Backup test · '+why)};
 const recordings=await readStore67();
 check(recordings.length===1,'missing saved take');
 const state=JSON.parse(JSON.stringify(data));
 state.notes.push({id:101,mode:2,date:dayKey(),title:'Device notes',body:'synthetic round trip'});
 const file=await pack67(state,recordings);
 const incoming=await unpack67(file);
 check(incoming.clips.length===1&&incoming.clips[0].blob.type===recordings[0].blob.type,'recording mismatch');
 check(JSON.stringify(incoming.state)===JSON.stringify(state),'workspace mismatch');
 let rejected=false;
 try{await unpack67(file.slice(0,-1))}catch{rejected=true}
 check(rejected,'missing audio accepted');
 const before=localStorage.getItem(key);
 const local=JSON.parse(JSON.stringify(data));
 await replace67({...incoming,clips:[]},before);
 check(JSON.parse(localStorage.getItem(key)).notes.at(-1).id===101,'restore');
 check((await readStore67()).length===0,'clearing replaced recordings');
 const stored=await readStore67(true);
 check(stored.clips.length===1&&JSON.stringify(stored.state)===JSON.stringify(local),'recovery copy');
 // Simulate the new document after reload using the isolated QA key.
 Object.assign(data,JSON.parse(localStorage.getItem(key)));stale67=false;
 await replace67(stored,localStorage.getItem(key));
 Object.assign(data,JSON.parse(localStorage.getItem(key)));stale67=false;
 const after=await readStore67();
 check(after.length===1&&await digest67(after[0].blob)===await digest67(recordings[0].blob),'audio after undo');
 const old=localStorage.getItem(key),oversize=JSON.parse(JSON.stringify(incoming.state));
 oversize.notes[0].body='z'.repeat(11*1024*1024);
 let failed=false;
 try{await replace67({state:oversize,clips:[]},old)}catch{failed=true}
 check(failed&&localStorage.getItem(key)===old&&(await readStore67()).length===1,'quota rollback');
 print('Backup, integrity, restore, audio undo and quota rollback passed');
}
async function checkPreview70(print){
 if(!key.startsWith('qa-v70-'))throw Error('Disposable preview required');
 go('settings');
 const file=await pack67(JSON.parse(JSON.stringify(data)),await readStore67());
 const before=localStorage.getItem(key);
 await prepare67('file',file);
 if(!modal.open||!modal.querySelector('[data-do="apply67"]')||!pending67)throw Error('Restore confirmation unavailable '+document.querySelector('#status67')?.textContent);
 closeModal();
 if(pending67||before!==localStorage.getItem(key))throw Error('Cancel modified saved work');
 await prepare67('file',file.slice(0,-2));
 if(modal.open||pending67||!document.querySelector('#status67')?.textContent.includes('Could not open'))throw Error('Bad restore preview');
 print('Import preview, cancel and invalid file handling passed');
 go('home');
}
