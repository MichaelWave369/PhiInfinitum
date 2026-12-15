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

## Φ05 · Selective refinement

`inspectPocketSquare(packet, [8, 5], { expand: true })` descends from the
root into child 8 and then child 5, and opens only that pocket's nine
immediate children. Digits 0–8 address each 3×3 split in row-major order;
the empty address is the root. Bounds use a zero-based raster origin.
The result exposes exact means and which internal records were read.
A leaf mean is its exact cell value.

Internal records are laid out in pre-order. At parent index j, a child of
side s and digit c starts at j + 1 + c(s²−1)/8, since each preceding sibling
has (s²−1)/8 internal records. This enables direct indexed lookup without
scanning the other records. An address of length k reads k residual
records, plus one when opening a non-leaf's immediate children. For a
27×27 square, a leaf lookup reads three of 91 internal records. These are
logical accesses in memory, not disk I/O, compression or a speed benchmark;
packet construction still visits the entire source. Only visited records
are validated. Use full reconstruction if all records must be validated.
No packet format or visual-lab changes; this is the exact reader that a
future zoom view can call.

## Φ06 · Exact Pocket Explorer

In the existing laboratory, follow **Exact Pocket Explorer** and open
any of the nine children by click or keyboard. The corner impulse
starts at mean 1; opening 8 → 8 → 8 finds 729 in cell (26, 26). The
signed rational ramp includes negative and fractional cells. Go up or
return to the root without reconstructing the square. Each view shows
its exact mean or cell value, bounds and number of residual records read.
The source fixtures are built in memory, not imported from the live
formation. The explorer does not alter the formation or its export.

## Φ07 · Exact sibling clutch

At a leaf, transfer a positive rational amount t to another leaf under
the same 3×3 parent: subtract t from the source and add it to the target.
These are signed numbers, not balances with a nonnegative floor. The
parent's nine-cell sum is unchanged, so the parent mean, all ancestor
means and other cells remain unchanged. Only one internal record is
replaced: two coefficients change if both child digits are 0–7, or one
if digit 8 is involved because its residual is implied. The packet's
top-level record array is copied; the operation is not a sublinear
allocation claim. The reverse transfer restores the original packet for
the tested bounded inputs. The operation checks visited records and does
not authenticate or certify untouched subtrees.

Try the corner impulse: open 8 → 8 → 8 and apply the default 1/3 transfer
to child 7. Source 729 becomes 2186/3; target 0 becomes 1/3. The shared
parent mean stays 81 and the root mean stays 1. The UI retains the most
recent receipt in memory until reset or a fixture change. No persistence,
external input, or change to the separate live formation is implied.

`node --test test/first-machine-pocket-clutch.test.js` checks every ordered
pair under three parents against independently updated row-major grids.

## Φ08 · Cross-pocket clutch

At any leaf, choose **Any leaf by address** and enter another leaf's
three-digit path. Moving t from one leaf to the other changes the mean of
a subtree by −t/n or +t/n if it contains just the source or just the
destination, where n is its number of cells. Mean deltas are zero if a
subtree contains both or neither. For each affected record, subtract
the parent mean delta from each child mean delta to obtain the residual
delta; the ninth residual remains implicit.

Only the union of the two internal paths at and below the nearest shared
pocket is modified. Its mean and all ancestor means remain constant, but
the two separated branches can have different means afterward. The
top-level array of record references is copied; unrelated records are not
decoded or certified. The receipt lists modified record indices, not
physical I/O or a performance measurement.

In Corner impulse, move 1/3 from 8 / 8 / 8 to 0 / 0 / 0. The changed
record indices are 0, 1, 2, 81 and 90 of 91 records. Root mean remains 1.
Use **Open transfer target** to inspect the destination. Invalid addresses
leave the current edit state unchanged; switching fixture or pressing
**Reset exact fixture edits** restores the original fixture.

## Φ09 · Exact transfer replay

The explorer records up to 32 successful transfers per fixture session;
invalid operations are not added. **Export pocket replay** writes a
bounded JSON file containing the built-in v1 fixture ID, ordered exact
commands, and the observed final state as depth, root mean and the
stored residual strings. Before export, a fresh run must agree exactly
with that state. Reset and fixture selection discard the in-memory
session; export first if it matters.

Use **Verify pocket replay file** in the explorer or run
`node scripts/verify-pocket-replay.mjs <file>` from the repository. Both
take read-only JSON (maximum 512 KiB), rebuild the fixture and compare
all 729 stored coefficients without importing changes or executing code
from the file. A successful check says the listed operations reproduce
the claimed state with this reference implementation. It does not say
the file came from a particular person, that those operations actually
occurred in the recorded order, or that a self-consistently rewritten
file can be detected. Commuting transfers can produce the same end
state in a different order, with different intermediate receipts.

## Φ10 · Verified replay step inspector

After selecting a replay file and verifying its complete final state,
inspect individual steps with Previous, Next or the step selector.
Each step shows source and target values, the unchanged shared and root
means, changed record indices, and a 3×3 grid of before/after top-level
means. A move between different top-level pockets changes two of those
means; a move within one leaves all nine means intact even when two
leaf values change. Step data is derived anew, not read from claims in
the file. Selection never rewinds or edits the active grid. A rejected
file clears the previously displayed trace. The v1 export format and
CLI result are unchanged.
