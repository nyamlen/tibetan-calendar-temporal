---
date: 2026-12-06
status: accepted
---

# Everything a function returns is frozen and `readonly`

**Decision:** every object a function returns, and every object reachable from it, is frozen and typed `readonly`.
Only the array a function itself returns is fresh and yours to sort or splice.
A `Temporal` object is left as Temporal makes it.
The exported constants are deeply frozen.
The package never freezes an object you pass in: it copies or reads it.
`SkippedDayError.requested` is a frozen copy when the package throws the error, and is your own object when you construct one.
On a type that is also your input, such as `TibetanName`, `Rational` or `MeanMotion`, `readonly` means the package never writes to it.

`test/frozen-results.test.ts` enforces it for every export of the three entry points: it walks real results at runtime, and `readonly` on a new export is enforced at typecheck by a type assertion in the same table,
which checks an overloaded export on its last signature only and a generic one on its constraint.
A new export or exported constant without a row fails its completeness tests.

## Consequences

A result that could be written to in 1.1.0 throws a `TypeError` in strict-mode code, and is silently ignored in sloppy-mode CommonJS.
To change a result, spread it.
A write that compiled and then threw now fails to compile.
Writing into an object you built of a type that is also returned (a config's `tibetanName`, a custom `TraditionConfig`'s mean motions) stops compiling too.
The input bags (`TibetanDateFields`, `TibetanMonthFields` and the option bags) stay mutable, so a parse result assigned to a `TibetanDateFields` variable still type-checks a write, which then throws.

## Rejected

Freezing types only, each type consistent with itself, or unfreezing what is not shared: each leaves a caller having to know which function a value came from.
