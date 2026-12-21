import {si} from './dimensions.js';
const valid=(x,cap)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=cap;
const kB=1.380649e-23, e=1.602176634e-19;
export function liftScale({epsilon,kelvin,screeningMeters,radiusMeters,gapMeters,velocity,ionDiffusion}){
 const vals=[epsilon,kelvin,screeningMeters,radiusMeters,gapMeters,ionDiffusion];
 if(vals.some(x=>!valid(x,1e4)||x<=0)||!valid(velocity,100))throw new RangeError('LIFT_INPUT');
 const screenRatio=screeningMeters/gapMeters,curvatureRatio=gapMeters/radiusMeters;
 // Exploratory, order-of-magnitude window; not a replacement for paper applicability.
 const forceScale=epsilon*(kB*kelvin/e)**2*screenRatio**2/curvatureRatio;
 const pe=velocity*Math.sqrt(radiusMeters*gapMeters)/ionDiffusion;
 if(!valid(forceScale,1e4)||forceScale<=0||!valid(pe,1e9))throw new RangeError('LIFT_RANGE');
 return {forceScaleN:forceScale,pe,screenRatio,curvatureRatio,window:screenRatio<=.1&&curvatureRatio<=.1?'ILLUSTRATIVE_ASYMPTOTIC_WINDOW':'OUTSIDE_ILLUSTRATIVE_WINDOW',sourceConstantProvenance:si.source};
}
export function sourceAsymptotes(alphaParticle,alphaWall){
 if(!valid(alphaParticle,20)||!valid(alphaWall,20))throw new RangeError('ALPHA_BOUND');
 const a=alphaParticle,b=alphaWall,s=a+b, l=Math.log(3);
 const small=(k)=>s/2*(6*Math.PI/25*s+k*(a-b));
 return {smallPeSquaredCoefficient:small(.49),priorSmallPeCoefficient:small(6.26),
  largePeCoefficient:Math.PI*s*((52-45*l)*b+((64-45*l)/2)*a),
  source:'Zhang et al. arXiv:2602.12832v2 (9),(10)',classification:'SOURCE_LIMITS_ONLY_NO_INTERPOLATION'};
}
export function surrogate(velocity, halfVelocity=1){
 if(!valid(velocity,1e9)||!valid(halfVelocity,1e9)||halfVelocity<=0||halfVelocity<1e-9)throw new RangeError('SURROGATE_BOUND');
 const y=velocity/halfVelocity,z=y*y;
 return {value:z/(1+z),classification:'ILLUSTRATIVE_SURROGATE_NOT_SOURCE'};
}
