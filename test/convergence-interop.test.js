import test from 'node:test';
import assert from 'node:assert/strict';
import {capabilityMap,exportReview,importReview} from '../src/convergence/interop.js';
test('R33 exports only known review text and detached lineage, never token or actions',async()=>{
 assert.equal(capabilityMap.filter(x=>x.state==='PINNED_REPLAY').length,5);
 for(const name of ['PhiMadaPrime','SuperPhiVessel'])assert.equal(capabilityMap.find(x=>x.repo===name).state,'REVIEW_EXPORT_ONLY');
 const f=await exportReview('boundary','a'.repeat(64)), bytes=t=>new TextEncoder().encode(t);
 assert.equal((await importReview(bytes(f.payload),f.digest)).authority,'NONE');
 await assert.rejects(exportReview('freeform sensitive field','a'.repeat(64)),/REDACTED/);
 await assert.rejects(importReview(bytes(f.payload.replace('NONE','DISPATCH')),f.digest),/INVALID_FIELD/);
 await assert.rejects(importReview(bytes(f.payload.replace('boundary','token')).slice(0,-1),f.digest));
 await assert.rejects(importReview(bytes(f.payload),'b'.repeat(64)),/CUSTODY/);
});
