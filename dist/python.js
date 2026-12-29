// Synthetic report comparisons. Each encoder constructs raw columns for a known
// measurement x. Expected answers use x directly, independently of the Python.
function python38() {
 const domains = [
  // report, area, ID prefix, column names, measurement, Python expression, encoder
  ['Clock skew','Clock trees','CLK','early late','clock arrival spread in ps','late - early',(x,s)=>[150+s,150+s+x]],
  ['Pulse width','Timing','FF','rise_ns fall_ns','high time between these edges in ns','fall_ns - rise_ns',(x,s)=>[60+s,60+s+x]],
  ['Output slew','Timing','PIN','rise_ps fall_ps','slower edge duration in ps','max(rise_ps, fall_ps)',(x,s)=>s%2?[x,Math.max(0,x-s)]:[Math.floor(x/2),x]],
  ['Differential routing','Routing','PAIR','pos_um neg_um','absolute length mismatch in µm','abs(pos_um - neg_um)',(x,s)=>[212+s+(s%2?x:0),212+s+(s%2?0:x)]],
  ['Crosstalk envelope','Signal integrity','RX','low_mv high_mv','larger absolute noise excursion in mV','max(abs(low_mv), abs(high_mv))',(x,s)=>s%2?[-x,Math.floor(x/2)]:[-Math.floor(x/2),x]],
  ['Shield gaps','Routing','BUS','span covered','total unshielded length in µm','span - covered',(x,s)=>[32+s+x,32+s]],
  ['Supply droop','Power integrity','TAP','nominal_mv floor_mv','drop from nominal to minimum supply in mV','nominal_mv - floor_mv',(x,s)=>[900+s,900+s-x]],
  ['Rail ripple','Power integrity','RAIL','vmax vmin','peak-to-peak ripple in mV','vmax - vmin',(x,s)=>[795+s+x,795+s]],
  ['Current sharing','Reliability','VIA','amps_ua cuts','mean current in µA per cut, rounded up for a positive cut count','(amps_ua + cuts - 1) // cuts',(x,s)=>[x*(s+1)-(x?s%3:0),s+1]],
  ['Thermal headroom','Reliability','DIE','limit_c sensor_a sensor_b','degrees Celsius between the hotter sensor and the limit','limit_c - max(sensor_a, sensor_b)',(x,s)=>[105,105-x-s%2,105-x-(s+1)%2]],
  ['Coupling fraction','Extraction','NET','coupled total','percentage of total capacitance due to coupling, rounded down. Both inputs are in aF and total is positive','100 * coupled // total',(x,s)=>[x*10+s,1000]],
  ['Series resistance','Extraction','SEG','wire contact via','series resistance of these three elements in mΩ','wire + contact + via',(x,s)=>{const a=x%(s+1),b=Math.floor((x-a)/3);return [a,b,x-a-b]}],
  ['RC time constant','Extraction','NODE','kohm ff','RC product in ps for resistance in kΩ and capacitance in fF','kohm * ff',(x,s)=>{const a=x%3===0?3:x%2===0?2:1;return s%2?[a,x/a]:[x/a,a]}],
  ['Gate loading','Timing','DRV','pin_ff wire_ff','combined pin and wire load in fF','pin_ff + wire_ff',(x,s)=>[x%(s+1),x-x%(s+1)]],
  ['Matched pair offset','Analog layout','MOS','dx dy','Manhattan distance between two centroids in nm from signed offsets','abs(dx) + abs(dy)',(x,s)=>[s%2?x%(s+1):-(x%(s+1)),x%(s+1)-x]],
  ['Finger balance','Analog layout','BANK','left right dummy','absolute mismatch in active finger counts. Only the left bank includes dummy fingers','abs(left - dummy - right)',(x,s)=>[20+s+(s%2?x:0),20+(s%2?0:x),s]],
  ['Corner spread','Characterization','ARC','ss tt ff','range of the three corner delays in ps','max(ss, tt, ff) - min(ss, tt, ff)',(x,s)=>[100+x+s,100+s+Math.floor(x/2),100+s]],
  ['ADC linearity','Characterization','ADC','sample ideal trim','absolute error in codes after adding trim to sample','abs(sample + trim - ideal)',(x,s)=>[128-s+(s%2?x:-x),128,s]],
  ['Via redundancy','Layout checks','STACK','placed blocked required','number of additional usable cuts needed. Blocked cuts are included in placed','max(0, required - (placed - blocked))',(x,s)=>[25+s-x+(x?0:s),s,25]],
  ['Slot occupancy','Placement','ROW','sites used reserved','free sites after subtracting disjoint used and reserved sites','sites - used - reserved',(x,s)=>[100+s,100-x,s]],
  ['Routing overflow','Routing','BIN','horizontal vertical hcap vcap','total excess tracks across both directions. Spare tracks cannot offset overflow on the other axis','max(0, horizontal - hcap) + max(0, vertical - vcap)',(x,s)=>[40+x%(s+1),30+x-x%(s+1)-(x%(s+1)===x?s:0),40,30]],
  ['Antenna ratio','Layout checks','GATE','metal_area gate_area','metal area divided by positive gate area in the same units, rounded down','metal_area // gate_area',(x,s)=>[(s+1)*x+s,s+1]],
  ['Guard ring gaps','Layout checks','RING','start stop pitch','uncovered length in nm given start and stop grid indices and pitch in nm','(stop - start) * pitch',(x,s)=>{const p=x%2?1:2;return [s,s+x/p,p]}],
  ['Scan imbalance','DFT','CHAIN','longest shortest','difference in scan cell counts','longest - shortest',(x,s)=>[500+s+x,500+s]],
  ['Pattern coverage','DFT','CORE','faults detected excluded','untested eligible faults. Detected and excluded sets are disjoint','faults - excluded - detected',(x,s)=>[400+s,400-x,s]],
  ['Simulation queue','Regression','JOB','submit launch end','queue wait in seconds before launch. Ignore execution time','launch - submit',(x,s)=>[60+s,60+s+x,90+2*s+x]],
  ['Test throughput','Regression','SIM','cycles elapsed_ms','whole cycles per ms rounded down over a positive duration','cycles // elapsed_ms',(x,s)=>[x*(s+2)+1,s+2]],
  ['Waiver backlog','Physical verification','RULE','opened carried closed','unresolved waivers after adding new ones to the prior backlog and removing closures','opened + carried - closed',(x,s)=>[s+x%3,x-x%3,s]],
  ['LVS reconciliation','Physical verification','CELL','layout source merged','absolute device count mismatch after reducing the layout count by merged','abs(layout - merged - source)',(x,s)=>[100+s+(s%2?x:-x),100,s]],
  ['Pin access','Routing','PORT','north south shared','distinct access points across both lists, counting shared points once','north + south - shared',(x,s)=>{const a=x%(s+1);return [a,x-a+Math.floor(a/2),Math.floor(a/2)]}]
 ];
 const group=(rows,field)=>{
  const map=new Map();
  for(const r of rows){
   if(!map.has(r[field]))map.set(r[field],[]);
   map.get(r[field]).push(r);
  }
  return [...map.values()];
 };
 const eco=rows=>rows.filter(r=>r.side==='ECO');
 const ref=rows=>rows.filter(r=>r.side==='REF');
 const values=rows=>rows.map(r=>r.x);
 const ids=rows=>[...new Set(rows.map(r=>r.id))].sort();
 const last=rows=>rows.at(-1).x;
 const total=a=>a.reduce((sum,x)=>sum+x,0);
 const median=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)/2)]:0;
 const paired=rows=>group(rows,'pair').filter(g=>eco(g).length&&ref(g).length);
 const inconsistent=rows=>new Set(values(rows)).size>1;
 const unique=rows=>group(rows,'record').every(g=>!inconsistent(g));
 const latest=rows=>rows.filter(r=>r.rev===Math.max(...rows.map(a=>a.rev))).at(-1).x;
 const constant='O(n) time and O(1) extra space.';
 const keyed='O(n) expected time and O(k) space for k distinct keys.';
 const ordered='O(n + k log k) expected time and O(k) space for k distinct keys.';
 const ranking='O(n log n) time and O(n) space.';
 // A vertical bar in braces marks the two versions of a single line fragment.
 // @ expands into an indented report reader. All other lines are ordinary Python.
 const tasks=[
 ['Trace exact matches','Beginner','Debugging',
 'Return IDs of REF rows measuring exactly TARGET, in input order. Keep repeats.',
 `hits = []
@
    if side == "REF" and x {==|>=} TARGET:
        hits.append(ID)
return hits`,
 (a,t)=>ref(a).filter(r=>r.x===t).map(r=>r.id),
 'Why keep the IDs in a list?','Repeated observations and their order are part of the trace. A set loses both.',
 'O(n) time and O(h) output space for h hits.','Filter the source first with continue, then check the measurement.'],
 ['Track record highs','Beginner','Implementation',
 'Return each strictly new ECO high as a list of measurements in arrival order. Include the first ECO sample, even zero.',
 `highs = []
@
    if side == "ECO" and (len(highs) == 0 or x {>|>=} highs[-1]):
        highs.append(x)
return highs`,
 a=>values(eco(a)).filter((v,i,all)=>all.slice(0,i).every(prev=>v>prev)),
 'How do you handle an initial zero?','Use the absence of a previous high as an explicit condition. Zero is a valid reading.',
 'O(n) time and O(h) output space for h records.','Keep a separate maximum initialized below the allowed range.'],
 ['Find the largest departure','Beginner','Debugging',
 'Across both sources return the ID farthest from TARGET by absolute difference. Keep the earliest row on ties. Return "none" for no rows.',
 `worst = -1
name = "none"
@
    distance = abs(x - TARGET)
    if distance {>|>=} worst:
        worst = distance
        name = ID
return name`,
 (a,t)=>a.slice().sort((p,q)=>Math.abs(q.x-t)-Math.abs(p.x-t))[0]?.id??'none',
 'Why initialize the distance below zero?','Even an exact match must win if it is the first sample. A zero sentinel and strict comparison would skip it.',
 constant,'Handle the first row explicitly before comparing later distances.'],
 ['Balance the two reports','Beginner','Implementation',
 'Return the ECO measurement sum minus the REF measurement sum. Include every row, even a repeated delivery. Empty input gives zero.',
 `balance = 0
@
    if side == "REF":
        balance += {-x|x}
        continue
    balance += x
return balance`,
 a=>total(values(eco(a)))-total(values(ref(a))),
 'Can a zero balance certify equivalence?','No. Opposite changes can cancel and equal sums can hide missing keys. Join by ID and revision to inspect individual differences.',
 constant,'Accumulate independent source totals and subtract once after the loop.'],
 ['Choose the lower median','Intermediate','Implementation',
 'Return the lower median of all ECO measurements with repeats. For even counts take the smaller middle value. Return zero without ECO rows.',
 `data = []
@
    if side == "ECO":
        data.append(x)
if len(data) == 0:
    return 0
return sorted(data)[({len(data) - 1|len(data)}) // 2]`,
 a=>median(values(eco(a))),
 'Why specify which median to use?','With an even sample count, the average of two central readings may never occur. This rule returns an observed reading.',
 ranking,'For a small bounded integer range, count values in bins and scan cumulative frequencies.'],
 ['Count duplicate deliveries','Intermediate','Debugging',
 'Count occurrences beyond the first of each identical (source, ID, revision, measurement) tuple. Compare calculated measurements, ignoring raw column differences.',
 `seen = set()
@
    key = stream + ":" + str(rev) {+ ":" + str(x)|}
    seen.add(key)
return len(rows) - len(seen)`,
 a=>a.length-group(a,'sample').length,
 'Why include the value in the key?','Two reports can disagree on one revision. These are conflicting observations and should survive exact duplicate removal.',
 keyed,'Count repeated tuples as they arrive by testing membership before insertion.'],
 ['Catch stale revisions','Intermediate','Optimization',
 'For each (source, ID) keep its highest revision seen so far. Sum the measurements of rows below that high watermark, even if newer than the immediately preceding row. Skip equal revisions. Return zero for no stale rows.',
 `top = {}
stale = 0
@
    if rev {<|<=} top.get(stream, -1):
        stale += x
        continue
    top[stream] = rev
return stale`,
 a=>total(group(a,'stream').map(g=>total(values(g.filter((r,i)=>g.slice(0,i).some(q=>q.rev>r.rev)))))),
 'How can a previous-row check miss a stale delivery?','Revisions 10, 2, 3 contain two late arrivals. Comparing only adjacent rows misses revision 3.',
 keyed,'Track the maximum with max on every update and add values that arrived below its previous revision.'],
 ['Measure adjacent jumps','Intermediate','Optimization',
 'Find the largest absolute change between successive arrivals for the same (source, ID). Ignore revision order. Return zero without any such pair.',
 `previous = {}
peak = 0
@
    if stream in previous:
        peak = max(peak, {abs(x - previous[stream])|x - previous[stream]})
    previous[stream] = x
return peak`,
 a=>Math.max(0,...group(a,'stream').flatMap(g=>g.slice(1).map((r,i)=>Math.abs(r.x-g[i].x)))),
 'How much history does an online pass need?','Keep just the most recent measurement per stream plus a global peak. A stream may resume after arbitrarily many unrelated rows.',
 keyed,'Default the previous value to the current measurement for a new stream, giving an initial change of zero.'],
 ['Spot conflicting revisions','Advanced','Debugging',
 'Return the ID at the first row that contradicts an earlier measurement for the same (source, ID, revision). Return "none" if no conflict occurs.',
 `first = {}
@
    key = stream {+ ":" + str(rev)|}
    first.setdefault(key, x)
    if first[key] != x:
        return ID
return "none"`,
 a=>a.find((r,i)=>a.slice(0,i).some(q=>q.record===r.record&&q.x!==r.x))?.id??'none',
 'Should an ECO difference from REF trigger this alarm?','No. Each source has a separate revision history. Disagreement within one source signals inconsistent evidence.',
 keyed,'Store the first occurrence plus its line number to return a pair of conflicting lines in an audit.'],
 ['Audit missing baselines','Advanced','Implementation',
 'List sorted unique IDs with at least one ECO measurement lacking a REF row of the same ID, revision and measurement anywhere in the report.',
 `baseline = set()
changed = set()
missing = set()
@
    key = ID + ":" + str(rev) {+ ":" + str(x)|}
    if side == "REF":
        baseline.add(key)
        continue
    changed.add(key)
for key in changed:
    if not key in baseline:
        missing.add(key.split(":")[0])
return sorted(missing)`,
 a=>ids(eco(a).filter(p=>!ref(a).some(q=>q.pair===p.pair&&q.x===p.x))),
 'Why defer the missing-key decision?','A matching reference may arrive after its ECO row. Wait until the complete reference set is available.',
 ordered,'For disk-sized reports, externally sort both streams by ID, revision and measurement, then merge.'],
 ['Find the largest rebound','Advanced','Optimization',
 'Within a single (source, ID), maximize a later measurement minus any earlier measurement in arrival order. Return the largest such increase across all streams, or zero if none is positive.',
 `low = {}
rise = 0
@
    low[stream] = {min|max}(low.get(stream, x), x)
    rise = max(rise, x - low[stream])
return rise`,
 a=>Math.max(0,...group(a,'stream').flatMap(g=>g.map((r,i)=>r.x-Math.min(...values(g.slice(0,i+1)))))),
 'Why can the range overestimate the rebound?','The largest value can precede the smallest. Compare each value only against the minimum of its prefix.',
 keyed,'Scan backward with a future maximum if the entire sequence is already indexed.'],
 ['Detect rising sequences','Advanced','Implementation',
 'Find the longest run of strictly increasing measurements in any (source, ID) arrival sequence. Other streams do not interrupt a run. A single reading counts as one. Return zero for no rows.',
 `prev = {}
run = {}
best = 0
@
    if stream in prev and x > prev[stream]:
        run[stream] += 1
    if not stream in prev or x {<=|<} prev[stream]:
        run[stream] = 1
    prev[stream] = x
    best = max(best, run[stream])
return best`,
 a=>Math.max(0,...group(a,'stream').flatMap(g=>g.map((r,i)=>{let n=1;while(i>0&&g[i].x>g[i-1].x){i--;n++}return n}))),
 'What does a tied reading do?','It starts a new length-one run. The previous run remains eligible for the overall maximum.',
 keyed,'Store each stream’s index of the most recent non-increasing step and subtract it from the current local index.'],
 ['Estimate robust spread','Expert','Implementation',
 'Return the ECO median absolute deviation. Find the lower median, then take the lower median of absolute distances from it. For even lengths use the smaller central item both times. Return zero without ECO data.',
 `data = []
@
    if side == "ECO":
        data.append(x)
if len(data) == 0:
    return 0
mid = (len(data) - 1) // 2
center = sorted(data)[mid]
deviations = []
for value in data:
    deviations.append({abs(value - center)|value - center})
return sorted(deviations)[mid]`,
 a=>{const xs=values(eco(a)),m=median(xs);return median(xs.map(x=>Math.abs(x-m)))},
 'Can this spread be zero despite a large outlier?','Yes. A majority of identical observations fixes both the center and a zero middle distance. Report extremes separately.',
 ranking,'Use a frequency table to derive the center, then aggregate frequencies by absolute distance.'],
 ['Sum paired movements','Expert','Debugging',
 'Join REF and ECO on (ID, revision). For each source keep the last arrival per key. Sum absolute differences for complete pairs only. Return zero when none match.',
 `base = {}
delta = {}
keys = set()
@
    keys.add(pair)
    if side == "REF":
        base[pair] = x
        continue
    delta[pair] = x
movement = 0
for key in keys:
    if key in base and key in delta:
        movement += {abs(delta[key] - base[key])|delta[key] - base[key]}
return movement`,
 a=>total(paired(a).map(g=>Math.abs(last(eco(g))-last(ref(g))))),
 'How do retries affect this total?','Only the last value from each source survives for a key. Summing as soon as the first pair forms would count superseded comparisons.',
 keyed,'Maintain a live total by subtracting the old pair contribution and adding its replacement on each update.'],
 ['Find a three-sample peak','Expert','Optimization',
 'Find the largest sum of three consecutive arrivals within a single (source, ID). Streams may be interleaved. Return zero if no complete window exists.',
 `recent = {}
older = {}
peak = 0
@
    if stream in older:
        peak = max(peak, x + recent[stream] + {older[stream]|recent[stream]})
    if stream in recent:
        older[stream] = recent[stream]
    recent[stream] = x
return peak`,
 a=>Math.max(0,...group(a,'stream').flatMap(g=>g.slice(2).map((r,i)=>total(values(g.slice(i,i+3)))))),
 'What changes for a window of width w?','Keep a running sum and a queue for each stream. Subtract the outgoing value on eviction. Each update takes constant time with O(w) history per stream.',
 keyed,'For offline reports, partition by stream in arrival order and compute each window with prefix sums.'],
 ['Bound the paired change','Expert','Implementation',
 'For each (ID, revision) with both sources, compare their highest readings. Return sorted unique IDs where the ECO peak exceeds the REF peak by strictly more than TARGET for any paired revision.',
 `base = {}
trial = {}
pairs = set()
alerts = set()
@
    pairs.add(pair)
    if side == "REF":
        base[pair] = max(x, base.get(pair, x))
        continue
    trial[pair] = max(x, trial.get(pair, x))
for key in pairs:
    if key in base and key in trial and trial[key] - base[key] {>|>=} TARGET:
        alerts.add(key.split(":")[0])
return sorted(alerts)`,
 (a,t)=>ids(paired(a).filter(g=>Math.max(...values(eco(g)))-Math.max(...values(ref(g)))>t).map(g=>g[0])),
 'Why keep the revision in the join?','Peaks from different revisions can cancel each other or create an artificial increase. Reduce each side at the comparison granularity.',
 ordered,'If rows arrive grouped by ID and revision, retain only the two current peaks and the alert list.'],
 ['Compare current snapshots','Production','Debugging',
 'For each ID take the highest numeric revision independently in REF and ECO. At an equal revision the last row wins. Count IDs present in both whose selected measurements differ.',
 `top = {}
reading = {}
names = set()
@
    names.add(ID)
    if rev {>=|>} top.get(stream, -1):
        top[stream] = rev
        reading[stream] = x
count = 0
for name in names:
    a = "REF:" + name
    b = "ECO:" + name
    if a in reading and b in reading and reading[a] != reading[b]:
        count += 1
return count`,
 a=>group(a,'id').filter(g=>ref(g).length&&eco(g).length&&latest(ref(g))!==latest(eco(g))).length,
 'Which property should a retry preserve?','An identical retry leaves the result unchanged. A corrected row at the same revision must overwrite its predecessor under this policy.',
 keyed,'Attach arrival indices and choose the largest (revision, index) tuple per source and ID in a batch reducer.'],
 ['Quarantine inconsistent pairs','Production','Implementation',
 'Return the count of (ID, revision) pairs with both sources and unequal measurements. Exclude a pair entirely if either source reports conflicting measurements for it. Identical deliveries are harmless.',
 `seen = {}
reject = set()
pairs = set()
@
    key = side + ":" + pair
    pairs.add(pair)
    if key in seen and seen[key] != x:
        reject.add({pair|key})
    seen[key] = x
count = 0
for key in pairs:
    if key in reject:
        continue
    a = "REF:" + key
    b = "ECO:" + key
    if a in seen and b in seen and seen[a] != seen[b]:
        count += 1
return count`,
 a=>paired(a).filter(g=>unique(g)&&last(ref(g))!==last(eco(g))).length,
 'Why quarantine a pair even after a later repeat?','A repeated value does not establish which contradictory submission was authoritative. Retain the conflict for review until a resolution is recorded.',
 keyed,'Track the minimum and maximum per source and pair. Different extrema expose a conflict.'],
 ['Reconcile shared revisions','Production','Optimization',
 'For each ID compare only its highest numeric revision present in both reports. Keep the last arrival per source and revision. Return sorted IDs where ECO is strictly lower than REF. Skip IDs without a shared revision.',
 `baseline = {}
trial = {}
pairs = set()
@
    pairs.add(pair)
    if side == "REF":
        baseline[pair] = x
        continue
    trial[pair] = x
latest = {}
names = set()
for key in pairs:
    if key in baseline and key in trial:
        name, version = key.split(":")
        names.add(name)
        latest[name] = {max|min}(latest.get(name, int(version)), int(version))
lower = []
for name in names:
    key = name + ":" + str(latest[name])
    if trial[key] < baseline[key]:
        lower.append(name)
return sorted(lower)`,
 a=>{const common=paired(a).sort((p,q)=>q[0].rev-p[0].rev);const current=new Map();for(const g of common)if(!current.has(g[0].id))current.set(g[0].id,g);return ids([...current.values()].filter(g=>last(eco(g))<last(ref(g))).map(g=>g[0]))},
 'Can the latest common revision lag behind both reports?','Yes. REF revisions 2 and 6 and ECO revisions 2 and 8 share only 2. Report coverage and freshness alongside the comparison.',
 ordered,'Process a stable sort by ID and descending revision, consuming each entire revision before choosing the first complete one.'],
 ['Audit relative drift','Production','Debugging',
 'Compare the last REF and ECO values for each (ID, revision) with both sources. Count pairs whose absolute change is strictly above 25% of REF. If REF is zero, count only a nonzero ECO value. Use integer arithmetic.',
 `base = {}
trial = {}
pairs = set()
@
    pairs.add(pair)
    if side == "REF":
        base[pair] = x
        continue
    trial[pair] = x
alarms = 0
for key in pairs:
    if key in base and key in trial:
        if 4 * abs(trial[key] - base[key]) {>|>=} base[key]:
            alarms += 1
return alarms`,
 a=>paired(a).filter(g=>{const b=last(ref(g)),e=last(eco(g));return b?Math.abs(e-b)/b>0.25:e!==0}).length,
 'Why use a cross product at a zero baseline?','The strict integer inequality rejects zero-to-zero and flags every nonzero change without dividing by zero. Fixed-width implementations must also guard against overflow.',
 keyed,'For nonnegative integer readings compare the absolute difference with the floor of REF divided by four.']
 ];
 const result=[];
 for(const [di,[name,area,prefix,fields,metric,formula,encode]] of domains.entries()){
  const names=fields.split(' '),sep=[' ', ',', '|'][di%3];
  const columns=['ID','side','rev',...names];
  if(di%2)columns.unshift(columns.splice(1,1)[0]);
  const read=['for line in rows:',
    '    '+columns.join(', ')+' = line.split('+(sep===' '?'':'"'+sep+'"')+')',
    '    rev = int(rev)',
    ...names.map(n=>'    '+n+' = int('+n+')'),
    '    x = '+formula];
  for(const [ai,[title,stage,focus,brief,code,answer,probe,hint,complexity,alternative]] of tasks.entries()){
   const target=4+di%5;
   const lines=read.slice();
   if(code.includes('stream'))lines.push('    stream = side + ":" + ID');
   if(/\bpair\b/.test(code))lines.push('    pair = ID + ":" + str(rev)');
   const source='def solve(rows):\n    '+code.replace('@',lines.join('\n')).replaceAll('TARGET',target).replaceAll('\n','\n    ');
   const swap=/\{([^{}|]+)\|([^{}]*)\}/;
   const solution=source.replace(swap,'$1').trimEnd(),starter=source.replace(swap,'$2').replace(/ +\n/g,'\n').trimEnd();
   const t=target;
   // Compact fixture rows use signed ID codes. Positive is ECO, negative REF.
   const samples=[
    [[3,2,t],[-2,1,t],[-3,2,0],[2,1,t+3],[3,2,t+1],[-2,1,t]],
    [],
    [[1,0,0]],
    [[-3,2,t-2],[1,1,t+2]],
    [[-1,2,t],[-1,2,t],[-1,2,t+1],[1,2,t],[1,2,t],[1,2,t+2]],
    [[1,1,12],[-1,1,8],[-3,2,0],[1,10,3],[-1,10,4],[1,12,17],[-1,11,7],[3,2,0]],
    [[2,10,9],[-2,1,t],[2,2,1],[2,3,4],[2,3,4],[-2,1,t+1],[2,11,7],[2,12,13]],
    [[-1,1,4],[1,1,5],[-2,1,4],[2,1,3],[-3,1,6],[3,1,0],[-1,10,8],[1,10,10]],
    [[-2,2,4],[2,2,4+t],[-1,2,1],[1,2,5],[-1,2,3],[1,10,3],[1,10,7],[-1,10,3]],
    [[3,1,12],[2,1,3],[3,2,3],[2,2,5],[3,3,6],[3,4,9],[3,5,9],[2,3,7],[3,6,11]],
    Array.from({length:48},(_,i)=>{
     const j=i%24;
     const n=1+(j*7+di+ai)%8;
     return [(i<24?1:-1)*(j%5===0?-n:n),[1,10,2][Math.floor(j/8)],(i*i+7*i+di*3+ai*5+Math.floor(i/7))%21];
    })
   ];
   const tests=samples.map((items,fi)=>{
    const rows=items.map(([n,rev,x],i)=>{
     const id=prefix+Math.abs(n),side=n>0?'ECO':'REF';
     const stream=side+':'+id,pair=id+':'+rev,record=side+':'+pair;
     const nums=encode(x,1+(i+fi+ai+di)%8);
     const input=[...(di%2?[side,id]:[id,side]),rev,...nums].join(sep);
     return {id,side,rev,x,stream,pair,record,sample:record+':'+x,input};
    });
    return {input:rows.map(r=>r.input),expected:answer(rows,t)};
   });
   result.push({lang:'Python',title:name+' · '+title,area,stage,focus,
    brief:'Each row has '+columns.join(sep)+'. ID is alphanumeric. The source (side) is REF or ECO and rev is a nonnegative revision number. The other columns contain integers. The measurement is the '+metric+'. It is always nonnegative. '+brief.replaceAll('TARGET',t),
    solution,starter,tests,probe,hint,complexity,alternative});
  }
 }
 return result;
}
