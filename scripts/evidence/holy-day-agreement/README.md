# Evidence: where the calendars put the holy days

Started 2026-12-20, to answer whether FPMT, christian-steinert, Lotsawa House and Rabten Choeling put the same holy days on the same days, and where each puts a holy day whose date is doubled, skipped or in a doubled month.
The results, with their counts and windows, are added here once the century has been run.
Findings about the calendars themselves are logged in [calendar-findings.md](calendar-findings.md).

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

## How each calendar's conventions were predicted

The conventions in `compare.mjs`'s `PREDICTED` were read with `--surveyed`, which limits Steinert to 2024–2027 and Lotsawa House to 21 February 2023 to 25 February 2028 (their date fixtures' windows), and committed before the century was run, so the century tests them out of sample.
That holds for Steinert and Lotsawa House only.
Rabten Choeling's conventions were read from the same century they are compared over, and FPMT's from its five years, which are all there is: for those two the comparison shows the conventions can express the calendar, not that they predict it.

Two things in the century were seen before the predictions were written, from counting labels while building the recorders: Lotsawa House prints Losar in both months of a doubled first month (so its `yearlyMonth` is not predicted), and Steinert prints no Tibetan New Year in 2084 ([calendar-findings.md](calendar-findings.md), entries 1 and 3).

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
