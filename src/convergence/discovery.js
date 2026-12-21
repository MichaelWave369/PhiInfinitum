const K=[-2,-1,0,1,2], universe=K.flatMap(a=>K.map(b=>[a,b]));
const score=(pair,rows)=>rows.reduce((s,[x,y,v])=>s+Math.abs(pair[0]*x+pair[1]*y-v),0);
export function discovery({seed=369,budget=8,fixture='linear'}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff||!Number.isSafeInteger(budget)||budget<1||budget>25||
  !['linear','shifted','nonlinear'].includes(fixture))throw new RangeError('SEARCH_BOUND');
 const generate=(x,y,hold)=>fixture==='nonlinear'?x*y:2*x-y+(hold&&fixture==='shifted'?2:0);
 const fit=[[1,0],[0,1],[1,1],[-1,2]].map(([x,y])=>[x,y,generate(x,y,false)]);
 const held=[[2,3],[-2,1],[1,-2],[3,0]].map(([x,y])=>[x,y,generate(x,y,true)]);
 let state=seed;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2**32;};
 const ordered=[...universe],random=[...universe];
 for(let j=random.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[random[j],random[k]]=[random[k],random[j]];}
 const path=(name,order)=>{
  const trials=order.slice(0,budget).map(pair=>({pair,trainError:score(pair,fit)}));
  const winner=trials.reduce((a,b)=>b.trainError<a.trainError?b:a);
  return {name,trials,winner,holdoutError:score(winner.pair,held),candidateBudget:budget,evaluations:fit.length*budget,holdoutUnseenAtSelection:true};
 };
 return {seed,model:'finite linear transforms',fixture,fit,held,policies:[path('systematic',ordered),path('random-without-replacement',random)]};
}
