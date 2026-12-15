import test from 'node:test';
import assert from 'node:assert/strict';
import { Rational as Q } from '../src/first-machine/contracts.js';
import { decomposePocketSquare, inspectPocketSquare, reconstructPocketSquare,
  transferPocketLeaves, transferPocketSibling } from '../src/first-machine/pockets.js';

const indexOf = (path, side) => {
  let row = 0, col = 0;
  for (const digit of path) {
    row = 3 * row + Math.floor(digit / 3);
    col = 3 * col + digit % 3;
  }
  return row * side + col;
};

test('cross-root impulse moves exactly 1/3 and changes five of 91 records', () => {
  const initial = Array.from({ length: 729 }, (_, i) => new Q(i === 728 ? 729 : 0));
  const original = decomposePocketSquare(initial, 3);
  const { packet, receipt } = transferPocketLeaves(original, [8, 8, 8], [0, 0, 0], new Q(1, 3));
  assert.deepEqual(receipt.changedRecords, [0, 1, 2, 81, 90]);
  assert.deepEqual(receipt.sharedAddress, []);
  assert.equal(receipt.internalRecords, 91);
  assert.equal(receipt.source.after, '2186/3');
  assert.equal(receipt.target.after, '1/3');
  assert.equal(receipt.rootMeanBefore, '1');
  assert.equal(receipt.rootMeanAfter, '1');
  assert.equal(String(inspectPocketSquare(packet, [0]).common), '1/243');
  assert.equal(String(inspectPocketSquare(packet, [8]).common), '2186/243');
  assert.equal(String(inspectPocketSquare(packet, [3]).common), '0');
  assert.deepEqual(receipt.changedRecords, original.pockets.flatMap((row, i) => row !== packet.pockets[i] ? [i] : []));
  assert.ok(Object.isFrozen(receipt.changedRecords));
  assert.deepEqual(reconstructPocketSquare(original), initial);
});

test('all 6480 ordered pairs on the 9×9 raster match an independent flat update', () => {
  const depth = 2, side = 9;
  const raster = Array.from({ length: 81 }, (_, i) => new Q(i - 40, 7));
  const original = decomposePocketSquare(raster, depth);
  const paths = raster.map((_, i) => [Math.floor(i / 9), i % 9]);
  const amount = new Q(2, 11);
  for (const source of paths) for (const target of paths) {
    const a = indexOf(source, side), b = indexOf(target, side);
    if (a === b) continue;
    const expected = raster.slice();
    expected[a] = expected[a].add(amount.neg());
    expected[b] = expected[b].add(amount);
    const { packet, receipt } = transferPocketLeaves(original, source, target, amount);
    const sameParent = source[0] === target[0];
    assert.equal(receipt.changedRecords.length, sameParent ? 1 : 3);
    assert.equal(receipt.sharedMeanBefore, receipt.sharedMeanAfter);
    assert.deepEqual(reconstructPocketSquare(packet), expected);
  }
});

test('a nested transfer retains shared ancestors; inverse restores every record', () => {
  const original = decomposePocketSquare(Array.from({ length: 729 }, (_, i) => new Q(i - 364, 17)), 3);
  const source = [4, 2, 8], target = [4, 7, 0], amount = new Q(3, 13);
  const { packet, receipt } = transferPocketLeaves(original, source, target, amount);
  assert.deepEqual(receipt.sharedAddress, [4]);
  assert.equal(receipt.changedRecords.length, 3);
  assert.equal(packet.pockets[0], original.pockets[0]);
  assert.deepEqual(transferPocketLeaves(packet, target, source, amount).packet, original);
  assert.deepEqual(transferPocketLeaves(original, source, [4, 2, 2], amount).packet,
    transferPocketSibling(original, [4, 2], 8, 2, amount).packet);
});

test('invalid endpoints and amounts refuse; unvisited corruption is not certified', () => {
  const original = decomposePocketSquare(Array.from({ length: 81 }, () => new Q(0)), 2);
  for (const [source, target, amount] of [
    [[0, 0], [0, 0], new Q(1)], [[0], [1, 1], new Q(1)], [[0, 0], [1, 9], new Q(1)],
    [[0, 0], [, 1], new Q(1)], [[0, 0], [1, 1], new Q(-1)], [[0, 0], [1, 1], new Q(1n << 64n)]
  ]) assert.throws(() => transferPocketLeaves(original, source, target, amount));
  const damaged = { ...original, pockets: original.pockets.map((record, i) => i === 9 ? null : record) };
  const { packet, receipt } = transferPocketLeaves(damaged, [0, 0], [1, 1], new Q(1));
  assert.equal(receipt.validationScope, 'visited-records-only');
  assert.equal(packet.pockets[9], null);
  assert.throws(() => reconstructPocketSquare(packet), /eight residuals/);
  assert.throws(() => transferPocketLeaves(damaged, [0, 0], [8, 0], new Q(1)), /eight residuals/);
});
