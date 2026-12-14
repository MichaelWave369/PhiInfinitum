import test from 'node:test';
import assert from 'node:assert/strict';
import {Rational as Q,accepts,defineGear,executeGear,identityGear,squaredNorm} from '../src/first-machine/contracts.js';
test('canonical exact rationals',()=>{
  assert.equal(String(new Q(6,-8)),'-3/4');
  assert.equal(String(new Q(0,99)),'0');
  assert.equal(String(new Q(1,3).add(new Q(1,6))),'1/2');
  assert.equal(String(new Q(9007199254740993n).mul(new Q(2))),'18014398509481986');
  assert.throws(()=>new Q(1,0));assert.throws(()=>new Q(0.1));assert.throws(()=>new Q(Number.MAX_SAFE_INTEGER+1));
});
test('typed domain membership',()=>{
  assert.equal(accepts('N',new Q(0)),true);
  assert.equal(accepts('N',new Q(-1)),false);
  assert.equal(accepts('Z',new Q(1,2)),false);
  assert.equal(accepts('Q',new Q(1,2)),true);
  assert.equal(accepts('R',new Q(1)),false);
});
test('identity receipt and immutable state',()=>{
  const x=[new Q(1,3),new Q(-2)];
  const r=executeGear(identityGear(2),x);
  assert.deepEqual(r.receipt.output,['1/3','-2']);
  assert.equal(r.receipt.residualStatus,'unknown');
  assert.equal(r.receipt.checks[0].passed,true);
  assert.throws(()=>{r.output[0]=new Q(7);});
  assert.throws(()=>{r.receipt.checks[0].passed=false;});
  assert.equal(String(squaredNorm(x)),'37/9');
});
test('reject invalid domains, dimensions and sparse vectors',()=>{
  const g=identityGear(2,'N');
  for(const x of [[new Q(-1),new Q(2)],[new Q(1)],Array(2),[1,2]]) assert.throws(()=>executeGear(g,x));
  assert.throws(()=>identityGear(0));
});
test('reject failed invariant and malformed output',()=>{
  const base={id:'bad',domain:'Q',codomain:'Q',dimension:1};
  assert.throws(()=>executeGear(defineGear({...base,apply:()=>[new Q(0)],invariants:[{id:'norm',check:(x,y)=>squaredNorm(x).eq(squaredNorm(y))}]}),[new Q(1)]),/Invariant violation/);
  assert.throws(()=>executeGear(defineGear({...base,apply:()=>[0]}),[new Q(1)]));
});
test('declaration is not a proof',()=>{
  const g=defineGear({id:'constant',domain:'Q',codomain:'Q',dimension:1,apply:()=>[new Q(0)],information:'reversible'});
  const r=executeGear(g,[new Q(2)]);
  assert.equal(r.receipt.residualStatus,'unknown');
  assert.equal(r.receipt.evidence,'runtime-check');
});
