// Synthetic review logs. Expected outputs are computed from typed records before serialization.
function linux38(){
 const tasks=[];
 // Report, event token, hierarchy level, parent, leaf, view, measurement, review question, evidence
 const reports=[
 ['Clock skew','SKEW','tree','clk','sink','slow','skew_ps','What must agree before comparing skew samples?','Use the same launch and capture convention, clock edge and analysis view. A different reference sink can change the reported skew.'],
 ['Hold repair','HOLD_FIX','block','core','ff','fast','buffers','How would you qualify a buffer insertion?','Rerun hold and setup across the required corners. Check transition and capacitance on the edited nets.'],
 ['Power grid','IR_DROP','island','vdd','tap','peak','drop_mV','What can hide a local droop in a block summary?','An average mixes strong and weak taps. Trace the extreme sample to its location, activity interval and supply reference.'],
 ['Via stress','VIA_EM','rail','strap','via','hot','current_uA','Why keep individual via IDs in the original evidence?','Cuts in the same array can carry unequal currents. Compare each cut with the applicable temperature and lifetime limit.'],
 ['Coupling noise','XTALK','bus','data','bit','read','noise_mV','What makes a high noise peak actionable?','Check the victim threshold, pulse width and timing overlap with the receiving window.'],
 ['Metal density','DENSITY','layer','metal','tile','postfill','density_pct','Why retain tile coordinates?','Overlapping windows can cover the same sparse region. Several flags may have a single physical cause.'],
 ['Antenna review','ANTENNA','block','io','gate','etch','ratio_pct','Can the final connected net explain every antenna flag?','Review the connection at the relevant etch step. A protection path on a later layer may still be absent then.'],
 ['Clock crossing','CDC','domain','rx','path','func','fanout','Does low fanout prove a crossing is safe?','Inspect synchronization, reconvergence and the data protocol. A single receiver can still sample an asynchronous transition.'],
 ['Scan integrity','SCAN','chain','scan','segment','shift','flops','How could equal chain lengths conceal a fault?','Compare ordered cell membership and shift connectivity. Swapped segments can leave the length unchanged.'],
 ['Router overflow','OVERFLOW','region','tile','edge','global','excess_tracks','What detail can change the routing diagnosis?','Inspect layer and direction along the flagged edge. A spare vertical track may do little for horizontal demand.'],
 ['Static leakage','LEAK','island','bank','macro','sleep','leak_nA','What should be fixed before comparing leakage?','Hold supply, temperature, process and input state constant. Confirm the same power switches are enabled.'],
 ['Library slew','SLEW','cell','buf','arc','rise','transition_ps','Why might two valid slew measurements differ?','Check the input ramp, load and threshold percentages used to measure the transition.'],
 ['Reset release','RDC','domain','rst','sync','boot','latency_cycles','Does fixed release latency rule out a reset crossing issue?','Review asynchronous assertion, synchronized release and reconvergence at the destination clock.'],
 ['Extraction audit','RCX','block','mem','net','rcmax','cap_fF','Why could two capacitance totals differ for one route?','Check the extraction corner, coupling attribution and treatment of device pin capacitance.'],
 ['Memory repair','MBIST','bank','ram','row','march','bad_bits','Can the bit count alone select a spare row?','Use the failing addresses and spare architecture. Several columns may cluster in one repairable row.'],
 ['Thermal map','THERM','zone','die','sensor','burst','temperature_C','How can a hot spot escape a sensor report?','Check spatial sensor spacing and sample cadence against the location and duration of the workload.'],
 ['Pad discharge','ESD_PATH','ring','pad','clamp','positive','path_mOhm','What else matters beyond path resistance?','Verify polarity, trigger behavior, discharge continuity and current capacity along the complete path.'],
 ['Bump escape','ESCAPE','cluster','bga','bump','dense','vias','What can a small via count miss?','Trace the reference return path and review the escape geometry through each layer transition.'],
 ['Device matching','MATCH','array','pair','device','dc','offset_uV','How would you separate layout bias from random mismatch?','Compare systematic orientation and edge effects with a distribution across independent mismatch samples.'],
 ['LVS review','LVS_DIFF','block','pll','subckt','flat','mismatches','Why can one pin swap generate many findings?','The wrong boundary connection changes the net associations of multiple downstream devices. Check the first divergent port.'],
 ['Fill spacing','FILL_GAP','layer','route','shape','final','gap_nm','What context can change a spacing requirement?','Resolve the applicable width, parallel run length, net relation and edge type from the rule deck.'],
 ['Regression farm','SIM_JOB','pool','farm','job','nightly','elapsed_s','How would you explain a long wall time with little CPU use?','Separate queue, license, I/O and simulation time. Check which interval the logger includes.'],
 ['Power isolation','ISO_CHECK','domain','pwr','port','shutdown','cycles','What evidence supports a correct isolation sequence?','Compare clamp polarity and assertion time with the source shutdown and destination sampling window.'],
 ['Package delay','FLIGHT','channel','ddr','lane','write','flight_ps','Why can two traces of equal length have different delay?','Review dielectric environment, layer changes, vias and launch structures along each path.'],
 ['Placement audit','MOVE','region','row','inst','legal','shift_nm','What should you check after a large displacement?','Compare pre- and post-legalization coordinates, local blockages and the timing paths connected to the moved cell.']
 ];
 const fields=['id','value','view'], orders=['012','021','102','120','201','210'];
 const unique=a=>Array.from(new Set(a)), asc=a=>a.slice().sort(), numeric=(a,dir)=>a.slice().sort((x,y)=>dir*(x-y));
 const runs=a=>a.filter((x,i)=>!i||x!==a[i-1]);
 const doubles=a=>a.filter((x,i)=>x!==a[i-1]&&x===a[i+1]);
 const rep=a=>doubles(asc(a));
 const ids=a=>a.map(r=>r.id), levels=a=>a.map(r=>r.value), groups=a=>a.map(r=>r.parent);
 const full=a=>a.map(r=>r.line);
 const sep="cut -d '/' -f ",parent=sep+'1',leaf=sep+'2';
 const exact="grep ' OPEN$'", active="grep -i ' OPEN$'", live="grep -v ' WAIVED$'";
 const isOpen=r=>r.state.toUpperCase()==='OPEN', isLive=r=>r.state!=='WAIVED';
 const counts='wc -l';
 const stages=['Beginner','Intermediate','Advanced','Expert','Production'];
 const focuses=['Implementation','Debugging','Optimization'];
 reports.forEach(([area,event,group,root,node,view,metric,q,answer],k)=>{
  const layout=Array.from(orders[k%6],j=>fields[+j]);
  const col=name=>"cut -d ' ' -f "+(layout.indexOf(name)+2);
  const id=col('id'),val=col('value'),context=col('view');
  const columnNames=layout.map(f=>f==='id'?group+'/'+node+'[index]':f==='value'?metric:'view');
  const prefix="grep '^"+event+" '", narrowed="grep -F ' "+view+" '";
  const target=root+'/'+node+'[1]', pin="grep -F ' "+target+" '";
  const eventOnly=rows=>rows.filter(r=>r.event===event), watched=r=>r.view===view;
  const header='In time order, run.log contains event '+columnNames.join(' ')+' state. The full path is the ID. ';
  const high=!['FILL_GAP','HOLD_FIX','MATCH','SKEW','SCAN','FLIGHT','RCX','DENSITY','MOVE','ISO_CHECK'].includes(event);
  const order=high?'descending':'ascending', dir=high?-1:1;
  const pick=high?'largest':'smallest', numericSort=high?'sort -nr':'sort -n';
  const flip=k%2===0, option=k%3, key=flip?group:'view', keyCmd=flip?[id,parent]:[context];
  const keyList=rows=>flip?groups(rows):rows.map(r=>r.view);
  // Independent controls include prefix collisions, overlaid reports, retries and split runs.
  const parents=[root,root+'0',root+'1'];
  const names=[[0,1],[1,1],[0,10],[0,2],[2,3],[1,2],[0,3],[2,1],[1,10]];
  const views=[view,view+'_alt','pre_'+view], states=['OPEN','REOPEN','open','CLOSED','WAIVED'];
  function record(index,n,which=0,state=0,ref=false){
   const [g,i]=names[index], par=parents[g], label=node+'['+i+']';
   const r={event:event+(ref?'_REF':''),id:par+'/'+label,parent:par,label,value:n,view:views[which],state:states[state]};
   r.line=[r.event,...layout.map(f=>r[f]),r.state].join(' ');
   return r;
  }
  const sets=[
   [[2,3,1,1],[0,9],[0,9],[1,11,0,2],[4,2,2,0,true],[0,12,0,2],[2,9,0,0],[5,11,1,4],[1,11],[6,21,0,3],[1,3,0,2],[3,5]],
   [[0,50,0,0,true],[4,7,2,2,true],[1,11,1,1,true]],
   [[3,8,2,4]],
   [[1,4,1,2],[0,8,2,0],[4,15,0,4],[1,9,1,2],[8,21,1,1]],
   [[1,3,1,1],[2,1,1,4],[0,2,1,2],[3,8,1,3],[1,23,1,0],[0,4,2,0],[0,4,2,0],[6,2,1,2]],
   [[6,7,0,0],[6,7,0,0],[4,7,0,0],[3,9,1,1],[5,6,0,0],[4,6,0,2],[7,12,0,0],[7,12,0,0],[0,12,0,0],[1,8,0,0],[2,0,0,3,true]],
   [[3,22],[5,2,0,2],[5,2,1,2],[1,11,0,4],[3,7,0,2],[4,22,0,1],[6,2,1,0],[0,14,0,2],[0,3,0,0],[2,1,1,4],[7,15,0,0,true],[3,7,0,2]]
  ].map(rows=>rows.map(args=>record(...args)));
  let seed=987+k*332;
  const random=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
  const journal=[];
  for(let i=0;i<84;i++){
   if(i&&i%11===0){journal.push(journal[i-1]);continue}
   journal.push(record(random(9),random(98)+1,random(5)%3,random(7)%5,random(8)===1));
  }
  sets.push(journal);
  const inputs=sets.map(a=>({input:full(a),events:eventOnly(a),all:a}));
  function pipe(parts){
   return parts.map((cmd,i)=>cmd+(i?'':' run.log')).join(' | ');
  }
  function emit(level,focus,title,request,parts,broken,compute,probe,hint,alternative){
   const solution=pipe(parts);
   const complexity=solution.includes('sort')&&solution.indexOf('sort')>solution.search(/(?:head|tail) -n 7/)&&solution.search(/(?:head|tail) -n 7/)>=0?'O(N) time for N fixed-width rows. The window limits sorting and storage to at most seven rows.':solution.includes('sort')?'For N fixed-width rows, sorting M selected keys costs O(M log M) comparisons after an O(N) scan. A large sort can spill to disk.':solution.includes('tail')?'O(N) time for N fixed-width rows. A tail window of W rows needs O(W) space.':'O(N) worst-case time for N fixed-width rows and constant working space.';
   tasks.push({lang:'Linux',title:area+' · '+title,area,stage:stages[level],focus:focuses[focus],
    brief:header+request,solution,starter:pipe(broken),probe,hint,alternative,complexity,
    tests:inputs.map(({input,events,all})=>{
     const expected=compute(events,all);
     return {input:input.slice(),expected:Array.isArray(expected)?expected.join('\n'):String(expected)};
    })});
  }
  const forEvent='For '+event+' events, ', selected='Select only '+event+' events. ';
  const first=option===0?'first three':option===1?'last three':'first two';
  const preview=option===0?'head -n 3':option===1?'tail -n 3':'head -n 2';
  const take=a=>option===1?a.slice(-3):a.slice(0,option===0?3:2);
  const output=option===0?'IDs':option===1?'views':'complete rows';
  const show=option===0?[id]:option===1?[context]:[];
  emit(0,0,'Preview '+output,forEvent+'print the '+first+' '+output+' in file order. Keep repeats.',
   [prefix,preview,...show],["grep '^"+event+"'",preview,...show],
   a=>take(option===0?ids(a):option===1?a.map(r=>r.view):full(a)),
   'How could a reference export distort the preview?','The name '+event+'_REF starts with the same token. Match the following space to close the event field.',
   option===1?'Keep the three latest rows whose first field matches the event.':'Read whole event tokens and stop once the requested preview is complete.');
  emit(0,1,'Review exact OPEN flags',forEvent+'match the case-sensitive state OPEN exactly. '+(flip?'Count matching rows.':'Print matching IDs in file order, including repeats.'),
   [prefix,exact,flip?counts:id],[prefix,"grep 'OPEN$'",flip?counts:id],
   a=>{const b=a.filter(r=>r.state==='OPEN');return flip?b.length:ids(b)},
   'Why would a suffix search overstate open findings?','REOPEN ends in OPEN. Include the space before the state and anchor its end.',
   'Compare the final field with OPEN using case-sensitive equality.');
  emit(0,0,'Trace '+target,forEvent+'print '+metric+' in time order for the exact ID '+target+'. Include all states and repeats.',
   [prefix,pin,val],[prefix,"grep -F '"+node+"[1] '",val],
   a=>levels(a.filter(r=>r.id===target)),q,answer,
   'Compare the complete ID field with the literal path. Square brackets belong to the name.');
  const distinct=flip?['sort -u']:['sort -u',counts];
  emit(1,2,flip?'List active '+group+' names':'Count active views',selected+'Treat OPEN and open as active. '+(flip?'Print distinct '+group+' names in ascending C order.':'Count distinct active views.'),
   [prefix,active,...keyCmd,...distinct],[prefix,exact,...keyCmd,...distinct],
   a=>{const b=asc(unique(keyList(a.filter(isOpen))));return flip?b:b.length},
   'How can mixed case affect the '+key+' inventory?','Fold case only while matching the state. Preserve spelling when you group '+key+' names.',
   'Track the selected names in a set. Sort its members for a listing or read its size for a count.');
  const top=option===1, rank=top?numericSort+'u':numericSort;
  emit(1,0,'Rank '+view+' readings',forEvent+'use only the exact view '+view+'. Select the three '+pick+' '+metric+' values available, or fewer if necessary. Print them in '+order+' numeric order. '+(top?'Use distinct values.':'Keep repeated values.'),
   [prefix,narrowed,val,rank,'head -n 3'],[prefix,narrowed,val,rank.replace('n',''),'head -n 3'],
   a=>{const b=levels(a.filter(watched));return numeric(top?unique(b):b,dir).slice(0,3)},
   'What could go wrong if a report starts printing unit suffixes?','Normalize every '+metric+' reading into one unit and validate the numeric field before ranking. A numeric prefix alone can be misleading.',
   'Maintain the three best numeric readings while scanning.'+(top?' Ignore a level already in the shortlist.':' Allow equal samples to occupy separate slots.'));
  const runKey=flip?'ID':'view', runCmd=flip?id:context, runList=a=>flip?ids(a):keyList(a);
  emit(1,1,flip?'Trace ID changes':'Count view runs',selected+'Collapse each uninterrupted run of equal '+runKey+' values into one. '+(flip?'Print the resulting IDs in order.':'Count the resulting runs.'),
   [prefix,runCmd,'uniq',...(flip?[]:[counts])],[prefix,runCmd,'sort -u',...(flip?[]:[counts])],
   a=>{const b=runs(runList(a));return flip?b:b.length},
   'Does a return to a previous '+runKey+' create a new run?','Yes. Only neighboring values in the filtered stream merge. Sorting first would destroy the sequence.',
   'Keep one previous value. Emit or count the current value whenever it changes.');
  const window=flip?'head -n 7':'tail -n 7', side=flip?'first':'last', trim=a=>flip?a.slice(0,7):a.slice(-7);
  emit(2,2,'Audit the '+side+' seven lines','Read the '+side+' seven raw rows, or all if fewer. For '+event+' in this window, exclude WAIVED rows and print distinct IDs in ascending C order.',
   [window,prefix,live,id,'sort -u'],[prefix,live,window,id,'sort -u'],
   (a,all)=>asc(unique(ids(eventOnly(trim(all)).filter(isLive)))),
   'Why could two reviewers select different windows?','One may count only matching events. The seven-row boundary here includes other event kinds and waived entries.',
   'Buffer the raw window first, then select events and insert eligible IDs into an ordered set.');
  emit(2,1,'Separate retries from changed records',selected+'Ignore exact duplicate rows. '+(flip?'Print each ID attached to two or more different rows once, in ascending C order.':'Count IDs attached to two or more different rows.'),
   [prefix,'sort -u',id,'sort','uniq -d',...(flip?[]:[counts])],[prefix,id,'sort','uniq -d',...(flip?[]:[counts])],
   a=>{const b=rep(ids(Array.from(new Map(a.map(r=>[r.line,r])).values())));return flip?b:b.length},
   'What evidence would let you call a repeated row a logger retry?','A stable transaction ID or sequence number can establish that two lines describe one emission. Identical content alone leaves that uncertain.',
   'Remember the first full record per ID and mark the ID if a different record arrives.');
  emit(2,0,'Find recurring '+metric+' values',selected+'Drop WAIVED records. Find the '+pick+' '+metric+' values seen at least twice among the remaining rows. Print up to two distinct results in '+order+' numeric order.',
   [prefix,live,val,numericSort,'uniq -d','head -n 2'],[prefix,live,val,numericSort,'head -n 2','uniq -d'],
   a=>numeric(rep(levels(a.filter(isLive))),dir).slice(0,2),
   'Why can a two-row shortlist miss a recurring level?','A single extreme '+metric+' reading can use up a slot. Group all eligible samples and check their frequencies before applying the limit.',
   'Count samples per value, discard counts below two and select the best two remaining keys numerically.');
  const last=flip?'tail -n 1':'head -n 1';
  emit(3,1,'Find the '+(flip?'last repeated '+group:'first repeated ID'),selected+'Keep OPEN and open rows in the exact view '+view+' only. Find the '+(flip?'last':'first')+' run of at least two equal '+(flip?group+' names':'IDs')+' in this filtered stream. Print its '+(flip?group+' name':'ID')+' once, or nothing if absent.',
   [prefix,active,narrowed,id,...(flip?[parent]:[]),'uniq -d',last],
   [prefix,active,narrowed,id,...(flip?[parent]:[]),'uniq',last],
   a=>{const b=a.filter(r=>isOpen(r)&&watched(r)),c=doubles(flip?groups(b):ids(b));return flip?c.slice(-1):c.slice(0,1)},
   'Can a waived row split a burst in this report?','No. Adjacency is defined after selecting open rows in '+view+'. State the boundary explicitly when comparing with a raw log.',
   'Keep a run length and record the name when the length first reaches two.');
  emit(3,2,'Detect returning '+key+' names',selected+'Exclude WAIVED rows and collapse consecutive equal '+key+' names. '+(flip?'Count names that start two or more separate runs.':'List names that start two or more separate runs, once each in descending C order.'),
   [prefix,live,...keyCmd,'uniq',flip?'sort':'sort -r','uniq -d',...(flip?[counts]:[])],
   [prefix,live,...keyCmd,flip?'sort':'sort -r','uniq -d',...(flip?[counts]:[])],
   a=>{const b=rep(runs(keyList(a.filter(isLive))));return flip?b.length:b.reverse()},
   'Why does a long burst give a false recurrence in a frequency table?','A single burst has multiple rows but just one start. Count changes in '+key+' before grouping the starts.',
   'Track the previous name and count run starts by name. Retain only names with multiple starts.');
  const suffix=option===1?'tail -n 3':'head -n 3';
  emit(3,0,'Rank the recent '+view+' sample',selected+'Use the last seven such events or all if fewer, then keep only view '+view+'. Take the '+(option===1?'three largest':'three smallest')+' distinct '+metric+' levels available and print them in '+(option===1?'ascending':'descending')+' numeric order.',
   [prefix,'tail -n 7',narrowed,val,'sort -nu',suffix,...(option===1?[]:['sort -nr'])],
   [prefix,narrowed,'tail -n 7',val,'sort -nu',suffix,...(option===1?[]:['sort -nr'])],
   a=>{const b=numeric(unique(levels(a.slice(-7).filter(watched))),1);return option===1?b.slice(-3):b.slice(0,3).reverse()},
   'Which rows consume the seven slots?','Every '+event+' row occupies a slot regardless of its view. Filtering the view first can bring older samples into the shortlist.',
   'Retain a ring buffer of seven events. Build a sorted set of matching readings from that buffer.');
  emit(4,2,'Audit shared '+node+' labels',selected+'Ignore WAIVED rows. Find '+node+'[index] labels used under at least two distinct '+group+' names. '+(flip?'Print each such label once in ascending C order.':'Print the number of such labels.'),
   [prefix,live,id,'sort -u',leaf,'sort','uniq -d',...(flip?[]:[counts])],
   [prefix,live,id,leaf,'sort','uniq -d',...(flip?[]:[counts])],
   a=>{const b=rep(unique(ids(a.filter(isLive))).map(s=>s.split('/')[1]));return flip?b:b.length},
   'Why would counting local names alone inflate the collision report?','Repeated snapshots under the same '+group+' share a path. Deduplicate each full path before stripping the parent.',
   'Store the first parent per local name and flag it when another parent appears.');
  emit(4,1,'Triage repeated open findings',selected+'Keep OPEN and open rows. Collapse adjacent identical complete rows, then use the last seven remaining rows, or all if fewer. Print '+(flip?'up to two IDs':'up to two views')+' occurring at least twice in this window, once each in '+(flip?'ascending':'descending')+' C order, taking the first two in that order.',
   [prefix,active,'uniq','tail -n 7',runCmd,flip?'sort':'sort -r','uniq -d','head -n 2'],
   [prefix,active,runCmd,'uniq','tail -n 7',flip?'sort':'sort -r','uniq -d','head -n 2'],
   a=>{const rows=a.filter(isOpen).filter((r,i,list)=>!i||r.line!==list[i-1].line);const b=rep(runList(rows.slice(-7)));return (flip?b:b.reverse()).slice(0,2)},
   'Which information disappears if you extract the '+runKey+' before collapsing retries?','Different measurements and state spellings may share a '+runKey+'. Preserve complete lines through retry suppression and the seven-record boundary.',
   'Compare each open row with the previous open row, keep seven surviving records in a queue and count their '+runKey+' values.');
 });
 return tasks;
}
