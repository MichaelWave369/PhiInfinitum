import {defineGear,squaredNorm} from './contracts.js';
export const PHASE_COUNT=12;
export const SIGNS=Object.freeze(Array.from({length:12},(_,k)=>Math.floor(k/2)%2===0?1:-1));
const mod=k=>((k%12)+12)%12;
const norm={id:'squared-norm',check:(x,y)=>squaredNorm(x).eq(squaredNorm(y))};
export function modulationGear(){
  return defineGear({id:'phase12.modulate',domain:'Q',codomain:'Q',dimension:12,information:'reversible',apply:x=>x.map((v,k)=>SIGNS[k]===1?v:v.neg()),invariants:[norm]});
}
export function rotationGear(shift){
  if(!Number.isSafeInteger(shift)) throw new TypeError('Expected safe integer shift');
  const s=mod(shift);
  return defineGear({id:'phase12.rotate.'+s,domain:'Q',codomain:'Q',dimension:12,information:'reversible',apply:x=>x.map((_,k)=>x[mod(k-s)]),invariants:[norm]});
}
