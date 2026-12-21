# R04 — signed recurrence and peer replay

Reuse the existing exact First Machine signed matrix exponentiation instead of replacing it. The frozen index limit is ±4,096. The wrapper gives the matrix, inverse, determinant and F(n) as integers serialized as decimal strings; it does not coerce to float. An independent additive iteration checks every entry at 257 central points and both endpoints, including alternating determinant and explicit inverse products.

MIT Fibfinity369 at `32f34994b5d45f6fdb311466b1225ae5ca7e985e`: local CLI at n=-6 returned [5,-8]. Its actual 27-record experiment deck generated and replayed successfully (`LOCAL_RECOMPUTATION_ONLY`, generated file SHA-256 `b374e53e15d1920758e68985d31c2e876eff58b28fe260ffcdb81c9434a66360`). The separate peer path uses its doubling-based signed pair instead of its matrix power to cross-check this module. This is scoped local replay of existing arithmetic, not a wider integration, performance claim or live call.
