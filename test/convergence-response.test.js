import test from 'node:test';
import assert from 'node:assert/strict';
import {response,jacobian} from '../src/convergence/response.js';
test('R17 zero cross-terms, closed-form linear toy, bounded response and equal-budget shuffled control',()=>{
 const U=jacobian([.1,.2],{mode:'uncoupled'}), I=jacobian([.1,.2],{clutchMask:[true,false]});
 assert.equal(U.estimate[0][1],0);assert.equal(I.estimate[1][0],0);
 const x=[2,-1];const near=(a,b)=>Math.abs(a-b)<1e-12;
 const L=response(x,{mode:'linear'});
 assert.ok(near(L.values[0],1.08*2-.8));assert.ok(near(L.values[1],.4*2-1.08));
 const J=jacobian([.1,.2]);assert.ok(near(J.estimate[0][1],.8));
 const S=response(x,{mode:'saturating'}), C=response(x,{mode:'saturating',geometry:'shuffled'});
 assert.ok(S.values.every(v=>Math.abs(v)<1));assert.equal(S.edgeOpBudget,C.edgeOpBudget);
 assert.notDeepEqual(S.values,C.values);
 assert.ok(jacobian([.1,.2],{mode:'saturating'}).stepSensitivity.flat().every(v=>v<1e-7));
});
