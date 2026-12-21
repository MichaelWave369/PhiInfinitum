import test from 'node:test';
import assert from 'node:assert/strict';
import {solid} from '../src/convergence/mesh.js';
import {angleDeficits} from '../src/convergence/curvature.js';
test('R13 analytic planar fan and regular tetrahedral sphere verify distinct deficit totals',()=>{
 const p=[[0,0,0],[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]], f=[[0,1,2],[0,2,3],[0,3,4],[0,4,1]];
 const plane=angleDeficits(p,f,{closed:false});
 assert.ok(Math.abs(plane.deficits[0])<1e-14); assert.equal(plane.boundaryVertices.length,4);
 assert.ok(Math.abs(plane.total-2*Math.PI)<1e-14);
 const x=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],t=solid('tetra').faces;
 const sphere=angleDeficits(x,t);
 assert.equal(sphere.euler,2);
 assert.ok(sphere.deficits.every(z=>Math.abs(z-Math.PI)<1e-14));
 assert.ok(Math.abs(sphere.total-4*Math.PI)<1e-14);
 assert.throws(()=>angleDeficits(p,[[0,1,3]],{closed:false}),/DEGENERATE/);
 assert.throws(()=>angleDeficits(x,t.map((f,i)=>i===0?[...f].reverse():f)),/ORIENTATION/);
});
