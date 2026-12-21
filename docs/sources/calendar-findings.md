# Findings in other calendars

A log, kept at Andreas' request (2026-12-20), of what the calendars compared in `scripts/evidence/holy-day-agreement/` do that departs from their own pattern or from the other calendars, found while building the holy-day agreement table.
A year here is a Western (CE) year unless it says Tibetan.
Each entry says what was seen, on which dates, in which recording, and how it reads against that calendar's own pattern.
None calls a calendar wrong: a calendar states its rule rarely, and a departure may be a rule nobody here knows.
The entries are grouped by calendar, in the order of the README's table, and are referred to by a link to their heading.
An entry is never removed; a later explanation is added to it.

The recordings are those of the [README](../../scripts/evidence/holy-day-agreement/README.md), 2000 to 2100 CE, checked against `recorded-manifest.json`; Rabten Choeling's are those of [`scripts/evidence/rabten-days/`](../../scripts/evidence/rabten-days/README.md).

## FPMT

### FPMT prints no Tsog or Protector puja on a skipped 25 or 29

In 2022–2026 CE (Tibetan 2148–2153), FPMT's whole recording, day 25 is skipped three times and day 29 twice, and FPMT prints no Tsog and no Protector puja in those months: the skipped 25s between 1 and 2 June 2024, 20 and 21 June 2025, and 9 and 10 July 2026, and the skipped 29s between 8 and 9 February 2024 and between 15 and 16 May 2026.
On a skipped 15 it puts the full moon on the day before, and on a skipped 30 the new moon on the day after, one case each.
Its moon icons mark both days of the doubled 30 of November 2025 (19 and 20 November), where its other two doubled 30s have the icon on the second day only.

## christian-steinert

### christian-steinert prints no Tibetan New Year in 2084

In 2084 day 1 of the first month 1 is skipped (Steinert numbers 7 February day 2), and Steinert prints "Tibetan New Year" on no day of that year; it prints it once in each of the other 100 years of the century.
Its own stated rule for a skipped date is the preceding day ("the event done on the previous Tibetan date"), which for Losar would be 30 of month 12 of the year before, 6 February 2084; it leaves that day as it is (New Moon, Precepts).
Nor does it use the second month 1, whose day 1 is 7 March 2084, as Rabten and Lotsawa House do.

### christian-steinert puts Losar on the second day when day 1 is doubled

In four years of the century day 1 of month 1 is doubled.
Steinert prints "Tibetan New Year" on the second of the two days; Lotsawa House and Rabten Choeling print Losar on the first:

| Year | christian-steinert | Lotsawa House and Rabten Choeling |
|---|---|---|
| 2036 (Tibetan 2163) | 28 February | 27 February |
| 2037 (Tibetan 2164) | 16 February | 15 February |
| 2098 (Tibetan 2225) | 4 March | 3 March |
| 2099 (Tibetan 2226) | 21 February | 20 February |

This is Steinert's rule for every doubled date, the second day (168 of 172 in the century), applied to the new year.
Janson computes the new year as one day after the last day of the preceding year, which is the first of the two; `losarFor` gives that day in all four years, under both values of `a₂`.

### christian-steinert prints no new moon when day 30 is skipped

Steinert keeps every other skipped date's practice on the preceding day, as its own descriptions state, and that was the prediction for day 30 too, read from 2024–2027, where no day 30 that it numbers as the engine does is skipped.
Over the century it prints no "New Moon" in any of the seven months whose day 30 is skipped and whose days around it Steinert numbers as the engine does: the skipped 30s between 3 and 4 January 2030, 22 and 23 February 2039, 12 and 13 March 2040, 22 and 23 March 2050, 3 and 4 October 2089, 5 and 6 September 2097, and 24 and 25 September 2098.
Its other skipped 30s fall among the days it [numbers differently](#christian-steinert-numbers-545-days-of-the-century-differently-from-the-engine).
[Lotsawa House does the same](#lotsawa-house-prints-no-new-moon-when-day-30-is-skipped); Rabten puts the new moon on the 29th, and FPMT, in its one case, on day 1.

### christian-steinert marks both days of four doubled dates

Steinert keeps a doubled date's practice on the second of the two days: 27 of its 30 doubled 25s and 28 of its 29 doubled 30s in the century, and all its doubled 8s, 10s, 15s and 29s.
Four times it marks both days:

- Tsog on 4 and 5 June 2021, 22 and 23 August 2049, and 16 and 17 July 2066 (each a doubled 25);
- New Moon on 2 and 3 October 2043 (a doubled 30).

Nothing in its output says why these four differ.

### christian-steinert numbers 545 days of the century differently from the engine

Steinert's day numbers follow `PHUGPA_A2_ROUNDED` on all eight days of the century where the two values of `a₂` give different numbers, but on 545 days of the century its number is not the engine's under that config.
23 of them are in 2024–2027 CE (Tibetan 2150–2154), the figure `test/validation/crosscheck.test.ts` holds.
On all 545 its number is one higher than the engine's.
On 531 of them two lunar days end on that calendar day: Steinert gives the number of the second and the engine, following Janson's rule, that of the first.
The other 14 all fall between 19 and 27 July, in 2019, 2032, 2034, 2043, 2046, 2054, 2070, 2074, 2077, 2088 and 2094, eight of them where the engine doubles a day and Steinert doubles the next number; nothing in its output says why.
On these days its holy days follow its own numbering (for example its full moon of 17 September 2024, a day it numbers 14, because it skips 15 where the engine skips 16), so they are counted as date differences in the README, not as a different placement of the holy day.
Lotsawa House and Rabten Choeling number every day of the century as the engine does under their own value of `a₂`; FPMT differs on three days, documented in `docs/development/testing.md`.

### christian-steinert prints no practice on three of its days 25 and 29

Steinert prints "Tsog" on its day 25 and "Protector Puja" on its day 29 wherever it has such a day in the century, except on three:

| Day | Steinert's number, and the days beside it | The engine's |
|---|---|---|
| 1 October 2043 | 29 (28, 30) | 29 (27, 30) |
| 18 October 2060 | 25 (24, 26) | 25 (23, 26) |
| 17 October 2066 | 29 (28, 30) | 29 (28, 29) |

Each stands beside a day it [numbers differently](#christian-steinert-numbers-545-days-of-the-century-differently-from-the-engine), which is why the README counts them there and not as one-offs.
Nothing in its output says why they are missing.

## Lotsawa House

### Lotsawa House prints Losar in both months when the first month is doubled

In the four years of the century whose first month is doubled, Lotsawa House prints "Losar" on day 1 of each of the two months:

| Year (CE) | First month 1 | Second month 1 |
|---|---|---|
| 2000 | 6 February | 7 March |
| 2019 | 5 February | 7 March |
| 2065 | 6 February | 7 March |
| 2084 | 7 February, its day 2, "Losar (carried over)", because day 1 is skipped | 7 March |

So a year has two Losars on it, a month apart.
In the same years FPMT has no recording, Rabten prints Losar once (in the first month, except [2084](#rabten-choeling-puts-losar-2084-in-the-second-month-1)) and christian-steinert once (in the first month, except [2084](#christian-steinert-prints-no-tibetan-new-year-in-2084)).
Losar is its only yearly day, and its monthly days are in both months of each of the century's 38 doubled months (except [on a skipped 30](#lotsawa-house-prints-no-new-moon-when-day-30-is-skipped)), so Losar is placed as they are.

### Lotsawa House prints no new moon when day 30 is skipped

In all 21 months of the century whose day 30 is skipped, Lotsawa House prints neither "Shakyamuni Buddha Day" nor "New Moon", where it moves every other skipped date's labels to the following day and marks them "(carried over)", except ["Amitabha Buddha Day" on a skipped 15](#lotsawa-house-moves-both-of-day-15s-labels-off-a-skipped-15-but-marks-only-one-carried-over).
Day 1 of the next month would be the following day, so the label would leave its month; that may be the reason, but the calculator does not say.
[christian-steinert does the same](#christian-steinert-prints-no-new-moon-when-day-30-is-skipped).

### Lotsawa House moves both of day 15's labels off a skipped 15, but marks only one "(carried over)"

In all 26 months of the century whose day 15 is skipped, Lotsawa House prints "Amitabha Buddha Day" and "Full Moon (carried over)" on the following day.
Both labels have moved off the skipped date, but only the full moon carries the mark (for example 24 December 2026).
On every other skipped date it moves the date's label and marks it ([day 30](#lotsawa-house-prints-no-new-moon-when-day-30-is-skipped) is the exception).

## Rabten Choeling

### Rabten Choeling prints nothing on two skipped dates, where its rule elsewhere moves the day

Rabten keeps a skipped date's holy day on the following day (and the new moon on the preceding one) everywhere else in the century, as [`scripts/evidence/rabten-holy-days/`](../../scripts/evidence/rabten-holy-days/README.md) records.
Twice it prints nothing:

- **Sangpo Chu Tsom 2087**: its date, 6 of month 11, is skipped; under its pattern the day would be 31 December 2087.
- **The new moon of 18 October 2066**: day 30 is skipped and day 29 doubled; under its pattern the new moon would be on the second day 29, 18 October.

A related departure, [Losar 2084](#rabten-choeling-puts-losar-2084-in-the-second-month-1), is below.

### Rabten Choeling puts Losar 2084 in the second month 1

In 2084 (Tibetan 2211) the first month is doubled, and the first of the two months 1 has no day 1: it is skipped, and Lotsawa House and christian-steinert number 7 February day 2.
Rabten Choeling prints Losar on day 1 of the second month 1, 7 March, where it keeps its other 43 yearly days in doubled months in the first.
Its rule for a skipped date elsewhere is the following day, which for Losar is 7 February, the day `losarFor` gives and Lotsawa House marks "Losar (carried over)".
christian-steinert [prints no New Year that year](#christian-steinert-prints-no-tibetan-new-year-in-2084).

## The Drukpa Lunar Calendar app

### The Drukpa Lunar Calendar app's note on 20 November 2025 names a different doubled day from the one its month view shows

On 20 November 2025 the app's day view carries the note "The 30th day of this month is doubled in the Lunar Calendar".
Its month view for November 2025 prints day 29 on both 18 and 19 November, and day 30 once, on 20 November.
The note matches the day numbers of `PHUGPA_A2_ROUNDED`, which doubles 30 that month; the month view matches `PHUGPA_A2_EXACT`, which the app's day numbers follow in every month compared.
Nothing in the app says why the two differ.
