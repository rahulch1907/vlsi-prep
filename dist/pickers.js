// One floating menu for all filters, including dialogs. Keep a normal change event for each form.
function selectBox(id,items,selected,label){
 const list=items.map(([key,title])=>[String(key),String(title)]),v=list.find(([key])=>key===String(selected))||list[0]||['','No choices'];
 return '<button class="select-field" type="button" id="'+html(id)+'" aria-label="'+html(label)+'" aria-description="'+html(v[1])+'" value="'+html(v[0])+'" data-list="'+html(JSON.stringify(list))+'" aria-expanded="false" aria-haspopup="listbox" '+(list.length?'':'disabled')+'><span>'+html(v[1])+'</span>'+icon('down',17)+'</button>';
}
function dateField(){
 return '<button type="button" id="planDate" class="select-field" aria-description="'+displayDay(dayKey())+'" value="'+dayKey()+'" aria-haspopup="dialog" aria-expanded="false" aria-label="Practice date"><span>'+displayDay(dayKey())+'</span>'+icon('calendar',18)+'</button>';
}
const floatingMenu=(()=>{
 let source=null,fly=null,options=[],filteredItems=[],current=-1,month,customActions=null;
 const icons=['layers','book','terminal','shield','bolt','case','atom','grid','calendar','chart'],tones=['purple','blue','mint','orange','pink','cyan','jade','yellow','rose','periwinkle'];
 function close(focus=false){
  if(!source)return;
  const before=source;
  before.setAttribute('aria-expanded','false');before.removeAttribute('aria-controls');
  fly.remove();fly=null;source=null;customActions=null;
  if(focus&&before.isConnected)before.focus({preventScroll:true});
 }
 function locate(){
  if(!source?.isConnected){close();return}
  const box=source.getBoundingClientRect(),space=window.visualViewport,top=space?.offsetTop||0,bottom=top+(space?.height||window.innerHeight);
  const above=box.top-top-14,below=bottom-box.bottom-14;
  const up=below<Math.min(360,fly.scrollHeight+12)&&above>below;
  const width=Math.min(innerWidth-24,Math.max(box.width,(source.id==='planDate'||source.dataset.date85)?324:300));
  fly.style.width=width+'px';
  fly.style.left=Math.max(12,Math.min(box.left,innerWidth-width-12))+'px';
  fly.style.maxHeight=Math.min(408,Math.max(up?above:below,150),bottom-top-24)+'px';
  fly.style.top=Math.max(top+9,Math.min(bottom-fly.offsetHeight-9,up?box.top-fly.offsetHeight-7:box.bottom+7))+'px';
  fly.style.transformOrigin=up?'bottom':'top';
 }
 function commit(value,title){
  const target=source;
  target.value=value;target.setAttribute('aria-description',title);target.querySelector('span').textContent=title;
  close(true);target.dispatchEvent(new Event('change',{bubbles:true}));
 }
 function highlight(i,scroll=true){
  const list=fly.querySelector('.pick-scroll');
  const before=list.querySelector('.pick-active');
  before?.classList.remove('pick-active');
  current=i;const hit=list.children[i];
  if(!hit||!filteredItems.length){(fly.querySelector('input')||list).removeAttribute('aria-activedescendant');return}
  hit.classList.add('pick-active');
  const input=fly.querySelector('input')||list;input.setAttribute('aria-activedescendant',hit.id);
  if(scroll){
   const y=hit.offsetTop;
   if(y<list.scrollTop)list.scrollTop=y;
   if(y+hit.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=y+hit.offsetHeight-list.clientHeight;
  }
 }
 function draw(q=''){
  const terms=q.toLowerCase().trim().split(/\s+/);
  filteredItems=options.filter(x=>terms.every(w=>x[1].toLowerCase().includes(w)));
  const list=fly.querySelector('.pick-scroll');
  list.innerHTML=filteredItems.map(([v,s,k],i)=>{
    const active=source.value===v;
    return '<div id="pickLine'+i+'" data-pick="'+i+'" role="option" aria-selected="'+active+'" class="pick-line">'+tile(icons[k%icons.length],tones[k%tones.length],16)+'<span>'+html(s)+'</span>'+(active?icon('check',18):'')+'</div>';
  }).join('')||'<p class="no-match">No matching options</p>';
  list.scrollTop=0;
  const count=fly.querySelector('small');if(count)count.textContent=filteredItems.length;
  locate();highlight(Math.max(0,filteredItems.findIndex(([v])=>source.value===v)));
 }
 function choose(i){
  const item=filteredItems[i];if(!item)return;
  if(customActions){const fn=customActions[item[0]];close(true);fn();return}
  commit(item[0],item[1]);
 }
 function calendar(){
  const y=month.getFullYear(),m=month.getMonth(),start=new Date(y,m,1),n=new Date(y,m+1,0).getDate(),now=dayKey();
  fly.innerHTML='<div class="date-head"><button type="button" data-month="-1" aria-label="Previous month" '+(new Date(y,m,1)<=new Date(now.slice(0,7)+'-01T00:00:00')?'disabled':'')+'>'+icon('right',17)+'</button><b>'+month.toLocaleString('en-US',{month:'long',year:'numeric'})+'</b><button type="button" aria-label="Next month" data-month="1">'+icon('right',17)+'</button></div>'+
  '<div class="date-days">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<span>'+x+'</span>').join('')+'<span></span>'.repeat((start.getDay()+6)%7)+Array.from({length:n},(_,i)=>{
   const value=dayKey(new Date(y,m,i+1));
   return '<button type="button" data-date="'+value+'" aria-pressed="'+(value===source.value)+'" aria-label="'+displayDay(value)+'" '+(value<now?'disabled':'')+'>'+ (i+1)+'</button>';
  }).join('')+'</div><button type="button" class="text-btn" data-date="'+now+'">Today</button>';
  locate();fly.querySelector('[aria-pressed=true], [data-date]:not(:disabled)')?.focus({preventScroll:true});
 }
 function open(target,actions=null){
  const same=source===target;close();if(same)return;
  source=target;customActions=actions;
  fly=document.createElement('div');fly.id='choiceMenu';fly.className='choice-menu';fly.setAttribute('popover','manual');
  const date=(source.id==='planDate'||source.dataset.date85);
  source.setAttribute('aria-expanded','true');source.setAttribute('aria-controls',date?'choiceMenu':'pickList');
  (source.closest('dialog')||document.body).append(fly);fly.showPopover?.();
  if(date){
   fly.setAttribute('role','dialog');fly.setAttribute('aria-label','Choose date');month=new Date(source.value.slice(0,7)+'-01T12:00:00');calendar();
  }else{
   const label=source.getAttribute('aria-label')||'Options';
   options=(actions?Object.keys(actions).map(k=>[k,k]):JSON.parse(source.dataset.list)).map(([k,s],i)=>[k,s,i]);
   const search=options.length>=7;
   fly.innerHTML=(search?'<label class="pick-search">'+icon('search',17)+'<input aria-label="Search options" role="combobox" aria-expanded="true" aria-controls="pickList" autocomplete="off" placeholder="Search options…"><small></small></label>':'')+
   '<div class="pick-scroll" role="listbox" id="pickList" aria-label="'+html(label)+'" tabindex="-1"></div>';
   const input=fly.querySelector('input');
   if(input)input.addEventListener('input',()=>draw(input.value));
   draw();(input||fly.querySelector('.pick-scroll')).focus({preventScroll:true});
  }
  if(root.dataset.motion!=='Minimal')fly.animate([{opacity:0,scale:'.96'},{opacity:1,scale:'1.012',offset:.68},{opacity:1,scale:'1'}],{duration:root.dataset.motion==='Expressive'?255:155,easing:'ease-out'});
  fly.addEventListener('pointermove',e=>{const row=e.target.closest('[data-pick]');if(row&&+row.dataset.pick!==current)highlight(+row.dataset.pick,false)});
  fly.addEventListener('click',e=>{
   const el=e.target.closest('[data-pick],[data-month],[data-date]');if(!el)return;
   if(el.dataset.month){month.setMonth(month.getMonth()+Number(el.dataset.month));calendar()}
   else if(el.dataset.date)commit(el.dataset.date,displayDay(el.dataset.date));
   else choose(+el.dataset.pick);
  });
 }
 document.addEventListener('pointerdown',e=>{if(fly&&!fly.contains(e.target)&&!source.contains(e.target))close()},true);
 document.addEventListener('click',e=>{const button=e.target.closest('.select-field');if(button)open(button)});
 document.addEventListener('focusin',e=>{if(fly&&!fly.contains(e.target)&&!source.contains(e.target))close()},true);
 document.addEventListener('keydown',e=>{
  if(!fly){
   if(e.target.matches?.('.select-field')&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();open(e.target)}
   return;
  }
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  if(e.key==='Tab'&&source.id!=='planDate'&&!source.dataset.date85){close(true);return}
  if((source.id==='planDate'||source.dataset.date85))return;
  if(['ArrowDown','ArrowUp','Enter','Home','End','PageDown','PageUp'].includes(e.key)){
   e.stopPropagation();e.preventDefault();
   if(e.key==='Enter'){choose(current);return}
   const n=filteredItems.length;if(!n)return;
   const offset={ArrowDown:1,ArrowUp:-1,PageDown:6,PageUp:-6};
   highlight(e.key==='Home'?0:e.key==='End'?n-1:Math.max(0,Math.min(n-1,current+offset[e.key])));
  }
 },true);
 window.addEventListener('resize',()=>{if(fly)locate()});
 document.addEventListener('scroll',e=>{if(fly&&!fly.contains(e.target))locate()},true);
 return {close,open};
})();
