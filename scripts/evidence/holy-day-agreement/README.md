# Evidence: where the calendars put the holy days

Started 2026-12-20, to answer whether FPMT, christian-steinert, Lotsawa House and Rabten Choeling put the same holy days on the same days, and where each puts a holy day whose date is doubled, skipped or in a doubled month.
The results, with their counts and windows, are added here once the century has been run.
Findings about the calendars themselves are logged in [calendar-findings.md](../../../docs/sources/calendar-findings.md).

## What is here

- `record-steinert.mjs <dir>` saves the answer of christian-steinert's public API for each year from 2000 to 2100, one request at a time, into `<dir>` as `steinert-YYYY.json`.
  Only the API's output is read; the site's source is never opened.
- `record-lotsawa.mjs <dir>` types each year from 1999 to 2100 into the Lotsawa House Phugpa calculator and saves the rendered text of its month tables, the label column included, as `lotsawa-YYYY.json`.
  The page's scripts are never opened. It runs from a scratch directory where `playwright-core` is installed, which never enters this repository.
- `steinert.mjs` and `lotsawa.mjs` read a recorded year, and refuse one with a gap or a cell they cannot read.
- `check-recording.mjs <steinert dir> <lotsawa dir>` compares a recording with `recorded-manifest.json`, which holds, per year, where it was read, its number of days and of labels, and a SHA-256 of what the reader parsed (`--write` rewrites it).
  The recordings themselves are the sites' and are kept outside the repository.
- `columns.mjs` holds the table's columns and, for each calendar, every label it prints: either the columns it may belong to, or the reason it is left out.
  A label on neither list stops the run.
- `calendars.mjs` reads each calendar into one shape; FPMT from `test/fixtures/fpmt-observances.ts`, Rabten Choeling from the pages `../rabten-days/fetch.mjs` saves.
- `engine.mjs` gives the engine's side: every day's date, and every occurrence of every column with the days it could fall on.
- `compare.mjs <steinert dir> <lotsawa dir> <rabten dir>` assigns each label to a column by its label and its date together, and reports where each calendar puts each column, how that compares with the engine under both values of `a₂`, which value of `a₂` each calendar's day numbers follow, and whether the calendars agree with each other, by kind of date.
  Its century figures are pinned in `recorded-results.json` (`--write-recorded` rewrites it), and a run that differs exits non-zero.
- `altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>` runs `compare.mjs` on the unaltered recordings, which must pass, and then on eight altered copies, each of which must fail.

## How each calendar's conventions were predicted

The conventions in `compare.mjs`'s `PREDICTED` were read with `--surveyed`, which limits Steinert to 2024–2027 and Lotsawa House to 21 February 2023 to 25 February 2028 (their date fixtures' windows), and committed before the century was run, so the century tests them out of sample.
That holds for Steinert and Lotsawa House only.
Rabten Choeling's conventions were read from the same century they are compared over, and FPMT's from its five years, which are all there is: for those two the comparison shows the conventions can express the calendar, not that they predict it.

Two things in the century were seen before the predictions were written, from counting labels while building the recorders: Lotsawa House prints Losar in both months of a doubled first month (so its `yearlyMonth` is not predicted), and Steinert prints no Tibetan New Year in 2084 ([calendar-findings.md](../../../docs/sources/calendar-findings.md), entries 1 and 3).

## The century run, 2026-12-20

The predictions were committed in `352eafa`, and the century was run after it.
The full table is still to be written here; these are its headline figures, every one from `recorded-results.json`.

- **Out of sample, Lotsawa House's predicted conventions held on every occurrence** of the century, and the engine under them (`doubledDay: "first"`, `skippedDay: "following"`, the new moon `"omit"`, Losar in both months) gives exactly its 7,578 marks under `PHUGPA_A2_ROUNDED`.
- **Steinert's missed 12 times out of sample**: seven skipped 30s on which it prints no new moon, four doubled dates on which it marks both days, and Losar 2084, which it does not print ([calendar-findings.md](../../../docs/sources/calendar-findings.md), entries 3 to 5; the last was seen before the predictions were written).
- **On a plain day the three century calendars agree on every column**, Steinert, Lotsawa House and Rabten Choeling, except on the days a calendar numbers differently or the two values of `a₂` number differently.
  Every other difference is on a doubled or skipped date, or in a year with two months of one number, where each follows its own convention.
- **`a₂`**: on the eight days of the century where the two values give different numbers, Steinert and Lotsawa House follow `PHUGPA_A2_ROUNDED` on all eight and Rabten Choeling `PHUGPA_A2_EXACT` on all eight; FPMT and eszthoff follow `PHUGPA_A2_ROUNDED` on the one such day in their windows (2025-11-19).
- **Leap label**: Steinert calls the second of two months "repeated" in all 38 pairs, Rabten Choeling the second "leap" in all 38, FPMT the first leap in its one pair; Lotsawa House marks both alike.

**eszthoff** has no row of holy days: `tibetan-date-calculator` is a date library, whose npm description is "A library to calculate tibetan calendar details" and whose npm README names no holiday, Losar, festival, practice or Düchen (public metadata only, checked 2026-12-20).
Its `a₂` cell comes from `test/fixtures/crosscheck-eszthoff.ts`, 2023–2027.

Eight altered recordings were each caught, after an unaltered run that passes: a label removed, a misspelt label, a holy day moved one day, a page of another year, a day number changed, a yearly day moved into the other month of a doubled pair (twice: a second Losar removed, a New Year moved), and a leap label moved to the other month.
Two of them were not caught at first, which changed the script: an alteration that changed nothing passed as uncaught until the harness refused one, and a day number changed on no column's day went unseen until the report listed every day a calendar numbers differently.

## How to run

Build first, because `compare.mjs` imports `dist/`.
The directories go outside the repository.

```sh
npm run build
node scripts/evidence/holy-day-agreement/record-steinert.mjs ../holy-day-recordings/steinert
(cd ../holy-day-recordings/playwright && node <repo>/scripts/evidence/holy-day-agreement/record-lotsawa.mjs ../lotsawa)
node scripts/evidence/rabten-days/fetch.mjs ../holy-day-recordings/rabten
node scripts/evidence/holy-day-agreement/check-recording.mjs ../holy-day-recordings/steinert ../holy-day-recordings/lotsawa
node scripts/evidence/holy-day-agreement/compare.mjs ../holy-day-recordings/steinert ../holy-day-recordings/lotsawa ../holy-day-recordings/rabten
```
