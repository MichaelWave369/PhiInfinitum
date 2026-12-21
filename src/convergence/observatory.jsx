import React,{useState} from 'react';
import {solid,inspectMesh} from './mesh.js';
import {signedRecurrence} from './signed-recurrence.js';
import {recurrencePath} from './recurrence-path.js';
import {nestedFormation} from './pocket-formation.js';
import {integratePhase} from './phase-lab.js';
import {eliminateBoundary} from './linear-exact.js';
import {measureGraph,topology} from './graph.js';
import {arithmeticSweep} from './arithmetic-spectrum.js';
import {sourceAsymptotes,surrogate} from './lift.js';
import {multimodal} from './multimodal.js';
import {compare} from './equivalence.js';
import {replayCausal} from './causal.js';
import {discovery} from './discovery.js';
import {population} from './population.js';
import {routingSweep} from './routing.js';
import {residency} from './residency.js';
import {restrict} from './pocket-formation.js';
import {digest} from './wire.js';
import {capabilityMap} from './interop.js';
import './observatory.css';

const stations={
  mesh:['Mesh & adjacency','EXACT INCIDENCE · dimensionless counts'],
  recurrence:['Signed recurrence and paths','EXACT · integer indices / dimensionless coefficients'],
  phase:['Clutch and phase','NUMERICAL MODEL · radians and model time'],
  boundary:['Boundary flux','EXACT FIXTURE · unitless potentials and input loads'],
  spectrum:['Arithmetic spectrum','FINITE TRUNCATED FORMULA · dimensionless, not sensor frequencies'],
  lift:['Lift and saturation','SOURCE ASYMPTOTES and SEPARATE ILLUSTRATIVE SURROGATE · dimensionless'],
  observations:['Multiple observation lenses','SYNTHETIC · calibrated per-channel units, normalized for fitting'],
  equivalence:['Equivalence witness','EXACT OBSERVATIONS · same output can hide different inputs'],
  causal:['Logical time','FINITE SIMULATION · logical ticks, not physical time'],
  population:['Population and discovery','SYNTHETIC · counts, controlled budgets and holdouts'],
  routing:['Routing and congestion','SYNTHETIC · modeled ticks, not wall-clock throughput'],
  memory:['Pocket residency','SYNTHETIC · logical cells / modeled cost, not physical RAM'],
  provenance:['Source and capability map','PINNED REPLAY / LOCAL SYNTHETIC / DEFERRED']
};
const q=x=>[String(x),'1'];
const event=(id,actor,sequence,messages,kind,target,value)=>({id,actor,sequence,messages,action:{kind,target,value}});
async function evaluate(key,{seed,step,shape,engaged}){
  switch(key){
    case 'mesh':{const m=solid(shape);return {geometry:inspectMesh(m),incidence:m,graph:measureGraph(topology('radial',16)),nestedNodes:nestedFormation().nodes.length};}
    case 'recurrence':return {scalar:signedRecurrence(step-8),tensor:recurrencePath('XY'.repeat(step+1)),ordered:recurrencePath('XY',{mode:'shared',inputs:[[1n,2n]]})};
    case 'phase':return integratePhase({phases:[.1,.2,.7],omega:[.2,.2,.2],edges:[[0,1,.9],[1,2,.7]],phaseCoupling:engaged?1:0,steps:step*10});
    case 'boundary':return eliminateBoundary([[2,-1,0],[-1,2,-1],[0,-1,2]].map(r=>r.map(q)),[q(0),q(0),q(4)],[0,2]);
    case 'spectrum':return arithmeticSweep();
    case 'lift':return {source:sourceAsymptotes(2,1),empirical:'BLOCKED_SOURCE',finiteSourceCurve:'NOT_IMPLEMENTED',surrogate:[0,.2,1,2,10,100].map(velocity=>({velocity,...surrogate(velocity)}))};
    case 'observations':return multimodal({seed,selected:engaged?['visible','range','thermal','radar','acoustic','imu','magnetic']:['visible','range']});
    case 'equivalence':return compare('observational',[q(1),q(0)],[q(1),q(2)],{rows:[[q(1),q(0)]]});
    case 'causal':{const e=[event('a','first',1,[],'set','x',4),event('b','other',1,[],'add','x',2)];
       return {ascending: replayCausal(e),descending:replayCausal(e,{tie:'descending'})};}
    case 'population':return {local:population({seed,ticks:24}),coordinator:population({seed,ticks:24,policy:'coordinator'}),discovery:discovery({seed,budget:8})};
    case 'routing':return routingSweep();
    case 'memory':{
      const entries=await Promise.all([['A',[],[1,2]],['B',['A'],[8,9,10]],['C',['A'],[4,5,6,7]]].map(async ([id,depends,x])=>{
        const residue=restrict(x.map(q));return {id,depends,residue,sha256:await digest(residue)};
      }));
      return Promise.all(['lru','lfu','dependency'].map(policy=>residency({entries,requests:['A','B','A','C','B','C','A'],hotBudget:4,warmBudget:4,policy})));
    }
    case 'provenance':return capabilityMap;
    default:throw Error('Unknown local station');
  }
}
function Mesh({incidence}){
  const {faces,vertices}=incidence, edges=new Map(),p=Array.from({length:vertices},(_,i)=>[160+119*Math.cos(i*2*Math.PI/vertices),130+106*Math.sin(i*2*Math.PI/vertices)]);
  for(const f of faces)f.forEach((a,i)=>{const b=f[(i+1)%f.length];edges.set(a<b?a+':'+b:b+':'+a,[a,b]);});
  return <svg viewBox="0 0 320 260" role="img" aria-label={vertices+' vertices in schematic incidence layout, not metric coordinates'}>
    {[...edges.values()].map(([a,b])=><line key={a+':'+b} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]}/>)}
    {p.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={4}/>)}
  </svg>;
}
function Plot({report}){
 if(report.incidence)return <Mesh incidence={report.incidence}/>;
 const values=report.groups?.map(g=>g.mae)??report.surrogate?.map(g=>g.value);
 if(!values)return null;
 const max=Math.max(...values,1);
 const labels=report.groups?.map(g=>String(g.n))??report.surrogate.map(g=>String(g.velocity));
 return <svg viewBox="0 0 320 140" role="img" aria-label={report.groups?'Mean absolute arithmetic residuals by zero-pair count':'Illustrative dimensionless surrogate, not a measured force'}>
   {values.map((v,i)=><g key={i}><rect x={20+i*48} y={108-90*v/max} width="26" height={90*v/max}/><text x={20+i*48} y="125">{labels[i]}</text></g>)}
 </svg>;
}
const defaults={seed:369,step:0,shape:'cube',engaged:true};
export function ConvergenceObservatory(){
 const [station,setStation]=useState('mesh'),[controls,setControls]=useState(defaults),[run,setRun]=useState(null),[status,setStatus]=useState('Ready to run one local fixture.'),[busy,setBusy]=useState(false);
 const set=(key,val)=>{setControls(c=>({...c,[key]:val}));setRun(null);setStatus('Controls changed. Run to generate new evidence.');};
 const execute=async (next=controls,key=station)=>{
  setBusy(true);setRun(null);
  try {const outcome=await evaluate(key,next);setRun({schema:'phiconvergence.observatory-result.v1',station:key,controls:next,data:outcome,authority:'NONE'});
    setStatus('Local fixture complete.');}
  catch(e){setStatus('Refused: '+String(e?.message??e));}
  finally{setBusy(false);}
 };
 const exportRun=()=>{
  if(!run)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(run,null,2)+'\n'],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='phiconvergence-'+run.station+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),0);
 };
 return <section id="convergence369" className="panel convergence369" aria-labelledby="convergence-title">
   <div className="eyebrow">ΦCONVERGENCE369 · LOCAL RESEARCH</div>
   <h2 id="convergence-title">Recursive Observatory</h2>
   <p>Run a bounded station. Read the reported scope before comparing outcomes. No station has dispatch or release authority.</p>
   <fieldset disabled={busy} className="convergence-controls"><legend>Observatory controls</legend>
    <label>Research station<select value={station} onChange={e=>{setStation(e.target.value);setRun(null);setStatus('Station selected. Run to generate evidence.');}}>{Object.entries(stations).map(([k,v])=><option value={k} key={k}>{v[0]}</option>)}</select></label>
    <label>Observatory seed<input type="number" min="0" max="4294967295" value={controls.seed} onChange={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=0&&n<=4294967295)set('seed',n);}}/></label>
    {station==='mesh'&&<label>Incidence solid<select value={controls.shape} onChange={e=>set('shape',e.target.value)}>{['tetra','cube','octa','icosa','dodeca','pentakis','hexakis'].map(s=><option key={s}>{s}</option>)}</select></label>}
    {(station==='phase'||station==='observations')&&<label><input type="checkbox" checked={controls.engaged} onChange={e=>set('engaged',e.target.checked)}/>{station==='phase'?'Engage model clutch':'Enable all sensor lenses'}</label>}
    <div className="convergence-actions"><button onClick={()=>execute()}>Compute station fixture</button>
      <button disabled={controls.step===16||!['phase','recurrence'].includes(station)} onClick={()=>{const next={...controls,step:controls.step+1};setControls(next);execute(next);}}>Advance experiment</button>
      <button onClick={()=>{setStation('mesh');setControls(defaults);setRun(null);setStatus('Reset to initial controls.');}}>Reset observatory</button>
      <button disabled={!run} onClick={exportRun}>Export station evidence</button></div>
   </fieldset>
   <p className="convergence-scope">{stations[station][1]}</p>
   <p role={status.startsWith('Refused:')?'alert':'status'}>{status}</p>
   {run&&<><Plot report={run.data}/><details open><summary>Computed numerical or exact result</summary><pre data-testid="convergence-result" tabIndex={0}>{JSON.stringify(run.data,null,2)}</pre></details></>}
 </section>;
}
