import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,classes} from '../src/convergence/equivalence.js';
const g={n:4,edges:[[0,1,1],[1,2,1],[2,3,1],[3,0,1]]}, q=x=>[String(x),'1'];
test('R23 nine independent classes refuse conclusions beyond evidence',()=>{
 const ws=[['numerical',1,1.1,{tolerance:.2},'MATCH'],['algebraic',q(2),q(3),{},'DIFFER'],
 ['geometric',{orderedSquaredDistances:[q(4)]},{orderedSquaredDistances:[q(4)]},{},'MATCH'],
 ['topological',g,g,{},'UNKNOWN'],['spectral',g,g,{tolerance:1e-8},'MATCH'],['dynamical',[0,1,2],[0,1,2],{},'MATCH'],
 ['observational',[q(0),q(1)],[q(0),q(2)],{rows:[[q(1),q(0)]]},'MATCH'],
 ['informational',{digest:'a'.repeat(64)},{digest:'b'.repeat(64)},{},'DIFFER'],
 ['physical',1,1,{},'UNKNOWN']];
 assert.deepEqual(ws.map(x=>x[0]),classes);
 for(const [kind,a,b,opt,status] of ws)assert.deepEqual([compare(kind,a,b,opt).status,compare(kind,a,b,opt).authority],[status,'NONE']);
 assert.equal(compare('topological',g,g,{permutation:[1,2,3,0]}).status,'MATCH');
 assert.equal(compare('topological',g,g,{permutation:[1,2,0,3]}).status,'WITNESS_REFUTED');
});
