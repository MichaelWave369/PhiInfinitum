"""Peer-owned XPO2 test deck; no connection to Xi/Omega required."""
from pathlib import Path
import argparse, subprocess
p=argparse.ArgumentParser();p.add_argument("peer",type=Path)
peer=p.parse_args().peer.resolve()
def run(a):
    return subprocess.check_output(a,cwd=peer,text=True,timeout=25).strip()
if run(["git","rev-parse","HEAD"])!="6d9266b4d19ee69639f89c497e0ff741f84eeaf3" or run(["git","status","--porcelain","--untracked-files=normal"]):
    raise SystemExit("REFUSED_PEER_DRIFT")
print(run(["node","tests/capsule-conformance.mjs"]))
