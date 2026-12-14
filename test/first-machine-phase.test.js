import test from 'node:test';
import assert from 'node:assert/strict';
import {Rational as Q,executeGear,squaredNorm} from '../src/first-machine/contracts.js';
import {SIGNS,modulationGear,rotationGear} from '../src/first-machine/phase.js';
const run=(g,x)=>executeGear(g,x).output;
const basis=k=>Array.from({length:12},(_,i)=>new Q(i===k?1:0));
const same=(a,b)=>assert.deepEqual(a.map(String),b.map(String));
test('canonical sign pattern and complementary offsets',()=>{
  assert.deepEqual(SIGNS,[1,1,-1,-1,1,1,-1,-1,1,1,-1,-1]);
  for(let k=0;k<12;k++){
    assert.equal(SIGNS[(k+2)%12],-SIGNS[k]);
    assert.equal(SIGNS[(k+4)%12],SIGNS[k]);
    assert.equal(SIGNS[(k+6)%12],-SIGNS[k]);
  }
});
test('all twelve basis vectors: sign, involution, norm',()=>{
  const m=modulationGear();
  for(let k=0;k<12;k++){
    const x=basis(k), y=run(m,x);
    same(y,x.map(v=>v.mul(new Q(SIGNS[k]))));
    same(run(m,y),x);
    assert.ok(squaredNorm(y).eq(squaredNorm(x)));
  }
});
test('all rotations and basis vectors: direction and inverse',()=>{
  for(let s=0;s<12;s++)for(let k=0;k<12;k++){
    const x=basis(k), y=run(rotationGear(s),x);
    same(y,basis((k+s)%12));
    same(run(rotationGear(-s),y),x);
  }
});
test('twelve successive unit rotations restore every basis vector',()=>{
  for(let k=0;k<12;k++){
    const x=basis(k);let y=x;
    for(let j=0;j<12;j++)y=run(rotationGear(1),y);
    same(y,x);
  }
});
test('mixed exact rational state and receipt',()=>{
  const x=Array.from({length:12},(_,k)=>new Q(BigInt(k-5)*9007199254740993n,k+1));
  const m=modulationGear(),r=executeGear(m,x);
  same(run(m,r.output),x);
  assert.equal(r.receipt.checks[0].passed,true);
  assert.equal(r.receipt.residualStatus,'unknown');
  same(run(rotationGear(-5),run(rotationGear(5),x)),x);
});
test('invalid shifts and malformed states rejected',()=>{
  for(const s of [NaN,Infinity,0.5,'2',Number.MAX_SAFE_INTEGER+1])assert.throws(()=>rotationGear(s));
  for(const x of [basis(0).slice(1),Array(12),Array(12).fill(1)])assert.throws(()=>run(modulationGear(),x));
});
