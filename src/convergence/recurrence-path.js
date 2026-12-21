const recurrenceBound=4096;
const integer=(x,n)=>Number.isSafeInteger(x)&&Math.abs(x)<=n;
const state=x=>{
 if(!Array.isArray(x)||x.length!==2)throw new TypeError('TWO_COORDINATES_REQUIRED');
 return Array.from(x,n=>{
  if(typeof n!=='bigint'||n>10n**80n||n<-(10n**80n))throw new RangeError('STATE_BUDGET');
  return n;
 });
};
const xstep=([x,y])=>[x+y,y],ystep=([x,y])=>[x,x+y];
const tensor=(a,b)=>[a[0]*b[0],a[0]*b[1],a[1]*b[0],a[1]*b[1]];
export function recurrencePath(word,{mode='tensor',inputs=[[1n,2n],[3n,5n]]}={}){
 if(typeof word!=='string'||word.length>128||!/^[XY]*$/.test(word)||!['tensor','shared'].includes(mode))throw new RangeError('PATH_BUDGET_OR_MODE');
 if(!Array.isArray(inputs)||inputs.length!==(mode==='tensor'?2:1))throw new TypeError('PATH_INPUTS');
 let [a,b]=Array.from(inputs,state);
 for(const axis of word){
  if(axis==='X')a=state(xstep(a));
  else if(mode==='tensor')b=state(ystep(b));
  else a=state(ystep(a));
 }
 return (mode==='tensor'?tensor(a,b):a).map(String);
}
export function lattice({bottom,left}){
 if(!Array.isArray(bottom)||!Array.isArray(left)||bottom.length===0||left.length===0||
    bottom.length>65||left.length>65||bottom.length*left.length>recurrenceBound)throw new RangeError('LATTICE_BUDGET');
 const valid=x=>typeof x==='bigint'&&x>-(10n**30n)&&x<10n**30n;
 if(!Array.from(bottom).every(valid)||!Array.from(left).every(valid)||bottom[0]!==left[0])throw new TypeError('BOUNDARY_SEEDS');
 const rows=[Array.from(bottom)];
 for(let y=1;y<left.length;y++){
  const r=[left[y]];
  for(let x=1;x<bottom.length;x++)r.push(rows[y-1][x]+r[x-1]);
  rows.push(r);
 }
 return rows.map(r=>r.map(String));
}
export function distances(intervals,curve){
 if(!integer(intervals,64)||intervals<1||!['uniform','fib','triangular'].includes(curve))throw new RangeError('SPACING_BUDGET');
 let p=1n,q=1n;
 const weights=Array.from({length:intervals},(_,i)=>{
  if(curve==='uniform')return 1n;
  if(curve==='triangular')return BigInt(i+1);
  const a=p;[p,q]=[q,p+q];return a;
 });
 const sum=weights.reduce((a,b)=>a+b,0n);
 // Raw weighted pieces and normalization kept exact. No throughput or geometry advantage implied.
 return {curve,weights:weights.map(String),total:String(sum)};
}
