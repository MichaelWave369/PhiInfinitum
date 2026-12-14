import {Rational as Q,defineGear,executeGear,squaredNorm} from './contracts.js';
import {SIGNS} from './phase.js';
const zero=new Q(0);
export function projectionGear(sign){
  if(sign!==1&&sign!==-1)throw new TypeError('Expected complementary sign');
  return defineGear({id:'phase12.project.'+sign,domain:'Q',codomain:'Q',dimension:12,information:'selective',apply:x=>x.map((v,k)=>SIGNS[k]===sign?v:zero),invariants:[{id:'sector-support',check:(_,y)=>y.every((v,k)=>SIGNS[k]===sign||v.eq(zero))}]});
}
export function reconstructSectors(positive,negative){
  const p=executeGear(projectionGear(1),positive).output;
  const n=executeGear(projectionGear(-1),negative).output;
  if(!p.every((v,k)=>v.eq(positive[k]))||!n.every((v,k)=>v.eq(negative[k])))throw new Error('Invalid sector support');
  return Object.freeze(p.map((v,k)=>v.add(n[k])));
}
export function pairGear(kind){
  const operations={X:([a,b])=>[b,a],Z:([a,b])=>[a,b.neg()],J:([a,b])=>[b.neg(),a]};
  if(!Object.hasOwn(operations,kind))throw new TypeError('Unknown pair gear');
  return defineGear({id:'pair.'+kind,domain:'Q',codomain:'Q',dimension:2,information:'reversible',apply:operations[kind],invariants:[{id:'squared-norm',check:(x,y)=>squaredNorm(x).eq(squaredNorm(y))}]});
}
export function executeSequence(gears,input){
  if(!Array.isArray(gears)||!gears.length)throw new TypeError('Expected nonempty gear sequence');
  for(let i=1;i<gears.length;i++)if(gears[i-1].codomain!==gears[i].domain||gears[i-1].dimension!==gears[i].dimension)throw new TypeError('Incompatible gear sequence');
  let output=input;const receipts=[];
  for(const gear of gears){const r=executeGear(gear,output);output=r.output;receipts.push(r.receipt);}
  return Object.freeze({output,receipts:Object.freeze(receipts)});
}
