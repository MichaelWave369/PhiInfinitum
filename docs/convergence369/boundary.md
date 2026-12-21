# R09 — local elimination with explicit scope

Bounded rational solve (up to 16 rows/columns) returns a particular solution and complete nullspace basis when consistent, never arbitrary unique reconstruction. Select ordered boundary indices B; with invertible interior block A_II, compute S=A_BB−A_BI inv(A_II) A_IB and the matching reduced right-hand side, then recover the interior from the solved boundary. Boundary dimension is the chosen count, not a proof of a globally minimal core. Singular interior blocks the Schur path; singular Schur can still return an affine family or inconsistency.

A grounded path with loads (0,0,4) has the independently computed potentials (1,2,3). A unit resistor edge with no reference potential retains its uniform null vector. Residuals and direct result are verified exactly. This is linear finite elimination, not arbitrary invertible compression or physical holography.
