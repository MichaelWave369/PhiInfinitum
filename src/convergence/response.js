const number=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=4;
function vector(v){if(!Array.isArray(v)||v.length!==2||!Array.from(v).every(number))throw new RangeError('RESPONSE_BOUND');return v;}
export function response(x,{mode='linear',coupling=.4,geometry='original',clutchMask=[true,true],depth=2}={}){
 x=vector(x);
 if(!['uncoupled','linear','saturating'].includes(mode)||!number(coupling)||coupling<0||coupling>1||
   !['original','shuffled'].includes(geometry)||!Number.isInteger(depth)||depth<1||depth>8||
  !Array.isArray(clutchMask)||clutchMask.length!==2||!Array.from(clutchMask).every(c=>typeof c==='boolean'))throw new RangeError('RESPONSE_ASSUMPTION');
 const k=mode==='uncoupled'?0:coupling, weights=geometry==='original'?[k,.5*k]:[.5*k,k];
 let y=[...x];
 for(let d=0;d<depth;d++){
  const next=y.map((t,i)=>{
   const z=t+(clutchMask.every(Boolean)?weights[i]*y[1-i]:0);
   return mode==='saturating'?Math.tanh(z):z;
  });y=next;
 }
 return {values:y,depth,geometry,mode,edgeOpBudget:2*depth,classification:'DIRECTIONAL_SYNTHETIC'};
}
export function jacobian(at,scope={},h=1e-4){
 vector(at);
 if(!number(h)||h<=0||h>.01||h<1e-8)throw new RangeError('JACOBIAN_STEP');
 const central=h=>at.map((_,i)=>{
  const plus=response(at.map((x,j)=>x+(i===j?h:0)),scope).values, minus=response(at.map((x,j)=>x-(i===j?h:0)),scope).values;
  return plus.map((x,k)=>(x-minus[k])/(2*h));
 });
 const a=central(h), b=central(h/2);
 const transpose=t=>t[0].map((_,i)=>t.map(r=>r[i]));
 return {estimate:transpose(b),stepSensitivity:transpose(a.map((r,i)=>r.map((v,j)=>Math.abs(v-b[i][j])))),h};
}
