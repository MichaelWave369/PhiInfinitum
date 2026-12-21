import test from 'node:test';
import assert from 'node:assert/strict';
import {graph,topology,measureGraph,laplacian} from '../src/convergence/graph.js';
test('R10 shortest paths, fault witnesses and weighted cut agree with finite controls',()=>{
 const ring=measureGraph(topology('ring',8)), star=measureGraph(topology('star',8)), all=measureGraph(topology('complete',8));
 assert.deepEqual([ring.diameter,star.diameter,all.diameter],[4,2,1]);
 assert.deepEqual([ring.globalCut,star.globalCut,all.globalCut],[2,1,7]);
 assert.equal(ring.meanReachableDistance,16/7);
 assert.equal(star.newlyDisconnectedPairsByNode[0],21);
 assert.equal(measureGraph(topology('polyhedral',8)).edges,12);
 for(const [kind,n] of [['grid',9],['radial',8],['recursive',8]])assert.equal(measureGraph(topology(kind,n)).components.length,1);
 const d=measureGraph(graph(4,[[0,1,2],[2,3,1]]));assert.equal(d.diameter,null);assert.equal(d.globalCut,0);assert.equal(d.distances[0][3],null);
 const E=[[0,1,2],[1,2,3],[2,3,1],[3,0,5],[0,2,2]];
 let cut=Infinity;for(let s=1;s<15;s++)cut=Math.min(cut,E.reduce((z,[a,b,w])=>z+(((s>>a)&1)!==((s>>b)&1)?w:0),0));
 assert.equal(measureGraph(graph(4,E)).globalCut,cut);
 const p=[3,1,0,2];
 assert.equal(measureGraph(graph(4,E.map(([a,b,w])=>[p[a],p[b],w]))).meanReachableDistance,measureGraph(graph(4,E)).meanReachableDistance);
 assert.ok(laplacian(graph(4,E)).every(row=>row.reduce((a,b)=>a+b,0)===0));
});
