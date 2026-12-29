const fs=require('node:fs'),assert=require('node:assert/strict');
const tasks=require('./metrics.json').concat(require('./linux.json'));
const patterns=fs.readFileSync(__dirname+'/patterns.txt','utf8').trimEnd().split('\n');
for(const [i,row] of patterns.entries()){
 const [title,brief,...rest]=row.split('|'),negative=rest.pop().split(','),positive=[...new Set(rest.pop().split(','))];
 const solution='^'+rest.join('|')+'$';
 const tests=[...positive.map(input=>({input,expected:true})),...negative.map(input=>({input,expected:false})),{input:'',expected:false}];
 for(const t of tests)assert.equal(new RegExp(solution).test(t.input),t.expected,title+' '+t.input);
 tasks.push({lang:'Regex',area:'Log parsing',title,brief:'Write a case-sensitive JavaScript pattern matching only complete lines with '+brief+'. Use the raw expression without enclosing slashes.',starter:'.*',solution,tests,
 probe:'Would the pattern also match an extra field or a misleading prefix?',hint:'Check both ends explicitly. Try the invalid input “'+negative[0]+'” and compare it with “'+positive[0]+'”.',
 complexity:'Pattern dependent. Keep repeated alternatives unambiguous and bound the length of each log record.',alternative:'Tokenize first and check each field independently if the input can contain embedded spaces or escaping.',rank:solution.length/3});
}
assert.equal(tasks.length,955);
const incidents=require('./reports.json').concat(require('./kit.json')),defence=require('./defence.json'),projects=require('./projects.json'),rules=require('./rules.json');
for(const [array,n] of [[incidents,126],[defence,18],[projects,100],[rules,40]])assert.equal(array.length,n);
for(const c of incidents)assert(c.files.length>=2&&c.choices.length===4&&c.why.length===4&&c.choices[c.correct]&&c.follow.length===3);
for(const p of defence)assert(p.turns.length===5&&p.turns.every(t=>t.cues.length===3));
for(const a of projects)assert(a.checks.length===3&&a.files.every(x=>x.name&&x.text));
fs.writeFileSync('dist/expansion.js','// Built from editorial/v16. Append only to preserve saved exercise IDs.\nconst expansion='+JSON.stringify({tasks,incidents,defence,projects,rules})+';\n');
