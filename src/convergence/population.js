const wallets=Object.freeze(['A','B','C']);
export function population({seed=369,ticks=24,topology='ring',policy='local',perQueue=4}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(ticks)||ticks<1||ticks>256||
   !Number.isSafeInteger(perQueue)||perQueue<1||perQueue>16||!['ring','line'].includes(topology)||!['local','coordinator'].includes(policy))throw new RangeError('POPULATION_BOUND');
 const queues=wallets.map(()=>[]), work=wallets.map(()=>[]), steps=[], budgets=[ticks,ticks,ticks];let state=seed,admitted=0,refused=0;
 const connected=(a,b)=>a===b||topology==='ring'||Math.abs(a-b)===1;
 for(let tick=0;tick<ticks;tick++){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const source=state%3, skill=(state>>>16)%3;
  const job={id:'j'+tick,source,skill};
  const candidates=policy==='local'?[source]:wallets.map((_,i)=>i).filter(i=>connected(source,i));
  // The coordinator sees only allowed-neighbor lengths; each worker sees its own queue.
  const target=[...candidates].sort((a,b)=>Number(b===skill)-Number(a===skill)||queues[a].length-queues[b].length||a-b)
    .find(i=>queues[i].length<perQueue);
  if(target===undefined){refused++;steps.push({id:job.id,state:'refused'});}else{
   admitted++;queues[target].push(job);steps.push({id:job.id,state:'admitted',worker:wallets[target]});
  }
  queues.forEach((q,i)=>{
   const j=q[0];if(!j)return;
   const cost=j.skill===i?1:2;
   j.spent=(j.spent??0)+1;budgets[i]--;
   if(j.spent===cost){work[i].push(j.id);q.shift();}
  });
 }
 const finished=work.flat().length,pending=queues.flat().length,used=ticks*3-budgets.reduce((a,b)=>a+b,0);
 if(admitted!==finished+pending||ticks!==refused+admitted||budgets.some(x=>x<0))throw new Error('ACCOUNTING_DRIFT');
 return {classification:'LOCAL_SYNTHETIC_NO_WORKER_DISPATCH',seed,ticks,topology,policy,admitted,refused,finished,pending,used,
  remainingBudgets:budgets,workerReceipts:wallets.map((id,i)=>({id,done:work[i],pending:queues[i].map(j=>j.id)})),steps};
}
