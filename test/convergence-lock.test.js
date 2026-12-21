import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const m=JSON.parse(readFileSync(new URL('../docs/convergence369/campaign.json',import.meta.url),'utf8'));
test('mission lock freezes ordered IDs and references only earlier prerequisites',()=>{
 assert.equal(m.operation,'PHIINF-CONVERGENCE369-001');
 assert.match(m.directiveSha256,/^[0-9a-f]{64}$/);
 assert.equal(m.rungs.length,37);
 assert.match(m.baseline.head,/^[a-f0-9]{40}$/);
 const prior=new Set();
 for (const [index,r] of m.rungs.entries()){
  assert.equal(r.id,'R'+String(index).padStart(2,'0'));
  assert.ok(r.title.length>5);
  assert.equal(r.prerequisites.length,new Set(r.prerequisites).size);
  assert.ok(r.prerequisites.every(id=>prior.has(id)));
  prior.add(r.id);
 }
 assert.deepEqual(m.rungs.at(-1).prerequisites,['R35']);
});
