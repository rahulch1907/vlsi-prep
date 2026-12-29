// Small local interpreter. There is no shell, native code or JavaScript evaluation.
// Inputs are fixed interview fixtures. Identifiers only resolve in a private Map.
const practiceVM=(()=>{
 const fail=message=>{throw Error(message)};
 const num=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e12?v:fail('Expected a finite number below 10¹² in magnitude.');
 const check=v=>typeof v==='number'?num(v):typeof v==='string'&&v.length>4096?fail('String limit exceeded.'):v;
 const size=v=>Array.isArray(v)||typeof v==='string'?v.length:v instanceof Map?v.size:fail('Expected a list, dictionary or string.');
 function expression(source,scope,lang,budget){
  const parts=source.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\$?[A-Za-z_]\w*|\d+(?:\.\d+)?|==|!=|<=|>=|&&|\|\||\/\/|[^\s]/g)||[];
  if(parts.length>192)fail('Simplify the expression to under 192 tokens.');
  let pos=0;
  const look=()=>parts[pos], next=()=>parts[pos++], take=s=>look()===s&&(next(),true), need=s=>take(s)||fail('Expected '+s+' near '+(look()||'the end')+'.');
  const priority={'or':1,'||':1,'and':2,'&&':2,'==':3,'!=':3,'<':3,'>':3,'<=':3,'>=':3,'in':3,'+':4,'-':4,'*':5,'/':5,'//':5,'%':5};
  const py=lang==='Python',skill=lang==='SKILL';
  function args(live){
   let values=[];
   if(!take(')')){
    do {values.push(parse(0,live))}while(take(','));
    need(')');
   }
   return values;
  }
  function parse(min,live){
   if(--budget.n<0)fail('Step limit reached.');
   const token=next();
   let v;
   if(token==null)fail('Complete the expression.');
   if(token==='('){v=parse(0,live);need(')')}
   else if(token==='-'||token==='+'||token==='!'||(py&&token==='not')){
    const x=parse(token==='not'?3:6,live);
    if(live)v=token==='-'?-num(x):token==='+'?num(x):!x;
   }else if(skill&&token==='if'){
    need('(');const test=parse(0,live);need('then');
    const a=parse(0,live&&!!test);need('else');const b=parse(0,live&&!test);need(')');
    v=test?a:b;
   }else if(py&&token==='['){
    v=[];if(!take(']')){do {v.push(parse(0,live))}while(take(','));need(']')}
   }else if(py&&token==='{'){need('}');v=new Map()}
   else if(py&&/^['"]/.test(token)&&token.length>=2){
    v=token.slice(1,-1).replace(/\\(.)/g,(_,c)=>c==='t'?'\t':c==='n'?'\n':c);
   }else if(/^\d/.test(token))v=num(Number(token));
   else if(py&&look()==='('){
    next();const a=args(live);
    if(live)switch(token){
     case 'len': v=size(a[0]);break;
     case 'int':v=num(Math.trunc(Number(a[0])));break;
     case 'str':v=String(a[0]);break;
     case 'abs':v=Math.abs(num(a[0]));break;
     case 'min':case 'max':v=Math[token](...a.map(num));break;
     case 'sum':v=a[0].reduce((p,x)=>p+num(x),0);break;
     case 'set':v=[...new Set(a[0]||[])];break;
     case 'sorted':v=[...a[0]].sort((x,y)=>typeof x==='number'?x-y:x<y?-1:x>y?1:0);break;
     default:fail('Unsupported function '+token+'. See supported syntax.');
    }
   }else{
    if(!/^\$?[A-Za-z_]\w*$/.test(token))fail('Unexpected '+token+'.');
    if(['Tcl','Perl'].includes(lang)&&!token.startsWith('$'))fail('Prefix '+token+' with $.');
    const name=token.replace(/^\$/,'');
    if(live&&!scope.has(name))fail('Unknown variable '+token+'.');
    v=scope.get(name);
   }
   while(py&&(look()==='['||look()==='.')){
    if(take('[')){
     const key=parse(0,live);need(']');
     if(live){
      if(v instanceof Map){if(!v.has(key))fail('Missing key '+key+'.');v=v.get(key)}
      else{if(!Number.isInteger(key)||key>=size(v)||key< -size(v))fail('Index out of range.');v=v.at(key)}
     }
    }else{
     need('.');const method=next();need('(');const a=args(live);
     if(!live)continue;
     if(method==='split'&&typeof v==='string'){
      if(a.length>1)fail('Only one separator is supported.');
      v=a.length?v.split(a[0]):v.trim()?v.trim().split(/\s+/):[];
     }else if(['strip','lower','upper'].includes(method)&&typeof v==='string'&&!a.length){
      v=method==='strip'?v.trim():method==='lower'?v.toLowerCase():v.toUpperCase();
     }else if(method==='startswith'&&typeof v==='string')v=v.startsWith(a[0]);
     else if(['append','add'].includes(method)&&Array.isArray(v)){
      if(v.length>500||typeof a[0]==='object')fail('Use a short list of flat values.');
      if(method==='append'||!v.includes(a[0]))v.push(a[0]);v=null;
     }else if(v instanceof Map&&['get','setdefault'].includes(method)){
      if(method==='setdefault'&&!v.has(a[0]))v.set(a[0],a[1]);
      v=v.has(a[0])?v.get(a[0]):a[1];
     }else fail('Unsupported '+method+' for this value.');
    }
   }
   while(Object.hasOwn(priority,look())&&priority[look()]>=min){
    const op=next();
    if((!py&&['in','and','or','//'].includes(op))||(py&&['||','&&'].includes(op)))fail('Operator unavailable for '+lang+'.');
    const lazy=(op==='and'||op==='&&')&&!v||(op==='or'||op==='||')&&!!v;
    const y=parse(priority[op]+1,live&&!lazy);if(!live||lazy)continue;
    switch(op){
     case 'or':case '||':case 'and':case '&&':v=y;break;
     case '==':v=v===y;break;case '!=':v=v!==y;break;
     case '<':v=v<y;break;case '<=':v=v<=y;break;case '>':v=v>y;break;case '>=':v=v>=y;break;
     case 'in':v=y instanceof Map?y.has(v):y.includes(v);break;
     case '+':v=py&&typeof v==='string'&&typeof y==='string'?v+y:num(v)+num(y);break;
     case '-':v=num(v)-num(y);break;case '*':v=num(v)*num(y);break;
     case '/':case '//':{
      const quotient=num(v)/num(y);
      v=op==='//'?Math.floor(quotient):lang==='Shell'?Math.trunc(quotient):lang==='Tcl'&&Number.isInteger(v)&&Number.isInteger(y)?Math.floor(quotient):quotient;break;
     }
     case '%':v=num(v)%num(y);break;
    }
    check(v);
   }
   if(min===0&&!py&&!skill&&take('?')){
    const a=parse(0,live&&!!v);need(':');const b=parse(0,live&&!v);v=v?a:b;
   }
   return check(v);
  }
  const result=parse(0,true);if(pos<parts.length)fail('Unexpected token '+look()+'.');return result;
 }
 function python(code,rows){
  const lines=code.replace(/\t/g,'    ').split('\n').map((l,i)=>({n:i+1,s:l.trim(),level:l.search(/\S/)})).filter(l=>l.s&&!l.s.startsWith('#'));
  if(!/^def +solve\(rows\)\s*:$/.test(lines[0]?.s))fail('Start with def solve(rows):');
  const env=new Map([['rows',rows.slice()]]),budget={n:8000};
  const expr=s=>expression(s,env,'Python',budget);
  function block(from,to){
   if(!lines[from]?.level)fail('Indent the function body.');
   for(let i=from;i<to;i++){
    const {level,s,n}=lines[i];
    try{
     if(level!==lines[from].level)fail('Unexpected indentation.');
     if(/^return +/.test(s))return {value:expr(s.slice(7))};
     if(s==='continue')return {skip:true};
     const loop=s.match(/^for +([A-Za-z_]\w*) +in +(.+):$/),cond=s.match(/^if +(.+):$/);
     if(loop||cond){
      let end=i+1;while(end<to&&lines[end].level>level)end++;
      if(end===i+1)fail('Indent the next line.');
      if(loop){
       if(budget.loop)fail('One loop level is supported.');
       const list=expr(loop[2]);if(!Array.isArray(list))fail('Loop over a list.');
       budget.loop=true;
       for(const item of list.slice()){
        env.set(loop[1],item);const x=block(i+1,end);if(x&&!x.skip)return x;
       }budget.loop=false;
      }else if(expr(cond[1])){const x=block(i+1,end);if(x)return x}
      i=end-1;continue;
     }
     const m=s.match(/^([A-Za-z_]\w*(?:\[[^\]]+\])?(?:\s*,\s*\w+)*)\s*(\+?=)(?!=)\s*(.+)$/);
     if(!m){expr(s);continue}
     const val=expr(m[3]),names=m[1].split(/\s*,\s*/);
     if(names.length>1&&(!Array.isArray(val)||val.length!==names.length))fail('Field count does not match the assignment.');
     names.forEach((name,j)=>{
      const key=name.match(/^(\w+)\[(.+)\]$/),map=key?env.get(key[1]):env,k=key?expr(key[2]):name;
      if(!(map instanceof Map))fail('Assign by key only in a dictionary.');
      const value=names.length>1?val[j]:val;
      map.set(k,m[2]==='+='?num(map.get(k))+num(value):value);
     });
    }catch(error){if(/^Line /.test(error.message))throw error;fail('Line '+n+' · '+error.message)}
   }
  }
  const result=block(1,lines.length);
  if(!result||result.skip)fail('Return a value from solve.');
  if(typeof result.value==='object'&&!Array.isArray(result.value))fail('Return a number, string or flat list.');
  return result.value;
 }
 function pipeline(code,input){
  let list=null;
  for(const [index,stage] of code.trim().split('|').entries()){
   let [cmd,...args]=(stage.match(/'[^']*'|"[^"]*"|[^'" \t\r\n]+/g)||[]).map(x=>/^['"]/.test(x)?x.slice(1,-1):x);
   if(index===0){
    if(args.pop()!=='run.log')fail('Read run.log in the first command.');
    list=input.slice();
   }
   switch(cmd){
    case 'cat':if(args.length)fail('Use cat run.log.');break;
    case 'grep':{
     const term=args.pop();
     if(!term||args.some(a=>!/^-[Fivx]+$/.test(a))||(!args.join('').includes('F')&&/[.*+?()[\]{}\\]/.test(term)))fail('Use grep with a literal, ^prefix or suffix$.');
     const flags=args.join(''),norm=s=>flags.includes('i')?s.toLowerCase():s;
     list=list.filter(l=>{
      const s=norm(l),t=norm(term),fixed=flags.includes('F');
      const match=flags.includes('x')?s===t:!fixed&&t.startsWith('^')?s.startsWith(t.slice(1)):!fixed&&t.endsWith('$')?s.endsWith(t.slice(0,-1)):s.includes(t);
      return flags.includes('v')?!match:match;
     });break;
    }
    case 'cut':{
     const conf=args.join('').match(/^-d(.)-f([1-9]\d?)$/);if(!conf)fail("Use cut -d ' ' -f 2 with a single separator and field.");
     list=list.map(l=>l.includes(conf[1])?l.split(conf[1])[Number(conf[2])-1]||'':l);break;
    }
    case 'sort':{
     if(args.some(a=>!/^-[run]+$/.test(a)))fail('Supported sort flags are -r, -u and -n.');
     const f=args.join('');
     list.sort(f.includes('n')?(a,b)=>Number(a)-Number(b):undefined);
     if(f.includes('r'))list.reverse();if(f.includes('u'))list=[...new Set(list)];break;
    }
    case 'uniq':{
     if(args.length&&args.join(' ')!=='-d')fail('Use uniq or uniq -d.');
     list=list.filter((x,i)=>x!==list[i-1]&&(!args.length||x===list[i+1]));break;
    }
    case 'wc':if(args.join(' ')!=='-l'||index===0)fail('Pipe lines into wc -l.');list=[String(list.length)];break;
    case 'head':case 'tail':{
     const m=args.join('').match(/^-n([1-9]\d*)$/);if(!m)fail('Specify a positive line count with -n.');
     list=cmd==='head'?list.slice(0,+m[1]):list.slice(-m[1]);break;
    }
    default:fail('Unsupported command. Only the listed pipeline commands are available.');
   }
  }
  return list.join('\n');
 }
 function run(lang,code,input){
  if(!code.trim()||code.length>3200)fail('Use 1 to 3,200 characters.');
  if(lang==='Python')return python(code,input);
  if(lang==='Linux')return pipeline(code,input);
  const patterns={Tcl:/^expr\s+\{([\s\S]+)\}$/,Perl:/^return\s+([\s\S]+);$/,Shell:/^echo\s+"\$\(\(([\s\S]+)\)\)"$/,SKILL:/^([\s\S]+)$/};
  const m=code.trim().match(patterns[lang]);if(!m)fail('Keep the starter wrapper and edit the expression inside it.');
  const v=expression(m[1],new Map(Object.entries(input)),lang,{n:600});
  return typeof v==='boolean'&&!['SKILL','Perl'].includes(lang)?Number(v):v;
 }
 return {run};
})();
