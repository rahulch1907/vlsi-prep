'use strict';
// Synthetic interview fixtures. Coordinates are in drawing units, one unit per nm
// unless an individual diagram labels a scale. All comparisons use raw dimensions.
const pvLayouts=(()=>{
 const inks={M1:'#68afff',M2:'#b69bff',V1:'#ffcc74',POLY:'#ff8d8d',ACTIVE:'#54dfad',NWELL:'#58d7eb',CUT:'#ffd386',A:'#68afff',B:'#ff9a75'};
 const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
 const line=(x,y,X,Y)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'"/>';
 const candidates=[];
 const variants=[[0,-9,13,-2],[8,0,16,3],[-3,8,0,13],[-6,-1,-10,-4],[13,-2,-8,0]];
 // Counterfactuals reuse the measured values. The initial grade never changes.
 function counterfactual(k,h,options){
  const margins=options.map(o=>o.margin),sorted=margins.filter(Number.isFinite).sort((a,b)=>a-b);
  const unit=k===6?'nm²':k===7?'percentage points':'nm';
  let ask,reason,check;
  const min=sorted[0],max=sorted.at(-1);
  // Put a decision near the new boundary and force at least one verdict to change.
  const first=sorted.find(n=>n>=0);
  const delta=first==null?max:first+1;
  if(k===18){
   const req=h>=30?3:2,newCount=req+(min<0?-1:1);
   ask='The source netlist now calls for '+newCount+' gates. Which layouts disagree?';
   check=d=>d+req!==newCount;
   reason='Compare the same full crossings to the new finger count. Partial stripes still do not qualify.';
  }else if(k===19){
   const tolerance=sorted.find(d=>d>0)??0;
   ask='Ignore unmatched strips up to and including '+tolerance+' nm wide. Which layouts still fail?';
   check=d=>d>tolerance;
   reason='Compare the absolute width difference to the tolerance. A strip exactly at the tolerance is ignored.';
  }else if(k===13){
   const req=(h>30?3:2)+delta;
   ask='Suppose the minimum changes to '+req+' full '+(req===1?'cut':'cuts')+'. Which layouts fail?';
   check=d=>d<delta;
   reason='Only cuts fully inside the intersection contribute to the new minimum.';
  }else if(k===11||k===12){
   const shift=delta===0?1:delta;
   const movement=k===11?'Move V1 '+Math.abs(shift)+' nm to the '+(shift>0?'left':'right'):'Move net Q '+Math.abs(shift)+' nm to the '+(shift>0?'left':'right');
   ask=movement+' in every drawing. Which layouts fail now?';
   check=d=>d<shift;
   reason='The signed '+(k===11?'overlap':'gap')+' changes by '+(-shift)+' nm. Only positive values pass.';
  }else{
   const limit=k===6?h*100:k===4?h*2.5:h;
   ask=(k===16?'Change both spacing limits by '+(delta>0?'+':'')+delta+' nm.':k===7?'Change the minimum coverage to '+(limit+delta)+'%.':'Change the minimum to '+(limit+delta)+' '+unit+'.')+' Which layouts fail now?';
   check=d=>d<delta;
   reason=(k===3?'Keep the original width qualification. ':k===16?'Keep the 80 nm run qualification. ':'')+'Recheck the same measurements. Equality with a minimum still passes.';
  }
  return {ask,reason,answer:margins.flatMap((d,j)=>check(d)?[j]:[])};
 }
 function add(name,layers,base,rule,probe,explain,draw){
  const k=candidates.length/5;
  for(let i=0;i<5;i++){
   let threshold=base+[0,4,-4,2,-2][i];
   let offsets=variants[(i+((k*3)%5))%5];
   const options=offsets.map((_,j)=>{
    let shapes='',dimensions='',marker='',alt=[];
    const group=(layer,figure)=>{shapes+='<g stroke="'+inks[layer]+'" fill="'+inks[layer]+'" fill-opacity=".29" stroke-width="1.55">'+figure+'</g>'};
    function rect(layer,x,y,w,h){group(layer,box(x,y,w,h));if(['CUT','V1'].includes(layer))shapes+='<g fill="none" stroke="'+inks[layer]+'">'+line(x,y,x+w,y+h)+line(x+w,y,x,y+h)+'</g>'}
    function text(x,y,s,c='#f2f6ff'){alt.push(s);dimensions+='<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="15" stroke="#0b1221" stroke-width="4" stroke-linejoin="round" paint-order="stroke">'+s+'</text>'}
    function dim(x,y,X,Y,s){
     const hor=y===Y;
     dimensions+='<g stroke="#d0dbf6" stroke-width="1.1" fill="none">'+line(x,y,X,Y)+(hor?line(x,y-5,x,y+5)+line(X,Y-5,X,Y+5):line(x-5,y,x+5,y)+line(X-5,Y,X+5,Y))+'</g>';
     text((x+X)/2+(hor?0:(x>165?16:-16)),(y+Y)/2+(hor?-8:4),s??Math.abs(X-x+Y-y));
    }
    const mark=(x,y,w,h)=>marker+=box(x-3,y-3,w+6,h+6);
    const d=offsets[(j+k+i*3)%4],m=threshold+d;
    const [fail,why,fix,margin]=draw({rect,group,mark,text,dim,m,d,h:threshold,i,j});
    let grid='';
    for(let x=0;x<=340;x+=17)grid+=line(x,0,x,187);
    for(let y=0;y<=187;y+=17)grid+=line(0,y,340,y);
    const svg=graded=>'<svg class="die" viewBox="0 0 340 187" role="img" aria-label="'+name+' · '+alt.join(', ')+'"><g stroke="#273750" opacity=".48" stroke-width=".7">'+grid+'</g>'+shapes+dimensions+(graded&&fail?'<g stroke="#ff557c" stroke-dasharray="6 3" stroke-width="2.8" fill="#ff305e" fill-opacity=".15">'+marker+'</g>':'')+'</svg>';
    return {fail,why,margin,fix:fail?fix:'',svg};
   });
   const twist=counterfactual(k,threshold,options);
   candidates.push({twist,id:'mask-'+k+'-'+i,title:name+' · '+(i+1),layers:layers.split(' ').map(s=>[s,inks[s]]),rule:rule(threshold),probe,explain,options});
  }
 }
 const test=(m,h,what,fix)=>[m<h,what+' = '+m+' nm '+(m<h?'&lt;':'≥')+' '+h+' nm.',fix,m-h];
 add('Via enclosure','M1 V1',28,h=>'M1 must extend at least '+h+' nm beyond each vertical edge of V1. Check both horizontal margins.',
 'Would a larger pad always fix this marker?','Only if it grows on the failing side. Recheck spacing to other nets and the opposite metal level.',
 ({rect,dim,text,mark,m,h,j,i})=>{
  const x=130+j*8+i*2,l=(i+j)%2?m:48,r=l===48?m:48;
  rect('M1',x-l,47,l+r+40,105);rect('V1',x,80,40,40);
  dim(x-l,67,x,67);dim(x+40,67,x+40+r,67);text(x+20,104,'V1');text(x+20,145,'M1',inks.M1);
  mark(l<r?x-l:x+40,80,m,40);
  return test(Math.min(l,r),h,'Smaller enclosure','Extend the '+(l<r?'left':'right')+' edge by '+(h-m)+' nm.');
 });
 add('Metal spacing','M1',36,h=>'Separate the two M1 shapes by at least '+h+' nm edge to edge.',
 'How would you isolate a units error?','Draw a failing gap one grid step below the limit and a passing gap at the limit. Verify their raw coordinates in the layout database.',
 ({rect,dim,mark,m,h,j,i})=>{
  const x=120+j*10+i*2;rect('M1',28,46,x-28,98);rect('M1',x+m,60,311-x-m,73);dim(x,99,x+m,99);mark(x,60,m,73);
  return test(m,h,'Facing gap','Move the second wire right by '+(h-m)+' nm.');
 });
 add('Metal neck','M1',38,h=>'Every cross section of this connected M1 wire must be at least '+h+' nm wide. Check the central bridge.',
 'Why might two individually wide polygons fail after a merge?','A narrow joining segment can set the minimum width of the merged wire. Inspect the union at the bridge.',
 ({group,dim,mark,m,h,j})=>{
  const y=92-Math.floor(m/2),z=y+m,x=104+j*7;
  group('M1','<path d="M30 30 H'+x+' V'+y+' H225 V30 H310 V155 H225 V'+z+' H'+x+' V155 H30Z"/>');
  dim(161,y,161,z);mark(x,y,225-x,m);return test(m,h,'Neck width','Widen the bridge by '+(h-m)+' nm.');
 });
 add('Line-end exception','M1 M2',42,h=>'Only M1 ends narrower than 40 nm need '+h+' nm clearance to the M2 edge. Measure horizontally.',
 'Which control catches an inclusive width predicate?','Keep the gap illegal and sweep the end width through 39, 40 and 41 nm. Only the 39 nm end qualifies.',
 ({rect,dim,mark,m,h,i,j})=>{
  let w=[30,40,35,48][(i+j)%4];rect('M1',40,70,122,w);rect('M2',162+m,29,78,130);
  dim(70,70,70,70+w);dim(162,91,162+m,91);mark(162,70,m,w);
  return [w<40&&m<h,w+' nm end '+(w<40?'qualifies.':'is exempt.')+' Gap = '+m+' nm.','Increase end clearance by '+(h-m)+' nm.',w<40?m-h:Infinity];
 });
 add('Corner distance','M1',50,h=>'The closest corners must be at least '+(h*5/2)+' nm apart in straight-line distance. Use both offsets.',
 'Why could a projection-only check miss this?','These edges have no positive projected overlap. Use the specified corner metric and compare squared distances before rounding.',
 ({rect,dim,mark,m,h,j,i})=>{
  // Integer Pythagorean triples, drawn at 0.5 drawing units/nm.
  const n=Math.floor(m/2),x=n*1.5,y=n*2;
  rect('M1',23+5*j,20+i*3,101-5*j,42-i*3);rect('M1',124+x,62+y,183-x,48);dim(124,50,124+x,50,n*3);dim(108,62,108,62+y,n*4);
  mark(124,62,x,y);return test(n*5,h*2.5,'√('+n*3+'² + '+n*4+'²)','Increase one or both offsets until the distance reaches the limit.');
 });
 add('Internal notch','M1',32,h=>'The inward notch in this single M1 polygon must open at least '+h+' nm across.',
 'How do you distinguish a notch from pair spacing?','Check whether the facing edges belong to the same polygon and the region between them lies outside it. Use a disconnected pair as a control.',
 ({group,dim,mark,m,h,j,i})=>{
  const x=126+j*11+i*2;group('M1','<path d="M52 36 H'+x+' V113 h'+m+' V36 H284 V155 H52Z"/>');dim(x,76,x+m,76);mark(x,36,m,77);return test(m,h,'Notch opening','Widen the recess or fill it where routing allows.');
 });
 add('Minimum island area','M1',50,h=>'Each isolated rectangle needs at least '+h*100+' nm² of M1. Use the labeled width and height.',
 'Would a neighboring rectangle count toward the area?','Only if it joins the same component under the specified merge convention. An isolated neighbor cannot rescue this island.',
 ({rect,dim,mark,m,h,j,i})=>{
  const w=[80,100,120,90][j]+i*2,a=Math.round(m*100/w);rect('M1',170-w/2,65,w,a);dim(170-w/2,49,170+w/2,49);dim(154-w/2,65,154-w/2,65+a);mark(170-w/2,65,w,a);
  return [w*a<h*100,w+' × '+a+' = '+w*a+' nm².','Grow the height to at least '+Math.ceil(h*100/w)+' nm at this width.',w*a-h*100];
 });
 add('Local density','M1',42,h=>'In the outlined 200 × 100 nm window, M1 must cover at least '+h+'%. Both bars span the full height.',
 'What if fill extends beyond this window?','Clip it to the window and count union area once. Recheck neighboring windows after adding fill.',
 ({group,rect,dim,mark,m,h,j})=>{
  const a=24+4*j,b=m*2-a;group('M1','<g fill="none" stroke="#ced7f7" stroke-dasharray="4 4">'+box(70,44,200,100)+'</g>');rect('M1',80,44,a,100);rect('M1',260-b,44,b,100);dim(80,68,80+a,68);dim(260-b,68,260,68);dim(70,171,270,171);dim(55,44,55,144);mark(70,44,200,100);
  return [m<h,'('+a+' + '+b+') / 200 = '+m+'%.','Add '+((h-m)*200)+' nm² of legal fill inside the window.',m-h];
 });
 add('Gate extension','ACTIVE POLY',24,h=>'POLY must extend at least '+h+' nm past both horizontal ACTIVE edges.',
 'What would a total-length check hide?','A shifted gate can keep its total length while starving one side. Measure the two extensions independently.',
 ({rect,dim,mark,m,h,j,i})=>{
  let top=j%2?m:43,bottom=j%2?43:m;rect('ACTIVE',49,60,242,66);rect('POLY',144,60-top,44+4*j+i,66+bottom+top);dim(127,60-top,127,60);dim(212,126,212,126+bottom);mark(144,j%2?60-top:126,44+4*j+i,m);return test(Math.min(top,bottom),h,'Shorter extension','Extend the '+(j%2?'top':'bottom')+' gate end.');
 });
 add('Well containment','NWELL ACTIVE',28,h=>'The four ACTIVE edges each require '+h+' nm or more of NWELL enclosure.',
 'How do you test missing wells?','Add a separate fixture with ACTIVE completely outside NWELL. A measurement limited to intersecting pairs may never evaluate it.',
 ({rect,dim,mark,m,h,j,i})=>{
  const a=[47,49,48,50];a[j]=m;a[(j+1)%4]+=i;const [l,r,t,b]=a;rect('NWELL',104-l,69-t,132+l+r,50+t+b);rect('ACTIVE',104,69,132,50);dim(104-l,100,104,100);dim(236,100,236+r,100);dim(170,69-t,170,69);dim(170,119,170,119+b);
  mark(...[[104-l,69,l,50],[236,69,r,50],[104,69-t,132,t],[104,119,132,b]][j]);return test(Math.min(...a),h,'Minimum margin','Grow the well on the '+['left','right','top','bottom'][j]+' side.');
 });
 add('Cut pitch','V1',70,h=>'Two equal V1 cuts need a center pitch of at least '+h+' nm. The labels give cut width and edge gap.',
 'Can a gap-only rule enforce this pitch?','For a fixed cut size, yes. If cut sizes differ, include half of each facing width in the pitch.',
 ({rect,dim,mark,m,h,j,i})=>{
  let w=23+5*j+i;rect('V1',110,76,w,w);rect('V1',110+m,76,w,w);dim(110,59,110+w,59);dim(110+w,138,110+m,138);mark(110+w,76,m-w,w);
  return test(m,h,w+' + '+(m-w),'Move the second cut by '+(h-m)+' nm.');
 });
 add('Vertical connection','M1 M2 V1',24,h=>'M1 and M2 must connect through V1. Require a positive overlap on each metal. The drawing labels the signed M2 overlap along x. Zero means a touch.',
 'Why might an extracted open survive a visually correct crossing?','Metal overlap alone makes no vertical connection here. Inspect the cut purpose, both overlap regions and the connectivity definition.',
 ({rect,mark,text,d,i,j})=>{
  const w=70+i*6,x=170-w/2,over=d*2,cut=x+over-34;rect('M1',25,64,290,60);rect('M2',x,18,w,151);rect('V1',cut,77,34,34);text(82,48,'x overlap '+over);mark(cut,77,34,34);
  return [over<=0,over>0?'V1 overlaps M2 by '+over+' nm and lands on M1.':over===0?'A shared boundary has zero area.':'The cut misses M2 by '+(-over)+' nm.','Place V1 fully inside the shared metal footprint.',over-1];
 });
 add('Bridge between nets','M1',30,h=>'Net P and net Q must stay isolated on M1. Overlap or shared edge joins them. The signed gap is positive for open space.',
 'Why could this pass a basic spacing check?','The geometries may merge before spacing is measured. Check extracted connectivity against the two intended nets.',
 ({rect,text,mark,d,i})=>{
  let g=d*2;rect('M1',29,49,140,55+i*4);rect('M1',169+g,78,135-g,62);text(85,78,'Net P');text(252,114,'Net Q');text(170,32,'Gap '+g);mark(169+Math.min(0,g),78,Math.abs(g),26+i*4);
  return [g<=0,g===0?'Shared edge joins the two nets.':g<0?'The wires overlap by '+(-g)+' nm.':'There is a positive gap of '+g+' nm.','Break the bridge and restore legal separation.',g-1];
 });
 add('Redundant cuts','M1 M2 V1',30,h=>'The crossing needs at least '+(h>30?3:2)+' distinct V1 cuts wholly inside the common area. Ignore partial cuts.',
 'What can invalidate a raw cut count?','A nearby cut can belong to another landing. Assign cuts to their own overlap component before counting.',
 ({rect,mark,text,h,d,j,i})=>{
  const req=h>30?3:2,n=Math.max(0,req+(d<0?(d<-6?-2:-1):d===0?0:1)),x=82+i*3+j*7;
  rect('M1',30,44,280,100);rect('M2',x,16,135,155);
  for(let a=0;a<n;a++)rect('V1',x+30+48*(a%2),58+47*Math.floor(a/2),24,24);
  if((i+j)%2||n===0)rect('V1',x-15,85,22,22);text(53,36,'M1');text(x+115,33,'M2');mark(x,44,135,100);
  return [n<req,n+' eligible '+(n===1?'cut':'cuts')+' of '+req+' required.','Add or reposition '+(req-n)+' cut(s) within the overlap.',n-req];
 });
 add('Overlap length','M1 M2',36,h=>'M1 and M2 must overlap in x by at least '+h+' nm. Assume a separate connection check.',
 'Would a large overlap area prove the required length?','No. A tall but narrow shared region can pass an area threshold and fail this directional check.',
 ({rect,dim,mark,m,h,j,i})=>{
  let x=130+j*9+i*2;rect('M1',32,57,x+m-32,73);rect('M2',x,17,90,154);dim(x,97,x+m,97);mark(x,57,m,73);return test(m,h,'Shared length','Extend M1 into M2 by '+(h-m)+' nm.');
 });
 add('Gate to contact','ACTIVE POLY CUT',26,h=>'Each contact needs at least '+h+' nm space to the POLY gate edge. Only check contacts on ACTIVE.',
 'How would you detect a layer-purpose mistake?','Use identical shapes on the allowed contact purpose and a non-contact purpose. Only the former should generate a marker.',
 ({rect,dim,mark,m,h,j,i})=>{
  let other=42+j*5+i,a=j%2?m:other,b=j%2?other:m;rect('ACTIVE',24,53,292,86);rect('POLY',152,19,36,149);rect('CUT',124-a,83,28,28);rect('CUT',188+b,83,28,28);dim(152-a,76,152,76);dim(188,76,188+b,76);mark(a<b?152-a:188,83,m,28);return test(Math.min(a,b),h,'Nearest contact','Move the '+(a<b?'left':'right')+' contact away from the gate.');
 });
 add('Parallel run length','M1',40,h=>'When the facing run is at least 80 nm, require '+h+' nm spacing. Shorter runs need only 24 nm.',
 'What distinguishes the facing run from wire length?','Project the two facing edges onto their common axis and intersect the intervals. Unshared length cannot qualify the pair.',
 ({rect,dim,mark,m,h,j,i})=>{
  const run=[58,80,112,79][(i+j)%4],limit=run>=80?h:24;rect('M1',29+i*6,27,190-i*6,43);rect('M1',219-run,70+m,88+run,34);dim(219-run,56,219,56);dim(190,70,190,70+m);mark(219-run,70,run,m);
  return test(m,limit,run+' nm run, gap','Increase the gap to '+limit+' nm.');
 });
 add('Cell abutment','M1',38,h=>'After the two cells abut at the dashed seam, opposing M1 edges need at least '+h+' nm spacing. Labels are setbacks.',
 'Why might standalone cell runs pass?','Neither cell contains the opposing edge. Exercise the relevant orientation pairs at the parent level.',
 ({rect,group,dim,mark,text,m,h,j})=>{
  const l=12+j*3,r=m-l;group('M1','<path d="M170 12V175" stroke-dasharray="4 3" stroke="white"/>');rect('M1',25,69,145-l,69);rect('M1',170+r,52,140-r,68);dim(170-l,57,170,57);dim(170,154,170+r,154);text(80,103,'Cell A');text(254,89,'Cell B');mark(170-l,69,m,51);return test(m,h,l+' + '+r,'Increase the combined setback by '+(h-m)+' nm.');
 });
 add('Gate recognition','ACTIVE POLY',30,h=>'Expect exactly '+(h>=30?3:2)+' gates. Count a POLY stripe only if it crosses ACTIVE and extends past both horizontal edges.',
 'What would you inspect before calling it an LVS mismatch?','Highlight the derived gates, then compare terminal assignments and device reduction settings before interpreting a count difference.',
 ({rect,mark,text,h,i,j,d})=>{
  const req=h>=30?3:2,n=req+(d<0?-1:d>10?1:0);rect('ACTIVE',31,56,278,81);
  for(let a=0;a<n;a++)rect('POLY',54+a*52,19+(i*2),20+2*j,144);
  if((i+j)%2||n<req)rect('POLY',54+n*52,32,23,57);
  mark(31,56,278,81);text(170,180,'Expected '+req);
  return [n!==req,n+' full crossings for '+req+' intended gates.','Compare crossing positions against the intended fingers and correct the stripe count.',n-req];
 });
 add('Mask XOR','A B',28,h=>'Masks A and B must match after registration. Both have the same bottom-left origin and height. Flag any nonzero XOR.',
 'What would an outline along every edge suggest?','Check database units, origin, orientation and scaling before chasing isolated polygon differences.',
 ({rect,dim,mark,text,d,i,j})=>{
  const a=96+i*10+j*2,b=a+((i+j)%3===1?0:d*2);rect('A',86,53,a,82);rect('B',86,53,b,82);dim(86,41,86+a,41,'A '+a);dim(86,162,86+b,162,'B '+b);mark(86+Math.min(a,b),53,Math.abs(a-b),82);
  return [a!==b,'Unmatched strip = '+Math.abs(a-b)+' nm wide.','Align the right edges and repeat the XOR.',Math.abs(a-b)];
 });
 // Interleave topics. Use stable content IDs for saved results.
 return candidates.map((_,i)=>candidates[(i%20)*5+Math.floor(i/20)]);
})();
