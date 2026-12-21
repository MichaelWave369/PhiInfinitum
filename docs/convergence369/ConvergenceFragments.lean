import Mathlib

-- Independent, small additive conservation statement; no assumption about code.
theorem phiconvergence_conserve (x y z : ℚ) :
    (x + z) + (y - z) = x + y := by ring

-- Two adjacent signed recurrence moves are inverse maps over ℚ.
def phiconvergence_forward (p : ℚ × ℚ) : ℚ × ℚ := (p.1 + p.2, p.1)
def phiconvergence_back (p : ℚ × ℚ) : ℚ × ℚ := (p.2, p.1 - p.2)
theorem phiconvergence_inverse (p : ℚ × ℚ) :
    phiconvergence_back (phiconvergence_forward p) = p := by
  rcases p with ⟨x, y⟩
  simp [phiconvergence_back, phiconvergence_forward]
