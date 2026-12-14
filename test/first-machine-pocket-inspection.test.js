import test from 'node:test';
import assert from 'node:assert/strict';
import { Rational as Q } from '../src/first-machine/contracts.js';
import { decomposePocketSquare as split, inspectPocketSquare as inspect,
  reconstructPocketSquare as restore } from '../src/first-machine/pockets.js';

const grid = depth => Array.from({length: 9 ** depth}, (_, i) => new Q(i * 7 - 31, 11));
const paths = depth => depth === 0 ? [[]] :
  paths(depth - 1).flatMap(path => Array.from({length: 9}, (_, i) => [...path, i]));

test('every one of the 729 leaf addresses matches the independent raster and full reconstruction', () => {
  const cells = grid(3);
  const packet = split(cells, 3);
  const full = restore(packet);
  const used = new Set();
  for (const address of paths(3)) {
    const leaf = inspect(packet, address, {expand: true});
    const [r, c] = address.reduce(([r,c], d) => [r*3+Math.floor(d/3), c*3+d%3], [0,0]);
    const offset = 27*r+c;
    used.add(offset);
    assert.deepEqual([leaf.row, leaf.column, leaf.size], [r,c,1]);
    assert.ok(leaf.common.eq(cells[offset]) && leaf.common.eq(full[offset]));
    assert.equal(leaf.children, null);
    assert.equal(leaf.receipt.recordsRead, 3);
    assert.equal(leaf.receipt.internalRecords, 91);
  }
  assert.equal(used.size, 729);
});

test('nested immediate means agree with direct raster averages and only one extra record is read', () => {
  const cells = grid(3);
  const packet = split(cells, 3);
  const parent = inspect(packet,[8,5],{expand:true});
  assert.deepEqual(parent.receipt.recordIndices,[0,81,87]);
  assert.deepEqual([parent.row,parent.column,parent.size],[21,24,3]);
  const block = [];
  for (let row=21; row<24; row++) for (let col=24; col<27; col++) block.push(cells[row*27+col]);
  const independentMean = block.reduce((sum, x)=>sum.add(x),new Q(0)).mul(new Q(1,9));
  assert.ok(parent.common.eq(independentMean));
  assert.deepEqual(parent.children.map(c=>String(c.common)),block.map(String));
  assert.ok(Object.isFrozen(parent.children[0]) && Object.isFrozen(parent.receipt.recordIndices));
});

test('root mean reads zero residual records; opening a scalar still reads none', () => {
  assert.equal(inspect(split(grid(3),3)).receipt.recordsRead,0);
  assert.equal(inspect(split(grid(3),3),[],{expand:true}).receipt.recordsRead,1);
  const scalar = inspect(split([new Q(-1,2)],0),[],{expand:true});
  assert.equal(String(scalar.common),'-1/2');
  assert.equal(scalar.receipt.recordsRead,0);
});

test('untouched sibling is not read or vouched for; opening it fails closed', () => {
  const original = split(grid(2),2);
  const pockets = [...original.pockets];
  Object.defineProperty(pockets, '9', {get(){throw new Error('unavailable record');}});
  const packet = {...original,pockets};
  assert.equal(inspect(packet,[0,0]).receipt.validationScope,'visited-records-only');
  assert.throws(()=>inspect(packet,[8,0]),/unavailable record/);
  assert.throws(()=>restore(packet),/unavailable record/);
});

test('invalid and sparse addresses or visited records are refused', () => {
  const packet = split(grid(2),2);
  for (const address of [null,9,[9],[-1],[1.5],['1'],Array(1),[0,0,0]]) {
    assert.throws(()=>inspect(packet,address),/address/i);
  }
  assert.throws(()=>inspect(packet,[],{expand:1}),/boolean/);
  assert.throws(()=>inspect({...packet,pockets:[]},[]),/count/);
  const pockets = [...packet.pockets];
  pockets[0] = Array(8);
  assert.throws(()=>inspect({...packet,pockets},[0]),/Rational/);
});
