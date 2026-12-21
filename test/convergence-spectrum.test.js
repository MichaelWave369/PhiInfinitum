import test from 'node:test';
import assert from 'node:assert/strict';
import {graph,topology,measureGraph} from '../src/convergence/graph.js';
import {spectrum,diffuse,heat} from '../src/convergence/spectrum.js';
const near=(a,b,eps=1e-8)=>{assert.equal(a.length,b.length);assert.ok(a.every((x,i)=>Math.abs(x-b[i])<eps),[a,b].join(' vs '));};
test('R11 Laplacian residual, analytic ring/star/complete eigenvalues and disconnected zero multiplicity',()=>{
 const controls=[['star',[0,1,1,1,5]],['complete',[0,5,5,5,5]],['ring',Array.from({length:5},(_,i)=>2-2*Math.cos(2*Math.PI*i/5)).sort((a,b)=>a-b)]];
 for(const [kind,want]of controls){const r=spectrum(topology(kind,5));assert.equal(r.status,'converged');near(r.pairs.map(x=>x.value),want);assert.ok(r.maxResidual<1e-8);}
 const g=graph(4,[[0,1,1],[2,3,1]]);near(spectrum(g).pairs.map(x=>x.value),[0,0,2,2]);
});
test('R11 graph Laplacian spectra need not identify topology',()=>{
 // Disconnected: C4 + isolate and K1,4 have spectra that are different, a negative control.
 const a=graph(5,[[0,1,1],[1,2,1],[2,3,1],[3,0,1]]);
 assert.notDeepEqual(spectrum(a).pairs.map(x=>Math.round(x.value)),spectrum(topology('star',5)).pairs.map(x=>Math.round(x.value)));
 // Exact traces tr(L^1)..tr(L^6) identify the characteristic polynomial by Newton identities.
 const A=[[0,1],[0,2],[0,3],[0,5],[1,5],[2,4],[3,4]], B=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,5]];
 const gA=graph(6,A.map(([x,y])=>[x,y,1])),gB=graph(6,B.map(([x,y])=>[x,y,1]));
 const degrees=G=>G.adjacency.map(row=>row.length).sort();
 const trace=G=>{const L=G.adjacency.map((r,i)=>Array.from({length:6},(_,j)=>i===j?r.length:-Number(r.some(([k])=>k===j))));
   let M=L;return Array.from({length:6},()=>{const tr=M.reduce((s,r,i)=>s+r[i],0);
    M=M.map(r=>L[0].map((_,j)=>r.reduce((s,v,k)=>s+v*L[k][j],0)));return tr;});};
 assert.notDeepEqual(degrees(gA),degrees(gB));
 assert.deepEqual(trace(gA),[14,50,206,930,4454,22130]);
 assert.deepEqual(trace(gB),trace(gA));
 near(spectrum(gA).pairs.map(x=>x.value),spectrum(gB).pairs.map(x=>x.value));
});
test('R11 independent two-node heat solution and diffusion refinement conserve mean',()=>{
 const g=graph(2,[[0,1,1]]), a=[3,1],truth=[2+Math.exp(-2),2-Math.exp(-2)];
 near(heat(g,a,1).values,truth);
 const r=[.1,.05,.025].map(dt=>diffuse(g,a,{dt,steps:Math.round(1/dt)}));
 assert.ok(r.every(s=>Math.abs(s.mean-2)<1e-12));
 assert.ok(Math.abs(r[2].values[0]-truth[0])<Math.abs(r[1].values[0]-truth[0]));
 assert.throws(()=>diffuse(g,a,{dt:1,kappa:2}),/UNSTABLE/);
});
