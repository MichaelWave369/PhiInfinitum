const finite=(x,limit)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=limit;
const minmax=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const TAU=2*Math.PI;
function prepare({phases,omega,edges,phaseCoupling=1,disabled=[],gate='sine',dt=.025,steps=40}){
 if(!Array.isArray(phases)||!minmax(phases.length,1,64)||!Array.from(phases).every(x=>finite(x,TAU))||
   !Array.isArray(omega)||omega.length!==phases.length||!Array.from(omega).every(x=>finite(x,4))||
   !minmax(steps,0,2000)||!finite(dt,.05)||dt<=0||
   !finite(phaseCoupling,1)||phaseCoupling<0||!['sine','saturating'].includes(gate)||
   !Array.isArray(edges)||edges.length>512||!Array.isArray(disabled)||disabled.length>phases.length||
   !Array.from(disabled).every(i=>minmax(i,0,phases.length-1))||new Set(disabled).size!==disabled.length)throw new RangeError('INTEGRATION_BOUND');
 const off=new Set(disabled),seen=new Set();
 const selected=[];
 for(const edge of edges){
  if(!Array.isArray(edge)||edge.length!==3)throw new TypeError('EDGE_SHAPE');
  const [a,b,w]=edge,k=Math.min(a,b)+':'+Math.max(a,b);
  if(!minmax(a,0,phases.length-1)||!minmax(b,0,phases.length-1)||a===b||!finite(w,1)||w<0||seen.has(k))throw new TypeError('EDGE_DOMAIN');
  seen.add(k);if(w&&!off.has(a)&&!off.has(b))selected.push([a,b,w*phaseCoupling]);
 }
 const force=x=>{
  const y=omega.map((v,i)=>off.has(i)?0:v);
  for(const [a,b,w] of selected){
   const s=Math.sin(x[b]-x[a]),f=w*(gate==='saturating'?Math.tanh(2*s):s);
   y[a]+=f;y[b]-=f;
  }
  return y;
 };
 return {force,steps,dt,selected};
}
const shift=(x,y,scale)=>x.map((v,i)=>v+scale*y[i]);
export function integratePhase(input){
 const {force,steps,dt,selected}=prepare(input);
 let x=[...input.phases];
 for(let t=0;t<steps;t++){
  const a=force(x),b=force(shift(x,a,dt/2)),c=force(shift(x,b,dt/2)),d=force(shift(x,c,dt));
  x=x.map((v,i)=>v+dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
 }
 if(!x.every(y=>Number.isFinite(y)))throw new RangeError('INTEGRATION_INVALID');
 const s=x.reduce((z,y)=>z+Math.sin(y),0), c=x.reduce((z,y)=>z+Math.cos(y),0);
 return {phase:x,steps,time:steps*dt,activeEdges:selected.filter(e=>e[2]!==0).length,order:Math.hypot(s,c)/x.length};
}
