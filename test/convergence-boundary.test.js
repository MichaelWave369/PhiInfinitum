import test from 'node:test';
import assert from 'node:assert/strict';
import {exactSolve,exactResidual,eliminateBoundary} from '../src/convergence/linear-exact.js';
const q=x=>[String(x),'1'],v=x=>x.map(q),m=x=>x.map(v);
test('R09 exact three-node grounded flux matches scalar solution and full residual',()=>{
 const A=m([[2,-1,0],[-1,2,-1],[0,-1,2]]), b=v([0,0,4]);
 const r=eliminateBoundary(A,b,[2,0]);
 assert.equal(r.boundaryDimension,2);
 assert.deepEqual(r.schur,[[['3','2'],['-1','2']],[['-1','2'],['3','2']]]);
 assert.deepEqual(r.x,v([1,2,3]));
 assert.deepEqual(exactResidual(A,r.x,b),v([0,0,0]));
 assert.deepEqual(exactSolve(A,b).x,r.x);
});
test('R09 disconnected interior blocks elimination; ungauged Laplacian preserves affine ambiguity',()=>{
 const A=m([[1,-1,0],[-1,1,0],[0,0,0]]), b=v([1,-1,0]);
 assert.equal(eliminateBoundary(A,b,[0]).status,'blocked-interior-singular');
 const L=m([[1,-1],[-1,1]]), f=v([1,-1]);
 const s=eliminateBoundary(L,f,[1]);assert.equal(s.status,'affine');
 assert.deepEqual(exactResidual(L,s.x,f),v([0,0]));
 assert.deepEqual(s.kernel,[v([1,1])]);
 assert.equal(eliminateBoundary(L,v([1,1]),[1]).status,'inconsistent');
 assert.throws(()=>eliminateBoundary(L,f,[1,1]),/PARTITION/);
});
