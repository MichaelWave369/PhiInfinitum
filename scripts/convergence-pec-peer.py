"""Read-only MIT PhiEquivalence verifier plus pinned fixture/tamper controls."""
from hashlib import sha256
from pathlib import Path
import argparse, json, subprocess, sys, tempfile

PIN="8338efa3d6038270ba6f55242c50ade14d51ce68"
PEC="2cf71f4e3e7e3edee670302ce181005b2dffb88119b33400332b550185c4dacb"
p=argparse.ArgumentParser()
p.add_argument("peer",type=Path)
peer=p.parse_args().peer.resolve()
def run(cmd,ok=0):
    r=subprocess.run(cmd,cwd=peer,timeout=15,capture_output=True,text=True)
    if r.returncode!=ok: raise RuntimeError((r.returncode,r.stdout,r.stderr))
    return r.stdout.strip()
if run(["git","rev-parse","HEAD"])!=PIN or run(["git","status","--porcelain","--untracked-files=normal"]): raise SystemExit("REFUSED_PEER_DRIFT")
def call(*args):
    return [sys.executable,"-B","-m","phiequivalence",*map(str,args)]
with tempfile.TemporaryDirectory(prefix="conv-pec-") as folder:
    path=Path(folder)/"valid.json"
    run(call("certify","examples/value-question.json","--out",path))
    raw=path.read_bytes()
    payload=json.loads(raw); verdict=json.loads(run(call("verify",path)))
    assert payload["sha256"]==PEC==verdict["certificate_sha256"] and verdict["verification"]=="CHECKED"
    assert verdict["verdict"]=="ESTABLISHED_IN_SCOPE" and verdict["authority"]=="none"
    changed=Path(folder)/"changed.json"
    payload["request"]["target"]["value"]="3/4"
    changed.write_text(json.dumps(payload,sort_keys=True,separators=(",",":")),encoding="utf-8")
    r=subprocess.run(call("verify",changed),cwd=peer,timeout=15,capture_output=True,text=True)
    if r.returncode==0 or "ESTABLISHED_IN_SCOPE" in r.stdout: raise RuntimeError("ALTERED_SUBJECT_ACCEPTED")
    print(json.dumps({"scope":verdict["relation"],"peer":PIN,"fixtureDigest":sha256(raw).hexdigest(),"certificatePin":PEC,"changedExit":r.returncode},sort_keys=True))
