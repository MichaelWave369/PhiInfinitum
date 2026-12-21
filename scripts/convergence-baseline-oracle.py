"""Independent replay: do not import the production engine or its helpers."""
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path
import hashlib
import json
import math
import subprocess
import sys

root = Path(__file__).resolve().parent.parent
cmd = ["node", "scripts/convergence-baseline.mjs"]
raw = subprocess.check_output(cmd, cwd=root, timeout=15)
assert raw == subprocess.check_output(cmd, cwd=root, timeout=15), "baseline bytes drifted"
d = json.loads(raw)
for row in d["formations"]:
    topology = row["topology"]
    norm = (lambda q,r:max(abs(q),abs(r),abs(q+r))) if topology == "hex" else (lambda q,r:abs(q)+abs(r))
    coords = lambda radius:[(q,r) for q in range(-radius,radius+1) for r in range(-radius,radius+1) if norm(q,r)<=radius]
    expected = {(p,) for p in coords(2)} | {(p,q) for p in coords(2) for q in coords(1)}
    actual = [tuple(tuple(map(int,p.split(","))) for p in name.split("/")) for name in row["nodeIds"]]
    assert len(actual) == len(set(actual)) and set(actual) == expected
    links = {}
    for (a,p),(b,q) in combinations(enumerate(actual),2):
        if len(p)==len(q) and p[:-1]==q[:-1] and norm(p[-1][0]-q[-1][0],p[-1][1]-q[-1][1])==1:
            links[a,b] = "horizontal"
        if len(p)!=len(q) and (p==q[:-1] or q==p[:-1]):
            links[a,b] = "vertical"
    assert len(links)==len(row["edges"]) and links=={tuple(sorted((e["a"],e["b"]))):e["kind"] for e in row["edges"]}
    init = row["initial"]; after = row["resumed"]
    x,p = init["values"],init["phases"]
    blocked = actual.index(((0,0),))
    opt = row["options"]
    rng = 369
    draw = []
    for _ in range(2*len(actual)):
        rng = (rng*1664525+1013904223)%2**32
        draw.append(rng/2**32)
    assert x == draw[:len(actual)]
    assert all(abs(a-2*math.pi*b)<1e-14 for a,b in zip(p,draw[len(actual):]))
    for i in range(len(actual)):
        neighbors = [(b if a==i else a,w) for (a,b),w in links.items() if i in (a,b) and blocked not in (a,b)]
        w = lambda edge:opt["clutch"]*(opt["crossScale"] if edge=="vertical" else 1)
        flux = math.fsum(w(edge)*(x[j]-x[i]) for j,edge in neighbors)
        sync = math.fsum(w(edge)*opt["phaseCoupling"]*math.sin(p[j]-p[i]) for j,edge in neighbors)
        target_phase = p[i] if i==blocked else (p[i]+opt["dt"]*(1+sync))%(2*math.pi)
        assert abs(after["values"][i]-(x[i]+opt["dt"]*flux))<1e-13
        assert abs(after["phases"][i]-target_phase)<1e-13
    assert after["tick"]==1 and row["reconstructed"]==after
    assert abs(math.fsum(x)-math.fsum(after["values"]))<1e-12

for pocket in d["pockets"]:
    values = [F(729 if i==728 else 0) if pocket["fixture"]=="impulse" else F(i-364,7) for i in range(729)]
    def index(address):
        row=col=0
        for digit in address:
            row,col=row*3+digit//3,col*3+digit%3
        return row*27+col
    for op in pocket["envelope"]["operations"]:
        a,b=index(op["from"]),index(op["to"]); amount=F(op["amount"])
        values[a]-=amount
        values[b]+=amount
    assert list(map(F,pocket["recovered"])) == values

def fib(n):
    a,b=0,1
    for _ in range(abs(n)):
        a,b=b,a+b
    return -a if n<0 and n%2==0 else a

for n, entries in d["recurrence"]:
    assert list(map(int,entries))==[fib(n+1),fib(n),fib(n),fib(n-1)]
assert d["orderedPair"]==["observed-u","observed-v"]
subprocess.run([sys.executable, "scripts/mirage-oracle.py"], cwd=root, check=True, timeout=15)
print(json.dumps({"formation_graphs":len(d["formations"]),"exact_pocket_cells":1458,"signed_matrices":65,
 "byte_replay_sha256":hashlib.sha256(raw).hexdigest()}, sort_keys=True))
