// Exact CPU reference. No floating-point coercion or arbitrary proof claims.
const integer = x => {
  if (typeof x === 'bigint') return x;
  if (typeof x === 'string' && /^-?\d+$/.test(x)) return BigInt(x);
  if (typeof x === 'number' && Number.isSafeInteger(x)) return BigInt(x);
  throw new TypeError('Expected exact integer');
};
function gcd(a,b) { a=a<0n?-a:a; b=b<0n?-b:b; while(b) [a,b]=[b,a%b]; return a; }
export class Rational {
  constructor(n,d=1n) {
    n=integer(n); d=integer(d);
    if(!d) throw new RangeError('Zero denominator');
    if(d<0n) {n=-n;d=-d;}
    const g=gcd(n,d); this.n=n/g; this.d=d/g; Object.freeze(this);
  }
  add(q){return new Rational(this.n*q.d+q.n*this.d,this.d*q.d);}
  neg(){return new Rational(-this.n,this.d);}
  mul(q){return new Rational(this.n*q.n,this.d*q.d);}
  eq(q){return this.n===q.n&&this.d===q.d;}
  toString(){return this.d===1n?String(this.n):this.n+'/'+this.d;}
}
export const Domains=Object.freeze(['N','Z','Q']);
export function accepts(domain,x){
  if(!(x instanceof Rational)) return false;
  switch(domain){case 'N':return x.d===1n&&x.n>=0n;case 'Z':return x.d===1n;case 'Q':return true;default:return false;}
}
function validateVector(domain,dimension,v){
  if(!Array.isArray(v)||v.length!==dimension||!Array.from(v).every(x=>accepts(domain,x))) throw new TypeError('Domain or dimension mismatch');
  return Object.freeze([...v]);
}
export function defineGear({id,domain,codomain,dimension,apply,invariants=[],information='unknown'}){
  if(typeof id!=='string'||!id||!Domains.includes(domain)||!Domains.includes(codomain)||!Number.isSafeInteger(dimension)||dimension<1||typeof apply!=='function') throw new TypeError('Invalid gear contract');
  if(!['unknown','reversible','selective'].includes(information)) throw new TypeError('Invalid information declaration');
  const names=new Set();
  const checks=invariants.map(({id,check})=>{
    if(typeof id!=='string'||!id||names.has(id)||typeof check!=='function') throw new TypeError('Invalid invariant');
    names.add(id);return Object.freeze({id,check});
  });
  return Object.freeze({id,domain,codomain,dimension,apply,invariants:Object.freeze(checks),information});
}
export function executeGear(gear,input){
  const x=validateVector(gear.domain,gear.dimension,input);
  const y=validateVector(gear.codomain,gear.dimension,gear.apply(x));
  const checks=gear.invariants.map(({id,check})=>Object.freeze({id,passed:check(x,y)===true}));
  if(checks.some(c=>!c.passed)) throw new Error('Invariant violation');
  const receipt=Object.freeze({schema:'phiinfinitum.gear-receipt.v1',gear:gear.id,domain:gear.domain,codomain:gear.codomain,dimension:gear.dimension,input:Object.freeze(x.map(String)),output:Object.freeze(y.map(String)),checks:Object.freeze(checks),informationDeclaration:gear.information,residualStatus:'unknown',evidence:'runtime-check'});
  return Object.freeze({output:y,receipt});
}
export function squaredNorm(v){return v.reduce((s,x)=>s.add(x.mul(x)),new Rational(0));}
export function identityGear(dimension,domain='Q'){
  return defineGear({id:'identity',domain,codomain:domain,dimension,apply:x=>x,information:'reversible',invariants:[{id:'identity',check:(x,y)=>x.every((v,i)=>v.eq(y[i]))}]});
}
