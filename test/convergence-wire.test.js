import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BOUNDS,canonical,digest,importRecord,parseBounded,validate} from '../src/convergence/wire.js';
const decode=s=>parseBounded(new TextEncoder().encode(s));
const fixture=readFileSync(new URL('../docs/convergence369/wire-golden.json',import.meta.url));
test('R02 byte fixture and stable digest; exact/numerical lanes never mix',async()=>{
 const record=importRecord(fixture,{canonicalOnly:true});
 assert.equal(canonical(record),fixture.toString());
 assert.equal(await digest(record),(await import('node:crypto')).createHash('sha256').update(fixture).digest('hex'));
 assert.throws(()=>validate({...record,payload:['0.1','0.2']}),/RATIONAL/);
 assert.throws(()=>validate({...record,payload:[['2','4'],['1','7']]}),/UNREDUCED/);
 assert.throws(()=>validate({...record,shape:[5]}),/SHAPE/);
 assert.doesNotThrow(()=>validate({...record,lane:'approx',payload:['0.1','1e-9']}));
 for(const x of ['NaN','Infinity','-0','1e999','1e-999'])assert.throws(()=>validate({...record,lane:'approx',payload:[x,'1']}));
});
test('strict input rejects duplicate/escaped keys, UTF-8, depth, huge integer and dangerous fields',()=>{
 for(const s of ['{"x":1,"x":2}','{"x":1,"\\u0078":2}','{"__proto__":1}','{"constructor":1}','{"prototype":1}','[0,]', '[01]', '9007199254740992', '"\\ud800"', '[NaN]'])assert.throws(()=>decode(s),undefined,s);
 assert.throws(()=>decode('['.repeat(20)+'0'+']'.repeat(20)),/STRUCTURE/);
 assert.throws(()=>parseBounded(new Uint8Array(BOUNDS.bytes+1)),/BYTE/);
 assert.throws(()=>canonical(Array.from({length:100},()=> 'x'.repeat(8192))),/BYTE/);
 assert.throws(()=>parseBounded(Uint8Array.of(0xff)));
 assert.throws(()=>parseBounded(new TextEncoder().encode('{"z":1,"a":2}'),{canonicalOnly:true}),/NON_CANONICAL/);
 assert.throws(()=>parseBounded(Uint8Array.from([239,187,191,49])));
});
test('all seven strict contracts accept fixtures; imported action and stale schema are refused',()=>{
 const H='a'.repeat(64),C='b'.repeat(40),check=(kind,body)=>validate({schema:'phiconvergence.'+kind+'.v1',...body});
 const good={
  experiment:{id:'E1',track:'R02',inputSchema:'wire-v1',sourceDigest:H,codeCommit:C,seed:369,units:'unitless',assumptions:[],bounds:{rows:16},expectedTest:'identity',comparator:'scalar',tolerance:'0',budget:50},
  state:importRecord(fixture),
  observation:{lens:'A',sourceDigest:H,lane:'exact',measurement:[['1','2']],noise:'none',frame:'coordinates',uncertainty:'0',scope:'fixture only',units:'unitless',dimensionVector:[0,0,0,0,0,0,0]},
  receipt:{specDigest:H,resultDigest:H,dependencyCommits:[C],sourceCitations:['https://example.invalid/test'],runtimeVersions:['24'],commands:['display only'],exitCode:0,metrics:{rows:16,maxError:'0'},assumptions:[],warnings:[],failures:[],checker:'PASS'},
  peer:{repository:'Owner/Repo',commit:C,license:'MIT',contractVersion:'v1',fixtureHashes:{one:H},mode:'PINNED',replayCommand:'display only'},
  handoff:{report:'Summary only',receiptDigest:H,request:'REVIEW_ONLY',authority:'NONE'},
  rung:{id:'R02',base:C,head:C,diffScope:['src/convergence/wire.js'],status:'LOCAL_PASS',tests:['wire'],checks:[],pr:null,merge:null,blockers:[],rollback:C}
 };
 for(const [kind,body] of Object.entries(good)){
  assert.doesNotThrow(()=>check(kind,body));
  assert.throws(()=>check(kind,{...body,action:'execute'}),/FIELD_COUNT/);
 }
 assert.throws(()=>check('handoff',{...good.handoff,authority:'DISPATCH'}),/INVALID_FIELD/);
 assert.throws(()=>check('rung',{...good.rung,diffScope:['../outside']}),/INVALID_FIELD/);
 assert.throws(()=>check('rung',{...good.rung,status:'MERGED'}),/PR_IDENTITY/);
 assert.throws(()=>validate({...good.handoff,schema:'phiconvergence.handoff.v2'}),/UNKNOWN_SCHEMA/);
});
