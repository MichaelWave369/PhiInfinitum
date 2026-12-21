import {validate,canonical,digest,importRecord} from './wire.js';
import {eliminateBoundary} from './linear-exact.js';
const pin=/^[a-f0-9]{64}$/;
export async function boundaryEnvelope({nonsecretMatrix,rhs,boundary,sourceDigest}){
 if(typeof sourceDigest!=='string'||!pin.test(sourceDigest))throw new TypeError('SOURCE_PIN');
 const result=eliminateBoundary(nonsecretMatrix,rhs,boundary);
 if(!result.x||result.status!=='unique')return {status:'NO_UNIQUE_TRANSFER',reason:result.status,authority:'NONE'};
 const payload=result.boundary.map(i=>result.x[i]);
 const value=validate({schema:'phiconvergence.state.v1',domain:'Q',lane:'exact',frame:'syntheticBoundary',scale:'1',
  shape:[payload.length],payload,provenance:sourceDigest,units:'unitless',dimensionVector:[0,0,0,0,0,0,0]});
 return {status:'REVIEW_ONLY',encoding:canonical(value),digest:await digest(value),authority:'NONE'};
}
export async function acceptBoundary(bytes,expected){
 if(typeof expected!=='string'||!pin.test(expected))throw new TypeError('DETACHED_PIN_REQUIRED');
 const state=importRecord(bytes,{canonicalOnly:true});
 if(state.schema!=='phiconvergence.state.v1'||state.frame!=='syntheticBoundary'||state.lane!=='exact'||state.domain!=='Q'||
  state.units!=='unitless'||state.scale!=='1'||state.shape.length!==1||state.dimensionVector.some(d=>d!==0)||await digest(state)!==expected)throw new TypeError('BOUNDARY_CUSTODY_OR_SCHEMA');
 return {state,authority:'NONE'};
}
