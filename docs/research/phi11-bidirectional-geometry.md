# Φ11 · Bidirectional Relational Geometry

**Status:** exact integer reference for one example; broader proposals are open.
The research framing synthesizes Michael's question list and his December 15
discussion of inward geometry and mathematical shadows. It does not identify
the authors of the outside screenshots or assert common scientific findings.

## First witness: Fibonacci in both directions

Use the column state `x_n = (F(n+1), F(n))` with `x_0 = (1,0)`.
Define `Q = [[1,1],[1,0]]` and `Q^-1 = [[0,1],[1,-1]]`.
Their product in both orders is the identity, so `x_n = Q^n x_0` is defined for
every integer n. The recurrence gives `F(-n) = (-1)^(n+1) F(n)` for n ≥ 1.
In particular, `x_-1 = (0,1)`, `x_0 = (1,0)`, and `x_1 = (1,1)`:
the scalar zero at index 0 does not make the state stationary.

The determinant is −1, so det(Q^n) = (−1)^n. Odd powers reverse orientation
in the fixed two-dimensional real coordinate frame; all powers preserve area
magnitude. That does not preserve lengths. The roots of the characteristic
polynomial t² − t − 1 are φ = (1 + √5)/2 and ψ = −1/φ. For positive n,
one forward eigenmode expands while the other contracts and alternates sign.
The product φ^n ψ^n equals (−1)^n, exactly; the determinant does not require a
floating-point eigenvalue computation. In reverse evolution the growth and
decay swap. A spiral or gear drawing is an analogy, not a rotation derived
from Q. No torque or physical time reflection has been demonstrated.

## An observation that loses information, and one that recovers it

Let π(u,v) = v. States (2,3) and (9,3) have the same first observation; a
single view cannot distinguish them. With the known Q, observing the same
coordinate again after one step gives π(Q(u,v)) = u. The paired observation
map is therefore (v,u), and the reference reconstructs the original state
by swapping those two readings. Recovery depends on the specified operator,
exact readings and independent constraints, not on recursion alone.

This gives Altermath two representations to compare (the state and its
observations), Blobble Gears a precise forward/inverse composition example,
and Pocket/Hologram Mesh a candidate observability question for a later
experiment. Φ10 exact pocket replay remains separate. A general lens
`O_i = π_i(G)` needs a declared state space, admissible observation maps
and a rule for when two hidden structures count as the same.

## Research register

These are questions with entry tests, not outcomes.

| Layer | Question | First check or boundary |
| --- | --- | --- |
| Foundations | Can mathematics and physics be represented through lenses of one relational object? | Start with one finite state space and explicit maps. Report what the maps drop. |
| Foundations | Can absolute arithmetic, Frobenius, p-adic mathematics and quantum geometry connect? | Define the ring and characteristic, and give an example where the candidate maps commute or fail. |
| Foundations | Can complex and quaternionic orientation arise from relational algebra? | Derive multiplication in a specified real algebra and test associativity, orientation and quaternion noncommutativity. |
| Representation | Can spectral geometry and recursive memory recover hidden information? | Test distinguishability with deliberately colliding observations and report what extra observations resolve. |
| Information | Can quantum computation avoid exponential state vectors? | Specify the restricted state/circuit class, error tolerance and cost. Compare with [Vidal's restricted-entanglement construction](https://arxiv.org/abs/quant-ph/0301063); no generic compression claim. |
| Information | Can shared relational states carry a message without a separate mediator? | Specify sender choices, receiver statistics and channel assumptions. In standard quantum mechanics, entanglement alone does not signal: a trace-preserving operation on one subsystem leaves the other subsystem's reduced state unchanged. |
| Information | Can multiple observation systems reconstruct an entire hidden quantum network? | State measurement access and equivalences; test identifiability against indistinguishable hidden networks first. |
| Dynamics | Can physical time reflection emerge from Hamiltonian dynamics? | Specify a Hamiltonian and time-reversal map; inverse discrete iteration alone is not that demonstration. |
| Dynamics | Can one gravitational operator explain rotation and lensing together? | Define independent predictions for both observables and compare on held-out data before fitting additional terms. |
| Dynamics | Can the Standard Model, relativity, quantum mechanics and information theory be unified? | Keep open until a model recovers existing predictions and gives a discriminating test. |
| Verification | How should Lean 4, Mathlib, Z3 and independent computation contribute? | Prove exact signed-index and determinant lemmas in Lean; use Z3 only for explicitly finite counterexample searches, and compute independently. No Lean or Z3 result is claimed here. |

Proposed exponential uncertainty suppression, consciousness-driven time
dilation, mass–energy equivalence as inward geometry, and lattice locking
as hidden-state protection are not results of this model.

## Reproduce

`node --test test/bidirectional-geometry.test.js`

This bounded reference uses BigInt and checks inverses, signed recurrence,
composition, determinant parity, collisions and observable-state recovery.
It is not a quantum simulation or a physics experiment. Next: choose a
small exact pocket state, freeze a family of observation maps, and produce
both reconstruction witnesses and explicit indistinguishable pairs.
