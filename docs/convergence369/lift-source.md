# R14 — electroviscous lift: full source mapped; raw replication blocked

Primary source: Zhang, Zhang, Guérin and Maali, [arXiv:2602.12832v2](https://arxiv.org/abs/2602.12832v2), revised Oct 1, 2026; journal DOI [10.1103/chpr-nmhf](https://doi.org/10.1103/chpr-nmhf). The exact [v2 PDF](https://arxiv.org/pdf/2602.12832v2) retrieved during R14 had SHA-256 `2df603eb21f1343eeb2bb5e26b631e95257d8c6bd6d67661dfdfbce7f7aed2f7`. Review [the versioned HTML and supplement](https://arxiv.org/html/2602.12832v2) alongside it. Text extraction emitted a font-mismatch warning; it is not the analytical authority. PDF and figure files are not republished.

| Source crosswalk | What it controls |
|---|---|
| (2)–(5), appendix C | Reduced 2D convection/screening/source terms, local gap, wall and particle contributions |
| (6)–(7) | Force scale and dimensionless spatial integral |
| (8), appendix D.4 | Cycle-average of the force for slowly varying imposed speed |
| (9)–(10), appendix D.2–3 | Low-Pe quadratic and high-Pe limiting coefficient, distinct regimes |
| Supplemental A, E | AFM calibration and subtraction; error discussion; model applicability |

Dimensional cross-check: ε has units C²/(N·m²), thermal voltage kBT/e has units N·m/C, and λ²R/d³ is dimensionless; the force scale is N. V√(Rd)/D has no units. These are independent dimensional identities; no independent reviewer token or experimental data replay is implied.

**Correction to the popular summary:** Fig. 4 supports deviation from quadratic behavior and a tendency toward saturation. The paper says the experiment did **not** reach the asymptotic plateau, where signal-to-noise was too low. It separately reports short-distance saturation outside the model's validity. The lubrication window is λ ≪ d ≪ R, with a quasi-static condition for averaging; those are not universal boundaries.

## Preregistered data comparison, not run

- Require researcher-supplied/redistributable per-point values or approved digitization with source/version, uncertainty and coordinate calibration. Figure curves are not treated as raw observations. No machine-readable measurements or reuse license for digitized data were established by the source review. Direct replication status **BLOCKED_SOURCE**; equation map available.
- Freeze radius/velocity runs before calibration: compare distance dependence in the authors’ roughly 60–200 nm displayed window; hold out complete radius–velocity groups, not nearby points from the same curve. Report masked rows, missing groups and exclusion reasons, and the paper’s stated calibration/model uncertainties separately from point scatter. Never tune on the held-out points.
- Use Newton residuals and dimensionless residuals; baseline earlier low-velocity coefficient vs revised Eq. 9; compare low- and high-Pe regimes only in a justified asymptotic range and explicitly show sensitivity to range selection. A future source-comparison gate requires identity of fit vs holdout, errors including calibration/sampling uncertainty, direction/radius comparisons, and retained out-of-regime departures. No successful replication or plateau attainment can be inferred from endpoints or this preregistration.
