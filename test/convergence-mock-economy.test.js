import test from 'node:test';
import assert from 'node:assert/strict';
import {settleSynthetic} from '../src/convergence/mock-economy.js';
const claim={id:'job',from:'A',to:'B',kind:'synthetic-result'};
const request={claim,tick:1,permission:{...claim,expires:4,revoked:false},witness:{id:claim.id,reviewer:'C',outcome:'SUPPORTED'},
 conversation:[{actor:'A',stance:'consent'},{actor:'B',stance:'consent'}]};
const p={capability:'arithmetic',offered:['arithmetic'],price:3,request};
test('R30 mock budget conserves under valid agreement, duplicates, shortages and missing capability',()=>{
 const a=settleSynthetic({A:9,B:1},[p,p,{...p,price:30},{...p,capability:'unsupported',request:{...request,claim:{...claim,id:'other'}}}]);
 assert.equal(a.total,10);assert.equal(a.settled,1);assert.equal(a.balances.A,6);assert.equal(a.balances.B,4);
 assert.equal(a.log[1].reason,'REPLAY');assert.equal(a.authority,'NONE');
 const adverse=settleSynthetic({A:0,B:10},[p]);assert.equal(adverse.log[0].reason,'CAPABILITY_OR_BUDGET');
 assert.deepEqual(a,settleSynthetic({A:9,B:1},[p,p,{...p,price:30},{...p,capability:'unsupported',request:{...request,claim:{...claim,id:'other'}}}]));
});
