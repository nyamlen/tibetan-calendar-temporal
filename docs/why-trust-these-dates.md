# Why you can trust these dates

The dates this package computes are checked against calendars drawn from the almanacs published by the traditional calendar authorities.
Those almanacs do not come from Janson's paper, the source of this package's arithmetic, so agreeing with them is independent evidence.
FPMT's monthly calendars, prepared from the Men-Tsee-Khang almanac, are compared day by day, and the Royal Government of Bhutan's own calendar on chosen days.
The dates are also checked day by day against independent implementations written by other people.
Where a source differs from the package, this page says so, and says what the evidence shows about the difference.

That checking matters because a Tibetan calendar is not a lookup table.
Every date this package returns is computed, and a computed calendar can be wrong in ways that look
entirely plausible — a day number one higher than the almanac prints, a leap month in the wrong
year, a festival on the wrong side of a doubled date.
None of those crash anything.
They simply produce a calendar that is quietly incorrect, which for a calendar people plan practice
around is the expensive kind of error.

This page is the honest account of what has been checked, against what, and over which years.
It assumes no programming knowledge.
If the calendar itself is unfamiliar, read
[how it is calculated](how-it-is-calculated.md)
first.

## Contents

- [Where the arithmetic comes from](#where-the-arithmetic-comes-from)
- [What has been checked, and over what years](#what-has-been-checked-and-over-what-years)
  - [How much has actually been checked](#how-much-has-actually-been-checked)
  - [The Tibetan (Phugpa) calendar](#the-tibetan-phugpa-calendar)
  - [Phugpa with the exact value](#phugpa-with-the-exact-value)
  - [The Bhutanese calendar](#the-bhutanese-calendar)
  - [Observances](#observances)
  - [Where the calendars put a holy day on different days](#where-the-calendars-put-a-holy-day-on-different-days)
- [What is not established](#what-is-not-established)
- [Why the results are identical everywhere](#why-the-results-are-identical-everywhere)
- [How to cite this](#how-to-cite-this)

## Where the arithmetic comes from

The engine implements Svante Janson's *Tibetan Calendar Mathematics*
([arXiv:1401.6285](https://arxiv.org/abs/1401.6285)), a mathematical description of the Phugpa
system and its variants.
It is a clean-room implementation: it was written from that paper alone and shares no code with any
other Tibetan calendar library.

That matters for a reason beyond licensing.
When this engine agrees with another implementation, the agreement means something, because the two
did not arrive at their answer the same way.
Two programs descended from the same source agreeing tells you nothing at all — a point the project
takes seriously enough to organise its sources around, in
[validation sources](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md#lineage-is-the-thing-that-matters).
The checks against the almanac calendars are the strongest of all, because those calendars come from the tradition's own almanacs rather than from Janson's paper.

## What has been checked, and over what years

The single most important thing on this page is that **every claim of agreement comes with the
range of years it covers.**
Agreement quoted without its window is not evidence; it is advertising.

Each window is given in the Common Era and in the Tibetan royal era.
A window of days names the Tibetan years holding its first and last day; a window of whole Western years runs from 1 January of its first year to 31 December of its last; a window of Janson's years converts each end to the royal era, which is the CE year plus 127.

### How much has actually been checked

More than **19,000 rows** of published calendar data are committed to this repository and compared
against the engine on every change. That number is worth breaking down rather than quoting, because
the shape of it matters more than the size:

| What | Rows | Against |
|---|---|---|
| Bhutanese days, 1 Jan 2000 – 2 Apr 2030 (Tibetan 2126–2157) | 11,050 | one lineage (Henning's software) |
| Phugpa days, 1 Jan 2022 – 25 Feb 2028 (Tibetan 2148–2154) | 6,944 | **four independent sources** |
| Royal Government of Bhutan days, 2025–2026 CE (Tibetan 2151–2153) | 25 | an independent almanac |
| Phugpa days with the exact `a₂`, thirty-four months of 2001–2030 CE (Tibetan 2127–2157) | 1,028 | the Drukpa Lunar Calendar app |
| Losar, 1927–2046 CE (Tibetan 2054–2173) | 120 | Janson |
| Leap months across four traditions, 2000–2030 CE (Tibetan 2127–2157) | 124 | Janson (for 2021–2030 CE, Tibetan 2148–2157, Janson's own values from his published source files, which he left out of the printed paper) |
| Astrological attributes | see below | Janson's tables, and FPMT for the mansion and the yoga |

**Two honest qualifications, and they are the reason the table is here rather than a headline
number.**

The 6,944 Phugpa rows are **comparisons, not distinct days**: the four sources overlap only in part
— all four cover the same days only from 1 January 2024 to 31 December 2026 — and between them they
cover **2,247 distinct days**, every day from 1 January 2022 to 25 February 2028 (Tibetan 2148–2154).
Four independent sources agreeing on the same day is much stronger evidence than one source checked
on four times as many days, which is exactly why the number is presented this way round.

And the 11,050 Bhutanese rows, though far the largest block, descend from **a single lineage**. They
establish that the engine reproduces Henning's Bhutanese calendar for just over thirty years, from
1 January 2000 to 2 April 2030.
They do not independently establish that the calendar is right, because a shared misreading would
appear in both.
The twenty-five Royal Government rows are the only genuinely independent check on Bhutanese day
numbers, and twenty-five is what it is.

So the useful summary is not "19,000 days verified". It is: **four independent Phugpa sources which
between them cover every day from 1 January 2022 to 25 February 2028 (Tibetan 2148–2154), just over thirty years of
Bhutanese dates against one lineage plus twenty-five government-published days, and 120 years of
Losar against Janson.**

### The Tibetan (Phugpa) calendar

This section checks `PHUGPA_A2_ROUNDED`, the rounded value; the exact one has [its own section](#phugpa-with-the-exact-value).

Checked **day by day against four independent sources, which between them cover every day from
1 January 2022 to 25 February 2028 (Tibetan 2148–2154)** — FPMT's own published monthly calendars and three independent
implementations.
Each source covers its own window, and a claim resting on one of them should quote that source's:

| Source | What it is | First day | Last day | Days | Agree |
|---|---|---|---|---|---|
| FPMT monthly calendars | published almanac | 1 Jan 2022 | 31 Dec 2026 | 1,826 | 1,823 — three days differ, explained below |
| Lotsawa House | independent implementation | 21 Feb 2023 | 25 Feb 2028 | 1,831 | all |
| eszthoff | independent implementation | 1 Jan 2023 | 31 Dec 2027 | 1,826 | all |
| christian-steinert | independent implementation | 1 Jan 2024 | 31 Dec 2027 | 1,461 | 1,438 |

- **FPMT's monthly calendars** are the practice calendars the Foundation for the Preservation of the
  Mahayana Tradition publishes each month, prepared from the Men-Tsee-Khang calendar.
  The agreement in this table is on **dates** only; which days carry an observance is a separate
  check, with a narrower window, described under "Observances" below.
- **Lotsawa House** is a library of translated Tibetan Buddhist texts whose website carries a Phugpa
  calendar calculator.
- **eszthoff** is `tibetan-date-calculator`, an openly published calendar library; only the dates it
  computes are used here.
- **christian-steinert** is Christian Steinert's *Tibetan Buddhist Practice Dates* website.
  It differs from the engine on 23 days, each by one number beside a skipped date.
  On each, the engine follows the rule Janson states for naming a day when two lunar days end on it, in §6 of his paper, the section on days: "if two lunar days end the same calendar day, then the calendar day gets the name of the first of them".
  Christian Steinert's site gives it the name of the second, and Lotsawa House gives the same number as the engine on all 23.

Two of the four, Lotsawa House and eszthoff, agree on every single day in range, including every
doubled date, both leap months and every skipped date.

Outside that window of just over six years the evidence is thinner and differently shaped:

- **Losar, 1927–2046 CE (Tibetan 2054–2173)** — Janson prints the Tibetan New Year for 120 consecutive years. The engine
  reproduces all 120.
- **The epoch year, 806 CE (Tibetan 933)** — the founding constants match his to six decimal places.
- **1027–1091 CE (Tibetan 1154–1218)** — Janson's own computer search found 16 places where two defensible values of one
  lunar constant give different dates in what he calls the first 65-year cycle.
  The engine reproduces all 16, and his counts for the twentieth and twenty-first centuries too.
  This is the only external check on calendar output before 1927.

The precise statement of what that does and does not establish is at
[testing.md, what that does and does not cover](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md#what-that-does-and-does-not-cover).

**Full and new moons** are checked against the moons FPMT marks on its monthly calendars, from
1 January 2022 to 31 December 2026.
Over those five years FPMT marks 124 full and new moons, and the engine puts 123 of them on the same
day.
The 124th is the new moon of February 2025, where the two give different dates.
Day 30 is skipped that month, so the engine places the new moon on the 27th, and FPMT marks it one day later, on the 28th.
FPMT's calendar, the three implementations and Janson's table of Losar dates all begin the new year, month 1, on 28 February.
So the 27th is the last day of the old month, the day of its new moon, and FPMT's own calendar puts that new moon's Sojong on the 27th, as Rabten Choeling's schedule does.
FPMT's other moons follow the Tibetan calendar rather than astronomy, and its mark on the 28th falls on the date of the astronomical new moon in Universal Time, though why FPMT dates that new moon so is not known; the measurement is in the
[testing strategy](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md#fpmts-moon-icons).

### Phugpa with the exact value

`PHUGPA_A2_EXACT` is Phugpa with a more precise value for one number of the moon's motion, `a₂`.
**It gives the month and day numbers of the Drukpa Lunar Calendar app** (copyright Drukpa Publications) on all 1,028 days compared, which are thirty-four whole months between February 2001 and July 2030 (Tibetan 2127–2157).
`PHUGPA_A2_ROUNDED` differs from the app on three of those days, 10 February 2001, 10 May 2006 and 19 November 2025: the three dates Janson gives as examples of the two values leading to different days.

The months were chosen because versions of the Tibetan calendar differ in them, or because a holy day falls on a doubled or skipped date in them.
They show which value of `a₂` the app's day numbers match, and are not a sample to take a rate from.
Rabten Choeling's calendar, published by a Buddhist centre in Switzerland, matches it too: `PHUGPA_A2_EXACT` gives its day number on [every day compared](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md#rabten-choelings-calendar-hennings-lunar-anomaly-value-method-unstated), 2000 to 2100 CE (Tibetan 2126–2227), in a comparison made once, in December 2026.

**Both calendars mark the other month of a doubled pair.** The app puts a plus sign on the second of the two months in all three pairs checked, month 6 of 2151, month 2 of 2154 and month 11 of 2156. Rabten Choeling's calendar labels the second one "leap" in all 38 pairs it shows. This package, following the Phugpa rule Janson states, calls the first one the leap month. The days and their numbers are the same.

That comparison is of month and day numbers.
Holy days also depend on the observance rules: both calendars' are compared under [Observances](#observances) below.
Where the two values give a day a different number, a holy day tied to that number can move too.
In this package's example configuration, Dharma Protector Day is day 29 of the month: in November 2025 it falls on the 18th with either value, and with the exact one on the 19th as well.

Who calculates either calendar is not known, so this shows that the dates are in use, and is not independent confirmation of the arithmetic.

### The Bhutanese calendar

Checked **day by day from 1 January 2000 to 2 April 2030** against calendar data descending from
Edward Henning's Bhutanese calendar software, and separately against **twenty-five days of the Royal
Government of Bhutan's own published calendar** for 2025–2026 CE (Tibetan 2151–2153), including three skipped days, two
doubled days and Losar.

| Source | What it is | First day | Last day | Days | Agree |
|---|---|---|---|---|---|
| Henning's lineage | calendar data from Edward Henning's Bhutanese calendar software | 1 Jan 2000 | 2 Apr 2030 | 11,050 | all, with `BHUTAN_A2_EXACT` |
| Royal Government of Bhutan | the government's own published calendar, read from a scan by a person | 2 Jan 2025 | 24 Jun 2026 | 25, chosen rather than consecutive | all |

Three qualifications, all of which matter:

- The window ends on **2 April 2030**, not at the end of the year, because the upstream source
  carries one leap month Janson does not list.
- The long day-by-day check validates `BHUTAN_A2_EXACT`, not `BHUTAN_A2_ROUNDED`; the two differ on three days inside the window.
- Everything checking Bhutanese **day numbers** except the Royal Government calendar traces back to
  a single lineage. That government calendar is the only genuinely independent check, and it is
  twenty-five days.

### Observances

`EXAMPLE_OBSERVANCES`, the example configuration, is checked against **FPMT's own published
monthly calendars for 2022–2026 CE (Tibetan 2148–2153)** — not merely against FPMT's guidance page, but against the
calendars themselves, day by day, under FPMT's labels.
The monthly rules — the Medicine Buddha, Tara, tsog and protector days — agree with every printed
label on all but two days of that window, both of them days where FPMT's day number is not the
engine's.

Sojong follows a counted fortnightly schedule, and each part of the rule rests on a source.
How long each fortnight runs comes from Geshe Gyaltsen's explanation, in Ven. Thubten Chöying's notes.
Where each year's count starts, how a leap month counts, and that no sojong falls on Losar, are read from Rabten Choeling's published schedule, which states no method.
The rule reproduces that schedule from 19 February 2000 to 31 December 2100, 2,490 days, in both directions.
FPMT's own calendar prints one run of 17 sojongs in 2022, 30 April to 22 December, [each a day earlier](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/fpmt-calendar.md#sojong-one-17-day-departure-from-the-counted-schedule) than the rule gives.
The fortnight that leads into the run is a day shorter than the notes give, and the one that leads out of it a day longer; why is not known.

**Rabten Choeling's holy days are reproduced too, once a config states its conventions.**
Its calendar keeps a holy day on the first of two days with the same number and on the day after a skipped one, and a yearly day in the first of two months with the same number; the new moon alone falls on the day before a skipped day 30.
Two of its three settings, for doubled and for skipped dates, differ from the example configuration's, which follows FPMT.
With them, `PHUGPA_A2_EXACT` gives 7,555 of the 7,556 holy days, Guru Puja days and moons Rabten prints from 2000 to 2100 CE (Tibetan 2126–2227).
The other is Losar 2084, which Rabten prints on [7 March](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#rabten-choeling-puts-losar-2084-in-the-second-month-1), day 1 of the second of the two months numbered 1; the engine gives 7 February, day 2 of the first, because that month has no day 1 and Janson's new year is the day after the old year ends.
Under those settings the engine also gives a holy day on three days where Rabten prints none, each for a date that is skipped that year: that year's Losar, [a new moon in October 2066 and a yearly day in December 2087](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#rabten-choeling-prints-nothing-on-two-skipped-dates-where-its-rule-elsewhere-moves-the-day).
Rabten states no such rule; the settings are read from its dates.

**So are the holy days of three more calendars, each under its own settings.**
The Drukpa Lunar Calendar app keeps a holy day on the first day when its day number is doubled, and on the day before when it is skipped.
It marks 253 of the 1,028 days in its thirty-four months of 2001–2030 CE (Tibetan 2127–2157) as holy days.
With those settings `PHUGPA_A2_EXACT` gives 220 of them, and no day the app leaves unmarked; the other 33 are the app's own observances, such as anniversaries and Western holidays, which no setting here describes.
christian-steinert's *Tibetan Buddhist Practice Dates* keeps a practice on the second day when its day number is doubled, and on the day before when it is skipped.
`PHUGPA_A2_ROUNDED` gives the day of 624 of the 631 practices it compares, of 2024–2027 CE (Tibetan 2150–2154); the other four of its 635 are H.H. the Dalai Lama's birthday, a Western date.
The seven it does not give fall on three days, each beside a skipped day number, where Steinert numbers the day one higher than the engine: when two lunar days end on the same calendar day, Steinert gives that day the second number and the engine, following Janson's rule, the first, so a practice whose number Steinert skips falls one day earlier.
The Lotsawa House calculator keeps a holy day on the first day when its day number is doubled, and on the day after when it is skipped, and prints neither the new moon nor Shakyamuni Buddha Day when day 30 is skipped; `PHUGPA_A2_ROUNDED` gives all 499 of its labels from 21 February 2023 to 25 February 2028 (Tibetan 2150–2154).
The settings are read from their dates; christian-steinert's own event descriptions also say that a practice whose day is skipped is done "on the previous Tibetan date".
How often these calendars put a holy day on different days is [below](#where-the-calendars-put-a-holy-day-on-different-days); where each puts every holy day is in the [evidence for this comparison](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/scripts/evidence/holy-day-agreement/README.md).

The fire-puja rule agrees with FPMT's labels on 1,786 of 1,826 days, 97.8%.
This is Lama Zopa Rinpoche's published rule, applied as he gives it.
FPMT's calendar also adjusts it around doubled and skipped days in a way the published advice mentions but doesn't spell out; in five years, 39 of the 40 days where the two differ fall in a month holding a doubled or skipped day.

### Where the calendars put a holy day on different days

If your centre's calendar and this package give Saga Dawa Düchen on different days, that is expected in some years, and the tables below say how often, by how much and why.

**In short**, over 2000–2100 CE (Tibetan 2126–2227), with each calendar's settings:

- **On an ordinary date the calendars agree**, on every holy day.
- **Losar differs in 8 of 101 years.**
  In 4, day 1 is doubled and the calendars are one day apart; in 3, the first month is doubled and Lotsawa House prints Losar in both, about a month apart; in 2084 day 1 is skipped in a doubled first month.
- **The other yearly holy days differ only on a doubled or skipped day, and always by one day**: Lhabab Düchen in 2 of 101 years, Saga Dawa Düchen and Chökhor Düchen in 3, Chötrul Düchen in 10 and Je Tsongkhapa's day in 12.
- **The monthly practice days differ on every doubled or skipped day but two.**
  So each differs in about 4 to 6 months of every hundred: day 29 least often, in 47 of 1,249 months, and day 25 most often, in 78.
- **The two values of `a₂` matter for two new moons and for no yearly holy day.**

christian-steinert also numbers some days differently, which adds to these; that is described after the tables.

On most dates the five calendars above put the holy days below on the same day.
They can differ in three cases:

- **A doubled day**: two calendar days have the same number. Each calendar has its own setting for which one it keeps.
- **A skipped day**: no calendar day has the number. Each calendar has its own setting for where the holy day goes.
- **A doubled month**: two months of the year have the same number. A yearly holy day can be kept in the first, the second or both.

They can also differ where they number the day itself differently: now and then because of the two values of `a₂`, and in christian-steinert's calendar by another rule, described after the tables.
Outside these cases, every calendar that marks one of the holy days in the tables marks it on the same day.

The tables are computed by this package over 2000–2100 CE (Tibetan 2126–2227).
Each calendar is given the settings read from its dates and its own value of `a₂`: `PHUGPA_A2_ROUNDED` for christian-steinert, FPMT and Lotsawa House, `PHUGPA_A2_EXACT` for the Drukpa app and Rabten Choeling.
**Each holy day's first row, in bold, counts the Tibetan years, or months, in which the calendars differ for any cause, and the rows below it divide that count by cause: one with several causes is counted once, in the row of its combination.**
"How far apart" is the largest distance between any two of the calendars; "one marks nothing" means that at least one of them has no such day that month.
What the calendars themselves print is in the [evidence for this comparison](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/scripts/evidence/holy-day-agreement/README.md#where-the-calendars-put-each-holy-day-on-different-days).

**The yearly holy days.**
Each example gives the days in the same order as the column before it, and is the row's first after 2026 CE, or its only one.

| Holy day | Where its date falls | Years they differ | How far apart | Where each calendar's settings put it | An example |
|---|---|---|---|---|---|
| **Losar**, month 1, day 1 | any cause | **8 of 101** | one day, or about a month | | |
| | on a doubled day | 4 | one day | second day: christian-steinert, FPMT; first day: the Drukpa app, Lotsawa House, Rabten Choeling | 2036 (Tibetan 2163): 28 February; 27 February |
| | in a doubled month | 3 | about a month | first month: christian-steinert, the Drukpa app, FPMT, Rabten Choeling; both months: Lotsawa House | 2065 (Tibetan 2192): 6 February; 6 February and 7 March |
| | on a skipped day in a doubled month | 1 | about a month | day before, first month: christian-steinert, the Drukpa app; day after, both months: Lotsawa House; day after, first month: Rabten Choeling (not seen: FPMT) | 2084 (Tibetan 2211): 6 February; 7 February and 7 March; 7 February (as computed; what is printed is below) |
| **Chötrul Düchen**, month 1, day 15 | any cause | **10 of 101** | one day | | |
| | on a doubled day | 2 | one day | second day: christian-steinert, FPMT; first day: the Drukpa app, Rabten Choeling | 2031 (Tibetan 2158): 9 March; 8 March |
| | on a skipped day | 8 | one day | day before: christian-steinert, the Drukpa app; day after: Rabten Choeling (not seen: FPMT) | 2028 (Tibetan 2155): 10 March; 11 March |
| **Saga Dawa Düchen**, month 4, day 15 | any cause | **3 of 101** | one day | | |
| | on a doubled day | 3 | one day | second day: christian-steinert, FPMT; first day: Rabten Choeling | 2034 (Tibetan 2161): 2 June; 1 June |
| **Chökhor Düchen**, month 6, day 4 | any cause | **3 of 101** | one day | | |
| | on a doubled day | 1 | one day | second day: christian-steinert, FPMT; first day: the Drukpa app, Rabten Choeling | 2050 (Tibetan 2177): 23 July; 22 July |
| | on a skipped day | 1 | one day | day before: christian-steinert, the Drukpa app; day after: Rabten Choeling (not seen: FPMT) | 2098 (Tibetan 2225): 31 July; 1 August |
| | on a doubled day in a doubled month | 1 | one day | second day, first month: christian-steinert, FPMT; first day, first month: the Drukpa app, Rabten Choeling | 2024 (Tibetan 2151): 10 July; 9 July |
| **Lhabab Düchen**, month 9, day 22 | any cause | **2 of 101** | one day | | |
| | on a doubled day | 2 | one day | second day: christian-steinert, FPMT; first day: the Drukpa app, Rabten Choeling | 2041 (Tibetan 2168): 15 November; 14 November |
| **Je Tsongkhapa's day**, month 10, day 25 | any cause | **12 of 101** | one day | | |
| | on a doubled day | 2 | one day | second day: christian-steinert, FPMT; first day: Rabten Choeling | 2042 (Tibetan 2169): 7 December; 6 December |
| | on a skipped day | 10 | one day | day before: christian-steinert; day after: Rabten Choeling (not seen: FPMT) | 2029 (Tibetan 2156): 30 November; 1 December |

With these settings a doubled month moves only Losar, and only for Lotsawa House, which prints it in both months; the other four keep a yearly holy day in the first of the two.
Losar 2084, described below, is the one exception.

**The monthly practice days.**
A doubled month causes no difference here: every calendar keeps these days in both months, each by its own setting for a doubled or skipped day.

| Day of the month | Where it falls | Months they differ | How far apart | Where each calendar's settings put it |
|---|---|---|---|---|
| **Day 8** | any cause | **64 of 1,249** | one day, or one marks nothing | |
| | on a doubled day | 21 | one day | second day: christian-steinert; first day: the Drukpa app, Lotsawa House, Rabten Choeling; both days: FPMT |
| | on a skipped day | 43 | one marks nothing | day before: christian-steinert, the Drukpa app; no day: FPMT; day after: Lotsawa House, Rabten Choeling |
| **Day 10** | any cause | **65 of 1,249** | one day, or one marks nothing | |
| | on a doubled day | 29 | one day | second day: christian-steinert; first day: the Drukpa app, Lotsawa House, Rabten Choeling; both days: FPMT |
| | on a skipped day | 36 | one marks nothing | day before: christian-steinert, the Drukpa app; no day: FPMT; day after: Lotsawa House, Rabten Choeling |
| **Day 15** | any cause | **55 of 1,249** | one day | |
| | on a doubled day | 29 | one day | second day: christian-steinert; first day: the Drukpa app, Lotsawa House, Rabten Choeling; both days: FPMT |
| | on a skipped day | 26 | one day | day before: christian-steinert, the Drukpa app, FPMT; day after: Lotsawa House, Rabten Choeling |
| **Day 25** | any cause | **78 of 1,249** | one day, or one marks nothing | |
| | on a doubled day | 33 | one day | second day: christian-steinert; first day: the Drukpa app, Lotsawa House, Rabten Choeling; both days: FPMT |
| | on a skipped day | 45 | one marks nothing | day before: christian-steinert, the Drukpa app; no day: FPMT; day after: Lotsawa House, Rabten Choeling |
| **Day 29** | any cause | **47 of 1,249** | one day, or one marks nothing | |
| | on a doubled day | 22 | one day | second day: christian-steinert; first day: the Drukpa app, Lotsawa House; both days: FPMT |
| | on a skipped day | 25 | one marks nothing | day before: christian-steinert, the Drukpa app; no day: FPMT; day after: Lotsawa House |
| **Day 30** | any cause | **51 of 1,249** | one day, or one marks nothing | |
| | on a doubled day | 28 | one day | second day: christian-steinert, FPMT; first day: the Drukpa app, Lotsawa House, Rabten Choeling |
| | on a skipped day | 21 | one marks nothing | no day: christian-steinert, Lotsawa House; day before: the Drukpa app, Rabten Choeling; day after: FPMT |
| | on a day doubled under one value of `a₂` only | 1 | one day | 20 November 2025: christian-steinert, the Drukpa app, FPMT, Rabten Choeling; 19 November 2025: Lotsawa House |
| | on a day skipped under one value of `a₂` only | 1 | one day | 14 October 2099: christian-steinert, FPMT, Lotsawa House; 13 October 2099: the Drukpa app, Rabten Choeling |

**How little `a₂` matters here.**
Over the whole century the two values number only four of these dates differently, none of them a yearly holy day.
The calendars differ on two of the four, the new moons of November 2025 and October 2099.

**Who is in each row.**
A calendar is in a row only if it marks that holy day: Lotsawa House marks no yearly one but Losar, Rabten Choeling has no practice on day 29, and the Drukpa app is left out for Saga Dawa Düchen and Je Tsongkhapa's day, because no name was read on those dates.
"Not seen" means that the years compared hold no such case for that calendar, so the table does not place it.
FPMT's five years have no yearly holy day on a skipped day; its [published guidance](https://fpmt.org/media/resources/dharma-dates/dates-explained/) says such days are "usually celebrated on the preceding day".
A setting seen on one monthly practice day is taken to hold for the calendar's others unless they show otherwise, and one seen on a yearly holy day for its other yearly ones: FPMT's "no day" on a skipped 8 or 10 is read from days 25 and 29, and its yearly "second day", like the Drukpa app's yearly "first day", from one case, Chökhor Düchen 2024.

**Where the settings come from.**
FPMT's are read from 2022–2026 CE (Tibetan 2148–2153), and Rabten Choeling's from the whole century.
The Drukpa app's are read from its thirty-four months above and from March 2028, whose Chötrul Düchen is its only yearly holy day seen on a skipped day.
christian-steinert's and Lotsawa House's were read from the few years compared above and then checked against the whole century.
Two were seen only there: christian-steinert prints no new moon when day 30 is skipped, and Lotsawa House prints Losar in both months when the first month is doubled.

**The engine's own Losar needs no setting.**
`losarFor` gives the day after the last day of the old year, which is how Janson defines the new year.
So it is the first of the two days when day 1 is doubled, the day after when day 1 is skipped, and in the first month when the first month is doubled.
For every other holy day, the choice is the caller's: [the three conventions](guide.md#the-three-conventions) set it.

**The tables were compared with what the calendars print.**
christian-steinert, Lotsawa House and Rabten Choeling print the whole century, and where they differ from each other is what the tables say, apart from two things.

The first is that christian-steinert's day number is one higher than the engine's on [545 of the century's 36,890 days](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#christian-steinert-numbers-545-days-of-the-century-differently-from-the-engine), and its holy days follow its own numbers.
So 84 of them, 7 of them yearly, fall one day earlier than in the tables; and in 14 of the 21 months whose day 30 the engine skips, christian-steinert has a day 30 and prints the new moon on it.
On 531 of the 545 days two lunar days end on the same calendar day: christian-steinert gives it the number of the second, and the engine the number of the first, by Janson's rule quoted [above](#the-tibetan-phugpa-calendar).
The other 14 all fall between 19 and 27 July; what causes them is not known.

The second is nine single dates that a calendar prints differently from its other dates of the same kind:

- **Losar 2084 (Tibetan 2211).** The first month is doubled, and the first of the two has no day 1.
  `losarFor` gives 7 February, the day after the old year ends.
  Lotsawa House prints Losar on 7 February and 7 March, as in the table; Rabten Choeling prints it on [7 March](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#rabten-choeling-puts-losar-2084-in-the-second-month-1), day 1 of the second month, and christian-steinert prints [no New Year](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#christian-steinert-prints-no-tibetan-new-year-in-2084).
- **The new moon of October 2066.** Day 30 is skipped.
  Rabten Choeling puts its other new moons with a skipped day 30 on the day before, which the engine gives as 18 October; it prints [no new moon that month](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#rabten-choeling-prints-nothing-on-two-skipped-dates-where-its-rule-elsewhere-moves-the-day).
- **Four doubled days.** christian-steinert prints the practice on [both days](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#christian-steinert-marks-both-days-of-four-doubled-dates): day 25 on 4 and 5 June 2021, 22 and 23 August 2049 and 16 and 17 July 2066, and day 30 on 2 and 3 October 2043.
  On other doubled days it prints it on the second, and that is the day the engine gives with `doubledDay` set to `'second'`; `'both'` gives the two.
- **Three practices.** christian-steinert prints [no practice](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#christian-steinert-prints-no-practice-on-three-of-its-days-25-and-29) on 1 October 2043 and 17 October 2066, which it numbers 29, and on 18 October 2060, which it numbers 25.
  In its other months it prints one on those numbers.
  The engine gives day 29 on 1 October 2043 and day 25 on 18 October 2060; in October 2066 day 29 is doubled, and `'second'` gives 18 October.

FPMT's five years have three more, and the Drukpa app's months none:

- **The new moon of November 2025.** FPMT's new-moon icon is on [both 19 and 20 November](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md#fpmt-prints-no-tsog-or-protector-puja-on-a-skipped-25-or-29), the two days numbered 30.
  On its other two doubled days 30 the icon is on the second, the day the engine gives with `'second'`.
- **Two of the [three days FPMT numbers differently](#what-is-not-established).** 3 December 2022 is FPMT's day 10, and it prints tsog there; the engine numbers that day 11 and skips 10.
  8 December 2024 is the engine's day 8; FPMT numbers it 7, skips 8, and prints no Tara puja that month.

## What is not established

Stating this is the point of the page.

- **Tsurphu and the Mongolian calendar are not shipped.** The engine can express both, and their
  leap months are checked against Janson for 2000–2030 CE (Tibetan 2127–2157), using for 2021–2030 CE (Tibetan 2148–2157)
  Janson's own values from his published source files, which he left out of the printed paper.
  But no Tsurphu or Mongolian *date* has ever been checked against a real almanac, so neither is
  offered. The rule the project holds itself to
  is that a calendar is published only once its dates have been tiled against an external calendar
  day by day.
- **Three days differ from FPMT's calendar**, and they are not smoothed over: 2022-12-03, 2023-11-09 and
  2024-12-08. Each is a one-number difference about which day a skipped or doubled date consumes,
  resolved by the following day.
  No cause has been shown, and wherever the independent implementations have data, they give the engine's day number.
  Four explanations were tested and every one ruled out — including
  our own arithmetic, as far as the three other implementations reach: christian-steinert and Lotsawa House, [recorded for the whole century](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/scripts/evidence/holy-day-agreement/README.md), give the engine's day number on all three days, and eszthoff on the last two, the two its data covers. The reasoning is set out in full at
  [testing.md, where FPMT's calendars differ](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md#where-fpmts-calendars-differ).
- **One Bhutanese constant cannot be settled** by any source available today. The dates that would
  decide it have passed or lie decades ahead; the next is in 2047 CE.
- **Observances are not validated for Bhutan.** Asking for FPMT's observances on a Bhutanese
  calendar will produce output, and nothing establishes that output is right. Treat it as out of
  scope.
- **The calendar is usable from 1447**, when the Phugpa system was introduced. Earlier dates are
  computed, and they are a back-projection: the system did not exist, and the year numbering is a
  modern convention applied backwards.
- **The astrological attributes are computed but corroborated much less than the dates.** The cycles — the year's five elements, the month's and lunar
  day's labels, the calendar day's — are closed forms checked against Janson's own printed tables,
  which catches a transcription or formula error and is **not** external corroboration. The **lunar
  mansion** needs real astronomy and agrees, for Phugpa, with FPMT's published codes on **98.0%** of the 1,821 days
  in 2022–2026 CE (Tibetan 2148–2153) whose code can name one. Henning's published daily calendars, compared outside the
  test suite, give the same mansion as this engine on all 1,821 of those days and differ from FPMT on the same ones: FPMT's moon runs slightly ahead of both, mostly on days late in a mansion, and far more often in 2025 than in any other year.
  No cause is established, and **eight days in five years fit no pattern at all**.
  [The Henning comparison](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/scripts/evidence/henning-mansions/README.md)
  is in the repository and can be rerun. Yoga
  **favorability** is FPMT's convention, and agrees with their printed prefixes on 99.8% of the 1,825
  days whose code can be read.
  On each of the four days where they differ, FPMT's own calendars print the opposite verdict for the same pair of elements on more than a hundred other days, and the same verdict on none, so these four are almost certainly misprints.
  A Tibetan dictionary, the *tshig mdzod chen mo*, states the same element pair for each of the ten
  yogas and grades them into four groups, shipped as `auspiciousness`; its grading agrees with
  FPMT's favorable six. That is a check on the ten rows of a table, not on any date, and which yoga
  is in which group is read from the order the dictionary lists them, because it states only how
  many are in each. Month and lunar-day attributes **refuse** for the Bhutanese traditions,
  because no source gives them, and so does the yoga, because Bhutan shifts the weekday and no
  source says what its weekday element is then.
- **Planetary positions and eclipses are not computed**: they are Janson's Appendix D, and
  deliberately out of scope. Nor are two things his main text describes and almanacs print, the
  twenty-seven astronomical yogas and the karaṇas, or half lunar days; those are recorded as possible
  later work. Sources that print any of these are computing something this package does not.

## Why the results are identical everywhere

Two design decisions do most of the work here, and both are structural rather than a matter of
care:

**All the arithmetic is exact.** The engine uses whole numbers throughout, with the astronomical
constants held as exact fractions. No decimals are rounded anywhere. That is what makes the same
date come out identically on every machine, every operating system and every run, rather than
almost identically.

**No sunrise is ever calculated.** The Tibetan day begins at daybreak, about 5 a.m. local mean
solar time. Rather than compute a sunrise — which would need a location, and would make every
answer depend on one — that offset is built into the founding constants once and never applied
again. The consequence is that this calendar is fully determined without knowing where the reader
is.

Nor do the results depend on which `Temporal` runs them. A web page usually supplies `Temporal` through
a polyfill, so the engine's output has been compared under the built-in `Temporal` and under three
polyfill builds, in Node, in Chrome and in a WebKit browser. It agreed exactly in every run,
including day by day across the whole Phugpa window above. Safari on a real Mac and a real iPhone
agreed too, before the most recent change to how the engine recognises a date; repeating that on the
release is an open item. This shows that the implementations agree, not that the dates are right,
which is what the rest of this page is for. The runs, versions and dates are in the
[testing strategy](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md#under-a-polyfill).

## How to cite this

Any claim taken from this page should carry its window.
"Agrees with an independent implementation" is true but tells a reader little on its own; "agrees with
Lotsawa House's calculator on every day from 21 February 2023 to 25 February 2028" is the claim that
can be checked.

---

Links marked with a full address point into the project's repository on GitHub and are not included
in the published package: the contributor-facing
[testing strategy](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md),
[validation sources](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md) and
[traditions](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/traditions.md).
