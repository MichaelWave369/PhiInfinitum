# Operation ΦMirage M01 — First Reflection
**Candidate 0.1; bounded partial implementation.** Control: PHI-MIRAGE-SPEC v0.1 Draft, SHA-256 6e36100b22b2bae6568c6440a5fa9a65726d2e6fc94c307988594e45a567df37. Base: 0b4b2833ac52ed3b6e034964df648eccc71cfd9a. Human release owner: Michael Wave Hughes. See the [controlling specification](mirage/Operation_PhiMirage_v0.1.md) and [specification checker log](mirage/Operation_PhiMirage_v0.1_Checker_Execution_Log.md).

## Scope freeze and requirements
Current implementation authorization is limited to ΦInfinitum; no other repo changes, release, remote workflow dispatch, inference or runtime network calls. Prior Φ04–Φ11 sources untouched. Main entry gets one additive Observatory below the pocket explorer. New exact rational reflection, composition, fixed synthetic lenses, bounded Gaussian elimination and pocket path adapters use existing Rational and Φ11 APIs; no dependency changes.

| Requirement | Status | Evidence / gap |
|---|---|---|
| FR-01 | Executed locally | rational reflection, involution, composition with unit tests and Python oracle; arbitrary symbolic Lean proof deferred |
| FR-02 | Executed locally, partial | existing pocket impulse paths and logical visited count; instance recursion/deduplication deferred |
| FR-03 | Executed locally | immutable fixture, masks, revision mismatch refusal |
| FR-04 | Executed locally | rank/nullity, particular solution, basis, conflict; resource refusal throws rather than structured unknown |
| FR-05 | Partial | offered/selected/omitted via row counts; matched timing/memory experiments deferred |
| FR-06 | Partial | synthetic coordinate-specific verifier, independently recomputed oracle; shared fixture observation code, not a general independent verifier |
| FR-07 | Executed locally, partial | canonical exact byte replay, digest pin, no authority; fixed built-in fixture and base pin, not candidate commit attestation |
| FR-08 | Implemented, unable to verify frontend | React view, mirror, pocket drill, input controls, download/paste replay; browser smoke authored but not run |
| NFR-01 | Executed locally | deterministic canonical bytes and replay |
| NFR-02 | Partial | rational operation bit checks, 16 variables/32 rows, depth 3, 256 KiB receipt; existing bounded pocket code; recursive instance cap not applicable until instances implemented |
| NFR-03/04 | Unable to verify in full | no new runtime dependencies; UI keyboard controls present; full build and browser regression blocked |

The four built-in observation fixtures are canonical Triad, Ambiguous Twin, Contradictory Readings (labelled injection), and Φ11 Time Pair. Pocket Impulse is a separate existing Φ04 synthetic fixture shown alongside them; it is not part of the linear solver. The mirror visual converts exact strings to numbers at display edge only (built-in integer points); no physical or rendering acceleration claim. Guardian verdict checks these fixed axes, not arbitrary input matrices and not authority. Replay pin is expected out-of-band, not signature or external attestation. No real data, grants, autonomous actions, or external services.

## Build receipt / Wayne handoff
Read-only repo query returned base above and no open PRs, no mirage named branch. Root AGENTS.md returned not found; local unpublished work cannot be inspected. HTTPS git clone failed certificate verification (not bypassed); selected files fetched by pinned GitHub connector and materialized locally. This was not a complete checkout. 
- Baseline: Node 24.24.0, selected existing pocket and bidirectional tests 10 passing.
- Candidate: node --test test/*.test.js (17 tests: 10 selected regressions + 7 new, 0 failures).
- python3 scripts/mirage-oracle.py: 12 exact rational reflection cases and 36 fixed observation selections reproduced by separate Fraction implementation.
- npm ci --offline --ignore-scripts: failed ENOTCACHED (Vite 7.3.8 not cached). npm run build: vite not found. Existing full suite and browser smoke not executed.
- scripts/mirage-smoke.mjs authored for future local built preview. No browser result claimed.
- Lean 4/Z3 packages and matched budget benchmarks deferred; no proof or speedup claims. No production/security certification.
- Rollback: revert only the additive entry and new files in the candidate branch; do not reset another checkout or remove user work.
- Wayne requested next: independent read-only review, full dependency-resolved checkout tests/build, browser smoke, negative controls and formal checks if separately approved. No merge or deployment authority.

## Reproduce
```sh
node --test test/mirage.test.js
python3 scripts/mirage-oracle.py
npm test
npm run build
# with built preview running locally on port 4173:
node scripts/mirage-smoke.mjs
```

## CI correction 2026-12-17
Both initial hosted runs ([push #59](https://github.com/MichaelWave369/PhiInfinitum/actions/runs/50157654961), [PR #60](https://github.com/MichaelWave369/PhiInfinitum/actions/runs/50157719982)) passed reference tests/build/benchmark but failed Chromium at `browser-smoke.mjs:16`: the legacy partial-name `Parent` locator matched both the original `↑ Parent` and the new Mirage `Parent` button. Rename Mirage navigation to `Up Mirage pocket`, make the legacy selector exact, constrain responsive grid/control widths, and chain the existing Mirage smoke after the unchanged legacy assertions. New CI results pending. No mathematical changes, no removed assertions or workflow changes.
