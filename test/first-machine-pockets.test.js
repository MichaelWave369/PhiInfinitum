import test from 'node:test';
import assert from 'node:assert/strict';
import { Rational as Q } from '../src/first-machine/contracts.js';
import { decomposePocketSquare as split, reconstructPocketSquare as restore,
  evaluatePocketSquare as evaluate } from '../src/first-machine/pockets.js';

const strings = values => values.map(String);
test('nine known integer cells produce the exact mean and eight residuals', () => {
  const cells = Array.from({length: 9}, (_, i) => new Q(i + 1));
  const packet = split(cells, 1);
  assert.equal(String(packet.common), '5');
  assert.deepEqual(strings(packet.pockets[0]), ['-4','-3','-2','-1','0','1','2','3']);
  assert.deepEqual(strings(restore(packet)), strings(cells));
});

test('the omitted ninth residual is derived, not read from a hidden ninth cell', () => {
  const original = split(Array.from({length: 9}, () => new Q(0)), 1);
  const residuals = Array.from({length: 8}, (_, i) => new Q(i === 0 ? 3 : 0));
  const changed = {...original, pockets: [residuals]};
  assert.deepEqual(strings(restore(changed)), ['3','0','0','0','0','0','0','0','-3']);
});

test('a hand-computed impulse checks root scale, raster ordering, and nested mean', () => {
  const cells = Array.from({length: 81}, (_, i) => new Q(i === 8 ? 81 : 0));
  const packet = split(cells, 2);
  assert.equal(String(packet.common), '1');
  assert.deepEqual(strings(packet.pockets[0]), ['-1','-1','8','-1','-1','-1','-1','-1']);
  assert.deepEqual(strings(packet.pockets[3]), ['-9','-9','72','-9','-9','-9','-9','-9']);
  assert.deepEqual(strings(restore(packet)), strings(cells));
});

test('signed rationals round-trip at all supported depths with deterministic packets', () => {
  for (let depth = 0; depth <= 3; depth++) {
    const cells = Array.from({length: 9 ** depth}, (_, i) => new Q((i * 17 % 29) - 14, i % 7 + 1));
    const {packet, output, receipt} = evaluate(cells, depth);
    assert.deepEqual(packet, split(cells, depth));
    assert.deepEqual(strings(output), strings(cells));
    assert.equal(receipt.storedScalarCount, cells.length);
    assert.equal(receipt.internalPocketCount, (cells.length - 1) / 8);
    assert.equal(receipt.exactMatch, true);
    assert.ok(Object.isFrozen(packet.pockets) && Object.isFrozen(receipt) && Object.isFrozen(output));
    if (depth) assert.ok(Object.isFrozen(packet.pockets[0]));
  }
});

test('a uniform rational square has zero residuals at every level', () => {
  const cells = Array(81).fill(new Q(-2, 7));
  const packet = split(cells, 2);
  assert.equal(String(packet.common), '-2/7');
  assert.ok(packet.pockets.flat().every(offset => offset.eq(new Q(0))));
});

test('rejects oversize, sparse, inexact and malformed data', () => {
  const cells = Array(9).fill(new Q(1));
  for (const depth of [-1, 0.5, 4, '1']) assert.throws(() => split(cells, depth), /depth/);
  assert.throws(() => split([], 1), /square/);
  assert.throws(() => split(Array(9), 1), /Rational/);
  assert.throws(() => split([0.5], 0), /Rational/);
  assert.throws(() => split([new Q(2n ** 64n)], 0), /budget/);
  const packet = split(cells, 1);
  assert.throws(() => restore({...packet, schema: 'other'}), /schema/);
  assert.throws(() => restore({...packet, common: '1'}), /Rational/);
  assert.throws(() => restore({...packet, pockets: []}), /count/);
  assert.throws(() => restore({...packet, pockets: [cells]}), /eight/);
  assert.throws(() => restore({...packet, pockets: [Array(8)]}), /Rational/);
  assert.throws(() => restore({...packet, common: new Q(2n ** 700n)}), /budget/);
});
