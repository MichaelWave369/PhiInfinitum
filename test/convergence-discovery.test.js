import test from 'node:test';
import assert from 'node:assert/strict';
import {discovery} from '../src/convergence/discovery.js';
test('R27 matched search budget, deterministic held-out selection and failed transfer',()=>{
 const a=discovery({budget:25});assert.deepEqual(a,discovery({budget:25}));
 assert.ok(a.policies.every(x=>x.evaluations===100&&x.holdoutError===0));
 assert.ok(discovery({budget:25,fixture:'shifted'}).policies.every(x=>x.winner.trainError===0&&x.holdoutError===8));
 assert.ok(discovery({fixture:'nonlinear'}).policies.every(x=>x.holdoutError>0));
 assert.throws(()=>discovery({budget:26}));
});
