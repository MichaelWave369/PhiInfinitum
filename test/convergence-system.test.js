import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseBounded} from '../src/convergence/wire.js';
import {writeCheckpoint,readCheckpoint} from '../src/convergence/checkpoint.mjs';
import {SYSTEM_CASES,wholeSystem} from '../src/convergence/whole-system.js';
test('R35 integrated finite replay keeps all ablations, exclusions and scoped evidence',async()=>{
 const a=await Promise.all(SYSTEM_CASES.map(wholeSystem)), by=Object.fromEntries(a.map(x=>[x.key,x]));
 assert.deepEqual(a,await Promise.all(SYSTEM_CASES.map(wholeSystem)));
 assert.equal(by.whole.authority,'NONE');
 assert.equal(by.whole.nodes,56);assert.equal(by.noRecursion.nodes,7);
 assert.notDeepEqual(by.whole.phase,by.shuffledGeometry.phase);
 assert.notDeepEqual(by.whole.phase,by.noCoupling.phase);
 assert.equal(by.whole.relation.status,'MATCH');assert.equal(by.missingLens.relation.status,'UNKNOWN');
 assert.equal(by.noResidual.pocket.status,'REFUSED');
 assert.equal(by.baselineScheduler.routes.policy,'least-loaded');
 assert.equal(by.baselineScheduler.routes.arrivals,by.whole.routes.arrivals);
 await assert.rejects(wholeSystem('new-unregistered-ablation'),/UNREGISTERED/);
});
test('R35 interrupted write retains previous state; stale and abandoned writers fail closed',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'phi-conv-'));
 try{
  const old=await writeCheckpoint(dir,'mission',{rung:'R34'},{expected:null});
  await assert.rejects(writeCheckpoint(dir,'mission',{rung:'R35'},{expected:old,injectBeforeReplace:true}),/INTERRUPT/);
  assert.equal((await readCheckpoint(dir,'mission')).body.rung,'R34');
  await assert.rejects(writeCheckpoint(dir,'mission',{rung:'R35'},{expected:'a'.repeat(64)}),/STALE/);
  await writeFile(join(dir,'mission.lock'),'old-writer');
  await assert.rejects(writeCheckpoint(dir,'mission',{rung:'R35'},{expected:old}),/EEXIST/);
  assert.equal((await readCheckpoint(dir,'mission')).pin,old);
  await assert.rejects(readCheckpoint(dir,'../outside'),/KEY/);
  await writeFile(join(dir,'mission.json'), '{"schema":');
  await assert.rejects(readCheckpoint(dir,'mission'));
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('R35 parse stress refuses mass structure without accepting an ambiguous prefix',()=>{
 const bytes=new TextEncoder().encode('['+'0,'.repeat(20001)+'0]');
 assert.throws(()=>parseBounded(bytes),/STRUCTURE_LIMIT/);
 assert.throws(()=>parseBounded(new TextEncoder().encode('{"x":1}{"x":2}')),/TRAILING/);
});
