import test from 'node:test';
import assert from 'node:assert/strict';
import { reflect,mirrorMatrix,composeMirrors,fixture,observe,fuse,verify,solve,run,pocketView,rational } from '../src/mirage/core.js';
import { exportReceipt,replayReceipt,sha256,canonical } from '../src/mirage/receipt.js';
const controls=(a=2,b=2)=>({A:{enabled:true,budget:a},B:{enabled:true,budget:b}});
test('affine reflection exact involution and norm examples',()=>{
  assert.deepEqual(reflect(['3','2'],['1','0'],'1'),['-1','2']);
  for(const normal of [['1','0'],['0','1'],['2','3'],['-3','7']])for(const point of [['3','2'],['-5/7','3/4'],['0','0']]){
    assert.deepEqual(reflect(reflect(point,normal,'1/3'),normal,'1/3'),point);
  }
  assert.deepEqual(composeMirrors(mirrorMatrix(['1','0']),mirrorMatrix(['0','1'])),[['-1','0','0'],['0','-1','0'],['0','0','1']]);
  assert.throws(()=>reflect(['1','2'],['0','0']));
  assert.throws(()=>rational('2/2'));
});
test('triad unique, twin ambiguous, conflict inconsistent, temporal pair',()=>{
  const a=run('triad',0,controls());assert.equal(a.result.status,'unique');assert.deepEqual(a.result.solution,['2','3','5']);assert.equal(a.verified,true);
  const b=run('twin',0,controls());assert.equal(b.result.status,'ambiguous');assert.deepEqual(b.result.basis,[['0','0','1']]);assert.equal(b.verified,true);
  const c=run('conflict',0,controls());assert.equal(c.result.status,'inconsistent');assert.equal(c.packets[1].rows[0].fault,true);assert.equal(c.verified,true);
  const d=run('time',0,controls());assert.deepEqual(d.result.solution,['2','3']);assert.equal(d.verified,true);
});
test('all bounded masks preserve immutable fixture and check independent coordinate oracle',()=>{
  for(const id of ['triad','twin','conflict','time'])for(let a=0;a<3;a++)for(let b=0;b<3;b++){
    const x=run(id,12,controls(a,b));assert.ok(x.verified);assert.deepEqual(x.fixture,fixture(id,12));assert.ok(Object.isFrozen(x.fixture.state));
  }
});
test('general rational rows, duplicate rows, and empty observations',()=>{
  assert.deepEqual(solve(2,[{coefficients:['1/2','1'],value:'2'},{coefficients:['1','-1'],value:'1'}]).solution,['2','1']);
  assert.equal(solve(2,[]).nullity,2);
  assert.equal(solve(2,[{coefficients:['1','0'],value:'7'},{coefficients:['1','0'],value:'7'}]).rank,1);
  assert.throws(()=>solve(17,[]));assert.throws(()=>solve(2,Array(33).fill({coefficients:['1','0'],value:'0'})));
});
test('stale, forged, unauthorized controls and false result rejected',()=>{
  const f=fixture('triad',1), old=observe(fixture('triad',0),'A',2), b=observe(f,'B',2);
  assert.throws(()=>fuse(f,[old,b]));
  const a=observe(f,'A',2);const result=fuse(f,[a,b]);
  assert.equal(verify(f,[a,b],{...result,solution:['2','3','9']}),false);
  assert.throws(()=>run('triad',0,{...controls(),authority:true}));
  assert.throws(()=>fuse(f,[{...a,rows:[{...a.rows[0],value:'9'},a.rows[1]]},b]));
});
test('pocket impulse path is exact; no mutation or false compression',()=>{
  assert.equal(String(pocketView([]).common),'1');assert.equal(String(pocketView([8,8,8]).common),'729');
  assert.equal(pocketView([8,8,8]).receipt.recordsRead,3);assert.throws(()=>pocketView([0,0,0,0]));
});
test('replay verifies exact canonical bytes, independent pin, rejects mutations and noncanonical JSON',async()=>{
  const r=await exportReceipt('triad',4,controls());assert.deepEqual(await replayReceipt(r.text,r.digest),r);
  await assert.rejects(replayReceipt(r.text,'0'.repeat(64)));
  const p=JSON.parse(r.text);p.result.result.solution[0]='99';const forged=canonical(p);await assert.rejects(replayReceipt(forged,await sha256(forged)));
  const duplicate=r.text.replace('"authority":false','"authority":false,"authority":false');await assert.rejects(replayReceipt(duplicate,await sha256(duplicate)));
  p.authority=true;const grant=canonical(p);await assert.rejects(replayReceipt(grant,await sha256(grant)));
});
