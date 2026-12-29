// Expected results are independent of the runner. Each starter has a defect.
const codingTasks=[];
const syntaxHints={
 Python:'Write def solve(rows): with spaces for indentation. Use one for loop over rows, if, continue, assignment, +=, return, empty {} or [], field unpacking, indexing, arithmetic, comparisons, in, and, or, not, len, int, str, abs, min, max, sum, set, sorted, .get, .setdefault, .split, .strip, .lower, .upper, .startswith, .add and .append. Use flat values. No imports or comprehensions.',
 Linux:"Read the virtual run.log with a pipeline. Use cat, grep (literal, ^prefix or suffix$, -F -i -v -x), cut -d ' ' -f 2, sort (-r -u -n), uniq (-d), head or tail -n N and wc -l. Each field is separated by one space. Output is compared without a final newline. C sort order.",
 Shell:'Bash arithmetic only. Keep echo "$((…))". Use the given integer variables, parentheses, + - * / % and comparisons. A conditional looks like x > 0 ? x : 0. Division truncates toward zero.',
 Perl:'Return a single numeric expression from a subroutine with pre-bound scalars. Keep return and the final semicolon. Prefix scalars with $. Use arithmetic, comparisons and a conditional such as $x > 0 ? $x : 0.',
 Tcl:'Use one expr {…} with $ variables, integer arithmetic, comparisons, &&, || and a conditional such as $x > 0 ? $x : 0. The exercise inputs are integers.',
 SKILL:'Write the last expression of a procedure with bound numeric arguments. Use variable names without $, parentheses, + - * and numeric comparisons. Branch with if(x > 0 then x else 0). Database calls are unavailable.'
};
function pyTask(title,brief,code,bad,fix,examples,probe,hint){
 const solution='def solve(rows):\n'+code.split('\n').map(s=>'    '+s).join('\n');
 codingTasks.push({lang:'Python',title,brief,solution,starter:solution.replace(bad,fix),tests:examples.map(([text,expected])=>({input:text?text.split('|'):[],expected})),probe,hint});
}
pyTask('Find split nets','Each line names a reference net followed by one extracted fragment. Return the sorted reference nets mapped to more than one distinct fragment. Repeated identical pairs are harmless.',
'first = {}\nsplit = set()\nfor row in rows:\n    ref, net = row.split()\n    first.setdefault(ref, net)\n    if first[ref] != net:\n        split.add(ref)\nreturn sorted(split)',
'!=','==',[['IN IN|IN G_FLOAT|OUT OUT',['IN']],['VDD P|VDD P',[]],['Z 4|B 3|Z 6|B 4|Z 1',['B','Z']],['',[]]],
'Could a short escape this test?','Yes. Reverse the relation and inspect each extracted component for multiple independent reference nets. Check intended aliases first.');
pyTask('Keep the first failure','Records contain status, cell and a one-word reason. Return the first failure reason for INV, or "clean" when none exists. Keep the input order.',
'for line in rows:\n    status, cell, reason = line.split()\n    if status == "FAIL" and cell == "INV":\n        return reason\nreturn "clean"',
'and','or',[['PASS INV ok|FAIL INV open|FAIL INV gate','open'],['FAIL NOR width','clean'],['','clean'],['FAIL INV bulk','bulk']],
'What would change for a report with missing fields?','Check the field count before unpacking. Keep malformed records separate from a clean verdict.');
pyTask('Count unique violations','Each marker has a rule ID and two coordinates. Return the number of distinct complete rows after trimming outer whitespace.',
'found = set()\nfor line in rows:\n    found.add(line.strip())\nreturn len(found)',
'line.strip()','line.split()[0]',[['M1 2 3|M1 1 2|M1 2 3',2],[' VIA 0 0 |VIA 0 0',1],['',0],['M2 1 2|M1 1 2',2]],
'What if the file is larger than available memory?','Externally sort normalized records and count adjacent changes. Preserve rule identity and coordinate units.');
pyTask('Flag narrow wires','Rows contain layer and width in database units. Count M1 wires strictly narrower than 80 units.',
'total = 0\nfor line in rows:\n    layer, width = line.split()\n    if layer == "M1" and int(width) < 80:\n        total += 1\nreturn total',
'< 80','<= 80',[['M1 79|M1 80|M2 50',1],['M1 81|M1 80',0],['M1 9|M1 70',2],['',0]],
'Would you deploy this as a width checker?','This example consumes existing measurements. A layout check must determine the relevant edges, exceptions, width context and qualified process rule.');
pyTask('Group marker totals','Each line is a rule and its new marker count. Sum every contribution for VIA1 and return zero if missing.',
'counts = {}\nfor row in rows:\n    name, n = row.split()\n    counts[name] = counts.get(name, 0) + int(n)\nreturn counts.get("VIA1", 0)',
'counts.get(name, 0) + ','',[['VIA1 4|M1 8|VIA1 7',11],['M1 1',0],['VIA1 0|VIA1 2|VIA1 0',2],['',0]],
'How do you prevent double counting retried jobs?','Key by run, test and attempt. Select the accepted attempt before aggregation.');
pyTask('Find untested cells','Each row starts with PLAN or DONE, followed by a cell. Return sorted, unique planned names without a completion. Records can arrive out of order.',
'plan = set()\ndone = set()\nfor row in rows:\n    state, cell = row.split()\n    if state == "PLAN":\n        plan.add(cell)\n    if state == "DONE":\n        done.add(cell)\nmissing = []\nfor cell in plan:\n    if not cell in done:\n        missing.append(cell)\nreturn sorted(missing)',
'not cell in','cell in',[['PLAN NOR|PLAN INV|DONE INV',['NOR']],['DONE INV|PLAN INV',[]],['PLAN X|PLAN A|PLAN X',['A','X']],['',[]]],
'Can a completion prove the run passed?','Completion and correctness are different fields. Require a current verdict and distinguish execution errors from mismatches.');
function numeric(lang,title,brief,vars,starter,solution,rows,probe,hint){
 const wrap=x=>({Shell:'echo "$(('+x+'))"',Tcl:'expr {'+x+'}',Perl:'return '+x+';',SKILL:x})[lang];
 const names=vars.split(' ');
 const tests=rows.map(row=>({input:Object.fromEntries(names.map((key,i)=>[key,row[i]])),expected:row.at(-1)}));
 codingTasks.push({lang,title,brief,tests,starter:wrap(starter),solution:wrap(solution),probe,hint});
}
numeric('Tcl','Gate a signoff job','Return 1 only for a finished report with zero mismatches and zero tool errors. Otherwise return 0.','done mismatches errors',
'$done && $mismatches == 0 ? 1 : 0','$done && $mismatches == 0 && $errors == 0 ? 1 : 0',[[1,0,0,1],[0,0,0,0],[1,0,2,0],[1,2,0,0]],
'Why is an exit code alone insufficient?','The command may have run successfully while the design still has mismatches. Check the report identity and completeness separately.');
numeric('Tcl','Compute enclosure','An inner cut is bracketed by left and right metal extensions. Return the smaller extension in grid units.','left right',
'$left > $right ? $left : $right','$left < $right ? $left : $right',[[4,8,4],[8,4,4],[2,2,2],[0,1,0]],
'Which edges are missing from this model?','The vertical pair and any direction-specific conditions must also be checked against the applicable rule.');
numeric('Tcl','Count corner jobs','Each cell gets every combination of voltage and temperature. Add the stated number of shared control runs once.','cells volts temps controls',
'$cells * ($volts + $temps) + $controls','$cells * $volts * $temps + $controls',[[3,2,4,1,25],[0,2,4,2,2],[1,1,1,0,1],[4,3,3,4,40]],
'When would the product overestimate the plan?','Some corner combinations may be unsupported. Build the legal scenario list first and preserve explicit skips.');
numeric('Tcl','Check grid alignment','Return 1 if both nonnegative coordinates are multiples of the positive grid, otherwise 0.','x y grid',
'$x % $grid == 0 || $y % $grid == 0 ? 1 : 0','$x % $grid == 0 && $y % $grid == 0 ? 1 : 0',[[6,8,2,1],[6,7,2,0],[0,0,5,1],[3,4,2,0]],
'What if the grid has a shifted origin?','Subtract the origin in the same integer units before the remainder test.');
numeric('Perl','Classify stale output','Return 2 for an incomplete report, 1 for a complete report older than launch and 0 otherwise. Timestamps are integers.','complete report launch',
'$complete == 0 ? 2 : $report <= $launch ? 1 : 0','$complete == 0 ? 2 : $report < $launch ? 1 : 0',[[0,80,100,2],[1,99,100,1],[1,100,100,0],[1,101,100,0]],
'What is stronger than timestamps?','Record a run identifier inside the output and compare it with the expected invocation.');
numeric('Perl','Measure regression delta','Return the magnitude of the change in failed tests. Both inputs are counts.','old new',
'$new - $old','$new > $old ? $new - $old : $old - $new',[[4,7,3],[7,2,5],[1,1,0],[0,6,6]],
'Can an unchanged count hide a regression?','Compare the identities of introduced and resolved failures as separate sets.');
numeric('Perl','Budget retries','Return remaining launch attempts. The limit includes the first launch. Clamp exhausted budgets at zero.','limit launched',
'$limit - $launched','$launched >= $limit ? 0 : $limit - $launched',[[3,0,3],[3,3,0],[2,4,0],[4,1,3]],
'Which failures should bypass retry?','A deterministic input or rule error needs correction. Reserve bounded retries for transient conditions.');
numeric('Perl','Estimate marker storage','A nonempty report has a fixed header plus 24 bytes per marker. Empty reports are omitted entirely. Return the byte count.','header markers',
'$header + 24 * $markers','$markers == 0 ? 0 : $header + 24 * $markers',[[16,2,64],[16,0,0],[40,3,112],[0,1,24]],
'How would you validate the model?','Measure real output sizes over a range of marker counts and account for optional sections and compression.');
numeric('Shell','Batch regression jobs','Return the number of waves for jobs distributed across a positive number of slots. Count a partial wave.','jobs slots',
'jobs / slots','(jobs + slots - 1) / slots',[[10,3,4],[9,3,3],[0,5,0],[1,8,1]],
'What makes wave count a poor time estimate?','One slow job can dominate a wave. Measure runtime distribution, license waits and dispatch policy.');
numeric('Shell','Choose worker count','Reserve two cores for the host. Use at most one worker per remaining core and one per free license. Return zero if the host has two cores or fewer.','cores seats',
'cores <= 2 ? 0 : cores - 2','cores <= 2 ? 0 : cores - 2 < seats ? cores - 2 : seats',[[8,3,3],[2,3,0],[7,9,5],[16,0,0]],
'What if each worker starts multiple threads?','Budget actual threads and peak memory per worker. Also check the license feature each invocation consumes.');
numeric('Shell','Identify a shard','Map a one-based job ID to a zero-based round-robin shard. The shard count is positive.','job shards',
'job % shards','(job - 1) % shards',[[1,4,0],[4,4,3],[5,4,0],[7,1,0]],
'How do you preserve reproducibility?','Freeze job ordering, shard count and input manifest before restarting the run.');
numeric('Shell','Return a release status','Return 2 if any jobs are missing, otherwise 1 for any failure, otherwise 0.','missing failures',
'failures > 0 ? 1 : missing > 0 ? 2 : 0','missing > 0 ? 2 : failures > 0 ? 1 : 0',[[0,0,0],[0,1,1],[2,1,2],[1,0,2]],
'Why preserve multiple categories?','An incomplete run has different ownership and next steps from a complete run with design failures.');
numeric('SKILL','Size a finger array','Compute the occupied span of n equally wide fingers with gaps only between neighbors. Return zero for an empty array.','n width gap',
'n * (width + gap)','if(n > 0 then n * width + (n - 1) * gap else 0)',[[4,10,2,46],[1,9,3,9],[0,5,2,0],[2,6,0,12]],
'What should a production generator validate?','Check integer counts, legal dimensions, grid snapping and any boundaries or contacts excluded from this span.');
numeric('SKILL','Limit a parameter','Clamp the proposed width to the inclusive interval from low to high. Assume low is at most high.','w low high',
'if(w < low then low else w)','if(w < low then low else if(w > high then high else w))',[[2,3,8,3],[8,2,7,7],[4,2,7,4],[2,2,7,2]],
'Should every illegal input be clamped?','Some specifications require rejection. Avoid silently changing electrical intent and make the resolved value visible.');
numeric('SKILL','Check a bounding box','Return the area of a valid rectangle from its minimum and maximum corner coordinates, in squared database units.','x0 y0 x1 y1',
'x1 * y1','(x1 - x0) * (y1 - y0)',[[1,2,4,6,12],[-1,-1,2,3,12],[0,0,4,3,12],[5,5,5,7,0]],
'Why can this overestimate actual metal?','The bounding box includes holes and empty regions. Measure polygon coverage when the distinction matters.');
numeric('SKILL','Mirror a placement','Mirror the x coordinate of a point about a vertical line at axis. Return its new x coordinate.','x axis',
'axis - x','2 * axis - x',[[3,10,17],[-2,0,2],[2,2,2],[7,3,-1]],
'Would this be enough for an instance transform?','Account for orientation, origin, hierarchical transforms and pin accessibility before placing an instance.');
function linux(title,brief,starter,solution,rows,probe,hint){
 codingTasks.push({lang:'Linux',title,brief,starter,solution,probe,hint,tests:rows.map(([s,expected])=>({input:s?s.split(','):[],expected}))});
}
linux('List failing cells','Return unique cell names from FAIL lines in ascending order. Columns are status, cell and cause. One cell per line.',
"grep '^FAIL ' run.log | cut -d ' ' -f 2 | sort","grep '^FAIL ' run.log | cut -d ' ' -f 2 | sort -u",
[['FAIL NOR open,PASS BUF ok,FAIL INV gate,FAIL NOR bulk','INV\nNOR'],['PASS INV ok',''],['FAIL X open','X'],['','']],
'When is grep unsafe for parsing a report?','A report may contain free text or nested sections. Validate the format and match records within the correct section.');
linux('Find repeated markers','Return each repeated marker ID once in ascending order. Input has one ID per line and can be unsorted.',
'uniq -d run.log','sort run.log | uniq -d',[['B,A,B,C,A','A\nB'],['D,D,D','D'],['A,B,C',''],['','']],
'How would you distinguish repeats from separate violations?','Use stable keys that include the rule, geometry and context. IDs alone may be reused between runs.');
linux('Find the worst delay','Return the two largest delay samples in descending order. Samples are nonnegative integers, one per line. Keep duplicates.',
'sort -r run.log | head -n 2','sort -nr run.log | head -n 2',[['90,120,8,100','120\n100'],['7','7'],['10,10,9','10\n10'],['','']],
'What if the input mixes ps and ns?','Parse and normalize units first. Reject malformed records before numeric sorting.');
linux('Count tool errors','Count only lines starting with ERROR followed by a space. A warning that mentions ERROR does not count.',
"grep ERROR run.log | wc -l","grep '^ERROR ' run.log | wc -l",[['ERROR lost,WARN ERROR ignored,ERROR stop','2'],['ERRORS 4','0'],['','0'],['ERROR missing','1']],
'What is the risk of inspecting only the last pipeline status?','The counter can finish even after an upstream read error. Check input access and distinguish an empty match from a failed read.');
function checkCode(task,source){
 return task.tests.map(({input,expected})=>{
  try{
   const actual=typeof runFixture==='function'?runFixture(task,source,input):practiceVM.run(task.lang,source,input);
   return {actual,ok:JSON.stringify(actual)===JSON.stringify(expected)};
  }catch(e){return {ok:false,error:e.message}}
 });
}

// A case can lead into a test using the same evidence, in normalized units.
const caseCode=[0,0,2,3,7,6,17,6,1,4,5,2,4,1,14,5,8,5,10,15,17,12,24,9];
function attached(index,builder,...args){caseCode[index]=codingTasks.length;builder(...args)}
attached(1,pyTask,'Detect merged nets','Each row maps a reference bias net to an extracted island. Return the sorted islands that touch multiple reference nets. Repeated identical pairs are harmless.',
'seen = {}\nmerged = set()\nfor row in rows:\n    ref, island = row.split()\n    seen.setdefault(island, ref)\n    if seen[island] != ref:\n        merged.add(island)\nreturn sorted(merged)',
'merged.add(island)','merged.add(ref)',[['VBP N8|VBN N8',['N8']],['VBP N8|VBP N8',[]],['X A|Y B|Z B|Z A',['A','B']],['',[]]],
'When could two names legitimately reach one island?','Check aliases, tied supplies and the approved connectivity intent before escalating a short.');
attached(2,numeric,'Perl','Check reduced device width','Compare four parallel fingers with a source device. Return 1 when the magnitude of the width difference exceeds tolerance, otherwise 0. Use integer nm.','source count normal last tol',
'$count * $normal == $source ? 0 : 1','($count - 1) * $normal + $last > $source + $tol || ($count - 1) * $normal + $last < $source - $tol ? 1 : 0',[[4800,4,1200,800,5,1],[4800,4,1200,1195,5,0],[4800,4,1200,1206,5,1],[4800,4,1200,1200,5,0]],
'When is summing widths misleading?','Verify the model, effective length, terminal equivalence and qualified reduction rules first.');
attached(3,numeric,'Tcl','Select the spacing rule','For a common projection of 600 nm or more the minimum gap is 110 nm. Otherwise it is 80 nm. Return 1 for a violation and 0 for a pass.','projection gap',
'$gap < ($projection > 600 ? 110 : 80) ? 1 : 0','$gap < ($projection >= 600 ? 110 : 80) ? 1 : 0',[[650,90,1],[599,90,0],[600,90,1],[601,110,0]],
'Which test distinguishes the two rule branches?','Use 600 nm of overlap with a gap between 80 and 109 nm. Then reduce the overlap by one legal grid unit.');
attached(5,pyTask,'Verify standby isolation','Rows contain phase, logic value and driver count. Count unsafe rows. STANDBY requires a low value, RUN allows either 0 or 1, and both phases require exactly one driver.',
'bad = 0\nfor row in rows:\n    mode, value, drivers = row.split()\n    if drivers != "1" or value == "X" or (mode == "STANDBY" and value != "0"):\n        bad += 1\nreturn bad',
'drivers != "1" or ','',[['STANDBY X 0|RUN 1 1',1],['STANDBY 0 1|RUN 0 1',0],['RUN 1 2|STANDBY 0 0',2],['STANDBY 1 1|RUN X 1',2]],
'Does a state table cover the whole handoff?','Transitions can briefly float or contend even when the stable rows are correct. Inspect the switching interval too.');
attached(6,numeric,'Tcl','Apply a coupling threshold','Use integer attofarads. Add the coupling to the endpoint ground capacitance only when coupling falls strictly below the cutoff. Return the new ground value.','ground coupling cutoff',
'$coupling <= $cutoff ? $ground + $coupling : $ground','$coupling < $cutoff ? $ground + $coupling : $ground',[[1300,120,50,1300],[1300,120,200,1420],[1300,120,120,1300],[0,1,2,1]],
'Can this preserve total capacitance but change a delay?','Yes. A coupling branch follows the voltage difference between two nets, while ground is a fixed reference.');
attached(7,numeric,'Tcl','Flag an exposed gate','An unprotected gate fails when perimeter × thickness exceeds 100 × gate area. Lengths are nm and areas are nm². Return 1 for failure.','perimeter thickness area',
'$perimeter * $thickness >= 100 * $area ? 1 : 0','$perimeter * $thickness > 100 * $area ? 1 : 0',[[48000,200,80000,1],[40000,200,80000,0],[39999,200,80000,0],[40001,200,80000,1]],
'Why use multiplication here?','The positive area lets us compare cross-products in integer units without truncating a ratio near the boundary.');
attached(8,pyTask,'Check device flavor','Rows list device ID, expected flavor and extracted flavor. Return the sorted list of mismatched device IDs. Each ID occurs once.',
'bad = []\nfor row in rows:\n    device, expected, actual = row.split()\n    if actual != expected:\n        bad.append(device)\nreturn sorted(bad)',
'actual != expected','actual == expected',[['M1 LVT LVT|M3 LVT SVT|M4 SVT SVT',['M3']],['M4 SVT LVT|M1 LVT SVT',['M1','M4']],['M2 LVT LVT',[]],['',[]]],
'What would a missing instance look like?','A missing instance needs a separate set comparison. These rows contain only devices already paired.');
attached(9,pyTask,'Filter drawing shapes','Each record has purpose and width in nm. Count drawing shapes strictly narrower than 120 nm. Ignore pin markers.',
'total = 0\nfor row in rows:\n    purpose, width = row.split()\n    if purpose == "drawing" and int(width) < 120:\n        total += 1\nreturn total',
'purpose == "drawing"','purpose == "pin"',[['drawing 119|drawing 120|drawing 121',1],['pin 85',0],['pin 30|drawing 125',0],['drawing 80|drawing 90',2]],
'Can you trust a zero total?','Check the number of drawing inputs and run a known violation to prove this branch was exercised.');
attached(10,pyTask,'Detect swapped parent pins','Rows contain a qualified instance pin, expected net and probed net. Return the sorted list of misconnected pins. There are no allowed swaps.',
'bad = []\nfor row in rows:\n    pin, expected, actual = row.split()\n    if expected != actual:\n        bad.append(pin)\nreturn sorted(bad)',
'bad.append(pin)','bad.append(actual)',[['X1.SIG D1 D1|X2.SIG D2 RUN|X2.EN RUN D2',['X2.EN','X2.SIG']],['X2.EN RUN RUN',[]],['X1.EN RUN N1',['X1.EN']],['',[]]],
'How would you avoid blaming a correct child?','Resolve formal-to-actual binding at the parent boundary. Check the transformed physical pin positions against the parent wiring.');
attached(12,numeric,'Perl','Audit a pin map','Each record gives the layer, datatype and number of shapes. Return the number of M2 pin markers for this record. Only 42/8 represents pins.','layer datatype count',
'$layer == 42 ? $count : 0','$layer == 42 && $datatype == 8 ? $count : 0',[[42,0,96,0],[42,8,12,12],[14,8,9,0],[42,8,0,0]],
'What else should a round trip preserve?','Check coordinates and port identity. A shape count alone cannot detect a swapped marker.');
attached(13,pyTask,'Check the switch pin order','The list contains instance calls in the form Xname OUT CTRL VSS WELL SW. Check the literal pin sequence shown for these test cells and return the number of incorrect rows.',
'bad = 0\nfor row in rows:\n    inst, d, gate, s, b, model = row.split()\n    if d != "OUT" or gate != "CTRL" or s != "VSS" or b != "WELL":\n        bad += 1\nreturn bad',
'gate != "CTRL" or ','',[['XU7 OUT CTRL VSS WELL SW',0],['XU7 OUT WELL VSS WELL SW',1],['XU7 CTRL OUT VSS WELL SW|XU8 OUT CTRL WELL VSS SW',2],['',0]],
'Would this work for arbitrary cells?','Use the declared formal order and the design’s intended net bindings. This literal check belongs to a fixed regression fixture.');
attached(14,numeric,'Shell','Fit the contact row','A contact and its share of the spacing and margins need 80 nm. Return the maximum whole number fitting in a nonnegative width in nm. Zero means reject the row.','width',
'(width + 40) / 80','width / 80',[[210,2],[230,2],[240,3],[70,0]],
'Why can rounding to nearest break enclosure?','It can request one more cut than the span allows. Check the two enclosure margins after centering.');
attached(16,numeric,'Shell','Convert database units','A coordinate is expressed in units of old_nm. Return the new integer coordinate in units of new_nm. Conversion is exact for these fixtures.','coordinate old_nm new_nm',
'coordinate','coordinate * old_nm / new_nm',[[100,2,1,200],[600,2,1,1200],[80,1,2,40],[-3,4,2,-6]],
'What if the conversion is inexact?','Choose an explicit grid policy and report any movement of the physical edge. Avoid silent integer truncation.');
attached(17,pyTask,'Audit model sections','Rows contain run ID, requested section and active section. Return the sorted IDs whose resolved section differs.',
'bad = []\nfor row in rows:\n    job, requested, loaded = row.split()\n    if requested != loaded:\n        bad.append(job)\nreturn sorted(bad)',
'bad.append(job)','bad.append(loaded)',[['J1 TT TT|J2 FF TT',['J2']],['K3 SS FF|K1 TT SS',['K1','K3']],['J1 FF FF',[]],['',[]]],
'Can two paths contain the same section name?','Yes. Record the resolved model path and file identity in addition to the section.');
attached(19,numeric,'Perl','Check individual via currents','Currents are in µA. Return 1 if any individual cut exceeds 800 µA, otherwise return 0.','west center east',
'$west + $center + $east > 2400 ? 1 : 0','$west > 800 || $center > 800 || $east > 800 ? 1 : 0',[[1020,580,500,1],[800,800,800,0],[700,810,700,1],[500,500,801,1]],
'What evidence should accompany a passing value?','Record temperature and current conditions, the qualified limit and the total current as a consistency check.');
attached(20,numeric,'SKILL','Balance the first moments','A row has eight cells at positions 0 through 7. Four belong to A and the others to B. Return 1 when both groups have the same centroid, otherwise 0.','a b c d',
'if(a + b + c + d == 12 then 1 else 0)','if(a + b + c + d == 14 then 1 else 0)',[[0,2,4,6,0],[0,3,4,7,1],[1,2,5,6,1],[0,1,2,3,0]],
'Why 14?','The position sum is 28. Equal counts put the two means at 3.5 when each group owns half the sum.');
attached(21,numeric,'Tcl','Estimate rail margin','Compute REF in mV for a 1000 mV source. The two end sections together add 1 Ω to the middle section. Current is in mA.','middle current',
'1000 - $middle * $current','1000 - ($middle + 1) * $current',[[4,10,950],[2,10,970],[1,10,980],[4,0,1000]],
'Why aim for more than 970 mV?','A nominal value at the limit leaves no margin for changes in current or resistance.');
attached(22,numeric,'SKILL','Estimate small-signal gain','Use the low-frequency common-source approximation. The numerical inputs are transconductance in mS and drain resistance in kΩ. Return signed gain in V/V.','gm rd',
'gm * rd','0 - gm * rd',[[1,2,-2],[3,4,-12],[0,3,0],[1,5,-5]],
'What if the measured response is zero?','Check the AC excitation and the input response before interpreting gain. Verify the transistor bias and loading.');
attached(23,numeric,'Perl','Extract the gate slope','Use the difference in current in µA divided by the positive gate step in mV. Return gm in mS at fixed drain voltage.','hi lo step',
'($hi + $lo) / $step','($hi - $lo) / $step',[[201,199,2,1],[240,236,2,2],[100,100,1,0],[120,119,2,0.5]],
'What if drain bias changes during the sweep?','The current change includes a drain-voltage contribution. Repeat with drain, source, bulk and temperature fixed.');
