# ΦConvergence369 — mission lock (R00)

Controlling operation PHIINF-CONVERGENCE369-001 v1.0, owner handoff 2026-12-20 Pacific.
Exact directive SHA-256: `6a2ed1a593797df1fcd6d697f9d91437a22e9f8e4299429560e19800ae49cf5d` (55,679 bytes, verified against the detached checker log). Checker pass is document structure verification, not science or implementation.

## Starting point

- An isolated fresh clone on Linux x86_64, Node 24.24.0 / npm 11.21.3, Python 3.12.16 and Git 2.56.1. Git clone HEAD and the GitHub default branch independently agreed on `86b8844136c84a321ddad206a66f8fbc944fc5eb`; working tree clean. `git ls-files -s` recorded the tracked objects. No tracked AGENTS.md or LICENSE found. This change grants no new license, and peer code is not vendored without checking its license.
- Existing PR #16 is the Living Musical Garden merge. Open PR query returned none at reconnaissance. No production software, external dispatch, paid services or peer writes are in scope. Application files, lockfile, workflows and research notes are not edited in R00.
- Existing Ubuntu workflow jobs: `reference` (npm ci, tests, build, benchmark) and `browser` (npm ci, build, Chromium, browser smoke). Both must be green on the exact pull-request commit before merge; verify the resulting main commit separately. Keep current branch protection, workflow permissions and required review. No direct main push, force push, or self-approval.
- Existing exact arithmetic in `src/first-machine` supplies R01/R03/R04/R07/R09. Existing `src/engine.js` provides square/hex formation, phase and clutch controls (R01/R07–R08); `src/mirage` provides exact lens observations and receipt replay (R01/R20–R24). `src/main.jsx`, exact pocket and Mirage views are preserved when extending R34. Garden is existing research documentation, not an execution capability.
- `campaign.json` freezes an initial dependency graph with 37 rung IDs and peer discovery refs. Those refs are discovery leads, not compatibility proof or even default-branch claims; pin licenses, authoritative branch heads, artifacts and commands before use. Where a rung explicitly allows a synthetic lane, a recorded source block can gate the source-backed lane without blocking the authorized synthetic lane.

## Baseline commands and observed evidence

| Command | Result |
|---|---|
| `npm ci --ignore-scripts --no-audit --no-fund` | Failed: default npm cache could not be created. |
| `npm test` | 68 passed, zero failed/skipped. |
| `npm run build` (first attempt) | Vite not available after installation failure; not a source failure. |
| `npm ci --cache ../npm-cache --ignore-scripts --no-audit --no-fund` | Pass; 17 locked packages, lifecycle scripts disabled. |
| `npm run build` (second attempt) | Pass, Vite 7.3.8. |
| `node src/benchmark.js` | Exit 0; local synthetic workload, not a hardware claim. |
| `CHROMIUM_PATH=/usr/bin/chromium npm run test:browser` | Launcher exists but target binary is missing. No local browser pass inferred. |
| `playwright-core install chromium --only-shell` (workspace cache) | Initial vendor CDN requests returned 403. |

Prior failures are retained even when a different environment passes. Fixture or source errors cannot be waived by the merge gate. An unavailable hosted gate produces an offline candidate, not a merged rung. Browser recovery, when observed, is a separate receipt. R00 leaves application and dependency bytes unchanged.

## Claim register and release control

- **Exact identities:** signed recurrences, finite combinatorics, dimension algebra and rational observation kernels apply only in declared domains. Finite numerical experiments are not formal proof.
- **Physical claim:** Zhang et al. [preprint v2](https://arxiv.org/abs/2602.12832v2) reports measured electroviscous lift and saturation, not a new fundamental interaction. R14 must resolve equation/data custody before measuring any source agreement; R15/R16 synthetic controls are different.
- **Arithmetic spectral lane:** published finite zeta-zero arithmetic and exact sieve comparisons only. No open-conjecture, cryptanalytic, physical-spectrum or causal claims. Graph spectra and sensor frequencies remain separate.
- **Numerical coincidence:** unit stripping, reverse fit and selected coefficients do not make a physical law. Naming similarities, path-pressure metrics, ANC and hologram analogies do not transfer physics or authorization.
- **Observations:** unique recovery requires an observable model under a specified noise regime; failed and ambiguous cases survive.
- **Authority:** import/receipts are data; no live queue, wallet, agent dispatch, arbitrary imported command, deployment, production or peer modifications. Final publishing is Michael's decision.

### Recovery and exact hosted starting point

- The downloaded Google Chrome for Testing **160.0.8195.19** headless ZIP was used from the disposable workspace, with observed SHA-256 `0809928b7d89fff5fbb0f135afd93b950be8d4260631eda83f9ab7bda23e5e2b`. Both existing browser smoke scripts passed (including narrow layout, replay UI and Mirage's local-only witness). The initial launch and CDN failures were not erased.
- `python3 scripts/mirage-oracle.py`: 12 rational reflections and 36 independently reconstructed fixture selections passed.
- Hosted [starting commit run 50552069466](https://github.com/MichaelWave369/PhiInfinitum/actions/runs/50552069466) was green. R00 candidate: 69 local Node tests passed, zero skips, including the locked dependency graph test.
