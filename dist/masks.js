// Measurements and connectivity conventions are local to each interview.
function maskAssets(g){
 const {rect,text,path,via,dim,repeat}=g;
 const top=s=>text(240,22,s),bottom=s=>text(240,245,s);
 const hi='#ffd47c',lo='#6baeff',pur='#bd9bff',sea='#5be0b5';
 const min=(name,v,n)=>[name+' · '+v+' (minimum '+n+')',v>=n];
 const max=(name,v,n)=>[name+' · '+v+' (maximum '+n+')',v<=n];
 const eq=(name,v,n)=>[name+' · '+v+' (target '+n+')',v===n];
 const span=(name,v,l,h)=>[name+' · '+v+' (allowed '+l+'–'+h+')',v>=l&&v<=h];
 const point=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/>';
 return [
 {
  area:'DRC',title:'Reentrant notch',brief:'Open a deep recess in one M1 polygon without weakening its arms.',
  rule:'The 12 nm body has a centered notch. Keep each arm at least 3.5 nm wide. The opening must be at least 4 nm wide and the depth cannot exceed twice the opening.',
  knobs:[['Opening','nm',1,8,2],['Depth','nm',2,12,11]],
  checks:(x,y)=>[min('Opening in nm',x,4),min('Each arm in nm',(12-x)/2,3.5),max('Notch depth in nm',y,2*x)],
  draw:(x,y)=>{
   const l=240-13*x,r=240+13*x,b=60+11*y;
   return '<path d="M84 60H'+l+'V'+b+'H'+r+'V60H396V218H84Z" stroke="'+lo+'" stroke-width="2" fill="'+lo+'" fill-opacity=".24"/>'+
    dim(l,r,42,x+' nm')+text(240,74+5*y,y+' nm',hi)+text((l+84)/2,159,'M1')+text((r+396)/2,159,'M1')+bottom('Body width · 12 nm');
  },
  why:'The arm limit caps the opening at 5 nm. That limits the depth to 10 nm. Compare a shallower cut against widening to that limit.',
  ask:'Why could spacing between separate polygons miss this error?',
  answer:'These facing edges belong to the same connected island. Verify an internal notch case as well as an external gap.'
 },
 {
  area:'DRC',title:'Parallel run threshold',brief:'Route two M1 tracks through a corridor beside a fixed obstruction.',
  rule:'Keep at least 4 nm of parallel run. Below 7 nm of run, the side gap must be at least 3 nm. At 7 nm or longer it must be at least 6 nm. The obstruction limits the gap to 4 nm.',
  knobs:[['Parallel run','nm',2,10,8],['Side gap','nm',1,7,2]],
  checks:(x,y)=>[min('Parallel run in nm',x,4),min('Required gap in nm',y,x>=7?6:3),max('Corridor gap in nm',y,4)],
  draw:(x,y)=>rect('M1',39,54,277,34)+rect('M1',316-23*x,88+12*y,23*x+124,32)+rect('WARN',355,168,90,41)+
   dim(316-23*x,316,40,x+' nm')+text(214,77,'M1')+text(302,110+12*y,'M1')+
   text(392,195,'Block')+text(57,152,y+' nm gap')+bottom('Overlap measured along the tracks'),
  why:'A gap of 6 nm collides with the block. Shorten the common run below the breakpoint, then apply the shorter-run spacing.',
  ask:'Which two test shapes would expose a strict versus inclusive comparison?',
  answer:'At a 4 nm gap, compare runs of 6 and 7 nm. The first must clear and the second must fail.'
 },
 {
  area:'DRC',title:'Cut lattice phase',brief:'Correct the starting location and repeated step of a misaligned via generator.',
  rule:'Four cut centers lie at origin + i × pitch, with i from 0 through 3. Every center must be a multiple of 3 nm and lie in the closed interval 3–27 nm.',
  knobs:[['Origin','nm',1,9,2],['Pitch','nm',4,9,7]],
  checks:(x,y)=>[span('First center in nm',x,3,27),max('Last center in nm',x+3*y,27),eq('Off-grid centers',[0,1,2,3].filter(i=>(x+i*y)%3!==0).length,0)],
  draw:(x,y)=>top('Permitted cut centers · 3 to 27 nm')+rect('M1',42,79,398,96)+
   repeat(13,i=>path('M'+(42+33*i)+' 62V192',i>0&&i<10?sea:'#495c72')+text(42+33*i,214,String(i*3)))+
   repeat(4,i=>via(32+11*(x+i*y),117,20))+bottom('Grid pitch · 3 nm'),
  why:'The difference between two successive legal centers is also a multiple of 3. Constrain pitch and origin independently, then check the final coordinate.',
  ask:'How could a clean master instance produce off-grid cuts at top level?',
  answer:'A placement translation can change grid phase. Inspect transformed coordinates in the exported top cell.'
 },
 {
  area:'DRC',title:'End-of-line search window',brief:'Move the corner of a second M1 shape out of the search window in front of a fixed wire tip.',
  rule:'Measure the forward gap from the tip to the next left edge and the offset down from the lower tip corner. The gap must be at least 3 nm. If the offset is below 4 nm, the minimum gap rises to 8 nm. The routing channel caps the gap at 6 nm and the sum of gap and offset at 9 nm.',
  knobs:[['Forward gap','nm',1,9,2],['Corner offset','nm',0,7,1]],
  checks:(x,y)=>[min('Forward gap in nm',x,y<4?8:3),max('Channel gap in nm',x,6),max('Combined move in nm',x+y,9)],
  draw:(x,y)=>{
   const X=168+23*x,Y=106+12*y;
   return rect('M1',32,63,136,43)+text(100,90,'Fixed tip')+
    '<path d="M168 63H352V154H168Z" stroke="'+hi+'" stroke-dasharray="6 4" fill="'+hi+'" fill-opacity=".06"/>'+
    rect('M1',X,Y,446-X,33)+path('M'+X+' 52V'+Y,lo)+dim(168,X,43,x+' nm')+
    path('M368 106H460M453 106V'+Y+'m-7 0h14')+point(X,Y,hi)+
    text(99,152,'Offset · '+y+' nm')+bottom('Gold window · 8 nm forward, 4 nm below tip');
  },
  why:'The 8 nm end rule cannot fit the 6 nm channel. Move the corner to at least 4 nm of offset to leave the search window, then check both gap limits and the combined budget.',
  ask:'How would you catch an inclusive boundary in a deck intended to use a strict offset comparison?',
  answer:'Keep a 3 nm gap and compare offsets of 3 and 4 nm. Only the first corner should trigger the extended spacing check.'
 },
 {
  area:'DRC',title:'Staggered cut centers',brief:'Separate two diagonal cuts inside a pad with limited movement.',
  rule:'The center distance must reach 5 nm using the Euclidean metric. Enclosure limits the horizontal and vertical offsets to 4 nm each. Both offsets are positive.',
  knobs:[['Horizontal offset','nm',1,6,1],['Vertical offset','nm',1,6,2]],
  checks:(x,y)=>[min('Squared center distance in nm²',x*x+y*y,25),max('Horizontal offset in nm',x,4),max('Vertical offset in nm',y,4)],
  draw:(x,y)=>{
   const X=157+23*x,Y=184-23*y;
   return top('Diagonal separation')+rect('M1',122,57,162,162)+
    '<path d="M157 69A115 115 0 0 1 272 184" fill="none" stroke="'+hi+'" stroke-dasharray="5 4"/>'+
    path('M157 184H'+X+'V'+Y+'Z')+via(147,174,20)+via(X-10,Y-10,20)+
    text(379,117,'Δx = '+x+' nm')+text(379,145,'Δy = '+y+' nm')+bottom('Minimum radius · 5 nm');
  },
  why:'Compare squared distances without rounding. A 3 by 4 offset lies exactly on the legal boundary, and a 4 by 4 offset needs more movement.',
  ask:'Would center distance be enough for an edge-to-edge check?',
  answer:'No. Use the cut extents, edge orientation and specified metric. Identical centers can yield different edge gaps after resizing.'
 },
 {
  area:'DRC',title:'Slotted power plate',brief:'Cut slots into a continuous strap while preserving conductive webs.',
  rule:'Across 32 µm, place N equal slots of width W with N + 1 equal metal webs. Each web must be at least 3 µm. A slot can be at most 4 µm wide. Remove 12–15 µm of total width.',
  knobs:[['Slot width','µm',1,6,6],['Slot count','slots',2,5,2]],
  checks:(x,y)=>[max('Individual slot in µm',x,4),span('Removed width in µm',x*y,12,15),min('Metal left for webs in µm',32-x*y,3*(y+1))],
  draw:(x,y)=>{
   const gap=(32-x*y)/(y+1),w=12*x;
   return top('M2 · 32 µm across')+rect('M2',48,47,384,158)+repeat(y,i=>{
    const a=48+12*gap+i*(w+12*gap);
    return '<rect x="'+a+'" y="69" width="'+w+'" height="114" rx="3" fill="#0b1221" stroke="'+pur+'"/>';
   })+bottom(x*y+' µm removed · '+(y+1)+' webs');
  },
  why:'The width cap rules out two slots. Increasing the count can restore removed area while consuming extra web allowance. Check both budgets.',
  ask:'Why might this still fail a current-density review?',
  answer:'Current can crowd around slot ends. Inspect local current paths, corners and any nearby via landings.'
 },
 {
  area:'DRC',title:'Two-mask track phase',brief:'Choose a legal mask phase and shift a two-track pair between fixed boundary wires.',
  rule:'The outer gaps sum to 11 nm. Adjacent tracks on the same mask need a 6 nm gap, otherwise 3 nm. Boundary masks are A on the left and B on the right. Phase 0 places A then B inside, phase 1 places B then A. The inner gap already passes.',
  knobs:[['Mask phase','index',0,1,0],['Left gap','nm',1,10,2]],
  checks:(x,y)=>[min('Left gap in nm',y,x?3:6),min('Right gap in nm',11-y,x?3:6)],
  draw:(x,y)=>{
   const a=85+20*y;
   const wire=(p,m)=>rect(m?'M2':'M1',p,63,34,137)+text(p+17,137,m?'B':'A');
   return top('Mask assignment')+wire(51,0)+wire(a,x)+wire(a+56,1-x)+wire(395,1)+dim(85,a,49,y)+dim(a+90,395,49,11-y)+bottom('Fixed edges · movable pair');
  },
  why:'Phase 0 needs at least 12 nm for the two outer gaps. The corridor supplies only 11 nm. Change phase before balancing the gaps.',
  ask:'What if these tracks continue into another cell?',
  answer:'Trace the connected mask components through the boundary. A local recoloring may introduce an incompatible assignment at the remote end.'
 },
 {
  area:'DRC',title:'Seal-ring corner bevel',brief:'Trim the outside corner of a seal ring without entering the reserved inner band.',
  rule:'The bevel must run at 45° so its horizontal and vertical setbacks must match. Their sum must be at least 8 µm to clear the corner and at most 12 µm to protect the inner band.',
  knobs:[['Horizontal setback','µm',1,8,2],['Vertical setback','µm',1,8,7]],
  checks:(x,y)=>[eq('Difference in setbacks in µm',Math.abs(x-y),0),span('Combined setback in µm',x+y,8,12)],
  draw:(x,y)=>top('Seal ring · upper left corner')+
   '<path d="M82 '+(49+19*y)+'L'+(82+19*x)+' 49H404V109H247L142 214H82Z" fill="'+sea+'" fill-opacity=".24" stroke="'+sea+'" stroke-width="2"/>'+
   path('M82 125V49H158',hi)+path('M82 125L158 49',hi)+text(332,86,'Ring')+text(318,158,'x · '+x+' µm')+text(318,183,'y · '+y+' µm')+bottom('Gold boundary · corner keepout'),
  why:'The 45° condition couples both setbacks. Matching them already fixes the angle, but only values from 4 through 6 µm meet both clearance limits.',
  ask:'Does a passing outer bevel prove uniform ring width?',
  answer:'No. Measure normal distance to the inner contour at the bevel and check each junction separately.'
 },
 {
  area:'LVS',title:'Crossbar programming',brief:'Two receivers sample programmable rows through two cuts on separate columns.',
  rule:'Rows 0, 1, 2 and 3 carry A, B, C and D. U lands on the selected row. V lands below U by the selected offset, wrapping from row 3 to row 0. The source connects U to C and V to A, on separate nets.',
  knobs:[['U row','index',0,3,0],['V offset','rows',0,3,0]],
  checks:(x,y)=>[eq('U net','ABCD'[x],'C'),eq('V net','ABCD'[(x+y)%4],'A'),eq('Distinct nets',y?2:1,2)],
  draw:(x,y)=>repeat(4,i=>rect('M1',78,53+44*i,335,22)+text(47,70+44*i,'ABCD'[i])+text(437,70+44*i,String(i)))+
   rect('M2',165,39,32,185)+rect('M2',301,39,32,185)+text(181,26,'U',pur)+text(317,26,'V',pur)+
   via(173,56+44*x,16)+via(309,56+44*((x+y)%4),16)+bottom('Gold cut · row-to-column connection'),
  why:'First pin U to the correct physical row. Then count the offset modulo four. Moving U also moves V, even when the offset is unchanged.',
  ask:'Why is a count of two connected inputs insufficient?',
  answer:'A swap leaves both inputs connected but changes the source nets. Compare the actual receiver-to-driver mapping.'
 },
 {
  area:'LVS',title:'Observable series midpoint',brief:'Restore an internal test pin on a three-device series stack.',
  rule:'Read from OUT to VSS. Place gate A at slot 1, 2 or 3, filling the other two in B then C order. The source path is B, A, C. Pin TAP must be on the diffusion between A and C. All internal nodes are preserved.',
  knobs:[['Gate A slot','index',1,3,3],['TAP after slot','index',1,2,1]],
  checks:(x,y)=>{
   const list=['ABC','BAC','BCA'][x-1];
   return [eq('Gate order',list,'BAC'),eq('Gates around TAP',list.slice(y-1,y+1),'AC')];
  },
  draw:(x,y)=>{
   const list=['ABC','BAC','BCA'][x-1],p=96+96*y;
   return top('Series chain · physical slots 1 to 3')+rect('ACTIVE',77,88,326,76)+
    repeat(3,i=>rect('GATE',132+i*96,62,24,124)+text(144+i*96,49,list[i],hi))+
    text(43,132,'OUT')+text(438,132,'VSS')+via(86,116,20)+via(374,116,20)+
    rect('M1',p-15,110,30,107)+via(p-10,116,20)+text(p,241,'TAP',lo);
  },
  why:'Trace the named gates from the anchored output. A tap belongs to the diffusion interval between gates, so verify its two neighbors after moving A.',
  ask:'Could replacing the chain with one equivalent transistor hide the fault?',
  answer:'Yes. That representation loses individual gate labels and the observable test node. Compare the unreduced connections first.'
 },
 {
  area:'LVS',title:'Kelvin sense contacts',brief:'A four-terminal resistor matches end to end, but the sense pair is misplaced.',
  rule:'The force electrodes occupy nodes 0 and 6 on a strip of six 5 Ω segments. S+ is at the selected node and S− is the chosen span farther right. Match 5 Ω from F+ to S+, 20 Ω between sense pins and 5 Ω from S− to F−.',
  knobs:[['S+ node','index',0,2,2],['Sense span','segments',1,4,3]],
  checks:(x,y)=>[eq('F+ to S+ in Ω',5*x,5),eq('S+ to S− in Ω',5*y,20),eq('S− to F− in Ω',5*(6-x-y),5)],
  draw:(x,y)=>{
   const a=60+x*60,b=a+60*y;
   return rect('ACTIVE',45,102,390,49)+repeat(7,i=>path('M'+(60+60*i)+' 109v34')+text(60+i*60,175,String(i)))+
    rect('M1',a-11,50,22,89)+via(a-8,118,16)+text(a,36,'S+',lo)+rect('M2',b-11,110,22,101)+
    via(b-8,118,16)+text(b,239,'S−',pur)+text(25,132,'F+')+text(454,132,'F−')+text(302,79,'5 Ω per segment');
  },
  why:'The full strip always measures 30 Ω. The end resistances anchor the contact positions and the sense resistance fixes their separation.',
  ask:'What would a two-terminal LVS reduction erase?',
  answer:'It could preserve total resistance while discarding sense pin locations. Keep all four pins observable and compare each intervening section.'
 },
 {
  area:'LVS',title:'Capacitor trim matrix',brief:'A plate generator assigned trim cells to the wrong comparator input.',
  rule:'Twelve equal capacitor units share a bottom plate. Assign the first group to P and the next group to N in row order. All remaining units are dummy cells. The source requires two dummies and an active capacitance ratio P to N of 3 to 2.',
  knobs:[['P allocation','units',3,7,4],['N allocation','units',2,5,5]],
  checks:(x,y)=>[eq('Dummy cells',12-x-y,2),eq('Ratio check · 2P − 3N',2*x-3*y,0)],
  draw:(x,y)=>top('Common bottom plate')+rect('WELL',84,38,312,179)+repeat(12,i=>{
   const X=98+(i%4)*73,Y=49+Math.floor(i/4)*55;
   return rect(i<x?'M1':i<x+y?'M2':'VIA',X,Y,64,46)+text(X+32,Y+29,i<x?'P':i<x+y?'N':'D');
  })+bottom('P · '+x+'     N · '+y+'     Dummy · '+(12-x-y)),
  why:'Two unused cells leave ten active units. The required five-part ratio allocates two cells per part. Count terminals before merging units.',
  ask:'Would the same ratio alone establish an LVS match?',
  answer:'No. The ratio loses absolute capacitance and ignores dummy connections. Compare extracted values, terminal identities and the treatment of each dummy.'
 },
 {
  area:'LVS',title:'Two domains in one well row',brief:'Separate two bulk nets without leaving a body on the wrong supply.',
  rule:'Six devices each have one local tie. The first T ties connect to VA and the rest to VB. A well break after device W creates two isolated wells. Each well must contact only one supply. Devices 1–3 belong to VA and 4–6 to VB.',
  knobs:[['VA ties','ties',1,5,2],['Well break after','device',1,5,4]],
  checks:(x,y)=>[eq('Wells with both supplies',x===y?0:1,0),eq('Devices in VA well partition',y,3),eq('VA tie count',x,3)],
  draw:(x,y)=>top('Isolated wells · one tie per device')+
   rect('WELL',36,87,68*y-7,102)+rect('ACTIVE',36+68*y,87,68*(6-y)-7,102)+
   rect('M1',42,43,68*x-19,21)+rect('M2',42+68*x,43,68*(6-x)-19,21)+
   repeat(6,i=>rect(i<x?'M1':'M2',55+68*i,51,23,87)+via(58+68*i,116,17)+text(66+68*i,172,String(i+1)))+
   text(45+34*x-12,59,'VA')+text(42+68*x+34*(6-x)-10,59,'VB')+bottom('Well break after device '+y),
  why:'A mismatch between the two boundaries lets one well touch both supplies. Align the strap split and the well isolation with the intended domain split.',
  ask:'What independent control would expose a deck that merges the two bulk nets by name?',
  answer:'Use an isolated pair of taps with distinct local labels. Compare connectivity before and after global-name handling, then inspect the body terminals.'
 },
 {
  area:'LVS',title:'Common-cathode diode strings',brief:'A symmetric-looking clamp has the wrong directional connectivity.',
  rule:'Anodes start at pads P and Q. Each string points toward the shared cathode node K. The source has six diodes total. The path from P to K must contain two more diodes than the path from Q to K.',
  knobs:[['P string','diodes',1,5,2],['Q string','diodes',1,5,4]],
  checks:(x,y)=>[eq('Diodes total',x+y,6),eq('P count minus Q count',x-y,2)],
  draw:(x,y)=>{
   const string=(n,dir)=>repeat(n,i=>{
    const cx=240-dir*(i+.5)*184/n;
    return '<g transform="translate('+cx+' 128) scale('+dir+' 1)"><path d="M-12 -14L11 0L-12 14Z M11 -16V16" stroke="'+hi+'" fill="#18243b" stroke-width="2"/></g>';
   });
   return top('Clamps · cathode bars face node K')+path('M45 128H435M240 128V70')+point(240,128,hi)+text(240,59,'K')+
    string(x,1)+string(y,-1)+text(29,133,'P')+text(451,133,'Q')+text(146,190,x+' from P')+text(334,190,y+' from Q');
  },
  why:'Even the initial six devices have the right total. Combine the directional path difference and total to determine the length of each branch.',
  ask:'Why should a source–drain swap option never be applied indiscriminately here?',
  answer:'Anode and cathode are directional terminals. Check the diode model and mapped terminal order explicitly before accepting a comparison.'
 },
 {
  area:'LVS',title:'Rotated macro interface',brief:'Recover the parent pin mapping of a reflected child instance.',
  rule:'The child starts with OUT north and CLK east. Reflection 1 swaps east and west before rotation, while 0 skips reflection. Rotate clockwise in quarter turns. The parent requires OUT east and CLK north.',
  knobs:[['Clockwise rotation','quarter turns',0,3,3],['Reflect first','flag',0,1,0]],
  checks:(x,y)=>{
   const names=['north','east','south','west'];
   return [eq('OUT location',names[x],'east'),eq('CLK location',names[(x+(y?3:1))%4],'north')];
  },
  draw:(x,y)=>{
   const pin=(i,m,s)=>{
    const [cx,cy]=[[240,72],[303,135],[240,198],[177,135]][i];
    return rect(m,cx-26,cy-14,52,28)+text(cx,cy+5,s);
   };
   return rect('WELL',177,72,126,126)+text(240,140,'Child')+text(240,30,'CLK · N',hi)+text(398,141,'OUT · E',hi)+
    text(240,242,'S')+text(116,141,'W')+pin(x,'M1','OUT')+pin((x+(y?3:1))%4,'M2','CLK');
  },
  why:'OUT fixes the rotation because north is invariant under the initial reflection. The CLK side distinguishes the two possible handedness choices.',
  ask:'What pin evidence would you compare between hierarchical and flat runs?',
  answer:'Trace each transformed child terminal into its parent conductor and compare that net with the corresponding flat path. Preserve instance orientation in the report.'
 },
 {
  area:'LVS',title:'Split guard bus',brief:'Two metal breaks must isolate the correct terminals on an eight-pad ring.',
  rule:'Numbers increase clockwise. A break after pad k removes only the link from k to the next pad, wrapping after 7. Pad 3 must share a net with exactly pads 4 and 5. All remaining pads must share the other net.',
  knobs:[['First break after','pad',0,3,1],['Second break after','pad',4,7,6]],
  checks:(x,y)=>{
   const a=[],b=[];
   for(let i=0;i<8;i++)((i>x&&i<=y)===(3>x)?a:b).push(i);
   return [eq('Net at pad 3',a.join(' '),'3 4 5'),eq('Other net',b.join(' '),'0 1 2 6 7')];
  },
  draw:(x,y)=>{
   const pts=[[162,45],[318,45],[400,99],[400,161],[318,215],[162,215],[80,161],[80,99]];
   return repeat(8,i=>{
    const [a,b]=pts[i],[c,d]=pts[(i+1)%8];
    return i===x||i===y?text((a+c)/2,(b+d)/2+6,'×',hi,23):'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+lo+'" stroke-width="9"/>';
   })+repeat(8,i=>rect('M2',pts[i][0]-17,pts[i][1]-15,34,30)+text(pts[i][0],pts[i][1]+5,String(i)))+text(240,135,'×  Open link',hi);
  },
  why:'Every allowed pair of cuts creates two nets. The required terminal membership, including the wraparound path, identifies the correct pair of open links.',
  ask:'What report could appear clean despite a misplaced break?',
  answer:'A net-count summary still shows two nets. Compare sorted terminal sets for each connected component to catch a wrong partition.'
 }
 ];
}
