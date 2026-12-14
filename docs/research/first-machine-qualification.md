# First Machine qualification ladder
All rungs proposed; no implementation or test pass claimed by this document.

| Rung | Deliverable | Acceptance gate |
|---|---|---|
| Φ00 | Typed domains, gear contracts, receipt schema | Definitions reviewed; existing repo interfaces audited |
| Φ01 | Twelve-phase reference operator | Exhaustive basis tests; M²=I |
| Φ02 | Complementary algebra | Projection, anticommutation, commutator and X/Z/J identities |
| Φ03 | Exact domain promotion | Rational/algebraic fixtures; unknown and invalid operations rejected |
| Φ04 | Nine-way recursive decomposition | Exact reconstruction, zero-sum residuals, adaptive bounds |
| Φ05 | Spatial/phase tensors | Dense versus factorized equivalence; DFT support |
| Φ06 | Altermath ledger | Residual and ambiguity provenance; tampering rejected |
| Φ07 | Predictive clutch | Observability, future sufficiency, unsafe disengagement counterexamples |
| Φ08 | Formation composition | Typed composition and invariant certificates |
| Φ09 | Formation discovery | Certified rewrites, bounded search, fallback |
| Φ10 | Heterogeneous execution | CPU baseline then qualified accelerator parity and measured costs |
| Φ11 | Adversarial workloads | Irreducible data, nonlinear coupling, rounding, invalid certificates |
| Φ12 | Unified machine | Reproducible end-to-end evidence and independent review |

First implementation: small exact CPU reference using rational arithmetic; compare against optimized conventional diagonal, tensor, sparse and multiresolution implementations, not just dense matrices. Measure memory, runtime, setup cost, certificate cost and errors. GPU/NPU acceleration is conditional on actual backend access and parity. No WaveLab access assumed.

Evidence statuses: proposed, derived under assumptions, tested, formally checked, independently reviewed. Record theorem statements, domains, assumptions, test seeds, tool versions, hashes, counterexamples and unresolved obligations. Formal proof artifacts must be checked for axioms and statement fidelity; compilation alone is not acceptance.

Keep human review and merge authority. Do not claim new mathematical discoveries merely from combining known structures.
