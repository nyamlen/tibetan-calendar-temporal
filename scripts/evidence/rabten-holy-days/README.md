# Evidence: Rabten Choeling's holy days against the observance engine

Written 2026-12-16, to answer whether the engine gives the holy days Rabten Choeling's website calendar prints, and not only its day numbers.
The day numbers are in [`../rabten-days/`](../rabten-days/README.md), whose fetcher and day parser this folder uses.
Sojong is not compared here: `test/validation/rabten-sojong.test.ts` holds it.

## What is here

- `parse.mjs` reads from a page the thirteen yearly days Rabten dates by the Tibetan calendar, the Guru Puja days, and the full, new and eighth-day moons.
  It skips the holidays and birthdays that calendar does not date, by name, and refuses a page with a name it does not know.
- `recorded-manifest.json` holds, for each page of the recording behind the result below, its URL, its number of marks and a SHA-256 of the marks.
- `check-recording.mjs <dir>` compares a recording with the manifest (`--write` rewrites the manifest).
- `compare.mjs <dir>` runs the comparison and exits non-zero unless every expectation holds.
- `generator-mutants.mjs <repo> <pages dir> <scratch dir>` runs `scripts/fetch-rabten-holy-days.mjs` from a scratch copy of `scripts/` against five altered page sets, each of which it must refuse.

`parse.mjs` is shared with `scripts/fetch-rabten-holy-days.mjs`, which generates `test/fixtures/rabten-holy-days.ts` from the same pages; `test/validation/rabten-holy-days.test.ts` holds the engine to that fixture.
This folder remains the record of the comparison of 2026-12-16, including the `PHUGPA_A2_ROUNDED` figures the test leaves out.

## How to run

Build first, because `compare.mjs` imports `dist/`.
The directory goes outside the repository, because the pages are Rabten's.

```sh
npm run build
node scripts/evidence/rabten-days/fetch.mjs ../rabten-pages
node scripts/evidence/rabten-holy-days/check-recording.mjs ../rabten-pages
node scripts/evidence/rabten-holy-days/compare.mjs ../rabten-pages
```

## What it proved, 2026-12-16

The conventions that give Rabten's days are `doubledDay: "first"`, `skippedDay: "following"` and `leapMonth: "leap"`.
The new moon alone takes `skippedDay: "preceding"`.

| Check, 2000 to 2100 CE | Result |
|---|---|
| yearly days printed | 1,310, of which 1,309 are the engine's under `PHUGPA_A2_EXACT` |
| the yearly day that differs | Losar 2084: Rabten 7 March, the engine 7 February |
| yearly days only the engine gives | 1: Sangpo Chu Tsom on 2087-12-31, whose date, 6 of month 11, is skipped; Rabten prints none |
| Guru Puja days and moons printed | 6,246, all of them the engine's under `PHUGPA_A2_EXACT` |
| Guru Puja days and moons only the engine gives | 1: the new moon on 2066-10-18, where day 30 is skipped and day 29 doubled; Rabten prints none |
| the same under `PHUGPA_A2_ROUNDED` | the yearly days do not change; two new moons, in November 2025 and October 2099, fall one day away from Rabten's |
| yearly days in a month that is doubled | 43 in the first of the two months, 1 in the second, which is Losar 2084 |
| yearly days under the conventions of `EXAMPLE_OBSERVANCES` | 86 of Rabten's 1,310 are not the engine's, and the engine gives 87 that are not Rabten's |

**Losar 2084.** The first month 1 of that year has no day 1, so the engine's Losar is its day 2, 7 February.
Rabten prints Losar on day 1 of the second month 1, 7 March, which is after its own Chötrul Düchen, the 15th of month 1, on 21 February.

**The label "leap" moves no day.**
Rabten calls the second of two months "leap" and the engine the first, and both keep the yearly days in the first, so `leapMonth: "leap"` is the setting that gives Rabten's days.

Five altered pages were each caught: a yearly name removed, a misspelt name, a Guru Puja tag removed, a moon's title changed, and a page holding another year.

## What it does not prove

Rabten states no rule for doubled and skipped dates.
The conventions above are inferred from its dates.
Saga Dawa Düchen, Tsamling Chisang and Lhabab Düchen never fall on a skipped date in these years, so they say nothing about `skippedDay`.
Agreement shows that the engine can express this calendar's holy days, not that its conventions are the tradition's.
