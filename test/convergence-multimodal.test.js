import test from 'node:test';
import assert from 'node:assert/strict';
import {multimodal} from '../src/convergence/multimodal.js';
test('R22 distinguish sensor dimensions, missing channels, reproducible noise and truth errors',()=>{
 const s=multimodal({noise:false});
 assert.equal(s.samples.length,7);assert.ok(s.truthError<1e-12);assert.ok(s.single.every(x=>x.result==='AMBIGUOUS'));
 assert.equal(s.samples.filter(x=>x.units==='K')[0].syntheticMeasurement,-4);
 assert.deepEqual(s.samples.find(x=>x.id==='radar').dimensionVector,[1,0,-1,0,0,0,0]);
 const a=multimodal(),b=multimodal({seed:370});assert.deepEqual(a,multimodal());
 assert.notDeepEqual(a.fit.solution,b.fit.solution);
 assert.ok(a.truthError>.001&&a.truthError<.1);
 const small=multimodal({selected:['visible','range']});assert.equal(small.fit.status,'AMBIGUOUS');assert.equal(small.truthError,null);
 assert.throws(()=>multimodal({selected:['zeta']}));
});
