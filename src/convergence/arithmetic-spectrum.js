// Published finite ordinates only; this does not compute zeta zeros or assert RH.
export const ODLYZKO=Object.freeze([14.134725142,21.022039639,25.010857580,30.424876126,32.935061588,
 37.586178159,40.918719012,43.327073281,48.005150881,49.773832478,
 52.970321478,56.446247697,59.347044003,60.831778525,65.112544048,
 67.079810529,69.546401711,72.067157674,75.704690699,77.144840069]);
const BOUND=1000000;
export function primePowerTable(n){
 if(!Number.isSafeInteger(n)||n<2||n>BOUND)throw new RangeError('SIEVE_LIMIT');
 const odd=new Uint8Array(n+1);
 const powers=new Int32Array(n+1);
 for(let p=2;p<=n;p++)if(!odd[p]){
  if(p<=n/p)for(let j=p*p;j<=n;j+=p)odd[j]=1;
  for(let k=p;k<=n;k*=p){powers[k]=p;if(k>n/p)break;}
 }
 return powers;
}
export function psi(x,{midpoint=true}={}){
 if(typeof x!=='number'||!Number.isFinite(x)||x<=1||x>BOUND||typeof midpoint!=='boolean')throw new RangeError('PSI_LIMIT');
 if(x<2)return 0;
 const n=Math.floor(x), p=primePowerTable(n);
 let sum=0, correction=0;
 for(let i=2;i<=n;i++)if(p[i]){
  const value=Math.log(p[i])*(midpoint&&i===x?.5:1);
  const y=value-correction,next=sum+y;correction=(next-sum)-y;sum=next;
 }
 return sum;
}
export function truncatedPsi(x,count){
 if(typeof x!=='number'||!Number.isFinite(x)||x<=1||x>BOUND||!Number.isSafeInteger(count)||count<0||count>ODLYZKO.length)throw new RangeError('TRUNCATION_LIMIT');
 const log=Math.log(x),scale=Math.sqrt(x);
 let pairs=0;
 for(const t of ODLYZKO.slice(0,count)){
  const a=t*log;
  pairs+=2*scale*(.5*Math.cos(a)+t*Math.sin(a))/(.25+t*t);
 }
 return x-pairs-Math.log(2*Math.PI)-.5*Math.log(-Math.expm1(-2*log));
}
export function arithmeticSweep(){
 const xs=[2,2.125,3,4,7.5,9,16,23.5,31,40,64,100,128,256];
 const rows=xs.map(x=>({x,reference:psi(x)}));
 const groups=[0,4,10,20].map(n=>{
  const residuals=rows.map(row=>truncatedPsi(row.x,n)-row.reference);
  return {n,residuals,mae:residuals.reduce((s,e)=>s+Math.abs(e),0)/residuals.length,maxAbs:Math.max(...residuals.map(Math.abs))};
 });
 return {classification:'FINITE_ARITHMETIC_NO_RH_CLAIM',convention:'half weight at a prime power jump',rows,groups};
}
