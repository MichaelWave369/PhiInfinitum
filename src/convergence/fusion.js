import {exactSolve,exactResidual} from './linear-exact.js';
import {observationGeometry} from './lenses.js';
const dot=(a,b)=>a.reduce((s,y,i)=>s+y*b[i],0);
export function exactFusion(inputs){
 if(!Array.isArray(inputs)||inputs.length<1||inputs.length>8)throw new RangeError('FUSION_BOUND');
 observationGeometry(Array.from(inputs,x=>x.lens));
 if(!Array.from(inputs).every(x=>Array.isArray(x.values)&&x.values.length===x.lens.rows.length))throw new TypeError('OBSERVATION_SHAPE');
 const A=inputs.flatMap(x=>x.lens.rows),b=inputs.flatMap(x=>x.values),r=exactSolve(A,b);
 return {...r,residual:r.x?exactResidual(A,r.x,b):null};
}
const scalar=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<1e8;
export function leastSquares(A,b,{ridge=0,holdout=null}={}){
 if(!Array.isArray(A)||A.length<1||A.length>64||!Array.isArray(A[0])||A[0].length<1||A[0].length>16||
   !Array.from(A).every(x=>Array.isArray(x)&&x.length===A[0].length&&Array.from(x).every(scalar))||
   !Array.isArray(b)||b.length!==A.length||!Array.from(b).every(scalar)||!scalar(ridge)||ridge<0)throw new RangeError('LEAST_SQUARES_BOUND');
 const n=A[0].length,m=A.length;
 if(holdout&&(!Array.isArray(holdout.row)||holdout.row.length!==n||!Array.from(holdout.row).every(scalar)||!scalar(holdout.value)))throw new TypeError('HOLDOUT');
 const M=A.map(r=>[...r]),y=[...b], permutation=Array.from({length:n},(_,i)=>i);
 if(ridge>0)for(let i=0;i<n;i++){M.push(permutation.map(j=>j===i?Math.sqrt(ridge):0));y.push(0);}
 const norm=(p,k)=>Math.hypot(...M.slice(k).map(r=>r[p]));
 const scales=permutation.map(j=>norm(j,0));
 const tol=Math.max(...scales)*1e-12,diag=[];
 for(let k=0;k<Math.min(n,M.length);k++){
  let pivot=k;for(let j=k+1;j<n;j++)if(norm(j,k)>norm(pivot,k))pivot=j;
  const nk=norm(pivot,k);
  if(nk<=tol)break;
  [permutation[pivot],permutation[k]]=[permutation[k],permutation[pivot]];
  M.forEach(r=>{[r[pivot],r[k]]=[r[k],r[pivot]];});
  const v=M.slice(k).map(r=>r[k]);v[0]+=(v[0]>=0?nk:-nk);
  const magnitude=Math.hypot(...v);for(let i=0;i<v.length;i++)v[i]/=magnitude;
  for(let j=k;j<n;j++){
   const d=2*v.reduce((s,x,i)=>s+x*M[k+i][j],0);
   v.forEach((x,i)=>{M[k+i][j]-=d*x;});
  }
  const d=2*v.reduce((s,x,i)=>s+x*y[k+i],0);v.forEach((x,i)=>{y[k+i]-=d*x;});
  diag.push(Math.abs(M[k][k]));
 }
 const rank=diag.length,ratio=rank?Math.max(...diag)/Math.min(...diag):null;
 if(rank<n)return {status:'AMBIGUOUS',rank,variables:n,conditionIndicator:ratio,solution:null,holdoutResidual:null};
 const xp=Array(n).fill(0),x=Array(n).fill(0);
 for(let i=n-1;i>=0;i--)xp[i]=(y[i]-M[i].slice(i+1).reduce((s,z,j)=>s+z*xp[i+1+j],0))/M[i][i];
 permutation.forEach((j,i)=>{x[j]=xp[i];});
 if(!x.every(Number.isFinite))throw new RangeError('SOLVE_NONFINITE');
 const residual=A.map((r,i)=>dot(r,x)-b[i]), rms=Math.hypot(...residual)/Math.sqrt(m);
 return {status:ridge>0?'REGULARIZED':ratio>1e6?'ILL_CONDITIONED':'FULL_RANK',rank,variables:n,conditionIndicator:ratio,
   solution:x,rms,holdoutResidual:holdout?dot(holdout.row,x)-holdout.value:null,method:'column-pivoted Householder QR'};
}
