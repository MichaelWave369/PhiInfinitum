import { Rational } from './contracts.js';
import { decomposePocketSquare, inspectPocketSquare, transferPocketLeaves } from './pockets.js';

export const REPLAY_DEPTH = 3;
export const MAX_REPLAY_OPERATIONS = 32;
export const MAX_REPLAY_BYTES = 512 * 1024;
const CELL_COUNT = 9 ** REPLAY_DEPTH;
const SCHEMA = 'phiinfinitum.pocket-replay.v1';
export const REPLAY_FIXTURES = Object.freeze({
  impulse: 'Corner impulse',
  ramp: 'Signed rational ramp'
});

export function createReplayFixture(fixture) {
  if (typeof fixture !== 'string' || !Object.hasOwn(REPLAY_FIXTURES, fixture)) {
    throw new TypeError('Unknown v1 replay fixture');
  }
  return decomposePocketSquare(Array.from({ length: CELL_COUNT }, (_, i) =>
    fixture === 'impulse' ? new Rational(i === CELL_COUNT - 1 ? CELL_COUNT : 0)
      : new Rational(i - 364, 7)), REPLAY_DEPTH);
}

function hasFields(obj, fields) {
  return obj != null && typeof obj === 'object' && !Array.isArray(obj)
    && Object.keys(obj).length === fields.length && fields.every(key => Object.hasOwn(obj, key));
}

function address(path) {
  if (!Array.isArray(path) || path.length !== REPLAY_DEPTH
    || !Array.from(path).every(digit => Number.isInteger(digit) && digit >= 0 && digit <= 8)) {
    throw new TypeError('Replay requires complete leaf addresses');
  }
  return Object.freeze(Array.from(path));
}

function operation(input) {
  if (!hasFields(input, ['from', 'to', 'amount']) || typeof input.amount !== 'string') {
    throw new TypeError('Invalid replay operation');
  }
  const match = /^([1-9][0-9]{0,8})(?:\/([1-9][0-9]{0,8}))?$/.exec(input.amount);
  if (!match || String(new Rational(match[1], match[2] ?? '1')) !== input.amount) {
    throw new RangeError('Replay amount must be a positive canonical rational with up to nine digits per part');
  }
  return Object.freeze({ from: address(input.from), to: address(input.to), amount: input.amount });
}

function encodeState(packet) {
  return Object.freeze([packet.depth, String(packet.common),
    Object.freeze(packet.pockets.map(record => Object.freeze(record.map(String))))]);
}

function topMeans(packet) {
  return Object.freeze(inspectPocketSquare(packet, [], { expand: true }).children
    .map(child => String(child.common)));
}

function compute(fixture, list, includeSteps = false) {
  if (!Array.isArray(list) || list.length < 1 || list.length > MAX_REPLAY_OPERATIONS) {
    throw new RangeError('Replay must contain 1 to 32 transfers');
  }
  const operations = Object.freeze(Array.from(list, operation));
  let packet = createReplayFixture(fixture);
  const steps = [];
  let before = includeSteps ? topMeans(packet) : null;
  const receipts = operations.map(({ from, to, amount }) => {
    const [n, d = '1'] = amount.split('/');
    const next = transferPocketLeaves(packet, from, to, new Rational(n, d));
    packet = next.packet;
    if (includeSteps) {
      const after = topMeans(packet);
      steps.push(Object.freeze({ receipt: next.receipt, before, after }));
      before = after;
    }
    return next.receipt;
  });
  return Object.freeze({ operations, packet, receipts: Object.freeze(receipts), steps: Object.freeze(steps) });
}

function matches(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

/** Export commands and the actual UI state only if a fresh replay agrees. */
export function makePocketReplay(fixture, list, observedPacket) {
  const { packet, operations } = compute(fixture, list);
  const result = encodeState(observedPacket);
  if (!matches(result, encodeState(packet))) throw new Error('Live state does not match replay');
  return Object.freeze({ schema: SCHEMA, fixture, operations, result });
}

/** Rerun commands from the named v1 fixture and compare every coefficient. */
export function verifyPocketReplay(envelope, { includeSteps = false } = {}) {
  if (!hasFields(envelope, ['schema', 'fixture', 'operations', 'result']) || envelope.schema !== SCHEMA) {
    throw new TypeError('Invalid pocket replay envelope');
  }
  const { packet, receipts, steps } = compute(envelope.fixture, envelope.operations, includeSteps);
  if (!matches(envelope.result, encodeState(packet))) throw new Error('Recorded final state does not match replay');
  return Object.freeze({ packet, receipts, ...(includeSteps ? { fixture: envelope.fixture, steps } : {}) });
}

export function readPocketReplay(bytes, options) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength > MAX_REPLAY_BYTES) {
    throw new RangeError('Replay JSON must be no larger than 512 KiB');
  }
  const envelope = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  return verifyPocketReplay(envelope, options);
}
