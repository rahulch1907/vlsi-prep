'use strict';
// Discrete engineering interviews. Every admissible edit is evaluated against
// two explicit synthetic constraints. No foundry rules or vendor executables.
const signoffRounds=(()=>{
 const ink={M1:'#6baeff',M2:'#bd9bff',VIA:'#ffd47c',GATE:'#ff928a',ACTIVE:'#5be0b5',WELL:'#66daea',WARN:'#ff638a'};
 const rect=(l,x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke="'+ink[l]+'" stroke-width="2" fill="'+ink[l]+'" fill-opacity=".26" rx="1"/>';
 const label=(x,y,s,c='#f5f7ff')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-family="Inter,sans-serif" font-size="15" stroke="#0b1221" paint-order="stroke" stroke-width="4" font-weight="600">'+s+'</text>';
 const path=(d,c='#d9e6ff')=>'<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="1.6"/>';
 const dim=(x,X,y,v)=>path('M'+x+' '+y+'H'+X+'m0 -6v12M'+x+' '+(y-6)+'v12')+label((x+X)/2,y-10,v);
 const cut=(x,y,w)=>rect('VIA',x,y,w,w)+path('M'+x+' '+y+'l'+w+' '+w+'m0 -'+w+'l-'+w+' '+w,ink.VIA);
 const array=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const cases=[];
 function add(area,title,edit,units,lo,hi,fn){
  const family=cases.length/4;
  for(let v=0;v<4;v++){
   const spec=fn(v),values=[];
   for(let x=lo;x<=hi;x++)if(spec.test(x).every(a=>a[1]))values.push(x);
   const low=values[0],high=values.at(-1);
   if(!values.length||low<=lo||high>=hi)throw Error('Bad limits for '+title+' '+v);
   const start=[low-Math.min(low-lo,2+v),low,high+Math.min(hi-high,3+v),high][(family+v)%4];
   const best=values.reduce((a,b)=>Math.abs(a-start)<=Math.abs(b-start)?a:b);
   cases.push({...spec,area,title,edit,units,lo,hi,start,low,high,best,id:'eco'+family+'-'+v,version:v+1});
  }
 }
 const verdict=(name,value,ok)=>[name+' · '+value,ok];
 function tracks(x,total,left,right){
  const w=360*x/total;
  return rect('M1',60,70,w,105)+rect('M2',420,32,34,183)+label(60+w/2,126,'M1')+label(437,127,'M2')+dim(60,60+w,54,left)+dim(60+w,420,198,right);
 }
 function landing(x,total,size,left,right){
  const a=360*x/(total+size),w=360*size/(total+size);
  return rect('M1',60,43,360,150)+rect('M2',53+a,10,w+14,216)+cut(60+a,116-w/2,w)+dim(60,60+a,123,left)+dim(60+a+w,420,123,right)+label(240,217,'VIA · '+size+' nm',ink.VIA);
 }
 function mos(n,w=25,total=0){
  const gap=330/n;
  return rect('ACTIVE',48,78,384,84)+array(n,i=>rect('GATE',75+gap*(i+.5)-w/2,37,w,167))+
  label(240,23,n+' crossing'+(n===1?'':'s'),ink.GATE)+label(240,226,total||'Active diffusion',ink.ACTIVE);
 }
 function ladder(n,bottom='Return',heading='Supply'){
  const gap=340/n;
  return rect('M1',40,44,400,48)+rect('M1',40,155,400,48)+array(n,i=>{const x=70+gap*(i+.5);return rect('M2',x-17,49,34,149)+cut(x-9,60,18)+cut(x-9,169,18)})+
   label(240,29,heading)+label(240,224,bottom);
 }
 function bus(x,caption){
  return rect('M1',45,95,390,48)+array(x,i=>{const X=60+360*(i+.5)/x;return rect('M2',X-13,54,26,137)+cut(X-8,111,16)})+label(240,32,caption)+label(240,220,x+' taps');
 }
 function width(x,scale,cap){
  const h=x*scale;return rect('M1',41,125-h/2,394,h)+label(230,130,cap)+path('M30 '+(125-h/2)+'v'+h+'m-6 0h12M24 '+(125-h/2)+'h12')+label(240,26,'Route width · '+x+' nm',ink.M1);
 }
 function guard(x,total){
  return rect('WELL',45,43,390,151)+rect('ACTIVE',45+390*x/(total+30),76,390*30/(total+30),85)+
  dim(45,45+390*x/(total+30),124,x)+dim(45+390*(x+30)/(total+30),435,124,total-x)+label(240,25,'NWELL',ink.WELL)+label(240,220,'Active island',ink.ACTIVE);
 }
 const under=(name,x,n)=>verdict(name,x+' ≥ '+n,x>=n);
 const over=(name,x,n)=>verdict(name,x+' ≤ '+n,x<=n);
 const eq=(name,x,n)=>verdict(name,x+' = '+n,x===n);
 const pair=(what,rule,test,draw,logic,ask,answer)=>({what,rule,test,draw,logic,ask,answer});
 add('DRC','Via landing window','Left enclosure','nm',5,55,v=>{
  const total=60+v*2,l=16+v*2,r=22+v;
  return pair('Keep a cut inside the landing pad.','The two margins sum to '+total+' nm. Keep at least '+l+' nm on the left and '+r+' nm on the right.',
   x=>[under('Left margin',x,l),under('Right margin',total-x,r)],x=>landing(x,total,24,x,total-x),
   'Subtract the required right margin from the available slack to get the largest left margin. Moving the cut trades one side for the other.',
   'What if only the pad can move?','Move the pad opposite to the cut displacement. Check neighboring metal spacing and the upper landing too.');
 });
 add('DRC','Spacing after a width fix','Wire width','nm',12,62,v=>{
  const total=72+3*v,min=24+2*v,gap=26+v;
  return pair('Widen a narrow wire without hitting its neighbor.','M1 width plus clearance is '+total+' nm. Width must be at least '+min+' nm. Keep '+gap+' nm or more from M2 in this fixture.',
   x=>[under('Wire width',x,min),under('Clearance',total-x,gap)],x=>tracks(x,total,x,total-x),
   'Both width and residual clearance must pass on the same edit. An unlimited width fix can create a second violation.',
   'How do you check the neighbor was stationary?','Overlay the pre-edit and post-edit M2 geometry. Its XOR should be empty.');
 });
 add('DRC','Minimum area and keepout','Island length','nm',10,60,v=>{
  const h=20+2*v,area=h*(22+v)+1,keep=17+v;
  return pair('Repair an isolated rectangular island.','Height is '+h+' nm. Area must reach '+area+' nm². The end gap to M2 must be at least '+keep+' nm. Length plus gap is 65 nm.',
   x=>[under('Area in nm²',x*h,area),under('End gap',65-x,keep)],x=>tracks(x,65,x,65-x)+label(207,22,'Height '+h+' nm'),
   'Divide area by fixed height and round up to the next allowed grid position. Then enforce the keepout.',
   'How would a slot change the lower bound?','Subtract its removed area from the gross area. Also check that the remaining polygon stays connected.');
 });
 add('DRC','Window fill budget','Covered width','nm',20,80,v=>{
  const a=34+v*3,b=62+v;
  return pair('Balance minimum density against overfill.','The window is 100 nm wide. Fill covers the full height. Allowed density is '+a+'% through '+b+'% inclusive.',
   x=>[under('Density %',x,a),over('Density %',x,b)],x=>rect('WELL',40,39,400,154)+rect('M1',40,39,4*x,154)+dim(40,40+4*x,122,x)+dim(40,440,222,'100 nm'),
   'The common height cancels in the density ratio. Include only covered area inside the window.',
   'Can you approve the entire block now?','Check adjacent sliding windows. Fill near a boundary may change several ratios.');
 });
 add('DRC','Well boundary','Left well margin','nm',8,58,v=>{
  const total=64+v*2,min=21+v;
  return pair('Recenter ACTIVE inside NWELL.','Horizontal margins sum to '+total+' nm. Each must be at least '+min+' nm. Vertical margins already pass.',
   x=>[under('Left',x,min),under('Right',total-x,min)],x=>guard(x,total),
   'Use the smaller of the two margins. The well outline stays fixed.',
   'Why check a missing well separately?','Without a containing well there may be no pair of edges to measure. Test complete containment too.');
 });
 add('DRC','Contact redundancy','Parallel contacts','cuts',1,9,v=>{
  const need=3+v,space=110+15*v;
  return pair('Fit enough cuts in one row.','At least '+need+' contacts. Each cut is 12 nm wide and each internal gap is 8 nm. The usable span is '+space+' nm.',
   x=>[under('Contacts',x,need),over('Used span',20*x-8,space)],
   x=>rect('M1',38,64,space*2.2,112)+array(x,j=>cut(38+44*j,103,26.4))+dim(38,38+space*2.2,47,space+' nm')+dim(38,38+(20*x-8)*2.2,204,'Cut array'),
   'Count one fewer gap than cuts. Add outer enclosure only if the span has not already excluded it.',
   'Can a second row fix a long array?','Only if the vertical enclosure, row spacing and redundancy rule allow the new topology.');
 });
 add('LVS','Parallel finger reduction','Finger count','fingers',1,8,v=>{
  const target=3+v,w=2+v;
  return pair('Match the reference width after parallel merge.','All terminals, models and lengths match. Each finger is '+w+' µm wide. The reference requires '+w*target+' µm and no more than 7 fingers.',
   x=>[eq('Merged width in µm',x*w,w*target),over('Finger cap',x,7)],x=>mos(x,19,'Each finger · '+w+' µm'),
   'Only parallel devices with matching terminals merge here. Sum the individual widths and compare to the reference.',
   'What if one gate is disconnected?','Partition by gate net before merging. Inspect that finger separately as a connectivity mismatch.');
 });
 add('LVS','Reach the intended landing','Cut offset','nm',0,90,v=>{
  const a=19+v*5,b=a+32;
  return pair('Connect the source wire to node OUT.','The cut spans 10 nm. Its left coordinate must place the entire cut in the OUT window from '+a+' to '+b+' nm. M1 runs underneath.',
   x=>[under('Near edge',x,a),over('Far edge',x+10,b)],x=>rect('M1',40,88,400,64)+rect('M2',40+a*4,34,(b-a)*4,170)+cut(40+x*4,100,40)+label(40+(a+b)*2,24,'OUT')+dim(40,40+4*x,184,'x = '+x),
   'Check both cut edges against the target region. Full containment defines a connection in this synthetic extractor.',
   'Would a layout viewer showing an overlap settle the mismatch?','Inspect the imported purpose and the extracted terminal group. A visible feature may have the wrong layer mapping.');
 });
 add('LVS','Resistor ladder topology','Series sections','sections',1,8,v=>{
  const n=2+v,R=20+10*v;
  return pair('Restore the intended series chain between P and Q.','The source contains '+n+' equal '+R+' Ω sections. Preserve the internal node count and the total resistance. No bypass paths.',
   x=>[eq('Internal nodes',x-1,n-1),eq('Series Ω',x*R,n*R)],
   x=>array(x,i=>{let w=380/x,X=50+w*i;return path('M'+X+' 120h'+w)+rect('M1',X+8,103,w-16,34)+label(X+w/2,90,'R'+(i+1))})+label(30,125,'P')+label(451,125,'Q')+label(240,180,'Each section · '+R+' Ω'),
   'A series chain of n sections has n − 1 internal nodes. Resistance matching alone does not prove the topology.',
   'What changes if an internal node has a tap?','It is observable. Preserve it and check its fanout before applying any series reduction.');
 });
 add('LVS','Mirrored pin order','Physical slot','index',1,8,v=>{
  const src=2+v;
  return pair('Attach the parent bus to the intended child port.','The child has eight pins numbered 1–8 before mirroring. Physical slot k maps to pin 9 − k. Connect child pin '+src+'. Slot 1 is reserved.',
   x=>[eq('Child pin',9-x,src),under('Usable slot',x,2)],x=>array(8,i=>rect('M2',48+i*49,76,39,78)+label(67+i*49,59,i+1))+cut(53+(x-1)*49,100,28)+label(240,204,'Physical slots · left to right'),
   'Invert the placement transform before looking up the logical port. Keep physical slot numbers distinct from pin names.',
   'What if flat LVS passes?','Compare the hierarchical port map and instance orientation with the flat terminal trace.');
 });
 add('LVS','Parallel branch mismatch','Branches','branches',1,8,v=>{
  const n=3+v,r=n*30;
  return pair('Match a parallel resistor bank.','All branches connect between IN and OUT. Each is '+r+' Ω. Match 30 Ω in parallel and preserve '+n+' individual paths.',
   x=>[eq('Branches',x,n),eq('Equivalent Ω',+(r/x).toFixed(3),30)],x=>ladder(x,'OUT','IN · '+r+' Ω per branch'),
   'For equal parallel branches divide the branch resistance by the count. Retain explicit path checks before reduction.',
   'What if one branch has an open contact?','Count conducting paths from the two terminals. A drawn body without a contact cannot contribute.');
 });
 add('LVS','Target bus fanout','Connected taps','taps',1,9,v=>{
  const required=3+v;
  return pair('Restore the intended loads on a routed bus.','Pins 1 through '+required+' are loads. Any pins above '+required+' belong to a different net. Taps are installed in order.',
   x=>[under('Required loads',x,required),over('Last safe pin',x,required)],x=>bus(x,'BUS · sequential connections'),
   'Missing a required tap creates an open. Extending into the next net creates a short. Count pins and verify their names.',
   'Could equal fanout hide a swap?','Yes. Match each terminal identifier against its intended destination.');
 });
 add('ERC','Current sharing','Live branches','branches',1,9,v=>{
  const load=14+4*v,cap=5+v;
  return pair('Carry the supply load without exceeding the branch budget.','Assume ideal equal sharing. Total load is '+load+' mA. Each branch supports 5 mA. At most '+cap+' paths fit.',
   x=>[under('Capacity in mA',5*x,load),over('Branch count',x,cap)],x=>ladder(x,'Load · '+load+' mA','Supply'),
   'Round the required path count up. Check that all counted branches are actually connected.',
   'When would ideal sharing be optimistic?','Differences in contact and routing resistance can concentrate current. Inspect branch currents separately.');
 });
 add('ERC','Voltage drop budget','Wire width','nm',10,80,v=>{
  const budget=20+v*2,k=620+v*100,cap=56+v;
  return pair('Meet a rail drop limit within a fixed corridor.','Use drop = '+k+' / width in mV. Maximum '+budget+' mV. Width may not exceed '+cap+' nm.',
   x=>[verdict('Drop',k+' / '+x+' ≤ '+budget,k<=x*budget),over('Corridor',x,cap)],x=>width(x,1.9,'Load →'),
   'Compare the unrounded drop against the limit, then round the required width up to the integer grid.',
   'What if the measured supply is still low?','Check upstream series drops and the current assumed by this local model.');
 });
 add('ERC','Driver load','Receivers','loads',1,10,v=>{
  const cap=12+v*3,n=2+v;
  return pair('Size a fanout group.','The enable net must reach at least '+n+' loads. Each adds 3 fF and fixed routing contributes 1 fF. Driver budget is '+cap+' fF.',
   x=>[under('Loads',x,n),over('Total fF',1+x*3,cap)],x=>bus(x,'Enable · 1 fF route'),
   'Remove wire capacitance from the budget before dividing by per-pin capacitance. Round the maximum load count down.',
   'Can resizing the driver alone fix a missing load?','Drive strength does not connect a missing receiver. Verify the intended terminal list before timing.');
 });
 add('ERC','High-voltage boundary','Isolation gap','nm',5,62,v=>{
  const gap=22+v*3,min=18+v;
  return pair('Move the domain boundary while preserving supply width.','Keep at least '+gap+' nm between the two domains. The high-voltage conductor needs '+min+' nm of width. Width and gap sum to 72 nm.',
   x=>[under('Isolation gap',x,gap),under('HV width',72-x,min)],x=>tracks(72-x,72,72-x,x)+label(166,24,'High-voltage route'),
   'Voltage class comes from the supplied net intent. The geometry alone cannot determine the isolation requirement.',
   'What if the low domain is powered down?','Evaluate that state separately and trace possible back-power paths through the interface.');
 });
 add('ERC','Series device stress','Stack size','devices',1,9,v=>{
  const peak=32+v*8,n=5+v;
  return pair('Respect the voltage budget on a protected stack.','For this exercise assume ideal equal division of '+peak+' V. Maximum 11 V per element. At most '+n+' elements fit.',
   x=>[under('Stack rating in V',x*11,peak),over('Device count',x,n)],
   x=>path('M32 120H448')+array(x,i=>rect('GATE',44+i*(392/x),96,392/x-5,48))+label(240,62,'Series stack · '+peak+' V')+label(240,183,'Equal division assumed'),
   'Use ceiling division for the minimum count. The fixture assumes equal static stress only.',
   'What proof is still missing for transient operation?','Check individual terminal voltages across startup, shutdown and transient cases. Equal sharing is an assumption.');
 });
 add('ERC','Well tie coverage','Tap coordinate','nm',2,88,v=>{
  const R=55+v*3;
  return pair('Protect both ends of a well strip with one tap.','The strip runs from 0 to 90 nm. Each end must be within '+R+' nm of the tap center.',
   x=>[over('Distance to left end',x,R),over('Distance to right end',90-x,R)],x=>rect('WELL',60,67,360,106)+cut(48+4*x,108,24)+dim(60,60+4*x,53,x)+dim(60+4*x,420,197,90-x),
   'Use the larger of the two distances. Moving a tap closer to one endpoint makes the opposite endpoint worse.',
   'Is this enough for disconnected islands?','A nearby tap on a different isolated well does not establish a conductive tie. Check connectivity per island.');
 });
 add('Extraction','Folded gate width','Finger count','fingers',1,8,v=>{
  const n=2+v,w=3+v;
  return pair('Recover the declared transistor size.','Each crossing contributes '+w+' µm effective width. The required width is '+w*n+' µm. At most 6 crossings are allowed.',
   x=>[eq('Effective µm',x*w,n*w),over('Finger limit',x,6)],x=>mos(x,18,w+' µm per finger'),
   'Count full gate crossings and multiply by the per-finger width. Do not apply the multiplicity twice.',
   'What if the reported width is already total?','Check the extraction convention and the generated instance record before multiplying by finger count.');
 });
 add('Extraction','Resistor body','Body length','nm',10,70,v=>{
  const n=28+v*7;
  return pair('Recover resistance after contact exclusion.','The body is 10 nm wide with 20 Ω per square. Terminal effects add 4 Ω. The target is '+(n*2+4)+' Ω with ±6 Ω tolerance.',
   x=>[under('Total Ω',2*x+4,2*n-2),over('Total Ω',2*x+4,2*n+10)],
   x=>rect('ACTIVE',50,92,5*x,50)+cut(26,105,24)+cut(50+x*5,105,24)+dim(50,50+x*5,79,x+' nm')+label(220,184,'Width · 10 nm'),
   'Compute sheet resistance times body length divided by width. Add the two terminal contributions once.',
   'Why inspect the recognized body first?','If the measurement includes contact regions the inferred square count changes even with the right sheet resistance.');
 });
 add('Extraction','Capacitor overlap','Overlap length','µm',1,20,v=>{
  const c=28+v*6;
  return pair('Restore a capacitor plate overlap.','Overlap width is 2 µm. Use 2 fF/µm² plus 1 fF fixed fringe. Allowed capacitance is '+c+'–'+(c+10)+' fF.',
   x=>[under('Total fF',4*x+1,c),over('Total fF',4*x+1,c+10)],x=>rect('M1',40,96,400,78)+rect('M2',40,36,20*x,98)+dim(40,40+20*x,201,x+' µm')+label(240,21,'Plate width · 2 µm'),
   'Only the shared area contributes to the area term. Keep the specified fixed fringe contribution separate.',
   'Could a single area fit establish the fringe coefficient?','Use structures with different area and perimeter ratios. A single geometry cannot separate both contributions.');
 });
 add('Extraction','Interconnect RC','Route width','nm',10,80,v=>{
  const R=50+v*6,C=55+v*4;
  return pair('Trade resistance against ground capacitance.','Use R = 1500 / width Ω and C = width + 9 fF. Maximum R is '+R+' Ω. Maximum C is '+C+' fF.',
   x=>[verdict('R in Ω','1500 / '+x+' ≤ '+R,1500<=R*x),over('C in fF',x+9,C)],x=>width(x,1.9,'Signal →'),
   'Widening decreases resistance and increases capacitance in this model. Intersect the two independent width intervals.',
   'Does this predict the loaded delay?','No. Include driver impedance, distributed parasitics and receiver capacitance in the timing model.');
 });
 add('Extraction','Shared diffusion','Gate crossings','gates',1,9,v=>{
  const n=3+v;
  return pair('Match the raw diffusion region count.','One continuous active strip is split by full gate crossings. Expect '+(n+1)+' diffusion regions and '+n+' raw gate devices before reduction.',
   x=>[eq('Diffusion regions',x+1,n+1),eq('Raw devices',x,n)],x=>mos(x,17,'One continuous active strip'),
   'Each new full crossing creates one additional geometric region. These regions may be electrically strapped together later.',
   'What if two adjacent fingers share a terminal?','Keep the raw geometric region count separate from the number of unique electrical nets.');
 });
 add('Extraction','Model marker enclosure','Left marker margin','nm',5,65,v=>{
  const total=68+v*2,min=18+v*3;
  return pair('Make an option marker cover the full active island.','The model requires at least '+min+' nm of marker overhang on each side. The combined horizontal overhang is '+total+' nm.',
   x=>[under('Left',x,min),under('Right',total-x,min)],x=>guard(x,total).replace('NWELL','Model marker'),
   'A small overlap can select the wrong variant. Confirm both edge margins and verify the emitted model name.',
   'Which negative control distinguishes overlap from enclosure?','Move the marker until it clips one side of ACTIVE but still overlaps most of it. The special model must disappear.');
 });
 return cases.map((_,i)=>cases[(i%24)*4+Math.floor(i/24)]);
})();
