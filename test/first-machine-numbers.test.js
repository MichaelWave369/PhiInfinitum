import test from 'node:test';
import assert from 'node:assert/strict';
import {Rational as Q} from '../src/first-machine/contracts.js';
import {Quadratic,classify,exact,exactSqrt,evaluate} from '../src/first-machine/numbers.js';
test('natural to integer to rational promotion',()=>{
 assert.equal(classify(exact('sub',new Q(2),new Q(5))),'Z');
 assert.equal(classify(exact('div',new Q(2),new Q(3))),'Q');
 assert.equal(classify(exact('add',new Q(1,2),new Q(1,2))),'N');
});
test('exact rational and quadratic roots',()=>{
 assert.equal(String(exactSqrt(new Q(81,49))),'9/7');
 for(const d of [2,3,5,7]){
  const x=exactSqrt(new Q(d,9));assert.equal(classify(x),'Q(sqrt('+d+'))');
  assert.equal(String(exact('mul',x,x)),String(new Q(d,9)));
 }
 assert.equal(String(exactSqrt(new Q(0))),'0');
});
test('complex rational pair arithmetic',()=>{
 const i=exactSqrt(new Q(-1));
 assert.equal(classify(i),'Q(i)');assert.equal(String(exact('mul',i,i)),'-1');
 const z=new Quadratic(new Q(2),new Q(3),-1);
 assert.equal(String(exact('div',z,z)),'1');
 assert.equal(String(exact('mul',exactSqrt(new Q(-9,4)),exactSqrt(new Q(-9,4)))),'-9/4');
});
test('quadratic field inverse and rational collapse',()=>{
 const x=new Quadratic(new Q(1),new Q(1),2);
 const y=exact('div',new Q(1),x);
 assert.equal(String(y),'-1 + (1)sqrt(2)');
 assert.equal(String(exact('mul',x,y)),'1');
 assert.equal(String(exact('sub',x,x)),'0');
});
test('unsupported fields and invalid operations fail closed',()=>{
 assert.throws(()=>exactSqrt(new Q(11)));assert.throws(()=>exactSqrt(new Q(-2)));
 assert.throws(()=>exact('add',exactSqrt(new Q(2)),exactSqrt(new Q(3))));
 assert.throws(()=>exact('div',new Q(1),new Q(0)));
 assert.throws(()=>exact('div',exactSqrt(new Q(2)),new Quadratic(new Q(0),new Q(0),2)));
 assert.throws(()=>new Quadratic(new Q(1),new Q(1),4));
 assert.throws(()=>exact('pow',new Q(2),new Q(3)));
 assert.throws(()=>exactSqrt(2));
});
test('receipt records actual output domain without proof promotion',()=>{
 const r=evaluate('sqrt',new Q(2));
 assert.equal(r.receipt.outputDomain,'Q(sqrt(2))');
 assert.deepEqual(r.receipt.inputDomains,['N']);
 assert.equal(r.receipt.evidence,'exact-reference-evaluation');
 assert.ok(Object.isFrozen(r.receipt));
});
