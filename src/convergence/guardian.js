// A pure modeling function. All output is inert. There is deliberately no execution API.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(x);
const strict=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const no=reason=>({eligible:false,reason,authority:'NONE'});
export function assessSimulation({claim,witness,permission,conversation=[],used=[],tick}){
 if(!Number.isInteger(tick)||tick<0||tick>1000000||!strict(claim,['id','from','to','kind'])||
  ![claim.id,claim.from,claim.to].every(id)||claim.from===claim.to||claim.kind!=='synthetic-result'||
  !Array.isArray(used)||used.length>256||!Array.from(used).every(id)||!Array.isArray(conversation)||conversation.length>16||
  !Array.from(conversation).every(x=>strict(x,['actor','stance'])&&id(x.actor)&&['consent','dissent','abstain'].includes(x.stance))||
  new Set(conversation.map(x=>x.actor)).size!==conversation.length)return no('MALFORMED_OR_AMBIGUOUS');
 if(used.includes(claim.id))return no('REPLAY');
 if(!strict(permission,['id','from','to','kind','expires','revoked'])||
    ['id','from','to','kind'].some(k=>permission[k]!==claim[k])||!Number.isInteger(permission.expires)||permission.expires<tick||
    permission.revoked!==false)return no('NO_SCOPED_SYNTHETIC_PERMISSION');
 if(conversation.some(x=>x.stance==='dissent'||x.stance==='abstain')||
   ![claim.from,claim.to].every(actor=>conversation.some(x=>x.actor===actor&&x.stance==='consent')))return no('INDEPENDENT_CHOICE_MISSING');
 if(!strict(witness,['id','reviewer','outcome'])||witness.id!==claim.id||!id(witness.reviewer)||
   [claim.from,claim.to].includes(witness.reviewer)||witness.outcome!=='SUPPORTED')return no('NO_INDEPENDENT_WITNESS');
 return {eligible:true,reason:'MOCK_POLICY_ONLY',authority:'NONE'};
}
