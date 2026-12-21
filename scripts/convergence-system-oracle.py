"""Independent checks of bounded integrated evidence and failure controls."""
from pathlib import Path
from hashlib import sha256
from fractions import Fraction
import json, subprocess
root=Path(__file__).resolve().parents[1]
cmd=["node","scripts/convergence-system.mjs"]
raw=subprocess.check_output(cmd,cwd=root,timeout=20)
assert raw==subprocess.check_output(cmd,cwd=root,timeout=20)
envelope=json.loads(raw)
assert sha256(envelope["payload"].encode()).hexdigest()==envelope["sha"]
rows={x["key"]:x for x in json.loads(envelope["payload"])["rows"]}
assert set(rows)=={"whole","noCoupling","noRecursion","shuffledGeometry","missingLens","noResidual","baselineScheduler"}
for case in rows.values():
    assert case["authority"]=="NONE"
    mesh=case["mesh"]; assert mesh["vertices"]-mesh["edges"]+mesh["faces"]==mesh["euler"]==2
    jobs=case["population"]; assert jobs["admitted"]==jobs["finished"]+jobs["pending"]
    assert jobs["admitted"]+jobs["refused"]==jobs["ticks"]
    routes=case["routes"]; assert routes["arrivals"]==routes["completed"]+routes["drops"]+routes["queued"]
    if "payload" in case["pocket"]:
        assert [Fraction(int(n),int(d)) for n,d in case["pocket"]["payload"]]==[1,-2,7]
assert rows["whole"]["nodes"]==56 and rows["noRecursion"]["nodes"]==7
assert all(abs(a-(b+.2*.6))<1e-14 for a,b in zip(rows["noCoupling"]["phase"],[0,.3,.9]))
assert rows["whole"]["lens"]["roundedSyntheticFixture"]==[2,-1,3]
assert rows["missingLens"]["relation"]["status"]=="UNKNOWN"
assert rows["noResidual"]["pocket"]["status"]=="REFUSED"
print(json.dumps({"cases":len(rows),"digest":envelope["sha"],"scope":"independent scalar, combinatorial and accounting checks"},sort_keys=True))
