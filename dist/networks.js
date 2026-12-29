// Original synthetic rule fixtures. Dimensions and compact electrical models apply to one case only.
function networkAssets(g){
 const {rect:r,text:t,path:p,via:v,dim:d,repeat:n}=g;
 const mint='#5be0b5',sky='#78bdff',purple='#c7a8ff',amber='#ffd47c',rose='#ff939a';
 const need=(label,value,min)=>[label+' · '+value+' (min '+min+')',value>=min];
 const limit=(label,value,max)=>[label+' · '+value+' (max '+max+')',value<=max];
 const exact=(label,value,goal)=>[label+' · '+value+' (target '+goal+')',value===goal];
 const range=(label,value,a,b)=>[label+' · '+value+' (allowed '+a+'–'+b+')',value>=a&&value<=b];
 const fmt=x=>+x.toFixed(3);
 const erc=(title,brief,rule,knobs,checks,draw,why,ask,answer)=>({area:'ERC',title,brief,rule,knobs,checks,draw,why,ask,answer});
 const ext=(...args)=>({...erc(...args),area:'Extraction'});
 const node=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+c+'"/>';
 const track=(s,c,w)=>'<path d="'+s+'" stroke="'+c+'" fill="none" stroke-linejoin="round" opacity=".8" stroke-width="'+w+'"/>';
 return [
 erc('Antenna jumper and diode bank',
 'Move a layer transition and size a protection bank before the gate is exposed to the next process step.',
 'The route has 12 spans. Each M1 span collects 3 area units. M2 is absent during this check. The allowed total is 10 plus 4 per diode. The load budget permits up to 3 diodes. At most 7 spans can use M2.',
 [['M1 length','spans',3,11,9],['Protection bank','diodes',0,5,0]],
 (x,y)=>[limit('M1 area',3*x,10+4*y),limit('Diodes',y,3),limit('M2 spans',12-x,7)],
 (x,y)=>r('ACTIVE',17,69,44,96)+r('GATE',34,39,12,152)+t(40,211,'Gate')+
  n(12,i=>r(i<x?'M1':'M2',40+33*i,89,32,30))+v(31+33*x,95,18)+
  d(40,40+33*x,62,x+' × M1')+t(393,145,(12-x)+' × M2',purple)+
  p('M80 120V161H258',sky)+n(y,i=>p('M'+(90+39*i)+' 161v15',sky)+r('ACTIVE',76+39*i,176,28,28)+v(83+39*i,183,14))+
  t(240,242,y+' diodes · '+3*x+' collected area units'),
 'A jumper shortens the vulnerable conductor. Diodes increase its allowance and consume load budget. Check the upper-layer route length after moving the transition.',
 'What would invalidate the diode credit?','Trace connectivity in the material present at this etch step. A diode reached only through a later metal cannot discharge the gate during the modeled step.'),
 erc('Two classes of domain crossings',
 'Place isolation and level conversion along a narrow domain boundary.',
 'Nets 1–5 originate in a switchable domain and require isolation. Nets 6–8 need level conversion only. Place isolators from net 1 upward and shifters from net 8 downward. No site accepts both.',
 [['Isolators','cells',0,8,3],['Level shifters','cells',0,8,2]],
 (x,y)=>[need('Isolated outputs',x,5),need('Converted outputs',y,3),limit('Sites used',x+y,8)],
 (x,y)=>r('WELL',48,34,120,116)+r('GATE',48,150,120,72)+r('M1',323,34,121,188)+
  t(108,25,'TX')+t(383,25,'RX')+t(108,94,'Switchable',mint)+t(108,192,'High V',rose)+t(383,127,'Always on',sky)+
  n(8,i=>{const Y=46+23*i;return t(28,Y+5,i+1)+p('M149 '+Y+'H342')+
    (i<x?r('ACTIVE',183,Y-9,42,18)+t(204,Y+5,'ISO',mint,13):'')+
    (i>=8-y?r('M2',254,Y-9,43,18)+t(275,Y+5,'LS',purple,13):'')+
    (i<x&&i>=8-y?node(240,Y,rose):'')})+t(240,247,'One available site per signal'),
 'Coverage from opposite ends can collide. Check each assigned net against the source class, then count total occupied sites.',
 'Would a clean placement guarantee safe power-down?','Trace isolation enable polarity, control timing and the actual always-on supply to each isolation cell in the power-off state.'),
 erc('Two clamps on an open pad rail',
 'Protect an open-ended I/O rail with two local discharge clamps. There is no wraparound route.',
 'Measure position in pitches along a continuous rail from 0 to 12. Every point must be within 3 pitches of the nearer clamp. The two clamp centers must be at least 4 pitches apart.',
 [['West clamp','pitch',1,5,1],['East clamp','pitch',7,11,11]],
 (x,y)=>[limit('West endpoint',x,3),limit('East endpoint',12-y,3),limit('Midpoint distance',(y-x)/2,3),need('Separation',y-x,4)],
 (x,y)=>r('M1',34,79,412,28)+n(13,i=>r('M1',40+32*i,50,16,28)+t(48+32*i,39,i,sky,13))+
  [x,y].map((a,i)=>{const X=48+32*a;return r('M2',X-10,88,20,123)+v(X-7,88,14)+r('ACTIVE',X-27,136,54,44)+t(X,163,i?'E':'W')+v(X-7,201,14)}).join('')+
  r('M1',34,196,412,26)+t(240,245,'Discharge return',sky)+node(48+16*(x+y),93,amber)+t(48+16*(x+y),125,'Midpoint',amber,13),
 'Each endpoint sees one clamp first. Between the clamps the farthest point is the midpoint. Check all three distances, including half pitches.',
 'What if the rail looks continuous across a cell boundary?','Check the extracted rail graph and resistance through the boundary. A geometric neighbor on another rail does not provide the assumed discharge path.'),
 erc('Overvoltage monitor bias',
 'Split a 12 V monitor string into upper and lower resistor banks while keeping its input bias in range.',
 'Each tile is 1 kΩ. Use 9–12 tiles total. The unloaded sense voltage is 12 × lower / total. Keep it between 3.5 V and 4.5 V inclusive.',
 [['Upper bank','tiles',1,8,3],['Lower bank','tiles',1,7,6]],
 (x,y)=>[range('Total kΩ',x+y,9,12),range('Sense V',fmt(12*y/(x+y)),3.5,4.5)],
 (x,y)=>p('M53 76H432V178H53')+t(45,52,'12 V',rose)+t(45,210,'0 V',sky)+
   n(x,i=>r('GATE',71+43*i,60,32,32))+n(y,i=>r('M1',373-43*i,162,32,32))+
   node(432,127,amber)+p('M432 127H232',amber)+t(180,132,fmt(12*y/(x+y))+' V',amber)+
   t(240,28,'Upper bank · '+x+' kΩ')+t(240,235,'Lower bank · '+y+' kΩ'),
 'The total resistance sets static current, and the lower fraction sets the sense voltage. A correct ratio with too little total resistance still violates the budget.',
 'How would a sensing input with finite resistance change this test?','Place its input resistance in parallel with the lower bank, resolve the operating point and check loading at both limits.'),
 erc('Wake-up charge reserve',
 'Trade local storage against the switches that charge it when an island wakes.',
 'A capacitor tile stores 3 fC during the specified voltage swing. Reserve at least 12 fC. Each header supplies at most 4 fC during wake-up. Charge the entire bank. Capacitors and headers share 10 placement sites.',
 [['Capacitors','tiles',1,7,2],['Header switches','cells',1,6,1]],
 (x,y)=>[need('Stored fC',3*x,12),need('Available fC',4*y,3*x),limit('Occupied sites',x+y,10)],
 (x,y)=>r('M1',41,28,398,18)+r('M2',41,116,398,22)+r('M1',41,217,398,17)+
   t(240,19,'VDD')+n(y,i=>{const X=240+(i-(y-1)/2)*58;return p('M'+X+' 45v71')+r('GATE',X-18,62,36,34)+t(X,84,'H',rose)})+
   n(x,i=>{const X=240+(i-(x-1)/2)*50;return p('M'+X+' 138v35m-17 0h34m-34 9h34m-17 0v35',mint)})+
   t(240,132,'Switched VDD')+t(240,253,'VSS'),
 'Stored charge sets the minimum capacitor count. Recompute required headers for the entire selected bank, then check whether both banks fit.',
 'Would a slower ramp rescue a small header bank?','Re-evaluate delivered charge over the longer interval and the permitted wake-up latency. Check peak current and supply droop separately.'),
 erc('Open-drain arbitration line',
 'Balance passive pull-up strength against the weakest endpoint that can pull a shared line low.',
 'Pull-up cells supply 250 µA each in this model. Rise time requires at least 750 µA. The low driver must sink all pull-up current plus 200 µA of injected current. Each sink finger accepts 200 µA. The gate can drive at most 6 fingers.',
 [['Pull-up bank','cells',1,6,1],['Sink bank','fingers',1,8,2]],
 (x,y)=>[need('Rise current in µA',250*x,750),need('Sink limit in µA',200*y,250*x+200),limit('Sink fingers',y,6)],
 (x,y)=>r('M1',32,30,202,18)+t(134,21,'VDD')+r('M2',32,121,410,20)+t(346,106,'Arbitration line',purple)+
  n(x,i=>{const X=53+i*32;return p('M'+X+' 48v73')+r('VIA',X-9,62,18,44)})+
  n(y,i=>{const X=189+i*32;return p('M'+X+' 141v76')+r('ACTIVE',X-10,158,20,41)+r('GATE',X-14,175,28,7)})+
  r('M1',164,217,277,17)+t(302,252,'VSS')+t(91,179,'+200 µA',amber)+p('M92 165v-32m-6 7l6 -7l6 7',amber),
 'Every added pull-up helps the rising edge and increases the low-state sink requirement. Round the sink count up to whole fingers.',
 'Why test one endpoint at a time?','The protocol permits one endpoint to assert low alone. Parallel drivers could hide an undersized individual sink.'),
 erc('Staggered isolation barriers',
 'Use two alternating slots to lengthen a surface path between the high and low terminals.',
 'The corridor is 14 pitches long and 10 high. Both terminals are at mid-height. The first barrier drops from the top and the next rises from the bottom. Paths are Manhattan and may touch a tip. Require at least 26 pitches of travel and 2 pitches of opening at each barrier.',
 [['Top barrier','pitches',5,9,5],['Bottom barrier','pitches',5,9,6]],
 (x,y)=>[need('Path length',14+2*(x+y-10),26),need('First opening',10-x,2),need('Second opening',10-y,2)],
 (x,y)=>r('WELL',58,38,364,180)+track('M162 38V'+(38+18*x),rose,8)+track('M318 218V'+(218-18*y),purple,8)+
  p('M58 128H119V'+(38+18*x)+'H238V'+(218-18*y)+'H373V128H422',amber)+
  node(58,128,rose)+node(422,128,sky)+t(30,133,'HV',rose)+t(449,133,'LV',sky)+
  t(162,24,x+' down',rose)+t(318,240,y+' up',purple)+t(110,241,'14 × 10 pitches'),
 'The horizontal travel stays 14. Sum the initial descent, the rise between barriers and the final descent. Each additional pitch of either barrier adds two pitches of travel.',
 'Would the same formula apply to diagonal travel?','No. Recompute each shortest segment under the allowed metric. Check whether the path can also leave the bounded corridor.'),
 erc('Break-before-make bus control',
 'Route release and enable signals so two bus drivers never contend and the line does not float too long.',
 'Release arrives at 4 ps plus 1 ps per upper route section. Enable arrives at 7 ps plus 1 ps per lower section. Hold requires release at or after 7 ps. Enable must follow release by 3–5 ps inclusive.',
 [['Release route','sections',1,7,1],['Enable route','sections',1,8,1]],
 (x,y)=>[need('Release ps',4+x,7),range('Undriven ps',3+y-x,3,5)],
 (x,y)=>{const route=(count,Y,sign,layer,color)=>p('M42 '+Y+'H396')+n(count,i=>r(layer,65+i*39,Y-12,32,24))+
   r('ACTIVE',392,Y-22,44,44)+t(414,Y+5,sign<0?'A':'B',color)+p('M436 '+Y+'H451V130H414',color);
   return route(x,68,-1,'M1',sky)+route(y,192,1,'M2',purple)+t(222,30,'Release at '+(4+x)+' ps',sky)+t(222,240,'Enable at '+(7+y)+' ps',purple)+node(414,130,amber)+t(379,135,'BUS',amber)},
 'First satisfy hold at the outgoing driver. Then bound the difference between the two arrival times. A longer release route can consume the entire dead time.',
 'Which corners bound contention and floating time?','Compare latest release with earliest enable for contention. Compare earliest release with latest enable for the floating interval using valid correlated scenarios.'),

 ext('Shielded aggressor split',
 'Trim parallel run length and extend a grounded shield. Match the extracted mutual and ground capacitances.',
 'The first shielded spans each add 3 fF to ground and zero mutual capacitance. Every exposed span adds 2 fF of mutual capacitance. Keep at least 6 parallel spans. Allow at most 4 fF mutual and 12 fF to ground.',
 [['Parallel length','spans',6,11,10],['Shielded length','spans',0,6,1]],
 (x,y)=>[limit('Mutual fF',2*(x-y),4),limit('Ground fF',3*y,12)],
 (x,y)=>r('M1',40,51,36*x,25)+r('M2',40,180,36*x,25)+
   n(x,i=>{const X=58+i*36;return i<y?r('ACTIVE',X-17,116,34,24)+p('M'+X+' 76v39m0 26v39',mint):
    p('M'+X+' 76v46m-10 0h20m-20 10h20m-10 0v48',amber)})+
   (y?p('M40 128H19v25m-11 0h22m-17 6h12',mint):'')+
   t(233,31,'Aggressor',sky)+t(233,229,'Victim',purple)+t(240,250,y+' grounded · '+(x-y)+' exposed'),
 'Shielded length trades a mutual term for a ground term. Once the ground budget is full, any additional reduction in coupling must come from shorter adjacency.',
 'What if the shield is floating?','Retain it as a separate node and inspect coupling to both signals. A floating strip is not the specified ground reference.'),
 ext('Junction area and sidewall fit',
 'Reconstruct the active rectangle that produced a measured junction entry in the extracted netlist.',
 'The isolated rectangle has four exposed edges. Count 1 fF per µm² of area plus 1 fF per µm of perimeter. Match 31 fF exactly. The horizontal side must be longer than the vertical side.',
 [['Horizontal side','µm',1,8,2],['Vertical side','µm',1,8,2]],
 (x,y)=>[exact('Junction fF',x*y+2*(x+y),31),need('Horizontal excess in µm',x-y,1)],
 (x,y)=>{const X=240-10*x,Y=135-10*y;return r('WELL',68,30,344,207)+r('ACTIVE',X,Y,20*x,20*y)+
   d(X,X+20*x,Y-9,x+' µm')+p('M'+(X-12)+' '+Y+'v'+20*y,amber)+t(X-47,140,y+' µm',amber)+
   t(240,252,'Area '+x*y+' µm² · perimeter '+(2*x+2*y)+' µm')},
 'Area alone misses the sidewall term. Factoring the target gives (horizontal + 2) × (vertical + 2) = 35. Orientation distinguishes the two possible orders.',
 'How does a shared boundary change the fit?','Re-evaluate the exposed edge set for the combined active region. Avoid counting an internal seam twice as exposed sidewall.'),
 ext('Interdigitated MOM edge pairs',
 'Recover the two combs of a metal capacitor from its extracted fringe model.',
 'Alternate fingers between A and B. Every adjacent pair adds 1 fF per µm of shared length. Add a fixed 2 fF once. Match 32 fF with equal finger counts on both terminals. The channel fits eight fingers.',
 [['Total fingers','fingers',3,10,5],['Shared length','µm',2,9,3]],
 (x,y)=>[exact('Coupling fF',(x-1)*y+2,32),exact('Extra A fingers',x%2,0),limit('Finger count',x,8)],
 (x,y)=>r('M1',60,32,360,21)+r('M2',60,207,360,21)+t(35,48,'A',sky)+t(35,224,'B',purple)+
  n(x,i=>{const X=60+(i+.5)*360/x-9;return i%2?r('M2',X,130-y*7,18,77+y*7):r('M1',X,53,18,77+y*7)})+
  p('M429 '+(130-7*y)+'h14v'+14*y+'h-14',amber)+t(451,134,y,amber)+t(240,251,(x-1)+' paired edges · '+y+' µm overlap'),
 'Alternate connections give one fewer adjacent pair than fingers. Equal populations require an even total. Remove the fixed term before fitting the product.',
 'What would an unconnected outer finger change?','Trace that conductor as a possible floating node. The adjacent gap no longer connects the two intended terminals directly.'),
 ext('Coupled windings and a center tap',
 'Match a balanced center-tapped winding under a specified series-aiding connection.',
 'Each half has self-inductance equal to its turn count squared in nH. Twice the mutual inductance equals the product of turn counts in nH. Add all three terms for 48 nH total. Keep the two self-inductances within 1 nH.',
 [['Left winding','turns',1,6,2],['Right winding','turns',1,6,5]],
 (x,y)=>[exact('Series nH',x*x+y*y+x*y,48),limit('Self mismatch in nH',Math.abs(x*x-y*y),1)],
 (x,y)=>{const spiral=(X,k,c)=>{let s='M'+(X-75)+' 210V55';for(let i=0;i<k;i++){const h=150-22*i;s+='h'+h+'v'+h+'h-'+(h-11)+'v-'+(h-11)}return track(s,c,5)};
  return spiral(128,x,sky)+spiral(352,y,purple)+t(128,28,x+' turns · '+x*x+' nH',sky)+t(352,28,y+' turns · '+y*y+' nH',purple)+
    p('M53 210V221H277V210')+p('M165 221V237')+node(165,221,amber)+t(165,253,'CT',amber)+t(352,248,'2M = '+x*y+' nH')},
 'The balance bound eliminates unequal positive integer counts here. With equal counts N the series-aiding total is 3N². Check the winding polarity before using that sign.',
 'How would series opposition appear?','Reverse one pair of winding terminals. In this model the mutual term changes sign while the individual self-inductances stay unchanged.'),
 ext('Silicide boundary on a resistor',
 'Partition a constant-width resistor body into two series sections so the extracted resistance and the total length both match.',
 'The silicide-blocked section contributes 12 Ω per square. The exposed section contributes 3 Ω per square. The two terminal contacts add 6 Ω in total. Match a body length of 10 squares and a terminal resistance of 72 Ω.',
 [['Blocked length','squares',1,7,2],['Exposed length','squares',1,8,4]],
 (x,y)=>[exact('Body in squares',x+y,10),exact('Terminal resistance in Ω',12*x+3*y+6,72)],
 (x,y)=>{
   const a=240-11*(x+y),b=a+22*x,c=b+22*y;
   return t(240,26,'Silicide block and exposed body')+
    d(a,b,63,x+' sq')+d(b,c,88,y+' sq')+
    n(x+y,i=>r(i<x?'GATE':'ACTIVE',a+22*i,112,22,22))+
    r('M1',a-26,103,26,40)+r('M1',c,103,26,40)+v(a-22,114,18)+v(c+4,114,18)+
    p('M'+b+' 90V156',amber)+t(125,184,'Blocked · 12 Ω/sq',rose)+t(355,184,'Exposed · 3 Ω/sq',mint)+
    t(240,226,'Both contacts · 6 Ω total');
 },
 'Ten exposed squares plus the contacts give 36 Ω. Each square moved under the block adds 9 Ω. The 36 Ω shortfall therefore requires four blocked squares and six exposed squares.',
 'How could a shifted block mask change resistance without changing the drawn body?',
 'Inspect the intersections of the block marker and the extracted body. Compare the square counts on either side and confirm the terminal contribution separately.'),
 ext('RC tree at a fork',
 'Recover branch capacitor counts from two delay entries without changing a shared trunk.',
 'The source drives a 1 kΩ trunk. Branches A and B add 2 kΩ and 3 kΩ respectively. Each selected tile adds 1 fF at its branch end. Use the Elmore model in ps. Target A = 11 and B = 11. Ignore all other loads.',
 [['A load','tiles',1,6,1],['B load','tiles',1,6,5]],
 (x,y)=>[exact('A delay in ps',x+y+2*x,11),exact('B delay in ps',x+y+3*y,11)],
 (x,y)=>{const branch=(count,Y,label,R,hue)=>p('M150 125V'+Y+'H450',hue)+r(label==='A'?'M1':'M2',174,Y-13,62,26)+t(205,Y+5,R+' kΩ')+
   n(count,i=>{const X=255+36*i;return p('M'+X+' '+Y+'v23m-11 0h22m-22 7h22m-11 0v16m-8 0h16',hue)})+t(455,Y-10,label,hue);
   return p('M24 125H150')+r('VIA',52,112,70,26)+t(87,131,'1 kΩ')+t(39,105,'IN')+branch(x,47,'A',2,sky)+branch(y,160,'B',3,purple)+node(150,125,amber)+t(240,247,(x+y)+' fF downstream of the trunk')},
 'The common segment sees both loads. Each branch sees only its own load. Subtract the delays to get 2A = 3B, then use either delay to recover the counts.',
 'Would treating all capacitance as one lump preserve both delays?','It could preserve total charge while moving capacitance across a resistance. Check sink-specific path delays before accepting that reduction.'),
 ext('Asymmetric well proximity',
 'Position two neighboring well edges around a fixed gate so the extractor selects the requested proximity bin.',
 'The gate is 2 pitches wide. Left and right setbacks exclude its width. Total well width must be 12 pitches. The emitted directional score is twice the left setback plus the right setback. Match score 14.',
 [['Left setback','pitches',1,9,7],['Right setback','pitches',1,9,2]],
 (x,y)=>[exact('Well width',x+2+y,12),exact('Proximity score',2*x+y,14)],
 (x,y)=>r('WELL',220-20*x,52,40+20*(x+y),158)+r('ACTIVE',205,108,70,53)+r('GATE',220,38,40,184)+
   d(220-20*x,220,98,x)+d(260,260+20*y,98,y)+t(240,24,'Fixed gate · 2 pitches',rose)+t(240,248,'Directional model · left edge weighted twice'),
 'The well width fixes the sum of the setbacks. Subtract that sum from the score to recover the left setback. Interchanging the sides preserves width but changes the bin.',
 'How would you debug a mismatch only in mirrored instances?','Compare the transformed gate axis and the source-side convention. Confirm whether the extracted parameters follow local device orientation or global layout axes.'),
 ext('Rotated pin label capture',
 'Move a child-cell text anchor until the transformed label reaches the intended parent pin. The displayed label box has no electrical area.',
 'Child coordinates (u, v) map to parent (10 − v, u). The blue metal spans parent x = 6–9 and y = 2–6. The pin window spans x = 5–8 and y = 4–7. The anchor must lie in both. Integer boundary points count.',
 [['Child u','grid',0,10,2],['Child v','grid',0,10,7]],
 (x,y)=>[range('Metal X',10-y,6,9),range('Metal Y',x,2,6),range('Pin X',10-y,5,8),range('Pin Y',x,4,7)],
 (x,y)=>{const X=80+25*(10-y),Y=210-17*x;return n(11,i=>p('M'+(80+25*i)+' 40V210M80 '+(210-i*17)+'H330','#334866')+
    t(80+25*i,230,i,sky,12)+t(57,215-17*i,i,sky,12))+
   r('M1',230,108,75,68)+r('ACTIVE',205,91,75,51)+p('M'+(X-10)+' '+Y+'h20m-10 -10v20',amber)+node(X,Y,amber)+
   t(411,76,'Metal',sky)+t(411,107,'Pin',mint)+t(411,150,'Anchor',amber)+t(411,172,'('+(10-y)+', '+x+')',amber)+t(206,24,'Parent coordinates')},
 'Intersect the two parent windows before applying the inverse transform. Horizontal movement in the child changes the vertical position in the parent.',
 'Why might the label look attached but remain electrically absent?','Check the actual text origin, recognition layer and hierarchy transform. Glyph overlap alone does not establish pin ownership.')
 ];
}
