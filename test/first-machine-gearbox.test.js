import test from 'node:test';
import assert from 'node:assert/strict';
import {Rational as Q,executeGear} from '../src/first-machine/contracts.js';
import {modulationGear,rotationGear} from '../src/first-machine/phase.js';
import {projectionGear,reconstructSectors,pairGear,executeSequence} from '../src/first-machine/gearbox.js';
const run=(g,x)=>executeGear(g,x).output;
const seq=(gs,x)=>executeSequence(gs,x).output;
const same=(a,b)=>assert.deepEqual(a.map(String),b.map(String));
const basis=k=>Array.from({length:12},(_,i)=>new Q(i===k?1:0));
const states=[...Array.from({length:12},(_,k)=>basis(k)),Array.from({length:12},(_,k)=>new Q(k-5,k+1))];
test('complementary projections and exact reconstruction',()=>{
 const p=projectionGear(1),n=projectionGear(-1);
 for(const x of states){
  const a=run(p,x),b=run(n,x);
  same(run(p,a),a);same(run(n,b),b);
  same(run(p,b),x.map(()=>new Q(0)));same(run(n,a),x.map(()=>new Q(0)));
  same(reconstructSectors(a,b),x);
  same(a.map((v,k)=>v.add(b[k].neg())),run(modulationGear(),x));
 }
});
test('rotation exchanges sectors and anticommutes with modulation',()=>{
 const m=modulationGear(),s=rotationGear(2),p=projectionGear(1),n=projectionGear(-1);
 for(const x of states){
  same(seq([s,m],x),seq([m,s],x).map(v=>v.neg()));
  same(seq([rotationGear(-2),p,s],x),run(n,x));
 }
});
test('closed commutator loop negates; two loops restore',()=>{
 const m=modulationGear(),loop=[rotationGear(-2),m,rotationGear(2),m];
 for(const x of states){same(seq(loop,x),x.map(v=>v.neg()));same(seq([...loop,...loop],x),x);}
});
test('pair gear algebra and complex structure',()=>{
 const X=pairGear('X'),Z=pairGear('Z'),J=pairGear('J');
 for(const x of [[new Q(1),new Q(0)],[new Q(0),new Q(1)],[new Q(2,3),new Q(-5,7)]]){
  same(seq([X,X],x),x);same(seq([Z,Z],x),x);
  same(seq([Z,X],x),run(J,x));
  same(seq([X,Z],x),run(J,x).map(v=>v.neg()));
  same(seq([J,J],x),x.map(v=>v.neg()));same(seq([J,J,J,J],x),x);
 }
});
test('reject malformed sectors, gears and incompatible sequences',()=>{
 assert.throws(()=>projectionGear(0));assert.throws(()=>pairGear('toString'));
 assert.throws(()=>reconstructSectors(basis(2),basis(0)));
 assert.throws(()=>executeSequence([],basis(0)));
 assert.throws(()=>executeSequence([modulationGear(),pairGear('X')],basis(0)));
});
test('sequence preserves individual runtime receipts without proof promotion',()=>{
 const r=executeSequence([modulationGear(),modulationGear()],basis(2));
 same(r.output,basis(2));assert.equal(r.receipts.length,2);
 assert.ok(r.receipts.every(x=>x.residualStatus==='unknown'&&x.evidence==='runtime-check'));
 assert.ok(Object.isFrozen(r.receipts));
});
