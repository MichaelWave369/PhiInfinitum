import test from 'node:test';
import assert from 'node:assert/strict';
import {integratePhase} from '../src/convergence/phase-lab.js';
const input={phases:[0,1.2],omega:[.3,.3],edges:[[0,1,.9]]};
test('R08 RK4 pair agrees with independent analytic phase gap and refines',()=>{
 const truth=2*Math.atan(Math.tan(.6)*Math.exp(-1.8));
 const errors=[.05,.025,.0125].map(dt=>{
  const r=integratePhase({...input,dt,steps:Math.round(1/dt)});
  assert.ok(Math.abs(r.phase[0]+r.phase[1]-1.8)<2e-14);
  assert.ok(r.order>=0&&r.order<=1);
  return Math.abs(r.phase[1]-r.phase[0]-truth);
 });
 assert.ok(errors[0]<1e-5&&errors[0]>errors[1]&&errors[1]>errors[2],errors.join(','));
});
test('R08 zero coupling, synchronous, isolated, saturated and invalid controls',()=>{
 const off=integratePhase({...input,disabled:[0]});
 assert.equal(off.phase[0],0);assert.equal(off.activeEdges,0);
 assert.ok(Math.abs(off.phase[1]-1.5)<1e-14);
 const zero=integratePhase({...input,phaseCoupling:0});
 assert.ok(Math.abs(zero.phase[1]-zero.phase[0]-1.2)<1e-14);
 const sync=integratePhase({...input,phases:[0,0],gate:'saturating'});
 assert.equal(sync.phase[0],sync.phase[1]);assert.ok(Math.abs(sync.order-1)<1e-14);
 const a=integratePhase({...input,gate:'saturating'}), b=integratePhase({...input,gate:'saturating',edges:[[1,0,.9]]});
 assert.deepEqual(a,b);
 assert.deepEqual(integratePhase({...input,steps:0}).phase,input.phases);
 for(const x of [{...input,edges:[[0,1,.9],[1,0,.9]]},{...input,omega:[0,NaN]},{...input,dt:1},{...input,steps:2001}])assert.throws(()=>integratePhase(x));
});
