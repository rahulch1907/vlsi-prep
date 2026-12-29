'use strict';
// One executable follow-up per automation case in the existing restricted Python runner.
const repairs41=[
 ['Preserve layer aliases','Each input row has a layer name and a canonical layer number separated by whitespace. Return unique NAME/NUMBER strings in lexical order. Preserve aliases and repeated names with different numbers.',
  '    result = set()\n    for row in rows:\n        name, num = row.split()\n        result.add(num)\n    return sorted(result)',
  '    result = set()\n    for row in rows:\n        name, num = row.split()\n        result.add(name + "/" + num)\n    return sorted(result)',
  [['M1 17|PIN 17|M1 17',['M1/17','PIN/17']],['M1 1|M1 1',['M1/1']],['M1 2|M1 19',['M1/19','M1/2']],['M1   10|M1 10',['M1/10']],['A 1|B 2|A 2',['A/1','A/2','B/2']],['',[]]],
  'Explain why using only the number as a key loses data. What would change if datatype were required?'],
 ['Reconcile conflicting retries','Each row is JOB ATTEMPT VERDICT. Return the sorted IDs whose highest numeric attempt has conflicting PASS and FAIL records. Ignore older attempts regardless of arrival order.',
  '    status = {}\n    for row in rows:\n        job, attempt, verdict = row.split()\n        status[job] = verdict\n    return []',
  '    top = {}\n    seen = {}\n    jobs = set()\n    for row in rows:\n        job, attempt, verdict = row.split()\n        jobs.add(job)\n        top[job] = max(int(attempt), top.get(job, 0))\n        seen[job + "/" + str(int(attempt)) + "/" + verdict] = 1\n    bad = []\n    for job in sorted(jobs):\n        prefix = job + "/" + str(top[job]) + "/"\n        if seen.get(prefix + "PASS", 0) and seen.get(prefix + "FAIL", 0):\n            bad.append(job)\n    return bad',
  [['A 1 PASS|A 1 FAIL',['A']],['B 10 PASS|B 2 PASS|B 2 FAIL',[]],['A 3 FAIL|A 3 FAIL',[]],['Z 4 PASS|B 1 PASS|Z 4 FAIL|B 1 FAIL',['B','Z']],['J 10 PASS|J 2 PASS|J 10 FAIL',['J']],['',[]]],
  'What extra state would allow a single-pass reducer to forget obsolete attempts?'],
 ['Detect an unsorted shard','Before a k-way merge, verify numeric ordering within each input stream. Each row contains a shard ID and an integer key. Rows from different shards may interleave. Return the first 1-based row number breaking nondecreasing order, or zero.',
  '    last = -1\n    i = 0\n    for row in rows:\n        shard, key = row.split()\n        i += 1\n        if int(key) < last:\n            return i\n        last = int(key)\n    return 0',
  '    last = {}\n    i = 0\n    for row in rows:\n        shard, key = row.split()\n        i += 1\n        value = int(key)\n        if last.get(shard, value) > value:\n            return i\n        last[shard] = value\n    return 0',
  [['A 10|B 2|A 11|B 1',4],['A 9|A 10|A 10',0],['C -7|C -9',2],['A 1|A 2|A 0|A -1',3],['',0],[Array.from({length:100},(_,i)=>'S'+(i%4)+' '+(i===99?1:i)).join('|'),100]],
  'Why is one previous key per shard sufficient? Explain the memory bound.'],
 ['Find silent coverage gaps','A manifest lists NEED records and the dashboard supplies PASS records. Every row is TYPE ID. Return the number of distinct required IDs with no pass. Unknown passes and duplicates must not inflate coverage. The inputs can be interleaved.',
  '    count = 0\n    for row in rows:\n        kind, job = row.split()\n        if kind == "NEED":\n            count += 1\n        if kind == "PASS":\n            count += -1\n    return count',
  '    required = set()\n    passed = {}\n    for row in rows:\n        kind, job = row.split()\n        if kind == "NEED":\n            required.add(job)\n        if kind == "PASS":\n            passed[job] = 1\n    missing = 0\n    for job in sorted(required):\n        if not passed.get(job, 0):\n            missing += 1\n    return missing',
  [['NEED A|NEED B|PASS A|PASS A',1],['PASS X|NEED A',1],['PASS Z|NEED Z',0],['NEED M|NEED M',1],['NEED M|NEED N|PASS X|NEED T',3],['',0]],
  'What would you report to leadership if missing jobs are from one corner? Name the owner and the release condition.']
].map(([title,brief,starter,solution,tests,probe])=>({lang:'Python',title,brief,starter:'def solve(rows):\n'+starter,solution:'def solve(rows):\n'+solution,probe,tests:tests.map(([input,expected])=>({input:input?input.split('|'):[],expected}))}));
function challenge41(){
 const t=repairs41[data.mode];
 show(modalHead('Code & explain')+'<div class="v41-prompt"><span class="tag mint">'+roles[data.mode]+' · Python</span>'+
 '<h2>'+html(t.title)+'</h2><p>'+html(t.brief)+'</p>'+codeText('Input\n'+t.tests[0].input.join('\n')+'\nExpected  '+JSON.stringify(t.tests[0].expected))+
 '<label>Repair the function<textarea id="vCode" class="code-input" aria-label="Python solution" maxlength="4000" rows="9" spellcheck="false">'+html(t.starter)+'</textarea></label>'+
 '<div class="actions">'+action('vRun','Run 6 tests','btn primary small')+action('vCase','Voice case','btn secondary small',0)+'</div>'+
 '<p class="v41-note">This practice editor uses the local Python subset. Starting the voice case or closing clears this draft and audio.</p>'+
 '<div id="vReport" role="status"></div>'+fold('Supported syntax','<p>'+html(syntaxHints.Python)+'</p>')+fold('Reference solution',codeText(t.solution))+'</div>','guide-modal');
}
function runChallenge41(){
 const t=repairs41[data.mode],runs=checkCode(t,$('#vCode').value),n=runs.findIndex(r=>!r.ok),passed=runs.filter(r=>r.ok).length;
 voice41.turn();
 const out=$('#vReport');
 const question=n<0?t.probe:'Trace the first failing test. Which assumption caused the mismatch and what would you change?';
 out.innerHTML='<h3>'+passed+' / '+runs.length+' passed</h3>'+
 (n<0?'':codeText('Input\n'+(t.tests[n].input.join('\n')||'(empty)')+'\nExpected  '+JSON.stringify(t.tests[n].expected)+'\nReceived  '+(runs[n].error||JSON.stringify(runs[n].actual))))+
 '<p>'+html(question)+'</p>'+voice41.box(t,n,question,45,'modal',t.title);
 out.scrollIntoView({block:'nearest'});
}
// Import only canonical fixture results. No native deck, path or design artifact is needed.
function contract41(){
 const {ref,p,root}=portView40(),grade=deckGrade(ref,ref.files);
 const tests=grade.stage.flatMap((set,j)=>set.map((r,i)=>({id:p.checks[j]+'-'+(i+1),name:r.name,want:String(r.want)})));
 return {spec:p.p.title,route:routeText40(routes40[root.route]),tests};
}
function compare41(spec,raw){
 if(raw.length>64000)throw Error('Use a normalized file under 64,000 characters.');
 let obj;try{obj=JSON.parse(raw)}catch{throw Error('Paste the completed JSON template.')}
 if(obj?.spec!==spec.spec||obj?.route!==spec.route||!Array.isArray(obj.results))throw Error('Choose the matching assignment and migration route.');
 const expected=new Map(spec.tests.map(r=>[r.id,r])),seen=new Set(),errors=[];
 for(const r of obj.results){
  if(!r||typeof r.id!=='string'||!expected.has(r.id))throw Error('Unknown fixture. Keep the IDs from the template.');
  if(seen.has(r.id))throw Error('Duplicate fixture '+r.id+'.');
  seen.add(r.id);
  const row=expected.get(r.id);
  if(typeof r.observed!=='string'||!r.observed.trim())errors.push(row.id+' · missing result');
  else if(r.observed.trim()!==row.want)errors.push(row.id+' · '+row.name+' · expected '+row.want+' · received '+r.observed.slice(0,100));
 }
 for(const r of spec.tests)if(!seen.has(r.id))errors.push(r.id+' · missing fixture');
 return {total:expected.size,errors};
}
function external41(){
 const c=contract41(),template={spec:c.spec,route:c.route,results:c.tests.map(({id,name})=>({id,name,observed:''}))};
 show(modalHead('Check external results')+'<div class="v41-prompt"><h3>'+html(c.spec+' · '+c.route)+'</h3>'+
 '<p>Use only the synthetic fixtures from Export handoff. Run equivalent checks separately in your authorized tool. Enter each normalized result as text under “observed”.</p>'+
 '<p class="v41-note">Use the same units, interval order and verdict labels as the fixture reference. Keep the IDs unchanged. This comparison runs locally and clears on close. Leave out project data.</p>'+
 fold('Result format by stage',codeText([...new Set(c.tests.map(t=>t.id.split('-')[0]))].map(k=>k+'  '+Array.from(new Set(c.tests.filter(t=>t.id.startsWith(k+'-')).map(t=>t.want))).slice(0,3).join('  |  ')).join('\n')))+
 '<textarea maxlength="64000" rows="9" id="vResults" aria-label="Normalized JSON results" class="code-input" spellcheck="false" autocomplete="off">'+html(JSON.stringify(template,null,2))+'</textarea>'+
 '<div class="actions">'+action('vCompare','Compare results','btn primary small')+action('vTemplate','Download template','btn secondary small')+'</div>'+
 '<div id="vExternal" role="status"></div><p class="v41-note">This checks fixture values only. It cannot run vendor software, verify report provenance or certify a deck.</p></div>','guide-modal');
}
function externalAction41(download){
 const c=contract41(),out=$('#vExternal');
 if(download){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({spec:c.spec,route:c.route,results:c.tests.map(({id,name})=>({id,name,observed:''}))},null,2)],{type:'application/json'}));
  a.href=url;a.download='VLSI-Prep-fixture-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return;
 }
 try{
  const {total,errors}=compare41(c,$('#vResults').value);
  out.innerHTML='<h3>'+(total-errors.length)+' / '+total+' fixture values matched</h3>'+(errors.length?codeText(errors.join('\n')):'<p>All supplied values agree with the reference.</p>');
 }catch(e){out.textContent=e.message}
 out.scrollIntoView({block:'nearest'});
}
document.addEventListener('input',e=>{
 if(e.target.id==='vCode'||e.target.id==='vResults'){
  const target=e.target.id==='vCode'?'#vReport':'#vExternal';
  const result=$(target);if(result?.innerHTML){voice41.turn();result.innerHTML=''}
 }
});

