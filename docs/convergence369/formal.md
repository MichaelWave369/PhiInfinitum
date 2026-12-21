# R25 — bounded formal fragment and limitations

Run `python3 scripts/convergence-lemma-peer.py <clean-checkout>` against MIT PhiLemma `548a55cd24540b4b7741bd5e245c0e9b9923367d`. Its independent package checker replayed a rational linear conservation identity and a deliberately altered equation with a counterexample (positive exit 0, valid-refuted exit 2). This is a formal verification result for that tiny polynomial fragment. It is separate from the numerical solver, physics models and end-to-end JavaScript semantics. Do not infer implementation-wide proof.

No configured compatible Lean or Z3 executable was found on the selected runtime. No external solver installation was assumed. The Lean source is a proposed replay target, **NOT RUN** in this campaign; the PhiLemma executions do not stand in for Lean.
