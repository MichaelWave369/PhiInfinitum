import {Rational} from '../first-machine/contracts.js';
import {fraction} from './wire.js';
const zero=new Rational(0),one=new Rational(1), MAX=16;
const decode=x=>new Rational(...fraction(x));
const encode=q=>fraction([String(q.n),String(q.d)]);
const checked=q=>{encode(q);return q;};
const add=(x,y)=>checked(x.add(y));
const mul=(x,y)=>checked(x.mul(y));
const sub=(x,y)=>add(x,y.neg());
const inv=x=>new Rational(x.d,x.n);
const dot=(x,y)=>x.reduce((a,v,i)=>add(a,mul(v,y[i])),zero);
function vector(v,n){
 if(!Array.isArray(v)||v.length!==n)throw new TypeError('VECTOR_SHAPE');
 return Array.from(v,decode);
}
function matrix(m){
 if(!Array.isArray(m)||m.length<1||m.length>MAX||!Array.isArray(m[0])||m[0].length<1||m[0].length>MAX)throw new TypeError('LINEAR_BOUND');
 return Array.from(m,x=>vector(x,m[0].length));
}
function solve(A,b){
 const n=A[0].length, aug=A.map((row,i)=>[...row,b[i]]);
 const pivots=[];
 for(let j=0;j<n&&pivots.length<aug.length;j++){
  const i=pivots.length,p=aug.findIndex((row,r)=>r>=i&&row[j].n!==0n);
  if(p<0)continue;
  [aug[i],aug[p]]=[aug[p],aug[i]];
  const f=inv(aug[i][j]);aug[i]=aug[i].map(q=>mul(q,f));
  for(let k=0;k<aug.length;k++)if(k!==i){const c=aug[k][j];if(c.n!==0n)aug[k]=aug[k].map((q,j)=>sub(q,mul(c,aug[i][j])));}
  pivots.push(j);
 }
 if(aug.some(r=>r.slice(0,n).every(x=>x.n===0n)&&r[n].n!==0n))return {status:'inconsistent',rank:pivots.length,nullity:n-pivots.length};
 const free=Array.from({length:n},(_,i)=>i).filter(i=>!pivots.includes(i));
 const x=Array(n).fill(zero);
 pivots.forEach((j,i)=>{x[j]=aug[i][n];});
 const kernel=free.map(j=>{
  const v=Array(n).fill(zero);v[j]=one;
  pivots.forEach((k,i)=>{v[k]=aug[i][j].neg();});
  return v;
 });
 return {status:free.length?'affine':'unique',rank:pivots.length,nullity:free.length,x,kernel};
}
function out(r){
 return {...r,...(r.x?{x:r.x.map(encode),kernel:r.kernel.map(v=>v.map(encode))}:{})};
}
export function exactSolve(A,b){
 const m=matrix(A),r=vector(b,m.length);
 return out(solve(m,r));
}
export function exactResidual(A,x,b){
 const m=matrix(A),v=vector(x,m[0].length),r=vector(b,m.length);
 return m.map((row,i)=>encode(sub(dot(row,v),r[i])));
}
export function eliminateBoundary(A,b,boundary){
 const G=matrix(A),f=vector(b,G.length);
 if(G[0].length!==G.length||!Array.isArray(boundary)||boundary.length<1||boundary.length>=G.length||
    !Array.from(boundary).every(i=>Number.isInteger(i)&&i>=0&&i<G.length)||new Set(boundary).size!==boundary.length)throw new TypeError('BOUNDARY_PARTITION');
 const B=[...boundary], I=G.map((_,i)=>i).filter(i=>!B.includes(i));
 const block=(rows,cols)=>rows.map(i=>cols.map(j=>G[i][j]));
 const a=block(I,I), c=block(I,B), d=block(B,I), e=block(B,B);
 const fu=solve(a,I.map(i=>f[i]));
 if(fu.status!=='unique')return {status:'blocked-interior-singular',interior:I,boundary:B,localRank:fu.rank};
 const cols=B.map((_,j)=>solve(a,c.map(row=>row[j])).x);
 const Schur=e.map((row,i)=>row.map((q,j)=>sub(q,dot(d[i],cols[j]))));
 const rhs=B.map((i,k)=>sub(f[i],dot(d[k],fu.x)));
 const central=solve(Schur,rhs);
 const result={status:central.status,boundary:B,interior:I,boundaryDimension:B.length,schur:Schur.map(r=>r.map(encode)),rhs:rhs.map(encode),central:out(central)};
 if(!central.x)return result;
 const join=(u,w)=>{
  const full=Array(G.length).fill(zero);
  B.forEach((i,j)=>{full[i]=w[j];});
  I.forEach((i,j)=>{full[i]=sub(u[j],dot(cols.map(v=>v[j]),w));});
  return full.map(encode);
 };
 return {...result,x:join(fu.x,central.x),kernel:central.kernel.map(v=>join(I.map(()=>zero),v))};
}
