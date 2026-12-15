import test from 'node:test';
import assert from 'node:assert/strict';
import { Rational as Q } from '../src/first-machine/contracts.js';
import {
  decomposePocketSquare, inspectPocketSquare, reconstructPocketSquare, transferPocketSibling
} from '../src/first-machine/pockets.js';

test('corner clutch changes one stored coefficient when the source is implicit', () => {
  const original = decomposePocketSquare(Array.from({ length: 729 }, (_, i) => new Q(i === 728 ? 729 : 0)), 3);
  const { packet, receipt } = transferPocketSibling(original, [8, 8], 8, 7, new Q(1, 3));
  assert.deepEqual(receipt.source, { address: [8, 8, 8], before: '729', after: '2186/3' });
  assert.deepEqual(receipt.target, { address: [8, 8, 7], before: '0', after: '1/3' });
  assert.equal(receipt.parentMeanBefore, '81');
  assert.equal(receipt.parentMeanAfter, '81');
  assert.equal(receipt.rootMeanBefore, '1');
  assert.equal(receipt.rootMeanAfter, '1');
  assert.equal(receipt.changedRecord, 90);
  assert.equal(receipt.storedResidualsChanged, 1);
  assert.equal(packet.pockets.filter((row, index) => row !== original.pockets[index]).length, 1);
  assert.equal(packet.pockets[90].filter((value, index) => !value.eq(original.pockets[90][index])).length, 1);
  assert.equal(String(inspectPocketSquare(original, [8, 8, 8]).common), '729');
  assert.ok(Object.isFrozen(receipt.source.address));
  assert.ok(Object.isFrozen(packet.pockets[90]));
});

test('all ordered sibling pairs match independently updated signed rasters', () => {
  const depth = 2, side = 9;
  const initial = Array.from({ length: side ** 2 }, (_, i) => new Q(i - 40, 7));
  const original = decomposePocketSquare(initial, depth);
  for (const parent of [0, 4, 8]) {
    const index = i => (3 * Math.floor(parent / 3) + Math.floor(i / 3)) * side + 3 * (parent % 3) + i % 3;
    for (let from = 0; from < 9; from++) for (let to = 0; to < 9; to++) {
      if (from === to) continue;
      const amount = new Q(2, 11);
      const expected = initial.slice();
      expected[index(from)] = expected[index(from)].add(amount.neg());
      expected[index(to)] = expected[index(to)].add(amount);
      const { packet, receipt } = transferPocketSibling(original, [parent], from, to, amount);
      assert.deepEqual(reconstructPocketSquare(packet), expected);
      assert.equal(receipt.storedResidualsChanged, from === 8 || to === 8 ? 1 : 2);
      assert.deepEqual(transferPocketSibling(packet, [parent], to, from, amount).packet, original);
    }
  }
});

test('out-of-scope transfers fail without changing the input', () => {
  const original = decomposePocketSquare(Array.from({ length: 81 }, () => new Q(0)), 2);
  for (const [path, from, to, amount] of [
    [[], 0, 1, new Q(1)], [[0, 1], 0, 1, new Q(1)], [[9], 0, 1, new Q(1)],
    [[0], 0, 0, new Q(1)], [[0], 0, 9, new Q(1)], [[0], '0', 1, new Q(1)],
    [[0], 0, 1, new Q(0)], [[0], 0, 1, new Q(-1)], [[0], 0, 1, 0.1], [[0], 0, 1, new Q(1n << 64n)]
  ]) assert.throws(() => transferPocketSibling(original, path, from, to, amount));
  assert.ok(reconstructPocketSquare(original).every(x => x.n === 0n));
});

test('the clutch neither visits nor certifies the unrelated sibling subtree', () => {
  const original = decomposePocketSquare(Array.from({ length: 81 }, () => new Q(0)), 2);
  const malformed = Object.freeze({ ...original, pockets: Object.freeze(original.pockets.map((r, i) => i === 9 ? null : r)) });
  const { packet, receipt } = transferPocketSibling(malformed, [0], 0, 1, new Q(3, 5));
  assert.equal(receipt.validationScope, 'visited-records-only');
  assert.equal(packet.pockets[9], null);
  assert.throws(() => reconstructPocketSquare(packet), /eight residuals/);
});
