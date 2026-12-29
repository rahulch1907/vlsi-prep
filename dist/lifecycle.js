'use strict';
// Add career-specific openings, keeping the original fixed interview IDs intact.
const kitAreas=['PDK development','Kit integration','PDK qualification','Release decisions'];
const kitRoles=['Fresher','Engineer','Senior Engineer','Manager'];
function kitAngles(q){
 const row=q.kit.row;
 return [
  ['Pushback',row[11],row[12]],
  ['Changed condition',row[13],row[14]],
  ['Evidence','What would you run and what output would settle the question?',row[15]],
  ['Common trap','What mistake could lead the team to the wrong conclusion?',row[16]],
  ['Example','Show the interviewer a small example of the issue or the check.',row[17]],
  ...kitRoles.flatMap((role,i)=>i===q.mode?[]:[[role+' perspective',row[3+i*2],row[4+i*2]]])
 ].map(([label,p,a])=>({label,p,a,context:row[2]}));
}
function kitGuide(q){
 const r=q.kit.row;
 return [
  ['Spoken answer',[['30-second target · '+r[1],q.a],['What to demonstrate',criteria(q)],['Evidence to bring',r[15]]]],
  ['2-minute answer',[['0–30 sec · First decision',q.a],['30–60 sec · '+r[11],r[12]],['60–90 sec · '+r[13],r[14]],['90–120 sec · Acceptance test',r[15]]]],
  ['Technical detail',[['Engineering approach',r[6]],['Independent review',r[8]],['Decision and responsibility',r[10]],['Common trap',r[16]]]],
  ['Field example',[[r[1],r[2]],['Synthetic example',r[17]],['Evidence',r[15]],['Follow-up · '+r[13],r[14]]]],
  ['8 follow-ups',kitAngles(q).map(turn=>[turn.p,turn.a])]
 ];
}
const kitRows=roles.map((_,mode)=>{
 const newRows=interviewAssets.lifecycle.map((r,i)=>{
  const id='pdk25-'+mode+'-'+i,sub=r[0];
  const q={id,sub,t:0,mode,family:'kit25-'+i,label:tracks[mode][0],choices:[],kind:['Interview','Debugging','Design review','Decision'][mode],q:r[2]+' '+r[3+2*mode],a:r[4+2*mode],kit:{row:r,index:i}};
  q.direct=[q.q,sub,r[1]].join(' ').toLowerCase();
  q.search=[q.direct,'pdk lifecycle',q.a,q.label,q.kind,...r.slice(11)].join(' ').toLowerCase();
  questions.push(q);questionIndex.set(id,q);cases[id]=r.slice(11,16);return q;
 });
 const old=roleBanks[mode];
 const additions=newRows.map((_,i)=>newRows[(i%4)*9+Math.floor(i/4)]);
 roleBanks[mode]=old.flatMap((q,i)=>i>=5&&(i-5)%29===0&&i<5+29*additions.length?[q,additions[(i-5)/29]]:[q]);
 return newRows;
});
