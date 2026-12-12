# Forge receipt — FF-0.1 candidate

Prior source: empty target repository, seeded with a README on main. Specification: conversation-authorized first milestone, frozen in first-formation.md. No external Phi systems modified.

- Implemented: bounded deterministic CPU graph engine, React/SVG laboratory, JSON evidence export, nine configuration benchmark, test suite, CI workflow.
- Executed locally: Node v24.24.0, Linux, npm offline install (pinned cached packages), npm test (8/8 test groups), npm run build (Vite production bundle), 27 benchmark trials (all exact reconstruction, max scalar mass error 4.2633e-14).
- Browser smoke attempted locally; blocked by missing Chromium binary behind /usr/bin/chromium launcher. CI contains browser installation and smoke test against the built preview; do not claim it passed until CI reports it.
- Dependencies: React/ReactDOM 19.3.1, Vite 7.3.8; Playwright Core 1.66.0 development-only. Lockfile included. Engine itself has no runtime dependencies.
- Scope decisions: finite depth 1–3; wall-clock benchmark is descriptive, not a controlled speedup claim. The initial CPU reference uses JS; native Rust and accelerator work, live cross-repo integrations, higher-dimensional math, and all scientific claims deferred.
- No mocks of live external services. Candidate simulation is an explicit numerical model, not a physical experiment.
- Rollback: discard candidate branch / close draft PR; seeded main remains intact.
- Handoff status: candidate prepared for independent Wayne Rider proving-ground verification. No independent verification or release claim is made by Forge.
