// Deliberately narrow canonical JSON profile: strings, booleans, null, safe integers,
// arrays and ASCII-keyed objects. Measured decimals have an explicit string lane.
export const BOUNDS=Object.freeze({bytes:262144,depth:18,items:20000});
const encoder=new TextEncoder();
const KEY=/^[A-Za-z][A-Za-z0-9_-]{0,63}$/;
const FORBIDDEN=new Set(['constructor','prototype','__proto__']);
const safeKey=k=>KEY.test(k)&&!FORBIDDEN.has(k);
const fail=code=>{throw new TypeError(code);};
const unicode=s=>{if(!s.isWellFormed())fail('INVALID_UNICODE'); return s;};
export function canonical(value){
 let count=0, byteCount=0;
 const budget=(text)=>{byteCount+=encoder.encode(text).length;if(byteCount>BOUNDS.bytes)fail('BYTE_LIMIT');return text;};
 const go=(x,depth)=>{
  if(depth>BOUNDS.depth||++count>BOUNDS.items)fail('STRUCTURE_LIMIT');
  if(x===null||typeof x==='boolean')return budget(JSON.stringify(x));
  if(typeof x==='string'){
   if(x.length>BOUNDS.bytes)fail('BYTE_LIMIT');
   return budget(JSON.stringify(unicode(x)));
  }
  if(typeof x==='number'){
   if(!Number.isSafeInteger(x)||Object.is(x,-0))fail('INTEGER_REQUIRED');
   return budget(String(x));
  }
  if(Array.isArray(x)){
   if(x.length>BOUNDS.items||Object.keys(x).length!==x.length)fail('ARRAY_SHAPE');
   budget('['+','.repeat(Math.max(0,x.length-1))+']');
   return '['+Array.from(x,y=>go(y,depth+1)).join(',')+']';
  }
  if(x&&typeof x==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(x))){
   const keys=Object.keys(x).sort();
   if(keys.length>BOUNDS.items||keys.some(k=>!safeKey(k)))fail('UNSAFE_FIELD');
   budget('{'+','.repeat(Math.max(0,keys.length-1))+'}');
   return '{'+keys.map(k=>budget(JSON.stringify(k)+':')+go(x[k],depth+1)).join(',')+'}';
  }
  return fail('UNSUPPORTED_VALUE');
 };
 return go(value,0);
}

export function parseBounded(bytes,{canonicalOnly=false}={}){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength>BOUNDS.bytes)fail('BYTE_LIMIT');
 const t=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
 let at=0, count=0;
 const ws=()=>{while(/[ \t\r\n]/.test(t[at]??''))at++;};
 const str=()=>{
  const start=at++;
  while(at<t.length){
   if(t[at]==='"'){at++;return unicode(JSON.parse(t.slice(start,at)));}
   if(t[at]==='\\')at++;
   at++;
  }
  return fail('UNTERMINATED_STRING');
 };
 function parse(depth){
  ws();
  if(depth>BOUNDS.depth||++count>BOUNDS.items)fail('STRUCTURE_LIMIT');
  const ch=t[at];
  if(ch==='"')return str();
  if(ch==='['||ch==='{'){
   const list=ch==='['; const result=list?[]:Object.create(null); const end=list?']':'}';
   at++;ws();if(t[at]===end){at++;return result;}
   while(at<t.length){
    ws();
    if(list)result.push(parse(depth+1));
    else {
     if(t[at]!=='"')fail('FIELD_EXPECTED');const k=str();
     if(!safeKey(k))fail('UNSAFE_FIELD');
     if(Object.hasOwn(result,k))fail('DUPLICATE_FIELD');
     ws();if(t[at++]!==':')fail('COLON_EXPECTED');result[k]=parse(depth+1);
    }
    ws(); const sep=t[at++]; if(sep===end)return result;if(sep!==',')fail('DELIMITER_EXPECTED');
   }
   return fail('UNTERMINATED_CONTAINER');
  }
  for(const [token,value] of [['true',true],['false',false],['null',null]]){
   if(t.startsWith(token,at)){at+=token.length;return value;}
  }
  const start=at;
  if(t[at]==='-')at++;
  while(/[0-9]/.test(t[at]??'')){at++;if(at-start>17)fail('INTEGER_REQUIRED');}
  const token=t.slice(start,at);
  if(!/^(0|-?[1-9][0-9]{0,15})$/.test(token)||!Number.isSafeInteger(Number(token)))fail('INTEGER_REQUIRED');
  return Number(token);
 }
 const out=parse(0);ws();
 if(at!==t.length)fail('TRAILING_INPUT');
 if(canonicalOnly&&canonical(out)!==t)fail('NON_CANONICAL');
 return out;
}
export async function digest(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(canonical(value)))),
  b=>b.toString(16).padStart(2,'0')).join('');
}
const exactInt=(s,positive=false)=>{
 if(typeof s!=='string'||s.length>80||!(positive?/^[1-9][0-9]*$/:/^(0|-?[1-9][0-9]*)$/).test(s))fail('RATIONAL_INTEGER');
 return BigInt(s);
};
const gcd=(a,b)=>{if(a<0n)a=-a;while(b)[a,b]=[b,a%b];return a;};
export function fraction(x){
 if(!Array.isArray(x)||x.length!==2)fail('RATIONAL_PAIR');
 const n=exactInt(x[0]),d=exactInt(x[1],true);
 if(gcd(n,d)!==1n)fail('UNREDUCED_RATIONAL');
 return x;
}
const re=(x,r)=>typeof x==='string'&&r.test(x);
const id=x=>re(x,/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/);
const sha=x=>re(x,/^[a-f0-9]{64}$/);
const commit=x=>re(x,/^[a-f0-9]{40}$/);
const txt=x=>typeof x==='string'&&x.length>0&&x.length<=384&&x.isWellFormed();
const int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
const arr=(x,f,max=128)=>Array.isArray(x)&&x.length<=max&&Array.from(x).every(f);
const one=(x,...xs)=>xs.includes(x);
const shape=x=>arr(x,k=>int(k,1,128),4)&&x.length&&x.reduce((a,b)=>a*b,1)<=512;
const vec=x=>Array.isArray(x)&&x.length===7&&Array.from(x).every(i=>int(i,-24,24));
const num=x=>re(x,/^-?(?:0|[1-9][0-9]{0,14})(?:\.[0-9]{1,16})?(?:e[+-]?[0-9]{1,3})?$/)&&x.length<=40&&Number.isFinite(Number(x))&&(Number(x)!==0||/^0(?:\.0+)?(?:e[+-]?\d+)?$/.test(x));
const mapOf=(x,f)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length<=64&&Object.entries(x).every(([k,v])=>id(k)&&f(v));
const hashMap=x=>mapOf(x,sha);
const https=x=>{
 if(!txt(x)||!x.startsWith('https://'))return false;
 try {const u=new URL(x);return !!u.hostname&&!u.username&&!u.password;}catch{return false;}
};
const lane=(x,field)=>x.lane==='exact'?arr(x[field],a=>!!fraction(a),512):arr(x[field],num,512);
const safePath=x=>txt(x)&&x.split('/').every(seg=>id(seg)&&seg!=='.'&&seg!=='..');
const fields={
 experiment:{id,track:id,inputSchema:id,sourceDigest:sha,codeCommit:commit,seed:x=>int(x,0,4294967295),units:id,
  assumptions:x=>arr(x,txt,32),bounds:x=>mapOf(x,n=>int(n,1,1000000000)),expectedTest:id,comparator:id,tolerance:x=>num(x)&&Number(x)>=0,budget:x=>int(x,1,1000000)},
 state:{domain:id,lane:x=>one(x,'exact','approx'),frame:id,scale:x=>num(x)&&Number(x)>0,shape,payload:()=>true,
  provenance:sha,units:id,dimensionVector:vec},
 observation:{lens:id,sourceDigest:sha,lane:x=>one(x,'exact','approx'),measurement:()=>true,noise:id,frame:id,
  uncertainty:x=>num(x)&&Number(x)>=0,scope:txt,units:id,dimensionVector:vec},
 receipt:{specDigest:sha,resultDigest:sha,dependencyCommits:x=>arr(x,commit,64),sourceCitations:x=>arr(x,https,64),
  runtimeVersions:x=>arr(x,txt,20),commands:x=>arr(x,txt,20),exitCode:x=>int(x,0,255),metrics:x=>mapOf(x,n=>num(n)||Number.isSafeInteger(n)),
  assumptions:x=>arr(x,txt,32),warnings:x=>arr(x,txt,64),failures:x=>arr(x,txt,64),checker:x=>one(x,'PASS','FAIL','NOT_RUN','BLOCKED')},
 peer:{repository:x=>re(x,/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/)&&x.length<=160,commit,license:id,contractVersion:id,
  fixtureHashes:hashMap,mode:x=>one(x,'PINNED','MISSING','LOCAL_SYNTHETIC'),replayCommand:txt},
 handoff:{report:txt,receiptDigest:sha,request:x=>x==='REVIEW_ONLY',authority:x=>x==='NONE'},
 rung:{id:x=>re(x,/^R(?:[0-2][0-9]|3[0-6])$/),base:commit,head:x=>x===null||commit(x),diffScope:x=>arr(x,safePath),
  status:x=>one(x,'PLANNED','RUNNING','LOCAL_PASS','FAILED','BLOCKED','PR_OPEN','CI_PASS','MERGED','REPLAYED','OFFLINE_CANDIDATE'),
  tests:x=>arr(x,id),checks:x=>arr(x,id),pr:x=>x===null||re(x,/^https:\/\/github\.com\/MichaelWave369\/PhiInfinitum\/pull\/[1-9][0-9]*$/),
  merge:x=>x===null||commit(x),blockers:x=>arr(x,txt),rollback:commit}
};
export function validate(value){
 canonical(value);
 if(!value||typeof value!=='object'||Array.isArray(value)||typeof value.schema!=='string')fail('SCHEMA_REQUIRED');
 const match=/^phiconvergence\.([a-z]+)\.v1$/.exec(value.schema);
 if(!match||!Object.hasOwn(fields,match[1]))fail('UNKNOWN_SCHEMA');
 const kind=match[1], rules=fields[kind];
 if(Object.keys(value).length!==1+Object.keys(rules).length)fail('FIELD_COUNT');
 for(const [key,check] of Object.entries(rules))if(!Object.hasOwn(value,key)||!check(value[key]))fail('INVALID_FIELD:'+key);
 if(kind==='state'&&(!lane(value,'payload')||value.payload.length!==value.shape.reduce((a,b)=>a*b,1)))fail('PAYLOAD_SHAPE_OR_LANE');
 if(kind==='observation'&&(!lane(value,'measurement')||!value.measurement.length))fail('MEASUREMENT_LANE');
 if(kind==='rung'&&['PR_OPEN','CI_PASS','MERGED','REPLAYED'].includes(value.status)&&(!value.head||!value.pr))fail('PR_IDENTITY_REQUIRED');
 if(kind==='rung'&&(['MERGED','REPLAYED'].includes(value.status)!==!!value.merge))fail('MERGE_IDENTITY_MISMATCH');
 return value;
}
export function importRecord(bytes,options){return validate(parseBounded(bytes,options));}
