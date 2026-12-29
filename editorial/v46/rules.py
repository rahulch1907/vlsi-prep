"""Recheck each fixture from stored design intent using sets of unit cells.
The comparison never reads an expected result until the output is constructed.
Run from the repository root. Requires Node and Python, no EDA software.
"""
import json,subprocess,itertools
from pathlib import Path
pre='\n'.join(Path('tests/v43.cjs').read_text().splitlines()[:6])
expr='JSON.stringify(codingTasks.filter(t=>ruleLanguages.includes(t.lang)).map(t=>({...t,bad:pvIssue(t)})))'
tasks=json.loads(subprocess.check_output(['node'],input=(pre+"\nconsole.log(vm.runInNewContext(scripts+'\\n'+"+json.dumps(expr)+",env));").encode()))
def runs(cells):
    for k,g in itertools.groupby(enumerate(sorted(cells)),lambda p:p[1]-p[0]):
        l=[pair[1] for pair in g]
        yield l[0],l[-1]+1
def cells(s):
    return {x for token in s.split() if token!='-' for x in range(*map(int,token.split(':')))}
def mask(s):
    return {i for i,c in enumerate(s) if c=='1'}
def solve(t,inputs):
    cat=t.get('cat')
    desc=[]
    if cat=='connect':
        groups=[]
        for link in t['recipe'].split(';'):
            l,c,r=link.split()
            pair=set(inputs[c].split())
            if sorted(p.split('.')[0] for p in pair)!=sorted([l,r]):
                desc.append(c+' adds no matching connection')
                continue
            merged=[a for a in groups if a&pair]
            groups=[a for a in groups if not a&pair]+[pair.union(*merged)]
            desc.append(c+' joins '+' and '.join(sorted(pair)))
        return (' / '.join(sorted(' + '.join(sorted(g)) for g in groups)) or 'open'),desc
    if not cat:
        op=t['op']
        if 'widthNm' in inputs:
            n=200 if op=='grow' else -200
            return max(0,inputs['widthNm']+n),[str(inputs['widthNm'])+' nm plus '+str(n)+' nm across two edges, clipped at zero']
        if 'widthA' in inputs:
            k=dict(width='widthA',space='gapAA',external='gapAB',enclose='enclosureOfAbyB',area='areaA')[op]
            return ('marker' if inputs[k]<.1 else 'clear'),[k+' = '+str(inputs[k])+', strict threshold < 0.1']
        recipe='C='+{'outside':'miss','not':'sub','interact':'hit','not_interact':'miss'}.get(op,op)+' A B'
    else: recipe=t['recipe']
    span=cat in ('geom','drc')
    layers={name:(cells(v) if span else mask(v)) for name,v in inputs.items()}
    def fmt(a):
        if span:return ' '.join(f'{x}:{y}' for x,y in runs(a)) or '∅'
        return ''.join('1' if i in a else '0' for i in range(len(next(iter(inputs.values())))))
    for step in recipe.split(';'):
        if step.startswith('!'):
            _,op,l,*args=step.split()
            rr=list(runs(layers[l]))
            if op=='width':vals=[y-x for x,y in rr]
            elif op=='space':vals=[b[0]-a[1] for a,b in zip(rr,rr[1:])]
            elif op=='external':vals=[max(a-y,x-b) for x,y in rr for a,b in runs(layers[args[0]]) if a>=y or x>=b]
            elif op=='enclose':vals=[min(x-a,b-y) for x,y in rr for a,b in runs(layers[args[0]]) if x>=a and y<=b]
            else:raise ValueError(op)
            desc.append(op+' · '+('minimum '+str(min(vals))+' nm' if vals else 'no comparable edges')+', violation below '+args[-1]+' nm')
            return ('marker' if vals and min(vals)<int(args[-1]) else 'clear'),desc
        name,rhs=step.split('=')
        op,x,y=rhs.split()
        a=layers[x]
        if op in ('grow','shrink'):
            n=int(y)*(1 if op=='grow' else -1)
            v={i for l,r in runs(a) for i in range(l-n,r+n)}
        else:
            b=layers[y]
            if op in ['hit','miss','inside']:
                v=set()
                for l,r in runs(a):
                    g=set(range(l,r))
                    if {'hit':bool(g&b),'miss':not g&b,'inside':g<=b}[op]:v|=g
            else:v={'and':a&b,'or':a|b,'sub':a-b,'xor':a^b}[op]
        layers[name]=v
        desc.append(name+' = '+rhs+' → '+fmt(v))
    return ('-' if not v and span else fmt(v)),desc
count=0
traces={}
for t in tasks:
    picked=[]
    for i,test in enumerate(t['tests']):
        res,desc=solve(t,test['input'])
        assert res==test['expected'],(t['index'],t.get('recipe'),test,res,desc)
        if i in (t['bad'],(t['bad']+1)%len(t['tests'])):picked.append((i,'. '.join(desc)+'. Result · '+str(res)+'.'))
        count+=1
    traces[t['index']]=dict(picked)
assert len(traces)==450
print('Recomputed',count,'fixtures over',len(tasks),'rule exercises')
Path('dist/trace46.js').write_text('const traces46='+json.dumps(traces,ensure_ascii=False)+';\n')

