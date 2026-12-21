import {open,readFile,rename,lstat,unlink,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {canonical,digest,parseBounded,BOUNDS} from './wire.js';
const name=/^[A-Za-z][A-Za-z0-9_-]{0,48}$/;
async function root(dir){
 await mkdir(dir,{recursive:true,mode:0o700});
 const stat=await lstat(dir);
 if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('CHECKPOINT_ROOT');
}
async function current(file){
 try{
  const stat=await lstat(file);
  if(!stat.isFile()||stat.isSymbolicLink()||stat.size>BOUNDS.bytes)throw new Error('CHECKPOINT_ENTRY');
  const stored=parseBounded(await readFile(file),{canonicalOnly:true});
  if(stored.schema!=='phiconvergence.checkpoint.v1'||Object.keys(stored).length!==3||
    typeof stored.pin!=='string'||stored.pin!==await digest(stored.body))throw new Error('CHECKPOINT_DRIFT');
  return stored;
 }catch(e){if(e.code==='ENOENT')return null;throw e;}
}
function safe(dir,key){if(typeof dir!=='string'||!dir||typeof key!=='string'||!name.test(key))throw new TypeError('CHECKPOINT_KEY');}
export async function readCheckpoint(dir,key){
 safe(dir,key);await root(dir);
 return current(join(dir,key+'.json'));
}
export async function writeCheckpoint(dir,key,body,{expected,injectBeforeReplace=false}={}){
 safe(dir,key);await root(dir);
 if(expected!==null&&(typeof expected!=='string'||!/^[a-f0-9]{64}$/.test(expected)))throw new TypeError('EXPECTED_PIN');
 const target=join(dir,key+'.json'),lock=join(dir,key+'.lock'),tmp=join(dir,key+'.'+randomUUID()+'.tmp');
 const guard=await open(lock,'wx',0o600); // A surviving lock after a hard crash requires operator reconciliation.
 let handle;
 try{
  const prior=await current(target);
  if((prior?.pin??null)!==expected)throw new Error('STALE_CHECKPOINT');
  const row={schema:'phiconvergence.checkpoint.v1',body,pin:await digest(body)};
  handle=await open(tmp,'wx',0o600);
  await handle.writeFile(canonical(row),'utf8');await handle.sync();await handle.close();handle=null;
  if(injectBeforeReplace)throw new Error('SYNTHETIC_INTERRUPT');
  await rename(tmp,target);
  return row.pin;
 }finally{
  if(handle)await handle.close();
  await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e;});
  await guard.close();await unlink(lock);
 }
}
