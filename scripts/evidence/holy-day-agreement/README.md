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
- `drukpa-readings.json` holds the names of 102 of the Drukpa Lunar Calendar app's holy-day squares, one entry per square, with the names the app prints and, under `sources`, who read and who checked each (see [The Drukpa Lunar Calendar app](#the-drukpa-lunar-calendar-app)).
  The app's images are not here: they are the app's.
- `calendars.mjs` reads each calendar into one shape; FPMT from `test/fixtures/fpmt-observances.ts`, Rabten Choeling from the pages `../rabten-days/fetch.mjs` saves, the app from `test/fixtures/drukpa-app.ts` and `drukpa-readings.json`.
  The app covers 35 separate months, not one window, so its calendar says which days it covers.
- `engine.mjs` gives the engine's side: every day's date, and every occurrence of every column with the days it could fall on.
- `settings.ts` is the one home of each calendar's settings: `PREDICTED`, the conventions predicted before the century was run; `OBSERVED`, settings seen in the century but never predicted; and `ONE_OFFS`, the occurrences on which a calendar departs from its own setting, each citing its entry in [calendar-findings.md](../../../docs/sources/calendar-findings.md).
  `compare.mjs` compares the calendars with the engine under `PREDICTED` alone, and `test/holy-day-settings.test.ts` holds all three to `recorded-results.json`.
- `compare.mjs <steinert dir> <lotsawa dir> <rabten dir>` assigns each label to a column by its label and its date together, and reports where each calendar puts each column, how that compares with the engine under both values of `a₂`, which value of `a₂` each calendar's day numbers follow, and whether the calendars agree with each other, by kind of date and per holy day, and what a calendar's own day numbers do to its holy days (`numberingEffect`).
  It also prints the table below, the Drukpa months worth a screenshot, and the count that decided whether Steinert's and Lotsawa House's labels were worth a test.
  Its figures are pinned in `recorded-results.json` (`--write-recorded` rewrites it), and a run that differs exits non-zero.
- `by-holy-day-tables.mjs [--write]` builds the tables of [Where the calendars put each holy day on different days](#where-the-calendars-put-each-holy-day-on-different-days) from `recorded-results.json`, and `--write` puts them into this README; run it after `--write-recorded`.
- `altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>` runs `compare.mjs` on the unaltered recordings, which must pass, and then on ten altered copies, each of which must fail where the harness says it should show.

Three generators and six suites outside this folder hold part of it in `npm test`; see [What the tests hold](#what-the-tests-hold).

## How each calendar's conventions were predicted

The conventions in `settings.ts`'s `PREDICTED` (moved there from `compare.mjs` unchanged) were read with `--surveyed`, which limits Steinert to 2024–2027 CE (Tibetan 2150–2154) and Lotsawa House to 21 February 2023 to 25 February 2028 CE (Tibetan 2150–2154, exactly five years; their date fixtures' windows), and committed before the century was run, so the century tests them out of sample.
That holds for Steinert and Lotsawa House only.
Rabten Choeling's conventions were read from the same century they are compared over, and FPMT's from its five years, which are all there is: for those two the comparison shows the conventions can express the calendar, not that they predict it.

Two things in the century were seen before the predictions were written, from counting labels while building the recorders: Lotsawa House prints Losar in both months of a doubled first month (so its `yearlyMonth` is not predicted), and Steinert prints no Tibetan New Year in 2084 CE ([calendar-findings.md](../../../docs/sources/calendar-findings.md#lotsawa-house-prints-losar-in-both-months-when-the-first-month-is-doubled), and [its entry on Steinert's 2084](../../../docs/sources/calendar-findings.md#christian-steinert-prints-no-tibetan-new-year-in-2084)).

The Drukpa app's conventions were read from its first nine months; its other 26 months test them out of sample, and they hold on every occurrence.

## The results

The predictions were committed in `352eafa`, and the century was run after it; the Drukpa row and the table were added on 2026-12-20, and every earlier figure stayed as it was.
Every figure below is in `recorded-results.json`, copied by hand: nothing checks that this page and that file agree.

The windows: FPMT 2022–2026 CE (its fixture; Tibetan 2148–2153); Steinert, Lotsawa House and Rabten Choeling 2000–2100 CE (Tibetan 2126–2227); the Drukpa app 35 months from February 2001 to July 2030 CE (in Tibetan 2127 to 2157): the 34 of `test/fixtures/drukpa-app.ts` and March 2028.
A year on this page is a Western year unless it says Tibetan.

### The table

A row per calendar, a column per holy day.
Each cell is the number of occurrences in that calendar's window on which the calendar marks exactly the days the engine gives under that calendar's own conventions (the next section) and its own value of `a₂`, "k of n".
"(+m)" counts the occurrences on which the calendar numbers a day differently from the engine, set apart because there the difference is in the date, not the holy day.
"—" means the calendar prints no such day, or, for the app's Saga Dawa Düchen and Je Tsongkhapa's day, that no square on those dates has a name read.
Three days in from each edge of a window are left out, so that no occurrence is cut; the app's months are compared whole.

| Calendar | Losar | Chötrul Düchen | Saga Dawa Düchen | Chökhor Düchen | Lhabab Düchen | Je Tsongkhapa's day | 8 | 10 | 15 | 25 | 29 | 30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FPMT | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 61 of 61 (+1) | 61 of 61 (+1) | 62 of 62 | 61 of 61 | 61 of 61 | 60 of 61 |
| christian-steinert | 96 of 97 (+4) | 95 of 95 (+6) | 93 of 93 (+8) | 100 of 100 (+1) | 90 of 90 (+11) | 89 of 89 (+12) | 1214 of 1214 (+35) | 1207 of 1207 (+42) | 1162 of 1162 (+87) | 1118 of 1121 (+128) | 1159 of 1159 (+90) | 1205 of 1213 (+36) |
| Lotsawa House | 101 of 101 | — | — | — | — | — | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 |
| Rabten Choeling | 100 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 101 of 101 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | 1249 of 1249 | — | 1248 of 1249 |
| Drukpa Lunar Calendar app | 3 of 3 | 2 of 2 | — | 2 of 2 | 4 of 4 | — | 34 of 34 | 33 of 33 | 33 of 33 | 37 of 37 | 36 of 36 | 35 of 35 |
| eszthoff | — | — | — | — | — | — | — | — | — | — | — | — |

**eszthoff** has no holy days: `tibetan-date-calculator` is a date library, whose npm description is "A library to calculate tibetan calendar details" and whose npm README names no holiday, Losar, festival, practice or Düchen (public metadata only, checked 2026-12-20).

The 15 occurrences below full agreement, each with its entry in [calendar-findings.md](../../../docs/sources/calendar-findings.md):

- FPMT, 30, November 2025: its new-moon icon is on both days 30 (19 and 20 November), where its other two doubled 30s have it on the second ([entry](../../../docs/sources/calendar-findings.md#fpmt-prints-no-tsog-or-protector-puja-on-a-skipped-25-or-29)).
- christian-steinert, 12 occurrences: on seven skipped 30s it prints no new moon ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-prints-no-new-moon-when-day-30-is-skipped)); on four doubled dates it marks both days, three 25s and one 30 ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-marks-both-days-of-four-doubled-dates)); and it prints no Tibetan New Year in 2084 ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-prints-no-tibetan-new-year-in-2084)).
- Rabten Choeling, 2: it prints Losar 2084 in the second of the two first months ([entry](../../../docs/sources/calendar-findings.md#rabten-choeling-puts-losar-2084-in-the-second-month-1)), and no new moon in October 2066, where day 30 is skipped and 29 doubled ([entry](../../../docs/sources/calendar-findings.md#rabten-choeling-prints-nothing-on-two-skipped-dates-where-its-rule-elsewhere-moves-the-day), and `test/validation/rabten-holy-days.test.ts`).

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
| Drukpa app, 35 months | exact, 3 of 3 | first, 11 of 11 | the day before, 15 of 15 | the second, with a plus sign, 3 of 3 (its meaning is not known) | the first month, 1 of 1 (Chökhor Düchen 2024) | both months: 18 occurrences in each, all marked |
| eszthoff, 2023–2027 | rounded, 1 of 1 (from `test/fixtures/crosscheck-eszthoff.ts`) | — | — | — | — | — |

The engine puts a monthly holy day in both months of a pair, always; every calendar here that can show it does the same.
Under `PHUGPA_A2_EXACT` and `PHUGPA_A2_ROUNDED` together, the divergence dates of the century are eight: Steinert, Lotsawa House and Rabten Choeling cover all eight, FPMT and eszthoff one (2025-11-19), the app three (one in each of February 2001, May 2006 and November 2025).
The app's own note on 20 November 2025, "The 30th day of this month is doubled in the Lunar Calendar", matches `PHUGPA_A2_ROUNDED`, while its day numbers in that month, which double 29, match `PHUGPA_A2_EXACT`; nothing in the app says why.

### Whether the calendars agree with each other

Counted for each occurrence that two or more of the calendars mark, over the window they share, and split by kind of date, because on a plain day every calendar with the same day number agrees.
"Agree" means every calendar that marks the occurrence marks the same days.
An occurrence that only one calendar marks is left out of the count and shown as "+m alone": there is nothing to compare it with.

| Kind of date | FPMT, Steinert, Lotsawa House, Rabten Choeling, 2022–2026 CE | Steinert, Lotsawa House, Rabten Choeling, century | The app's 35 months, with those three |
|---|---|---|---|
| Plain | 351 of 351 | 6,912 of 6,912 | 156 of 156 |
| Plain, in a doubled month | 12 of 12 | 415 of 415 | 33 of 33 |
| Doubled | 0 of 7 | 0 of 161 | 0 of 9 |
| Doubled, in a doubled month | — | 0 of 9 | — |
| Skipped | — | 0 of 105, +5 alone | 0 of 4 |
| Skipped, in a doubled month | — | 0 of 5, +2 alone | 1 of 2 |
| A yearly day in a year with two such months | — | 14 of 17 | — |
| The same, its date also doubled or skipped | 0 of 1 | 2 of 4 | 0 of 1 |
| A day the two values of `a₂` number differently | 1 of 2 | 5 of 7 | 1 of 2 |
| A day a calendar numbers differently | 15 of 27 | 285 of 457, +3 alone | 6 of 19 |

So on every plain day the calendars agree, and on every doubled or skipped date that two of them mark they do not, because each keeps its own convention there: Steinert the second day of a doubled date and the day before a skipped one, Lotsawa House and Rabten Choeling the first day and the day after, FPMT both days or none.
The skipped dates only one calendar marks are Rabten Choeling's new moons on a skipped 30, which Steinert and Lotsawa House do not print.

The yearly rows separate the choice of month from the placement of a day.
In years with two months of one number, the three differences in the month choice are Lotsawa House's Losar in both months in 2000, 2019 and 2065, where the others print it in the first.
Where the date is also doubled or skipped, the differences are Chökhor Düchen of 2024, in the first month 6 in every calendar but on its first day 4 in Rabten Choeling and its second in FPMT and Steinert, and Losar of 2084 (Tibetan 2211), whose first month has no day 1.
Lotsawa House prints no Düchen days, so the yearly rows rest on the others.

### Where the calendars put each holy day on different days

For each holy day, the occurrences on which the calendars that print it mark different days, in each window above, and what the occurrence falls on.
An occurrence is one year's instance of a yearly holy day, or one month's of a monthly one, and it carries every cause that applies: a doubled or a skipped date, two months with one number (for a yearly day), a day the two values of `a₂` number differently, a day a calendar [numbers differently](../../../docs/sources/calendar-findings.md#christian-steinert-numbers-545-days-of-the-century-differently-from-the-engine) from the engine under its own `a₂` (FPMT three days, christian-steinert 545, the others none), or a one-off, an occurrence a calendar places otherwise than its own setting.
"How far apart" is the farthest any day one calendar marks lies from the nearest day another marks: one day; about a month, for a yearly day kept in the other of two months with one number; "one marks both days" of a doubled date where another marks one; or "one marks nothing".
The last column lists the calendars alphabetically, a slash separating those that mark different days, with the number of occurrences where a row holds more than one grouping.
**Each holy day's first row, in bold, counts the occurrences on which the calendars differ for any cause, and the rows below it divide that count by cause: an occurrence with several causes is counted once, in the row of its combination.**
On a plain date, for every holy day and in every window, the calendars agree.

The one-offs, each with its entry in [calendar-findings.md](../../../docs/sources/calendar-findings.md):

- FPMT, the new moon of November 2025 on both days 30 ([entry](../../../docs/sources/calendar-findings.md#fpmt-prints-no-tsog-or-protector-puja-on-a-skipped-25-or-29)).
- christian-steinert, both days of the doubled 25s of June 2021, August 2049 and July 2066 and of the doubled 30 of October 2043 ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-marks-both-days-of-four-doubled-dates)), and no New Year in 2084 ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-prints-no-tibetan-new-year-in-2084)).
- Rabten Choeling, no new moon in October 2066 ([entry](../../../docs/sources/calendar-findings.md#rabten-choeling-prints-nothing-on-two-skipped-dates-where-its-rule-elsewhere-moves-the-day)), and Losar 2084 in the second month 1 ([entry](../../../docs/sources/calendar-findings.md#rabten-choeling-puts-losar-2084-in-the-second-month-1)).

Three practices that christian-steinert does not print, on its days 29 of October 2043 and 2066 and its day 25 of October 2060, are counted in the tables below as days numbered differently, because each stands beside such a day ([entry](../../../docs/sources/calendar-findings.md#christian-steinert-prints-no-practice-on-three-of-its-days-25-and-29)).

The tables above hold each calendar's predictions as committed, so christian-steinert's seven skipped 30s count there as prediction misses; this section uses each calendar's settings from `settings.ts`, the predictions with the settings seen in the century (`OBSERVED`), so they count here as its setting.
It also counts a calendar that marks nothing as differing, where "Whether the calendars agree with each other" sets such an occurrence apart, and it gives an occurrence every cause that applies, where that table gives it one.
`test/holy-day-divergence.test.ts` holds the century's table to the one the engine computes from the settings alone (`test/support/holy-day-divergence.ts`): leaving aside the 465 occurrences a calendar numbers differently or places as a one-off, whether or not the calendars agree on them, the same occurrences differ, with the calendars grouped alike.

#### FPMT's window, 2022–2026 CE (Tibetan 2148–2153), with christian-steinert, Lotsawa House and Rabten Choeling

| Holy day | Where it falls | Differ | How far apart | Calendars marking the same days |
|---|---|---|---|---|
| **Losar** | any cause | **0 of 5** | | |
| **Chötrul Düchen** | any cause | **0 of 5** | | |
| **Saga Dawa Düchen** | any cause | **0 of 5** | | |
| **Chökhor Düchen** | any cause | **1 of 5** | | |
| | a doubled date and two months with one number | 1 | one day | christian-steinert, FPMT / Rabten Choeling |
| **Lhabab Düchen** | any cause | **0 of 5** | | |
| **Je Tsongkhapa's day** | any cause | **0 of 5** | | |
| **8** | any cause | **4 of 62** | | |
| | a doubled date | 2 | one day | christian-steinert / FPMT / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 2 | one day (1); one marks nothing (1) | christian-steinert / FPMT, Lotsawa House, Rabten Choeling (1); christian-steinert, Lotsawa House, Rabten Choeling / FPMT (1) |
| **10** | any cause | **1 of 62** | | |
| | a skipped date and a day numbered differently | 1 | one day | christian-steinert / FPMT, Lotsawa House, Rabten Choeling |
| **15** | any cause | **3 of 62** | | |
| | a doubled date | 1 | one day | christian-steinert / FPMT / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 1 | one day | christian-steinert, FPMT / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 1 | one day | christian-steinert / FPMT, Lotsawa House, Rabten Choeling |
| **25** | any cause | **6 of 61** | | |
| | a doubled date | 2 | one day | christian-steinert / FPMT / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 3 | one marks nothing | christian-steinert / FPMT / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 1 | one day | christian-steinert / FPMT, Lotsawa House, Rabten Choeling |
| **29** | any cause | **3 of 61** | | |
| | a skipped date and a day numbered differently | 2 | one marks nothing | christian-steinert / FPMT / Lotsawa House |
| | a day numbered differently | 1 | one day | christian-steinert / FPMT, Lotsawa House |
| **30** | any cause | **4 of 61** | | |
| | a doubled date | 2 | one day | christian-steinert, FPMT / Lotsawa House, Rabten Choeling |
| | a doubled date and the two values of `a₂` and a one-off | 1 | one day | christian-steinert, Rabten Choeling / FPMT / Lotsawa House |
| | a skipped date and a day numbered differently | 1 | one marks nothing | christian-steinert, Rabten Choeling / FPMT / Lotsawa House |

#### The century, 2000–2100 CE (Tibetan 2126–2227): christian-steinert, Lotsawa House and Rabten Choeling

| Holy day | Where it falls | Differ | How far apart | Calendars marking the same days |
|---|---|---|---|---|
| **Losar** | any cause | **8 of 101** | | |
| | a doubled date | 4 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date and two months with one number and a one-off | 1 | one marks nothing | christian-steinert / Lotsawa House / Rabten Choeling |
| | two months with one number | 3 | about a month | christian-steinert, Rabten Choeling / Lotsawa House |
| **Chötrul Düchen** | any cause | **11 of 101** | | |
| | a doubled date | 2 | one day | christian-steinert / Rabten Choeling |
| | a skipped date | 6 | one day | christian-steinert / Rabten Choeling |
| | a skipped date and a day numbered differently | 2 | one day | christian-steinert / Rabten Choeling |
| | a day numbered differently | 1 | one day | christian-steinert / Rabten Choeling |
| **Saga Dawa Düchen** | any cause | **4 of 101** | | |
| | a doubled date | 3 | one day | christian-steinert / Rabten Choeling |
| | a day numbered differently | 1 | one day | christian-steinert / Rabten Choeling |
| **Chökhor Düchen** | any cause | **4 of 101** | | |
| | a doubled date | 1 | one day | christian-steinert / Rabten Choeling |
| | a doubled date and two months with one number | 1 | one day | christian-steinert / Rabten Choeling |
| | a skipped date | 1 | one day | christian-steinert / Rabten Choeling |
| | a day numbered differently | 1 | one day | christian-steinert / Rabten Choeling |
| **Lhabab Düchen** | any cause | **2 of 101** | | |
| | a doubled date | 2 | one day | christian-steinert / Rabten Choeling |
| **Je Tsongkhapa's day** | any cause | **16 of 101** | | |
| | a doubled date | 2 | one day | christian-steinert / Rabten Choeling |
| | a skipped date | 4 | one day | christian-steinert / Rabten Choeling |
| | a skipped date and a day numbered differently | 6 | one day | christian-steinert / Rabten Choeling |
| | a day numbered differently | 4 | one day | christian-steinert / Rabten Choeling |
| **8** | any cause | **80 of 1,249** | | |
| | a doubled date | 21 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date | 35 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 8 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 16 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| **10** | any cause | **71 of 1,249** | | |
| | a doubled date | 29 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date | 28 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 8 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 6 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| **15** | any cause | **84 of 1,249** | | |
| | a doubled date | 28 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a doubled date and a day numbered differently | 1 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date | 17 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 9 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 29 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| **25** | any cause | **91 of 1,249** | | |
| | a doubled date | 27 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a doubled date and a day numbered differently | 3 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a doubled date and a one-off | 3 | one marks both days | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date | 13 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 32 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 13 | one day (12); one marks nothing (1) | christian-steinert / Lotsawa House, Rabten Choeling |
| **29** | any cause | **60 of 1,249** | | |
| | a doubled date | 20 | one day | christian-steinert / Lotsawa House |
| | a doubled date and a day numbered differently | 1 | one marks nothing | christian-steinert / Lotsawa House |
| | a skipped date | 5 | one day | christian-steinert / Lotsawa House |
| | a skipped date and a day numbered differently | 20 | one day | christian-steinert / Lotsawa House |
| | a day numbered differently | 14 | one day (13); one marks nothing (1) | christian-steinert / Lotsawa House |
| **30** | any cause | **51 of 1,249** | | |
| | a doubled date | 27 | one day | christian-steinert / Lotsawa House, Rabten Choeling |
| | a doubled date and the two values of `a₂` | 1 | one day | christian-steinert, Rabten Choeling / Lotsawa House |
| | a doubled date and a one-off | 1 | one marks both days | christian-steinert / Lotsawa House, Rabten Choeling |
| | a skipped date | 7 | one marks nothing | christian-steinert, Lotsawa House / Rabten Choeling |
| | a skipped date and the two values of `a₂` | 1 | one day | christian-steinert, Lotsawa House / Rabten Choeling |
| | a skipped date and a day numbered differently | 13 | one marks nothing | christian-steinert, Rabten Choeling / Lotsawa House |
| | a skipped date and a day numbered differently and a one-off | 1 | one marks nothing | christian-steinert / Lotsawa House, Rabten Choeling |

#### The Drukpa app's 35 months, with christian-steinert, Lotsawa House and Rabten Choeling

| Holy day | Where it falls | Differ | How far apart | Calendars marking the same days |
|---|---|---|---|---|
| **Losar** | any cause | **0 of 4** | | |
| **Chötrul Düchen** | any cause | **1 of 2** | | |
| | a skipped date | 1 | one day | christian-steinert, the Drukpa app / Rabten Choeling |
| **Saga Dawa Düchen** | any cause | **0 of 4** | | |
| **Chökhor Düchen** | any cause | **1 of 2** | | |
| | a doubled date and two months with one number | 1 | one day | christian-steinert / the Drukpa app, Rabten Choeling |
| **Lhabab Düchen** | any cause | **0 of 4** | | |
| **Je Tsongkhapa's day** | any cause | **1 of 4** | | |
| | a skipped date and a day numbered differently | 1 | one day | christian-steinert / Rabten Choeling |
| **8** | any cause | **2 of 36** | | |
| | a doubled date | 1 | one day | christian-steinert / the Drukpa app, Lotsawa House, Rabten Choeling |
| | a skipped date | 1 | one day | christian-steinert, the Drukpa app / Lotsawa House, Rabten Choeling |
| **10** | any cause | **1 of 35** | | |
| | a skipped date | 1 | one day | christian-steinert, the Drukpa app / Lotsawa House, Rabten Choeling |
| **15** | any cause | **5 of 37** | | |
| | a doubled date | 1 | one day | christian-steinert / the Drukpa app, Lotsawa House, Rabten Choeling |
| | a skipped date | 1 | one day | christian-steinert, the Drukpa app / Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 1 | one day | christian-steinert, the Drukpa app / Lotsawa House, Rabten Choeling |
| | a day numbered differently | 2 | one day | christian-steinert / the Drukpa app, Lotsawa House, Rabten Choeling |
| **25** | any cause | **9 of 38** | | |
| | a doubled date | 4 | one day | christian-steinert / the Drukpa app, Lotsawa House, Rabten Choeling |
| | a skipped date and a day numbered differently | 5 | one day | christian-steinert, the Drukpa app / Lotsawa House, Rabten Choeling |
| **29** | any cause | **7 of 36** | | |
| | a doubled date | 2 | one day | christian-steinert / the Drukpa app, Lotsawa House |
| | a skipped date | 1 | one day | christian-steinert, the Drukpa app / Lotsawa House |
| | a skipped date and a day numbered differently | 3 | one day | christian-steinert, the Drukpa app / Lotsawa House |
| | a day numbered differently | 1 | one day | christian-steinert / the Drukpa app, Lotsawa House |
| **30** | any cause | **4 of 36** | | |
| | a doubled date | 1 | one day | christian-steinert / the Drukpa app, Lotsawa House, Rabten Choeling |
| | a doubled date and the two values of `a₂` | 1 | one day | christian-steinert, the Drukpa app, Rabten Choeling / Lotsawa House |
| | a skipped date | 1 | one marks nothing | christian-steinert, Lotsawa House / the Drukpa app, Rabten Choeling |
| | a skipped date and a day numbered differently | 1 | one marks nothing | christian-steinert, the Drukpa app, Rabten Choeling / Lotsawa House |

### The Drukpa Lunar Calendar app

Its day numbers are in `test/fixtures/drukpa-app.ts`, 34 months compared with the app by Andreas (eight on 2026-12-16, twenty-six on 2026-12-20); those of March 2028 are in `drukpa-readings.json`, read by Claude from his screenshot.
Andreas checked its irregular days in the app on 2026-12-21: day 15 skipped, and day 1 of month 2 doubled, with no holy day on either.
The fixture holds the dates of the 253 squares of its months, compared with the app by Andreas with the months.
`drukpa-readings.json` holds the names of 102 squares, 95 of them in those months and 7 in March 2028:

- 55 day views Andreas photographed on 2026-12-20, one for each listed square, transcribed by an AI model and held to the list and to the month views' day numbers; Claude looked at five of them directly.
  Their dates are therefore the app's; their names are a transcription no person has compared letter by letter with the app.
- 2 Andreas read in the app on 2026-12-16 (27 July 2024 and 29 March 2027), named in his words.
- 7 in March 2028, read by Claude from three screenshots; Andreas checked that no list entry falls between the screens, and on 2026-12-21 the names on day 14, among them Chötrul Düchen, in the app.
- 38 day views Andreas photographed on 2026-12-20 in the 26 newer months: the 30 squares no holy-day column covers, 24 May 2026, and seven squares the comparison could not place by their date alone; 30 transcribed by an AI model, eight read by Claude.

Andreas checked, when he took the first 55 day views, that they and the two he read cover every square the eight month views show.
The other 158 squares have no name read, because the month view prints none.
Each lies on a date where only one column can fall, so the comparison places it by its date, and never counts it for Chötrul Düchen, Saga Dawa Düchen or Je Tsongkhapa's day, whose dates are also days 15 and 25.
Where a date could not decide, the square's day view was photographed and named, so no occurrence is set aside.
Under `PHUGPA_A2_EXACT` and the conventions above, the engine gives the app's 230 column marks and no other; under `PHUGPA_A2_ROUNDED` two differ, on 19 and 20 November 2025, the days the two values number differently.

**Months from 2023 to 2030 CE worth a screenshot.**
In these months a column the app prints falls on a doubled or skipped date or in a doubled month, under `PHUGPA_A2_EXACT`; "held" means the recording already covers it.
The script lists 31, and all 31 are now held: the 26 not held before were photographed on 2026-12-20 and are in the fixture.
March 2028 is in `drukpa-readings.json`.

### What the tests hold

These run in `npm test`; the century runs above do not.

- `test/validation/rabten-holy-days.test.ts`: Rabten Choeling's century, from `test/fixtures/rabten-holy-days.ts`.
- `test/validation/drukpa-app.test.ts`: the dates of the 253 squares of the 34 months in `test/fixtures/drukpa-app.ts` (`DRUKPA_APP_SQUARES`, hand-curated: the dates are what Andreas took from the app; the names stay here) are the engine's holy days under `PHUGPA_A2_EXACT` and the app's conventions, but for the app's own 33, each listed with the name its day view prints (Western dates, anniversaries, Tampei Düchen, and a recitation and a prayer of 2026), and changing any one convention adds a pinned number of differences.
- `test/validation/steinert-holy-days.test.ts`: Steinert's 635 practices of 2024–2027 (`test/fixtures/steinert-holy-days.ts`, generated by `scripts/fetch-steinert-fixtures.mjs` with the date fixture, which it refuses to change unasked) are the engine's under `PHUGPA_A2_ROUNDED` and its conventions, but for the fourteen marks of three days it numbers differently.
- `test/validation/lotsawa-holy-days.test.ts`: Lotsawa House's 499 labels of 21 February 2023 to 25 February 2028 (`test/fixtures/lotsawa-holy-days.ts`, generated by `scripts/fetch-lotsawa-holy-days.mjs` from this folder's recording, which it refuses to use if a day differs from the date fixture) are the engine's under `PHUGPA_A2_ROUNDED` and its conventions, with no difference.
- `test/holy-day-settings.test.ts`: `settings.ts` against the placements pinned in `recorded-results.json` (every value other than a column's setting is one of the calendar's listed `ONE_OFFS`, and every miss and exception there is listed, but for Steinert's seven skipped 30s, which are its setting) and against the conventions the four suites above use.
- `test/holy-day-divergence.test.ts`: the century's `byHolyDay` in `recorded-results.json` against the table the engine computes from `settings.ts` alone, as [Where the calendars put each holy day on different days](#where-the-calendars-put-each-holy-day-on-different-days) says, and that section's tables against what `by-holy-day-tables.mjs` builds from `recorded-results.json`.
- `test/why-trust-these-dates.test.ts`: the figures the shipped page quotes from here, against `recorded-results.json`: christian-steinert's 545 days, the 84 holy days and 14 new moons they move or add (`numberingEffect`), and the single dates.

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
- Christian Steinert wrote on 2026-12-20 that the site's practice associations are "mostly based on calendars from the FPMT practice dates", that its dates come from calculations Alexander Berzin devised for the Tibetan Medical and Astronomical Institute, and, of using the second day of a doubled day number, "my impression was that this is what the FPMT is doing". So where Steinert and FPMT agree on a holy day, that is not corroboration; on doubled dates they differ (FPMT marks both days of a doubled 8, 15 or 25).
- The app's squares cover 35 months chosen because the versions of the calendar differ in them, or because a holy day falls on a doubled or skipped date in them, so no rate of agreement may be taken from them; the names beside 102 of them are a transcription or a reading, and 158 have no name read.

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
