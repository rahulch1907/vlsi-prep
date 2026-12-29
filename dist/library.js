// Each question owns a stable ID. Several roles may reason about the same incident.
// Follow-ups are linked questions and practice checks, never added to the main count.
const specialty=situations.map(list=>[...new Set(list.map(c=>c.sub))]);
const related=situations.map((list,t)=>Object.fromEntries(specialty[t].map(s=>[s,list.filter(c=>c.sub===s)])));
const originalAreas=[
 [[0,0,2,3,1,0,6,3,2],[1,1,1,6,0,1,1,1,1],[0,0,0,6,0,0,6,0],[1,5,0,3,0,6,1,3],[0,0,5,7,8,9,0],[0,0,1,2,0,3,1]],
 [[9,3,3,2,9,1,6,8,2],[1,7,0,8,9,7,0,1,0],[7,5,7,7,4,4,5],[3,2,7,3,0,3,3],[8,9,9,9,0,8,8],[3,2,1,3,2,3,4]],
 [[0,3,7,2,9,3,2],[9,6,6,7,6,6,0],[7,4,7,5,7,7,7],[3,3,3,3,3,2,3],[9,9,8,9,9,9,8],[4,6,3,4,4,6,4]],
 [[9,7,9,9,0,9,9],[1,6,0,9,1,1,6],[7,7,7,7,7,7,7],[3,4,4,4,3,3,4],[8,8,9,7,8,9,8],[6,7,6,6,4,6,3]]
];
tracks[1][1]='Physical Verification';
tracks[1][3]='Layout & Reliability';
tracks[2][3]='Layout & Correlation';
tracks[3][3]='Layout Delivery';
tracks[3][5]='People & Projects';
for(const q of questions){
 const pos=Number(q.id.split('-')[2]);
 q.sub=specialty[q.t][originalAreas[q.mode][q.t][pos]];
 q.label=tracks[q.mode][q.t];
 q.family=q.id;
 q.kind=q.key?'Multiple choice':'Interview';
}
const pairTypes=['Reasoning','Changed condition','Implementation','Design review','Decision','Field test','Trade-off','Risk'];
function relatedPairs(q){
 const order=[[1,2,0,3,4,5,6,7],[0,1,5,3,2,4,6,7],[2,1,6,4,0,3,5,7],[3,1,4,7,2,0,5,6]][q.mode];
 return order.filter(k=>k!==q.slot&&q.c.pairs[k]).map(k=>q.c.pairs[k]);
}
for(const [mode,t,i,slot] of allocation){
 const c=situations[t][i], [p,a]=c.pairs[slot];
 const id='b'+mode+'-'+t+'-'+i+'-'+slot;
 const kind=t===4&&mode!==3?'Coding':t===5?'Behavioral':pairTypes[slot];
 const q={id,family:t+':'+i,mode,t,sub:c.sub,label:tracks[mode][t],c,slot,kind,choices:[],q:c.story+' '+p,a};
 questions.push(q);
 const [scene,challenge]=relatedPairs(q);
 cases[id]=[...scene,...challenge,c.proof];
}
const questionIndex=new Map(questions.map(q=>[q.id,q]));
const roleBanks=roles.map((_,m)=>{
 const rows=questions.filter(q=>q.mode===m);
 // Round robin by specialty and category. Space out different prompts from the same case.
 const roundRobin=lists=>Array.from({length:Math.max(...lists.map(a=>a.length))},(_,i)=>lists.map(a=>a[i]).filter(Boolean)).flat();
 const byTopic=tracks[m].map((_,t)=>roundRobin(specialty[t].map(s=>rows.filter(q=>q.t===t&&q.sub===s))));
 const featured=['0-1-1','b0-4-0-0','b0-0-0-0','b1-1-17-2','b1-4-0-2','b2-1-17-3','b2-0-3-3','b3-5-100-4','b3-1-17-4'];
 const first=featured.map(id=>questionIndex.get(id)).filter(q=>q?.mode===m);
 return first.concat(roundRobin(byTopic).filter(q=>!first.includes(q)));
});
for(const q of questions){
 q.direct=[q.q,q.sub,q.c?.title].join(' ').toLowerCase();
 q.search=[q.direct,q.label,q.kind,q.a,...cases[q.id]].join(' ').toLowerCase();
}
const questionGroup=q=>q.t+'·'+q.sub;
function bestMatch(q,terms){
 return terms.reduce((n,w)=>n+(q.direct.includes(w)?3:q.search.includes(w)?1:0),0);
}
function findQuestions(rows,filter){
 const words=filter.toLowerCase().trim().split(/\s+/).filter(Boolean);
 if(!words.length)return rows;
 return rows.filter(q=>words.every(w=>w==="rs"?q.deck?.lang==="RS"||/\brs\b/.test(q.search):q.search.includes(w))).sort((a,b)=>bestMatch(b,words)-bestMatch(a,words));
}
function isDebug(q){
 if(q.sp75)return q.mode<3&&q.t!==5&&[2,3].includes(q.slot);
 if(q.sc43)return q.slot===4||q.slot===5;
 if(q.deck||q.kit)return q.kind==="Debugging";
 return q.t<4&&q.c&&q.mode!==3&&/absent|lost|disagree|differ|missing|wrong|unexpected|even though|fail|floating|zero|open |short |excess|break|disappear|twice|change|defect|drop|mismatch|higher|lower|empty|bad |stale|incorrect|error|regression|drift|slow|instead|but |without|shift|off.grid|only |disconnected|warning|unresolved|cannot|won’t|incorrect|issue|appear|reduc|ris[eiy]|worse|invert|near|weak|conflict|increase|decrease|limit|reject|saturat|variation|doub|extra /i.test(q.c.story);
}
// Fixed sets use disjoint openings. Each set avoids repeated cases, even in narrow tracks.
function makeSets(mode){
 const bank=roleBanks[mode].filter(q=>!q.key);
 const used=new Set(),sets=[];
 for(let i=0;i<8;i++)for(let t=0;t<6;t++){
   const pool=bank.filter(q=>q.t===t&&!used.has(q.id));
   const first=pool[i%pool.length],sub=first.sub;
   const ordered=[first,...pool.filter(q=>q.sub===sub),...pool];
   const seen=new Set(),items=[];
   for(const q of ordered)if(!seen.has(q.family)&&items.length<5){seen.add(q.family);items.push(q);used.add(q.id);}
   sets.push({t,name:sub+' · '+(i+1),items});
 }
 for(const [i,name] of ['PDK release review','Cross-functional panel'].entries()){
   const items=[];
   for(let t=i;t<i+5;t++)items.push(bank.find(q=>q.t===t&&!used.has(q.id)));
   items.forEach(q=>used.add(q.id));sets.push({t:-1,name,items});
 }
 return sets;
}
const setLibrary=roles.map((r,m)=>makeSets(m));
