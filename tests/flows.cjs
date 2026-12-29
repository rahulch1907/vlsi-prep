// Exercise rendering and state transitions against the actual static data without a DOM dependency.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dom={addEventListener(){},querySelector(){return {addEventListener(){},value:'',focus(){}}},querySelectorAll(){return []}};
dom.documentElement=dom;
const env={document:dom,matchMedia:()=>dom,window:dom,localStorage:{getItem:()=>null,setItem(){}},assert,console,clearInterval,clearTimeout,setTimeout};
const src=Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/<script src="(.*?)"/g),m=>fs.readFileSync('dist/'+m[1],'utf8')).join('\n').trim().replace(/render\(\);$/,'');
vm.runInNewContext(src+`
let last='';
show=content=>{last=content;};refreshBehind=()=>{};
for(let m=0;m<4;m++){
 data.mode=m;
 page='bank';resetBrowser();topicFilter=-1;statusFilter='All';filter='';
 for(const view of [home,catalog,mockPage,progressPage,settingsPage,flashPage]){
   cardDeck=[];const out=view();assert(out.length>100);assert(!out.includes('undefined'),view.name);
 }
 for(const q of bank()){
   assert(answerGuide(q).includes('Common trap'));
   assert(pressureQuestion(q).q!==q.q);
 }
 for(let i=0;i<Math.ceil(bank().length/perPage);i++){
   resultPage=i;
   const s=questionList();assert(s.includes('of '+bank().length+' questions'));
   assert.equal((s.match(/class="row"/g)||[]).length,Math.min(perPage,bank().length-i*perPage));
 }
 resetBrowser();statusFilter='new';
 assert.equal(filtered().length,bank().length);
 const q=bank()[0];
 openDive(q.id);assert.equal(filtered().length,bank().length-1);assert.equal(diving.i,0);
 rateDive('+');rateDive('-');closeDive();openDive(q.id);assert.equal(diving.i,2);
 for(let i=2;i<9;i++)rateDive('+');
 assert(last.includes('8 of 9 covered'));closeDive();retryQueue();assert.equal(diving.i,1);rateDive('+');
 assert(last.includes('9 of 9 covered'));assert(covered(q));assert(!weak(q));closeDive();
 const recordSet=setLibrary[m][0];reviewMock({mode:m,ids:recordSet.items.map(q=>q.id),name:'Test',answers:['<test>']});
 assert(last.includes('&lt;test&gt;'));assert(!last.includes('<test>'));
}
data.mode=0;statusFilter='All';topicFilter=1;areaFilter='1·LVS';assert.equal(filtered().length,50);
const [q]=filtered();start([q]);assert(last.includes('Show answer'));session.shown=true;drawSession();assert(last.includes('Detailed answer'));
console.log('All role pages, all result pages, eight follow-ups per dive, retry, answer guides, LVS filtering and escaped reviews passed.');
`,env);
