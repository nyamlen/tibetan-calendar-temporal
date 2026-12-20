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
  Christian Steinert's site departs from that rule, and Lotsawa House sides with the engine on all 23.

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
FPMT's own calendar departs from it for one run of 17 sojongs in 2022, and that run breaks the notes' own fortnight rule where it begins and where it ends.

**Rabten Choeling's holy days are reproduced too, once a config states its conventions.**
Its calendar keeps a holy day on the first of two days with the same number and on the day after a skipped one, and a yearly day in the first of two months with the same number; the new moon alone falls on the day before a skipped day 30.
Two of its three settings, for doubled and for skipped dates, differ from the example configuration's, which follows FPMT.
With them, `PHUGPA_A2_EXACT` gives 7,555 of the 7,556 holy days, Guru Puja days and moons Rabten prints from 2000 to 2100 CE (Tibetan 2126–2227).
The one it misses is Losar 2084, which Rabten prints on 7 March, day 1 of the second of the two months numbered 1; the engine gives 7 February, day 2 of the first, because that month has no day 1.
The engine also gives three marks on days Rabten leaves blank, each from a date that is skipped that year: that year's Losar, a new moon in October 2066 and a yearly day in December 2087.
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
Where all these calendars put each holy day, and whether they agree with each other, is in the [evidence for this comparison](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/scripts/evidence/holy-day-agreement/README.md).

The fire-puja rule agrees with FPMT's labels on 1,786 of 1,826 days, 97.8%.
This is Lama Zopa Rinpoche's published rule, applied as he gives it.
FPMT's calendar also adjusts it around doubled and skipped days in a way the published advice mentions but doesn't spell out; in five years, 39 of the 40 days where the two differ fall in a month holding a doubled or skipped day.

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
  No cause has been shown, and wherever the independent implementations have data, they side with the engine.
  Four explanations were tested and every one ruled out — including
  our own arithmetic, as far as the three other implementations reach: none of them has data for
  2022-12-03, Lotsawa House and eszthoff side with the engine on 2023-11-09, and all three do on
  2024-12-08. The reasoning is set out in full at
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
  test suite, give the same mansion as this engine on all 1,821 of those days and differ from FPMT
  on the same ones, so the difference is on FPMT's side: its moon runs slightly ahead, mostly on days
  late in a mansion, and far more often in 2025 than in any other year.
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
