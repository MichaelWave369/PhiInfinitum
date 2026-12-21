import test from 'node:test';
import assert from 'node:assert/strict';
import {recurrencePath,lattice,distances} from '../src/convergence/recurrence-path.js';

test('R05 tensor axes commute and shared shears retain explicit order',()=>{
 assert.deepEqual(recurrencePath('XY'),['9','24','6','16']);
 assert.deepEqual(recurrencePath('XXYXYY'),recurrencePath('YXYXXY'));
 const inputs=[[1n,2n]];
 assert.deepEqual(recurrencePath('XY',{mode:'shared',inputs}),['3','5']);
 assert.deepEqual(recurrencePath('YX',{mode:'shared',inputs}),['4','3']);
 assert.throws(()=>recurrencePath('X'.repeat(129)));
 assert.throws(()=>recurrencePath('X',{mode:'shared',inputs:[[10n**81n,0n]]}));
});

test('R05 lattice topological DP agrees with independently enumerated paths',()=>{
 const n=6, bottom=Array(n).fill(1n),left=Array(n).fill(1n);
 const table=lattice({bottom,left});
 const count=(x,y)=>(x===0||y===0)?1:count(x-1,y)+count(x,y-1);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)assert.equal(Number(table[y][x]),count(x,y));
 assert.throws(()=>lattice({bottom:[1n],left:[2n]}),/BOUNDARY/);
 assert.throws(()=>lattice({bottom:Array(65).fill(1n),left:Array(65).fill(1n)}),/BUDGET/);
 for(const [policy,weights] of [['uniform',[1,1,1,1,1]],['fib',[1,1,2,3,5]],['triangular',[1,2,3,4,5]]]){
  const got=distances(5,policy);
  assert.deepEqual(got.weights,weights.map(String));
  assert.equal(Number(got.total),weights.reduce((a,b)=>a+b,0));
 }
});
