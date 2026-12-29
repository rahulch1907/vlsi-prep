const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=fs.readFileSync('dist/index.html','utf8');
const shade=page.match(/<button [^>]*id="shade"[^>]*>/)?.[0];
assert(shade?.includes('type="button"')&&!shade.includes('data-do='),'The native backdrop must not also run the menu toggle.');
const script=fs.readFileSync('dist/app.js','utf8');
const drawer=script.slice(script.indexOf('function syncSidebar()'),script.indexOf('function shell()'));
const classes=new Set(),nodes={},mobile={matches:true},data={collapsed:false};
let focus='',click;
const $=selector=>nodes[selector]??={
 querySelectorAll:()=>[], setAttribute(k,v){this[k]=v},focus(){focus=selector},
 addEventListener(type,handler){assert.equal(selector,'#shade');assert.equal(type,'click');click=handler}
};
const document={body:{classList:{contains:k=>classes.has(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)}}};
const open=vm.runInNewContext(drawer+';drawer',{$,side:$('#sidebar'),document,mobile,data,ready86:true,leaveNav(){}});
for(const compact of [false,true]){
 data.collapsed=compact;mobile.matches=true;
 open(true);assert(classes.has('open'));assert($('.workspace').inert);
 click();assert(!classes.has('open'));assert(!$('.workspace').inert);
 assert.equal(focus,'.side-toggle');assert($('#sidebar').inert);
 assert.equal($('.side-toggle')['aria-expanded'],'false');
 click();assert(!classes.has('open'),'Second click must not reopen the panel.');
 assert.equal(data.collapsed,compact);
}
mobile.matches=false;data.collapsed=true;
open(true);click();assert(classes.has('collapsed'));assert.equal(focus,'.rail-trigger');
assert(!$('.workspace').inert);assert(!$('#sidebar').inert);
console.log('Sidebar passed · backdrop dismiss, no reopen, restored focus, inert state, preserved desktop preference.');
