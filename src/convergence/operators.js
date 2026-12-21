// Bounded exact linear operators over the existing First Machine rational type.
import {Rational,accepts} from '../first-machine/contracts.js';
import {fraction} from './wire.js';
const MAX_DIM=8, MAX_PATH=24;
const opt=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const name=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(x);
const shape=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const f=x=>fraction([String(x.n),String(x.d)]);
const q=x=>new Rational(...fraction(x));
const zero=new Rational(0), one=new Rational(1);
const add=(a,b)=>{const x=a.add(b);f(x);return x;};
const mul=(a,b)=>{const x=a.mul(b);f(x);return x;};
const subtract=(a,b)=>add(a,b.neg());
const dot=(a,b)=>a.reduce((s,v,i)=>add(s,mul(v,b[i])),zero);
const domain=x=>['N','Z','Q'].includes(x);
const mat=(a,b)=>a.map(r=>b[0].map((_,i)=>dot(r,b.map(s=>s[i]))));
const freeze=(a)=>Object.freeze(a.map(r=>Object.freeze(r.map(x=>Object.freeze(f(x))))));

export function linear(spec){
 if(!shape(spec,['id','from','to','matrix'])||!name(spec.id)||!domain(spec.from)||!domain(spec.to))throw new TypeError('OPERATOR_SCHEMA');
 const m=spec.matrix;
 if(!Array.isArray(m)||!opt(m.length,1,MAX_DIM)||!Array.isArray(m[0])||!opt(m[0].length,1,MAX_DIM)||!Array.from(m).every(r=>Array.isArray(r)&&r.length===m[0].length))throw new RangeError('MATRIX_SHAPE');
 const out=m.map(r=>Array.from(r,q));
 if((spec.from==='Q'&&spec.to!=='Q'&&out.some(r=>r.some(x=>x.n!==0n)))||
    (spec.to!=='Q'&&out.some(r=>r.some(x=>!accepts(spec.to,x))))||
    (spec.from==='Z'&&spec.to==='N'&&out.some(r=>r.some(x=>x.n!==0n))))throw new TypeError('CODOMAIN_NOT_TOTAL');
 return Object.freeze({id:spec.id,from:spec.from,to:spec.to,matrix:freeze(out)});
}
const asQ=x=>x.matrix.map(r=>r.map(q));
const newOp=(id,from,to,m)=>linear({id,from,to,matrix:freeze(m)});
export function identity(size,field='Q'){
 if(!opt(size,1,MAX_DIM))throw new RangeError('DIMENSION');
 return newOp('identity',field,field,Array.from({length:size},(_,i)=>Array.from({length:size},(_,j)=>i===j?one:zero)));
}
export function apply(op,vector){
 op=linear(op);
 if(!Array.isArray(vector)||vector.length!==op.matrix[0].length)throw new RangeError('INPUT_SHAPE');
 const x=Array.from(vector,q);
 if(!x.every(v=>accepts(op.from,v)))throw new TypeError('INPUT_DOMAIN');
 const y=asQ(op).map(row=>dot(row,x));
 if(!y.every(v=>accepts(op.to,v)))throw new TypeError('OUTPUT_DOMAIN');
 return Object.freeze(y.map(v=>Object.freeze(f(v))));
}
// Explicit order: compose(after, before) applies before, then after.
export function compose(after,before){
 after=linear(after);before=linear(before);
 if(after.from!==before.to||after.matrix[0].length!==before.matrix.length)throw new TypeError('COMPOSITION_DOMAIN');
 return newOp('composition',before.from,after.to,mat(asQ(after),asQ(before)));
}
export function commutator(a,b){
 const ab=compose(a,b),ba=compose(b,a);
 if(ab.from!=='Q'||ab.to!=='Q'||ba.from!=='Q'||ba.to!=='Q')throw new TypeError('COMMUTATOR_REQUIRES_Q');
 if(ab.matrix.length!==ba.matrix.length)throw new TypeError('COMMUTATOR_REQUIRES_SHARED_DIMENSION');
 const A=asQ(ab),B=asQ(ba);
 return newOp('commutator','Q','Q',A.map((row,i)=>row.map((x,j)=>subtract(x,B[i][j]))));
}
export function inverse(op){
 op=linear(op);
 const n=op.matrix.length;
 if(op.from!=='Q'||op.to!=='Q'||op.matrix[0].length!==n)throw new TypeError('INVERSE_REQUIRES_SQUARE_Q');
 const a=asQ(op).map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?one:zero)]);
 for(let k=0;k<n;k++){
  const p=a.findIndex((r,i)=>i>=k&&r[k].n!==0n);if(p<0)throw new RangeError('SINGULAR');
  [a[p],a[k]]=[a[k],a[p]];
  const c=new Rational(a[k][k].d,a[k][k].n);a[k]=a[k].map(v=>mul(v,c));
  for(let i=0;i<n;i++)if(i!==k){const x=a[i][k];a[i]=a[i].map((v,j)=>subtract(v,mul(x,a[k][j])));}
 }
 return newOp('inverse','Q','Q',a.map(r=>r.slice(n)));
}
export function orderedPath(operators,input){
 if(!Array.isArray(operators)||!opt(operators.length,1,MAX_PATH))throw new RangeError('PATH_LIMIT');
 const seen=[];let state=input, prev=null;
 for(const raw of operators){
  const next=linear(raw);
  if(prev&&prev.to!==next.from)throw new TypeError('PATH_DOMAIN');
  const output=apply(next,state);
  seen.push(Object.freeze({operator:next.id,input:Object.freeze(Array.from(state,x=>Object.freeze([...x]))),output}));
  state=output;prev=next;
 }
 return Object.freeze({output:state,trace:Object.freeze(seen)});
}
