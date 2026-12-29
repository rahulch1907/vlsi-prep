'use strict';
const clips100=new Map();
function attachment100(id,i,x){
 const k=id+'|'+i;
 return '<div id="play85">'+(x.audio?'Loading saved audio…':'')+'</div>'+
 '<div class="file100"><label>Listen alongside this answer<input id="attach100" type="file" accept="audio/*,.webm,.mp4" data-key="'+html(k)+'"></label>'+
 hint60('Choose a downloaded recording for this turn. It stays on this device and disconnects when you close replay.')+
 (clips100.has(k)?group60(button100('detach','Detach recording',k)):'')+'</div>';
}
function play100(k){
 const el=$('#play85'),f=clips100.get(k);if(!el||!f)return;
 release85();url85=URL.createObjectURL(f);
 el.innerHTML='<audio controls preload="metadata" aria-label="Local response"></audio>'+hint60(f.name);
 const aud=el.querySelector('audio');aud.onerror=()=>{if(el.isConnected)el.insertAdjacentHTML('beforeend',hint60('This browser could not play the file. Try another audio format.'))};aud.src=url85;
}
function refreshClip100(k,file){
 const [id,i]=k.split('|');
 if(file){
  if(!file.size||file.size>25*1024*1024||!(/^audio\//.test(file.type)||/\.(webm|mp4|m4a|ogg|wav|mp3)$/i.test(file.name)))return toast('Select a recording up to 25 MB.');
  clips100.set(k,file);
 }else clips100.delete(k);
 replayTurn85(id,+i);
}
function resume100(){
 modal60('Open local résumé',bar60('On this device','mint')+
 box60('<h3>Prepare a claim interview</h3><p>Choose a text-based PDF, DOCX, TXT or Markdown file up to 5 MB. Review and redact extracted bullets before starting.</p>'+
 '<label class="file100">Résumé file<input id="document100" type="file" accept=".docx,.txt,.md,.pdf"></label><p role="status" class="hint" id="status100"></p>')+
 hint60('Only the first eight PDF pages are read. For a scan or password-protected file, paste the relevant bullets. We keep scores and categories only. Your file and extracted text stay out of sync and replays.')+
 group60(button60('menu58','Paste bullets instead')+home100()));
}
// Only the central directory entry for word/document.xml is unpacked. Cap both
// compressed and expanded sizes. Do not follow relationships or render Word XML.
async function docx100(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
 const u32=i=>view.getUint32(i,true),u16=i=>view.getUint16(i,true),decode=b=>new TextDecoder().decode(b);
 let end=bytes.length-22;
 while(end>=0&&end>bytes.length-65600&&u32(end)!==0x06054b50)end--;
 if(end<0||u32(end)!==0x06054b50)throw Error();
 let at=u32(end+16);
 for(let i=0;i<Math.min(u16(end+10),4096);i++){
  if(u32(at)!==0x02014b50)throw Error();
  const len=u16(at+28);
  if(decode(bytes.subarray(at+46,at+46+len))==='word/document.xml'){
   const offset=u32(at+42),method=u16(at+10),size=u32(at+24);
   if(u32(offset)!==0x04034b50||![0,8].includes(method)||size>8e6||u16(at+8)&1)throw Error();
   const start=offset+30+u16(offset+26)+u16(offset+28);
   let stream=new Blob([bytes.subarray(start,start+u32(at+20))]).stream();
   if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
   const reader=stream.getReader(),out=new Uint8Array(size);
   let pos=0;
   for(;;){
    const {value,done}=await reader.read();if(done)break;
    if(pos+value.length>size){await reader.cancel();throw Error()}
    out.set(value,pos);pos+=value.length;
   }
   const xml=decode(out);if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error();
   const doc=new DOMParser().parseFromString(xml,'application/xml');
   return Array.from(doc.getElementsByTagNameNS('*','p'),p=>Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('')).join('\n');
  }
  at+=46+len+u16(at+30)+u16(at+32);
 }
 throw Error();
}
async function pdfText100(bytes){
 const pdf=await import('./assets/pdf100.js');
 pdf.GlobalWorkerOptions.workerSrc=new URL('assets/pdf-worker100.js',location.href).href;
 const task=pdf.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,stopAtErrors:true,maxImageSize:2000000});
 task.onPassword=()=>task.destroy();
 let text='';
 try{
  const file=await task.promise;
  for(let n=1;n<=Math.min(8,file.numPages);n++){
   const page=await file.getPage(n);
   text+=(await page.getTextContent()).items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('')+'\n';
   page.cleanup();if(text.length>120000)break;
  }
  return text;
 }finally{await task.destroy()}
}
function bullets100(text){
 const lines=text.slice(0,120000).replace(/\S+@\S+|https?:\/\/\S+|\+?\d[\d -]{8,}\d/gi,'').split(/[\n•]+/).map(s=>s.trim().replace(/\s+/g,' ')).filter(s=>s.length>10);
 const verbs=/\b(?:built|led|owned|designed|implemented|created|developed|validated|automated|improved|tested|optimized|managed|wrote|verified|measured|debugged|reduced|designed|analy[sz]ed|performed|simulated|executed|worked)\b/i;
 const result=[];
 for(const s of lines){
  if(verbs.test(s))result.push(s);
  else if(result.length&&!/[.!?]$/.test(result.at(-1))&&/^[a-z]/.test(s))result[result.length-1]+=' '+s;
 }
 return (result.length?result:lines).join('\n').slice(0,6000);
}
async function openDoc100(el){
 const file=el.files?.[0],msg=$('#status100');if(!file)return;
 if(file.size>5*1024*1024||!file.size)return msg.textContent='Choose a non-empty file up to 5 MB.';
 msg.textContent='Reading locally…';el.disabled=true;
 try{
  const bytes=new Uint8Array(await file.arrayBuffer());
  const raw=/\.docx$/i.test(file.name)?await docx100(bytes):/\.pdf$/i.test(file.name)?await pdfText100(bytes):/\.(md|txt)$/i.test(file.name)?new TextDecoder().decode(bytes):'';
  const text=bullets100(raw);if(!text)throw Error();
  if(el.isConnected&&ready86)menu58(text);
 }catch{msg.textContent='Could not extract text. Paste your project bullets instead.'}
 finally{el.value='';el.disabled=false}
}
function certificateData100(){
 const e=evidence60(),rank=e.lanes.filter(x=>x.ready).sort((a,b)=>b.score-a.score);
 return {...e,strong:rank.length?rank[0].title+' ('+rank[0].score+'%)':'No complete area yet',next:e.focus[0]};
}
function certificate100(){
 const e=certificateData100();
 modal60('Readiness certificate',bar60('Personal assessment')+
 box60('<h2>'+html(who86())+'</h2><p>'+html(personal85().profile100?.target||role49())+'</p>'+hint60(e.first+' – '+e.s.date)+
 '<h3>'+(e.total==null?'In progress':e.total+' / 100')+' · '+html(e.label)+'</h3>'+
 e.lanes.map(l=>'<div class="desk-top"><b>'+html(l.title)+'</b>'+chip60(l.ready?fmt100(l.score):'More evidence',l.ready?'mint':'orange')+'</div>').join(''))+
 callout('Strongest measured area',e.strong)+callout('Next priority · '+e.next.title,e.next.note)+
 hint60('A 30-day practice summary. All six areas need evidence for an overall score. This is a self-assessment without employer endorsement.')+
 group60(button100('pdf','Download PDF','',true)+button100('profile','Edit name')+button60('final60','Review evidence')+home100()));
}

function certificatePDF100(e=certificateData100()){
 let s='';
 const clean=t=>String(t).replace(/[–—]/g,'-').replace(/[^ -~]/g,' ').replace(/([\\()])/g,'\\$1');
 const rect=(x,y,a,b,c)=>{s+=c+' rg '+x+' '+y+' '+a+' '+b+' re f\n'};
 const ink='0.09 0.10 0.16',muted='0.28 0.30 0.39',violet='0.35 0.24 0.79',pale='0.95 0.94 1';
 const line=(x,y,t,n=11,bold=false,c=ink)=>{s+='BT '+c+' rg /F'+(bold?2:1)+' '+n+' Tf '+x+' '+y+' Td ('+clean(t)+') Tj ET\n'};
 const white='1 1 1',name=who86().slice(0,60);
 rect(0,701,595,141,ink);rect(38,806,22,5,violet);
 line(70,805,'VLSI PREP   /   PERSONAL ASSESSMENT',10,true,'0.79 0.75 1');
 line(38,758,'Interview readiness certificate',28,true,white);
 line(39,726,e.first+'  to  '+e.s.date+'     /     '+roles[data.mode]+'     /     '+role49(),10,false,white);
 line(38,657,name,Math.min(22,710/name.length),true);
 line(38,630,personal85().profile100?.target||role49(),12,false,muted);
 rect(38,547,519,60,pale);
 line(52,570,e.total==null?'In progress':e.total+' / 100',17,true,violet);
 line(188,570,e.label,14,true,ink);
 line(38,511,'EVIDENCE IN THE LAST 30 DAYS',10,true,muted);
 e.lanes.forEach((x,i)=>{
  const y=480-i*37;
  line(38,y,x.title,12,true);rect(222,y-1,161,9,pale);
  if(x.ready)rect(222,y-1,161*x.score/100,9,violet);
  line(403,y,x.ready?x.score+'%':'More evidence needed',10,false,muted);
 });
 rect(38,269,519,1,pale);line(38,242,'STRONGEST MEASURED AREA',10,true,violet);
 line(38,219,e.strong,14,true);
 line(38,181,'NEXT PRIORITY',10,true,violet);line(38,158,e.next.title,14,true);
 (e.next.note.match(/.{1,84}(?:\s|$)/g)||[]).slice(0,3).forEach((t,i)=>line(38,134-i*15,t,10,false,muted));
 rect(38,75,519,1,pale);
 line(38,53,'Self-assessment only. No employer or professional endorsement. All areas require evidence for a total.',10,false,muted);
 line(38,33,"VLSI Prep   /   Chinta Rahul Reddy   /   2027",9,true,violet);
 return document100(s);
}

