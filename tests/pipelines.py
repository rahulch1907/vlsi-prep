import json,subprocess,shlex,os,collections,pathlib
here=pathlib.Path(__file__).parent
tasks=json.loads((here.parent/'editorial'/'v16'/'linux.json').read_text())
commands=collections.Counter()
assert len(tasks)==len(set(t['solution'] for t in tasks))==96
for t in tasks:
 assert len(t['tests'])==len(set(tuple(e['input']) for e in t['tests']))==6
 for stage in t['solution'].split('|'):
  commands[stage.strip().split()[0]]+=1
 for e in t['tests']:
  data=''.join(l+'\n' for l in e['input']).encode()
  for index,stage in enumerate(t['solution'].split('|')):
   args=shlex.split(stage)
   if index==0:assert args.pop()=='run.log'
   assert args[0] in 'cat grep cut sort uniq wc head tail'.split()
   p=subprocess.run(args,input=data,stdout=subprocess.PIPE,stderr=subprocess.PIPE,env={'LC_ALL':'C','PATH':'/usr/bin:/bin'})
   assert p.returncode in ([0,1] if args[0]=='grep' else [0]),(args,p.stderr)
   data=p.stdout
  assert data.decode().removesuffix('\n')==e['expected'],(t['title'],e,data)
print(commands)
print('Passed',len(tasks)*6)
