import test from 'node:test';
import assert from 'node:assert/strict';
import { replayBaseline } from '../scripts/convergence-baseline.mjs';
import { buildGraph, seedState, step } from '../src/engine.js';
import { readPocketReplay } from '../src/first-machine/pocket-replay.js';
test('formation reset and pocket export/replay retain the known baseline',()=>{
 const a=replayBaseline(), b=replayBaseline();
 assert.deepEqual(a,b);
 assert.deepEqual(a.formations.map(f=>f.nodeIds.length),[78,152]);
 for(const f of a.formations){
  const g=buildGraph({topology:f.topology,radius:2,depth:2}), i=f.nodeIds.indexOf('0,0');
  assert.deepEqual(seedState(g,369),f.initial);
  assert.equal(f.resumed.values[i],f.initial.values[i]);
  assert.equal(f.resumed.phases[i],f.initial.phases[i]);
  assert.deepEqual(f.reconstructed,f.resumed);
  assert.throws(()=>step(g,f.initial,{disabled:['not-a-pocket']}));
 }
 for(const p of a.pockets){
  const encode=x=>new TextEncoder().encode(JSON.stringify(x));
  const tampered=structuredClone(p.envelope);tampered.result[1]='-9000';
  assert.throws(()=>readPocketReplay(encode(tampered)),/does not match/);
  assert.throws(()=>readPocketReplay(encode({...p.envelope,action:'execute'})),/Invalid/);
  assert.throws(()=>readPocketReplay(Uint8Array.of(0xff)));
 }
});
