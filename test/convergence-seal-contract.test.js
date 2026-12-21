import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('R36 packaging contract explicitly separates offline identity from human release',()=>{
 const d=readFileSync(new URL('../docs/convergence369/seal.md',import.meta.url),'utf8');
 assert.match(d,/OFFLINE_CANDIDATE/);
 assert.match(d,/not a production\/scientific release/);
 assert.match(d,/native Windows\/WaveLab/);
 assert.match(d,/no blanket license/);
});
