# Φ04 · The Infinite Pocket Square (bounded reference)

Take a square of exact rational values with side 3^d, where d is 0–3.
Split each non-leaf square into nine equal-area children in row-major order.
Its common component m is the mean of the nine child means m_i. Store
r_i = m_i − m for the first eight children. Since the residuals sum to zero,
the ninth is minus the sum of the eight stored values. Recover each child
mean as m + r_i and repeat. Internal pocket records use pre-order while
the input and reconstructed output are ordinary row-major rasters.

## What the identity establishes

The single-cell case is the identity. At each internal node the zero-sum
constraint recovers the omitted residual exactly; induction recovers every
original cell for this representation. A depth-d square has N = 9^d cells
and (N−1)/8 internal pockets, so the representation stores exactly N
rational coefficients (root mean plus eight per pocket). This is a change
of coordinates, **not compression**, and encoded size could grow. A missing
stored coefficient is not recoverable from this constraint.

The module reuses the frozen Rational type from Φ00. It exposes an
in-memory packet and an exact round-trip check receipt. Shape and value
validation are not authentication. There is no file format or import API.
The depth and per-input numerator/denominator bit budgets are explicit
reference limits. Only rational scalars are admitted; no mixed radicals,
floating-point approximations or changes to Φ03. There is no adaptive
pruning, phase coupling, accelerator execution or proof claim beyond this
identity. The interactive First Formation lab is unchanged.

Run `node --test test/first-machine-pockets.test.js`. The hand-computed
impulse and omission examples check reconstruction independently of merely
comparing a forward transform to its own inverse. Full recursion is the
reference against which a later selective-refinement path can be compared.
