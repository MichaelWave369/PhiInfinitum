# Operation First Complementarity
Status: exact mathematical derivations under an explicit interpretation; not a formal proof audit.

Interpret Jeff's diagram as m_k=(-1)^floor(k/2), k in Z/12, M=diag(m). Pattern (++--) repeated three times. m_(k+4)=m_k, m_(k+2)=-m_k, m_(k+6)=-m_k. M²=I, M preserves Euclidean norm. Define S e_k=e_(k+1 mod 12). S^12=I, MS²=-S²M, MS^4=S^4M. Commutator MS²M^-1S^-2=-I, whose square is I. This is an algebraic loop, not a claim of physical curvature.

Over fields of characteristic not two, P±=(I±M)/2 are complementary idempotents: P+P-=0, P++P-=I, S²P+S^-2=P-. Each has rank six over R. Observation alone loses distinctions; recovery requires the other sector or retained state.

## Factorization and complex gear
k=4a+2b+c, a=0..2, b,c=0..1. R^12 ≅ R^3⊗R²⊗R² as vector spaces, not a direct product decomposition of the cyclic group into these coordinates. M=I3⊗Z⊗I2, Z=diag(1,-1). X=[[0,1],[1,0]], X²=Z²=I, XZ=-ZX, J=XZ=[[0,-1],[1,0]], J²=-I, J^4=I. J represents multiplication by i on real pairs. X on the b coordinate is not the same permutation as S² everywhere.

## Spectral and recursive views
m_k=cos(πk/2)+sin(πk/2) at integer k. Twelve-point DFT support is {3,9}. M12=I3⊗diag(1,1,-1,-1). M12^⊗L remains involutory; for L≥1 its positive and negative eigenspaces each have dimension 12^L/2. Generate signs by coordinate parity without dense matrices. Arbitrary input vectors need not compress.

## Spatial coupling
V=R^9⊗R^12, dimension 108. For invertible W on spatial factor, W⊗I and I⊗M commute, product W⊗M. A spatial recursion of depth Ls and phase tensor depth Lp has 9^Ls 12^Lp scalar coordinates. Compact addresses do not encode arbitrary contents. A single 3×3 pocket with phase ring can use address set Z3²×Z12; periodic spatial boundary conditions are optional, not implied.

## Proposed clock (not derived)
Observe, classify, complement, compare, transform, couple, reobserve, measure, refine, reconstruct, verify, commit. Keep scheduler separate from algebra unless benefit is demonstrated. Original canonical 011 and 01−1 operators are not redefined here.
