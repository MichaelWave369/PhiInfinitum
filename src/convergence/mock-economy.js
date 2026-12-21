import {assessSimulation} from './guardian.js';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(x)&&!['__proto__','prototype','constructor'].includes(x);
const amount=x=>Number.isSafeInteger(x)&&x>=0&&x<=1000000;
export function settleSynthetic(balances, proposals){
 if(!balances||typeof balances!=='object'||Array.isArray(balances)||Object.keys(balances).length>32||
   !Object.entries(balances).every(([key,v])=>id(key)&&amount(v))||!Array.isArray(proposals)||proposals.length>128)throw new RangeError('MOCK_LEDGER_BOUND');
 const current=Object.assign(Object.create(null),balances), log=[], used=[];
 for(const p of proposals){
  if(!p||!id(p.capability)||!Array.isArray(p.offered)||p.offered.length>16||!Array.from(p.offered).every(id)||
    !amount(p.price)||p.price===0||!p.request||!Object.hasOwn(current,p.request.claim?.from)||!Object.hasOwn(current,p.request.claim?.to)){
   log.push({state:'refused',reason:'INVALID_PROPOSAL'});continue;
  }
  const check=assessSimulation({...p.request,used}),{id:job,from,to}=p.request.claim;
  if(!check.eligible||!p.offered.includes(p.capability)||current[from]<p.price||!amount(current[to]+p.price)){
   log.push({job,state:'refused',reason:!check.eligible?check.reason:'CAPABILITY_OR_BUDGET'});continue;
  }
  current[from]-=p.price;current[to]+=p.price;used.push(job);log.push({job,state:'mock-settled',price:p.price,capability:p.capability});
 }
 const total=Object.values(current).reduce((a,b)=>a+b,0);
 if(total!==Object.values(balances).reduce((a,b)=>a+b,0))throw new Error('BUDGET_NONCONSERVATION');
 return {classification:'MOCK_ANC_NO_ECONOMIC_VALUE',balances:current,log,settled:used.length,baselineIsolatedSettlement:0,total,authority:'NONE'};
}
