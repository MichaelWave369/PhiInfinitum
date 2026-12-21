import {buildGraph,transformCoordinate} from '../engine.js';
import {Rational} from '../first-machine/contracts.js';
import {fraction} from './wire.js';
const z=new Rational(0), MAX_VALUES=128;
const read=x=>new Rational(...fraction(x));
const enc=x=>fraction([String(x.n),String(x.d)]);
const add=(x,y)=>{const z=x.add(y);enc(z);return z;};
const scale=(xs,n,d)=>xs.mul(new Rational(n,d));
export function nestedFormation({topology='hex',radius=1,depth=2,spacing='uniform'}={}){
 if(!['hex','square'].includes(topology)||!['uniform','fib'].includes(spacing))throw new TypeError('FORMATION_KIND');
 const g=buildGraph({topology,radius,depth});
 const gaps=spacing==='fib'?[1,1,2]:[1,1,1];
 return {topology,depth,abstractLayerGaps:gaps.slice(0,depth-1),physicalLength:null,
   nodes:g.nodes.map((v,i)=>({id:v.id,index:i,path:v.path.map(q=>[...q]),parent:v.parent,level:v.level})),edges:g.edges};
}
export function formationSymmetry(g,turns,mirror=false){
 if(!Number.isSafeInteger(turns)||Math.abs(turns)>24||typeof mirror!=='boolean')throw new RangeError('SYMMETRY_BOUND');
 const index=new Map(g.nodes.map(v=>[v.id,v.index]));
 const perm=g.nodes.map(v=>index.get(v.path.map(p=>transformCoordinate(p,g.topology,turns,mirror).join(',')).join('/')));
 if(perm.some(x=>x===undefined)||new Set(perm).size!==g.nodes.length)throw new TypeError('NOT_A_PERMUTATION');
 return perm;
}
export function restrict(values){
 if(!Array.isArray(values)||values.length<2||values.length>MAX_VALUES)throw new RangeError('AGGREGATE_LIMIT');
 const v=Array.from(values,read);
 const mean=scale(v.reduce(add,z),1,v.length);
 const residual=v.map(x=>enc(add(x,mean.neg())));
 return {schema:'phiconvergence.restriction.v1',count:v.length,average:enc(mean),residual};
}
export function prolong(record){
 if(!record||Object.keys(record).length!==4||record.schema!=='phiconvergence.restriction.v1'||
   !Number.isSafeInteger(record.count)||record.count<2||record.count>MAX_VALUES||
   !Array.isArray(record.residual)||record.residual.length!==record.count)throw new TypeError('RESIDUAL_REQUIRED');
 const q=read(record.average), residual=Array.from(record.residual,read);
 if(residual.reduce(add,z).n!==0n)throw new TypeError('RESIDUAL_NOT_CONSERVATIVE');
 return residual.map(x=>enc(add(x,q)));
}
