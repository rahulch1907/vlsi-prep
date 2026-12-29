"""Build standalone interview fixtures from synthetic policies. No visitor input."""
from pathlib import Path
import json,random,re,collections
base=Path(__file__).parent
dest=base.parent.parent/'dist'
langs=['SVRF','RS','PVL']
rng=random.Random(417073)
cols={'layer':'Layer operations','drc':'DRC rule writing','device':'LVS and device extraction','connect':'Connectivity and ERC','geom':'Advanced geometry','debug':'Rule-deck debugging','opt':'Rule optimization','reg':'Regression and qualification','port':'Cross-tool migration'}
rows=[]
def line(s):
    return [v.strip() for v in s.split('|')]
def read(name):
    for l in (base/name).read_text().splitlines():
        if l.strip() and not l.startswith('#'):yield line(l)
def record(lang,cat,title,brief,recipe,explain,probe,hint,trap,broken=None):
    rows.append(dict(lang=lang,cat=cat,title=title,brief=brief,recipe=recipe,explain=explain,probe=probe,hint=hint,trap=trap,broken=broken))
def compile_text():
    for kind in ('device','connect','debug','port','qualify'):
        for lang,*parts in read(kind+'.psv'):
            cat=parts.pop(0) if kind in ('port','qualify') else kind
            broken=parts.pop(3) if kind=='debug' else None
            record(lang,cat,*parts,broken=broken)
def apply(op,a,b):
    if op=='and':return a&b
    if op=='or':return a|b
    if op=='xor':return a^b
    if op=='sub':return a-b
    if op=='grow':return {i for x,y in spans(a) for i in range(x-b,y+b)}
    if op=='shrink':return {i for x,y in spans(a) for i in range(x+b,y-b)}
    if op in ('hit','miss','inside'):
        result=set()
        for x,y in spans(a):
            seg=set(range(x,y))
            if {'hit':bool(seg&b),'miss':not seg&b,'inside':seg<=b}[op]:result.update(seg)
        return result
    raise ValueError(op)
def spans(s):
    return list(zip(sorted(x for x in s if x-1 not in s),sorted(x+1 for x in s if x+1 not in s)))
def format_spans(s):
    return ' '.join(f'{x}:{y}' for x,y in spans(s)) or '-'
def getrecipe(p):
    return [s.replace('=',' ').split() for s in p.split(';')]
def names(r):
    seen=set();args=[]
    for z,op,*xs in getrecipe(r):
        for x in xs:
            if x.isdigit():continue
            if x not in seen:args.append(x);seen.add(x)
        assert z not in seen,(z,r)
        seen.add(z)
    return args
def compute(program,input):
    d=dict(input)
    for z,op,a,*tail in program:
        if z=='!':
            minimum=int(tail[-1])
            aa=spans(d[a])
            if op=='width':dist=[y-x for x,y in aa]
            elif op=='space':dist=[m-y for (_,y),(m,_) in zip(aa,aa[1:])]
            else:
                bb=spans(d[tail[0]])
                if op=='external':dist=[max(v-y,x-w) for x,y in aa for v,w in bb if v>=y or x>=w]
                elif op=='enclose':dist=[min(x-v,w-y) for x,y in aa for v,w in bb if v<=x and w>=y]
                else:raise ValueError(op)
            return 'marker' if any(n<minimum for n in dist) else 'clear'
        b=tail[0]
        d[z]=apply(op,d[a],int(b) if b.isdigit() else d[b])
    return d['C']
def candidates(recipe):
    choices={'and':['or','hit','sub'],'or':['xor','and','sub'],'xor':['or','sub','and'],'sub':['and','miss','or'],'hit':['and','inside','miss'],'inside':['hit','and','miss'],'miss':['sub','hit','inside'],'grow':['shrink'],'shrink':['grow']}
    parts=getrecipe(recipe)
    for i in list(range(len(parts)))[::-1]:
        z,op,a,b=parts[i]
        for new in choices[op]:
            alt=recipe.split(';');alt[i]=f'{z}={new} {a} {b}'
            yield ';'.join(alt)
def maskcases(q):
    keys=names(q['recipe']);p=getrecipe(q['recipe'])
    alts=[q['broken']] if q['broken'] else list(candidates(q['recipe']))
    assert all(set(names(a))<=set(keys) for a in alts),(q,keys)
    # Favor an informative counterexample, then exercise different populations.
    samples=[];seen=set()
    for trial in range(3000):
        def sample():
            if trial%3==0:
                x=rng.randint(0,6);return set(range(x,rng.randint(x+1,8)))
            if trial%3==1:
                return {i for i in range(8) if rng.random()<0.47}
            return set(range(rng.randint(0,3),rng.randint(4,8)))
        fields={k:sample() for k in keys}
        if trial==4:fields={k:set() for k in keys}
        elif trial==5:fields={k:set(range(8)) for k in keys}
        key=tuple(tuple(sorted(x)) for x in fields.values())
        if key in seen:continue
        seen.add(key)
        expected=compute(p,fields)
        samples.append((fields,expected))
        if trial==60 or trial in [300,1200,2999]:
            if any(out for _,out in samples) and any(not out for _,out in samples):
                found=False
                for bad in alts:
                    pr=getrecipe(bad)
                    wrong=[s for s in samples if compute(pr,s[0])!=s[1]]
                    if wrong:
                        found=True;break
                if found:break
    else:raise ValueError(('degenerate',q['title'],q['recipe'],q['broken']))
    q['broken']=bad
    chosen=[]
    for pool in ([s for s in wrong if s[1]],wrong,[s for s in samples if s[1]],[s for s in samples if not s[1]],wrong,wrong,samples,samples,samples,samples,samples,samples):
        item=next((s for s in pool if s not in chosen),None)
        if item:chosen.append(item)
        if len(chosen)==8:break
    if not chosen[0][1]:
        chosen.sort(key=lambda x:not x[1])
    def bits(mask):return ''.join('1' if j in mask else '0' for j in range(8))
    def test(inp,y):return dict(input={k:bits(v) for k,v in inp.items()},expected=bits(y))
    return [test(inp,out) for inp,out in chosen]
def netcases(q):
    rules=[x.split() for x in q['recipe'].split(';')]
    assert len(set(v for a,v,b in rules))==len(rules)
    q['broken']=';'.join(q['recipe'].split(';')[:-1])
    def case(active,split=False):
        groups=[]
        inp={}
        for i,(a,x,b) in enumerate(rules):
            if i not in active:inp[x]='-';continue
            pair=[k+'.'+str(i+1 if split else 1) for k in (a,b)]
            inp[x]=' '.join(pair)
            group=set(pair)
            for g in groups.copy():
                if g&group:groups.remove(g);group|=g
            groups.append(group)
        return dict(input=inp,expected=' / '.join(sorted(' + '.join(sorted(g)) for g in groups)) or 'open')
    n=len(rules)
    return [case(range(n)),case([]),case(range(n),True)]+[case([i]) for i in range(n)]+[case([i],True) for i in range(1,n)]


def drcrows():
    for i,(spec,*cases) in enumerate(read('distances.txt')):
        kind,op,m=spec.split()
        for j,s in enumerate(cases):
            if s=='-':continue
            n=int(m)+j*7
            ext=kind in ('external','enclose')
            terms=s.split();a,b=terms[:2];c=terms[2] if ext else ''
            title=' '.join(terms[3 if ext else 2:]);scale=9+2*j
            steps={
             'sub':(f'Remove the footprint of {b} from {a}.','The subtraction can split one input into two separate strips.','Dropping a whole strip at the first overlap loses legal fragments.'),
             'or':(f'Merge {a} with {b}, including shared coverage.','The join must be measured as a single region.','An exclusive merge creates a false break at the overlap.'),
             'and':(f'Clip {a} to {b}.','Measurements start at the clipped boundary.','Selecting a whole feature keeps material beyond the boundary.'),
             'hit':(f'Keep complete {a} shapes overlapping {b}.','Even a small shared area qualifies the original shape.','Measuring only the intersection shortens a partially marked shape.'),
             'miss':(f'Keep only complete {a} shapes with no overlap with {b}.','An overlap disqualifies the whole candidate.','Subtracting the marker leaves fragments of a disqualified shape.'),
             'inside':(f'Keep complete {a} shapes entirely contained in {b}.','Both ends must fit, with coincident endpoints allowed.','A simple overlap test also admits protruding features.'),
             'xor':(f'Derive the coverage that differs between {a} and {b}, in either direction.','A difference can come from a removal or an addition.','A one-way subtraction loses additions.'),
             'grow':(f'Clip {a} to {b}, then grow each side by {scale} nm.','A full span gains twice the per-edge bias.','Increasing the total width by only one offset leaves the threshold wrong.'),
             'shrink':(f'Clip {a} to {b}, then pull each edge inward by {scale} nm.','Both adjacent edges recede, so an internal gap grows by two offsets.','Applying the offset once to a pair of edges underestimates the gap.')}
            prep,reason,trap=steps[op]
            detail,question,answer={
             'width':('its minimum width','What feature should you inspect first when the raw layer is clean?',f'I would highlight the derived strip and measure its narrowest section after processing {b}. Its original width may be legal.'),
             'space':('the gap between its adjacent disjoint strips','How would you avoid mistaking a narrow wire for a spacing failure?',f'I would hold both strip widths constant, move one end toward the other and check the first failing gap at {n-1} nm.'),
             'external':(f'the gap to disjoint {c} shapes',f'Could close neighbors on {c} alone trigger a result?',f'No. One member of each measured pair must come from the derived population. I would remove {a} and {b} as a negative control.'),
             'enclose':(f'the smaller left or right enclosure by {c} of each contained result',f'Is this check enough to detect a missing {c} landing?',f'No. This fixture measures already contained features. I would separately check coverage against {c}, including a feature crossing the pad edge.')
            }[kind]
            r=f'ELIG={op} {a} {b}' if op not in ('grow','shrink') else f'TRIMMED=and {a} {b};ELIG={op} TRIMMED {scale}'
            r+=f';! {kind} ELIG '+(c+' ' if ext else '')+str(n)
            brief=prep+f' Write a check for {detail}. Flag values below {n} nm. Exactly {n} nm is legal.'
            record(langs[j],'drc',title,brief,r,reason+f' Use a strict threshold of {n/1000:g} µm.',question,answer,trap,r.rsplit(' ',1)[0]+' '+str(n+1))
def drccases(q):
    p=getrecipe(q['recipe']);a,b=p[0][2:];kind=p[-1][1];n=int(p[-1][-1]);op=p[-2][1]
    tests=[]
    for index,d in enumerate([n,n-1,n+1,1 if kind!='width' else n//2,2*n,n-3,n+12,n+25]):
        start=140+index*11
        x=start+(d if kind=='width' else 110)
        target=set(range(start,x))
        fields={}
        if kind=='space':target.update(range(x+d,x+d+110))
        if kind=='external':fields[p[-1][3]]=set(range(x+d,x+d+75))
        if kind=='enclose':
            left,right=(d,n+44) if index%2 else (n+33,d)
            fields[p[-1][3]]=set(range(start-left,x+right))
        dummy=set(range(1100,1120))
        if op in ('sub','and'):
            extra=dummy|set(range(start-18,start))|set(range(x,x+12))
            u=target|extra
            v=u-target if op=='sub' else target|set(range(1300,1325))
        if op in ('inside','hit','miss'):
            u=target|dummy
            if op=='inside':v=target|set(range(1105,1115))
            if op=='hit':v={l+3 for l,r in spans(target)}
            if op=='miss':v=set(range(1105,1111))
        if op=='or':
            u=set();v=set()
            for l,r in spans(target):
                mid=(l+r)//2
                u.update(range(l,mid+3));v.update(range(mid-2,r))
        if op=='xor':
            u=dummy|{k for k in target if k<(x+start)//2};v=dummy|(target-u)
        if op in ('grow','shrink'):
            t=int(p[-2][-1]);v=apply('shrink' if op=='grow' else 'grow',target,t);u=v|dummy
            if op=='shrink' and d<=2*t:
                u={v0 for v0 in u if v0<x+t or v0>=x+2*t+1}
                v=u-dummy
        fields={a:u,b:v,**fields}
        outcome=compute(p,fields)
        assert (outcome=='marker')==(d<n),(q['recipe'],d,fields)
        tests.append(dict(input={k:format_spans(s) for k,s in fields.items()},expected=outcome))
        if index==1:basecase={**fields}
    # Vary layer eligibility independently of the measured distance.
    # At the failing geometry remove or cover one operand, then both.
    extras=[]
    for omit in (a,b):
        extras.append({**basecase,omit:set()})
    if op in ('sub','miss','xor'):extras.append({**basecase,b:basecase[a]})
    elif op=='inside':extras.append({**basecase,b:{min(basecase[a])+4}})
    elif op=='or':extras.append({**basecase,b:basecase[b]|set(range(min(basecase[a]),max(basecase[b])+1))})
    else:extras.append({**basecase,b:set(range(1,2000))})
    for change in extras:
        test=dict(input={k:format_spans(s) for k,s in change.items()},expected=compute(p,change))
        if test not in tests:tests.append(test)
    return tests
def geomrows():
    for i,(kind,*cases) in enumerate(read('sizing.txt')):
        for j,s in enumerate(cases):
            if s=='-':continue
            a,b,title=s.split(' ',2);r=13+3*i+j*5;d=2*r
            recipe,brief,why,trap={
              'outer':('W=grow A r;H=sub W A;C=sub H B','Build the outside band of A at r nm per side. Omit the portions covered by B.','Removing the source after growing leaves just the new area.','The source interior leaks through if only B is removed.'),
              'inner':('K=shrink A r;H=sub A K;C=and H B','Keep the first r nm inside each boundary of A where B is present.','An inset core removes the deep interior.','Growing and subtracting A produces an external strip.'),
              'close':('W=grow A r;F=shrink W r;D=sub F A;C=and D B','Grow A by r nm and shrink by the same amount after merging. Find only the new bridges inside B.','Overlapping expanded components merge before the inset.','Shrinking the original components separately cannot reveal a bridge.'),
              'open':('K=shrink A r;W=grow K r;C=sub W B','Discard narrow features by shrinking A by r nm then growing it back. Subtract B last.','Components without a surviving core never regrow.','A grow-first pass closes gaps and preserves narrow islands.'),
              'gap':('P=grow A r;Q=grow B r;C=and P Q','Expand A and B separately by r nm per edge. Keep only their shared expanded footprint.','Meeting in the middle takes the sum of the two offsets.','Growing a precomputed intersection misses separated inputs.'),
              'loss':('K=shrink A r;P=hit B A;C=miss P K','Select whole B islands touching the interior of A that lose all overlap after a r nm inset of A.','The before comparison excludes unrelated islands.','Reporting every B outside the core also reports pre-existing gaps.'),
              'reverse':('W=grow A r;C=sub W B','Expand A outward by r nm and report the exact parts missing from B.','The result is a projected margin deficit, including uncovered source.','Using a full-shape selector hides the location of partial deficits.'),
              'near':('H=grow A r;P=hit B H;C=miss P A','Find whole B shapes newly reached by a r nm outward bias of A. Exclude those already overlapping A.','Select the new population, preserving its complete outlines.','Clipping B to the halo reports fragments instead of candidates.'),
              'safe':('K=shrink A r;W=grow B r;C=sub K W','Inset A by r nm, then remove all area within a r nm expansion of B.','Insetting the legal region and enlarging the obstacle enforce separate margins.','Insetting both makes the obstacle smaller.'),
              'ring':('W=grow A d;N=grow A r;BAND=sub W N;C=and BAND B','Keep the outer band between r nm and d nm from A, clipped to B.','Subtract the near zone from the far zone.','Subtracting only A leaves the inner exclusion zone.'),
              'compare':('W=grow A r;C=xor W B','Predict B by adding a r nm bias to both sides of A. Show all missing and excess coverage against actual B.','XOR retains discrepancies of either polarity.','A single directional subtraction can miss overprint.'),
              'notch':('W=grow A r;K=shrink W r;FILLED=sub K A;C=sub FILLED B','Close the gaps of A with a r nm outward then inward bias. Return only added coverage outside B.','The second difference removes the authorized part of the repair.','Waiving before closing can create artificial gaps.'),
              'lost':('K=shrink A r;W=grow K r;LOSS=sub A W;C=hit LOSS B','Shrink A by r nm and restore by the same bias. Keep complete lost components overlapping B.','The surviving geometry is subtracted before selection.','Selecting all original shapes that meet B includes robust components.'),
              'bridge':('P=or A B;W=grow P r;K=shrink W r;C=sub K P','Merge A and B. Find material added by growing then shrinking that union by r nm per side.','Nearby features on different layers can jointly close a gap.','Independent per-layer closures cannot see cross-layer bridges.'),
              'reach':('K=shrink A r;W=grow B d;C=and K W','Clip the r nm inset of A to the region within a d nm outward bias of B.','The two edges have different bias budgets.','Swapping offsets over-erodes the legal area.')
            }[kind]
            def sub(text):
                return re.sub(r'\b[ABrd]\b',lambda m:{'A':a,'B':b,'r':str(r),'d':str(d)}[m[0]],text)
            rr=sub(recipe)
            record(langs[j],'geom',title,sub(brief),rr,why,f'What two controls would expose a sign error on {a}?',f'Try an isolated strip wider than {d} nm and one exactly {d} nm wide. A {r} nm inset removes the second strip. An outward bias adds {d} nm across it. Then restore {b} and check the reported footprint.',trap,rr.replace('grow','shrink',1) if 'grow' in rr.split(';')[0] else rr.replace('shrink','grow',1))
def geomcases(q):
    p=getrecipe(q['recipe']);a,b=names(q['recipe']);r=min(int(t[-1]) for t in p if t[-1].isdigit())
    if q['broken']==q['recipe']:q['broken']=q['recipe'].replace('grow','shrink',1)
    tests=[]
    for x,y in [([(6,10),(11,12)],[(5,7),(10,14)]),([(5,7)],[(3,9)]),([(4,12)],[(13,14)]),([(6,7)],[(5,6.5)]),([(4,12),(13,18)],[(7,8),(12,13)]),([(5,8)],[(6,7)]),([(5,9),(10,14)],[]),([],[(5,7)]),([(5,9)],[(9.5,12)]),([(6,7)],[(6,7)])]:
        def mk(s):return {i for l,u in s for i in range(round(l*r),round(u*r))}
        inp={a:mk(x),b:mk(y)}
        tests.append(dict(input={k:format_spans(s) for k,s in inp.items()},expected=format_spans(compute(p,inp))))
    assert len({t['expected'] for t in tests})>=2,q['title']
    return tests


def main():
    compile_text();drcrows();geomrows()
    assert len(rows)==410
    target={'SVRF':135,'RS':138,'PVL':137}
    assert collections.Counter(q['lang'] for q in rows)==target
    for t in rows:
        cat=t['cat']
        t['area']=cols[cat]
        t['tests']={'connect':netcases,'geom':geomcases,'drc':drccases}.get(cat,maskcases)(t)
        t['stage']={'layer':'Intermediate','drc':'Advanced','device':'Advanced','connect':'Intermediate','geom':'Expert','debug':'Expert','opt':'Production','reg':'Production','port':'Expert'}[cat]
        if cat=='drc' and t['recipe'].count(';')>1:t['stage']='Expert'
        if cat=='device' and t['recipe'].count(';')>2:t['stage']='Expert'
        if cat=='connect' and t['recipe'].count(';')>1:t['stage']='Advanced'
        if cat not in ('connect','geom','drc'):
            assert all(re.fullmatch('[01]{8}',c['expected']) for c in t['tests'])
        assert len({json.dumps(f['input'],sort_keys=True) for f in t['tests']})==len(t['tests']),t['title']
    print(len(rows),'new exercises,',sum(len(t['tests']) for t in rows),'new checks')
    (dest/'rule-data.js').write_text('// Static interview material. Generated by editorial/v17/build.py\nconst rulePractice='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
if __name__=='__main__':main()

