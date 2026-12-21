import { createHash } from 'node:crypto';
import { SYSTEM_CASES,wholeSystem } from '../src/convergence/whole-system.js';
const rows=await Promise.all(SYSTEM_CASES.map(wholeSystem));
const payload=JSON.stringify({schema:'phiconvergence.system-sweep.v1',rows});
const sha=createHash('sha256').update(payload).digest('hex');
process.stdout.write(JSON.stringify({sha,payload})+'\n');
