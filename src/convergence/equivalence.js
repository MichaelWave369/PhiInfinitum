import {canonical,fraction} from './wire.js';
import {exactResidual} from './linear-exact.js';
import {spectrum} from './spectrum.js';
import {graph} from './graph.js';
const check=(status,method,witness=null)=>({status,method,witness,authority:'NONE'});
const valid=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e9;
const same=(a,b)=>canonical(a)===canonical(b);
export const classes=Object.freeze(['numerical','algebraic','geometric','topological','spectral','dynamical','observational','informational','physical']);
export function compare(kind,source,target,options={}){
 if(!classes.includes(kind))throw new TypeError('COMPARISON_CLASS');
 if(kind==='physical')return check('UNKNOWN','no physical identification by finite resemblance');
 if(kind==='algebraic')return check(same(fraction(source),fraction(target))?'MATCH':'DIFFER','exact rational equality',[source,target]);
 if(kind==='informational'){
  if(!source||!target||typeof source.digest!=='string'||typeof target.digest!=='string'||!['source','target'].every((_,i)=>/^[a-f0-9]{64}$/.test([source,target][i].digest)))throw new TypeError('DIGEST_SHAPE');
  return check(source.digest===target.digest?'MATCH':'DIFFER','provided digests only; no claim of meaning or authority');
 }
 if(kind==='numerical'){
  if(!valid(source)||!valid(target)||!valid(options.tolerance)||options.tolerance<0)throw new TypeError('NUMERIC_RANGE');
  const abs=Math.abs(source-target);return check(abs<=options.tolerance?'MATCH':'DIFFER','fixed absolute tolerance',{abs,tolerance:options.tolerance});
 }
 if(kind==='geometric'){
  if(!source||!target||!Array.isArray(source.orderedSquaredDistances)||!Array.isArray(target.orderedSquaredDistances)||
   source.orderedSquaredDistances.length>256||target.orderedSquaredDistances.length>256)throw new TypeError('DISTANCE_SHAPE');
  const a=Array.from(source.orderedSquaredDistances,fraction), b=Array.from(target.orderedSquaredDistances,fraction);
  return check(same(a,b)?'MATCH':'DIFFER','ordered provided exact squared-distance summaries only');
 }
 if(kind==='topological'){
  const a=graph(source.n,source.edges), b=graph(target.n,target.edges);
  if(a.n!==b.n||a.edges.length!==b.edges.length)return check('DIFFER','node/edge count obstruction');
  const degree=x=>x.adjacency.map(r=>r.length).sort((a,b)=>a-b);
  if(!same(degree(a),degree(b)))return check('DIFFER','degree multiset obstruction');
  if(!Array.isArray(options.permutation))return check('UNKNOWN','matching degrees do not prove isomorphism');
  const p=options.permutation;
  if(p.length!==a.n||new Set(p).size!==a.n||!Array.from(p).every(i=>Number.isInteger(i)&&i>=0&&i<a.n))throw new TypeError('PERMUTATION');
  const key=(x,y)=>Math.min(x,y)+':'+Math.max(x,y), actual=new Set(b.edges.map(([x,y])=>key(x,y)));
  return check(a.edges.every(([x,y])=>actual.has(key(p[x],p[y])))?'MATCH':'WITNESS_REFUTED','supplied unweighted adjacency bijection');
 }
 if(kind==='spectral'){
  const a=spectrum(source),b=spectrum(target),t=options.tolerance;
  if(!valid(t)||t<=0)throw new TypeError('SPECTRUM_TOLERANCE');
  if(a.status!=='converged'||b.status!=='converged'||a.maxResidual>t||b.maxResidual>t)return check('UNKNOWN','computed eigenpair residual exceeds declared tolerance');
  return check(a.pairs.length===b.pairs.length&&a.pairs.every((p,i)=>Math.abs(p.value-b.pairs[i].value)<=t)?'MATCH':'DIFFER','numeric spectra only',{t});
 }
 if(kind==='dynamical'){
  if(!Array.isArray(source)||!Array.isArray(target)||source.length>128||target.length>128)throw new TypeError('TRAJECTORY_BOUND');
  return check(same(source,target)?'MATCH':'DIFFER','finite recorded trace equality only');
 }
 if(!Array.isArray(source)||!Array.isArray(target)||!Array.isArray(options.rows))throw new TypeError('OBSERVATION_BOUND');
 const z=options.rows.map(()=>['0','1']);
 const a=exactResidual(options.rows,source,z),b=exactResidual(options.rows,target,z);
 return check(same(a,b)?'MATCH':'DIFFER','exact observations only',{source:a,target:b});
}
