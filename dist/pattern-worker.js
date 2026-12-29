// Patterns only run here. The page terminates the worker if a match stalls.
self.onmessage=({data})=>{
 try{
  const re=new RegExp(data.pattern);
  self.postMessage({results:data.inputs.map(s=>re.test(s))});
 }catch(e){self.postMessage({error:e.message})}
};
