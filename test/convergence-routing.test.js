import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTrace,route,routingSweep} from '../src/convergence/routing.js';
test('R31 frozen synthetic traces compare matched capacity and count dropped and pending jobs',()=>{
 const a=routingSweep();assert.deepEqual(a,routingSweep());assert.equal(a.length,3);
 for(const g of a){
  assert.equal(new Set(g.rows.map(x=>x.arrivals)).size,1);
  for(const r of g.rows){
   assert.equal(r.arrivals,r.completed+r.queued+r.drops);
   assert.ok(r.p95>=r.p50);assert.ok(r.fairness>0&&r.fairness<=1);
  }
 }
 const u=route(makeTrace({ticks:24,pattern:'burst'}),'shortest-path',{queueCap:1});
 assert.ok(u.drops>0);
 assert.throws(()=>route([[{id:0,start:7,t:0}]],'least-loaded'));
});
