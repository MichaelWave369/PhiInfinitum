"""Cross-language canonical encoding for the committed golden envelope."""
from fractions import Fraction
from hashlib import sha256
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
p = root / "docs/convergence369/wire-golden.json"
expected = p.read_bytes()
v = json.loads(expected)
assert json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":")).encode("utf-8") == expected
assert [Fraction(int(n), int(d)) for n,d in v["payload"]] == [Fraction(-2,3), Fraction(1,7)]
print(sha256(expected).hexdigest())
