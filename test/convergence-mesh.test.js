import test from 'node:test';
import assert from 'node:assert/strict';
import {solid,dual,inspectMesh} from '../src/convergence/mesh.js';
test('R06 closed oriented solids and subdivisions satisfy previously known incidence totals',()=>{
 const expected={tetra:[4,6,4],cube:[8,12,6],octa:[6,12,8],icosa:[12,30,20],dodeca:[20,30,12],pentakis:[32,90,60],hexakis:[62,180,120]};
 for(const [name,n] of Object.entries(expected)){
  const m=solid(name), actual=inspectMesh(m);
  assert.deepEqual([actual.V,actual.E,actual.F],n,name);
  assert.equal(actual.euler,2,name);
  assert.equal(actual.vertexValences.reduce((a,b)=>a+b,0),2*n[1],name);
  assert.equal(actual.faceValences.reduce((a,b)=>a+b,0),2*n[1],name);
  const twice=dual(dual(m));
  // Dual vertex numbering follows input face order and first dual face number follows input vertex order.
  const canonical=f=>f.map(x=>[...x].sort((a,b)=>a-b).join(',')).sort();
  assert.deepEqual(canonical(twice.faces),canonical(m.faces),name);
 }
 assert.deepEqual(inspectMesh(solid('pentakis')).vertexValences.reduce((a,k)=>(a[k]=(a[k]??0)+1,a),{}),{5:12,6:20});
 assert.deepEqual(inspectMesh(solid('hexakis')).vertexValences.reduce((a,k)=>(a[k]=(a[k]??0)+1,a),{}),{4:30,6:20,10:12});
});
test('R06 rejects holes, inconsistent orientations, nonmanifold incidences and disconnected closed components',()=>{
 const t=solid('tetra');
 assert.throws(()=>inspectMesh({...t,faces:[...t.faces,...t.faces.slice(0,1)]}),/NONMANIFOLD/);
 assert.throws(()=>inspectMesh({...t,faces:t.faces.map((f,i)=>i===0?[...f].reverse():f)}),/NONMANIFOLD/);
 const i=solid('icosa');assert.throws(()=>inspectMesh({...i,faces:i.faces.slice(1)}),/NONMANIFOLD/);
 assert.throws(()=>inspectMesh({vertices:8,faces:[...t.faces,...t.faces.map(f=>f.map(x=>x+4))]}),/DISCONNECTED/);
 assert.throws(()=>inspectMesh({vertices:7,faces:[...t.faces,...t.faces.map(f=>f.map(x=>x===0?0:x+3))]}),/VERTEX_LINK/);
});
