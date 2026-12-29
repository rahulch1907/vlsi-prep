'use strict';
let pending85=null;
const cols85=['question','topic','subtopic','company','role','difficulty','reference','answer','feedback','notes','status','due'];
function download85(name,blob){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000);
}
function export85(format){
 const rows=my85().map(q=>{
  const x=personal85().mine.find(v=>v.id===q.id),c=face85(q.id);
  return Object.fromEntries(cols85.map((k,i)=>[k,[x.q,topics()[x.t],x.sub,x.company,x.role,x.difficulty,x.guide,c.answer,x.feedback,note85(q.id)?.body,label85[level85(q)],c.due][i]||'']));
 });
 if(format==='json')return download85('My-questions-'+dayKey()+'.json',new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));
 const quote=v=>'"'+v.replace(/^([=+@\-\t\r])/,"'$1").replace(/"/g,'""')+'"';
 download85('My-questions-'+dayKey()+'.csv',new Blob(['\uFEFF'+[cols85,...rows.map(x=>cols85.map(k=>x[k]))].map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
}
function parseCSV85(s){
 const rows=[];let row=[],word='',quote=false,after=false;
 for(let i=0;i<=s.length;i++){
  const ch=s[i]??'\n';
  if(quote){
   if(ch==='"'){if(s[i+1]==='"'){word+='"';i++}else{quote=false;after=true}}else word+=ch;
  }else if(ch===','||ch==='\n'){
   row.push(word.replace(/^'(?=[=+@\-])/,''));
   if(ch==='\n'){if(row.some(v=>v.trim()))rows.push(row);row=[]}
   word='';after=false;
  }else if(ch==='"'&&!word&&!after)quote=true;
  else if(after&&!ch.trim())continue;
  else if(after||ch==='"')throw Error('Check the quotes near CSV row '+(rows.length+1)+'.');
  else word+=ch;
 }
 if(quote)throw Error('Close the quoted CSV field before importing.');
 const head=(rows.shift()||[]).map(s=>s.trim().toLowerCase());
 if(!head.includes('question')||new Set(head).size!==head.length)throw Error('CSV needs unique column names including question.');
 return rows.map((values,i)=>{
  if(values.length!==head.length)throw Error('CSV row '+(i+2)+' has the wrong number of columns.');
  return Object.fromEntries(head.map((k,j)=>[k,values[j]]));
 });
}
function parse85(s,type,t){
 s=s.replace(/^\uFEFF/,'').trim().replace(/\r\n?/g,'\n');
 if(!s||s.length>1600000)throw Error('Enter questions or choose a file up to 1.6 MB.');
 let rows;
 if(type==='auto')type=/^[{\[]/.test(s)?'json':/(^|,)\s*"?question"?\s*(,|$)/i.test(s.split('\n')[0])?'csv':'text';
 if(type==='json'){
  try{rows=JSON.parse(s)}catch{throw Error('Check your JSON. Use an array of questions or objects.')}
  if(!Array.isArray(rows))rows=rows?.questions||[rows];
 }else rows=type==='csv'?parseCSV85(s):s.split('\n').filter(v=>v.trim());
 if(!Array.isArray(rows)||!rows.length||rows.length>1000)throw Error('Import between 1 and 1,000 questions at a time.');
 const seen=new Set(my85().map(q=>same85(q.q))),items=[],skipped=[];
 for(const [i,r] of rows.entries()){
  try{
   if(!(typeof r==='string'||r&&typeof r==='object'&&!Array.isArray(r)))throw Error('Invalid row');
   const x=typeof r==='string'?{question:r}:Object.fromEntries(Object.entries(r).map(([k,v])=>[k.trim().toLowerCase(),v]));
   const get=(key,n)=>{
    const v=x[key]??'';if(typeof v!=='string'||v.trim().length>n)throw Error('Invalid '+key+' (maximum '+n+' characters)');return v.trim();
   };
   const q=get('question',1800)||get('q',1800),topic=get('topic',90);
   if(!q)throw Error('Missing question');
   if(seen.has(same85(q)))throw Error('Duplicate');
   const names=topics().findIndex(k=>same85(k)===same85(topic)),stage=same85(get('status',40));
   const status=label85.findIndex(n=>same85(n)===stage),due=get('due',10);
   if(due&&!day85(due))throw Error('Invalid date');
   const difficulty=get('difficulty',30)||'Medium';
   if(!['easy','medium','hard','leadership'].includes(difficulty.toLowerCase()))throw Error('Unknown difficulty');
   items.push({id:'my-'+id85(),q,mode:data.mode,t:names<0?t:names,sub:get('subtopic',90)||(names<0&&topic)||'Personal',company:get('company',100),role:get('role',100),guide:get('reference',5000)||get('guide',5000),answer:get('answer',5000),notes:get('notes',5000),feedback:get('feedback',2200),difficulty:difficulty[0].toUpperCase()+difficulty.slice(1).toLowerCase(),status:stage==='done'?2:stage==='review'?3:Math.max(0,status),due});
   seen.add(same85(q));
  }catch(e){skipped.push('Row '+(i+1)+' · '+e.message)}
 }
 return {items,skipped};
}
function files85(){
 pending85=null;
 show85('Import and export',briefTag75('My questions')+
 box60('<h3>Export this career</h3>'+hint60('Includes your answers, notes and feedback. Use JSON for exact text or CSV for spreadsheets.')+group60(entry85('export85','Download JSON','json')+entry85('export85','Download CSV','csv')))+
 '<h3>Import into '+html(roles[data.mode])+'</h3><div class="pair85"><label>Format'+selectBox('type85',[['auto','Detect format'],['text','One question per line'],['csv','CSV'],['json','JSON']],'auto','Import format')+'</label><label>Default topic'+selectBox('fileTopic85',topics().map((n,i)=>[i,n]),0,'Default topic')+'</label></div>'+
 '<label>Choose a file<input type="file" id="attach85" accept=".json,.csv,.txt"></label>'+
 field85('Or paste questions','paste85','',1600000,5,false,'One question per line, CSV with headers, or a JSON array')+
 fold('Supported columns',hint60('Only question is required. Use these names for CSV or JSON. Dates use YYYY-MM-DD.')+'<p>'+cols85.join(', ')+'</p>')+
 group60(entry85('preview85','Check import','',true)+foot60('Cancel'))+'<div id="preview85" aria-live="polite"></div>');
}
function preview85(){
 const target=$('#preview85');pending85=null;
 try{
  const p=parse85($('#paste85').value,$('#type85').value,+$('#fileTopic85').value);pending85=p;
  target.innerHTML=box60('<h3>'+p.items.length+' ready · '+p.skipped.length+' skipped</h3>'+
   p.items.slice(0,4).map(x=>hint60(x.q.slice(0,112)+' · '+topics()[x.t])).join('')+
   (p.skipped.length?fold('Skipped rows',p.skipped.map(s=>hint60(s)).join('')):'')+
   (p.items.length?group60(entry85('accept85','Import '+many(p.items.length),'',true)):''));
 }catch(e){target.textContent=e.message}
 target.scrollIntoView({block:'nearest'});
}
function accept85(){
 if(!pending85?.items.length)return toast('Check the import again.');
 const rows=pending85.items;
 if(commit85(()=>rows.slice().reverse().forEach(add85))){
  pending85=null;mineView85();toast(many(rows.length)+' imported');
 }
}
function checkPersonal85(p){
 if(p?.profile100)valid67(object67(p.profile100)&&['name','target'].every(k=>typeof p.profile100[k]==='string'&&p.profile100[k].length<=60));
 valid67(object67(p)&&Array.isArray(p.mine)&&object67(p.cards)&&object67(p.goals)&&Array.isArray(p.replays)&&Array.isArray(p.events));
 const ids=new Set();
 for(const item of p.mine){
  valid67(object67(item)&&/^my-[a-z0-9-]{3,65}$/.test(item.id)&&!ids.has(item.id)&&mode67(item.mode)&&Number.isInteger(item.t)&&item.t>=0&&item.t<7);
  valid67(['q','sub','guide','role','company','difficulty','feedback'].every(k=>typeof item[k]==='string')&&item.q.trim()&&item.q.length<=1800);ids.add(item.id);
 }
 for(const [id,c] of Object.entries(p.cards))valid67((ids.has(id)||questionIndex.has(id))&&object67(c)&&(!c.due||day85(c.due))&&(c.state==null||[0,1,2,3,4].includes(c.state))&&(!c.wins||Array.isArray(c.wins)&&c.wins.every(day85))&&(!c.answer||typeof c.answer==='string'));
 for(const [m,g] of Object.entries(p.goals)){
  valid67(mode67(+m)&&day85(g.date)&&Array.isArray(g.days)&&g.days.length<=366&&Number.isFinite(g.minutes)&&typeof g.company==='string'&&Number.isInteger(g.job)&&g.job>=-1&&g.job<targetJobs.length);
  for(const d of g.days)valid67(day85(d.date)&&Array.isArray(d.ids)&&d.ids.every(v=>typeof v==='string'&&(ids.has(v)||questionIndex.has(v)))&&typeof d.title==='string');
 }
 for(const r of p.replays)valid67(typeof r?.id==='string'&&mode67(r.mode)&&day85(r.date)&&typeof r.title==='string'&&Array.isArray(r.turns)&&r.turns.every(t=>typeof t.ask==='string'&&typeof t.guide==='string'&&typeof t.answer==='string'));
 for(const v of p.events)valid67(Array.isArray(v)&&day85(v[0])&&mode67(v[1])&&typeof v[2]==='string');
 return ids;
}
