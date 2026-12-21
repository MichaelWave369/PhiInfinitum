import test from 'node:test';
import assert from 'node:assert/strict';
import {leastSquares,exactFusion} from '../src/convergence/fusion.js';
const q=x=>[String(x),'1'],v=x=>x.map(q),L=(id,rows,vals)=>({lens:{id,frame:'local',rows:rows.map(v)},values:v(vals)});
test('R21 exact complementary observations recover unique state; removal preserves affine family',()=>{
 const a=L('A',[[1,0,0],[0,1,0]],[2,-1]),b=L('B',[[1,0,1]],[7]);
 assert.equal(exactFusion([a]).status,'affine');
 assert.deepEqual(exactFusion([a,b]).x,v([2,-1,5]));
 assert.deepEqual(exactFusion([a,b]).residual,v([0,0,0]));
 assert.equal(exactFusion([a,L('B',[[1,0,0]],[4])]).status,'inconsistent');
});
test('R21 QR accepts noise and holdout, reports rank and conditioning without false uncertainty',()=>{
 const A=[[1,0],[0,1],[1,1],[2,0]];
 const z=leastSquares(A,[2,3,5,4],{holdout:{row:[2,-1],value:1}});
 assert.equal(z.status,'FULL_RANK');assert.ok(Math.abs(z.solution[0]-2)<1e-12&&Math.abs(z.solution[1]-3)<1e-12);assert.ok(Math.abs(z.holdoutResidual)<1e-12);
 const lost=leastSquares([[1,1],[2,2]],[2,4]);assert.equal(lost.status,'AMBIGUOUS');assert.equal(lost.solution,null);
 assert.equal(leastSquares([[1,1],[2,2]],[2,4],{ridge:.01}).status,'REGULARIZED');
 assert.equal(leastSquares([[1,1],[1,1+1e-8]],[2,2+1e-8]).status,'ILL_CONDITIONED');
 assert.ok(leastSquares(A,[2,3,5.1,4]).rms>0);
});
