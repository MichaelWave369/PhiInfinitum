"""Build and independently byte-check a local, unsigned archival candidate."""
from pathlib import Path, PurePosixPath
import argparse, hashlib, json, subprocess, zipfile
ROOT=Path(__file__).resolve().parents[1]
def hash_bytes(b): return hashlib.sha256(b).hexdigest()

def file_bytes(p):
    if p.is_symlink() or not p.is_file() or p.stat().st_size>16*1024*1024:
        raise ValueError("non-regular or oversized packaging input")
    return p.read_bytes()
def safe(k):
    return k and len(k)<=250 and all(x and x not in (".","..") and ":" not in x and "\\" not in x for x in k.split("/"))

p=argparse.ArgumentParser()
p.add_argument("--out",type=Path,required=True)
p.add_argument("--evidence",type=Path,required=True)
p.add_argument("--status",choices=["OFFLINE_CANDIDATE","MERGED_CANDIDATE"],required=True)
args=p.parse_args()
if args.out.suffix!=".zip" or args.out.exists() or args.out.with_suffix(".sha256").exists(): raise SystemExit("REFUSED_EXISTING_OUTPUT")
paths=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().rstrip("\x00").split("\x00")
source={}
lists=("src/","docs/","test/","scripts/","research/",".github/workflows/")
names={"README.md","index.html","package.json","package-lock.json","vite.config.js","LICENSE",".gitignore"}
for k in paths:
    if (k in names or k.startswith(lists)) and safe(k): source["source/"+k]=file_bytes(ROOT/k)
assert "source/src/convergence/observatory.jsx" in source
assert "source/docs/convergence369/campaign.json" in source
assets=ROOT/"dist"
for f in sorted(assets.rglob("*")):
    if f.is_file():
        k=f.relative_to(assets).as_posix()
        if not safe(k) or f.suffix not in (".html",".js",".css",".svg",".png",".woff2"): raise ValueError("unsafe or unsupported static asset")
        source["observatory/"+k]=file_bytes(f)
assert "observatory/index.html" in source
for name in ("PhiConvergence369-Verification-Report.md","rung-ledger.json","checks.txt","system-sweep.json"):
    source["evidence/"+name]=file_bytes(args.evidence/name)
lock=json.loads(source["source/package-lock.json"])
dep=[{"path":k,"version":v.get("version"),"integrity":v.get("integrity"),"license":v.get("license")} for k,v in sorted(lock["packages"].items()) if k]
source["evidence/dependencies.json"]=(json.dumps(dep,indent=2)+"\n").encode()
source["START-HERE.txt"]=("""PhiConvergence369 local candidate (unsigned / no production release).
Status: %s. Read evidence/PhiConvergence369-Verification-Report.md first.
With Python 3.12+, run this from the extracted folder on Windows or Linux:
  python -m http.server 8765 --bind 127.0.0.1 --directory observatory
Open http://127.0.0.1:8765/ and scroll to Recursive Observatory.
Try Mesh > hexakis, then Lift and saturation, then Multiple observation lenses.
For tests, run 'npm test' from source (Node 22.12+); for source builds use the original
pinned npm lockfile and npm ci --ignore-scripts in an approved dependency environment.
No bundled node_modules, peer repository checkout, experiment PDF, secrets or external
runtime API. The archive is evidence, not an authenticator or release approval.
""" % args.status).encode()
manifest={k:hash_bytes(v) for k,v in sorted(source.items())}
source["MANIFEST.json"]=(json.dumps({"status":args.status,"files":manifest},indent=2)+"\n").encode()
if len(source)>800 or sum(map(len,source.values()))>50*1024*1024: raise SystemExit("ARCHIVE_BOUND")
with zipfile.ZipFile(args.out,"x",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for k,v in sorted(source.items()):
        info=zipfile.ZipInfo(k,date_time=(2026,12,20,0,0,0))
        info.compress_type=zipfile.ZIP_DEFLATED
        info.external_attr=0o100644<<16
        z.writestr(info,v)
with zipfile.ZipFile(args.out) as z:
    assert len(z.namelist())==len(set(z.namelist()))==len(source)
    assert z.testzip() is None
    for k,v in manifest.items():
        assert safe(k) and not PurePosixPath(k).is_absolute()
        assert hash_bytes(z.read(k))==v
pin=hash_bytes(file_bytes(args.out))
args.out.with_suffix(".sha256").write_text(pin+"  "+args.out.name+"\n",encoding="utf-8")
print(json.dumps({"sha256":pin,"verified_entries":len(manifest),"status":args.status},sort_keys=True))
