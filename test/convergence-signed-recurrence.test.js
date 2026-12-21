import test from 'node:test';
import assert from 'node:assert/strict';
import {signedRecurrence} from '../src/convergence/signed-recurrence.js';

test('R04 independently compare signed exact matrix entries with iterative Fibonacci, including bounds',()=>{
 const fib=n=>{
  let a=0n,b=1n;
  for(let k=0;k<Math.abs(n);k++)[a,b]=[b,a+b];
  return n<0&&n%2===0?-a:a;
 };
 const I=[1n,0n,0n,1n];
 const multiply=([a,b,c,d],[e,f,g,h])=>[a*e+b*g,a*f+b*h,c*e+d*g,c*f+d*h];
 for(const t of [...Array.from({length:257},(_,i)=>i-128),-4096,4096]){
  const r=signedRecurrence(t), m=r.matrix.map(BigInt);
  assert.deepEqual(m,[fib(t+1),fib(t),fib(t),fib(t-1)]);
  assert.equal(r.determinant,t%2===0?'1':'-1');
  assert.deepEqual(multiply(m,r.inverse.map(BigInt)),I);
 }
 for(const n of [-4097,4097,1.5,NaN,1e15,'2'])assert.throws(()=>signedRecurrence(n),/INDEX_LIMIT/);
});

