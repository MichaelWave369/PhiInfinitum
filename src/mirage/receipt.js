import { LIMITS, run } from './core.js';
const schema='phiinfinitum.mirage.receipt.v1';
export const SOURCE_BASE='0b4b2833ac52ed3b6e034964df648eccc71cfd9a';
export function canonical(x) {
  if(x===null || ['string','boolean','number'].includes(typeof x))return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  if(typeof x!=='object')throw new TypeError('Invalid canonical value');
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
}
export async function sha256(text) {
  const bytes=new TextEncoder().encode(text);
  if(bytes.length>LIMITS.bytes)throw new RangeError('Receipt byte limit');
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function exportReceipt(id,revision,controls) {
  const result=run(id,revision,controls);
  if(!result.verified)throw new Error('Verification refused');
  const payload={schema,sourceBase:SOURCE_BASE,checker:'fixture-coordinate-v1',authority:false,
    limits:LIMITS,controls,fixtureDigest:await sha256(canonical(result.fixture)),
    observations:await Promise.all(result.packets.map(p=>sha256(canonical(p)))),result};
  const text=canonical(payload);
  return {text,digest:await sha256(text)};
}
export async function replayReceipt(text,expected) {
  if(typeof text!=='string'||typeof expected!=='string'||!/^[0-9a-f]{64}$/.test(expected)||new TextEncoder().encode(text).length>LIMITS.bytes)throw new TypeError('Invalid receipt or independent pin');
  if(await sha256(text)!==expected)throw new Error('Digest mismatch');
  const p=JSON.parse(text);
  if(p.schema!==schema||p.authority!==false||p.sourceBase!==SOURCE_BASE)throw new Error('Receipt boundary mismatch');
  const rebuilt=await exportReceipt(p.result.fixture.id,p.result.fixture.revision,p.controls);
  if(rebuilt.text!==text||rebuilt.digest!==expected)throw new Error('Replay mismatch');
  return rebuilt;
}
