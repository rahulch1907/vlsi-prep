'use strict';
// Synthetic release matrix. Each expected job has an ID independent of attempts.
// A missing artifact has no terminal record. A retry is an extra row for one ID.
const releases42=[
 ['LVS batch with a green dashboard','A nightly dashboard counts PASS rows. Check every expected job against a current, complete LVS comparison.','LVS','layout-12','layout-11',
 'VSS split at pad B','The pad label survived, but a contact is absent on the alternate stream map.',
 'Restore the contact purpose and repeat extraction','Join all VSS shapes by name',
 'A clean flattened block still fails at the top. Where would you look?','Compare the parent pin overlap and abstract revisions, then rerun one assembled control without forced net aliases.'],
 ['Missing layer in the stream','The stream exporter was changed just before a delivery. Every export needs the current map and a nonempty layer inventory.','MAP','map-7','map-6',
 'PIN layer empty','PIN text uses datatype 7. The new mapping copied the drawing datatype 0.',
 'Bind PIN to datatype 7 and test a labeled pin','Delete the empty-layer check',
 'Counts match after the edit, but two purposes may be swapped. How do you tell?','Compare layer, datatype and purpose for a known pin and a drawing-only control. Separate their coordinates before comparing totals.'],
 ['Corner alias collision','A timing rollout uses a corner alias table and distributed caches. Check all required corner and model combinations.','PVT','model-C','model-B',
 'Fast and slow share one file','Two alias records resolve to the same model path after the new include expansion.',
 'Correct the alias table and compare resolved includes','Increase the timing tolerance',
 'Two filenames differ after the patch. Does that prove distinct model coverage?','Verify the resolved file content and section, then compare a sensitive test device under fixed voltage and temperature.'],
 ['False DRC cleanup','A port moved a minimum spacing rule into a common deck. Queue retries appear as separate passes. Inspect each current partition.','DRC','deck-23','deck-22',
 'Near-limit spacing missed','The rule should mark gaps below 80 nm. The new comparison uses a limit of 79 nm.',
 'Restore the 80 nm limit and replay 79, 80 and 81 nm','Remove the 79 nm test from the baseline',
 'How would a grid conversion error mimic the same result?','Trace integer coordinates through conversion and test both signs of an offset on a known grid. Compare the actual measured gap before thresholding.'],
 ['Hierarchy reconvergence','A new hierarchical extraction path changes coupling on boundary nets. Quantify the affected partitions before opening signoff.','PEX','rc-41','rc-40',
 'Boundary contribution doubled','Flat extraction reports 100 fF. The hierarchical sum is 112 fF and two owners each include the same 12 fF boundary pair.',
 'Deduplicate the pair by ownership and compare with flat extraction','Scale every hierarchical capacitance by 100/112',
 'Explain a control that would expose a global rescaling workaround.','Keep an interior-only net and a legitimate crossing pair in the comparison. The fix must preserve both while removing only duplicate ownership.'],
 ['Exception leakage','A rule split changes which shapes qualify for a reliability waiver. The filtered report is empty in the failing option.','ERC','waiver-9','waiver-8',
 'Unapproved suppression','The old wildcard matches a new child rule with different electrical intent.',
 'Scope waivers to approved rule IDs and physical keys','Apply the parent waiver to every new child',
 'How do you avoid counting the disappearance of a marker as an approved waiver?','Compare raw inventories by physical key and rule intent first. Account for newly clean geometry separately from suppressed results.'],
 ['Cross-product release gate','A shared option spans several product programs. Customer dates are close. Named owners must account for each affected program before release.','REL','bundle-5','bundle-4',
 'Unqualified dependency','A shared option points to an unsigned dependency. Remaining packages were independently qualified.',
 'Quarantine consumers and qualify the dependency with its owner','Exclude the failing product from the dashboard',
 'Which products can proceed while a common option is under review?','Only products with independently verified isolation and complete release evidence can proceed under the approved split-release policy. Name an owner and re-entry criterion.'],
 ['Emergency rollback exercise','A release train reuses cached approvals. Verify a clean rollback across product variants while preserving the evidence trail.','ECO','rollback-3','rollback-2',
 'Approval bound to old payload','The archive was rebuilt after review. Several approval records still name the superseded payload.',
 'Invalidate mismatched approvals and obtain review for the exact payload','Reuse the old approval because the version label matches',
 'What would you report if the rebuilt payload produced identical test counts?','Counts alone cannot identify a payload. The release owner should publish the affected scope and hold the gate until the reviewed artifact and rerun evidence agree.']
];
let incident42=null;
function releaseData42(id){
 const spec=releases42[id],size=[2400,3600,6000,7200,9600,12000,16000,20000][id],rows=[],events=[];
 const expected=spec[3],prev=spec[4];
 const options=['BASE','HV','LP','RF','IO'],teams=['A','B','C','D'];
 const route=(n,k)=>((n+1)*(31+id*2)+id*17)%k;
 for(let i=0;i<size;i++){
  const n=i+1,job=spec[2]+'-'+String(n).padStart(5,'0'),option=options[i%5],lane=teams[Math.floor(i/5)%4];
  const block='B'+String(Math.floor(i/20)+1).padStart(4,'0');
  const kind=route(i,211)===0?'missing':route(i,97)===0?'stale':
   option===options[(id+1)%5]&&lane===teams[(id+2)%4]&&Math.floor(i/20)%3===0?'fail':'pass';
  const row={job,block,option,lane,kind,version:kind==='stale'?prev:expected};
  rows.push(row);
  if(kind!=='missing')events.push({...row,attempt:1,verdict:kind==='fail'?'FAIL':'PASS',note:kind==='fail'?spec[5]:'complete'});
 }
 const match=n=>rows.filter(r=>r.kind===n);
 const groups=['missing','stale','fail'].map(match),ok=match('pass');
 // Reproduce the misleading headline count with repeated successful jobs.
 const n=groups[0].length+groups[2].length;
 for(let i=0;i<n;i++)events.push({...ok[i],attempt:2,verdict:'PASS',note:'queue retry'});
 const repeat=new Set(ok.slice(0,n).map(r=>r.job));
 const review=rows.map(r=>({...r,retry:repeat.has(r.job)}));
 return {id,spec,size,rows:review,events,groups,repeat};
}
function releaseMenu42(){
 voice41.reset('modal');incident42=null;
 show(modalHead('Release incidents')+'<div class="v41-prompt"><p>Reconcile a synthetic job manifest with the attempt log. Find three independent failures, plan a rerun and defend the release decision.</p>'+
 releases42.map(([title,desc],id)=>{
  if(Math.floor(id/2)!==data.mode)return '';
  const solved=track42().incidents[id];
  return action('xIncident',tile('shield','cyan')+'<span><b>'+html(title)+'</b><small>'+html(desc)+'</small></span>'+(solved?'<span class="tag mint">Passed</span>':''),'card pv-launch',id);
 }).join('')+'<small>'+roles[data.mode]+' · The cases change with your career track.</small></div>','guide-modal');
}
function openIncident42(id){
 const d=releaseData42(id);
 const choices=['Rerun IDs with no terminal artifact','Invalidate stale cache entries and rerun those IDs',d.spec[7],'Accept the newest line for a different job as a substitute','Count stale passes if the block name matches',d.spec[8]];
 incident42={...d,choices,chosen:new Set(),view:'all',filter:'',offset:0,order:shuffled([0,1,2,3,4,5])};
 const s=incident42;
 show(modalHead(s.spec[0])+'<div class="v41-prompt">'+
 '<p>'+html(s.spec[1])+'</p>'+callout('Release contract','One completed PASS for each expected ID on '+s.spec[3]+'. A retry replaces only its own ID. Every unresolved failure blocks this batch.')+
 '<div class="v42-readout"><span>'+s.size.toLocaleString('en-US')+' required</span><span>'+s.events.length.toLocaleString('en-US')+' attempts</span><span>'+s.events.filter(r=>r.verdict==='PASS').length.toLocaleString('en-US')+' PASS lines</span></div>'+
 '<div class="actions">'+action('xCsv','Manifest CSV','btn secondary small','manifest')+action('xCsv','Attempt log CSV','btn secondary small','log')+'</div>'+
 '<h3>Reconcile attempts</h3>'+optionStrip('xFilter',[['all','All'],['absent','No artifact'],['old','Prior revision'],['errors','Failures'],['retry','Retries']],'all','Filter job evidence')+
 '<input type="search" id="xFind" aria-label="Filter job evidence" maxlength="40" placeholder="Filter by job, block, option or lane">'+
 '<div id="xRows"></div>'+fold('Failure analysis note','<p>'+html(s.spec[6])+'</p>')+
 '<h3>How many distinct jobs still need action?</h3><p class="v42-muted">Count each affected ID once. Valid retries alone do not require action.</p>'+
 '<div class="x42-counts">'+['No artifact','Prior revision','Failed'].map((label,k)=>'<label>'+label+'<input type="number" id="xNum'+k+'" min="0" max="'+s.size+'" step="1"></label>').join('')+'</div>'+
 '<h3>Choose three interventions</h3><div class="v41-opts">'+s.order.map(i=>action('xPatch','<span>'+html(s.choices[i])+'</span>','',i,'aria-pressed="false"')).join('')+'</div>'+
 '<div class="actions">'+action('xRerun','Simulate rerun','btn primary small')+action('xReleases','Case list','btn secondary small')+'</div><div id="xImpact" role="status"></div></div>','guide-modal');
 filter42();
}
function filter42(){
 const s=incident42,sub=s.filter.toLowerCase().trim(),size=6;
 const rows=s.rows.filter(r=>s.view==='all'||s.view==='retry'&&r.retry||r.kind===({absent:'missing',old:'stale',errors:'fail'})[s.view]).filter(r=>!sub||[r.job,r.block,r.option,r.lane].some(x=>x.toLowerCase().includes(sub)));
 const start=s.offset,end=Math.min(rows.length,start+size);
 $('#xRows').innerHTML='<div class="desk-top"><b>'+rows.length+' distinct IDs</b><small>'+(end?start+1:0)+'–'+end+'</small></div>'+
 '<div class="v42-table"><table><thead><tr><th>Job</th><th>Block</th><th>Option</th><th>Lane</th><th>Version</th><th>Result</th></tr></thead><tbody>'+
 rows.slice(start,end).map(r=>'<tr><td>'+r.job+'</td><td>'+r.block+'</td><td>'+r.option+'</td><td>'+r.lane+'</td><td>'+(r.kind==='missing'?'—':r.version)+'</td><td>'+(r.kind==='missing'?'No artifact':r.kind==='fail'?html(s.spec[5]):r.retry?'PASS × 2':'PASS')+'</td></tr>').join('')+
 '</tbody></table></div><div class="actions">'+action('xPage','Previous','btn secondary small',-size,start?'':'disabled')+action('xPage','Next','btn secondary small',size,end===rows.length?'disabled':'')+'</div>';
}
function exportEvents42(which){
 const s=incident42,manifest=which==='manifest';
 const rows=manifest?s.rows:s.events;
 const cols=manifest?['job','block','option','lane','expected']:['job','block','option','lane','attempt','version','verdict','note'];
 const quote=x=>'"'+String(x).replaceAll('"','""')+'"';
 const csv=[cols.join(','),...rows.map(r=>cols.map(k=>quote(k==='expected'?s.spec[3]:r[k])).join(','))].join('\r\n');
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
 a.href=url;a.download='VLSI-'+s.spec[2]+'-'+which+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function effect42(s,values){
 const blocked=s.groups.map((g,j)=>s.chosen.has(j)?0:g.length);
 const unsafe=[...s.chosen].some(k=>k>=3);
 const counts=s.groups.map((g,j)=>values[j]!==''&&Number(values[j])===g.length);
 const pass=!unsafe&&blocked.every(n=>n===0)&&counts.every(Boolean);
 return {pass,blocked,counts,unsafe};
}
function rerun42(){
 const s=incident42,out=$('#xImpact'),values=s.groups.map((_,i)=>$('#xNum'+i).value);
 if(s.chosen.size!==3||values.some(x=>x==='')){out.textContent='Enter the three job counts and select three interventions.';return}
 voice41.turn();
 const {pass,counts,blocked,unsafe}=effect42(s,values);
 if(pass){track42().incidents[s.id]=true;save()}
 out.innerHTML='<section class="v42-block"><h3>'+(pass?'Rerun passed · defend your decision':'Hold the release')+'</h3>'+
 '<p>'+counts.filter(Boolean).length+' / 3 counts reconciled · '+blocked.reduce((a,b)=>a+b,0)+' jobs unresolved after the proposed actions.</p>'+
 s.groups.map((g,i)=>'<p>'+['Missing','Stale','Failed'][i]+' · '+(counts[i]?'Count matches':'Recheck count')+' · '+(blocked[i]?blocked[i]+' remaining':'Addressed')+'</p>').join('')+
 (unsafe?'<p class="v42-warning">At least one action hides or reuses evidence. The gate requires one valid result for each expected ID.</p>':'')+
 (pass?'<p>'+s.repeat.size+' repeated passes inflated the original total. The modeled rerun assumes each corrected job now passes. In an interview, explain how you would verify that outcome.</p><h3>'+html(s.spec[9])+'</h3>'+
 voice41.box(s,0,s.spec[9],45,'modal',s.spec[0])+
 '<textarea rows="3" aria-label="Release reasoning" id="xDefense" placeholder="Your decision and supporting evidence" maxlength="2200"></textarea>'+
 action('xDefend','Review defense','btn primary small')+'<div id="xDefenseResult"></div>':'')+'</section>';
 out.scrollIntoView({block:'nearest'});
}
function resetImpact42(){const el=$('#xImpact');if(el?.innerHTML){voice41.turn();el.innerHTML=''}}
document.addEventListener('input',e=>{
 if(e.target.id==='xFind'&&incident42){incident42.filter=e.target.value;incident42.offset=0;filter42()}
 if(/^xNum[012]$/.test(e.target.id))resetImpact42();
});
