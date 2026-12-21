# R03 — exact operator language

Reuses First Machine's Rational representation. The supported language is finite typed linear maps (up to 8 by 8, 24 ordered steps), not an expression evaluator. N and Z are exact restricted input domains, checked with explicit output-domain and totality guards. Q maps support checked inverse and commutator under compatible dimensions; a singular or unsupported inverse refuses. Intermediate exact values must remain inside the 80-decimal-digit wire cap; an otherwise exact operation can be rejected for budget.

`compose(A,B)` applies B then A. With shears X(x,y)=(x+y,y) and Y(x,y)=(x,x+y), X after Y sends (1,2) to (4,3), whereas Y after X sends it to (3,5). The independent scalar expressions are checked against execution. No mathematical identity is inferred from the shared word “gear.”

Altermath candidate `9506ff78dec6e14b5006039b87cc34aba33d0bc9` remains a read-only source lead. Direct ABL causal or codec interoperability is not claimed by this matrix operator lane.
