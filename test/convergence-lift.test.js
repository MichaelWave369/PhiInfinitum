import test from 'node:test';
import assert from 'node:assert/strict';
import {liftScale,sourceAsymptotes,surrogate} from '../src/convergence/lift.js';
test('R16 source limit scales, prior coefficient and generic saturation are classified separately',()=>{
 const a=sourceAsymptotes(1,1);
 assert.ok(Math.abs(a.smallPeSquaredCoefficient-12*Math.PI/25)<1e-14);
 assert.ok(Math.abs(a.largePeCoefficient-(168-135*Math.log(3))*Math.PI)<1e-12);
 assert.equal(a.priorSmallPeCoefficient,a.smallPeSquaredCoefficient);
 const b=sourceAsymptotes(2,1);
 assert.ok(Math.abs((b.priorSmallPeCoefficient-b.smallPeSquaredCoefficient)-8.655)<1e-12);
 const c=sourceAsymptotes(1,-1);assert.ok(Math.abs(c.largePeCoefficient)===0);
 const s=surrogate(5,3);assert.equal(s.value,surrogate(-5,3).value);assert.equal(surrogate(0).value,0);
 assert.equal(surrogate(3,3).value,.5);
 assert.ok(surrogate(1e6).value>.999999);
 assert.match(s.classification,/NOT_SOURCE/);
});
test('R16 independently check gap cubic scaling and refuse undefined regimes',()=>{
 const p={epsilon:7e-10,kelvin:295,screeningMeters:3e-9,radiusMeters:5e-6,gapMeters:1e-7,velocity:.002,ionDiffusion:2e-9};
 const u=liftScale(p), v=liftScale({...p,gapMeters:2e-7});
 assert.ok(Math.abs(u.forceScaleN/v.forceScaleN-8)<1e-12);
 assert.ok(Math.abs(v.pe/u.pe-Math.sqrt(2))<1e-12);
 assert.equal(liftScale({...p,gapMeters:p.screeningMeters}).window,'OUTSIDE_ILLUSTRATIVE_WINDOW');
 assert.throws(()=>liftScale({...p,gapMeters:0}),/INPUT/);
});
