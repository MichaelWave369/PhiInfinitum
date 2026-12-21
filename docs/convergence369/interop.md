# R33 — known peer replays and clean evidence handoff

Observed local peer executions (read-only checkouts, no network at runtime):
- Altermath: `node --test tests/abl-belt.test.mjs` at the exact candidate pin, 11 pass. Capability is local ABL behavior; no general ABL import here.
- Fibfinity369: 259 checked signed matrix/pair cases; 27 peer-only deck records replayed.
- PhiEquivalence: actual issuer and independent verifier succeeded on exact value, changed subject refused (exit 2).
- PhiLemma: independent verifier passed scoped positive certificate (exit 0) and replayed a valid refutation (exit 2).
- XiPhiOmega: JS/Python 373 valid byte vectors, 11 rejected values and 104 rejected frames; no live route or JSON substitution.

The typed capability map also explicitly marks every unverified fixture-only or deferred peer. A Vessie/Office review export consists of fixed redacted text, a digest and REVIEW_ONLY / NONE. Import performs format/custody checks only. It cannot authenticate a sender, access the network, write another repository or create a task.
