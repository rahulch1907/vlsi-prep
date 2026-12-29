'use strict';
// Each spec has independent, hand-calculated population controls in integer nm.
// The first three inputs derive C. The fourth layer is an independent measurement reference.
const deckBriefs=[
 {
  title:'Redistribution metal over a pad',area:'Routing',layers:'RDL PATCH SLOT SEAL',
  brief:'Qualify the redistribution route on a patched bond pad. Combine the drawn route and the repair metal, then subtract every slot. Keep the remaining footprint clear of the seal.',
  derive:'JOINED=or RDL PATCH;C=sub JOINED SLOT',broken:'JOINED=or RDL PATCH;C=xor JOINED SLOT',
  direct:s=>[s,'-','-'],limits:[80,'external',45],links:'PAD V0 RDL;RDL V1 TOP',
  samples:[['0:100','80:210','95:110 300:350','0:95 110:210'],['-','20:150','100:170','20:100'],['0:100','-','0:100','-']],
  question:'A slot lies entirely outside all metal. Which regression must accompany the patch?',
  decisions:['Add the remote slot and require identical C and marker sets.','Require an extra island at the remote slot.','Check only that the patched shape grew in area.'],
  proof:'Subtraction cannot create metal. A disjoint slot exposes a mistaken symmetric difference even if an ordinary cut looks correct.'
 },{
  title:'Transistor gate split',area:'Device recognition',layers:'POLY ACTIVE DUMMY BODY',
  brief:'Find the common footprint of poly and active. Reject each complete intersection that touches a dummy marker with positive overlap. Check the remaining channel population for width and mutual spacing.',
  derive:'CHANNEL=and POLY ACTIVE;C=miss CHANNEL DUMMY',broken:'CHANNEL=and POLY ACTIVE;C=sub CHANNEL DUMMY',
  direct:s=>[s,s,'-'],limits:[42,'space',60],links:'POLY PC LOCAL;LOCAL C1 M1',
  samples:[['0:150 190:300','30:270','45:50','190:270'],['0:150 170:300','0:260','150:170','0:150 170:260'],['0:180','20:80 100:150','104:130','20:80']],
  question:'A dummy marker covers 1 nm of the first channel. What should the device reviewer see?',
  decisions:['The entire first channel vanishes. The other channel retains its endpoints.','Only 1 nm is removed from the first channel.','Every channel under the same active strip disappears.'],
  proof:'Selection acts on complete intersections. Comparing endpoints of the untouched neighbor catches accidental clipping or active-wide suppression.'
 },{
  title:'Guard contact qualification',area:'Well isolation',layers:'TAP WELL REJECT GUARD',
  brief:'Select whole tap shapes contained in WELL, including coincident boundaries. Reject any selected tap overlapping REJECT. Check the width and the two horizontal GUARD margins of each contained result.',
  derive:'BOUND=inside TAP WELL;C=miss BOUND REJECT',broken:'BOUND=hit TAP WELL;C=miss BOUND REJECT',
  direct:s=>[s,s,'-'],limits:[50,'enclose',24],links:'TAP TC LI;LI C0 VSS',
  samples:[['0:70 90:180','5:200','-','90:180'],['0:90 100:200','0:200','108:118','0:90'],['-30:0 20:80','-30:0 20:80','0:20','-30:0 20:80']],
  question:'GUARD is missing and the enclosure report is empty. What is the release decision?',
  decisions:['Hold. Add a separate containment assertion before trusting margin results.','Release because the empty margin report proves full containment.','Lower the margin until a marker appears.'],
  proof:'The measurement model visits only contained pairs. A missing container requires its own negative test.'
 },{
  title:'Shield breaks at a macro boundary',area:'Signal integrity',layers:'SHIELD KEEP WINDOW SIGNAL',
  brief:'Select whole shield runs overlapping KEEP. Clip those runs to WINDOW. Check width and the clearance from disjoint SIGNAL spans. Edge-only contact with KEEP does not select a run.',
  derive:'USED=hit SHIELD KEEP;C=and USED WINDOW',broken:'USED=and SHIELD KEEP;C=and USED WINDOW',
  direct:s=>[s,s,s],limits:[75,'external',90],links:'SHIELD V4 STRAP;STRAP V5 GND',
  samples:[['0:200 220:400','100:101','20:270','20:200'],['0:200','200:270','0:210','-'],['10:350','30:40','0:80 120:290','10:80 120:290']],
  question:'Two windows are cut from a selected shield. What would invalidate a connectivity claim?',
  decisions:['A missing strap cut leaves two islands even when all clip widths pass.','Every positive KEEP overlap proves a complete path.','Two legal-width spans must be one net.'],
  proof:'The geometry and bridge tests answer different questions. Check island identity through both cuts before treating the shield as grounded.'
 },{
  title:'Cut population after a block change',area:'Via integration',layers:'CUT BLOCK LAND CAP',
  brief:'Remove complete CUT shapes that overlap BLOCK. Of the survivors, keep only cuts wholly inside LAND. Verify their width and the CAP enclosure. A cut touching only an endpoint of BLOCK survives.',
  derive:'VALID=miss CUT BLOCK;C=inside VALID LAND',broken:'VALID=sub CUT BLOCK;C=inside VALID LAND',
  direct:s=>[s,'-',s],limits:[32,'enclose',12],links:'M1 CUT M2;M2 UPPER M3',
  samples:[['0:40 60:110','0:5','0:120','60:110'],['0:80 110:150','80:90','20:200','110:150'],['-60:0 30:90','-','-60:0 30:80','-60:0']],
  question:'A colleague proposes clipping partially blocked cuts and measuring the result. How would you demonstrate the difference?',
  decisions:['Place a 1 nm block on one cut and compare retained cut IDs.','Use only cuts fully inside BLOCK.','Compare the cut count only on an empty input.'],
  proof:'A partial block distinguishes whole-cut rejection from clipping. Fully covered cuts disappear in either implementation.'
 },{
  title:'Keepout around a vertical interconnect',area:'Keepout',layers:'TRACE CORE WAIVE EDGE',
  brief:'Grow each CORE span by 20 nm at both ends. Remove that keepout from TRACE, then subtract WAIVE locally. Find thin remnants and narrow gaps between surviving spans.',
  derive:'HALO=grow CORE 20;TRIM=sub TRACE HALO;C=sub TRIM WAIVE',broken:'HALO=grow CORE 10;TRIM=sub TRACE HALO;C=sub TRIM WAIVE',
  direct:s=>[s,'-','-'],limits:[55,'space',50],links:'TRACE BUMP POST;POST BACK PLANE',
  samples:[['0:300','100:120','200:240','0:80 140:200 240:300'],['0:200','40:60 90:130','-','0:20 150:200'],['0:90','110:140','0:10','10:90']],
  question:'Two halos grow into one another. Which result establishes a safe subtraction?',
  decisions:['The union removes the entire shared keepout with no sliver between cores.','A sliver survives wherever the halos overlap.','Both original expanded regions must remain separate.'],
  proof:'Expansion happens per side. Union the overlapping spans before subtraction so removal cannot accidentally toggle the shared region back on.'
 },{
  title:'Metal revision delta',area:'Migration',layers:'OLD NEW APPROVED FRAME',
  brief:'Report added and removed metal symmetrically. Suppress only the part inside APPROVED. Apply width and spacing checks to the remaining change set.',
  derive:'DELTA=xor OLD NEW;C=sub DELTA APPROVED',broken:'DELTA=sub NEW OLD;C=sub DELTA APPROVED',
  direct:s=>[s,'-','-'],limits:[40,'space',35],links:'LOW VA MID;MID VB HIGH',
  samples:[['0:170','70:240','200:215','0:70 170:200 215:240'],['0:160','0:160','-','-'],['-','20:200','80:120','20:80 120:200']],
  question:'A port reports all additions correctly. Which control best tests the missing direction?',
  decisions:['Delete an unapproved island and require its original footprint in C.','Insert another new island.','Approve the entire comparison window.'],
  proof:'A one-way difference can pass all addition-only controls. An uncovered deletion forces the reverse direction to contribute.'
 },{
  title:'Capacitor active plate',area:'Passive devices',layers:'BOTTOM TOP TRIM PASS',
  brief:'Subtract the local trim from the top plate. Intersect the result with the bottom plate. Measure the overlap width and the enclosure of each resulting island by PASS.',
  derive:'PLATE=sub TOP TRIM;C=and BOTTOM PLATE',broken:'PLATE=miss TOP TRIM;C=and BOTTOM PLATE',
  direct:s=>[s,s,'-'],limits:[120,'enclose',36],links:'TOP TV TOPBUS;BOTTOM BV BOTBUS',
  samples:[['0:410','50:470','180:220','50:180 220:410'],['0:100','100:200','-','-'],['0:200','-20:220','0:40 150:180','40:150 180:200']],
  question:'Both capacitor buses now appear in one connected group. Can correct plate geometry justify release?',
  decisions:['Hold and inspect the independent top and bottom paths for a bridge.','Accept because overlap implies electrical contact.','Merge both terminals in the source first.'],
  proof:'The overlap sets the active area. The two conductors remain distinct electrical terminals in this model.'
 },{
  title:'Floating fill near a clock',area:'Fill',layers:'FILLA FILLB TIED CLOCK',
  brief:'Merge the two fill purposes before rejecting any complete merged island overlapping TIED. Measure floating island width and the separation from disjoint CLOCK spans.',
  derive:'ALLF=or FILLA FILLB;C=miss ALLF TIED',broken:'ALLF=or FILLA FILLB;C=sub ALLF TIED',
  direct:s=>['-',s,'-'],limits:[65,'external',125],links:'FILLA FVA GND;FILLB FVB GND',
  samples:[['0:100 320:390','100:300','20:30','320:390'],['0:80','100:180','80:100','0:80 100:180'],['40:100','0:70 120:250','90:95','120:250']],
  question:'The tie touches one half of a merged fill island. Which issue can a per-purpose filter create?',
  decisions:['It can retain a connected half and falsely call it floating.','It always leaves the same population.','It converts a spacing check to an enclosure check.'],
  proof:'Merge before classifying connectivity. Two abutting source spans are one island under this exercise’s convention.'
 },{
  title:'Passivation window erosion',area:'Packaging',layers:'OPENING PAD EXCLUDE RING',
  brief:'Intersect pad and opening first. Shrink each shared span by 10 nm per side, discard collapsed spans and subtract EXCLUDE locally. Check width and disjoint RING clearance.',
  derive:'COMMON=and PAD OPENING;INSET=shrink COMMON 10;C=sub INSET EXCLUDE',broken:'COMMON=and PAD OPENING;INSET=shrink COMMON 5;C=sub INSET EXCLUDE',
  direct:(s,expand)=>[expand,expand,'-'],limits:[90,'external',65],links:'PAD BOND CAP;CAP BALL PIN',
  samples:[['0:200','30:220','90:110','40:90 110:190'],['0:20 60:81','0:120','-','70:71'],['0:240','10:80 120:220','-','20:70 130:210']],
  question:'The common span is exactly 20 nm long. Which comparison should you demand?',
  decisions:['C must be empty and a 21 nm control must leave a 1 nm span.','Both cases must retain 10 nm.','Keep a zero-width marker as a new conductor.'],
  proof:'Each edge consumes 10 nm. The collapsed interval is removed before any measurement.'
 },{
  title:'High-voltage tap selector',area:'Reliability',layers:'CONTACT WELL HVZONE FENCE',
  brief:'Intersect WELL with HVZONE. Keep complete contacts with positive overlap against that intersection. Check the resulting contact width and internal gaps.',
  derive:'TARGET=and WELL HVZONE;C=hit CONTACT TARGET',broken:'TARGET=or WELL HVZONE;C=hit CONTACT TARGET',
  direct:s=>[s,s,s],limits:[48,'space',75],links:'CONTACT C0 MET1;MET1 C1 RAIL',
  samples:[['0:90 100:200','0:160','120:260','100:200'],['0:220','0:100','100:160','-'],['0:70 100:160','50:170','60:110','0:70 100:160']],
  question:'A contact crosses WELL and HVZONE at different positions. Is that sufficient?',
  decisions:['No. Demand a single position where all three overlap.','Yes. Two independent overlap flags suffice.','Yes, provided the contact is wider than the gap.'],
  proof:'Two independent selections can count a contact with no triple overlap. The disjoint-zone control catches that mistake.'
 },{
  title:'Seal-ring repair handoff',area:'Boundary',layers:'SEAL REPAIR LEGAL KEEP',
  brief:'Combine seal and repair metal. Accept whole merged runs only when fully inside LEGAL. Check minimum width and the two margins to KEEP for contained runs.',
  derive:'RING=or SEAL REPAIR;C=inside RING LEGAL',broken:'RING=or SEAL REPAIR;C=and RING LEGAL',
  direct:s=>[s,'-',s],limits:[105,'enclose',28],links:'SEAL A1 BRIDGE;BRIDGE A2 RETURN',
  samples:[['0:120','110:260','0:220','-'],['0:120 160:300','120:160','0:300','0:300'],['0:160','190:350','10:360','190:350']],
  question:'The width report becomes clean after extending a repair across LEGAL. What must the reviewer examine first?',
  decisions:['Compare the selected population before and after the change.','Declare the repair successful because no width marker remains.','Relax the margin to recover the original count.'],
  proof:'A merged run crossing the legal boundary drops out of the population entirely. A clean width check can hide this loss.'
 }
];
