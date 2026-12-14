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

/** Restore every cell. This validates shape, not artifact authenticity. */
export function reconstructPocketSquare(packet) {
  if (!packet || packet.schema !== SCHEMA) throw new TypeError('Invalid pocket schema');
  const side = sideAt(packet.depth);
  const expected = (side ** 2 - 1) / 8;
  if (!Array.isArray(packet.pockets) || packet.pockets.length !== expected) {
    throw new TypeError('Invalid internal pocket count');
  }
  // Each source denominator is at most 64 bits. Even with disjoint
  // denominators, the product plus averaging and numerator growth fits here.
  const bits = 64 * side ** 2 + 96;
  assertScalar(packet.common, bits);
  const pockets = Array.from(packet.pockets, residuals => {
    if (!Array.isArray(residuals) || residuals.length !== 8) {
      throw new TypeError('Each internal pocket needs eight residuals');
    }
    return Array.from(residuals, value => {
      assertScalar(value, bits);
      return value;
    });
  });

  const output = Array(side ** 2);
  let index = 0;
  function restore(row, column, width, common) {
    if (width === 1) {
      output[row * side + column] = common;
      return;
    }
    const first = pockets[index++];
    const residuals = [...first, sum(first).neg()];
    let child = 0;
    visitChildren(row, column, width, (r, c, w) =>
      restore(r, c, w, common.add(residuals[child++])));
  }
  restore(0, 0, side, packet.common);
  return Object.freeze(output);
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
