import { buildGraph, seedState, step, metrics, transformState, reconstruct } from './engine.js';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
export const configurations = [
  {name:'01 Square baseline',topology:'square',depth:1,clutch:.65},
  {name:'02 Hex baseline',topology:'hex',depth:1,clutch:.65},
  {name:'03 Recursive pockets',topology:'hex',depth:2,clutch:.65},
  {name:'04 Rotation',topology:'hex',depth:2,clutch:.65,rotate:1},
  {name:'05 Reflection',topology:'hex',depth:2,clutch:.65,mirror:true},
  {name:'06 Clutch isolation',topology:'hex',depth:2,clutch:.65,isolate:true},
  {name:'07 Cross-scale',topology:'hex',depth:2,clutch:.65,crossScale:.7},
  {name:'08 Phase coupling',topology:'hex',depth:2,clutch:.65,crossScale:.7,phaseCoupling:1},
  {name:'09 Combined',topology:'hex',depth:2,clutch:.65,crossScale:.7,phaseCoupling:1,rotate:1,mirror:true,isolate:true}
];
export function run(config,{ticks=300,seed=369}={}) {
  const graph=buildGraph(config), initial=seedState(graph,seed), options={...config,disabled:config.isolate?[graph.nodes[0].id]:[]};
  let state=initial; const start=performance.now();
  for(let i=0;i<ticks;i++) {
    state=step(graph,state,options);
    if((config.rotate||config.mirror)&&i%30===0) state=transformState(graph,state,config.rotate??0,!!config.mirror);
  }
  // Fixed disabled addresses intentionally break symmetry in the combined configuration.
  const ms=performance.now()-start, m=metrics(graph,state,options);
  const restored=reconstruct(graph,state,1,true);
  return {name:config.name,seed,ticks,nodes:m.nodes,edges:m.edges,ms:+ms.toFixed(3),nodeStepsPerSecond:Math.round(ticks*m.nodes/(ms/1000)),
    massError:Math.abs(m.total-metrics(graph,initial).total),variance:m.variance,coherence:m.coherence,
    reconstructionExact:JSON.stringify(restored)===JSON.stringify(state)};
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  configurations.forEach(c=>run(c,{ticks:30}));
  const trials=configurations.flatMap(config=>[369,370,371].map(seed=>run(config,{seed})));
  console.log(JSON.stringify({protocol:'FF-0.1',node:process.version,platform:process.platform,arch:process.arch,notes:'Different graph sizes and workloads; descriptive measurements only, not speedup evidence.',trials},null,2));
}
