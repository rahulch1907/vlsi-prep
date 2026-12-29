// Diagrams derived from the synthetic evidence. All labels are part of the figure.
function incidentFigure(index,view=0){
 const open='<svg class="case-figure" viewBox="0 0 530 232" role="img" aria-label="';
 const layer=(x,y,w,h,col,opacity='.25')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'" fill-opacity="'+opacity+'" stroke="'+col+'" stroke-width="1.6" rx="3"/>';
 const label=(x,y,s,color='#dee4fa',size=16)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'">'+s+'</text>';
 const trace=(d,col='#b7c2df',width=2,dash='')=>'<path d="'+d+'" stroke="'+col+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-dasharray="'+dash+'"/>';
 const blue='#6aa7ff',teal='#49dcbc',pink='#ff96bb',gold='#ffcb77',lilac='#b6a1ff';
 let svg='';
 if(index===0&&view===0){
  svg=open+'Routing detail. Horizontal M1 input crosses a vertical M2 spur that reaches MP and MN gates.">'+
   layer(218,32,39,169,teal)+layer(218,26,160,29,teal)+layer(218,175,160,29,teal)+
   layer(54,95,226,39,blue)+layer(39,88,46,53,blue,'.42')+
   label(46,120,'IN',blue,18)+label(104,83,'M1',blue)+label(117,38,'M2 spur',teal)+
   [40,190].map(y=>layer(352,y-9,18,18,'#d9ecff','.69')+trace('M370 '+y+'h38')+label(418,y+6,y===40?'MP.G':'MN.G')).join('')+
   trace('M211 89h53v51h-53z',gold,1.8,'4 4')+trace('M265 114h50',gold,1.6)+label(325,111,'(4.00, 2.00) µm',gold)+label(325,134,'Inspect the stack','#bdc6df',14)+
   label(38,206,'Routing detail','#919fbd',14);
 }else if(index===0){
  svg=open+'Inverter reference schematic. MP and MN gates both connect to IN. Their drains share OUT.">'+
  trace('M65 113H183M183 68V161M183 68H230M183 161H244',blue,3)+
  trace('M244 49V87 M253 49V87M253 53H291V30M253 83H291V113M244 142V180M253 142V180M253 146H291V113 H416M253 176H291V202',teal,3)+
  '<circle cx="237" cy="68" r="7" stroke="'+teal+'" fill="none" stroke-width="2.5"/><circle cx="183" cy="113" r="4" fill="'+blue+'"/><circle cx="291" cy="113" r="4" fill="'+teal+'"/>'+
  trace('M276 30H306M276 202H306M282 208H300M287 214H295',teal,2.5)+label(33,118,'IN',blue)+label(425,118,'OUT',teal)+label(274,21,'VDD')+label(316,208,'VSS')+label(315,74,'MP · 2 µm',pink)+label(315,167,'MN · 1 µm',gold)+label(25,211,'Bodies omitted','#a8b2cf',14);
 }else if(index===3){
  svg=open+'Parallel M2 tracks with different endpoints and a 90 nm gap.">'+layer(153,68,60,144,blue)+layer(266,28,60,144,teal)+
  trace('M213 68H365M213 172H365',gold,1.8,'4 4')+trace('M353 68V172M213 120H266',gold,2)+label(44,69,'y = 1000')+label(50,212,'y = 100')+
  label(340,30,'y = 1250')+label(376,178,'y = 350')+label(374,119,'Overlap',gold)+label(171,193,'A',blue)+label(288,52,'B',teal)+label(219,110,'90',gold)+label(349,213,'Units in nm','#a6b2cc',14);
 }else if(index===4){
  svg=open+'VIA1 enclosed by metal on four sides. Top edges of M1 and M2 differ.">'+layer(165,33,192,174,blue)+layer(177,27,168,168,teal)+layer(213,63,96,96,gold,'.39')+
  label(239,115,'VIA1',gold)+trace('M357 33h30v24h16',blue)+label(411,62,'M1',blue)+trace('M177 27h-48v23h-20',teal)+label(66,55,'M2',teal)+label(32,207,'Top view','#a8b2cf',14);
 }else if(index===20){
  svg=open+'Eight alternating A and B cells at uniform pitch. Process variation increases by two millivolts per pitch.'+
  '">'+trace('M47 85L480 29',lilac,2.5)+label(44,46,'+2 mV per pitch',lilac)+Array.from('ABABABAB',(x,i)=>{
   const col=i%2?teal:blue;return layer(45+i*56,100,46,65,col)+label(61+i*56,139,x,col,20)+label(63+i*56,190,i);
  }).join('');
 }
 if(!svg)return '';
 return '<div class="diagram">'+(index===0?optionStrip('figureTab',[[0,'Layout'],[1,'Schematic']],view,'Inverter view'):'')+svg+'</svg></div>';
}
