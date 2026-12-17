# Operation ΦMirage — Engineering Specification & Relay Implementation Directive
**PHI369 Labs · v0.1 Draft · Observation, symmetry and reconstructible state**

## 1. Document control
| Field | Value |
|---|---|
| Document ID | PHI-MIRAGE-SPEC |
| Prior version / supersedes | None — new baseline |
| Current version | v0.1 Draft |
| Version / status | v0.1 / Draft; implementation not authorized |
| Artifact type | Engineering master specification and executable-work planning directive (not executable authority) |
| Date | 2026-12-17 (America/Los_Angeles) |
| Prepared for | Michael Wave Hughes, Relay, PHI369 Labs reviewers |
| Prepared by | ChatGPT, computational collaborator |
| Source artifact | Current Operation ΦMirage conversation; no prior specification file |
| Source basis | User request, read-only GitHub repository inspection, synthesis below |
| Checker receipt reference | §§28–29 and Operation_PhiMirage_v0.1_Checker_Execution_Log.md |
| Final artifact hash | Whole-file SHA-256 in detached execution log to avoid self-reference |

### Classification legend
Epistemic classes: **Fact** (supported), **Assumption** (provisional prerequisite), **Hypothesis** (testable proposition), **Engineering proposal** (design, not implementation), **Symbolic interpretation** (metaphor). Maturity: **Normative** (controlling boundary), **Candidate** (awaits decision/test), **Exploratory** (research possibility), **Deferred** (outside current scope). All designs below are Candidate unless explicitly marked Normative; existing repository capabilities are observations of code/documentation, not independently reproduced results.

## 2. Executive summary
ΦMirage studies what a system actually contains, what a lens makes accessible, what an observer elects to process, and what the observer can reconstruct. Magic supplies the analogy; exact algebra, finite state machines, rendering and independent evidence supply the engineering. First build a bounded, offline Observatory within a new, isolated ΦInfinitum research slice (working name ΦMirage M01; do not claim the Φ12 slot before a fresh audit). Reuse its established exact pocket and bidirectional observation machinery rather than building a rival formation engine. Extend later by inert, explicit evidence contracts to PhiMadaPrime, PhiBot, PhiTrip, ΦLemma, HogΦ and XiPhiOmega.

The canonical state must remain invariant under view changes. Selection may reduce work but does not make unselected information false, absent, authorized, or safely dispensable. A reconstruction may be unique, ambiguous, inconsistent, or indeterminate; ambiguity is a result, not an error to hide. No physical holography, universal compression, consciousness, quantum advantage or general inference speedup is established. No repository changes, test execution, model launches, workflow dispatch or deployment authorized by this specification.

## 3. Problem and context
Two observers can share a scene while looking in different directions. In ordinary software, the common world state and individual render state should be distinct; culling is not deleting an object. Analogously, an agent can retrieve subsets of evidence without rewriting source truth. Reflection lets one object produce multiple views; recursive pocket addressing supports bounded selective refinement. The missing experiment is to combine these ideas with measurable reconstruction ambiguity, matched-budget processing, and a transparent verification boundary.

### Read-only source audit (2026-12-17)
The following mainline snapshots are the latest commits returned by GitHub's recent-commit query; named READMEs, docs and selected implementation files were inspected. These are not exhaustive working-tree or branch audits. Open PR search was performed independently for each reachable repository. Recheck before work because the fleet is live.

| Repository and baseline (click commit) | Existing implementation/evidence | Scope reservation |
|---|---|---|
| [ΦInfinitum](https://github.com/MichaelWave369/PhiInfinitum/commit/0b4b2833ac52ed3b6e034964df648eccc71cfd9a) | PR #14 merged Φ11; React/SVG CPU lab, discrete mirror/rotation, clutch and phase; exact Φ04–Φ10 pockets, replay, refinement; Φ11 collision and two-observation recovery | Primary host; extend by additive isolated modules only; do not edit existing pocket packet format or replace First Formation |
| [PhiMadaPrime](https://github.com/MichaelWave369/PhiMadaPrime/commit/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae) | PR #155 PDFPhi bounded executor merged; model planner, Aptitude, Academy M08 activation evidence review, M09 architectural evolution, guarded office, PhiStream, ANC simulation | **Open draft [#156](https://github.com/MichaelWave369/PhiMadaPrime/pull/156)** private mailbox handoff. Freeze all Office integration, native bridge, mailbox, approval, runner, XI Room and payroll changes |
| [PhiBot](https://github.com/MichaelWave369/phibot/commit/cd5c5f5c406e5788b8ad9fa34ab20aeaab4353bd) | PR #64 Foundry specialists; governed local model/tool gates; PHIBOT-38–43 exact-source review, local doc proposal/apply/commit, read-only CI evidence | Later evaluation fixture adapter, not a new runtime, tool or training job |
| [PhiTrip](https://github.com/MichaelWave369/PhiTrip/commit/2ae1d67b3fdfae4b877e3242f82aebc87f9d04f5) | PR #17 R0.17 Share Clips; C++23 SDL3 GPU/HLSL/Vulkan; recursive kaleidoscope, nested pockets, trails, symmetry, procedural render | Do not duplicate shader formations or change audio/capture/share/saver paths |
| [ΦLemma](https://github.com/MichaelWave369/PhiLemma/commit/548a55cd24540b4b7741bd5e245c0e9b9923367d) | Exact rational polynomial certificates with separate checker, Altermath examples incl. scalar involution, reflection and projection linearity | Reuse eligible scalar identities; no implication it supports all linear algebra or Lean |
| [XiPhiOmega](https://github.com/MichaelWave369/XiPhiOmega/commit/6d9266b4d19ee69639f89c497e0ff741f84eeaf3) | XPO-003 addresses, XPO-005 replay, XPO-006 separate permits, INFINITUM-001 finite Boolean radical/core reduction and common observation-core proposal | Independent reference interoperability only; no schema mutations or assumed external endorsement |
| [HogΦ](https://github.com/MichaelWave369/HogPhi/commit/c6242c0aa1ca4a04ba741189453ddfa764516035) | HΦ01 offline admission validation; curriculum/exam/registrar are future gates | Optional synthetic exercise bank; no enrollment, credit or qualification on Mirage score |
| [PhiAITrace](https://github.com/MichaelWave369/PhiAITrace/commit/0ef3b77edf6de575520684c0766f32fc891229c7) | Distinguishes observed network attempts, inferred purpose and unknown execution; local optional ledger | Borrow epistemic labels, not surveillance or runtime dependencies |
| PhiPantheon | README/commit fetch 404, PR search 422; existence/access not resolved | No dependency assumed; re-audit if requested |

No open PRs returned for reachable inspected repos except PhiMadaPrime #156. Branch search first page returned historical ΦInfinitum relay/phi04–phi11 and research branches, PhiTrip R0.14–17 and prior effects, PhiBot Foundry and capability ladder branches, Office model/academy branches; paginated results for Office and PhiBot were not exhausted. Presence of a branch does not imply live development; absence of PRs does not imply no unpublished work. Code search was incomplete (no hits for some known code and PhiTrip rate limit); direct pinned file reads confirmed relevant implementations. No assumptions about local unpushed work or concurrent agents.

### High-value source anchors
- [Φ11 design and research register](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/docs/research/phi11-bidirectional-geometry.md), [implementation](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/src/first-machine/bidirectional-geometry.js), [tests](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/test/bidirectional-geometry.test.js): integer Fibonacci Q and inverse, determinant parity, collision (2,3)/(9,3), recover by observing next state. Index bound 4096. Existing test source, not a rerun.
- [Φ04–08 pocket contracts](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/docs/research/phi04-pocket-square.md), [pockets.js](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/src/first-machine/pockets.js), [tests](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/test/first-machine-pockets.test.js): Rational, decomposePocketSquare, reconstructPocketSquare, inspectPocketSquare, transferPocketLeaves. Depth 0–3, nine children, eight residuals; N coefficients for N cells, explicitly not compression.
- [ΦInfinitum verification](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/docs/verification.md) and [package scripts](https://github.com/MichaelWave369/PhiInfinitum/blob/0b4b2833ac52ed3b6e034964df648eccc71cfd9a/package.json): Node >=22.12, React and browser smoke; matched workloads required.
- [Office M08](https://github.com/MichaelWave369/PhiMadaPrime/blob/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae/docs/metamorphosis-m08.md), [Academy](https://github.com/MichaelWave369/PhiMadaPrime/blob/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae/docs/desk-academy.md), [routing](https://github.com/MichaelWave369/PhiMadaPrime/blob/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae/docs/model-routing.md), [Aptitude](https://github.com/MichaelWave369/PhiMadaPrime/blob/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae/docs/aptitude.md), [Working Office](https://github.com/MichaelWave369/PhiMadaPrime/blob/d7dfcbc74548c2962266cd3ce3c3c87657bb3cae/docs/working-office.md): review-only evidence, digest pinning, separate native approvals, public read-only vs private local.
- [PhiBot specialist suite](https://github.com/MichaelWave369/phibot/blob/cd5c5f5c406e5788b8ad9fa34ab20aeaab4353bd/model-foundry/SPECIALISTS.md), [README](https://github.com/MichaelWave369/phibot/blob/cd5c5f5c406e5788b8ad9fa34ab20aeaab4353bd/README.md): nine local models and bounded synthetic artifacts; not evidence of general cognition.
- [PhiTrip shader](https://github.com/MichaelWave369/PhiTrip/blob/2ae1d67b3fdfae4b877e3242f82aebc87f9d04f5/shaders/trip.frag.hlsl): recursive kaleidoscope and symmetry_map; [build](https://github.com/MichaelWave369/PhiTrip/blob/2ae1d67b3fdfae4b877e3242f82aebc87f9d04f5/CMakeLists.txt).
- [ΦLemma Altermath source](https://github.com/MichaelWave369/PhiLemma/blob/548a55cd24540b4b7741bd5e245c0e9b9923367d/examples/altermath.philem); [XiPhiOmega INFINITUM-001](https://github.com/MichaelWave369/XiPhiOmega/blob/6d9266b4d19ee69639f89c497e0ff741f84eeaf3/docs/INFINITUM-001.md). Distinct formulations: common observation core vs kernel intersection; do not equate them.

## 4. Intended users and stakeholders
Michael: project and release decision authority. Relay: implementation proposer after explicit authorization, no inferred dispatch or publication authority. Mathematical reviewer and independent Wayne Rider verifier: proposed roles, not confirmed assignments. Learners: use synthetic experiments and accessible display. Other repository maintainers: must consent to integrations; no claim of affiliation. Guardian is a verification role and deterministic admission boundary, not a new privileged agent.

## 5. Goals and success criteria
| ID | Goal | Candidate acceptance evidence |
|---|---|---|
| G-01 | Exact mirror algebra | Reflection involution, isometry, orientation and composition tested and formalized in bounded exact model |
| G-02 | Recursive shared geometry | Existing pocket round-trip unchanged; leaf view and seed transforms produce correct identifiable instances under fixed caps |
| G-03 | Multi-observer observability | Rank, nullity, unique/ambiguous/inconsistent/unknown statuses agree with independent oracle; collision witness |
| G-04 | Attention accounting | Matched full/selective trials record actual work, overhead, misses and quality; no assumed acceleration |
| G-05 | Verifiable Observatory | Two views, reflection, refinement, budget, reconstruction, reveal, replay; no hidden writes; browser smoke and offline replay |
| G-06 | Preserve fleet boundaries | No integration changes in M01; exact diff review, baseline and regressions pass when authorized |

## 6. Non-goals
No new physical theory, general holographic compression, quantum state tomography, mind-reading or algorithmic manipulation of real users; no claim that observation creates existence. No covert concealment in safety UI, model preloads, background scheduling, inference, evaluation-to-payroll promotions, training, network access, new permission system, CI trigger, public release, remote writes or new cross-repository dependencies in M01.

## 7. Operating principles
- Normative: human authority; no GitHub mutations until explicit approval; separate approval for local implementation, remote publishing, CI and deployment.
- Normative: canonical state and presentation state separate; no silent change in truth; unknown is not zero.
- Normative: Guardian sees full *authorized* fixture independent of viewer budget; never bypass privacy/ACL.
- Normative: no identity, capability, policy or authority granted by a lens, reconstruction or receipt.
- Candidate: local first, exact arithmetic first, bounded work, independent verification, reproducible evidence; accessibility including keyboard navigation, non-color status, motion off.

## 8. Scope and system boundary
M01 is a synthetic, CPU-only, offline React/SVG view inside the existing ΦInfinitum lab, not a new service or production platform. Synthetic integer/rational state only; no confidential data, provider prompts or private Office ledger. One canonical fixture revision, at most two observers with independent masks plus a combined reconstruction. Existing React dependencies; no runtime fetching. Proof tools run separately in authorized reproducible development environments, not the web runtime. R0.1 design does not imply a new package release version.

## 9. Canon and terminology
| Term | Meaning / boundary |
|---|---|
| Altermath | Research framing: alternative representations and exact reversible operators; no new arithmetic law implied |
| Pocket / Infinite Pocket Square Hologram Mesh | Hierarchy of 3×3 rational pockets; finite address and depth; procedural recurrence is not physical holography |
| Blobble Gears | Symbolic interpretation of nested relational boundaries and transformations; exact boundary maps are candidate computational realization |
| Lens | Declared observation map, not an authority |
| Attention | Explicit selection or budget over available data; not a claim about neurons or model internals |
| Confluence | Combine compatible observations at one pinned revision; not mere consensus |
| Guardian | Independent invariant checker and review gate; no dispatch authority |
| Mirror | Reflection, not arbitrary inversion or physical time reversal |
| Receipt | Versioned, replayable evidence; hash integrity does not attest truth or signer |
Inherited decisions: existing Φ04–Φ11 contracts remain frozen; XiPhiOmega transport is not authorization; Office evidence/operation gates stay separate, model digest binds aptitude; PhiTrip render is procedural.

## 10. Claim-boundary register
| ID | Statement | Epistemic class | Maturity | Support / permitted wording | Prohibited overreach / test |
|---|---|---|---|---|---|
| CL-01 | A reflection can be involutive | Fact | Normative | Algebra below with nonzero normal | No claim all mirrors/gear operations are reversible |
| CL-02 | Existing pockets store N exact coefficients | Fact | Normative | Φ04 doc and test code | Not compression; measure bytes separately |
| CL-03 | Shared observations can resolve ambiguity | Fact | Normative | Stacked linear map injectivity criterion | Not arbitrary hidden-state recovery |
| CL-04 | Selective observation lowers actual resource use at equal quality | Hypothesis | Candidate | Matched trials required | No tok/s, energy or scaling promises |
| CL-05 | Blobble observer surfaces are useful | Engineering proposal | Candidate | Explicit map/interface candidate | No physical or consciousness claim |
| CL-06 | Sleight/misdirection maps to attention, indirection, encapsulation | Symbolic interpretation | Exploratory | Analogy for test design | No deceptive UI or covert user influence |
| CL-07 | Fixed exact model is adequate for first prototype | Assumption | Candidate | If invalid, revise scope before expanding | No inference about complex worlds |

## 11. Requirements and traceability
| ID | Requirement | Component / verification |
|---|---|---|
| FR-01 | Pure exact reflections; affine offset supported; reject zero normal and invalid rational | C-02; VAL-01 |
| FR-02 | Use existing immutable pocket module; deterministic addresses; cap depth and instances | C-01/C-03; VAL-02 |
| FR-03 | Keep visibility, attention, revision and access separate; stale observations refuse fusion | C-04; VAL-03 |
| FR-04 | Exact stacked matrix solve with rank, free basis, witnesses and inconsistent row; unknown on limit | C-05; VAL-04 |
| FR-05 | Record measured logical work, budget omissions, exactness and timed overhead separately | C-04/C-06; VAL-05 |
| FR-06 | Independent Guardian checks canonical digest, observation integrity and result; refuse unsafe imports | C-07; VAL-06 |
| FR-07 | Export inert replay with explicit digest, revision, limits, evidence status, no authority | C-08; VAL-07 |
| FR-08 | Interactive comparison and intentional synthetic ambiguity/reveal; no external effects | C-09; VAL-08 |
| NFR-01 | Deterministic identical canonical bytes on equal input; exact rational arithmetic in core | Replay and independent reference |
| NFR-02 | Candidate caps: 729 scalar cells, 81 displayed instances per observer, depth ≤3, lens solve ≤16 variables/32 rows, export ≤256 KiB; rational intermediates ≤1024 bits (refuse before excess); no unbounded loops | Boundary tests; caps may tighten after profiling |
| NFR-03 | Keyboard access, reduced motion, no reliance on color alone; local input validation, cancellation, explicit limits | Browser smoke/manual |
| NFR-04 | Existing tests and UI unchanged; no new dependency or outbound endpoints | Diff inspection, regression, network-deny browser check |
Trace: G-01→FR-01/FM-01; G-02→FR-02/FM-02; G-03→FR-03–04/FM-03; G-04→FR-05/FM-04; G-05→FR-06–08/FM-05–07; G-06→NFR-04/FM-08. Requirement acceptance is proposed, not executed.

## 12. System architecture
Canonical exact fixture → immutable revision → bounded projection → per-observer selection → observation packet → confluence solver → independently checked verdict → presentation and local export. Guardian reads the fixture through a separate synthetic-only verifier path, not via the renderer. Rendering converts exact values to float only at the display edge. The renderer cannot mutate canonical storage. A separate explicit fixture reset or world step creates a new revision, invalidates older observations and clears their render caches. No clock or view change is a world step.

### Nine research pillars (all Candidate)
| Pillar | Mechanism | M01 slice / later experiment | Success signal |
|---|---|---|---|
| ΦSpeculum | Mirror algebra | exact 2D reflection and two-reflection composition | exact involution and squared-distance preservation |
| ΦPerspectiva | View maps | selectable row masks, coordinate projections | collision/reveal fixture |
| ΦFocus | Explicit attention | top-k row selection with deterministic ties, budget counter | missed rows reported; matched cost-quality curve |
| ΦVeil | Partial observability | unobserved data marked unavailable; intentional synthetic occlusion | distinguish unknown, hidden-by-budget, zero |
| ΦEcho | Recursive transforms | pocket path and bounded mirrored instances | stable source ID, transform word, no copy of canonical state |
| ΦChronos | Time-indexed observation | Φ11 Q inverse and two-step observation | revision/time binding, recover known trajectory only |
| ΦConfluence | Fusion | stacked exact solve and shared observation constraints | rank, nullity, collision and inconsistency witness |
| ΦVeritas | Verification | Guardian, independent oracle, replay; Lean/Z3 plan | tampering, drift and false confidence rejected |
| ΦMirage | Integrated lab | two observer panes, canonical reveal and experiment metrics | deterministic offline replay and regression pass |

## 13. Mathematical contracts
### 13.1 Mirror algebra (Altermath / ΦSpeculum)
For x,n in Q², n≠0 and plane n·x=c, R(x)=x−2(n·x−c)n/(n·n). No square-root normalization needed. With a= n·x−c, n·R(x)−c=−a; applying again returns x. R(x)−R(y) is the orthogonal linear reflection of x−y, so squared Euclidean distance is preserved. For the linear part H=I−2nnᵀ/(nᵀn), H²=I, HᵀH=I, det H=−1 in dimension two. Affine translation is 2cn/(nᵀn). Parallel distinct mirrors compose to translation; intersecting mirrors compose to a rotation by twice their signed angle, with order determining sign. Generic angles may require irrational representation: use rational normals and exact matrix multiplication; angle is illustrative display only. Coincident mirrors give identity. Example x=(3,2), n=(1,0), c=1 → (−1,2) → (3,2). Two axes compose to (−3,−2) for c=0. Preserve object ID under transform; distinguish instance by transform word and view ID, optionally deduplicate equal canonical matrices within cap. No physical time reversal.

### 13.2 Pockets and Blobble boundaries (ΦEcho/ΦVeil)
Existing pocket model: N=9^d, internal nodes (N−1)/8. Root mean m and eight residuals per node; ninth r8=−sum(r0..r7). Child mean m+ri. Thus 1+8(N−1)/8=N coefficients: exact coordinate change, not compression. Do not reinterpret omission of a stored residual as recoverable. Use inspectPocketSquare for path 0–8 digits, zero-based raster bounds; do not scan all for preview; full validation on import/replay. A Blobble surface is an explicitly typed map L from local canonical frame to a bounded view, with scope, version, parent and transform; recursive composition has order and finite cap. Only a purely procedural repeated seed can reduce stored geometry versus explicitly duplicated copies; compare same scene and include operator/metadata costs. Arbitrary recursive cycles rejected or expanded only to explicit cap; cache keyed by fixture digest, revision, path, exact transform, policy and view. No promise of asymptotic win from array-copy or UI virtualization.

### 13.3 Observation, attention and reconstruction
Let x∈Q^n, P_i a declared m_i×n matrix, A_i a row selection matrix. y_i=A_iP_i x=M_i x. Lens equivalence x~_i x' iff M_i x=M_i x'. Stacked M and y: unique iff consistent and rank(M)=n; if consistent and rank<n, solution x0+ker(M), nullity n−rank. Derivation: any equal observation pair differs by a kernel element; stacked kernel is intersection of individual kernels. Over finite state restrictions rank deficiency need not imply ambiguity inside that restriction; M01 solver is over Q^n, bounded enumeration is separately labelled. Augmented rank greater than rank(M) means inconsistent. Refuse mismatched revisions, units, coordinate frames or invalid row IDs before solving. Never mix simulation timestamps silently. A zero-row observation yields full ambiguity, not zero state; unknown is a distinct status for caps/refusal.

Worked example x=(2,3,5), A sees (x1,x2), B sees (x2,x3). Individually rank=2/nullity=1; combined rank=3/nullity=0. If B reports (4,5), conflict x2=3 and x2=4 gives inconsistency. If B sees only x2, stacked rank=2; (2,3,5) and (2,3,6) collide. Fixed Φ11 Q=((1,1),(1,0)), π(u,v)=v: y0=v, y1=π(Qx)=u; pair (v,u) determines initial state. Derivation assumes known transition and aligned time, not generic inference or time travel. For nonlinear/noisy lenses, define feasible set and domain; defer probabilistic estimation, noise conditioning and identifiability tests.

### 13.4 Attention policy and research hypotheses
Use explicit row costs (initially unit count), stable ID tie-break and top-k deterministic selection. Budget b in [0, rows]. Record offered, selected, evaluated, omitted, invalid, duplicate rows; maximum rank, actual rank and ambiguity. In synthetic example full vs sparse row work differs; that is not model FLOP savings. Compare fixed-order, relevance and random seeded controls under same row count. Measure selection overhead, exact reconstructed coordinates, missed salient changes, disagreement, elapsed wall time and peak memory if instrumentable. Hold out fixture families; report null/negative results. H1: independent complementary lenses resolve more nullity than redundant views at equal budget; reject if controls show otherwise on declared distributions. H2: selective refinement reduces visited records under equal requested output; reject if total cost/quality doesn't improve; do not infer LLM acceleration. In a later Office experiment use retrieval and context selection with same model digest, prompt/task, output limit, seed/settings and quality rubric; Guardian retains independent allowed evidence, no hidden chain-of-thought access. No inference until separately approved.

## 14. Components and responsibilities
| ID | Component | Inputs / outputs | Owns / refusal |
|---|---|---|---|
| C-01 | Fixture store | seed → immutable state, revision, canonical digest | state; reject malformed seed, reset explicitly |
| C-02 | Exact mirror ops | rational normal/offset/point → matrix + transformed point | no persistent state; reject zero normal/overflow |
| C-03 | Pocket adapter | existing packet, address → exact means/bounds/read counts | view cache only; reject invalid depth or stale revision |
| C-04 | Observation planner | lens rows/budget → selected row IDs and omissions | observer config; reject illegal lens/cap |
| C-05 | Exact confluence solver | compatible observation packets → classification, rank, basis, witnesses | pure; invalid/inconsistent/unknown distinct |
| C-06 | Experiment harness | fixture, policies, repetitions → work metrics | local bounded in-memory measurements; unknown on unavailable metric |
| C-07 | Guardian verifier | original fixture, packets, result → independent verdict | independent expected facts; no solver/renderer authority |
| C-08 | Receipt/replay | validated envelope → canonical bytes, digest; import → recomputed verdict | no default persistent storage; refuse malformed, oversize, stale or extra fields |
| C-09 | Observatory UI | revision, view, verdict → accessible display | independent view controls; no hidden changes or network |

## 15. Interfaces and contracts
Proposed internal JSON schemas (not existing repo wire formats). Use UTF-8; rationals canonical reduced strings "p/q", q>0, integers "p"; no NaN or JS float at exact interfaces. Sort object keys recursively, preserve ordered arrays, reject duplicates/unknown fields and oversize before parse where possible. Canonicalization and SHA-256 implementation must be deterministic; browser async digest must bind exact revision and discard stale completion. Independently supplied expected digest for imports; self-hash is integrity only. No secret or actor identity fields.

| ID | Producer → consumer | Payload / precondition | Postcondition / refusal |
|---|---|---|---|
| IF-01 | store→views | mirage.fixture.v1: fixtureId, revision, dimension, rational values, pocket depth, stateDigest | immutable revision; no view mutates |
| IF-02 | planner→solver | mirage.observation.v1: fixtureDigest, revision, observerId, lensId, frame, row IDs, exact coefficients/readings, budget, omissions; synthetic fixture | equal source frame/revision; missing rows never filled with zero |
| IF-03 | solver→Guardian/UI | mirage.reconstruction.v1: observation digests, domain, status unique/ambiguous/inconsistent/unknown, rank/nullity (or null), solution/basis/witness or conflict rows, reason | verify shape and independently recompute; no fabricated confidence |
| IF-04 | verifier→export | mirage.receipt.v1: schema, source commit, fixture and observation digests, recomputed verdict, policy, limits, measured counts, checker version, evidence grade, authority=false | no code, URL, callback, grant or action field; explicit download only |

Example synthetic receipt payload (digest values omitted here as explanatory field types, not a valid import): fixture=triad, revision=0, observers=[A,B], domain=Q³, selectedRows=[A:x1,A:x2,B:x2,B:x3], rank=3, nullity=0, status=unique, x0=["2","3","5"], authority=false. Include all fields on implementation; reject illustrative incomplete input. Replay must re-derive results from pinned exact preimages, not trust summary or compare result hash alone. Receipts stay local and are never interpreted as grants.

## 16. Data flows and control flows
Data: synthetic fixture → exact canonical store → lens packet → budgeted observation → solver; Guardian independently consumes fixture+packet+result, returns verdict; UI consumes both and exposes intentional reveal; export on click canonicalizes bounded evidence. No persistence by default; local export only, user controls file retention. Control: select fixture/reset creates revision and clears stale work; pan/rotate/mask/budget only updates view; observe captures revision; solve checks all pins and caps; Guardian reject blocks verified display; explicit export only after verification. States READY→OBSERVED→SOLVED→CHECKED→EXPORTED; inconsistent is a valid checked mathematical outcome only for labelled fault injection or an independently checked inconsistent dataset; it is not a verified observation of the fixture. UNKNOWN/REFUSED distinguish resource and validation failures; reset invalidates stale results. No auto-loop. Cancel leaves prior canonical revision unchanged. Failed import leaves current session unchanged.

## 17. Governance and authority
| Action | Authority | Required evidence |
|---|---|---|
| Read repositories, plan | User's current request | This read-only audit |
| Local implementation in isolated checkout | Separate explicit Michael approval | exact base SHA, paths, no-overlap ledger |
| Synthetic test execution | approval of scoped local development/test plan | exact commands and logs |
| Real model, load/unload, runner, external workflow, private data | Separate action-specific approval under existing gates | exact model digest or workflow, resource and authorization receipt |
| Push, PR, CI, merge, release | Separate explicit approval per action | reviewed diff, exact SHA and independent evidence |
Guardian may veto unsafe claim or reject packet; cannot grant itself permissions. ΦMadaPrime existing native confirmations, Right Fit, Aptitude, First Paycheck, XI GET-only boundary and IronBridge proposals remain untouched. No automatic ANC award; simulated scores are not competency or authorization. Independent reviewer reports dissent/failure; only Michael can resolve scope and release decision.

## 18. Safety, security and privacy
No operational deception: always label synthetic illusions, view vs ground truth, omissions, confidence/status. Do not design attention diversion to hide safety messages or manipulate real users. Treat imported packets and model outputs as untrusted; schema validation, bounded arithmetic, no eval/HTML injection, no hidden fetch or telemetry. Full fixture reveal only for authorized synthetic scope; a future real-data Guardian must obey its own allowed access, not circumvent permissions. No credential or personal-data ingestion. Motion off by default or reduced-motion honored; keyboard and screen-reader friendly textual equivalent for exact values. Separate proof-tool dependency approval; pin versions and checksums, use isolated no-secret environment.

## 19. Failure modes and recovery
| ID | Failure | Containment / recovery | Test |
|---|---|---|---|
| FM-01 | Zero normal, bad rational, precision overflow | refuse, never round into exact claim | See VAL-01 |
| FM-02 | Recursion/cycle or instance explosion | bounded traversal, visible cap, no semantic deletion | See VAL-02 |
| FM-03 | Stale frame/revision, redundant/conflicting rows | refuse stale, rank deficiency→ambiguous, conflict→inconsistent | See VAL-03/04 |
| FM-04 | Budget drops key row, selection bias | report omitted set; abstain rather than invent; independent full control | See VAL-05 |
| FM-05 | Tampered packet, self-hash lies or forged status | independent replay, expected digest, reject | See VAL-06/07 |
| FM-06 | Interrupted/cancelled operation or stale async digest | compare revision, no partial commit; reset view | See VAL-06 |
| FM-07 | UI hides status or confuses reveal with state change | text labels, keyboard/manual smoke; fail release gate | See VAL-08 |
| FM-08 | Overlap, baseline drift, regression | stop, diff and replan; do not cherry-pick or overwrite concurrent work | See VAL-09 |

## 20. Validation and evidence strategy
### Validation already performed
Read-only GitHub inspection: successful selected source/document reads plus open-PR and recent-commit queries. No repository tests, builds, browser runs, Lean or Z3 proofs, benchmarks, field qualification or independent technical review performed in this turn. Existing test files and documented test results are not reproduced. Specification quality checker result is separate.

### Proposed validation
| ID | Method and fixture | Pass condition | Evidence |
|---|---|---|---|
| VAL-01 | exact rational hand examples plus randomized seeded nonzero normals, affine points, axes, invalid inputs | involution and norm equality exact; orientation checked; invalid rejected | node tests + independent Python Fraction oracle |
| VAL-02 | reproduce Φ04–10, depth 0–3, corner impulse and negative ramp; repeated transforms and cap | inspect equals independent raster; identities preserved; count/cap honest | pocket oracle and baseline replay |
| VAL-03 | same fixture two view masks, look away, changes to budget/reflection, stale revisions | canonical digest unchanged by views; mismatch rejected | transition trace |
| VAL-04 | triad unique/ambiguous/conflict; zero rows, duplicates, negative fractions, Φ11 temporal pair | exact rank/nullity and valid witness/contradiction; agree with independent oracle | fixtures, solver output |
| VAL-05 | matched sizes and identical tasks; full and top-k policies, deterministic random controls, warmups/30 repetitions; preserve failures | actual counts and uncertainty reported, quality matched or tradeoff explicit; no speed threshold until measured | raw timing JSON, environment, p50/p95, selection overhead |
| VAL-06 | mutate masks, result, seed, digest; malformed input, cancel/reset during digest | independent verifier detects mismatches; no write or permission | negative tests |
| VAL-07 | replay fresh process; duplicate keys/unknown version/oversize/wrong pin/authority=true | identical canonical bytes for valid, fail closed invalid; no import execution | receipt, replay stdout |
| VAL-08 | Chromium offline smoke, 2 views, reflection, pocket drill, budget, reconstruct, reveal, export/replay, narrow screen/keyboard | no outbound service calls, no clipping or status-by-color alone; all controls functional | screenshots + browser logs |
| VAL-09 | existing npm test/build and browser baseline before/after, exact touched-path audit | no regression; source pin stable; no unrelated changes | baseline/candidate SHA and diffs |
| VAL-10 | Lean 4 and Z3 below | checked theorem artifacts and expected finite SAT/UNSAT cases, no unknown promoted | pinned tool versions, logs, proof source |
Owners proposed: Relay implementation, separate verifier/Wayne Rider reproduction, Michael decision. No assigned external reviewer or schedule.

### Formal verification work package (ΦVeritas)
Lean 4 + mathlib candidate project in separate proof subdirectory or separate approved proof workspace, with pinned lean-toolchain and lake manifest; no runtime dependency. Specify finite-dimensional rational vector functions, nonzero normal/squared norm and affine reflection; prove via field arithmetic that R(R(x))=x; show squared norm difference invariant; for H on Q² show det=-1 and composition parity. Prove observational kernel equivalence and injectivity iff common kernel zero for finite family; exact triad and Φ11 examples; induction for 3×3 residual reconstruction and unchanged canonical state under lens/budget transitions in abstract model. Use no sorry/admit or project-local unproved axioms; audit #print axioms for theorem names, allow standard documented Lean/mathlib foundations; distinguish theorem statement from JS implementation correspondence. Proposed commands: lake build, targeted lean checking, print axioms; pin actual versions after toolchain review. No theorem claimed machine checked here.

Z3: independent SMT-LIB fixtures, QF_LRA for fixed rational lens matrices and affine reflection, e.g. distinct x,x' with same full triad observations → expected UNSAT, same A observations → SAT with witness; conflict row → UNSAT; projection-only transitions encode stateNext=state and negate invariant → UNSAT. For fixed n=(1,0), c=1, assert R(R(x))≠x → UNSAT. Do not introduce symbolic n then claim linear reasoning: variable denominators/product enter nonlinear arithmetic and require explicit scope. Bound recursion instances via finite unrolling or enumerated integer indices; no unchecked universal conclusion from bounded SMT. Use explicit timeout, classify unknown separately, validate SAT witnesses against Python Fraction; UNSAT applies only to encoding and assumptions, cross-check small instances by enumeration and Lean lemmas. Proposed command z3 -smt2 CASE.smt2 with pinned executable, timeout and output archived. No proof tool execution yet. ΦLemma already handles polynomial identities; optional exact scalar cross-check, not a substitute for Lean or SMT.

### Missing evidence
No performance measurement, no exact current full branch/worktree inventory, no WaveLab native benchmark, no live model quality, no production security assessment or browser acceptance. Claim promotion: candidate → measured fixture result after archived reproducible tests → independent replication → Michael-approved release claims, scoped to verified workloads. Report negative results and publish corrections only with authorization.

## 21. Observability and evidence receipts
Show state revision and digest, view instance count, visible vs evaluated rows, selected/omitted counts, rank/nullity, collision/contradiction, verifier status, explicit error code. Benchmark units: logical rows, pocket records visited, bytes (canonical export vs materialized equal geometry), ms (wall clock), memory bytes if available; no fabricated GPU, model or energy metrics. Each receipt records commit ID, fixture/version, limits, exact config, counts, test environment when measured, result classification and independent verdict. Do not equate SHA equality with authenticity. Retain only requested local export; user can discard. No global tracking.

## 22. Implementation phases and readiness gates
| Phase | Scope & deliverables | Entry → exit |
|---|---|---|
| P0 | read-only audit and spec | current request → review this draft; refreshed overlap map before local changes |
| P1 | pure exact core and fixture tests | approval → pinned disposable checkout, independent oracle, negative tests |
| P2 | Observatory UI and round-trip export | P1 pass → offline smoke, accessibility, existing regression |
| P3 | independent Lean/Z3 proof package and matched bench | tool approval + P1 → proof logs, reproducible oracle, no unknown promoted |
| P4 | Office/PhiBot/HogΦ inert adapter proposals only | P2–3 independent review and separately scoped approval → no-authority schemas, no live inference |
| P5 | PhiTrip visual-only reuse; PhiAITrace evidence vocabulary; XiPhiOmega interoperability; later PhiStream/PhiOS selective workloads | distinct approvals and maintainers; matched tests; no native integration assumption |
No schedule or staffing commitment; phases may stop at any gate. Keep P1–P2 narrow; P3 proof work may follow P1 but must finish before formal claims.

## 23. Dependencies and constraints
Existing ΦInfinitum Node >=22.12/React 19.3.1/Vite 7.3.8, node test runner, Playwright Chromium per current package. Existing Rational and pocket APIs; verify exact arithmetic intermediate limits against implementation. Python standard-library Fraction independent oracle proposed. Lean 4/mathlib and Z3 versions unknown; resolve/pin only after approval, record licenses, hashes, reproducible environment. WaveLab hardware context (user-reported RTX 5070, 32 GB) not required for CPU reference; later measurements need native device metadata. No cross-repo imports, no external calls, no new dependencies for M01 app. Cost/time not established.

## 24. Risks, trade-offs and alternatives
| Risk / trade-off | Chosen mitigation |
|---|---|
| Duplicate Φ04–11 or active Office development | additive ΦInfinitum seam, reuse existing exact API; no Office edits or integration until #156/concurrent work reviewed |
| Fidelity vs speed | exact core, float display only; report actual overhead, no premature GPU port |
| Separate repo vs in-place | existing ΦInfinitum research lab candidate minimizes duplication; standalone offline sandbox alternative if collision risk; do not create repo today |
| Generic solver vs bounded rational | bounded small Q model first; no arbitrary recovery or unbounded SMT |
| Privacy vs Guardian access | synthetic fixture only now; later access precisely scoped |
| False confidence from rendered visuals | exact textual result, distinct unknown/ambiguous/inconsistent statuses, independent check |

## 25. Open questions
- OQ-01: Which ΦInfinitum research number is free at implementation time? Relay must recheck before naming; blocking.
- OQ-02: Is separate proof workspace preferred vs in-repo directory? Michael decides on approval; no current installation.
- OQ-03: Are there unpushed Relay/Astra/Ori branches or private efforts intersecting these paths? Unknown; blocking any writes.
- OQ-04: What are meaningful held-out observation and real-model workloads? Defer until synthetic baseline.
- OQ-05: Is PhiPantheon accessible under a different title? Not required for M01. 
- OQ-06: Actual latency, memory savings, proof tool versions, human-participant research consent remain unknown. No deployment implication.

## 26. Relay implementation directive — copy this section as the task
**Mission PM-M01 / First Reflection — status HOLD pending Michael's explicit approval.**

You are Relay. Deliver an offline, exact-state ΦMirage Observatory research candidate, additive to ΦInfinitum, preserving all existing guardrails. Use §§9–20 as contracts. Do not treat receipt of this document as approval to write or run anything. First return a preflight packet; stop for explicit permission to implement and run scoped local tests. No push, PR, hosted CI, merge, runner registration, external workflows, model calls, deployment or changes to any other repo without separate approval.

**Rung 00 – preflight (read only).** Inspect current default HEAD, complete open PR list, active branches/commits, local worktree status and existing AGENTS.md; identify concurrent operations and exact planned touched files. Compare baseline 0b4b2833ac52ed3b6e034964df648eccc71cfd9a with live head; list changes since audit; confirm no overlap. If unclear, hold and ask Michael. Existing Office #156 is protected, as are native authorization, Guardian/Right Fit/Aptitude, Academy/Metamorphosis, First Paycheck, XI GET-only, PDFPhi mailbox, IronBridge and Project 001. No repository modification until approval. Propose isolated worktree/branch (e.g. relay/mirage-m01) only after checking it is free.

**Rung 01 – baseline.** Upon scoped approval, disposable clean checkout, record exact SHA, toolchain, commands, baseline test/build outputs. Use repository conventions. Candidate new paths: src/mirage/{mirror,observe,solve,guardian,receipt}.js, test/mirage-*.test.js, docs/research/mirage-m01.md, minimal opt-in lab entry and browser smoke. These names are suggestions, not existing files. Never alter src/first-machine/pockets.js, bidirectional-geometry.js or legacy replay formats to accommodate Mirage if an adapter suffices; escalate any required shared-file modification.

**Rung 02 – exact algebra.** Extend existing Rational API via adapter, implement affine reflections and matrix composition; return exact canonical strings, identity/instance separation; fixed fixtures and independent Fraction checks. Preserve regression. Do not normalize through floats.

**Rung 03 – observation and confluence.** Implement pure row-mask planner, exact Gaussian elimination, rank/nullity and verified witnesses, conflict and unknown outcomes. Keep domain explicit. Include triad and Φ11 known transition/observation examples without duplicating existing recurrence. Enforce NFR caps and stale revision refusals.

**Rung 04 – recursive pockets.** Use existing inspect/decompose/reconstruct helpers; stable path and shared instance identity; show selected path reads vs complete scan, with bounds and cap. Distinguish exact coefficient count from byte compression. Reset view only, preserve canonical digest.

**Rung 05 – Observatory.** Layout: top fixture/reset and revision status; left Observer A and right Observer B simultaneously (stack narrow), central/shared compare region showing overlap and omissions; select mirror plane, path depth, focus budget, lens mask for each. Bottom Confluence shows matrix row IDs, rank/nullity, status, solution or explicit ambiguity witness, conflict reason; manual Reveal canonical synthetic truth shows difference; Guardian status is separate. Include textual values, no animated distractions by default, accessible keyboard. Explicit export/import and replay. No network access. Synthetic presets: Triad, Ambiguous Twin, Contradictory Readings, Φ11 Time Pair, Pocket Impulse. Contradictory fixture injects labelled synthetic fault; never mislabel as canonical truth.

**Rung 06 – Guardian/replay.** Independently re-evaluate observation rows against authorized fixture; for labelled fault injection distinguish inconsistent observation from authentic source; validate witnesses, revision, exact expected digest and limits. Verify no view mutates state, no authority fields other than fixed false, and no external actions. Replay fresh process independent of UI. Unknown is not pass; invalid import preserves state. Export only by explicit operator action. 

**Rung 07 – verification.** Run baseline and candidate npm test, npm run build, npm run test:browser with existing preview documented in README; add targeted node --test test/mirage-*.test.js and Python oracle. Start only explicitly approved local processes and stop them. No hidden new package install or downloading browser binaries without separate dependency approval. Pin actual Lean/Z3 versions and prepare proof obligations; run only when authorized as separate tool work. Record commands, statuses, source/base SHA, exact test counts, failures and raw artifacts. A smoke pass is not hardware field qualification.

**Rung 08 – evidence & handoff.** Report path-scoped diff, reviewed HEAD, all changes, before/after baseline evidence, independent oracle and proof status, fixture/replay receipts, screenshots, metric units, known unknowns, overflow/refusal tests, rollback instructions (discard only isolated uncommitted work; never reset shared checkout; no destructive cleanup). Return a local patch proposal and wait. If any gate fails, mark HOLD and preserve evidence; no automatic fixes outside scope, no publish. Do not mark GMED or release-ready based on the spec checker or local implementation alone.

**Definition of done:** all FR/NFR checks for approved slice pass, no unrelated changes, no hidden mutation/inference/network, independent verifier reproduces exact outcomes, every failure and missing formal proof is explicit. Browser UI and exact core evidence independently reviewed. Further integration requires a new, separate directive.

### Implementation handoff packet format (planning)
```text
PM-M01 / HOLD | READY-FOR-REVIEW | REFUSED
base_sha:
candidate_sha_or_local_diff_hash:
source_pins / active_PRs / protected_paths:
requested_scope_and_approval_reference:
files_changed:
baseline_commands_and_results:
candidate_commands_and_results:
independent_oracle_and_formal_status:
receipt_paths_and_hashes:
browser_and_accessibility_evidence:
resource_measurements_and_units:
limitations / failures / deviations:
rollback:
next_action_needing_Michael_approval:
```
This planning template contains labels, not evidence and not an execution command.

### Future integration reservations
PhiMadaPrime: add a review-only attention report *after* active work clears; no new execution route. Reuse M08 exact pinned observations, Academy and Aptitude gates; test guided versus independent evidence, hold on changed model digest. PhiBot: action-free fixture evaluation through existing approved local harness; no new tool or model training; judge observed/inferred/unknown plus calibration/abstention. HogΦ: later ΦMirage exercise bank under HΦ02/04, separate guided/exam material, no credentials. PhiTrip: reuse existing shader symmetry and kaleidoscope as visual reference; only visual recipe export after review, no shader rewrite in M01; match rendered geometry and frame time with/without instancing. ΦLemma: scalar mirror/projection polynomial examples, separately reviewed. XiPhiOmega: compare exact observation-equivalence and common core under fixed partition, preserve transport/authority contracts; no assumed compatibility. PhiAITrace: provenance vocabulary, never infer execution from display. PhiStream/PhiOS: possible demand-driven transfer and lazy scheduling experiments after matched reference; no live dispatch or hardware reservation.

## 27. Decision ledger and version changelog
| ID | Decision | Status | Rationale and revisit trigger | Authority |
|---|---|---|---|---|
| D-001 | Read-only until explicit approval | Accepted (user boundary) | Current instruction; future action-specific approval only | Michael |
| D-002 | ΦInfinitum additive primary host | Proposed | Existing exact pockets and Φ11; reconsider if overlapping branch/worktree | Michael |
| D-003 | No Office changes in M01 | Proposed | #156 active; no cross-repo integration until independent review | Michael |
| D-004 | Exact rational core, bounded SVG UI | Proposed | reproducibility, existing tooling; revisit after profiling | Michael |
| D-005 | Independent proof/oracle/replay separate from presentation | Proposed | claim discipline; review specific tool pins | Michael |
| D-006 | No real-user misdirection, inference or authority from view | Proposed | evidence and safety boundary | Michael |

| Version | Date | Status | Change | Decisions |
|---|---|---|---|---|
| v0.1 | 2026-12-17 | Draft | Initial read-only audit, nine-pillar design, exact contracts, staged Relay directive | See D-001–006 |

Reviewer-feedback disposition: Not applicable; first baseline, no reviewer feedback supplied. Future disposition vocabulary: Adopted, Modified, Deferred, Rejected, Clarification needed.
Glossary: ACL = access control list; SHA = secure hash algorithm; PR = pull request; CI = continuous integration; SMT = satisfiability modulo theories; Q = rational domain; rank = dimension of row/image space; nullity = dimension of kernel; ANC = existing Office local simulated reward currency; M01 = proposed first Mirage milestone; WaveLab = Michael's local PC. See §9 for canonical terms.

## 28. Final Quality-Gate Record
| Gate | Verification method | Result | Evidence or boundary |
|---|---|---|---|
| Claim discipline | Manual content review | Reviewed | Existing code/doc descriptions vs candidate engineering vs symbolic interpretation separated; no physics or performance assertion |
| Canon preservation | Manual content review | Reviewed | Nine pillars, Φ04–11, existing authority and no-write boundary retained |
| Terminology consistency | Manual content review | Reviewed | Exact state, lens, rank, ambiguity, Guardian, and receipt definitions aligned |
| Completeness | Automated checker | PASS (corrected draft) | 0 errors / 0 warnings; final release-candidate result in detached log |
| Completeness | Manual content review | Reviewed | Audit, requirements, math, interfaces, risks, proof obligations and Relay directive covered |
| Internal consistency | Manual content review | Reviewed | Synthetic fault injection distinguished from authenticated observations; caps and admission gates explicit |
| Unsupported certainty | Automated checker | PASS (corrected draft) | No wording warnings in corrected draft |
| Unsupported certainty | Manual content review | Reviewed | Tests, proofs, performance and implementation are unexecuted plans |
| Revision integrity | Not applicable | New baseline | No prior artifact or feedback |
| Version and artifact identity | Automated checker | PASS (corrected draft) | Final exact SHA-256 in detached log |
| Version and artifact identity | Manual content review | Reviewed | v0.1 Draft, filename and ledger agree |
| Rendered document quality | Not applicable | Markdown source | Rendered visual review for PDF/DOCX not requested |
| Engineering correctness and technical feasibility | Not applicable | Not established | Independent implementation and formal checks pending |
| Security, safety, privacy, legal compliance | Not applicable | Not established | No independent assessment |
| Usability and product-market fit | Not applicable | Not established | No prototype or user study |

## 29. Quality-Gate Execution Receipt
| Field | Observed value |
|---|---|
| Receipt status | PASS (corrected draft preflight only) |
| Checker script | check_master_spec.py |
| Checker path | /home/agent/.codex/skills/remote-skills/skill-6a6e73f729dc8191992a8f9b3d4bb8cb/scripts/check_master_spec.py |
| Checker SHA-256 | 08ea30d8e55aeebb8f86007b1578f1f6606d474730bfbe6eccf4f4c2c0e458a8 |
| Expected version | v0.1 |
| Exact command | `python3 "/home/agent/.codex/skills/remote-skills/skill-6a6e73f729dc8191992a8f9b3d4bb8cb/scripts/check_master_spec.py" Operation_PhiMirage_v0.1.md --version v0.1 --stage draft` |
| Input filename | Operation_PhiMirage_v0.1.md |
| Input SHA-256 | 9399a8c41460c037a96f39d364f62aa0f2cd8fac1aae35ad91d6fbcb1b51af27 (corrected draft before receipt sealing) |
| Execution timestamp / timezone | 2026-12-17T20:39:46+00:00 (host timestamp) |
| Runtime / operating environment | Linux-6.18.64-x86_64-with-glibc2.41 |
| Python version | 3.12.16 |
| Exit code | 0 |
| Errors / warnings | 0 / 0; first draft had 0 errors and 9 warnings |
| Warning disposition | All nine resolved in corrected draft (feedback vocabulary, validation heading, seven duplicate-reference warnings) |
| Corrections after first run | Clarified validation heading, added future feedback vocabulary (no reviewer feedback), labelled cross-reference cells as references, corrected receipt section pointer and clarified fault-injection classification. No architecture or numerical claims upgraded. |
| Final rerun result | See detached log for the observed strict final run against sealed artifact bytes. |
| Detached log | Operation_PhiMirage_v0.1_Checker_Execution_Log.md |
| Final artifact hash | Whole-file SHA-256 recorded in detached log to avoid self-reference. |
| Checker establishes | Implemented static required sections, version/identifier/receipt and wording checks. |
| Checker does not establish | Engineering correctness, scientific truth, security, safety, legal compliance, usability, proof validity, implementation, deployment or release readiness. |
