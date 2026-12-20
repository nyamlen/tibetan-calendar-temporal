# Evidence: where the calendars put the holy days

Started 2026-12-20, to answer whether FPMT, christian-steinert, Lotsawa House, Rabten Choeling and the Drukpa Lunar Calendar app put the same holy days on the same days, and where each puts a holy day whose date is doubled, skipped or in a doubled month.
The results, with their counts and windows, are in [The results](#the-results).
Findings about the calendars themselves are logged in [calendar-findings.md](../../../docs/sources/calendar-findings.md).

## What is here

- `record-steinert.mjs <dir>` saves the answer of christian-steinert's public API for each year from 2000 to 2100, one request at a time, into `<dir>` as `steinert-YYYY.json`.
  Only the API's output is read; the site's source is never opened.
- `record-lotsawa.mjs <dir>` types each year from 1999 to 2100 into the Lotsawa House Phugpa calculator and saves the rendered text of its month tables, the label column included, as `lotsawa-YYYY.json`.
  The page's scripts are never opened.
  It runs from a scratch directory where `playwright-core` is installed, which never enters this repository.
- `steinert.mjs` and `lotsawa.mjs` read a recorded year, and refuse one with a gap or a cell they cannot read.
- `check-recording.mjs <steinert dir> <lotsawa dir>` compares a recording with `recorded-manifest.json`, which holds, per year, where it was read, its number of days and of labels, and a SHA-256 of what the reader parsed (`--write` rewrites it).
  The recordings themselves are the sites' and are kept outside the repository.
- `columns.mjs` holds the table's columns and, for each calendar, every label it prints: either the columns it may belong to, or the reason it is left out.
  A label on neither list stops the run.
- `drukpa-readings.json` holds the Drukpa Lunar Calendar app's 64 holy-day squares in its nine months, one entry per square, with the names the app prints and, under `sources`, who read and who checked each (see [The Drukpa Lunar Calendar app](#the-drukpa-lunar-calendar-app)).
  The app's images are not here: they are the app's.
- `calendars.mjs` reads each calendar into one shape; FPMT from `test/fixtures/fpmt-observances.ts`, Rabten Choeling from the pages `../rabten-days/fetch.mjs` saves, the app from `test/fixtures/drukpa-app.ts` and `drukpa-readings.json`.
  The app covers nine separate months, not one window, so its calendar says which days it covers.
- `engine.mjs` gives the engine's side: every day's date, and every occurrence of every column with the days it could fall on.
- `compare.mjs <steinert dir> <lotsawa dir> <rabten dir>` assigns each label to a column by its label and its date together, and reports where each calendar puts each column, how that compares with the engine under both values of `a₂`, which value of `a₂` each calendar's day numbers follow, and whether the calendars agree with each other, by kind of date.
  It also prints the table below, the Drukpa months worth a screenshot, and the count that decided whether Steinert's and Lotsawa House's labels were worth a test.
  Its figures are pinned in `recorded-results.json` (`--write-recorded` rewrites it), and a run that differs exits non-zero.
- `altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>` runs `compare.mjs` on the unaltered recordings, which must pass, and then on ten altered copies, each of which must fail where the harness says it should show.

Three generators and four suites outside this folder hold part of it in `npm test`; see [What the tests hold](#what-the-tests-hold).

## How each calendar's conventions were predicted

The conventions in `compare.mjs`'s `PREDICTED` were read with `--surveyed`, which limits Steinert to 2024–2027 CE (Tibetan 2150–2154) and Lotsawa House to 21 February 2023 to 25 February 2028 CE (Tibetan 2150–2154, exactly five years; their date fixtures' windows), and committed before the century was run, so the century tests them out of sample.
That holds for Steinert and Lotsawa House only.
Rabten Choeling's conventions were read from the same century they are compared over, and FPMT's from its five years, which are all there is: for those two the comparison shows the conventions can express the calendar, not that they predict it.

Two things in the century were seen before the predictions were written, from counting labels while building the recorders: Lotsawa House prints Losar in both months of a doubled first month (so its `yearlyMonth` is not predicted), and Steinert prints no Tibetan New Year in 2084 CE ([calendar-findings.md](../../../docs/sources/calendar-findings.md), entries 1 and 3).

The Drukpa app's conventions were added after the century run and read from the same nine months they are compared over, so like Rabten Choeling's and FPMT's they are fitted, not predicted.

## The results

The predictions were committed in `352eafa`, and the century was run after it; the Drukpa row and the table were added on 2026-12-20, and every earlier figure stayed as it was.
Every figure below is in `recorded-results.json`, copied by hand: nothing checks that this page and that file agree.

The windows: FPMT 2022–2026 CE (its fixture; Tibetan 2148–2153); Steinert, Lotsawa House and Rabten Choeling 2000–2100 CE (Tibetan 2126–2227); the Drukpa app nine months, February 2001, May 2006, July and October 2024, November 2025, January, March and November 2027, and March 2028 CE (in Tibetan 2127 to 2155).
A year on this page is a Western year unless it says Tibetan.

### The table

A row per calendar, a column per holy day.
Each cell is the number of occurrences in that calendar's window on which the calendar marks exactly the days the engine gives under that calendar's own conventions (the next section) and its own value of `a₂`, "k of n".
"(+m)" counts the occurrences on which the calendar numbers a day differently from the engine, set apart because there the difference is in the date, not the holy day.
"—" means no occurrence lies wholly inside the calendar's window: most often the calendar prints no such day, but the app does print Chökhor Düchen, on 9 July 2024, whose occurrence the script drops because the second month 6 of that year is not recorded.
Three days in from each edge of a window are left out, so that no occurrence is cut; the app's months are compared whole.

| Calendar | Losar | Chötrul Düchen | Saga Dawa Düchen | Chökhor Düchen | Lhabab Düchen | Je Tsongkhapa's day | 8 | 10 | 15 | 25 | 29 | 30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FPMT | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 61 of 61 (+1) | 61 of 61 (+1) | 62 of 62 | 61 of 61 | 61 of 61 | 60 of 61 |
| christian-steinert | 96 of 97 (+4) | 95 of 95 (+6) | 93 of 93 (+8) | 100 of 100 (+1) | 90 of 90 (+11) | 89 of 89 (+12) | 1214 of 1214 (+35) | 1207 of 1207 (+42) | 1162 of 1162 (+87) | 1118 of 1121 (+128) | 1159 of 1159 (+90) | 1205 of 1213 (+36) |
| Lotsawa House | 101 of 101 | — | — | — | — | — | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 |
| Rabten Choeling | 100 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | — | 1248 of 1249 |
| Drukpa Lunar Calendar app | 1 of 1 | 1 of 1 | — | — | 2 of 2 | — | 8 of 8 | 8 of 8 | 9 of 9 | 9 of 9 | 8 of 8 | 9 of 9 |
| eszthoff | — | — | — | — | — | — | — | — | — | — | — | — |

**eszthoff** has no holy days: `tibetan-date-calculator` is a date library, whose npm description is "A library to calculate tibetan calendar details" and whose npm README names no holiday, Losar, festival, practice or Düchen (public metadata only, checked 2026-12-20).

The 15 occurrences below full agreement, each with its entry in [calendar-findings.md](../../../docs/sources/calendar-findings.md):

- FPMT, 30, November 2025: its new-moon icon is on both days 30 (19 and 20 November), where its other two doubled 30s have it on the second (entry 7).
- christian-steinert, 12 occurrences: on seven skipped 30s it prints no new moon (entry 4); on four doubled dates it marks both days, three 25s and one 30 (entry 5); and it prints no Tibetan New Year in 2084 (entry 3).
- Rabten Choeling, 2: it prints Losar 2084 in the second of the two first months, and no new moon in October 2066, where day 30 is skipped and 29 doubled (entry 2, and `test/validation/rabten-holy-days.test.ts`).

### Where each calendar puts a holy day

Read from each calendar's dates; none of them states all its rules.
Each cell counts the occurrences of the whole window, every column together, and is written "k of n".
Steinert's and Lotsawa House's were predicted from 2024–2027 and tested over the century; the other three are fitted to the window shown.

| Calendar | `a₂` its day numbers follow | Doubled date | Skipped date | Which of two months it labels leap | Yearly days in | Monthly days in a doubled month |
|---|---|---|---|---|---|---|
| FPMT, 2022–2026 | rounded, 1 of 1 divergence dates | 8, 15 and 25: both days, 5 of 5; the new moon: the second day, 2 of 3, and both once (the exception above); yearly: the second day, 1 of 1 | 25 and 29: none printed, 5 of 5; 15: the day before, 1 of 1; 30: the day after, 1 of 1 | the first, 1 of 1 | the first month, 1 of 1 | both months: 6 occurrences in each, all marked |
| christian-steinert, century | rounded, 8 of 8 | second, 168 of 172 (both days 4) | the day before, 110 of 117; a skipped 30's new moon not printed, 7 of 7 | the second, called "repeated", 38 of 38 | the first month, 20 of 21 (Losar 2084 not printed) | both months: 217 first and 212 second months marked, 2 unmarked, on skipped 30s |
| Lotsawa House, century | rounded, 8 of 8 | first, 167 of 167 | the day after, marked "(carried over)", 177 of 177; a skipped 30's labels not printed, 21 of 21 | not stated: it marks both months "(+)" | Losar in both months, 4 of 4 | both months: 226 and 226 marked, 2 and 2 unmarked, on skipped 30s |
| Rabten Choeling, century | exact, 8 of 8 | first, 156 of 156 | the day after, 169 of 169; the new moon the day before, 21 of 22 (none in October 2066) | the second, called "leap", 38 of 38 | the first month, 21 of 22 (Losar 2084 in the second) | both months, 190 of 190 |
| Drukpa app, nine months | exact, 3 of 3 | first, 2 of 2 (both 29) | the day before, 4 of 4 (8, 15, 29 and Chötrul Düchen 2028) | not measurable here: a plus sign on the second of two months, in both pairs Andreas read (2024-08-05, 2027-04-07), meaning unknown | the first month: Chökhor Düchen 2024 on 9 July, held by `test/validation/drukpa-app.test.ts`; the script cannot count it, because the second month 6 is not recorded | the first month marked, 7 of 7; no second month of a pair is recorded |
| eszthoff, 2023–2027 | rounded, 1 of 1 (from `test/fixtures/crosscheck-eszthoff.ts`) | — | — | — | — | — |

The engine puts a monthly holy day in both months of a pair, always; every calendar here that can show it does the same.
Under `PHUGPA_A2_EXACT` and `PHUGPA_A2_ROUNDED` together, the divergence dates of the century are eight: Steinert, Lotsawa House and Rabten Choeling cover all eight, FPMT and eszthoff one (2025-11-19), the app three (one in each of February 2001, May 2006 and November 2025).
The app's own note on 20 November 2025, "The 30th day of this month is doubled in the Lunar Calendar", matches `PHUGPA_A2_ROUNDED`, while its day numbers in that month, which double 29, match `PHUGPA_A2_EXACT`; nothing in the app says why.

### Whether the calendars agree with each other

Counted for each occurrence that two or more of the calendars mark, over the window they share, and split by kind of date, because on a plain day every calendar with the same day number agrees.
"Agree" means every calendar that marks the occurrence marks the same days.
An occurrence that only one calendar marks is left out of the count and shown as "+m alone": there is nothing to compare it with.

| Kind of date | FPMT, Steinert, Lotsawa House, Rabten Choeling, 2022–2026 CE | Steinert, Lotsawa House, Rabten Choeling, century | The app's nine months, with those three |
|---|---|---|---|
| Plain | 351 of 351 | 6,912 of 6,912 | 39 of 39 |
| Plain, in a doubled month | 12 of 12 | 415 of 415 | 6 of 6 |
| Doubled | 0 of 7 | 0 of 161 | 0 of 1 |
| Doubled, in a doubled month | — | 0 of 9 | — |
| Skipped | — | 0 of 105, +5 alone | 0 of 2 |
| Skipped, in a doubled month | — | 0 of 5, +2 alone | 0 of 1 |
| A yearly day in a year with two such months | — | 14 of 17 | — |
| The same, its date also doubled or skipped | 0 of 1 | 2 of 4 | — |
| A day the two values of `a₂` number differently | 1 of 2 | 5 of 7 | 1 of 2 |
| A day a calendar numbers differently | 15 of 27 | 285 of 457, +3 alone | 2 of 4 |

So on every plain day the calendars agree, and on every doubled or skipped date that two of them mark they do not, because each keeps its own convention there: Steinert the second day of a doubled date and the day before a skipped one, Lotsawa House and Rabten Choeling the first day and the day after, FPMT both days or none.
The skipped dates only one calendar marks are Rabten Choeling's new moons on a skipped 30, which Steinert and Lotsawa House do not print.

The yearly rows separate the choice of month from the placement of a day.
In years with two months of one number, the three differences in the month choice are Lotsawa House's Losar in both months in 2000, 2019 and 2065, where the others print it in the first.
Where the date is also doubled or skipped, the differences are Chökhor Düchen of 2024, in the first month 6 in every calendar but on its first day 4 in Rabten Choeling and its second in FPMT and Steinert, and Losar of 2084 (Tibetan 2211), whose first month has no day 1.
Lotsawa House prints no Düchen days, so the yearly rows rest on the others.

### The Drukpa Lunar Calendar app

Its day numbers are in `test/fixtures/drukpa-app.ts`, compared with the app by Andreas on 2026-12-16; those of March 2028 are in `drukpa-readings.json`, read by Claude from his screenshot and not compared with the app by a person.
Its 64 squares are in `drukpa-readings.json`:

- 55 day views Andreas photographed on 2026-12-20, one for each listed square, transcribed by an AI model and held to the list and to the month views' day numbers; Claude looked at five of them directly.
  Their dates are therefore the app's; their names are a transcription no person has compared letter by letter with the app.
- 2 Andreas read in the app on 2026-12-16 (27 July 2024 and 29 March 2027), named in his words.
- 7 in March 2028, read by Claude from three screenshots; Andreas checked that no list entry falls between the screens.

That the month views show no square besides these was read from the screenshots, not checked in the app.
A square missed there could only be on a day no column covers: one on a day the engine marks would make the test below fail.
Under `PHUGPA_A2_EXACT` and the conventions above, the engine gives the 61 column marks of the nine months and no other; under `PHUGPA_A2_ROUNDED` two differ, both on days whose number differs.

**Months from 2023 to 2030 CE worth a screenshot.**
In these months a column the app prints falls on a doubled or skipped date or in a doubled month, under `PHUGPA_A2_EXACT`; "held" means the recording already covers it.
The script lists 31; the kinds of case not yet held, with a month for each:

- a doubled 15 (April 2023), a doubled 8 (May 2024), a doubled 25 (February 2026) and a doubled 30 (November and December 2024);
- a skipped 25 (June 2024), a skipped 10 (June 2027) and a skipped 30 (February 2025);
- the second of two months with one number, for the monthly days (August 2024, the second month 6; April and May 2027, the second month 2);
- a skipped 30 in a doubled month (January 2030, the first month 11).

Held: July 2024, November 2025, March and November 2027, March 2028.

### What the tests hold

These run in `npm test`; the century runs above do not.

- `test/validation/rabten-holy-days.test.ts`: Rabten Choeling's century, from `test/fixtures/rabten-holy-days.ts`.
- `test/validation/drukpa-app.test.ts`: the dates of the 57 squares of the eight months in `test/fixtures/drukpa-app.ts` (`DRUKPA_APP_SQUARES`, hand-curated: the dates are what Andreas took from the app; the names stay here) are the engine's holy days under `PHUGPA_A2_EXACT` and the app's conventions, but for Western New Year, a Western-date birthday and an anniversary, and changing any one convention adds a pinned number of differences.
- `test/validation/steinert-holy-days.test.ts`: Steinert's 635 practices of 2024–2027 (`test/fixtures/steinert-holy-days.ts`, generated by `scripts/fetch-steinert-fixtures.mjs` with the date fixture, which it refuses to change unasked) are the engine's under `PHUGPA_A2_ROUNDED` and its conventions, but for the fourteen marks of three days it numbers differently.
- `test/validation/lotsawa-holy-days.test.ts`: Lotsawa House's 499 labels of 21 February 2023 to 25 February 2028 (`test/fixtures/lotsawa-holy-days.ts`, generated by `scripts/fetch-lotsawa-holy-days.mjs` from this folder's recording, which it refuses to use if a day differs from the date fixture) are the engine's under `PHUGPA_A2_ROUNDED` and its conventions, with no difference.

Steinert's and Lotsawa House's tests were added because they hold cases FPMT's fixture does not.
In their windows Steinert marks 8 occurrences on a doubled or skipped date or in a year with two such months, and Lotsawa House 15; FPMT's fixture has the same days for 2 of Steinert's and none of Lotsawa House's.
The count leaves out the occurrences a calendar does not mark (Lotsawa House's skipped 30s, which its test holds through its new-moon rule) and those it numbers differently.
"The same days in FPMT's fixture" is a statement about the recordings, not about the suites: FPMT's suite holds `EXAMPLE_OBSERVANCES` under its own conventions, so it would not fail on the same faults.
Steinert's suite also compares "Precepts", which it prints on days 8, 15 and 30, the fifteen days of Chötrul and two of the great days, and counts its two special Tsogs (11/25 and 12/10) as that day's Tsog.

### What this does not prove

- The conventions are read from dates; no calendar here states them all, so agreement shows the engine can express a calendar, not that a convention is a tradition's.
- Only Steinert's and Lotsawa House's conventions were tested out of sample.
- A calendar that prints no column says nothing about it: silence is not disagreement.
- Steinert and Lotsawa House implement the calendar arithmetic themselves (see [validation-sources.md](../../../docs/sources/validation-sources.md)); where they implement Janson too, their agreement with the engine's dates is not independent of its arithmetic.
- Whether Steinert takes its practice list and placement from FPMT's calendar is not known; until it is, its agreement with FPMT is agreement, not corroboration.
- The app's squares cover nine months chosen because the versions of the calendar differ in them, so no rate of agreement may be taken from them, and the names beside them are a transcription.

### Altered recordings

Ten altered recordings were each caught, after an unaltered run that passes, and each where the harness says it must show, not only by a non-zero exit (for example the leap label moved shows as Steinert's leap label on the first month once): a label removed, a misspelt label (Lotsawa House's and the app's), a holy day moved one day (Steinert's and the app's), a page of another year, a day number changed, a yearly day moved into the other month of a doubled pair (twice: a second Losar removed, a New Year moved), and a leap label moved to the other month.
Two of them were not caught at first, which changed the script: an alteration that changed nothing passed as uncaught until the harness refused one, and a day number changed on no column's day went unseen until the report listed every day a calendar numbers differently.
Review on 2026-12-20 found two more: the harness accepted any non-zero exit, which the pinned figures give for any change anywhere; and a holy day moved onto a third day was set aside, never counted as a miss.
Both are fixed.
Nothing alters `compare.mjs` itself, so a change to its logic followed by `--write-recorded` would re-pin its figures unseen; a diff of `recorded-results.json` in review is the check.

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
node scripts/evidence/holy-day-agreement/altered-recordings.mjs ../holy-day-recordings/steinert ../holy-day-recordings/lotsawa ../holy-day-recordings/rabten <scratch dir>
node scripts/fetch-lotsawa-holy-days.mjs ../holy-day-recordings/lotsawa
node scripts/fetch-steinert-fixtures.mjs
```
