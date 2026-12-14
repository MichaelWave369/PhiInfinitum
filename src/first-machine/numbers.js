import {Rational as Q} from './contracts.js';
const zero=new Q(0),one=new Q(1);
const rational=x=>{if(!(x instanceof Q))throw new TypeError('Expected rational');return x;};
const divide=(a,b)=>new Q(a.n*b.d,a.d*b.n);
const fields=Object.freeze([2,3,5,7,-1]);
export class Quadratic {
  constructor(a,b,d){
    this.a=rational(a);this.b=rational(b);
    if(!fields.includes(d))throw new RangeError('Unsupported quadratic field');
    this.d=d;Object.freeze(this);
  }
  toString(){return this.a+' + ('+this.b+')sqrt('+this.d+')';}
}
export function classify(x){
  if(x instanceof Quadratic){
    if(x.b.eq(zero))return classify(x.a);
    return x.d===-1?'Q(i)':'Q(sqrt('+x.d+'))';
  }
  rational(x);return x.d!==1n?'Q':x.n<0n?'Z':'N';
}
const collapse=x=>x instanceof Quadratic&&x.b.eq(zero)?x.a:x;
function align(a,b){
  a=collapse(a);b=collapse(b);
  if(a instanceof Q&&b instanceof Q)return [a,b,null];
  const d=a instanceof Quadratic?a.d:b.d;
  const lift=x=>{if(x instanceof Q)return new Quadratic(x,zero,d);if(x instanceof Quadratic&&x.d===d)return x;throw new RangeError('Mixed quadratic fields unsupported');};
  return [lift(a),lift(b),d];
}
export function exact(op,left,right){
  if(!['add','sub','mul','div'].includes(op))throw new TypeError('Unknown operation');
  const [a,b,d]=align(left,right);
  if(d===null){
    rational(a);rational(b);
    return op==='add'?a.add(b):op==='sub'?a.add(b.neg()):op==='mul'?a.mul(b):divide(a,b);
  }
  const D=new Q(d);
  if(op==='add'||op==='sub')return collapse(new Quadratic(a.a.add(op==='sub'?b.a.neg():b.a),a.b.add(op==='sub'?b.b.neg():b.b),d));
  const mul=(x,y)=>new Quadratic(x.a.mul(y.a).add(D.mul(x.b).mul(y.b)),x.a.mul(y.b).add(x.b.mul(y.a)),d);
  if(op==='mul')return collapse(mul(a,b));
  const norm=b.a.mul(b.a).add(D.mul(b.b.mul(b.b)).neg());
  const p=mul(a,new Quadratic(b.a,b.b.neg(),d));
  return collapse(new Quadratic(divide(p.a,norm),divide(p.b,norm),d));
}
export function exactSqrt(x){
  rational(x);
  if(x.eq(zero))return zero;
  // Bounded exact square root: binary search on nonnegative BigInts.
  const root=n=>{let lo=0n,hi=n+1n;while(hi-lo>1n){const m=(lo+hi)/2n;if(m*m<=n)lo=m;else hi=m;}return lo;};
  const magnitude=x.n<0n?x.neg():x;
  for(const d of x.n<0n?[-1]:[1,2,3,5,7]){
    const q=divide(magnitude,new Q(Math.abs(d)));
    const n=root(q.n),den=root(q.d);
    if(n*n===q.n&&den*den===q.d){
      const c=new Q(n,den);
      return d===1?c:new Quadratic(zero,c,d);
    }
  }
  throw new RangeError('Exact square root outside supported fields');
}
export function evaluate(op,a,b){
  const inputs=op==='sqrt'?[classify(a)]:[classify(a),classify(b)];
  const value=op==='sqrt'?exactSqrt(a):exact(op,a,b);
  return Object.freeze({value,receipt:Object.freeze({schema:'phiinfinitum.number-receipt.v1',operation:op,inputDomains:Object.freeze(inputs),outputDomain:classify(value),inputs:Object.freeze((op==='sqrt'?[a]:[a,b]).map(String)),output:String(value),evidence:'exact-reference-evaluation'})});
}
