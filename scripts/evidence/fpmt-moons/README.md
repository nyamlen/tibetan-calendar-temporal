# Evidence: FPMT's moon dates against astronomy

Written for the sentences in `docs/sources/validation-sources.md` ("FPMT's moon dates follow the Tibetan calendar") and `docs/development/testing.md` ("FPMT's moon icons") that say FPMT's full and new moons follow the Tibetan calendar, not astronomy.
The pages do not say where FPMT's moon marks come from, and the two possibilities are different evidence: copied from the Men-Tsee-Khang almanac, they check the engine against the tradition; placed from astronomical tables, they check it against astronomy.

## What is here

- `compare.mjs` computes every astronomical new and full moon from 1 January 2022 to 31 December 2026 and counts how many fall on a day carrying an FPMT moon of the same kind, once by the moon's UTC date and once by its Indian Standard Time date (UTC+05:30).
  It reads `test/fixtures/fpmt-observances.ts`, FPMT's own day-by-day data, and does not import the engine.
  It exits non-zero unless every expected count below holds.
- Nothing a run prints is kept.

## How to run

From the repository root, with no build needed:

```sh
node scripts/evidence/fpmt-moons/compare.mjs
```

## What it proved, 2026-12-12

| Check | Expected | Result |
|---|---|---|
| astronomical moons in the window | 124 | 124 |
| on an FPMT moon of the same kind, by UTC date | 114 | 114 |
| on an FPMT moon of the same kind, by IST date | 84 | 84 |
| UTC date of the new moon of February 2025 | 28 February 2025 | 28 February 2025 (00:45 UTC) |

The engine's own Tibetan-calendar moons fall on FPMT's days for 123 of 124 (`test/validation/fpmt-observances.test.ts`), against 114 for astronomy by UTC date and 84 by Indian time.
So FPMT's moon dates follow the Tibetan calendar.
The one moon on which FPMT and the engine differ, the new moon of February 2025, is where FPMT's mark sits on the UTC date of the astronomical new moon.

The script reproduces a first version written in Python for the same comparison, count for count and to the second; changing an expected count makes it exit 1, so the expectations are checked, not printed.

## What it does not prove

- The phases are from Meeus, *Astronomical Algorithms*, chapter 49, which is accurate to a few minutes: ample for a day boundary, except for a moon within minutes of midnight.
- ΔT, the difference between the astronomers' uniform time and clock time, is taken as 69 seconds for all five years; it changes by far less than a minute over the window.
- The script uses floating point, which the engine forbids; this is evidence about the engine, not part of it.
- It says which calendar FPMT's moons follow, not why FPMT marks the February 2025 new moon on 28 February.
