const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,31}$/.test(x);
const isInt=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
export function causalGraph(raw){
 if(!Array.isArray(raw)||raw.length<1||raw.length>256)throw new RangeError('EVENT_BUDGET');
 const seen=new Map(),local=new Map();
 const parsed=Array.from(raw,e=>{
  if(!e||Object.keys(e).length!==5||!['id','actor','sequence','messages','action'].every(k=>Object.hasOwn(e,k))||
   !id(e.id)||!id(e.actor)||seen.has(e.id)||!isInt(e.sequence,1,256)||
   !Array.isArray(e.messages)||e.messages.length>16||new Set(e.messages).size!==e.messages.length||!Array.from(e.messages).every(id))throw new TypeError('EVENT_SHAPE');
  const a=e.action;
  if(!a||Object.keys(a).length!==3||!Object.hasOwn(a,'kind')||!Object.hasOwn(a,'target')||!Object.hasOwn(a,'value')||
   !['add','set','multiply'].includes(a.kind)||!id(a.target)||!isInt(a.value,-20,20))throw new TypeError('EVENT_ACTION');
  const value={id:e.id,actor:e.actor,sequence:e.sequence,messages:[...e.messages],action:{kind:a.kind,target:a.target,value:a.value}};
  seen.set(e.id,value);const related=local.get(e.actor)??[];related.push(value);local.set(e.actor,related);
  return value;
 });
 const parents=new Map(parsed.map(e=>[e.id,new Set(e.messages)]));
 for(const group of local.values()){
  group.sort((a,b)=>a.sequence-b.sequence);
  group.forEach((e,i)=>{
   if(e.sequence!==i+1)throw new TypeError('LOCAL_SEQUENCE_GAP_OR_DUPLICATE');
   if(i)parents.get(e.id).add(group[i-1].id);
  });
 }
 if([...parents.values()].some(p=>[...p].some(k=>!seen.has(k))))throw new TypeError('MISSING_CAUSE');
 return {seen,parents};
}
export function replayCausal(events,{tie='ascending'}={}){
 if(!['ascending','descending'].includes(tie))throw new TypeError('TIE_POLICY');
 const {seen,parents}=causalGraph(events),remaining=new Set(seen.keys()),done=new Set(),out=[],clock=Object.create(null),state=Object.create(null);
 while(remaining.size){
  const ready=[...remaining].filter(e=>[...parents.get(e)].every(p=>done.has(p))).sort();
  if(!ready.length)throw new TypeError('CAUSAL_CYCLE');
  const key=ready[tie==='ascending'?0:ready.length-1],event=seen.get(key);
  clock[key]=1+Math.max(0,...[...parents.get(key)].map(p=>clock[p]));
  const {kind,target,value}=event.action, before=state[target]??0;
  state[target]=kind==='add'?before+value:kind==='set'?value:before*value;
  if(!isInt(state[target],-1e9,1e9))throw new RangeError('STATE_LIMIT');
  out.push(key);done.add(key);remaining.delete(key);
 }
 return {order:out,clock,state,classification:'LOGICAL_TIME_NOT_PHYSICAL'};
}
