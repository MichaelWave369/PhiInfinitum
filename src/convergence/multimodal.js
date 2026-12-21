import {leastSquares} from './fusion.js';
const LENSES=Object.freeze([
 ['visible','relative-intensity',[1,1,0],[0,0,0,0,0,0,0],.03,2],
 ['range','m',[1,0,0],[1,0,0,0,0,0,0],.01,3],
 ['thermal','K',[0,1,0],[0,0,0,0,1,0,0],.08,4],
 ['radar','m/s',[0,0,1],[1,0,-1,0,0,0,0],.02,6],
 ['acoustic','Pa',[1,0,1],[-1,1,-2,0,0,0,0],.05,7],
 ['imu','m/s^2',[1,-1,1],[1,0,-2,0,0,0,0],.04,8],
 ['magnetic','T',[0,1,1],[0,1,-2,-1,0,0,0],.09,9]
].map(([id,units,row,dimensionVector,noiseScale,scale])=>Object.freeze({id,units,row:Object.freeze(row),dimensionVector:Object.freeze(dimensionVector),noiseScale,scale})));
const truth=Object.freeze([2,-1,3]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const IDS=LENSES.map(x=>x.id);
export function multimodal({seed=369,selected=IDS,noise=true}={}){
 if(!Number.isSafeInteger(seed)||seed<0||seed>2**32-1||typeof noise!=='boolean'||!Array.isArray(selected)||
   !selected.length||selected.length>IDS.length||new Set(selected).size!==selected.length||!Array.from(selected).every(k=>IDS.includes(k)))throw new TypeError('MODALITY_OR_SEED');
 let rng=seed;
 const samples=LENSES.map(l=>{
  rng=(Math.imul(rng,1664525)+1013904223)>>>0;
  const normalizedTruth=dot(l.row,truth), normalizedObservation=normalizedTruth+(noise?l.noiseScale*(2*rng/2**32-1):0);
  return {...l,syntheticMeasurement:l.scale*normalizedObservation};
 });
 const view=samples.filter(l=>selected.includes(l.id));
 // Divide by known calibration scale and declared noise bound before joint solve, not raw cross-unit addition.
 const r=leastSquares(view.map(l=>l.row.map(x=>x/l.noiseScale)),
   view.map(l=>l.syntheticMeasurement/(l.scale*l.noiseScale)),{holdout:{row:[1,0,-1],value:-1}});
 const error=r.solution?Math.hypot(...r.solution.map((x,i)=>x-truth[i])):null;
 return {classification:'SYNTHETIC_SENSOR_FIXTURE',seed,truth,samples:view,missing:IDS.filter(x=>!selected.includes(x)),
   fit:r,truthError:error,single:samples.map(l=>({id:l.id,result:leastSquares([l.row],[l.syntheticMeasurement/l.scale]).status}))};
}
