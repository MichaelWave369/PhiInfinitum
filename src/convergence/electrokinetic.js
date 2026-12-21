// UNIT-BOX PERIODIC SIMULATOR. No wall, sphere, hydrodynamic stress, AFM fit or empirical force.
const finite=(x,max)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=max;
const avg=x=>x.reduce((s,y)=>s+y,0)/x.length;
const maxabs=x=>Math.max(...x.map(Math.abs));
function electricField(rho,dx,epsilon){
 // In 1D, periodic Gauss law E_(i+1/2)-E_(i-1/2)=dx*rho_i/epsilon.
 // Mean(E)=0 enforces a periodic potential (constant potential remains an arbitrary gauge).
 let f=0;const e=rho.map(q=>(f+=dx*q/epsilon));const m=avg(e);
 return e.map(q=>q-m);
}
function edgeTerms(c,e,sign,D,u,dx){
 const drift=e.map(y=>u+D*sign*y);
 return {drift,flux:c.map((value,i)=>{
  const j=(i+1)%c.length,w=drift[i];
  return -D*(c[j]-value)/dx+w*(w>=0?value:c[j]);
 })};
}
export function electrokinetic({plus,minus,Dplus=.03,Dminus=.03,epsilon=1,u=0,dt=.001,steps=50}){
 if(!Array.isArray(plus)||plus.length<6||plus.length>128||!Array.isArray(minus)||minus.length!==plus.length||
  ![Dplus,Dminus,epsilon,dt,u].every(y=>finite(y,100))||Dplus<=0||Dminus<=0||epsilon<=0||dt<=0||dt>.05||
  ![...plus,...minus].every(y=>finite(y,10)&&y>0)||!Number.isSafeInteger(steps)||steps<0||steps>2500)throw new RangeError('ELECTROKINETIC_BOUND');
 const n=plus.length,dx=1/n;
 let c=[...plus],d=[...minus];const initial=[avg(c),avg(d)];
 if(Math.abs(initial[0]-initial[1])>1e-11)throw new RangeError('PERIODIC_CHARGE_NOT_NEUTRAL');
 let maxMassDrift=0,maxGaussResidual=0,minimum=Math.min(...c,...d);
 for(let t=0;t<=steps;t++){
  const raw=c.map((x,i)=>x-d[i]), net=avg(raw);
  const rho=raw.map(x=>x-net);
  const e=electricField(rho,dx,epsilon), prev=i=>(i+n-1)%n;
  maxGaussResidual=Math.max(maxGaussResidual,maxabs(e.map((x,i)=>epsilon*(x-e[prev(i)])/dx-rho[i])));
  if(t===steps)break;
  const F=edgeTerms(c,e,1,Dplus,u,dx), G=edgeTerms(d,e,-1,Dminus,u,dx);
  for(const [D,z] of [[Dplus,F],[Dminus,G]])if(dt*(2*D/dx**2+2*maxabs(z.drift)/dx)>1)throw new RangeError('POSITIVITY_STEP');
  c=c.map((x,i)=>x-dt*(F.flux[i]-F.flux[prev(i)])/dx);
  d=d.map((x,i)=>x-dt*(G.flux[i]-G.flux[prev(i)])/dx);
  minimum=Math.min(minimum,...c,...d);
  if(minimum<=0||![...c,...d].every(x=>Number.isFinite(x)))throw new RangeError('INVALID_CONCENTRATION');
  maxMassDrift=Math.max(maxMassDrift,Math.abs(avg(c)-initial[0]),Math.abs(avg(d)-initial[1]));
 }
 return {classification:'SYNTHETIC_PERIODIC',plus:c,minus:d,pe:u/Dplus,steps,elapsed:dt*steps,minimum,maxGaussResidual,maxMassDrift,force:null};
}
