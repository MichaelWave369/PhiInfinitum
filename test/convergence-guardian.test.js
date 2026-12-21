import test from 'node:test';
import assert from 'node:assert/strict';
import {assessSimulation} from '../src/convergence/guardian.js';
const claim={id:'job-1',from:'A',to:'B',kind:'synthetic-result'};
const good={claim,tick:4,permission:{...claim,expires:5,revoked:false},witness:{id:claim.id,reviewer:'C',outcome:'SUPPORTED'},
 conversation:[{actor:'A',stance:'consent'},{actor:'B',stance:'consent'}]};
test('R29 revocation, stale grants, explicit dissent, forgery and replay never grant authority',()=>{
 assert.deepEqual(assessSimulation(good),{eligible:true,reason:'MOCK_POLICY_ONLY',authority:'NONE'});
 for(const x of [{permission:null},{permission:{...good.permission,expires:3}},{permission:{...good.permission,revoked:true}},
  {permission:{...good.permission,to:'Else'}},{used:[claim.id]},{witness:{...good.witness,reviewer:'A'}},{witness:{...good.witness,authority:'yes'}},
  {conversation:[good.conversation[0],{actor:'B',stance:'abstain'}]},{conversation:[good.conversation[0],{actor:'B',stance:'dissent'}]}]){
  const r=assessSimulation({...good,...x});assert.equal(r.eligible,false);assert.equal(r.authority,'NONE');
 }
});
