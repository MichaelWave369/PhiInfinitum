import test from 'node:test';
import assert from 'node:assert/strict';
import {nestedFormation,formationSymmetry,prolong,restrict} from '../src/convergence/pocket-formation.js';
test('R07 each address has a distinct parent and a rotation permutes edges without relabel drift',()=>{
 for(const topology of ['hex','square']){
  const g=nestedFormation({topology,depth:3,spacing:'fib'});
  assert.equal(g.physicalLength,null); assert.deepEqual(g.abstractLayerGaps,[1,1]);
  assert.equal(new Set(g.nodes.map(n=>n.id)).size,g.nodes.length);
  for(const v of g.nodes)if(v.parent!==null)assert.deepEqual(g.nodes[v.parent].path,v.path.slice(0,-1));
  const p=formationSymmetry(g,1);
  const key=(u,v,kind)=>[Math.min(u,v),Math.max(u,v),kind].join(':');
  const before=new Set(g.edges.map(({a,b,kind})=>key(a,b,kind)));
  assert.ok(g.edges.every(({a,b,kind})=>before.has(key(p[a],p[b],kind))));
 }
 assert.throws(()=>nestedFormation({depth:4}));
});
test('R07 lossless prolongation requires zero-sum exact residuals',()=>{
 const inp=[['1','5'],['-1','5'],['3','7']];
 const pack=restrict(inp);
 assert.deepEqual(pack.average,['1','7']);
 assert.deepEqual(prolong(pack),inp);
 assert.throws(()=>prolong({...pack,residual:[]}),/RESIDUAL_REQUIRED/);
 assert.throws(()=>prolong({...pack,residual:[['1','1'],...pack.residual.slice(1)]}),/NOT_CONSERVATIVE/);
 assert.throws(()=>restrict(Array(129).fill(['0','1'])),/AGGREGATE_LIMIT/);
});
