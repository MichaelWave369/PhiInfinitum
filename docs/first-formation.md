# FF-0.1 — Operation First Formation

## Authority / freeze receipt

Scope: Michael Wave's approval in conversation to build PhiInfinitum, following the proposed nine-pillar architecture and five operations. This is the bounded first milestone, not authorization to declare later operations independently proven. Repository initially empty; no existing implementation displaced. CPU JavaScript is the executable reference and React is the UI. Rust/accelerator work was proposed for later, not silently replaced.

| ID | Requirement | Implementation | Verification |
|---|---|---|---|
| FF01 | Square and hex adjacency | engine buildGraph | topology counts and direct reference |
| FF02 | Recursive pockets + decimal addresses | graph paths, depth 1–3; scale labels | node/edge/count checks; nested UI |
| FF03 | Weighted clutch and isolation | horizontal/vertical edges, disabled addresses | zero coupling, frozen pocket, mass tests |
| FF04 | Phase resonance | antisymmetric sine coupling | phase bounds and equal-phase checks |
| FF05 | Rotation/reflection | D4/D6 action on each path coordinate | exact reconstruction, graph automorphism, equivariance |
| FF06 | Live interactive lab | React/SVG engine controls | build and browser smoke |
| FF07 | Reproducibility and evidence | fixed seed, snapshots, nine configurations | seeded tests, benchmark trials |
| FF08 | Claim separation and future scope | docs + UI disclosures | human review |

## Mathematical definition

The root grid is a finite square Manhattan ball or hexagonal axial-coordinate ball, radius 1–3. Each pocket may contain a radius-one child patch; depth 1–3. Each node has a canonical path of local coordinates, parent ID, level, and symbolic scale 10^(-level). Maximum graph size is 2,109 pockets (37 × (1+7+49)). Edges join adjacent siblings or parent and child, not arbitrary cells across patches.

Each node has a real scalar x and wrapped phase theta. An undirected horizontal edge has weight c; vertical edge weight c*v. A disabled endpoint removes the edge. Synchronous explicit Euler (dt=0.04 by default):

- x_i' = x_i + dt SUM_j w_ij (x_j - x_i)
- theta_i' = wrap(theta_i + dt [1 + k SUM_j w_ij sin(theta_j - theta_i)])

Disabled nodes retain scalar and phase. The maximum degree is at most 14, yielding dt*weightedDegree <= 0.56, so the scalar update is a convex combination; symmetric flux conserves total scalar in exact arithmetic. Floating-point roundoff remains. Phase coherence is the magnitude of the mean unit phasor, not an intelligence score. A disengaged parent does not automatically disengage descendants.

D6/D4 operations act on every local coordinate in a node's path. They are graph automorphisms in the unclutched-address-independent graph. A fixed disabled map need not be invariant under these operations. State reconstruction stores no compression guarantee: it applies an inverse permutation. No arbitrary missing-data reconstruction is claimed.

The nine research pillars span recursive geometry, blob execution, gear/clutch relations, Altermath, resonance, tessellation, symmetry, reconstruction and emergence. R0.1 implements bounded instances of geometry, relations, resonance, tessellation and reversible representation; blob execution semantics, Altermath integration, higher-dimensional projection, physical holography analogies and emergence research remain deferred.

## Non-goals

No cloud service, no dependency on other Phi repositories, no model training, no unbounded depth, no GPU, no proof of comparative speedup, no physically meaningful decimal scale implied. No final release authority.
