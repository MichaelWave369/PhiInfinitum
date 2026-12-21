import test from 'node:test';
import assert from 'node:assert/strict';
import {psi,primePowerTable,truncatedPsi,arithmeticSweep} from '../src/convergence/arithmetic-spectrum.js';
test('R18 sieve matches independent trial-division prime-power truth over bounded integers',()=>{
 const p=primePowerTable(512);
 for(let n=2;n<p.length;n++){
  let v=n;const f=[];for(let d=2;d<=v;d++)while(v%d===0){f.push(d);v/=d;}
  assert.equal(p[n],f.every(k=>k===f[0])?f[0]:0);
 }
 assert.ok(Math.abs(psi(4)-(1.5*Math.log(2)+Math.log(3)))<1e-12);
 assert.ok(Math.abs(psi(4,{midpoint:false})-(2*Math.log(2)+Math.log(3)))<1e-12);
 assert.throws(()=>primePowerTable(1e7),/LIMIT/);
});
test('R18 independently decompose first zero pair and preserve complete non-monotone sweep',()=>{
 const x=4,t=14.134725142,m=x-Math.log(2*Math.PI)-.5*Math.log(1-x**-2);
 const pair=2*Math.sqrt(x)/Math.hypot(.5,t)*Math.cos(t*Math.log(x)-Math.atan2(t,.5));
 assert.ok(Math.abs(truncatedPsi(x,1)-(m-pair))<1e-13);
 const s=arithmeticSweep();assert.equal(s.rows.length,14);assert.deepEqual(s.groups.map(g=>g.n),[0,4,10,20]);
 assert.ok(s.groups.some((g,i)=>i&&g.residuals.some((x,j)=>Math.abs(x)>Math.abs(s.groups[i-1].residuals[j]))));
 assert.throws(()=>truncatedPsi(1,1));assert.throws(()=>truncatedPsi(2,21));
});
