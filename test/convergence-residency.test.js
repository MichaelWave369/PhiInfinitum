import test from 'node:test';
import assert from 'node:assert/strict';
import {residency,makeCheckpoint,recoverCheckpoint} from '../src/convergence/residency.js';
import {restrict} from '../src/convergence/pocket-formation.js';
import {digest} from '../src/convergence/wire.js';
const q=x=>[String(x),'1'];
const make=async(id,depends,input)=>{const residue=restrict(input.map(q));return {id,depends,residue,sha256:await digest(residue)};};
test('R32 cache pressures preserve exact payloads and pinned recovery refuses truncation and replacement',async()=>{
 const E=await Promise.all([make('A',[],[1,2]),make('B',['A'],[3,4,5]),make('C',['A'],[6,7,8,9])]),requests=['A','B','A','C','B','B','A','C','A'];
 const rows=await Promise.all(['lru','lfu','dependency'].map(policy=>residency({entries:E,requests,hotBudget:4,warmBudget:3,policy})));
 for(const r of rows){
  assert.equal(r.hotHits+r.warmHits+r.reconstructions,requests.length);
  assert.ok(r.hotPeak<=4&&r.warmPeak<=3);
  assert.equal(r.backingCells,9);
  assert.deepEqual(r.out.map(x=>x.payload),rows[0].out.map(x=>x.payload));
 }
 const ck=await makeCheckpoint({policy:rows[0].policy,requests});
 const bytes=x=>new TextEncoder().encode(x);
 assert.deepEqual((await recoverCheckpoint(bytes(ck.body),ck.pin)).requests,requests);
 await assert.rejects(recoverCheckpoint(bytes(ck.body.slice(0,-1)),ck.pin));
 await assert.rejects(recoverCheckpoint(bytes(ck.body.replace('"A"','"Z"')),ck.pin),/DRIFT/);
 await assert.rejects(residency({entries:[E[1],E[0]],requests:[]}),/CYCLE/);
});
