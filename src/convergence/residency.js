import {digest,canonical,parseBounded} from './wire.js';
import {prolong} from './pocket-formation.js';
const id=k=>typeof k==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,31}$/.test(k);
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export async function residency({entries,requests,hotBudget=8,warmBudget=16,policy='dependency'}){
 if(!Array.isArray(entries)||entries.length<1||entries.length>64||!Array.isArray(requests)||requests.length>256||
  !Array.from(requests).every(id)||!Number.isSafeInteger(hotBudget)||hotBudget<1||hotBudget>128||
  !Number.isSafeInteger(warmBudget)||warmBudget<1||warmBudget>512||
  !['lru','lfu','dependency'].includes(policy))throw new RangeError('RESIDENCY_BOUND');
 const known=new Map();
 for(const e of entries){
  if(!e||!id(e.id)||known.has(e.id)||!Array.isArray(e.depends)||e.depends.length>12||
   !Array.from(e.depends).every(k=>id(k)&&known.has(k))||new Set(e.depends).size!==e.depends.length||
   !e.residue||!hex(e.sha256)||await digest(e.residue)!==e.sha256)throw new TypeError('RECIPE_DRIFT_OR_CYCLE');
  const value=prolong(e.residue);
  known.set(e.id,{...e,depends:[...e.depends],weight:value.length,fanout:0});
  for(const p of e.depends)known.get(p).fanout++;
 }
 const hot=new Map(), warm=new Map(), out=[], count=new Map();
 let tick=0,hotPeak=0,warmPeak=0,reconstructions=0,hotHits=0,warmHits=0,drops=0,proxyCost=0;
 const mass=m=>[...m.values()].reduce((s,r)=>s+r.weight,0);
 const choose=m=>[...m.entries()].sort(([a,va],[b,vb])=>{
  const coeff=(id,r)=>policy==='dependency'?100*known.get(id).fanout+(count.get(id)??0):
   policy==='lfu'?(count.get(id)??0):r.tick;
  return coeff(a,va)-coeff(b,vb)||va.tick-vb.tick||(a<b?-1:a>b?1:0);
 })[0];
 const warmPut=(k,v)=>{
  if(v.weight>warmBudget)return;
  warm.set(k,v);
  while(mass(warm)>warmBudget){const [cold]=choose(warm);warm.delete(cold);drops++;}
  warmPeak=Math.max(warmPeak,mass(warm));
 };
 for(const k of requests){
  tick++;const recipe=known.get(k);
  if(!recipe)throw new TypeError('UNKNOWN_REQUEST');
  count.set(k,(count.get(k)??0)+1);
  let value,source;
  if(hot.has(k)){source='hot';value=hot.get(k);hotHits++;}
  else if(warm.has(k)){source='warm';value=warm.get(k);warm.delete(k);warmHits++;proxyCost+=1;}
  else{
   source='cold';reconstructions++;proxyCost+=recipe.weight+recipe.depends.length;
   value={payload:prolong(recipe.residue),weight:recipe.weight,tick};
  }
  if(value.weight<=hotBudget){
   hot.set(k,{...value,tick});
   while(mass(hot)>hotBudget){const [victim,item]=choose(hot);hot.delete(victim);warmPut(victim,item);}
  }else warmPut(k,{...value,tick});
  hotPeak=Math.max(hotPeak,mass(hot));out.push({key:k,source,payload:value.payload});
 }
 return {policy,requests:requests.length,hotHits,warmHits,reconstructions,hotPeak,warmPeak,drops,proxyCost,out,
  backingCells:[...known.values()].reduce((s,e)=>s+e.weight,0),resourceUnit:'logical rational cells; timing not physical memory'};
}
export async function makeCheckpoint(state){
 const body=canonical(state),pin=await digest(state);return {body,pin};
}
export async function recoverCheckpoint(bytes,pin){
 if(!hex(pin))throw new TypeError('DETACHED_PIN_REQUIRED');
 const body=parseBounded(bytes,{canonicalOnly:true});
 if(await digest(body)!==pin)throw new TypeError('CHECKPOINT_DRIFT');
 return body;
}
