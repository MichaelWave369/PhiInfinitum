import test from 'node:test';
import assert from 'node:assert/strict';
import {spectralCompare} from '../src/convergence/spectral-compare.js';
test('R19 cannot infer ordering or structure from a normalized distribution match',()=>{
 const s=spectralCompare();assert.deepEqual(s,spectralCompare());
 assert.equal(s.nullDistances.length,32);assert.equal(s.graphs.length,5);
 assert.ok(s.graphs.every(r=>Number.isFinite(r.rankedDistance)&&r.shuffledDistributionDistance===r.rankedDistance));
 assert.ok(s.graphs.some(r=>r.rankedDistance!==r.shuffledOrderedDistance));
 assert.ok(new Set(s.graphs.map(g=>g.edges)).size>1);
});
