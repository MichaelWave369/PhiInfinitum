import test from 'node:test';
import assert from 'node:assert/strict';
import {boundaryEnvelope,acceptBoundary} from '../src/convergence/pocket-envelope.js';
const q=x=>[String(x),'1'],enc=x=>new TextEncoder().encode(x);
test('R26 exact boundary capsule refuses mismatch, ambiguity, and retagging',async()=>{
 const f=await boundaryEnvelope({nonsecretMatrix:[[2,-1],[-1,2]].map(r=>r.map(q)),rhs:[q(1),q(0)],boundary:[0],sourceDigest:'a'.repeat(64)});
 const actual=await acceptBoundary(enc(f.encoding),f.digest);
 assert.deepEqual(actual.state.payload,[['2','3']]);assert.equal(actual.authority,'NONE');
 await assert.rejects(acceptBoundary(enc(f.encoding),'b'.repeat(64)),/CUSTODY/);
 await assert.rejects(acceptBoundary(enc(f.encoding.replace('v1','v2')),f.digest),/UNKNOWN_SCHEMA/);
 assert.equal((await boundaryEnvelope({nonsecretMatrix:[[1,-1],[-1,1]].map(r=>r.map(q)),rhs:[q(0),q(0)],boundary:[0],sourceDigest:'a'.repeat(64)})).status,'NO_UNIQUE_TRANSFER');
});
