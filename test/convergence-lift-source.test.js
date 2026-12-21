import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('R14 separates observed measurements, incomplete raw-data custody, and model asymptote',()=>{
 const r=JSON.parse(readFileSync(new URL('../docs/convergence369/lift-source.json',import.meta.url)));
 assert.match(r.article,/2602\.12832v2$/);assert.match(r.pdfSha256,/^[a-f0-9]{64}$/);
 assert.equal(r.measurementStatus,'BLOCKED_SOURCE');assert.equal(r.plateauObserved,false);
 assert.deepEqual(r.equations,[2,3,4,5,6,7,8,9,10]);
});
