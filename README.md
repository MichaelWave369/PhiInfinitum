# ΦInfinitum — Recursive Holographic Formation Machine

**Operation First Formation · R0.1.0 candidate · PHI369 Labs**

A research platform for programmable computational formations: recursive pockets, geometric symmetry, weighted clutch coupling, phase dynamics, and reconstructible state. Start with a transparent CPU model and measure before optimizing.

## Run the laboratory

Requires Node.js 22.12+ (Node 24 recommended).

```sh
npm ci
npm run dev
# Open the local URL printed by Vite.
npm test
npm run build
npm run benchmark
```

The React/SVG laboratory runs locally with no runtime network services. Change square/hex topology, root radius and recursion depth; run or single-step; adjust horizontal/vertical coupling and phase coupling; rotate/mirror state; select and disengage individual pockets; descend into nested formations; inspect telemetry and export a JSON snapshot. Reset restores the seed and default controls. A topology/seed change starts a new formation.

Browser verification: run `npx playwright-core install chromium`, start `npm run preview -- --port 4173`, then `npm run test:browser` in another terminal. Use `CHROMIUM_PATH` if using an existing browser.

## First Machine

[Φ04 · Pocket Square](docs/research/phi04-pocket-square.md) splits and reconstructs bounded rational grids exactly. Open **Exact Pocket Explorer** in the lab to drill through a corner impulse or signed rational ramp. At a leaf, the **Exact pocket clutch** transfers a rational amount to a sibling or any other leaf by its address, with a before/after receipt and a reset. Export a pocket replay and verify it locally from a fresh session or with the offline CLI below. In the browser, step through a verified replay to compare the nine top-level pocket means before and after each transfer. The explorer is separate from the floating-point formation simulation.

```sh
node scripts/verify-pocket-replay.mjs phiinfinitum-pocket-replay-v1.json
```

[Φ11 · Bidirectional Relational Geometry](docs/research/phi11-bidirectional-geometry.md)
adds an exact signed-index Fibonacci model and an observation/reconstruction
experiment, plus a research register for the broader questions.

## Operation ΦMirage — First Reflection (M01 candidate)

The Observatory below Exact Pocket Explorer compares two bounded synthetic lenses, exact mirror transforms, rank/nullity, and explicit local receipt replay. See [M01 contract and implementation evidence](docs/research/mirage-m01.md). This is a partial research candidate, not a verified release.

## Research boundary

This is an explicit graph diffusion and coupled-oscillator model, not a new physical theory, proof of holography, intelligence, or speedup. Decimal scale labels represent hierarchy, not physical sizes. Symmetry reconstruction is reversible permutation, not recovery of arbitrary missing information. Fixed isolation addresses can break symmetry. The UI is a view into real reference state, not a separate physics simulator.

See [controlling scope and model](docs/first-formation.md), [verification protocol](docs/verification.md), and [implementation receipt](docs/receipt.md).

## Operations

| Operation | Status |
|---|---|
| First Formation | CPU reference + interactive laboratory candidate |
| First Tessellation | Initial square/hex graph implemented; matched-size experiments deferred |
| First Resonance | Initial coupled phases implemented; rhythmic attention and neuroscience validation deferred |
| First Engagement | Initial weighted and per-pocket clutch implemented; dynamic edge rules deferred |
| First Projection | Reversible discrete symmetry implemented; higher-dimensional projection deferred |

XiPhiOmega, Altermath, Nested Bubble/Blob Gear, Infinite Pocket Square Hologram Mesh, PhiStream, PhiGenesis, and PhiEpisteme are intended research relationships, not imported dependencies. Rust, CUDA, OpenCL, NPU and external repository integration are deferred pending independent validation and profiling.

Human release authority remains with the creator.

