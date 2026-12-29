'use strict';
// Independent examples for each algorithm. No additions or renumbering inside
// the older 3,000-item catalog, so editor history remains portable.
function py42(title,pattern,brief,solution,tests,why,probe){
 const input=s=>Array.isArray(s)?s:s===''?[]:s.split('|');
 const starter='def solve(rows):\n    # Return the requested value\n    return 0';
 return {lang:'Python',title,pattern,brief,starter,solution:'def solve(rows):\n    '+solution.replaceAll('\n','\n    '),tests:tests.map(([s,expected])=>({input:input(s),expected})),why,probe};
}
const algorithms42=[
 py42('Contact failure streak','Run length','Each record is PASS or FAIL. Return the longest uninterrupted streak of failures. Empty logs have no failures.',
`best = 0
run = 0
for row in rows:
    if row == "PASS":
        run = 0
        continue
    run += 1
    best = max(best, run)
return best`,[['PASS|FAIL|FAIL|PASS|FAIL',2],['',0],['PASS',0],['FAIL',1],['FAIL|PASS|FAIL',1],[Array(101).fill('FAIL'),101]],
 'Reset only the current run on a pass. Keep the largest value seen so a late pass cannot erase the answer.','What state must be carried across a file boundary?'),
 py42('Layer name collision','First conflicting binding','Records are NAME NUMBER. Repeated identical bindings are fine. Return the first name assigned a second, distinct number, or a dash if none.',
`known = {}
for row in rows:
    name, num = row.split()
    if known.get(name, num) != num:
        return name
    known[name] = num
return "-"`,[['M 1|N 1|M 2','M'],['','-'],['P 1|P 1','-'],['B 7|A 7|B 9|A 8','B'],['A 0|A 3','A'],['U 10|V 10','-']],
 'Store the first binding per name. Sharing a number across names can be legal under this contract.','How would including datatype change the collision key?'),
 py42('Restore a route','Delta decoding','Each line is a signed step from the previous x position. Start at zero. Return the successive absolute positions in order, excluding the initial zero.',
`x = 0
path = []
for step in rows:
    x += int(step)
    path.append(x)
return path`,[['5|-2|0|3',[5,3,3,6]],['',[]],['0',[0]],['-3|-2',[-3,-5]],['5|-5',[5,0]],['10|1|-7|2',[10,11,4,6]]],
 'Each output is a prefix sum. Negative displacements and repeated positions are valid.','How would you recover the steps from absolute positions?'),
 py42('Nested include audit','Prefix balance','A flattened trace contains ENTER and EXIT. Return the 1-based index of the first unmatched EXIT. If none, return -1 when a scope remains open at EOF, otherwise 0.',
`depth = 0
i = 0
for event in rows:
    i += 1
    if event == "ENTER":
        depth += 1
        continue
    depth += -1
    if depth < 0:
        return i
if depth > 0:
    return -1
return 0`,[['ENTER|EXIT|EXIT',3],['',0],['ENTER',-1],['ENTER|ENTER|EXIT|EXIT',0],['EXIT|ENTER',1],['ENTER|EXIT|ENTER',-1]],
 'A final balance of zero can hide an earlier underflow. Check the prefix invariant on each exit.','What extra structure would you need for named scopes?'),
 py42('Merge disabled intervals','Interval union','Each line gives START END in ascending start order, with START ≤ END. Intervals are half-open. Return total covered length, counting overlaps only once.',
`total = 0
first = 1
end = 0
for line in rows:
    a, b = line.split()
    x = int(a)
    y = int(b)
    if first:
        end = x
        first = 0
    total += max(0, y - max(x, end))
    end = max(end, y)
return total`,[['1 9|2 3|6 12|15 17',13],['',0],['-3 0|-1 4',7],['2 2',0],['0 2|2 5',5],['1 3|1 3|1 3',2]],
 'Only a suffix beyond the furthest covered endpoint contributes new length. Track the maximum end even for nested spans.','Would this work on an unsorted stream? Give a counterexample.'),
 py42('Find a balanced window','Prefix sum frequencies','Each row is an integer supply margin delta. Count nonempty contiguous windows with sum zero. Overlapping windows count separately.',
`counts = {}
counts[0] = 1
total = 0
windows = 0
for row in rows:
    total += int(row)
    windows += counts.get(total, 0)
    counts[total] = counts.get(total, 0) + 1
return windows`,[['1|-1|1|-1',4],['0|0|0',6],['',0],['7',0],['3|-1|-2|4',1],[Array(50).fill('0'),1275]],
 'Equal prefix sums bound a zero-sum window. Count previous occurrences before adding this prefix to avoid counting the empty window.','Why seed the initial prefix with one occurrence?'),
 py42('Reserve one license','Greedy scheduling','Each row is START END with START < END, sorted by nondecreasing end time. One license runs one job at a time. A new job may start exactly at the last end. Return the maximum number of jobs.',
`count = 0
end = 0
for line in rows:
    a, b = line.split()
    if count == 0 or int(a) >= end:
        end = int(b)
        count += 1
return count`,[['1 4|0 5|4 6|5 7|6 8',3],['',0],['-5 -2|-2 0',2],['0 1|0 1|1 2',2],['1 10|2 11|3 12',1],['0 2|2 4|4 6|0 7',3]],
 'Choosing the earliest finish leaves at least as much room for later jobs as any alternative first choice.','What changes when each job has a different business value?'),
 py42('Reconstruct a retry queue','Order-preserving cancellation','Records contain QUEUE or CANCEL followed by an ID. Each ID is queued at most once. Return uncancelled IDs in submission order. A cancellation before a submission is ignored.',
`pending = {}
order = []
for row in rows:
    op, name = row.split()
    if op == "QUEUE":
        pending[name] = 1
        order.append(name)
        continue
    pending[name] = 0
out = []
for job in order:
    if pending[job]:
        out.append(job)
return out`,[['QUEUE Z|QUEUE A|CANCEL Z|QUEUE B',['A','B']],['',[]],['CANCEL J|QUEUE J',['J']],['QUEUE C|QUEUE B',['C','B']],['QUEUE P|CANCEL P|CANCEL P',[]],['CANCEL X',[]]],
 'Separate the insertion order from the mutable eligibility map. Repeated cancellation is idempotent.','How would you support requeueing with a new priority?'),
 py42('Bijection of net labels','Two-way mapping','Pairs are ideal and extracted net IDs. Return the first 1-based row causing an ideal split or an extracted merge. Exact repeated pairs are valid. Return zero for a consistent map.',
`forward = {}
back = {}
i = 0
for row in rows:
    i += 1
    a, b = row.split()
    if forward.get(a, b) != b or back.get(b, a) != a:
        return i
    forward[a] = b
    back[b] = a
return 0`,[['A X|B Y|A Z',3],['',0],['A X|A X',0],['B R|C R',2],['A B|B A',0],['X Y|X Y|K L|P Y',4]],
 'Forward uniqueness detects splits. Reverse uniqueness detects merges. Keep separate namespaces for each netlist.','Why could a legal supply alias trigger a false positive?'),
 py42('Dependency audit','Topological order verification','Events are DONE ID or USE ID in scheduler order. USE requires that exact ID to have a preceding DONE. Return a sorted list of distinct IDs used too early, even if they complete later.',
`done = set()
bad = set()
for line in rows:
    event, dep = line.split()
    if event == "DONE":
        done.add(dep)
        continue
    if not (dep in done):
        bad.add(dep)
return sorted(bad)`,[['USE Z|DONE Z|USE Z|USE A',['A','Z']],['',[]],['DONE F|USE F',[]],['USE F|USE F',['F']],['DONE A|USE B',['B']],['DONE E|DONE F|USE E|USE F',[]]],
 'Inspect the set of completed dependencies at the time of each use. A later completion cannot retroactively validate a read.','What if two revisions share the same task ID?'),
 py42('Majority failure family','Candidate elimination','Each line contains a failure category. Return the category appearing in strictly more than half the rows, or a dash. Aim for constant extra space using two passes.',
`candidate = "-"
weight = 0
for row in rows:
    if weight == 0:
        candidate = row
    if candidate == row:
        weight += 1
        continue
    weight += -1
hits = 0
for row in rows:
    if row == candidate:
        hits += 1
if hits * 2 > len(rows):
    return candidate
return "-"`,[['A|B|B|A|B','B'],['','-'],['A|B','-'],['A|B|C|A','-'],['D','D'],['X|Y|Y|Y|Z|Z|Y','Y']],
 'Cancel unequal pairs. A strict majority survives, but a surviving candidate still needs an independent count.','Can you verify a candidate without a replayable input?'),
 py42('Maximum timing excursion','Dynamic programming','Each signed integer is a stage delay deviation. Return the largest sum over a nonempty contiguous path segment. For an empty path only, return zero.',
`i = 0
best = 0
tail = 0
for row in rows:
    x = int(row)
    tail = x + max(0, tail)
    if i == 0 or tail > best:
        best = tail
    i += 1
return best`,[['-5|2|3|-1|4|-10',8],['',0],['-7|-1|-3',-1],['5|-3|6',8],['-9',-9],['1|-1|0|4',4]],
 'A negative prefix cannot improve a later sum. Maintain the best segment ending here and the best anywhere. An empty segment is invalid for nonempty inputs.','How would you recover segment endpoints and break ties?'),
 py42('License capacity peak','Sweep line','Rows are signed license changes, already grouped by timestamp and ordered. The pool starts at zero. Return the peak concurrent licenses used. Return -1 if any prefix becomes negative, even after a valid peak.',
`used = 0
peak = 0
for row in rows:
    used += int(row)
    if used < 0:
        return -1
    peak = max(peak, used)
return peak`,[['3|2|-3|1|-3',5],['',0],['9|-10|4',-1],['1|0|1',2],['-1',-1],['2|-2|2',2]],
 'Budget for the highest prefix, but invalidate a trace that releases unavailable capacity.','Why should equal-time events be combined before reporting peak demand?'),
 py42('Minimum rollout reserve','Worst prefix','Signed rows represent gains or costs in staff-hours. What is the smallest nonnegative initial reserve that keeps every running balance at or above zero?',
`balance = 0
floor = 0
for row in rows:
    balance += int(row)
    floor = min(floor, balance)
return -floor`,[['-3|1|-4|9',6],['',0],['3|-1',0],['-2|-1',3],['4|-5|1',1],['1|-1|1|-1',0]],
 'Offset the minimum prefix by its deficit. Positive net savings can still require an up-front reserve.','How would you demonstrate that a smaller reserve fails?'),
 py42('Two-team handoff','Partition point','Each nonnegative integer is an ordered batch duration. Split into two nonempty consecutive groups. Return the smallest possible difference between group sums, or -1 with fewer than two batches.',
`n = len(rows)
if n < 2:
    return -1
total = 0
for row in rows:
    total += int(row)
best = total
left = 0
i = 0
for row in rows:
    i += 1
    if i == n:
        continue
    left += int(row)
    best = min(best, abs(total - 2 * left))
return best`,[['5|1|2|3',1],['',-1],['8',-1],['0|0',0],['1|99|1',99],['7|3|2|4',2]],
 'The right workload equals total minus the left workload. Test only internal boundaries and retain the smallest imbalance.','When could balancing hours increase the delivery risk?'),
 py42('Approval quorum','Independent reviews','Each row is CHANGE REVIEWER. Every distinct pair is an approval. Return change IDs in the order they first reach three distinct reviewers. A change appears only once.',
`seen = set()
votes = {}
ready = []
for row in rows:
    change, reviewer = row.split()
    key = change + "/" + reviewer
    if key in seen:
        continue
    seen.add(key)
    votes[change] = votes.get(change, 0) + 1
    if votes[change] == 3:
        ready.append(change)
return ready`,[['X A|X B|Y A|Y B|Y C|X C',['Y','X']],['',[]],['X A|X A|X B',[]],['A 1|A 2|A 3|A 4',['A']],['C 1|C 2|C 1',[]],['D A|E B|D B|E A|D C|E C',['D','E']]],
 'Deduplicate per change and reviewer. Emit on the transition to three approvals so extra votes do not duplicate the result. IDs exclude slashes.','How would you handle a reviewer revoking a vote?')
];
let exercise42=null;
function algorithmsMenu42(){
 voice41.reset('modal');exercise42=null;
 const d=track42().code;
 const group=m=>'<section><h3>'+roles[m]+(m===data.mode?' · Your track':'')+'</h3><div class="v41-opts">'+algorithms42.slice(m*4,m*4+4).map((t,k)=>{
  const id=m*4+k;return action('xCode',tile('terminal','mint',18)+'<span><b>'+html(t.title)+'</b><br><small>'+html(t.pattern)+(d[id]?' · '+d[id].n+' / 6':'')+'</small></span>','',id);
 }).join('')+'</div></section>';
 show(modalHead('Algorithm rounds')+'<div class="v41-prompt"><p>Repair a function and defend your approach. Each problem has six tests.</p>'+
 group(data.mode)+fold('Explore other career tracks',roles.map((_,m)=>m===data.mode?'':group(m)).join(''))+'</div>','guide-modal');
}
function editAlgo42(id){
 const t=algorithms42[id],d=track42().code[id];exercise42={id,t};
 show(modalHead(t.title)+'<div class="v41-prompt"><div class="desk-top"><span class="tag mint">Python · '+html(t.pattern)+'</span><small>'+roles[Math.floor(id/4)]+'</small></div>'+
 '<p>'+html(t.brief)+'</p>'+codeText('Input\n'+t.tests[0].input.join('\n')+'\nExpected  '+JSON.stringify(t.tests[0].expected))+
 '<label>Solution<textarea id="xSource" class="code-input" aria-label="Algorithm solution" rows="10" maxlength="4000" spellcheck="false">'+html(d?.src||t.starter)+'</textarea></label>'+
 '<div class="actions">'+action('xRun','Run tests','btn primary small')+action('xCodes','All rounds','btn secondary small')+'</div>'+
 '<p class="v42-muted">Run to save this draft to the current career on this browser. Use only practice code.</p>'+
 '<div id="xTests" role="status"></div>'+fold('Supported Python subset','<p>'+html(syntaxHints.Python)+'</p>')+
 fold('Reference solution',codeText(t.solution)+'<p>'+html(t.why)+'</p>')+'</div>','guide-modal');
}
function runAlgo42(){
 const s=exercise42,t=s.t,src=$('#xSource').value,r=checkCode(t,src),n=r.filter(x=>x.ok).length;
 voice41.turn();track42().code[s.id]={n,src};save();
 const f=r.findIndex(x=>!x.ok),challenge=f<0?t.probe:'Trace test '+(f+1)+'. Which assumption led to the first mismatch?';
 $('#xTests').innerHTML='<div class="v42-block">'+test64(n,6,f)+r.map((x,i)=>fold('Test '+(i+1)+' · '+(x.ok?'Passed':'Review'),codeText('Input\n'+(t.tests[i].input.join('\n')||'(empty)')+'\nExpected  '+JSON.stringify(t.tests[i].expected)+'\nActual  '+(x.error||JSON.stringify(x.actual))),i===f)).join('')+
 '<p>'+html(challenge)+'</p>'+voice41.box(s,f,challenge,45,'modal',t.title)+'</div>';
 $('#xTests').scrollIntoView({block:'nearest'});
}
document.addEventListener('input',e=>{if(e.target.id==='xSource'&&$('#xTests')?.innerHTML){voice41.turn();$('#xTests').innerHTML=''}});
