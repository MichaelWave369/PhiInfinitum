"""Local-only independent peer certificate verification on the exact MIT revision."""
from pathlib import Path
import argparse, json, subprocess, sys, tempfile
PIN="548a55cd24540b4b7741bd5e245c0e9b9923367d"
p=argparse.ArgumentParser()
p.add_argument("peer",type=Path)
peer=p.parse_args().peer.resolve()
def run(args,expected=0):
    r=subprocess.run(args,cwd=peer,timeout=15,capture_output=True,text=True)
    if r.returncode!=expected: raise RuntimeError((r.returncode,r.stdout,r.stderr))
    return r.stdout.strip()
if run(["git","rev-parse","HEAD"])!=PIN or run(["git","status","--porcelain","--untracked-files=normal"]):
    raise SystemExit("REFUSED_PEER_DRIFT")
def phi(*args):
    return [sys.executable,"-B","-m","philemma",*map(str,args)]
def source(lhs,rhs):
    return {"schema":"philemma.source.v1","module":"Convergence","variables":["x","y","z"],
       "lemmas":[{"id":"conservation","assumptions":[],"claim":[lhs,rhs],"depends_on":[]}]}
with tempfile.TemporaryDirectory(prefix="conv-lemma-") as folder:
    for name, rhs, code in [("identity","x+y+z",0),("counterexample","x+y-z",2)]:
        f=Path(folder)/f"{name}.philem"; out=Path(folder)/f"{name}.json"
        f.write_text(json.dumps(source("(x+2*z)+(y-2*z)+z",rhs)),encoding="utf-8")
        run(phi("build",f,"-o",out),code)
        check=run(phi("verify",out,"--source",f),code)
        print(json.dumps({"fixture":name,"independentVerifierExit":code,"peer":PIN,"reportedOutput":check},sort_keys=True))
