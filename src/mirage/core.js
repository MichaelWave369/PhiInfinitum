// PM-M01: exact CPU reference; no authority, mutation, or external calls.
import { Rational as Q } from '../first-machine/contracts.js';
import { inspectPocketSquare } from '../first-machine/pockets.js';
import { createReplayFixture } from '../first-machine/pocket-replay.js';
import { evolve } from '../first-machine/bidirectional-geometry.js';
export const LIMITS = Object.freeze({ variables:16, rows:32, bits:1024, depth:3, bytes:262144 });
const zero = new Q(0), one = new Q(1);
const bits = n => (n < 0n ? -n : n).toString(2).length;
const checked = q => { if (bits(q.n)>LIMITS.bits || bits(q.d)>LIMITS.bits) throw new RangeError('Arithmetic budget exceeded'); return q; };
export function rational(s) {
  if (typeof s !== 'string' || s.length>620 || !/^-?(0|[1-9]\d*)(\/[1-9]\d*)?$/.test(s)) throw new TypeError('Expected canonical rational');
  const [n,d='1']=s.split('/');
  const q=checked(new Q(n,d));
  if(String(q)!==s) throw new TypeError('Noncanonical rational');
  return q;
}
const raw=(n,d)=>{if(bits(n)>LIMITS.bits||bits(d)>LIMITS.bits)throw new RangeError('Arithmetic budget exceeded');return checked(new Q(n,d));};
const product=(a,b)=>{const x=a*b;if(bits(x)>LIMITS.bits)throw new RangeError('Arithmetic budget exceeded');return x;};
const add=(a,b)=>raw(product(a.n,b.d)+product(b.n,a.d),product(a.d,b.d)), mul=(a,b)=>raw(product(a.n,b.n),product(a.d,b.d)), sub=(a,b)=>add(a,b.neg());
const div=(a,b)=>raw(product(a.n,b.d),product(a.d,b.n));
const dot=(a,b)=>a.reduce((sum,v,i)=>add(sum,mul(v,b[i])),zero);
const eq=(a,b)=>a.eq(b);
const asStrings=a=>a.map(String);
const vec=(a,n)=>{if(!Array.isArray(a)||a.length!==n||Object.keys(a).length!==n)throw new TypeError('Invalid vector');return Array.from(a,rational);};
export function reflect(point,normal,offset='0') {
  const x=vec(point,2), n=vec(normal,2), c=rational(offset), nn=dot(n,n);
  if(eq(nn,zero))throw new RangeError('Zero mirror normal');
  const factor=div(mul(new Q(2),sub(dot(n,x),c)),nn);
  return asStrings(x.map((v,i)=>sub(v,mul(factor,n[i]))));
}
export function mirrorMatrix(normal,offset='0') {
  const c=reflect(['0','0'],normal,offset);
  const a=reflect(['1','0'],normal,offset), b=reflect(['0','1'],normal,offset);
  return [[String(sub(rational(a[0]),rational(c[0]))),String(sub(rational(b[0]),rational(c[0]))),c[0]],[String(sub(rational(a[1]),rational(c[1]))),String(sub(rational(b[1]),rational(c[1]))),c[1]],['0','0','1']];
}
export function composeMirrors(a,b) {
  const A=a.map(r=>vec(r,3)), B=b.map(r=>vec(r,3));
  if(A.length!==3||B.length!==3)throw new TypeError('Expected 3x3 matrices');
  return A.map(r=>B[0].map((_,i)=>String(dot(r,B.map(v=>v[i])))));
}
const freeze = x => { if(x&&typeof x==='object'){Object.values(x).forEach(freeze); Object.freeze(x);}return x; };
export const FIXTURES=freeze({
  triad:{point:['2','3','5'],A:[['x',['1','0','0']],['y',['0','1','0']]],B:[['y',['0','1','0']],['z',['0','0','1']]]},
  twin:{point:['2','3','5'],A:[['x',['1','0','0']],['y',['0','1','0']]],B:[['y',['0','1','0']]]},
  conflict:{point:['2','3','5'],A:[['x',['1','0','0']],['y',['0','1','0']]],B:[['y',['0','1','0']],['z',['0','0','1']]],fault:'B:y'},
  time:{point:['2','3'],A:[['t0',['0','1']]],B:[['t1',['1','0']]]}
});
export function fixture(id,revision) {
  if(!Object.hasOwn(FIXTURES,id)||!Number.isSafeInteger(revision)||revision<0)throw new TypeError('Invalid fixture');
  const f=FIXTURES[id];
  return freeze({id,revision,frame:id==='time'?'Q11-initial':'canonical',state:[...f.point]});
}
export function observe(f,observer,budget,enabled=true) {
  const canonical=fixture(f.id,f.revision);
  if(JSON.stringify(f)!==JSON.stringify(canonical))throw new TypeError('Invalid fixture preimage');
  if(!['A','B'].includes(observer)||typeof enabled!=='boolean'||!Number.isInteger(budget)||budget<0||budget>LIMITS.rows)throw new TypeError('Invalid observation controls');
  const spec=FIXTURES[f.id], selected=enabled?spec[observer].slice(0,budget):[];
  const x=vec(f.state,f.state.length);
  return freeze({fixture:f.id,revision:f.revision,frame:f.frame,observer,budget,enabled,
    omitted:spec[observer].slice(selected.length).map(([id])=>observer+':'+id),
    rows:selected.map(([id,coefficients])=>{
      let value=String(dot(vec(coefficients,x.length),x));
      if(f.id==='time'&&id==='t1')value=String(evolve(1,f.state.map(BigInt))[1]);
      const fault=spec.fault===observer+':'+id;
      if(fault)value=String(add(rational(value),one));
      return {id:observer+':'+id,coefficients:[...coefficients],value,fault};
    })});
}
export function solve(n,rows) {
  if(!Number.isInteger(n)||n<1||n>LIMITS.variables||!Array.isArray(rows)||rows.length>LIMITS.rows)throw new RangeError('Solver limits');
  const a=rows.map(r=>[...vec(r.coefficients,n),rational(r.value)]);
  const p=[];let k=0;
  for(let c=0;c<n&&k<a.length;c++){
    const pivot=a.findIndex((r,i)=>i>=k&&!eq(r[c],zero));if(pivot<0)continue;
    [a[k],a[pivot]]=[a[pivot],a[k]];
    const v=a[k][c];a[k]=a[k].map(t=>div(t,v));
    for(let j=0;j<a.length;j++)if(j!==k){const factor=a[j][c];a[j]=a[j].map((t,l)=>sub(t,mul(factor,a[k][l])));}
    p.push(c);k++;
  }
  const rank=p.length, nullity=n-rank;
  if(a.some(r=>r.slice(0,n).every(t=>eq(t,zero))&&!eq(r[n],zero)))return freeze({status:'inconsistent',rank,nullity,solution:null,basis:[],conflict:'Reduced row 0 = nonzero'});
  const solution=Array(n).fill(zero);p.forEach((c,i)=>solution[c]=a[i][n]);
  const basis=Array.from({length:n},(_,i)=>i).filter(i=>!p.includes(i)).map(f=>{
    const v=Array(n).fill(zero);v[f]=one;p.forEach((c,i)=>v[c]=a[i][f].neg());return asStrings(v);
  });
  return freeze({status:nullity?'ambiguous':'unique',rank,nullity,solution:asStrings(solution),basis,conflict:null});
}
export function fuse(f,packets){
  if(!Array.isArray(packets)||packets.length!==2||packets[0].observer!=='A'||packets[1].observer!=='B')throw new TypeError('Expected ordered observer pair');
  for(const p of packets)if(JSON.stringify(p)!==JSON.stringify(observe(f,p.observer,p.budget,p.enabled)))throw new TypeError('Stale or invalid observation');
  return solve(f.state.length,packets.flatMap(p=>p.rows));
}
// Independent fixture-specific verifier: these fixed lenses select a coordinate, not arbitrary matrices.
export function verify(f,packets,result) {
  try {
    const canonical=fixture(f.id,f.revision);
    if(JSON.stringify(f)!==JSON.stringify(canonical)||packets.length!==2||packets[0].observer!=='A'||packets[1].observer!=='B')return false;
    const found=new Map();let conflict=false;
    for(const p of packets){
      if(JSON.stringify(p)!==JSON.stringify(observe(canonical,p.observer,p.budget,p.enabled)))return false;
      for(const row of p.rows){
        const i=row.coefficients.indexOf('1');if(i<0||row.coefficients.some((c,j)=>c!==(i===j?'1':'0')))return false;
        const value=row.fault?String(add(rational(f.state[i]),one)):f.state[i];
        if(value!==row.value)return false;
        if(found.has(i)&&found.get(i)!==value)conflict=true;
        found.set(i,value);
      }
    }
    const n=f.state.length,rank=found.size;
    if(result.rank!==rank||result.nullity!==n-rank||result.status!==(conflict?'inconsistent':rank===n?'unique':'ambiguous'))return false;
    if(conflict)return result.solution===null&&result.basis.length===0&&result.conflict==='Reduced row 0 = nonzero';
    const expected=Array.from({length:n},(_,i)=>found.get(i)??'0');
    const basis=Array.from({length:n},(_,i)=>i).filter(i=>!found.has(i)).map(i=>Array.from({length:n},(_,j)=>i===j?'1':'0'));
    return JSON.stringify(result.solution)===JSON.stringify(expected)&&JSON.stringify(result.basis)===JSON.stringify(basis)&&result.conflict===null;
  }catch{return false;}
}
export function pocketView(path) {
  if(!Array.isArray(path)||path.length>LIMITS.depth||path.some(v=>!Number.isInteger(v)||v<0||v>8))throw new TypeError('Invalid pocket path');
  return inspectPocketSquare(createReplayFixture('impulse'),path,{expand:true});
}
export function run(id,revision,controls){
  if(!controls||Object.keys(controls).sort().join(',')!=='A,B'||['A','B'].some(o=>!controls[o]||Object.keys(controls[o]).sort().join(',')!=='budget,enabled'))throw new TypeError('Unexpected controls');
  const f=fixture(id,revision), packets=['A','B'].map(o=>observe(f,o,controls[o].budget,controls[o].enabled));
  const result=fuse(f,packets);
  return freeze({fixture:f,packets,result,verified:verify(f,packets,result),authority:false});
}
