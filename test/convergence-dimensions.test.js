import test from 'node:test';
import assert from 'node:assert/strict';
import {combineDimension,convert,planck,reverseFit,si} from '../src/convergence/dimensions.js';
test('R12 dimensions and SI changes survive explicit conversion, but reject stripped-unit coincidences',()=>{
 assert.deepEqual(combineDimension([1,0,0,0,0,0,0],[0,0,2,0,0,0,0],true),[1,0,-2,0,0,0,0]);
 assert.equal(convert(1,'m','cm'),100);
 assert.equal(convert(60,'s','min'),1);
 assert.equal(convert(1,'day','s'),86400);
 assert.ok(Math.abs(convert(180,'deg','rad')-Math.PI)<1e-15);
 assert.throws(()=>convert(1,'rad','unitless'),/DIMENSION/);
 assert.throws(()=>convert(1,'m','s'),/DIMENSION/);
 const p=planck();assert.ok(Math.abs(p.quotient/si.c.value-1)<1e-15);
 assert.ok(p.meters>1.61e-35&&p.meters<1.62e-35&&p.seconds>5.38e-44&&p.seconds<5.40e-44);
 const f=reverseFit(9.80665,86400);assert.equal(f.secondsIfConsistentlyRescaled,86400);
 assert.equal(f.rawCentimeterSubstitution,8640000);
});
