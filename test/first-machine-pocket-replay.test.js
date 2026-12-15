import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { Rational as Q } from '../src/first-machine/contracts.js';
import { decomposePocketSquare, reconstructPocketSquare } from '../src/first-machine/pockets.js';
import {
  createReplayFixture, makePocketReplay, verifyPocketReplay, readPocketReplay,
  MAX_REPLAY_BYTES, MAX_REPLAY_OPERATIONS
} from '../src/first-machine/pocket-replay.js';

const commands = [
  { from: [8, 8, 8], to: [0, 0, 0], amount: '1/3' },
  { from: [0, 0, 0], to: [0, 0, 1], amount: '2/5' }
];
const independent = Array.from({ length: 729 }, (_, i) =>
  i === 728 ? new Q(2186, 3) : i === 0 ? new Q(-1, 15) : i === 1 ? new Q(2, 5) : new Q(0));
const exportRecord = () => makePocketReplay('impulse', commands, decomposePocketSquare(independent, 3));

test('replay reconstructs a two-command chain and matches an independent raster', () => {
  const envelope = exportRecord();
  const bytes = Buffer.from(JSON.stringify(envelope));
  assert.equal(JSON.stringify(exportRecord()), bytes.toString());
  const verified = readPocketReplay(bytes);
  assert.equal(verified.receipts.length, 2);
  assert.equal(verified.receipts[1].source.before, '1/3');
  assert.equal(verified.receipts[1].source.after, '-1/15');
  assert.equal(verified.receipts[1].target.after, '2/5');
  assert.deepEqual(reconstructPocketSquare(verified.packet), independent);
  assert.ok(Object.isFrozen(envelope.operations[0].from));
  assert.throws(() => makePocketReplay('impulse', commands, createReplayFixture('impulse')), /Live state/);
});

test('reject modified endpoint, amount, claimed result and unknown schema', () => {
  const mutations = [
    x => { x.operations[0].from[2] = 6; },
    x => { x.operations[0].amount = '2/3'; },
    x => { x.result[1] = '2'; },
    x => { x.result[2][0][0] = '999'; },
    x => { x.fixture = 'ramp'; },
    x => { x.fixture = 'constructor'; },
    x => { x.schema = 'phiinfinitum.pocket-replay.v2'; },
    x => { x.operations[0].amount = '2/6'; },
    x => { x.operations[0].amount = '0'; },
    x => { x.operations[0].amount = '1234567890'; },
    x => { x.operations[0].amount = 1; },
    x => { x.operations[0].from = [1, 2, 9]; },
    x => { x.operations[0].script = 'not a field'; }
  ];
  for (const mutate of mutations) {
    const envelope = structuredClone(exportRecord());
    mutate(envelope);
    assert.throws(() => verifyPocketReplay(envelope));
  }
});

test('order remains evidence even when additive operations commute in final state', () => {
  const envelope = structuredClone(exportRecord());
  envelope.operations.reverse();
  const verified = verifyPocketReplay(envelope);
  assert.equal(verified.receipts[0].source.before, '0');
  assert.equal(verified.receipts[0].source.after, '-2/5');
  assert.deepEqual(reconstructPocketSquare(verified.packet), independent);
});

test('enforce operation and input byte limits; reject invalid UTF-8 and malformed JSON', () => {
  const envelope = exportRecord();
  assert.throws(() => verifyPocketReplay({ ...envelope, operations: [] }), /1 to 32/);
  assert.throws(() => verifyPocketReplay({
    ...envelope, operations: Array(MAX_REPLAY_OPERATIONS + 1).fill(commands[0])
  }), /1 to 32/);
  assert.throws(() => readPocketReplay(Buffer.alloc(MAX_REPLAY_BYTES + 1)), /512 KiB/);
  assert.throws(() => readPocketReplay(Buffer.from([0xff])));
  assert.throws(() => readPocketReplay(Buffer.from('{')));
});

test('fresh CLI process verifies a real JSON file and refuses a tampered result', () => {
  const directory = mkdtempSync(join(tmpdir(), 'phi-pocket-replay-'));
  try {
    const file = join(directory, 'replay.json');
    const envelope = structuredClone(exportRecord());
    const cli = () => spawnSync(process.execPath, ['scripts/verify-pocket-replay.mjs', file], { encoding: 'utf8' });
    writeFileSync(file, JSON.stringify(envelope));
    const good = cli();
    assert.equal(good.status, 0, good.stderr);
    assert.deepEqual(JSON.parse(good.stdout), { matched: true, operations: 2, comparedCoefficients: 729, rootMean: '1' });
    envelope.result[2][0][0] = '5';
    writeFileSync(file, JSON.stringify(envelope));
    const bad = cli();
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /Recorded final state does not match replay/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('step inspection exposes exact top-level means only after final-state verification', () => {
  const envelope = exportRecord();
  assert.equal(verifyPocketReplay(envelope).steps, undefined);
  const { fixture, steps } = verifyPocketReplay(envelope, { includeSteps: true });
  assert.equal(fixture, 'impulse');
  assert.equal(steps.length, 2);
  const expectedBefore = ['0', '0', '0', '0', '0', '0', '0', '0', '9'];
  const expectedAfter = ['1/243', '0', '0', '0', '0', '0', '0', '0', '2186/243'];
  assert.deepEqual(steps[0].before, expectedBefore);
  assert.deepEqual(steps[0].after, expectedAfter);
  assert.deepEqual(steps[1].before, expectedAfter);
  assert.deepEqual(steps[1].after, expectedAfter);
  assert.equal(steps[1].receipt.source.after, '-1/15');
  assert.ok(Object.isFrozen(steps[0].after));
  const changed = structuredClone(envelope);
  changed.result[1] = '2';
  assert.throws(() => verifyPocketReplay(changed, { includeSteps: true }), /Recorded final state/);
});
