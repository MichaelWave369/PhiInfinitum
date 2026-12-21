import test from 'node:test';
import assert from 'node:assert/strict';
import {population} from '../src/convergence/population.js';
test('R28 finite work accounting and observed neighbor cuts under matched budgets',()=>{
 for(const topology of ['ring','line'])for(const policy of ['local','coordinator']){
  const a=population({topology,policy,ticks:70,perQueue:2});
  assert.deepEqual(a,population({topology,policy,ticks:70,perQueue:2}));
  assert.equal(a.finished+a.pending,a.admitted);assert.equal(a.admitted+a.refused,70);
  assert.equal(a.remainingBudgets.reduce((v,x)=>v+x,0)+a.used,210);
  const ids=a.workerReceipts.flatMap(x=>[...x.done,...x.pending]);assert.equal(ids.length,new Set(ids).size);
 }
 assert.equal(population({ticks:1}).classification,'LOCAL_SYNTHETIC_NO_WORKER_DISPATCH');
 assert.throws(()=>population({ticks:257}));
});
