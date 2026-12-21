import {solid,inspectMesh} from './mesh.js';
import {nestedFormation} from './pocket-formation.js';
import {integratePhase} from './phase-lab.js';
import {multimodal} from './multimodal.js';
import {compare} from './equivalence.js';
import {population} from './population.js';
import {makeTrace,route} from './routing.js';
import {restrict} from './pocket-formation.js';
import {digest} from './wire.js';
import {residency} from './residency.js';

export const SYSTEM_CASES=Object.freeze(['whole','noCoupling','noRecursion','shuffledGeometry','missingLens','noResidual','baselineScheduler']);
const q=n=>[String(n),'1'];
export async function wholeSystem(key='whole'){
 if(!SYSTEM_CASES.includes(key))throw new TypeError('UNREGISTERED_ABLATION');
 const seed=369,graph=nestedFormation({topology:'hex',depth:key==='noRecursion'?1:2});
 const mesh=inspectMesh(solid('icosa'));
 // Fix a deterministic two-edge path taken from root incidence, using stable local IDs.
 const path=graph.nodes.filter(x=>x.level===0).slice(0,3),ix=new Map(path.map((n,i)=>[n.index,i]));
 const E=graph.edges.filter(e=>e.kind==='horizontal'&&ix.has(e.a)&&ix.has(e.b)).map(e=>[ix.get(e.a),ix.get(e.b),.6]);
 const phase=integratePhase({phases:[0,.3,.9],omega:[.2,.2,.2],edges:key==='shuffledGeometry'?E.map(([a,b,w])=>[(a+1)%3,(b+1)%3,w]):E,
   dt:.025,steps:24,phaseCoupling:key==='noCoupling'?0:1});
 const obs=multimodal({seed,selected:key==='missingLens'?['visible','range']:['visible','range','thermal','radar','acoustic','imu','magnetic']});
 // Discretize a named synthetic benchmark only, not empirical model fitting.
 const reconstruction=obs.fit.solution?obs.fit.solution.map(Math.round):null;
 const relation=reconstruction?compare('observational',reconstruction.map(q),obs.truth.map(q),{rows:[[q(1),q(0),q(0)],[q(0),q(1),q(0)],[q(0),q(0),q(1)]]}):{status:'UNKNOWN',authority:'NONE'};
 const policy=key==='baselineScheduler'?'local':'coordinator';
 const pop=population({seed,policy,ticks:32,topology:'line'});
 const routes=route(makeTrace({seed,pattern:'burst',ticks:32}),key==='baselineScheduler'?'least-loaded':'damped-pressure');
 const residue=restrict([q(1),q(-2),q(7)]);
 const entry={id:'A',depends:[],residue,sha256:await digest(residue)};
 let pocket;
 if(key==='noResidual'){
  const missing={...entry,residue:{...residue,residual:[]}};
  try{await residency({entries:[missing],requests:['A']});throw Error('REQUIRED_REFUSAL_MISSING');}
  catch(e){if(e.message==='REQUIRED_REFUSAL_MISSING')throw e;pocket={status:'REFUSED',reason:e.message};}
 }else{
  const r=await residency({entries:[entry],requests:['A','A'],hotBudget:4,warmBudget:4});pocket={status:'EXACT',payload:r.out[0].payload,reconstructions:r.reconstructions,hotHits:r.hotHits};
 }
 return {key,seed,classification:'FINITE_SYNTHETIC_ENGINE_INTEGRATION',nodes:graph.nodes.length,phaseEdgeCount:E.length,
  mesh:{vertices:mesh.V,edges:mesh.E,faces:mesh.F,euler:mesh.euler},phase:phase.phase,order:phase.order,
  lens:{status:obs.fit.status,error:obs.truthError,roundedSyntheticFixture:reconstruction},relation,population:pop,routes,pocket,authority:'NONE'};
}
