"""Optional read-only replay of one reviewed, pinned MIT peer checkout."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

PIN = "32f34994b5d45f6fdb311466b1225ae5ca7e985e"
root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument("peer_checkout", type=Path)
peer = p.parse_args().peer_checkout.resolve()
def git(*args):
    return subprocess.check_output(["git", *args], cwd=peer, text=True, timeout=10).strip()
if git("rev-parse","HEAD") != PIN or git("status","--porcelain","--untracked-files=normal"):
    raise SystemExit("REFUSED: exact clean Fibfinity369 checkout required")
indices = list(range(-128,129))+[-4096,4096]
node = """import {signedRecurrence} from './src/convergence/signed-recurrence.js';
    const parsed=JSON.parse(process.argv[1]); console.log(JSON.stringify(parsed.map(signedRecurrence)));"""
their = """import json,sys
from fibfinity369.scalar import state
print(json.dumps([[str(x) for x in state(n)] for n in json.loads(sys.argv[1])]))"""
ours = json.loads(subprocess.check_output(["node","--input-type=module","-e",node,json.dumps(indices)], cwd=root, timeout=15))
ref = json.loads(subprocess.check_output([sys.executable,"-B","-c",their,json.dumps(indices)], cwd=peer, timeout=15))
assert len(ours)==len(ref)==len(indices)
for n, r, p in zip(indices, ours, ref):
    assert r["index"]==n and [r["matrix"][0],r["matrix"][1]]==p, n
print(json.dumps({"comparisons":len(ref),"pin":PIN,"scope":"exact signed pairs, no import authority"}, sort_keys=True))
