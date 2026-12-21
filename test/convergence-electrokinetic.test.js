import test from 'node:test';
import assert from 'node:assert/strict';
import {electrokinetic} from '../src/convergence/electrokinetic.js';
test('R15 equilibrium and neutral diffusion-sine controls with spatial/time refinement',()=>{
 const v=Array(16).fill(2);
 const steady=electrokinetic({plus:v,minus:v,u:0});assert.deepEqual(steady.plus,v);assert.equal(steady.force,null);
 const errs=[];
 for(const [n,dt] of [[16,.002],[32,.0005],[64,.000125]]){
  const ref=Array.from({length:n},(_,i)=>Math.cos(2*Math.PI*(i+.5)/n)),x=ref.map(c=>1+.1*c),steps=Math.round(.06/dt);
  const y=electrokinetic({plus:x,minus:x,dt,steps});
  errs.push(Math.max(...y.plus.map((a,i)=>Math.abs(a-(1+.1*ref[i]*Math.exp(-.03*4*Math.PI**2*.06))))));
  assert.ok(y.maxMassDrift<1e-12);assert.ok(y.maxGaussResidual<1e-12);assert.deepEqual(y.plus,y.minus);
 }
 assert.ok(errs[0]>errs[1]&&errs[1]>errs[2],errs.join(','));
});
test('R15 charged perturbation with flow preserves separate species mass and refuses unsupported state',()=>{
 const p=Array.from({length:16},(_,i)=>1+.1*Math.cos(2*Math.PI*i/16));
 const m=p.slice(7).concat(p.slice(0,7));
 const r=electrokinetic({plus:p,minus:m,u:.1,steps:20});
 assert.ok(r.minimum>0&&r.maxMassDrift<1e-12&&r.maxGaussResidual<1e-12);
 assert.notDeepEqual(r.plus,p);
 assert.throws(()=>electrokinetic({plus:p,minus:m.map(x=>x+.2)}),/NOT_NEUTRAL/);
 assert.throws(()=>electrokinetic({plus:p,minus:m,dt:.04,Dplus:1}),/POSITIVITY_STEP/);
});
