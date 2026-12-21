const caps=[1,2,1,2];
const ds=[[0,1,2,1],[1,0,1,2],[2,1,0,1],[1,2,1,0]];
const options=['round-robin','least-loaded','shortest-path','damped-pressure'];
const div=(a,b)=>a/b;
export function makeTrace({ticks=48,seed=369,pattern='burst'}={}){
 if(!Number.isSafeInteger(ticks)||ticks<1||ticks>256||!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||
   !['burst','flat','skewed'].includes(pattern))throw new RangeError('TRACE_BOUND');
 let rng=seed,id=0;
 return Array.from({length:ticks},(_,t)=>{
  const count=pattern==='burst'?(t%8<3?7:1):pattern==='skewed'?4:3;
  return Array.from({length:count},()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return {id:id++,start:pattern==='skewed'?0:rng%4,t};});
 });
}
const percentile=(a,p)=>a.length?a[Math.max(0,Math.ceil(a.length*p)-1)]:null;
export function route(trace,policy,{queueCap=6,cooldown=2}={}){
 if(!options.includes(policy)||!Array.isArray(trace)||trace.length<1||trace.length>256||
  !Number.isSafeInteger(queueCap)||queueCap<1||queueCap>32||!Number.isSafeInteger(cooldown)||cooldown<0||cooldown>10)throw new RangeError('ROUTING_BOUND');
 const Q=caps.map(()=>[]),Transit=caps.map(()=>[]), done=caps.map(()=>0), drop=[], results=[], seen=new Set(), smoothed=caps.map(()=>0), last=[-1,-1,-1,-1], switched=[0,0,0,0], lastTick=[-100,-100,-100,-100];
 let rr=0;const loads=()=>Q.map((q,i)=>q.length+Transit[i].length);
 for(let t=0;t<trace.length;t++){
  const batch=trace[t];
  if(!Array.isArray(batch)||batch.length>16)throw new RangeError('TRACE_BATCH');
  Transit.forEach((l,i)=>{const arrived=l.filter(j=>j.ready<=t);Q[i].push(...arrived);Transit[i]=l.filter(j=>j.ready>t);});
  for(const raw of batch){
   if(!raw||!Number.isSafeInteger(raw.id)||raw.id<0||seen.has(raw.id)||!Number.isSafeInteger(raw.start)||raw.start<0||raw.start>=4||raw.t!==t)throw new TypeError('TRACE_RECORD');
   seen.add(raw.id);const l=loads(), eligible=l.map((_,i)=>i).filter(i=>l[i]<queueCap);
   if(!eligible.length){drop.push(raw.id);continue;}
   const cost=i=>{
    switch(policy){
     case 'round-robin':return (i-rr+4)%4;
     case 'least-loaded':return div(l[i],caps[i]);
     case 'shortest-path':return ds[raw.start][i];
     default:return ds[raw.start][i]+.7*div(l[i]+smoothed[i],caps[i]);
    }
   };
   eligible.sort((a,b)=>cost(a)-cost(b)||a-b);
   let i=eligible[0];
   const previous=last[raw.start];
   if(policy==='damped-pressure'&&eligible.includes(previous)&&t-lastTick[raw.start]<=cooldown&&cost(previous)<=cost(i)+.75)i=previous;
   if(previous!==i){if(previous!==-1)switched[raw.start]++;last[raw.start]=i;lastTick[raw.start]=t;}
   rr=(i+1)%4;
   const ready=t+ds[raw.start][i], j={...raw,ready};
   if(ready===t)Q[i].push(j);else Transit[i].push(j);
  }
  Q.forEach((q,i)=>{for(const j of q.splice(0,caps[i])){done[i]++;results.push(t-j.t+1);}});
  const l=loads();smoothed.forEach((n,i)=>{smoothed[i]=.7*n+.3*l[i];});
 }
 const queued=loads().reduce((s,x)=>s+x,0),total=done.reduce((s,x)=>s+x,0),sq=done.reduce((s,x)=>s+x*x,0);
 if(total+queued+drop.length!==seen.size)throw new Error('ROUTING_ACCOUNTING');
 results.sort((a,b)=>a-b);
 return {policy,arrivals:seen.size,completed:total,queued,drops:drop.length,dropIds:drop,throughputPerTick:total/trace.length,p50:percentile(results,.50),p95:percentile(results,.95),fairness:sq?total*total/(4*sq):null,done,switches:switched.reduce((a,b)=>a+b,0),queueCap,latencyBasis:'completed-only modeled ticks; backlog and drops retained'};
}
export function routingSweep(){
 return ['flat','burst','skewed'].map(pattern=>({pattern,rows:options.map(policy=>route(makeTrace({pattern}),policy))}));
}
