const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},nodes={};let stored;
const dom={addEventListener(k,f){(events[k]??=[]).push(f)},querySelector(k){return nodes[k]??={addEventListener(){},value:'',focus(){},querySelector(){return {focus(){}}},scrollIntoView(){},classList:{toggle(){}}}},querySelectorAll(){return []}};
dom.documentElement=dom;dom.body={classList:{remove(){}}};
const env={document:dom,matchMedia:()=>dom,window:{...dom,scrollTo(){}},localStorage:{getItem:()=>null,setItem(k,v){stored=v}},assert,console,clearInterval,clearTimeout,setTimeout,getSaved:()=>stored,setInterval:()=>null};
const scripts=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(scripts+String.raw`
let screen='',turns41=0,fixtureCount=0;
show=s=>screen=s;refreshBehind=()=>{};render=()=>{};
const clean=s=>assert(!/undefined|\bNaN\b|<script/i.test(s),s.match(/.{0,95}(undefined|\bNaN\b|<script).{0,95}/i)?.[0]);
const sound=new Float32Array(8000);
sound.fill(.3,2000,3500);sound.fill(.35,5500,8000);
const stats=levels41(sound,1000);
assert.equal(stats.gaps.length,1);assert.equal(stats.gaps[0][1],2);assert.equal(stats.lead,2);
assert(advice41(stats,6).includes('2 sec over'));assert(stats.bars.every(x=>x>=0&&x<=100));
assert(levels41(new Float32Array(32000),16000).quiet);
assert.equal(levels41(new Float32Array(2000).fill(.2),1000).gaps.length,0);
for(let m=0;m<4;m++){
 data.mode=m;page='mock';libraryView=false;
 assert(mockPage().includes('Start voice interview'));clean(mockPage());
 voicePick41();clean(screen);
 for(let i=0;i<3;i++)for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  startVoice41(i);
  const s=voicePanel41;const first=turnVoice41(s,0);
  assert.equal(first.options.length,3);
  assert(screen.includes('Use audio file'));assert(!screen.includes('data-vox="record"'));
  $('#vDraft').value='PRIVATE_41 <script>';decide41();clean(screen);assert(screen.includes('&lt;script&gt;'));
  panelAction41({dataset:{do:'vReturn'}});assert(screen.includes('PRIVATE_41'));clean(screen);decide41();
  chooseVoice41(a);assert.equal(s.branch[1],a===first.correct?1:2);
  const second=turnVoice41(s,1);
  assert(screen.includes(html(second.prompt)));clean(screen);
  decide41();chooseVoice41(b);assert.equal(s.turn,2);clean(screen);
  decide41();assert(s.done);clean(screen);
  assert.equal(history41()[0].score,Number(a===first.correct)+Number(b===second.correct));
  assert(!getSaved().includes('PRIVATE_41'));turns41++;
 }
 const t=repairs41[m];
 assert(checkCode(t,t.starter).some(r=>!r.ok));const ok=checkCode(t,t.solution);assert(ok.every(r=>r.ok),JSON.stringify(ok));
 challenge41();clean(screen);$('#vCode').value=t.solution;runChallenge41();assert($('#vReport').innerHTML.includes('6 / 6 passed'));
 for(let k=0;k<3;k++)for(let r=0;r<6;r++){
  ports40().which=k;ports40().route=r;
  const c=contract41(),template={spec:c.spec,route:c.route,results:c.tests.map(t=>({id:t.id,observed:t.want}))};
  const check=()=>compare41(c,JSON.stringify(template));
  assert.equal(check().errors.length,0);fixtureCount+=c.tests.length;
  const missing=template.results.pop();assert.equal(check().errors.length,1);
  template.results[0].observed='bad';assert.equal(check().errors.length,2);
  template.results.push(template.results[0]);assert.throws(check,/Duplicate/);
  template.results[template.results.length-1]=missing;template.route='invalid';assert.throws(check,/matching/);
 }
 const spoken=bank().filter(q=>!q.key);
 start(spoken.slice(0,2),'Mock interview',0,{name:'Sample'});
 assert(screen.includes('data-voice='));
 nextMock();nextMock();assert(screen.includes('Interview review'));clean(screen);
 beginAssessment40();assert(screen.includes('data-voice='));
 launchDrill(spoken[0].id,'panel');assert(screen.includes('data-voice='));drill=null;
 openDive(spoken[0].id);assert(screen.includes('data-voice='));diving=null;
}
assert.equal(turns41,108);
console.log('Validated '+turns41+' voice decision paths, pause estimates, draft privacy, 24 repair tests and '+fixtureCount+' normalized deck comparisons plus negative checks.');
`,env);

