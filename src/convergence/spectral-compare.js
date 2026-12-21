import {ODLYZKO} from './arithmetic-spectrum.js';
import {topology} from './graph.js';
import {spectrum} from './spectrum.js';
function unitRange(v){
 const lo=Math.min(...v),hi=Math.max(...v);
 return v.map(x=>hi===lo?0:(x-lo)/(hi-lo));
}
const l1=(x,y)=>x.reduce((s,v,i)=>s+Math.abs(v-y[i]),0)/x.length;
const sorted=x=>[...x].sort((a,b)=>a-b);
export function spectralCompare(){
 const n=16, arithmetic=unitRange(ODLYZKO.slice(0,n));
 const graphs=['ring','star','grid','radial','recursive'].map(kind=>{
  const g=topology(kind,n), e=spectrum(g);
  if(e.status!=='converged')return {kind,status:e.status};
  const eigen=unitRange(e.pairs.map(x=>x.value));
  const rotated=[...arithmetic.slice(5),...arithmetic.slice(0,5)];
  return {kind,edges:g.edges.length,rankedDistance:l1(eigen,arithmetic),shuffledOrderedDistance:l1(eigen,rotated),
   shuffledDistributionDistance:l1(sorted(eigen),sorted(rotated)),residual:e.maxResidual};
 });
 let state=369;
 const nullDistances=Array.from({length:32},()=>{
  const x=unitRange(sorted(Array.from({length:n},()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;})));
  return l1(x,arithmetic);
 });
 return {n,method:'independent min-max normalization, equal sample count, unequal edge budgets',graphs,nullDistances,
  classification:'FINITE_DISTRIBUTION_COMPARISON_NO_IDENTIFICATION'};
}
