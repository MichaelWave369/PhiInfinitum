import { open } from 'node:fs/promises';
import { MAX_REPLAY_BYTES, readPocketReplay } from '../src/first-machine/pocket-replay.js';

async function main() {
  if (process.argv.length !== 3) throw new Error('Usage: node scripts/verify-pocket-replay.mjs <replay.json>');
  const file = await open(process.argv[2], 'r');
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > MAX_REPLAY_BYTES) throw new Error('Expected a replay file no larger than 512 KiB');
    const buffer = Buffer.alloc(MAX_REPLAY_BYTES + 1);
    let offset = 0;
    while (offset < buffer.length) {
      const { bytesRead } = await file.read(buffer, offset, buffer.length - offset, offset);
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    const { packet, receipts } = readPocketReplay(buffer.subarray(0, offset));
    console.log(JSON.stringify({
      matched: true, operations: receipts.length,
      comparedCoefficients: 1 + 8 * packet.pockets.length, rootMean: String(packet.common)
    }));
  } finally {
    await file.close();
  }
}

try { await main(); }
catch (error) {
  console.error('Replay refused: ' + error.message);
  process.exitCode = 1;
}
