# Evidence: Rabten Choeling's calendar against the two values of `a₂`

Written 2026-12-16 for the sentences in [docs/why-trust-these-dates.md](../../../docs/why-trust-these-dates.md) that say `PHUGPA_A2_EXACT` gives the day number of every day Rabten Choeling's website calendar shows, and that the calendar labels the second of two months with one number "leap".

## What is here

- `fetch.mjs <dir>` saves the calendar's month-view page for each year from 2000 to 2100, `https://www.rabten.eu/en/calendar?view=months&y=YYYY&m=1`, into `<dir>`.
  **The pages are not kept in the repository**: they are Rabten's, and can be re-fetched.
- `parse.mjs` reads what a page prints for each day: the day number, the "leap" tag, the pair of weekday and mansion elements, and the month number on a month's first day.
  It refuses a page that holds another year, because the calendar answers a year outside 2000 to 2100 with the nearest year inside, and says nothing.
- `recorded-manifest.json` holds, for each page of the recording behind the result below, its URL, its number of days and a SHA-256 of the parsed days.
  The hash is of the days and not of the page, because a page marks today's cell and so changes daily.
- `check-recording.mjs <dir>` compares a recording with the manifest (`--write` rewrites the manifest).
- `compare.mjs <dir>` runs the comparison and exits non-zero unless every expectation holds.

## How to run

Build first, because `compare.mjs` imports `dist/`.
The directory goes outside the repository.

```sh
npm run build
node scripts/evidence/rabten-days/fetch.mjs ../rabten-pages
node scripts/evidence/rabten-days/check-recording.mjs ../rabten-pages
node scripts/evidence/rabten-days/compare.mjs ../rabten-pages
```

The fetch reads 101 pages, with a pause between them.
A page `check-recording.mjs` names prints something else than it did on 2026-12-16; the comparison is then over different data.

## What it proved, 2026-12-16

| Check, 2000 to 2100 CE | Result |
|---|---|
| days compared | 36,890 |
| day numbers that differ from `PHUGPA_A2_EXACT` | 0 |
| day numbers that differ from `PHUGPA_A2_ROUNDED` | 8: 2001-02-10, 2006-05-10, 2025-11-19, 2045-11-06, 2046-07-18, 2046-10-18, 2064-07-19 and 2099-10-14, which are all the days in the range on which the two configs give a different number |
| month numbers that differ from `PHUGPA_A2_EXACT`, at the 1,250 month starts | 0 |
| element pairs that differ from `PHUGPA_A2_EXACT` | 0 |
| element pairs that differ from `PHUGPA_A2_ROUNDED` | 5: 2021-01-10, 2021-04-11, 2089-12-18, 2091-01-15 and 2098-06-15 |
| doubled months | 38, and "leap" is on every day of the second month of each pair and on no other day |

Four altered pages were each caught: one day number, one "leap" tag removed, one element, and a page answering with another year.

## What it does not prove

Rabten states no method and no source, so whether the calendar descends from Edward Henning's software is not known.
If it does, this is one computation agreeing with itself, and no independent check of the arithmetic.
It shows that a published calendar gives these dates.
