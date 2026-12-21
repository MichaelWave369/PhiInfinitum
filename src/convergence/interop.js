import {digest,validate,canonical,importRecord} from './wire.js';
export const capabilityMap=Object.freeze([
 ['Altermath','9506ff78dec6e14b5006039b87cc34aba33d0bc9','MIT','PINNED_REPLAY','ABL R0 positive and refusal deck'],
 ['Fibfinity369','32f34994b5d45f6fdb311466b1225ae5ca7e985e','MIT','PINNED_REPLAY','signed integer pairs via independent doubling'],
 ['PhiEquivalence','8338efa3d6038270ba6f55242c50ade14d51ce68','MIT','PINNED_REPLAY','real exact-value PEC and forged-subject refusal'],
 ['PhiLemma','548a55cd24540b4b7741bd5e245c0e9b9923367d','MIT','PINNED_REPLAY','valid rational proof and independently replayed refutation'],
 ['XiPhiOmega','6d9266b4d19ee69639f89c497e0ff741f84eeaf3','MIT','PINNED_REPLAY','373 XPO2 byte vectors; not a live or JSON bridge'],
 ['PhiPopulation','2b27a0b09861c78512fabc4740603684510c62a1',null,'LOCAL_SYNTHETIC','no peer API reached'],
 ['PhiLibertas','5eb1acdd885867cf2f6481e36170bfe4fde964ba',null,'LOCAL_SYNTHETIC','no peer API reached'],
 ['PhiEmergence','4ddb8e1ad1890b973a5309862b8588abc133c381',null,'LOCAL_SYNTHETIC','no peer API reached'],
 ['PhiMemory9','a5fad3c4c4e6e5c0f6225741daffbb1d91f8c13b',null,'LOCAL_SYNTHETIC','logical bounded residency only'],
 ['PhiGenesis','0ea4c24a3b0961fccf7d38cf2d8445e24df391bc',null,'LOCAL_SYNTHETIC','bounded local search, no oracle equivalence'],
 ['NBGPocketMesh',null,null,'DEFERRED','no live sparse routing'],
 ['PhiStream',null,null,'DEFERRED','no stream or model dispatch'],
 ['PhiField',null,null,'LINK_PROPOSAL_ONLY','no public write'],
 ['PhiLinux',null,null,'DEFERRED','no environment requested'],
 ['SuperPhiVessel',null,null,'REVIEW_EXPORT_ONLY','no connector, token or network'],
 ['PhiMadaPrime',null,null,'REVIEW_EXPORT_ONLY','no connector, token or network']
].map(([repo,pin,license,state,scope])=>Object.freeze({repo,pin,license,state,scope})));

const reviews=Object.freeze({
 formation:'Formation model: review the computational state and invariants.',
 boundary:'Boundary model: review availability flags and exact residuals.',
 lift:'Lift model: distinguish source limits from empirical replication.',
 system:'Whole-system fixture: review comparator, missing data and ablations.'
});
export async function exportReview(key,receiptDigest){
 if(typeof key!=='string'||!Object.hasOwn(reviews,key))throw new TypeError('REDACTED_REVIEW_KIND');
 const value=validate({schema:'phiconvergence.handoff.v1',report:reviews[key],receiptDigest,request:'REVIEW_ONLY',authority:'NONE'});
 return {payload:canonical(value),digest:await digest(value)};
}
export async function importReview(bytes,pin){
 const r=importRecord(bytes,{canonicalOnly:true});
 if(r.schema!=='phiconvergence.handoff.v1'||!Object.values(reviews).includes(r.report)||typeof pin!=='string'||await digest(r)!==pin)throw new TypeError('REVIEW_SCOPE_OR_CUSTODY');
 return r;
}
