"""Exercise our own fixed scalar and parsing reference programs only, outside the website."""
import json,subprocess,collections
tasks=json.load(open('editorial/v16/metrics.json'))
counts=collections.Counter()
scripts=collections.defaultdict(list);checks=collections.defaultdict(list)
for t in tasks:
    lang=t['lang'];solution=t['solution']
    if lang=='Python':
        env={};exec(solution,env)
        for row in t['tests']:
            assert env['solve'](row['input'])==row['expected'],t['title']
            counts['Python']+=1
    if lang not in ('Tcl','Perl','Shell'):continue
    for row in t['tests']:
        items=row['input'].items()
        if lang=='Tcl':command=''.join('set %s %d\n'%p for p in items)+'puts ['+solution+']'
        if lang=='Perl':command='print (sub { '+''.join('my $%s=%d;'%p for p in items)+solution+' }->()); print "\\n";'
        if lang=='Shell':command=''.join('%s=%d;'%p for p in items)+solution
        scripts[lang].append(command);checks[lang].append((row['expected'],t['title']))
for lang,exe in [('Tcl','tclsh'),('Perl','perl'),('Shell','bash')]:
    proc=subprocess.run([exe],input='\n'.join(scripts[lang]),text=True,capture_output=True,timeout=30)
    if proc.stderr: print(exe,proc.stderr[:300])
    assert proc.returncode==0
    lines=proc.stdout.splitlines(); assert len(lines)==len(checks[lang]),(lang,len(lines),len(checks[lang]))
    for line,(want,title) in zip(lines,checks[lang]):
        assert int(line)==want,(title,line,want)
        counts[lang]+=1
print('Native fixture counts',counts)
