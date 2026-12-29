"""Build fixed, synthetic interview fixtures. Runs offline, never accepts visitor code."""
import json,random,math,re
from pathlib import Path
from collections import defaultdict,Counter
folder=Path(__file__).parent
rng=random.Random(190716)
bank=[]
def save(lang,title,area,brief,solution,starter,tests,probe,hint,complexity,alt,level):
    bank.append(dict(lang=lang,title=title,area=area,brief=brief,solution=solution,starter=starter,tests=tests,probe=probe,hint=hint,complexity=complexity,alternative=alt,rank=level))
# Rows of measured and reference values. The sign has a concrete meaning for each source.
schema="""Pin mapping|Layer maps|pins marker_count delivered_count|Count how many expected shapes are missing. Extra shapes give a negative result.|marker_count - delivered_count|Can equal totals hide a map problem?|Compare each layer and datatype pair and then its physical coordinates.
Path delay|Timing|path arrival setup required|Use arrival time plus setup time minus required time, all in ps.|arrival + setup - required|What changes for a hold check?|Use the earliest data arrival and the correct hold constraint and clock relationship.
Tap coverage|Layout|well left_distance right_distance limit|Both taps must be close enough. Use the longer distance minus the allowed maximum.|max(left_distance, right_distance) - limit|How would you validate distance units?|Use an asymmetric placement measured on the same physical grid.
Current crowding|Reliability|via current cuts rating|Assume equal sharing only in this model. Use total current minus the array capacity in µA.|current - cuts * rating|What does a negative result miss?|The maximum current through an individual cut can still exceed its rating.
Corner coverage|Regression|device volts temps complete|The plan covers every voltage and temperature pair. Use planned jobs minus completed unique jobs.|volts * temps - complete|When can this overstate coverage?|An unexpected corner can replace a missing pair. Reconcile explicit keys.
Model residual|Device models|model measured fitted tolerance|Use the absolute difference between measurement and fit minus the tolerance.|abs(measured - fitted) - tolerance|How could this miss a systematic bias?|Plot the signed residuals and review held-out operating points.
Array boundary|PCells|cell count pitch width span|A row starts with one feature and has count minus one pitch intervals. Use required span minus available span.|(count - 1) * pitch + width - span|What additional input could affect the boundary?|Edge enclosures or dummy cells add to the occupied span.
License backlog|Scheduling|feature jobs slots reserved|Reserved slots are unavailable. Available capacity cannot be negative. Use job count minus available slots.|jobs - max(0, slots - reserved)|Why might a retry create more contention?|Unbounded retries can claim dispatch capacity while all licenses are in use.
Waiver review|Rule decks|rule found waived approved|Only the smaller of waived and approved can be excluded. Use findings minus that allowance.|found - min(waived, approved)|Why retain an original marker ID?|A reviewer needs to trace each excluded finding back to its exact scope.
Coupling budget|PEX|net ground cross1 cross2 budget|Each coupling contributes once. Use total incident capacitance minus the budget, in aF.|ground + cross1 + cross2 - budget|Can identical totals produce different crosstalk?|Coupling partners, transition directions and slew still matter.
Corner drift|SPICE|corner now baseline allowed|Use absolute drift in units of the baseline percentage. Return 100 times the absolute difference minus allowed times baseline. Baselines are positive.|100 * abs(now - baseline) - allowed * baseline|How do you handle zero baselines?|Use a separately specified absolute tolerance and flag the change in policy.
Layer density|DFM|window metal fill area target|Metal and fill areas do not overlap. Use target percent times window area minus 100 times covered area.|target * area - 100 * (metal + fill)|What if fill overlaps existing metal?|Calculate a geometric union before applying the density threshold.
Signal integrity|Layout|line quiet peak low_limit high_limit|Compute the larger of low_limit minus quiet and peak minus high_limit in mV.|max(low_limit - quiet, peak - high_limit)|Why can a single transition miss a failure?|The aggressor pattern and initial voltage can change the extreme response.
Net fragmentation|LVS|port extracted aliases intended|Merge one component per valid alias. Use adjusted extracted count minus intended count.|extracted - aliases - intended|Can an alias hide a physical break?|Compare connectivity before label stitching and probe both islands.
Run completeness|EDA integration|run total done skipped stale|Completed includes stale jobs. Use required count minus fresh completions and approved skips.|total - done + stale - skipped|When can skips be counted twice?|Check that skipped and completed identifiers are disjoint.
Routing margin|DRC|track x_left x_right min_gap|Coordinates are opposing edges. Use required gap minus their absolute separation.|min_gap - abs(x_right - x_left)|How would a parallel-run table change this calculation?|Determine shared projection and width class before choosing the gap requirement.
Power rails|Power integrity|rail current first middle last budget|Use path drop minus budget. Current is in mA, resistance in ohms and budget in mV.|current * (first + middle + last) - budget|When is the series model inappropriate?|Branch currents or parallel returns need a network calculation.
Pin fanout|Netlists|pin sinks copies driver_limit|Use observed sinks minus the capacity of all identical driver copies.|sinks - copies * driver_limit|What physical effect is absent here?|Load capacitance and route resistance can limit timing first.
Bulk qualification|PDK qualification|lot good repaired rejected target|Use required yield percent times total units minus 100 times usable units. Repaired units are usable and disjoint from good units.|target * (good + repaired + rejected) - 100 * (good + repaired)|How can mixing lots hide a problem?|A large clean lot can mask a smaller failing population. Preserve lot-level rates.
Pin enclosure|DRC|cut west east south north need|Use required enclosure minus the smallest of the four edge extensions.|need - min(west, east, south, north)|What if the deck permits opposite sides?|Compute the valid opposite pairs before reducing to a decision.""".splitlines()
# Each report has a family of different aggregation contracts.
def actions(vals):
    keys=[k for k,v in vals if v>0]
    hit=Counter(keys);tot=defaultdict(int);last={};bad=set();best=None;peak='';streak=0;longest=0;flips=0
    for k,v in vals:
        tot[k]+=v
        if k in last and (last[k]>0)!=(v>0):flips+=1
        if k in last and last[k]>0 and v<=0:bad.add(k)
        last[k]=v
        if best is None or v>best:best=v;peak=k
        streak=streak+1 if v>0 else 0
        longest=max(streak,longest)
    return [len(keys),sorted(set(keys)),keys[0] if keys else '',sum(max(0,v) for k,v in vals),peak,sorted(k for k,v in hit.items() if v>=2),longest,sorted(k for k,v in last.items() if v>0),flips,sorted(bad),sorted(k for k,v in tot.items() if v>0),sorted(k for k,v in hit.items() if v==Counter(x for x,_ in vals)[k])]
ops=[
('Count breaches','Count rows with positive score, including repeats.','n = 0','if score > 0:\n    n += 1','return n','> 0','>= 0','Count nonpositive rows and subtract from the total.'),
('Affected IDs','Return sorted unique IDs with any positive score.','bad = set()','if score > 0:\n    bad.add(ID)','return sorted(bad)','> 0','< 0','Group by ID and keep those with a positive maximum.'),
('First escalation','Return the first ID with a positive score in file order, or the empty string.','','if score > 0:\n    return ID','return ""','> 0','< 0','Track the minimum input position of a matching row if work is parallelized.'),
('Total excess','Sum only positive scores. Ignore zero and negative scores.','cost = 0','cost += max(0, score)','return cost','max(0, score)','score','Filter for positive values first and sum the remaining values.'),
('Worst sample','Return the ID of the largest score, even if negative. The first wins ties. Return the empty string for no rows.','peak = ""\nbest = 0','if peak == "" or score > best:\n    peak = ID\n    best = score','return peak','score > best','score < best','Sort by score descending with a stable sort, at the cost of extra memory.'),
('Repeat alerts','Return sorted unique IDs with at least two positive observations.','seen = set()\nrepeat = set()','if score > 0:\n    if ID in seen:\n        repeat.add(ID)\n    seen.add(ID)','return sorted(repeat)','ID in seen','not ID in seen','Use a frequency table and filter counts above one.'),
('Longest streak','Return the longest run of consecutive positive rows across the whole file.','span = 0\nbest = 0','if score <= 0:\n    span = 0\n    continue\nspan += 1\nbest = max(span, best)','return best','span = 0\\n        continue','span = 1\\n        continue','Track the position of the last nonpositive row and subtract from the current index.'),
('Latest verdict','Keep only the last row per ID. Return sorted IDs whose final score is positive.','last = {}\nids = set()\nbad = []','last[ID] = score\nids.add(ID)','for key in ids:\n    if last[key] > 0:\n        bad.append(key)\nreturn sorted(bad)','last[ID] = score','last.setdefault(ID, score)','Scan backward and accept the first occurrence per ID.'),
('Status transitions','Count changes between positive and nonpositive states per ID, summed over all IDs. Ignore the first sample per ID.','last = {}\nchanges = 0','if ID in last and (last[ID] > 0) != (score > 0):\n    changes += 1\nlast[ID] = score','return changes','!=','==','Group rows by ID while retaining order, then count adjacent unequal states.'),
('Recovered once','Return sorted unique IDs with at least one positive score immediately followed, for that ID, by a nonpositive one.','last = {}\nfixed = set()','if last.get(ID, 0) > 0 and score <= 0:\n    fixed.add(ID)\nlast[ID] = score','return sorted(fixed)','score <= 0','score > 0','Track one active-alert flag per ID and clear it on recovery.'),
('Cumulative risk','Sum signed scores per ID. Return sorted IDs with a positive total.','total = {}\nids = set()\nbad = []','ids.add(ID)\ntotal[ID] = total.get(ID, 0) + score','for key in ids:\n    if total[key] > 0:\n        bad.append(key)\nreturn sorted(bad)','total.get(ID, 0) + score','score','Sort records by ID and fold each consecutive group once.'),
('Persistent breach','Return sorted IDs that appear at least once and have only positive scores.','ids = set()\nclean = set()\nbad = []','ids.add(ID)\nif score <= 0:\n    clean.add(ID)','for key in ids:\n    if not key in clean:\n        bad.append(key)\nreturn sorted(bad)','not key in clean','key in clean','Keep the minimum observed score per ID, then keep only positive minima.')]
indent=lambda s:'\n'.join('    '+l for l in s.split('\n') if l.strip())
for si,row in enumerate(schema):
    name,area,cols,brief,expr,probe,hint=row.split('|')
    for token in ['span','peak','total','last']:
        cols=re.sub(r'\b'+token+r'\b','raw_'+token,cols)
        expr=re.sub(r'\b'+token+r'\b','raw_'+token,expr)
    key,*nums=cols.split()
    def calc(env):
        # Offline, fixed literal arithmetic from the table above.
        return eval(expr,{'__builtins__':{},'abs':abs,'min':min,'max':max},env)
    proposals=defaultdict(list)
    for _ in range(60000):
        env={n:rng.randint(1,18) for n in nums}
        if 'target' in env:env['target']=rng.choice([20,40,60,75,80,90])
        if 'allowed' in env:env['allowed']=rng.choice([10,20,25,50,100])
        if 'area' in env and env['metal']+env['fill']>env['area']:continue
        if 'stale' in env and env['stale']>env['done']:continue
        if 'aliases' in env and env['aliases']>=env['extracted']:continue
        if 'quiet' in env and (env['low_limit']>=env['high_limit'] or env['quiet']>env['raw_peak']):continue
        score=calc(env);sign='+' if score>0 else '-' if score<0 else '0'
        if len(proposals[sign])<12:proposals[sign].append((list(env.values()),score))
        if all(len(proposals[v])>=5 for v in '+-0'):break
    assert all(proposals[v] for v in '+-0'),name
    checks=[]
    for pattern in ['A+B-A0C+A+','', 'B0','C+A+B+A+C0','Z-A-B-', 'A+B0A-B+B+A0','D+D+D+A0D-C+','A+B-Z-A0B0Z+','B+B0C0C0A-A+']:
        input=[];values=[]
        for k,sign in zip(pattern[::2],pattern[1::2]):
            x,r=rng.choice(proposals[sign]);input.append(k+' '+' '.join(map(str,x)));values.append((k,r))
        checks.append((input,actions(values)))
    for i,(kind,contract,init,body,ret,bug,wrong,alt) in enumerate(ops):
        if si>=17 and i==0:continue
        line=key+', '+', '.join('v'+str(n) for n in range(len(nums)))+' = row.split()'
        parse='\n'.join(n+' = int(v'+str(j)+')' for j,n in enumerate(nums))
        loop='\n'.join([line,parse,'score = '+expr,body.replace('ID',key)])
        code='def solve(rows):\n'+indent('\n'.join([init,'for row in rows:',indent(loop),ret]))
        starter=code.replace(bug.replace('ID',key).replace('\\n','\n'),wrong.replace('ID',key).replace('\\n','\n'))
        if i==6:starter=code.replace('span = 0\n            continue','span = 1\n            continue')
        tests=[dict(input=x,expected=vals[i]) for x,vals in checks]
        cost='O(n + k log k) time, O(k) space for k IDs.' if 'sorted' in code else 'O(n) time, '+('O(k) state for k IDs.' if i==8 else 'O(1) auxiliary state.')
        save('Python',name+' · '+kind.lower(),area,'Each line contains '+cols+' in order. The first field is an ID. The rest are integers. '+brief+' '+contract,code,starter,tests,probe,hint,cost,alt,i+4)
assert len(bank)==237
print('Python',len(bank))

# Independent metric definitions. A metric is combined with a request policy, not a change of constants.
metrics="""PCells|Contact row span|count * cut + (count - 1) * gap + 2 * edge|A row has count square cuts, internal gaps and edge enclosure at each end.|One cut needs no internal gap.
PCells|Staggered row offset|origin + pitch * index + stagger|Find the x position of a zero-based contact index with an additional row shift.|Keep the origin separate from the row shift.
PCells|Guard ring footprint|2 * wall * (width + height + 2 * wall)|Find the area of a uniform rectangular ring around an empty inner rectangle.|Subtract the inner rectangle from the outer bounding area.
PCells|Comb perimeter|2 * (base + rail) + 2 * teeth * rise|Start with a base by rail rectangle. Each separated tooth extends one edge by rise, replacing its own base segment.|The perimeter gains two vertical walls per tooth.
PCells|Grid array instances|rows * cols + 2 * rows + 2 * cols + 4|Surround a rows by cols active array with one complete dummy border. Count all sites.|Equivalently multiply the two enlarged dimensions.
PCells|Serpentine centerline|legs * run + (legs - 1) * pitch|Count full straight legs and their right-angle connecting spans, ignoring corner rounding.|The last leg has no outgoing bridge.
PCells|Diffusion islands|devices * (fingers + 1) - shared|Every device starts with fingers plus one diffusion regions. Subtract one island per shared boundary.|Confirm that each merge really reduces the component count.
PCells|Contact perimeter|4 * count * cut|Find the summed perimeter of count non-touching square cuts with side cut.|Touching cuts require union geometry.
PCells|Segmented resistor|series * sheet * squares + 2 * contact|Each series segment has squares squares of material with resistance sheet per square. Add two terminal resistances.|Internal joins are assumed ideal.
PCells|Finger gate area|copies * fingers * length * width|Use per-finger width and gate length across identical copies. Find total gate area.|Check the width convention before multiplying by fingers.
Layout|Mirrored origin|2 * axis - origin - width|Reflect a box about a vertical axis. Find its new left edge using its old left origin and width.|The former right edge becomes the new left edge.
Layout|Quarter turn|pivotX + pivotY - top|Rotate a box 90 degrees counterclockwise about the pivot. Find the minimum new x using the old top y.|Transform the corner with maximum original y.
Layout|Via landing area|(cut + west + east) * (cut + north + south)|Find the area of a rectangular landing around a square cut with four independent extensions.|Measure each edge separately before multiplying.
Layout|Parallel wire pitch|tracks * stripe + (tracks - 1) * gap + guard|Calculate full bundle width with one extra guard strip and no outer gap.|Specify which side owns the guard.
Layout|Orthogonal route|east + west + north + south + vias * equivalent|Find route cost by summing traversed distances and a per-via equivalent length.|Opposing legs do not cancel in path length.
Layout|Common-centroid moment|weightA * posA + weightB * posB - weightC * posC|Compute the signed first moment of groups A and B relative to opposing group C.|Compare moments only after total weights are normalized.
Layout|Metal area with holes|width * height - holes * side * side|Subtract nonoverlapping fully contained square holes of equal side from a rectangle.|Confirm every hole is contained before subtraction.
Layout|Fill tiles|nx * ny * tileX * tileY + original|Sum the metal area after adding a grid of disjoint rectangles to the original area.|Overlapping fill requires geometric union.
DRC|Narrowing compensation|nominal + 2 * bias - erosion|Each side gains the same positive bias. The process removes erosion from the total width.|Keep edge movement separate from total loss.
DRC|Bus keepout|route + left + right + taps * reserve|Reserve a route width, two different external margins and one extra reserve per tap.|Do not apply the tap allowance to the outer edges.
DRC|Diagonal clearance|dx * dx + dy * dy|Use the squared Euclidean distance between two corners. Leave it in squared units.|Compare against a squared threshold in matching units.
DRC|Signed edge gap|pitch - first - second|Two shapes extend toward each other from opposite grid lines separated by pitch. Find their signed clearance.|A negative gap indicates overlap in this projection.
DRC|Checker windows|across * down - excluded + boundary|A checker adds boundary windows after excluding interior windows. Count checks dispatched.|Distinguish clipped windows from excluded ones.
DRC|Density surplus|100 * (base + added) - target * window|Compute signed density surplus scaled by the positive window area, with target in percent.|Keep the comparison in integers near the target.
LVS|Reduced transistor count|raw - stacks * (depth - 1) - removed|Each of stacks disjoint groups of depth devices collapses to one. Remove additional excluded devices.|Reduction rules must preserve the intended topology.
LVS|Extracted net delta|fragments - joins + breaks - source|Each confirmed join merges two components and each real break adds one. Find the resulting net count minus source.|A short and open can mask each other in the total.
LVS|Flattened population|localCount + blocks * (leaves * inner + direct)|Compute total device instances for a root with identical blocks, direct devices and repeated leaves.|A shared definition may have many physical occurrences.
LVS|Terminal records|4 * mos + 2 * resistors + 3 * bipolar|Count pin records for four-terminal MOS, two-terminal resistors and three-terminal bipolar devices.|Use the actual recognition model for terminal count.
LVS|Property checks|instances * params - waivers + extra|Count per-instance parameter comparisons after removing individual waivers and adding extra checks.|Waivers are individual checks rather than instance counts.
LVS|Unpaired items|source + layout - 2 * paired|Every accepted pair consumes one source and one layout object. Count unmatched objects on both sides.|Use one-to-one pairing for this formula.
LVS|Alias fanout|roots + branches * copies - collapsed|Add a fixed root fanout to identical branch loads then remove duplicated aliases.|Alias folding must preserve separate real loads.
LVS|Block cache cost|uniqueCells * extract + placements * bind|Extract each unique cell once, then bind every occurrence. Compute total work.|Context-dependent cells can break cache reuse.
PEX|Series via chain|segments * metal + transitions * stacks * via|Sum equal metal resistances and series via stacks at every transition.|Parallel cuts require a different model.
PEX|Miller equivalent|ground + 2 * opposite + staticCoupling|Use a simplified model with opposite switching weighted twice and static coupling once.|Validate actual switching direction before weighting.
PEX|Path RC moment|first * (nearCap + farCap) + second * farCap|Sum each series resistance times its downstream capacitance in a two-section path.|The far capacitance loads both sections.
PEX|Reference subtraction|measured - fixture - pad * 2|Remove one fixture offset and two identical pad offsets from the measurement.|Negative values suggest a reference problem.
PEX|Coupling cutoff|raw - hidden + grounded|Count retained explicit coupling records plus replacement ground records after hiding some raw records.|One removed coupling can produce several records.
PEX|Interconnect delay|driver * load + wire * load + driver * wireCap|A near shunt wireCap loads only the driver. The far load sees driver and wire. Find the RC sum.|This two-node estimate assumes a defined lumped model.
PEX|Parallel line capacitance|span * lateral * neighbors + broadside|Each neighbor couples along span with a per-length coefficient lateral. Add the fixed broadside component.|Avoid adding a neighbor twice.
PEX|Voltage loss|current * (lineR + contactR * contacts)|Find mV dropped by one series path carrying mA through line and identical contact resistances in ohms.|All elements here carry the same current.
Regression|Legal combinations|devices * (corners * modes - omitted) + controls|Each device omits the same number of corner-mode pairs. Add shared controls once.|Controls are not multiplied by device count.
Regression|Parallel tail|waves * regular + tail + setup|Add a setup, full parallel waves each taking regular time and one final partial wave lasting tail.|The slowest task sets a wave duration.
Regression|Early termination|planned - failed - blocked - skipped|Calculate completed passes after partitioning a plan into disjoint failure, blocked, skipped and passing groups.|Check that no status overlaps.
Regression|Golden drift|newCount - oldCount + removed - approved|Compute unexplained new findings from total change, resolved findings and approved additions.|The same totals can hide different identities.
Regression|Retry volume|initial + flaky * attempts + restarts * batch|Count all launches including extra attempts for each flaky job and complete restarted batches.|Extra attempts do not include the initial launch.
Regression|Hierarchical coverage|topCases + repeats * groups * tests - invalid|Count top-only cases and repeated test groups, excluding invalid entries globally.|Define a unique ID for each repeated test.
Regression|Schedule delay|ready + queued + running - deadline|Predict signed lateness from absolute ready time and the queue and run durations.|A negative result means headroom.
Regression|Comparison work|pairs * (common + changed) + orphan|Each pair has common and changed fields. Each orphan needs one classification. Count operations.|Include orphan handling before accepting totals.
Scheduling|Host availability|hosts * slots - reserved - down * slots|Compute remaining slots after removing whole offline hosts and globally reserved slots.|Do not include failed hosts in dispatch.
Scheduling|License hours|jobs * minutes * tokens + idle|Calculate token-minutes including a separately measured idle allowance in the same units.|Elapsed time alone hides the seat count.
Scheduling|Worker pressure|workers * threads + coordinator - cores|Compute signed CPU oversubscription with coordinator threads added to worker threads.|Threads waiting for I/O may consume less than a full core.
Scheduling|Memory reservation|shared + processes * (privateMB + scratch)|Each process needs private and scratch storage in MB. Count the shared allocation once.|Sum live processes only.
Scheduling|Staged transfer|images * sizeMB + workers * logMB + manifest|Count per-image payloads, per-worker logs and one manifest in MB.|Deduplicate shared images before estimating.
Scheduling|Weighted dispatch|3 * urgent + 2 * normal + deferred - penalty|Calculate a priority score with weights 3, 2 and 1 then subtract a fixed penalty.|Include an aging rule if deferred work can starve.
Scheduling|Run slot offset|shard * stride + batch * width + localIndex|Find the global slot in a zero-based two-level scheduling scheme.|Choose strides that avoid index collisions.
Scheduling|Spool space|files * (header + rows * bytesPerRow) + trailer|Each file has its own header and fixed-width rows. One trailer covers the batch. Find bytes.|Text encoding can change row length.
PDK delivery|Archive delta|newFiles * typical + modified - removed|Calculate net byte growth from typical new-file size, signed modification total and removed bytes.|Compression can make transport size differ.
PDK delivery|Release matrix|tools * versions * platforms - unsupported + legacy|Count supported combinations plus explicitly added legacy runs.|Exclude unsupported triples exactly once.
PDK delivery|Packaging checks|views * cells * checks + globalChecks - inherited|Evaluate per-view checks, then global checks and skip already validated inherited results.|An inherited result needs matching dependencies.
PDK delivery|Dependency rebuild|libraries * leaf + shared * dependents + rootJobs|Compute distinct work after a library update. Each shared component invalidates disjoint dependents.|Real dependency graphs can share downstream targets.
PDK delivery|Install footprint|base + sites * cache + backups * snapshot|Count one base installation plus individual caches and independent snapshots.|Hard links may reduce physical space.
PDK delivery|Review backlog|requests + reopened - reviewers * closed|Each reviewer finishes closed requests. Report net remaining demand including reopened items.|A negative result indicates unused capacity.
PDK delivery|Migration offsets|origin + index * oldStep * scale - shift|Compute new physical position from an old grid index followed by unit scaling and origin shift.|Avoid scaling an origin already expressed in destination units.
PDK delivery|Interface fanout|symbols * views + custom - aliases|Compute distinct mappings after accounting for custom mappings and duplicate aliases.|A matching count cannot prove a correct pin assignment.
Device models|Bias displacement|gate - source - threshold|Report the signed gate overdrive from node potentials and threshold in mV.|The device polarity and threshold convention matter.
Device models|Residual energy|dc * dc + slope * slope + cap * cap|Sum squares of three dimensionless normalized model residuals.|Normalization must happen before combining metrics.
Device models|Corner expectation|typical + tempCoeff * deltaT + bodyShift|Use a linear temperature correction plus an independent body-bias offset.|Restrict interpolation to the calibrated range.
Device models|Amplifier estimate|gm * resistance - loading|Use transconductance in mS and resistance in kΩ. Find approximate gain magnitude minus the supplied loading penalty.|Check the operating point before applying a small-signal estimate.
Device models|Leakage envelope|active * onCurrent + sleeping * offCurrent + bias|Estimate total current from two disjoint cell populations plus shared bias current.|Use a consistent temperature and unit.
Device models|Test sweep size|points * (forward + reverse) * corners + warmup|Each directional sweep has points samples per corner. Add a global warmup count.|Keep direction when hysteresis is possible.
Device models|Device perimeter|2 * fingers * (width + length) - 2 * shared|Compute exposed perimeter from identical rectangles, removing the total common edge length from both adjacent sides.|Only coincident internal edges should be removed.
Device models|Charge balance|capA * deltaA + capB * deltaB - loss|Compute retained charge from two capacitor voltage increments and a known charge loss in matching units.|Preserve the sign of each contribution.""".splitlines()
assert len(metrics)==72,len(metrics)

policies=[
 ('Direct calculation','Return the result as a signed integer.','Test a single feature, then one extra feature.'),
 ('Margin check','Return the remaining margin below limit, or zero when there is no positive margin.','Use a saturating subtraction after the metric is computed.'),
 ('Report drift','Compare with the stored baseline ref. Return the absolute amount of change.','Separate the sign of the change from its magnitude.'),
 ('Guard band','Return -1 below the inclusive band [low, high], 1 above it and 0 in the band.','Exercise both exact endpoints and one step on either side.'),
 ('Escalation policy','Return 2 for a value over limit without a waiver, 1 over limit with waiver flag 1, and 0 otherwise.','Check the threshold before inspecting the exception.'),
 ('A/B decision','Evaluate two records using suffixes A and B. Return 1 if A is smaller, 2 if B is smaller and 0 on a tie.','Compute both independent values before assigning the winner.'),
 ('New regression','Compare baseline inputs A to proposed inputs B. Return 1 only when A is at most limit and B exceeds limit, else 0.','Test both crossing directions and a previously failing design.'),
 ('Outlier gate','Compare the two records A and B. Return their larger result if they differ by at most tol. Otherwise return the diagnostic code -999999.','Check both signed directions against the same tolerance.')]
tickets=['Tcl']*172+['Perl']*142+['Shell']*124+['SKILL']*134
rng.shuffle(tickets)
for r,line in enumerate(metrics):
    area,name,formula,detail,defense=line.split('|')
    fields=list(dict.fromkeys(re.findall('[A-Za-z][A-Za-z0-9]*',formula)))
    def metric(values):return eval(formula,{'__builtins__':{}},values)
    def sample():
        d={f:rng.randint(1,12) for f in fields}
        if r==16:d['width']=d['height']=64
        if r==25:d['fragments']+=d['joins']
        if r==29:d['paired']=min(d['paired'],d['source'],d['layout'])
        if r==40:d['omitted']=min(d['omitted'],d['corners']*d['modes'])
        if r==42:d['planned']+=d['failed']+d['blocked']+d['skipped']
        if r==48:d['hosts']+=d['down']+d['reserved']
        if r==70:d['shared']=min(d['shared'],d['width'])
        return d
    for j,(kind,contract,alt) in enumerate(policies):
        if not tickets:break
        lang=tickets.pop()
        def fx(s):return '('+re.sub('[A-Za-z][A-Za-z0-9]*',lambda m:m[0]+s,formula)+')'
        def branch(test,left,right):
            return f'if({test} then {left} else {right})' if lang=='SKILL' else f'({test} ? {left} : {right})'
        x=fx('');a=fx('A');b=fx('B')
        mx=branch(f'{a} > {b}',a,b)
        formulas=[x,branch(f'{x} < limit',f'limit - {x}',0),branch(f'{x} > ref',f'{x} - ref',f'ref - {x}'),branch(f'{x} < low',-1,branch(f'{x} > high',1,0)),branch(f'{x} > limit',branch('waiver == 1',1,2),0),branch(f'{a} < {b}',1,branch(f'{a} > {b}',2,0)),branch(f'{a} <= limit',branch(f'{b} > limit',1,0),0),branch(f'{a} - {b} > tol',-999999,branch(f'{b} - {a} > tol',-999999,mx))]
        def wrap(code):
            if lang in ('Perl','Tcl'):code=re.sub('[A-Za-z][A-Za-z0-9]*',lambda m:'$'+m[0],code)
            return dict(Tcl='expr {'+code+'}',Perl='return '+code+';',Shell='echo "$(('+code+'))"',SKILL=code)[lang]
        broken=[x.replace('*','+',1) if '*' in x else x.replace('+','-',1) if '+' in x else x.replace('-','+',1),f'limit - {x}',f'{x} - ref',formulas[3].replace('< low','<= low'),formulas[4].replace('> limit','>= limit'),formulas[5].replace('< ','<= ',1),formulas[6].replace('<= limit','< limit'),formulas[7].replace('> tol','>= tol')][j]
        tests=[]
        for n in range(7):
            row=sample();other=sample();u=metric(row);v=metric(other)
            if j<5:
                given=row.copy()
                if j==0:val=u
                if j==1:
                    cap=u+[-1,0,1,10,-10,4,2][n];given['limit']=cap;val=max(cap-u,0)
                if j==2:
                    ref=u+[3,-2,0,1,-5,7,2][n];given['ref']=ref;val=abs(u-ref)
                if j==3:
                    low=u+[1,0,-1,-2,-3,-7,-12][n];high=low+3;given.update(low=low,high=high);val=-1 if u<low else 1 if u>high else 0
                if j==4:
                    cap=u+[0,1,-1,-1,0,1,-3][n];given.update(limit=cap,waiver=n%2);val=0 if u<=cap else 1 if n%2 else 2
            else:
                while v==u:other=sample();v=metric(other)
                if n==0:other=row.copy();v=u
                elif (n%2==1 and v<u) or (n%2==0 and v>u):row,other,u,v=other,row,v,u
                given={k+'A':val for k,val in row.items()}|{k+'B':val for k,val in other.items()}
                if j==5:val=1 if u<v else 2 if v<u else 0
                if j==6:
                    limit=[u,u,v-1,v,u+1,u-1,v][n];given['limit']=limit;val=int(u<=limit<v)
                if j==7:
                    tol=max(0,abs(u-v)+[0,-1,1,0,0,1,-1][n]);given['tol']=tol;val=max(u,v) if abs(u-v)<=tol else -999999
            tests.append(dict(input=given,expected=val))
        solution=wrap(formulas[j]);starter=wrap(broken)
        assert starter!=solution,(name,j)
        save(lang,name+' · '+kind.lower(),area,detail+' '+contract+' Use the supplied integer inputs and consistent units.',solution,starter,tests,'What assumption would you check before trusting this result?',defense,'O(1) time and space for the fixed record. A full sweep of n records takes O(n) time.',alt,j*1.9+len(fields)/3)
assert not tickets
print(Counter(t['lang'] for t in bank))
(folder/'metrics.json').write_text(json.dumps(bank,ensure_ascii=False,separators=(',',':')))
