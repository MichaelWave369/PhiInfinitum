import {laplacian,graph} from './graph.js';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function bound(input,max){
 const g=graph(input.n,input.edges);
 if(g.n>max)throw new RangeError('SPECTRUM_BUDGET');
 return {g,L:laplacian(g)};
}
export function spectrum(input){
 const {g,L}=bound(input,24),n=g.n;
 const a=L.map(r=>[...r]),v=L.map((r,i)=>r.map((_x,j)=>Number(i===j)));
 const max=n*n*50, tol=1e-12*Math.max(1,...L.map((r,i)=>r[i]));
 let iterations=0;
 for(;iterations<max;iterations++){
  let p=0,q=1,m=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(Math.abs(a[i][j])>m){p=i;q=j;m=Math.abs(a[i][j]);}
  if(m<=tol)break;
  const theta=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(theta),s=Math.sin(theta);
  const pp=a[p][p],qq=a[q][q],pq=a[p][q];
  for(let i=0;i<n;i++)if(i!==p&&i!==q){
   const x=a[i][p],y=a[i][q];a[i][p]=a[p][i]=c*x-s*y;a[i][q]=a[q][i]=s*x+c*y;
  }
  a[p][p]=c*c*pp-2*s*c*pq+s*s*qq;a[q][q]=s*s*pp+2*s*c*pq+c*c*qq;a[p][q]=a[q][p]=0;
  for(let i=0;i<n;i++){const x=v[i][p],y=v[i][q];v[i][p]=c*x-s*y;v[i][q]=s*x+c*y;}
 }
 const pairs=Array.from({length:n},(_,j)=>{
  const vector=v.map(r=>r[j]),value=a[j][j];
  return {vector,value,residual:Math.hypot(...L.map((r,i)=>dot(r,vector)-value*vector[i]))};
 }).sort((x,y)=>x.value-y.value);
 const residual=Math.max(...pairs.map(x=>x.residual));
 return {status:iterations<max&&residual<=n*tol?'converged':'inconclusive',iterations,tolerance:n*tol,pairs,maxResidual:residual};
}
export function diffuse(input,start,{kappa=1,dt=.01,steps=100}={}){
 const {g,L}=bound(input,32);
 if(!Array.isArray(start)||start.length!==g.n||!Array.from(start).every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e6)
 ||!Number.isFinite(kappa)||kappa<0||kappa>100||!Number.isFinite(dt)||dt<=0||dt>1||!Number.isSafeInteger(steps)||steps<0||steps>2000)throw new RangeError('DIFFUSION_BOUND');
 const maxDegree=Math.max(...L.map((r,i)=>r[i]));
 if(kappa*dt*maxDegree>1)throw new RangeError('UNSTABLE_OR_NONPOSITIVE_STEP');
 let x=[...start];for(let i=0;i<steps;i++)x=x.map((z,j)=>z-kappa*dt*dot(L[j],x));
 return {values:x,actualTime:steps*dt,mean:x.reduce((a,b)=>a+b,0)/x.length,scheme:'forward Euler'};
}
export function heat(input,start,time,{kappa=1}={}){
 const s=spectrum(input);
 if(!Array.isArray(start)||start.length!==s.pairs.length||!Array.from(start).every(x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e6)||
  !Number.isFinite(time)||time<0||time>100||!Number.isFinite(kappa)||kappa<0||kappa>100)throw new RangeError('HEAT_BOUND');
 if(s.status!=='converged')return {status:'inconclusive',maxResidual:s.maxResidual};
 const amplitudes=s.pairs.map(p=>dot(start,p.vector)*Math.exp(-kappa*time*Math.max(0,p.value)));
 return {status:'converged',values:start.map((_,i)=>s.pairs.reduce((a,p,j)=>a+amplitudes[j]*p.vector[i],0)),
   maxResidual:s.maxResidual,scheme:'symmetric eigendecomposition'};
}
