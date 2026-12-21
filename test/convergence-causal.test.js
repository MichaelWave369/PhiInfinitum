import test from 'node:test';
import assert from 'node:assert/strict';
import {replayCausal} from '../src/convergence/causal.js';
const e=(id,actor,sequence,messages,kind,target,value)=>({id,actor,sequence,messages,action:{kind,target,value}});
test('R24 causal clocks and commuting events agree under alternate valid traversals',()=>{
 const A=e('a','first',1,[],'add','x',1),B=e('b','other',1,[],'add','x',4),
 C=e('c','first',2,['b'],'add','y',1);
 const p=replayCausal([C,B,A]),q=replayCausal([A,B,C],{tie:'descending'});
 assert.notDeepEqual(p.order,q.order);assert.deepEqual(p.state,q.state);assert.equal(p.clock.c,2);
 const race=replayCausal([A,e('b','other',1,[],'set','x',4)]);
 const reversed=replayCausal([A,e('b','other',1,[],'set','x',4)],{tie:'descending'});
 assert.equal(race.state.x,4);assert.equal(reversed.state.x,5);
});
test('R24 refuses cycles, missing causes and untrusted logical-sequence gaps',()=>{
 assert.throws(()=>replayCausal([e('a','first',1,['b'],'add','x',1),e('b','other',1,['a'],'add','x',4)]),/CYCLE/);
 assert.throws(()=>replayCausal([e('a','first',1,['b'],'add','x',1)]),/MISSING/);
 assert.throws(()=>replayCausal([e('a','first',2,[],'add','x',1)]),/LOCAL_SEQUENCE/);
});
