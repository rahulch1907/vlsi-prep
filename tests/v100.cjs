const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){},contains:()=>false}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
env.Blob=Blob;env.crypto=require('node:crypto').webcrypto;
env.TextDecoder=TextDecoder;env.TextEncoder=TextEncoder;
vm.runInNewContext(scripts+String.raw`
(async()=>{
let output='';toast=()=>{};
show=v=>{output=v;assert(!/\b(?:undefined|NaN)\b|\[object Object\]|<script/i.test(v),v.slice(0,300))};
refreshBehind=()=>{};updateCounts=()=>{};
const act=(op,v='')=>dispatch100({dataset:{do:op+'100',v:String(v)}});
const prompt='I compared the baseline with a control and checked the layer mapping because a second run exposed a missing layer. I verified 12 layers independently.';
for(let m=0;m<4;m++){
 data.mode=m;data.job35=-1;page='home';
 assert.match(home(),/Open studio/);hub100();assert.match(output,/Virtual panel/);
 panel100();$('#panelFocus100').value='0';startPanel100();
 const q=live60.items[0].q;assert.equal(q.mode,m);
 assert(live60.items[0].ask);
 for(let i=0;i<6;i++){
  assert.match(output,/estimate100/);
  $('input[name="estimate100"]:checked').value='95';
  $('#answer60').value=prompt;
  submit60(false);
  if(!(i%2))assert(live60.items[i+1].ask);
 }
 assert.match(output,/Practice estimate/);assert.match(output,/Confidence check/);
 assert.equal(history60('virtual').length,1);assert.equal(estimates100().length,6);
 assert.equal(evidence60().lanes.find(x=>x.id==='panel').ready,true);
 confidence100();assert.match(output,/95% predicted/);
 log49(q,23,'claim','revision');log49(q,11,'claim','revision');
 notebook100('again');assert(output.includes('Review correction'));
 note100(q.id);$('#repair100').value='My fix';$('#date100').value=dayKey();
 await act('saveNote',q.id);assert.equal(studioLog100().notes[q.id].text,'My fix');
 smart100();assert.equal(live60.items[0].q.id,q.id);
 submit60(true);assert.equal(diary49().entries[q.id].kind,'skipped');
 companies100(0);assert(/Company readiness/.test(output));assert.equal(readiness100(0).evidence,null);
 save60('company',0,90,{attempts:6,length:6});assert.equal(readiness100(0).evidence,72);
 certificate100();assert.match(output,/In progress/);
 const pdf=certificatePDF100();assert(pdf.startsWith('%PDF-1.4'));assert(!pdf.includes(prompt));assert(pdf.includes('STRENGTH')||pdf.includes('STRONGEST'));
 const item={ask:'what?',answer:'Compare layer purpose and datatype.'};
 assert.equal(probe100(item,'I compare the number.',{},m).topic,'layer purpose');
 assert.match(probe100(item,'25%',{counter:'Counterexample'},m).ask,/Counterexample/);
 assert.match(probe100({answer:'Time'},'It took 20 seconds',{},m).ask,/20 seconds/);
 peers100();await act('local');assert.equal(peer100.state.turn,0);
 for(let i=0;i<3;i++){
  assert(!output.includes('Reference for the interviewer'));
  await act('cue',1);await act('spoken');assert(output.includes('Reference for the interviewer'));
  await act('grade',3);await act('nextPeer');
 }
 assert(output.includes('Peer review'));cleanup100();assert(!peer100);
 resume100();assert(output.includes('DOCX'));
 assert.equal(bullets100('myname@example.com\nBuilt a parser for layers.'),'Built a parser for layers.');
 menu58('Built a confidential Python parser for layers.');
 claim58.list=parse58(claim58.text);defend58(0);
 for(let i=0;i<4;i++)submit60(true);
 assert(!output.includes('Save replay'));assert(!JSON.stringify(data).includes('confidential'));
 profile100();assert(!output.includes('Owner dashboard'));
 feedback100(q.id);assert(output.includes('Download report'));assert(!output.includes('Send to owner'));
 personal85().replays.push({id:'r-new'+m,date:dayKey(),mode:m,title:'Question 1',turns:[{ask:q.q,answer:'My reply',guide:q.a,qid:q.id,seconds:5,note:'',score:42}]});
 replayTurn85('r-new'+m,0);assert(output.includes('attach100'));
 clips100.set('r-new'+m+'|0',{name:'no-upload.mp3'});cleanup100();assert.equal(clips100.size,0);
 assert(!JSON.stringify(data).includes('no-upload'));
 checkState67(JSON.parse(JSON.stringify(data)));
}
console.log('PASS V100 · four careers, six-turn panel, adaptive probes, confidence, notebook, revision, readiness, peer mode, résumé privacy, certificate, replay and backup.');
})()
`,env).catch(e=>{console.error(e);process.exitCode=1});
