import test from 'node:test';
import assert from 'node:assert/strict';
import {observeExact,observationGeometry,composeLens} from '../src/convergence/lenses.js';
const q=x=>[String(x),'1'],v=x=>x.map(q),L=(id,rows,frame='fixture')=>({id,frame,rows:rows.map(v)});
test('R20 calibrated orthogonal and oblique lens geometry preserves witnesses',()=>{
 const axial=L('A',[[1,0,0],[0,1,0]]), oblique=L('B',[[1,0,2]]);
 const x=v([1,2,3]), y=v([1,2,9]);
 assert.deepEqual(observeExact(axial,x).values,observeExact(axial,y).values);
 assert.deepEqual(observeExact(oblique,x).values,v([7]));
 const g=observationGeometry([axial]);assert.equal(g.rank,2);assert.deepEqual(g.witness,v([0,0,1]));
 assert.deepEqual(g.zeros,v([0,0]));
 assert.deepEqual(observationGeometry([axial,oblique]),observationGeometry([oblique,axial]));
 assert.equal(observationGeometry([axial,oblique]).unique,true);
 const zoom=L('Z',[[2,1]]);
 assert.deepEqual(observeExact(composeLens(zoom,axial),x).values,v([4]));
 assert.throws(()=>observationGeometry([axial,{...oblique,frame:'other'}]),/FRAME/);
 const dim6=L('C',[[1,0,0,0,0,0],[0,1,0,0,0,0]]);
 assert.equal(observationGeometry([dim6]).nullity,4);
});
