# Altermath, predictive sufficiency and recursive pocket mesh
Status: proposed contracts using established mathematics.

## Exact query reduction
For observation R:X→Y and query Q:X→Z, a function Qhat on image(R) with Q=Qhat∘R exists iff R(x)=R(y) implies Q(x)=Q(y). For linear maps this is ker R⊆ker Q, equivalently row(Q)⊆row(R). Example R(x)=(x1+x2,x2+x3), Q=x1+2x2+x3; Qhat sums observations. Individual x1 and product x1*x3 are not generally determined.

## Future sufficiency
For deterministic F, horizon H, require R(x)=R(y) ⇒ Q(F^t(x))=Q(F^t(y)) for 0≤t≤H. Linear observation A and evolution F give observability matrix [A; AF; ...; AF^H]. Kernel is the invisible subspace for that horizon. A reduced autonomous transition additionally requires R(F(x))=R(F(y)) whenever R(x)=R(y). Example F(x,y)=(2x,y): equal sums today need not imply equal sums tomorrow.

Clutch model Fλ=[[A,λB],[λC,D]]. λ=0 decouples blocks; small λ alone is not evidence of negligible future error. Compare full and reduced trajectories, certify horizon-dependent bounds or refuse disengagement.

## Distinctions and residuals
Observation fibers are equivalence classes. Reversible gears preserve distinctions; projections may merge them. For a finite uniform conditional fiber of size r, remaining uncertainty is log2(r) bits. Keep residual values or a certified bound, provenance, horizon and reconstruction conditions. Unknown residual is not zero.

## Recursive spatial decomposition
For nine children x, mean μ=sum(x)/9, residual r=x-μ1, sum(r)=0. Exact reconstruction x=μ1+r; only eight residual coordinates independent. Squared Euclidean error of mean-only reconstruction is sum(r_i²). Orthogonal normalized common direction u0=1/3 times the all-ones vector; complete with eight orthonormal directions. Rational mean/residual representation is an alternative to orthonormal basis.

For depth L, one global common component and 8 sum_{j=0}^{L-1}9^j details give 9^L degrees of freedom. Compression requires actual redundancy or certified approximation. Refining only the center at each depth yields 1+8L leaves versus 9^L uniform leaves; resolutions differ. Use residual/error estimates and boundary contracts to drive refinement.

Sum/difference: s=a+b,d=a-b, recover a=(s+d)/2,b=(s-d)/2. Over integers preserve parity; over characteristic two this transform is singular.

## Geometry and spectra
L1, L2, L∞ norms yield diamond, circle and square unit balls in R². Different metrics can represent neighborhoods in the same space; transitions require explicit error contracts. Explore p-adic congruence, Hamming and graph metrics separately. Graph Laplacian D-A for undirected weighted graphs with nonnegative weights supports spectral decomposition. Fourier/wavelet truncation must account for omitted components. Pascal triangle modulo primes provides exact recursive patterns (Lucas theorem); do not generalize prime digit tests to composite moduli.

## Limits
No universal state compression, speedup, physical holography or proof of open conjectures is claimed. Test irreducible, noisy, adversarial and nonlocal workloads as well as favorable examples.
