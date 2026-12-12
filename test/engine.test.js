import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildGraph,seedState,step,metrics,transformState,reconstruct,transformCoordinate} from '../src/engine.js';
import {configurations,run} from '../src/benchmark.js';

test('square and hex counts, unique edges, bounded recursion',()=>{
  for(const [topology,count,children] of [['square',13,5],['hex',19,7]]) {
    const g=buildGraph({topology,radius:2,depth:3});
    assert.equal(g.nodes.length,count*(1+children+children**2));
    assert.equal(g.index.size,g.nodes.length);
    assert.equal(new Set(g.edges.map(e=>e.a+':'+e.b)).size,g.edges.length);
    assert.equal(g.edges.filter(e=>e.kind==='vertical').length,g.nodes.length-count);
    for(const n of g.nodes) assert.equal(n.scale,10**(-n.level));
  }
});
test('seed repeatability and input validation',()=>{
  const g=buildGraph();
  assert.deepEqual(seedState(g),seedState(g));
  assert.notDeepEqual(seedState(g,1),seedState(g,2));
  for(const args of [{depth:4},{radius:0},{topology:'unknown'}]) assert.throws(()=>buildGraph(args));
  const s=seedState(g);
  for(const args of [{dt:0.1},{clutch:NaN},{crossScale:-1},{phaseCoupling:2},{disabled:['fake']}]) assert.throws(()=>step(g,s,args));
  assert.throws(()=>step(g,{...s,values:[NaN]}));
});
test('isolated scalar remains unchanged; disabled pocket freezes its phase',()=>{
  const g=buildGraph({depth:2}),s=seedState(g),id=g.nodes[0].id;
  const n=step(g,s,{clutch:1,crossScale:1,phaseCoupling:1,disabled:[id]});
  assert.equal(n.values[0],s.values[0]);assert.equal(n.phases[0],s.phases[0]);
  assert.deepEqual(step(g,s,{clutch:0,crossScale:1}).values,s.values);
  assert.equal(metrics(g,n,{clutch:0}).active,0);
});
test('independent pairwise diffusion reference and synchronized identical phases',()=>{
  const g=buildGraph({topology:'hex',radius:1}),s={tick:0,values:[1,2,3,4,5,6,7],phases:Array(7).fill(.2)};
  const result=step(g,s,{clutch:1,phaseCoupling:1});
  // Derive neighbors directly from axial coordinate differences, not graph edges.
  const expected=g.nodes.map((a,i)=>s.values[i]+.04*g.nodes.reduce((sum,b,j)=>{
    const q=b.coord[0]-a.coord[0],r=b.coord[1]-a.coord[1];
    return sum+(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1?s.values[j]-s.values[i]:0);
  },0));
  assert.deepEqual(result.values,expected);
  assert.ok(result.phases.every(x=>Math.abs(x-.24)<1e-12));
});
test('mass conservation and diffusion variance decreases over 100 steps',()=>{
  const g=buildGraph({depth:3}),s=seedState(g),initial=metrics(g,s);let n=s;
  for(let i=0;i<100;i++)n=step(g,n,{clutch:1,crossScale:1,phaseCoupling:1});
  const m=metrics(g,n);assert.ok(Math.abs(m.total-initial.total)<1e-9);assert.ok(m.variance<initial.variance);
  assert.ok(n.values.every(x=>x>=0&&x<=1));assert.ok(m.coherence>=0&&m.coherence<=1+1e-12);
});
test('cross-scale disabled means independently conserved root scalar mass',()=>{
  const g=buildGraph({depth:2}),s=seedState(g),sum=s=>g.nodes.reduce((a,n,i)=>a+(n.level===0?s.values[i]:0),0);
  let n=s;for(let i=0;i<50;i++)n=step(g,n,{crossScale:0});
  assert.ok(Math.abs(sum(n)-sum(s))<1e-10);
});
test('dihedral actions reconstruct exactly and preserve adjacency',()=>{
  for(const topology of ['square','hex']){
    const g=buildGraph({topology,depth:2}),s=seedState(g),order=topology==='hex'?6:4;
    assert.deepEqual(transformState(g,s,order),s);
    for(let k=0;k<order;k++)for(const mirror of [true,false]){
      assert.deepEqual(reconstruct(g,s,k,mirror),s);
      const image=g.nodes.map(n=>g.index.get(n.path.map(c=>transformCoordinate(c,topology,k,mirror).join(',')).join('/')));
      assert.equal(new Set(image).size,g.nodes.length);
      const edges=new Set(g.edges.map(e=>[Math.min(e.a,e.b),Math.max(e.a,e.b),e.kind].join(':')));
      assert.ok(g.edges.every(e=>edges.has([Math.min(image[e.a],image[e.b]),Math.max(image[e.a],image[e.b]),e.kind].join(':'))));
      const options={crossScale:.6,phaseCoupling:.9};
      const a=step(g,transformState(g,s,k,mirror),options),b=transformState(g,step(g,s,options),k,mirror);
      assert.ok(a.values.every((x,i)=>Math.abs(x-b.values[i])<1e-12));
    }
  }
});
test('nine protocols conserve mass and reconstruct exactly',()=>{
  assert.equal(configurations.length,9);
  for(const c of configurations){const r=run(c,{ticks:50});assert.ok(r.massError<1e-9,c.name);assert.ok(r.reconstructionExact,c.name);assert.ok(Number.isFinite(r.ms));}
});
