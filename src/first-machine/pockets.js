import { Rational } from './contracts.js';

const ZERO = new Rational(0);
const NINTH = new Rational(1, 9);
export const MAX_POCKET_DEPTH = 3;
const SCHEMA = 'phiinfinitum.pocket-square.v1';

function sideAt(depth) {
  if (!Number.isInteger(depth) || depth < 0 || depth > MAX_POCKET_DEPTH) {
    throw new RangeError('Pocket depth must be an integer from 0 through 3');
  }
  return 3 ** depth;
}

function assertScalar(value, bits) {
  if (!(value instanceof Rational)) throw new TypeError('Expected a Rational');
  if (value.n.toString(2).replace('-', '').length > bits || value.d.toString(2).length > bits) {
    throw new RangeError('Pocket scalar exceeds bit budget');
  }
}

const sum = values => values.reduce((total, value) => total.add(value), ZERO);

function visitChildren(row, column, width, visit) {
  const step = width / 3;
  return Array.from({ length: 9 }, (_, i) =>
    visit(row + Math.floor(i / 3) * step, column + (i % 3) * step, step));
}

/**
 * Split a row-major 3^depth by 3^depth rational square. Store the root mean
 * and eight child-mean residuals at each internal node, in pre-order.
 */
export function decomposePocketSquare(values, depth) {
  const side = sideAt(depth);
  if (!Array.isArray(values) || values.length !== side ** 2) {
    throw new TypeError('Input must be a dense square of the declared depth');
  }
  const input = Array.from(values);
  input.forEach(value => assertScalar(value, 64));
  const pockets = [];

  function split(row, column, width) {
    if (width === 1) return input[row * side + column];
    const index = pockets.length;
    pockets.push(null);
    const means = visitChildren(row, column, width, split);
    const common = sum(means).mul(NINTH);
    pockets[index] = Object.freeze(means.slice(0, 8).map(mean => mean.add(common.neg())));
    return common;
  }

  const common = split(0, 0, side);
  return Object.freeze({ schema: SCHEMA, depth, common, pockets: Object.freeze(pockets) });
}

function validatePacket(packet) {
  if (!packet || packet.schema !== SCHEMA) throw new TypeError('Invalid pocket schema');
  const side = sideAt(packet.depth);
  const expected = (side ** 2 - 1) / 8;
  if (!Array.isArray(packet.pockets) || packet.pockets.length !== expected) {
    throw new TypeError('Invalid internal pocket count');
  }
  // Source denominators can be disjoint, so budget for their product.
  const bits = 64 * side ** 2 + 96;
  assertScalar(packet.common, bits);
  return {side, bits};
}

function readResiduals(packet, index, bits) {
  const residuals = packet.pockets[index];
  if (!Array.isArray(residuals) || residuals.length !== 8) {
    throw new TypeError('Each internal pocket needs eight residuals');
  }
  const first = Array.from(residuals, value => {
    assertScalar(value, bits);
    return value;
  });
  return [...first, sum(first).neg()];
}

/** Restore every cell. This validates shape, not artifact authenticity. */
export function reconstructPocketSquare(packet) {
  const {side, bits} = validatePacket(packet);
  const output = Array(side ** 2);
  let index = 0;
  function restore(row, column, width, common) {
    if (width === 1) {
      output[row * side + column] = common;
      return;
    }
    const residuals = readResiduals(packet, index++, bits);
    let child = 0;
    visitChildren(row, column, width, (r, c, w) =>
      restore(r, c, w, common.add(residuals[child++])));
  }
  restore(0, 0, side, packet.common);
  return Object.freeze(output);
}

/**
 * Read the exact mean of one pocket, optionally opening its nine immediate
 * children. Sibling subtrees are not traversed or validated.
 */
export function inspectPocketSquare(packet, address = [], { expand = false } = {}) {
  const {side, bits} = validatePacket(packet);
  if (!Array.isArray(address) || address.length > packet.depth) {
    throw new TypeError('Invalid pocket address length');
  }
  const path = Array.from(address);
  if (!path.every(digit => Number.isInteger(digit) && digit >= 0 && digit < 9)) {
    throw new TypeError('Pocket address digits must be integers from 0 through 8');
  }
  if (typeof expand !== 'boolean') throw new TypeError('Expand must be a boolean');

  let row = 0, column = 0, size = side, index = 0, common = packet.common;
  const readIndices = [];
  function read(index) {
    readIndices.push(index);
    return readResiduals(packet, index, bits);
  }

  for (const digit of path) {
    common = common.add(read(index)[digit]);
    size /= 3;
    row += Math.floor(digit / 3) * size;
    column += digit % 3 * size;
    index += 1 + digit * (size ** 2 - 1) / 8;
  }

  let children = null;
  if (expand && size > 1) {
    const sizeOfChild = size / 3;
    children = Object.freeze(read(index).map((residual, digit) => Object.freeze({
      digit, row: row + Math.floor(digit / 3) * sizeOfChild,
      column: column + digit % 3 * sizeOfChild, size: sizeOfChild,
      common: common.add(residual)
    })));
  }

  const receipt = Object.freeze({
    schema: 'phiinfinitum.pocket-inspection-receipt.v1',
    validationScope: 'visited-records-only',
    recordIndices: Object.freeze(readIndices),
    recordsRead: readIndices.length,
    internalRecords: packet.pockets.length
  });
  return Object.freeze({
    address: Object.freeze(path), row, column, size, common, children, receipt
  });
}

/** Reconstruct and check every cell against the original exact values. */
export function evaluatePocketSquare(values, depth) {
  const packet = decomposePocketSquare(values, depth);
  const output = reconstructPocketSquare(packet);
  const exactMatch = output.every((value, i) => value.eq(values[i]));
  if (!exactMatch) throw new Error('Pocket reconstruction invariant failed');
  return Object.freeze({
    packet, output,
    receipt: Object.freeze({
      schema: 'phiinfinitum.pocket-square-receipt.v1',
      evidence: 'exact-reference-evaluation',
      depth, cellCount: output.length, internalPocketCount: packet.pockets.length,
      storedScalarCount: 1 + 8 * packet.pockets.length, exactMatch
    })
  });
}

/**
 * Move a positive exact amount between two sibling leaves. Only their shared
 * parent record changes; the packet's common component is retained.
 */
export function transferPocketSibling(packet, parentAddress, from, to, amount) {
  if (![from, to].every(digit => Number.isInteger(digit) && digit >= 0 && digit < 9) || from === to) {
    throw new TypeError('Choose two different child digits from 0 through 8');
  }
  assertScalar(amount, 64);
  if (amount.n <= 0n) throw new RangeError('Transfer amount must be positive');
  const { bits } = validatePacket(packet);
  const before = inspectPocketSquare(packet, parentAddress, { expand: true });
  if (before.size !== 3) throw new RangeError('Transfers require a shared 3×3 leaf parent');

  const changedRecord = before.receipt.recordIndices.at(-1);
  const oldValues = before.children.map(child => child.common);
  const expected = oldValues.map((value, digit) =>
    digit === from ? value.add(amount.neg()) : digit === to ? value.add(amount) : value);
  const residuals = expected.map(value => value.add(before.common.neg()));
  residuals.forEach(value => assertScalar(value, bits));
  const records = packet.pockets.slice();
  records[changedRecord] = Object.freeze(residuals.slice(0, 8));
  const updated = Object.freeze({ ...packet, pockets: Object.freeze(records) });
  const after = inspectPocketSquare(updated, before.address, { expand: true });
  const newValues = after.children.map(child => child.common);
  if (!after.common.eq(before.common) || !sum(newValues).eq(sum(oldValues))
    || !newValues.every((value, digit) => value.eq(expected[digit]))) {
    throw new Error('Exact sibling transfer invariant failed');
  }
  const change = digit => Object.freeze({
    address: Object.freeze([...before.address, digit]),
    before: String(oldValues[digit]), after: String(newValues[digit])
  });
  const receipt = Object.freeze({
    schema: 'phiinfinitum.pocket-clutch-receipt.v1',
    validationScope: 'visited-records-only',
    amount: String(amount), source: change(from), target: change(to),
    parentMeanBefore: String(before.common), parentMeanAfter: String(after.common),
    rootMeanBefore: String(packet.common), rootMeanAfter: String(updated.common),
    changedRecord, storedResidualsChanged: from === 8 || to === 8 ? 1 : 2
  });
  return Object.freeze({ packet: updated, receipt });
}

/**
 * Transfer between distinct leaves in a bounded square. A subtree that
 * contains exactly one endpoint gains or loses amount / its cell count
 * in its mean. Convert those mean deltas to residual deltas on the paths.
 */
export function transferPocketLeaves(packet, sourceAddress, targetAddress, amount) {
  assertScalar(amount, 64);
  if (amount.n <= 0n) throw new RangeError('Transfer amount must be positive');
  const { bits } = validatePacket(packet);
  if (!Array.isArray(sourceAddress) || !Array.isArray(targetAddress) || !packet.depth
    || sourceAddress.length !== packet.depth || targetAddress.length !== packet.depth) {
    throw new TypeError('Both addresses must identify exact leaves');
  }
  const source = inspectPocketSquare(packet, sourceAddress);
  const target = inspectPocketSquare(packet, targetAddress);
  const shared = [];
  for (let i = 0; i < packet.depth && source.address[i] === target.address[i]; i++) {
    shared.push(source.address[i]);
  }
  if (shared.length === packet.depth) throw new TypeError('Choose two different leaves');

  const deltas = new Map();
  function contribute(view, signedAmount) {
    const indices = view.receipt.recordIndices;
    for (let i = shared.length; i < indices.length; i++) {
      const index = indices[i];
      const childArea = 9 ** (packet.depth - i - 1);
      if (!deltas.has(index)) deltas.set(index, Array(9).fill(ZERO));
      const delta = deltas.get(index);
      const digit = view.address[i];
      delta[digit] = delta[digit].add(signedAmount.mul(new Rational(1, childArea)));
    }
  }
  contribute(source, amount.neg());
  contribute(target, amount);

  const records = packet.pockets.slice();
  let storedResidualsChanged = 0;
  const changedRecords = [...deltas.keys()].sort((a, b) => a - b);
  for (const index of changedRecords) {
    const delta = deltas.get(index);
    const parentDelta = sum(delta).mul(NINTH);
    const before = readResiduals(packet, index, bits);
    const after = before.map((r, i) => r.add(delta[i]).add(parentDelta.neg()));
    after.forEach(r => assertScalar(r, bits));
    if (sum(after).n !== 0n) throw new Error('Residual sum invariant failed');
    const stored = after.slice(0, 8);
    storedResidualsChanged += stored.filter((r, i) => !r.eq(before[i])).length;
    records[index] = Object.freeze(stored);
  }
  const updated = Object.freeze({ ...packet, pockets: Object.freeze(records) });
  const sourceAfter = inspectPocketSquare(updated, source.address).common;
  const targetAfter = inspectPocketSquare(updated, target.address).common;
  const boundaryBefore = inspectPocketSquare(packet, shared).common;
  const boundaryAfter = inspectPocketSquare(updated, shared).common;
  if (!sourceAfter.eq(source.common.add(amount.neg())) || !targetAfter.eq(target.common.add(amount))
    || !boundaryBefore.eq(boundaryAfter) || !updated.common.eq(packet.common)) {
    throw new Error('Exact cross-pocket transfer invariant failed');
  }

  const change = (before, after) => Object.freeze({
    address: before.address, before: String(before.common), after: String(after)
  });
  return Object.freeze({
    packet: updated,
    receipt: Object.freeze({
      schema: 'phiinfinitum.pocket-path-transfer-receipt.v1',
      validationScope: 'visited-records-only',
      amount: String(amount), source: change(source, sourceAfter), target: change(target, targetAfter),
      sharedAddress: Object.freeze(shared), sharedMeanBefore: String(boundaryBefore),
      sharedMeanAfter: String(boundaryAfter), rootMeanBefore: String(packet.common),
      rootMeanAfter: String(updated.common), changedRecords: Object.freeze(changedRecords),
      internalRecords: packet.pockets.length, storedResidualsChanged
    })
  });
}
