'use strict';

// Motion is independent of interview state. Animations replace only earlier
// springs on the same element, preserving hover styles and the cursor magnet.
const springs=(()=>{
 const root=document.documentElement;
 const running=new Map();
 const controls='button:not(:disabled,#shade),.vox-download,summary,.custom,select,input:not([type=color]),textarea';
 const segments='.modes,.segment,.format [role=group]';
 const surfaces='.hero,.card:not(button,.line-list,.preferences),.brand,.profile,.setting,.meter,.turn-stats>div,.drill-header,.benchmark,.your-answer,.compare-pair section,.explanation,.quiz-meta,.section-heading,.turn-track';
 let gain=0,eco=false,full=false;
 const select=(sel,scope=document)=>scope.querySelector(sel);
 const all=(sel,scope=document)=>Array.from(scope.querySelectorAll(sel));
 function configure(lowPower){
   eco=lowPower;
   root.classList.toggle('eco',eco);
   full=root.dataset.motion==='Expressive'&&!eco;
   const disabled=root.dataset.motion==='Minimal'||!Element.prototype.animate;
   const next=disabled ? 0 : full ? 1 : eco ? .38 : .58;
   if(gain!==next){
     for(const anim of running.values())anim.cancel();
     running.clear();
   }
   gain=next;
 }
 function play(node,frames,ms=480,delay=0,cleanup){
   if(!gain||!node?.isConnected)return;
   running.get(node)?.cancel();
   const anim=node.animate(frames,{duration:full?ms:Math.round(ms*.76),delay:full?delay:0,fill:'backwards',easing:'ease-out'});
   running.set(node,anim);
   anim.onfinish=anim.oncancel=()=>{
     if(running.get(node)===anim)running.delete(node);
     cleanup?.();
   };
 }
 // A quick excursion, a smaller recoil, then a damped return to rest.
 // Individual CSS scale / translate properties remain free for press and hover.
 function pulse(node,amount=.06,y=-2,rotation=0,x=0){
   if(!gain||!node)return;
   const transform=p=>'translate3d('+x*p+'px,'+y*p+'px,0) scale('+(1+amount*p)+') rotate('+rotation*p+'deg)';
   const from=running.has(node)?getComputedStyle(node).transform:'none';
   play(node,[{transform:from},{transform:transform(gain),offset:.25},
     {transform:transform(-gain*(full ? .28 : .14)),offset:.55},
     {transform:transform(gain*.075),offset:.8},{transform:'none'}]);
 }
 function enter(node,delay=0,depth=14,scale=.025){
   if(!gain||!node)return;
   const pose=p=>'translateY('+depth*p*gain+'px) scale('+(1-scale*p*gain)+')';
   play(node,[{opacity:.55,transform:pose(1)},{opacity:1,transform:pose(full ? -.18 : -.09),offset:.46},
     {transform:pose(.045),offset:.74},{transform:'none'}],510,delay);
 }
 function nav(link){
   pulse(link,.022,0,0,5);
   if(!eco)pulse(select('.tile',link),.23,0,-6);
 }
 function glyph(node){
   return select('.tile,.track,.choice b,svg',node);
 }
 function respond(node,release=false){
   if(!gain||!node||node.matches('.nav-link,:disabled'))return;
   if(node.matches('textarea,input:not([type=checkbox]),select')){
     if(!eco&&node!==document.activeElement)pulse(node.closest('.field-search')||node,.009,-1);
     return;
   }
   if(node.matches('.swatch,.ib,input[type=checkbox]'))pulse(node,.115,-2);
   else if(node.matches('.flash'))pulse(select('.tile',node),.15,-2,-5);
   else if(node.matches('.row-link,.hit,summary'))pulse(node,.004,0,0,4);
   else if(node.matches('.choice,.topic,.switch,.search,.note .bare'))pulse(node,.021,-2);
   else pulse(node,release ? .07 : .055,-2);
   if(!eco&&!node.matches('.flash')){
     const icon=glyph(node);
     if(icon)pulse(icon,icon.matches('.track') ? .09 : .15,0,icon.matches('.track')?0:-5);
   }
 }
 function surface(node){
   if(!gain||eco||!node)return;
   if(node.matches('.hero')){
     if(root.classList.contains('processor'))pulse(select('.art',node),.044,0);
     pulse(select('.eyebrow svg',node),.22,-1,-10);
     return;
   }
   const badge=select('.brand img,.avatar,.tag,.tile,.section-heading h2 svg,.turn-track .here i,.benchmark b svg,.setting h3 span,.meter b,.turn-stats strong',node);
   if(badge)pulse(badge,.11,-2,badge.matches('svg,img')?-5:0);
   else if(node.matches('.card,.benchmark,.your-answer,.compare-pair section,.explanation')&&!node.querySelector(':focus'))pulse(node,.006,-2);
 }
 // Move events avoid re-triggering when a new view appears under a still pointer.
 // Touch uses hit testing to follow an implicit pointer capture during a slide.
 // Slide across a segmented control to preview options. Only releasing
 // on an option commits it. A vertical gesture is still native scrolling.
 let drag=null;
 function endSlide(event){
   if(!drag||event.pointerId!==drag.id)return;
   if(event.type==='lostpointercapture'&&event.target!==drag.group)return;
   const {target,active}=drag;
   drag=null;
   target?.classList.remove('candidate');
   if(active&&event.type==='pointerup'&&target?.isConnected&&target.getAttribute('aria-pressed')==='false'){
     target.focus({preventScroll:true});
     target.click();
   }
 }
 function slide(event){
   if(!drag||drag.id!==event.pointerId)return;
   const dx=Math.abs(event.clientX-drag.x),dy=Math.abs(event.clientY-drag.y);
   if(!drag.active){
     if(dx<8||dx<dy||!drag.group.isConnected)return;
     drag.group.setPointerCapture(event.pointerId);
     drag.active=true;
   }
   const node=document.elementFromPoint(event.clientX,event.clientY)?.closest('button');
   const target=drag.group.contains(node)?node:null;
   if(target!==drag.target){
     drag.target?.classList.remove('candidate');
     drag.target=target;
     target?.classList.add('candidate');
   }
 }
 document.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0)return;
   const group=event.target.closest(segments);
   if(group)drag={group,id:event.pointerId,x:event.clientX,y:event.clientY};
 },{passive:true});
 document.addEventListener('pointermove',slide,{passive:true});
 for(const event of ['pointercancel','pointerup','lostpointercapture'])document.addEventListener(event,endSlide);
 let lastControl,lastSurface;
 function clear(){lastControl=lastSurface=null;}
 function track(event){
   if(!gain)return;
   const touch=event.pointerType==='touch';
   const target=(touch||drag?.active)?document.elementFromPoint(event.clientX,event.clientY):event.target;
   const control=target?.closest(controls);
   const panel=target?.closest(surfaces);
   if(panel!==lastSurface){
     lastSurface=panel;
     if(!touch&&!control)surface(panel);
   }
   if(control!==lastControl){
     lastControl=control;
     if(!eco||touch||drag?.active)respond(control);
   }
 }
 document.addEventListener('pointermove',track,{passive:true});
 document.addEventListener('pointerdown',event=>{
   if(!gain||event.pointerType!=='touch')return;
   clear();track(event);
 },{passive:true});
 document.addEventListener('pointercancel',clear);
 document.documentElement.addEventListener('pointerleave',clear);
 document.addEventListener('focusin',event=>{
   const node=event.target;
   if(!gain||!node.matches(controls)||!node.matches(':focus-visible')||node===lastControl)return;
   if(node.matches('input:not([type=checkbox]),textarea,select'))pulse(node.closest('.field-search')||node,.009,-1);
   else respond(node);
 });
 document.addEventListener('toggle',event=>{
   const section=event.target;
   if(gain&&section.matches('details[open]'))enter(select(':scope > :nth-child(2)',section),0,9,.014);
 },true);

 // Use pre-render geometry so the selection can glide across unequal segments
 // even when changing the role or theme replaces the whole button group.
 function measure(button){
   const group=button.closest(segments);
   if(!group)return;
   const chosen=select('[aria-pressed=true]',group);
   if(!chosen||chosen===button)return;
   const inFlight=select('.glider',group);
   if(inFlight){
     const rect=inFlight.getBoundingClientRect(),base=group.getBoundingClientRect();
     return {left:rect.left-base.left-group.clientLeft,width:rect.width};
   }
   return {left:chosen.offsetLeft,width:chosen.offsetWidth};
 }
 function glide(node,start){
   if(!gain||!node||!start||!node.offsetWidth)return;
   const group=node.parentElement,style=getComputedStyle(node);
   const pill=document.createElement('span');
   pill.className='glider';pill.setAttribute('aria-hidden','true');
   Object.assign(pill.style,{background:style.backgroundColor,boxShadow:style.boxShadow,
     borderRadius:style.borderRadius,left:node.offsetLeft+'px',top:node.offsetTop+'px',
     width:node.offsetWidth+'px',height:node.offsetHeight+'px'});
   const dx=start.left-node.offsetLeft,ratio=start.width/node.offsetWidth;
   const over=Math.min(full ? .12 : .06,9/Math.max(1,Math.abs(dx)));
   const pose=p=>'translateX('+dx*p+'px) scaleX('+(1+(ratio-1)*p)+')';
   group.prepend(pill);
   play(pill,[{transform:pose(1)},{transform:pose(-over),offset:.48},
     {transform:pose(over*.32),offset:.73},{transform:'none'}],460,0,()=>pill.remove());
   pulse(glyph(node),.18,0,-6);
 }
 function page(){
   if(!gain||eco)return;
   enter(select('.heading h1'),0,9,.012);
   const blocks=all('#page>.hero,#page>.card,#page>.filters,#page>.btn,.stats>.card,.topic,#daily,.notes-grid>.note,#results>.card,.flash-wrap>.panel-top');
   blocks.slice(0,12).forEach((node,i)=>enter(node,Math.min(130,20+i*19),14,node.matches('.line-list,.padded,.preferences')?0:.025));
 }
 function feedback(scope){
   if(!gain)return;
   all('.choice.right,.choice.wrong',scope).forEach(row=>{
     pulse(row,.018,-2);
     pulse(select('svg',row),.32,0,-9);
   });
   enter(select('.explanation',scope),20,12);
 }
 function dialog(modal,fresh,previous){
   if(!gain)return;
   if(fresh)enter(modal,0,24,.075);
   else if(select('.explanation',modal))feedback(modal);
   else if(select(':scope > .benchmark',modal))enter(select(':scope > .benchmark',modal));
   else {
     const prompt=select('.turn-prompt,.prompt',modal);
     if(!prompt)enter(select(':scope > :nth-child(2)',modal));
     else if(previous!==prompt.textContent)enter(prompt,0,10,.016);
   }
   if(!eco){
     const step=select('.turn-track .here i,progress',modal);
     if(step)play(step,[{transform:'scale(.78,.82)'},{transform:'scale(1.015,1.28)',offset:.5},{transform:'none'}]);
   }
 }
 function after(button,start){
   const {do:action,v}=button.dataset;
   if(!gain&&!start)return;
   const scope=select('dialog[open]')||document;
   if(action==='answer')feedback(select('#daily'));
   else if(action==='menu')pulse(select('body.open .mobile-close,body:not(.open) .side-toggle'),.12,-1,-6);
   else if(action==='theme')pulse(select('[data-do=theme] svg'),.3,0,26);
   else if(action==='remove')enter(select('.notes-grid .note,.line-list .row,.empty,.hint'));
   else if(['mode','format','setting','switch','save','pauseDrill'].includes(action)){
     const current=select('[data-do="'+action+'"][data-v="'+CSS.escape(v||'')+'"]',scope);
     if(start&&current){
       current.focus({preventScroll:true});
       glide(current,start);
     }else if(current)respond(current,true);
   }else if(button.isConnected&&button.matches('button'))respond(button,true);
 }
 function changed(input){
   if(!gain)return;
   if(input.dataset.plan)pulse(select('[data-plan="'+input.dataset.plan+'"]'),.24,0,-8);
   else if(input.type==='checkbox')pulse(input,.24,0,-8);
   else if(input.dataset.color)pulse(select('[data-color="'+input.dataset.color+'"]')?.parentElement,.06);
   else if(input.matches('.select-field')){
     pulse(document.getElementById(input.id),.025,-1);
     if(!eco&&input.matches('#topicFilter,#statusFilter'))enter(select('#results .card'),0,10,0);
   }
 }
 return {configure,nav,measure,page,dialog,after,changed,enter};
})();
