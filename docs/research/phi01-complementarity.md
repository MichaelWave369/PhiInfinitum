# Φ01 — First Complementarity candidate
PR #3 merge confirmed; existing exact rational gear contracts reused without modification. This isolated CPU module implements the diagram interpretation documented in first-complementarity.md, not Jeff's original canonical 011 or 01−1 operators.

For k in Z/12, m_k=(-1)^floor(k/2). M acts diagonally; S^s maps basis e_k to e_(k+s mod 12). Both are rational-linear signed permutations, so squared norm is preserved and M²=I, S^12=I. Rotation inverse is S^-s. These algebraic arguments apply to all rational vectors; runtime checks are not formal proof certificates.

Six test cases include all twelve modulation basis vectors, 144 rotation/basis combinations, twelve successive unit rotations, exact mixed rational states and invalid inputs. Run node --test test/first-machine-phase.test.js, npm test, npm run build. No test execution or CI success claimed before evidence. Receipts retain unknown residual status under the Φ00 schema. No external integration, UI changes or performance claims. Next Φ02: complementary projections, anticommutation, commutator and X/Z/J algebra.
