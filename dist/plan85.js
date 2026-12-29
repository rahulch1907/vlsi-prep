'use strict';
const target85=()=>personal85().goals[data.mode];
const distance85=(a,b=dayKey())=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const remain85=g=>distance85(g.date)>0?many(distance85(g.date),'day')+' left':distance85(g.date)===0?'Interview today':'Interview date passed';
function schedule85(company,job,date,minutes,start=dayKey()){
 const n=distance85(date,start);
 if(!day85(date)||n<0||n>365||!Number.isFinite(minutes)||minutes<15||minutes>360)throw Error('Choose a date within one year and a daily budget of 15 minutes to 6 hours.');
 const length=Math.max(1,n),role=targetJobs[job],companyTerms=same85(company);
 const pool=all85().filter(q=>!q.key);
 const ranks=q=>{
  const s=level85(q),c=face85(q.id),a=diary49().entries[q.id];
  return (c.due&&c.due<=start?120:0)+[18,28,-15,70,-50][s]+(q.personal85?25:0)+
    (companyTerms&&q.personal85&&q.direct.includes(companyTerms)?55:0)+(role?.topics.includes(q.sub)?45:0)+(a?.score<60?15:0);
 };
 const groups=topics().map((_,t)=>pool.filter(q=>q.t===t).map(q=>({q,r:ranks(q)})).sort((a,b)=>b.r-a.r));
 const assigned=new Set(),days=[];
 for(let i=0;i<length;i++){
  const dateKey=plusDays(start,i),final=i===length-1;
  const mock=n>1&&(i===length-2||(!final&&(i+1)%5===0));
  const budget=final?Math.min(30,minutes):minutes,each=mock?4:5;
  const count=Math.max(1,Math.floor(budget/each)),picked=[],used=new Set();
  const due=personal85().cards;
  for(const q of pool.filter(q=>due[q.id]?.due===dateKey&&!assigned.has(q.id)).slice(0,count)){
   picked.push(q);assigned.add(q.id);used.add(q.family);
  }
  for(let j=picked.length;j<count;j++){
   let options=groups.map((list,t)=>{
    const x=list.find(x=>!assigned.has(x.q.id)&&!used.has(x.q.family)&&(!due[x.q.id]?.due||due[x.q.id].due<=dateKey));
    return x&&{q:x.q,r:x.r-18*picked.filter(q=>q.t===t).length};
   }).filter(Boolean).sort((a,b)=>b.r-a.r);
   if(!options.length){assigned.clear();if(j)break;continue}
   const q=options[0].q;picked.push(q);assigned.add(q.id);used.add(q.family);
  }
  if(final&&i>0){
   const recall=days.flatMap(d=>d.ids).map(byId).filter(q=>q&&!picked.some(p=>p.id===q.id)).sort((a,b)=>ranks(b)-ranks(a));
   for(const q of recall.slice(0,Math.ceil(count/2))){
    if(picked.length<count)picked.push(q);else{const j=picked.findLastIndex(p=>!due[p.id]?.due&&!recall.includes(p));if(j>=0)picked[j]=q}
   }
  }
  if(!picked.length)picked.push(pool[i%pool.length]);
  const title=final?'Final recall':mock?'Timed mock':i===0?'Baseline and gaps':i%3===2?'Review and defend':picked[0].sub;
  days.push({date:dateKey,title,mock,minutes:budget,ids:picked.map(q=>q.id),done:false});
 }
 return {date,company,job,minutes,start,days};
}
function goalForm85(){
 const g=target85(),job=g?.job??jobIndex();
 show85(g?'Edit interview countdown':'Interview countdown',briefTag75('Personal schedule')+
 '<form class="form85" id="goalForm85">'+field85('Company','company85',g?.company,100,0,true,'Company or interview name')+
 '<label>Target role'+selectBox('job85',[[-1,'All roles'],...targetJobs.map((x,i)=>[i,x.name])],job,'Target interview role')+'</label>'+
 '<div class="pair85"><label>Interview date'+calendar85('interviewDate85',g?.date>=dayKey()?g.date:plusDays(dayKey(),14),'Interview date')+'</label>'+
 '<label>Available each day'+selectBox('budget85',[15,30,45,60,90,120,150,180,240,300,360].map(n=>[n,n<60?n+' min':n/60+(n===60?' hour':' hours')]),g?.minutes||60,'Daily time')+'</label></div>'+
 hint60('The plan prioritizes due reviews, your weak topics, personal questions and the target role. The last session is a short review. Changing a goal replaces its schedule and keeps practice history.')+
 group60('<button type="submit" class="btn primary small">Generate schedule</button>'+foot60('Cancel'))+'</form>');
}
function makeGoal85(){
 try{
  const name=$('#company85').value.trim();if(!name)throw Error('Enter the company or interview name.');
  const g=schedule85(name,+$('#job85').value,$('#interviewDate85').value,+$('#budget85').value);
  if(commit85(()=>{personal85().goals[data.mode]=g})){go('plan');goalPage85()}
 }catch(e){toast(e.message)}
}
function nextDay85(g){
 const today=g.days.find(d=>!d.done&&d.date===dayKey());
 return g.days.indexOf(today||g.days.find(d=>!d.done));
}
function goalStrip85(){
 const g=target85();
 if(!g)return heading85('Interview countdown','Turn a date and a daily time budget into a practice schedule.',entry85('goal85','Set interview date','',true)+entry85('reviews85','Revision queue'));
 const i=nextDay85(g);
 return heading85(g.company+' · '+remain85(g),role49(g.job)+' · '+displayDay(g.date)+' · '+g.days.filter(d=>d.done).length+' / '+g.days.length+' sessions done',
   (i>=0?entry85('day85','Start '+g.days[i].minutes+' min',i,true):'')+entry85('calendar85','View schedule')+entry85('reviews85','Revisions'));
}
function goalPage85(){
 const g=target85();if(!g)return goalForm85();
 const n=g.days.filter(x=>x.done).length,next=nextDay85(g);
 show85('Interview countdown',briefTag75(remain85(g))+'<h2>'+html(g.company)+'</h2>'+hint60(role49(g.job)+' · '+displayDay(g.date)+' · '+n+' of '+g.days.length+' sessions completed')+
 '<progress aria-label="Schedule completion" max="'+g.days.length+'" value="'+n+'"></progress>'+
 group60(entry85('goal85','Edit goal')+entry85('removeGoal85','Remove schedule')+(next>=0?entry85('day85','Start next session',next,true):''))+
 g.days.map((d,i)=>'<section class="v42-block" id="day85-'+i+'"><div class="desk-top">'+chip60((d.date===dayKey()?'Today · ':'')+displayDay(d.date),d.done?'mint':'purple')+'<small>'+d.minutes+' min · '+many(d.ids.length)+'</small></div><h3>'+html(d.title)+'</h3>'+
   hint60([...new Set(d.ids.map(id=>byId(id)?.sub).filter(Boolean))].slice(0,4).join(' · '))+
   group60((d.ids.length?entry85('day85',d.mock?'Start mock':'Practise',i):'')+entry85('dayDone85',d.done?'Done · Undo':'Mark session done',i,!d.done))+'</section>').join(''));
}
function runDay85(i){
 const g=target85(),d=g?.days[i];if(!d)return;
 const rows=d.ids.map(byId).filter(Boolean);if(!rows.length)return toast('No questions left. Edit the schedule to regenerate it.');
 if(modal.open)closeModal();
 start(rows,d.mock?'Mock interview':'Practice',d.mock?d.minutes:0,{name:g.company+' · '+d.title,dayIndex85:i});
}
function dayComplete85(s){
 const d=target85()?.days[s.dayIndex85];
 if(d&&s.i>=s.list.length&&s.list.every((q,i)=>s.ratings[i]||s.answers[i]?.trim()||voice41.take(s,i))){
  d.done=true;save();
 }
}
function dash85(){
 const mine=my85(),rows=all85(),counts=[0,0,0,0,0];
 for(const q of rows)counts[level85(q)]++;
 const n=counts[2]+counts[4],g=target85(),answers=rows.filter(q=>face85(q.id).answer).length;
 return '<section class="card padded overview85"><div class="desk-top"><h2>Preparation overview</h2>'+entry85('weekly85','Weekly report')+'</div>'+
  '<div class="tally85"><strong>'+n.toLocaleString('en-US')+' / '+rows.length.toLocaleString('en-US')+'</strong><span> completed or mastered</span></div>'+
  '<progress aria-label="Completed or mastered" max="'+rows.length+'" value="'+n+'"></progress>'+
  '<div class="numbers85">'+label85.map((l,i)=>action('filter85','<b>'+counts[i]+'</b><span>'+l+'</span>','',i)).join('')+'</div>'+
  group60(entry85('mine85',mine.length+' personal questions')+entry85('answers85',answers+' saved answers')+entry85('go',data.notes.filter(n=>n.mode===data.mode).length+' notes','notes')+
  entry85(g?'calendar85':'goal85',g?html(g.company)+' · '+remain85(g):'Set interview date','',true))+syncStrip85()+'</section>';
}
function filter85(i){
 go('bank');focusBank35=false;statusFilter='stage85-'+i;refreshBehind();
}
let offset85=0;
function weekData85(offset=0){
 const m=data.mode,to=plusDays(dayKey(),-7*offset),from=plusDays(to,-6),inRange=d=>d>=from&&d<=to;
 const daily=diary49(),rows=all85(),days=Array.from({length:7},(_,i)=>plusDays(from,i));
 const events=personal85().events.filter(([d,career])=>career===m&&inRange(d));
 const scored=events.filter(e=>e[2]==='score');
 const attended=days.map(day=>new Set([...(daily.days[day]||[]),...events.filter(e=>e[0]===day&&e[3]&&['score','status','answer'].includes(e[2])).map(e=>e[3])]));
 const unique=new Set(attended.flatMap(s=>[...s]));
 const statuses=new Map(events.filter(e=>e[2]==='status').map(v=>[v[3],v[4]]));
 const topic=topics().map((name,i)=>{
  const qs=rows.filter(q=>q.t===i),ids=new Set(qs.map(q=>q.id));
  const scores=scored.filter(e=>ids.has(e[3])).map(e=>e[4]);
  return {name,n:qs.filter(q=>unique.has(q.id)).length,review:qs.filter(q=>statuses.get(q.id)===3).length,avg:scores.length?average49(scores)+'%':'—'};
 });
 const mean=scored.length?average49(scored.map(e=>e[4]))+'%':'—';
 const weak=topic.filter(t=>t.n).sort((a,b)=>b.review-a.review||parseFloat(a.avg)-parseFloat(b.avg))[0];
 const summary=[
 ['Questions practised',unique.size],['Active days',attended.filter(s=>s.size).length+' / 7'],
 ['Marked done',[...statuses.values()].filter(n=>[2,4].includes(n)).length],['Flagged for revision',[...statuses.values()].filter(n=>n===3).length],
 ['Mock interviews',data.mocks.filter(v=>v.mode===m&&inRange(v.date)).length],['Scored answer average',mean],
 ['Notes updated',data.notes.filter(n=>n.mode===m&&inRange(n.date)).length],['Answers saved',new Set(events.filter(e=>e[2]==='answer').map(e=>e[3])).size]
 ];
 return {from,to,summary,topic,days:days.map((d,i)=>[d,attended[i].size]),tip:weak?'Revisit '+weak.name+' and defend one answer with a different example.':'Complete a practice session to identify a focus area.'};
}
function weekly85(offset=0){
 offset85=Math.max(0,Math.min(51,offset));
 const w=weekData85(offset85);
 show85('Weekly performance',briefTag75(displayDay(w.from)+' – '+displayDay(w.to))+
 group60((offset85<51?entry85('weekMove85','Earlier week',offset85+1):'')+(offset85?entry85('weekMove85','Later week',offset85-1):'')+entry85('pdf85','Download PDF','',true))+
 '<div class="metrics85">'+w.summary.map(([h,v])=>'<div><strong>'+v+'</strong><small>'+h+'</small></div>').join('')+'</div>'+
 '<h3>Daily activity</h3><div class="daily85">'+w.days.map(([d,n])=>'<div><b>'+n+'</b><small>'+d.slice(5)+'</small></div>').join('')+'</div>'+
 '<h3>Topic breakdown</h3>'+w.topic.map(t=>'<div class="desk-top"><b>'+html(t.name)+'</b><small>'+t.n+' practised · '+t.review+' flagged · '+t.avg+'</small></div>').join('')+
 box60('<b>Next practice</b><p>'+html(w.tip)+'</p>')+hint60('Scores are local estimates. A dash means no scored answers. Detailed history starts in V85. Previous activity is included where available.'));
}
// One-page PDF with standard fonts, real text and byte-correct object offsets.
// Only aggregate counters and fixed topic labels appear in the exported file.
function pdf85(w){
 let s='';
 const clean=t=>String(t).replace(/[–—]/g,'-').replace(/[^ -~]/g,' ').replace(/([\\()])/g,'\\$1');
 const rect=(x,y,a,b,c)=>{s+=c+' rg '+x+' '+y+' '+a+' '+b+' re f\n'};
 const ink='0.09 0.10 0.16',muted='0.28 0.30 0.39',violet='0.35 0.24 0.79',pale='0.95 0.94 1';
 const line=(x,y,t,n=11,bold=false,c=ink)=>{s+='BT '+c+' rg /F'+(bold?2:1)+' '+n+' Tf '+x+' '+y+' Td ('+clean(t)+') Tj ET\n'};
 rect(0,740,595,102,ink);line(36,809,'VLSI PREP     /     '+roles[data.mode].toUpperCase(),11,true,'0.75 0.71 1');line(36,770,'Weekly performance',24,true,'1 1 1');
 line(368,773,w.from+'  -  '+w.to,12,false,'1 1 1');
 w.summary.forEach(([label,v],i)=>{const x=35+132*(i%4),y=665-Math.floor(i/4)*70;rect(x,y,125,60,pale);line(x+9,y+32,v,18,true,violet);line(x+9,y+12,label,9,false,muted)});
 line(36,565,'Questions by day',15,true);const max=Math.max(1,...w.days.map(r=>r[1]));
 w.days.forEach(([d,n],i)=>{const x=40+i*75,h=64*n/max;rect(x,463,53,Math.max(1,h),n?violet:pale);line(x+2,471+h,n,10,true);line(x,445,d.slice(5),10,false,muted)});
 line(36,410,'Topic breakdown',15,true);['Topic','Practised','Flagged','Avg. score'].forEach((v,i)=>line([36,310,400,491][i],383,v,10,true,muted));
 w.topic.forEach((r,i)=>{const y=354-i*26;if(!(i%2))rect(31,y-7,533,24,'0.97 0.97 0.99');[r.name,r.n,r.review,r.avg].forEach((v,j)=>line([36,310,400,491][j],y,v,10))});
 rect(31,109,533,61,pale);line(43,148,'Next practice',11,true,violet);line(43,125,w.tip,10);
 line(36,77,'Scores are local estimates. A dash means no scored answers. Detailed tracking begins in V85.',10,false,muted);
 line(36,37,"(c) 2027 Chinta Rahul Reddy's VLSI Prep",10,true);line(504,37,'1 / 1',10);
 return document100(s);
}
function document100(s){
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>','<< /Length '+s.length+' >>\nstream\n'+s+'endstream'];
 let pdf='%PDF-1.4\n',index='0000000000 65535 f \n';
 for(const [i,o] of objects.entries()){index+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'}
 return pdf+'xref\n0 7\n'+index+'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
}
