# How the calendar is calculated

This page explains how a date in the Tibetan calendar, also called the Kālacakra कालचक्र calendar, is worked out.
It assumes no knowledge of the calendar and no mathematics beyond arithmetic.
It covers what the calendar has to solve, how it solves it, and where two calendars can differ, most often over how fast one part of the moon's motion is taken to be.

Everything here is from Svante Janson, *Tibetan Calendar Mathematics*.
Section references are to the structure of that paper rather than to numbered equations, which are generated at render time.
How the dates this package computes are checked against published calendars is in
[why-trust-these-dates.md](why-trust-these-dates.md).

## Contents

- [The problem the calendar solves](#the-problem-the-calendar-solves)
- [The relation of 67 to 65](#the-relation-of-67-to-65)
- [Counting months, not dates](#counting-months-not-dates)
- [Leap months, and which twin is the leap one](#leap-months-and-which-twin-is-the-leap-one)
- [Three lengths, all called a month](#three-lengths-all-called-a-month)
- [Doubled and skipped days, the part that surprises everyone](#doubled-and-skipped-days-the-part-that-surprises-everyone)
- [Mean motion, then corrections](#mean-motion-then-corrections)
- [What `a₂` is, and why there are two of them](#what-a₂-is-and-why-there-are-two-of-them)
- [Where traditions differ, in summary](#where-traditions-differ-in-summary)
- [Why the months are named after stars](#why-the-months-are-named-after-stars)
- [The sixty-year cycle: one cycle, two reckonings, two name lists](#the-sixty-year-cycle-one-cycle-two-reckonings-two-name-lists)
  - [The two reckonings, and why Tibet matches the southern one](#the-two-reckonings-and-why-tibet-matches-the-southern-one)
  - [A second sixty-year cycle: the element–animal names](#a-second-sixty-year-cycle-the-elementanimal-names)
  - [Two Sanskrit name lists, for the one cycle](#two-sanskrit-name-lists-for-the-one-cycle)
  - [What kind of words the sixty names are](#what-kind-of-words-the-sixty-names-are)

## The problem the calendar solves

Two natural cycles refuse to divide into each other. The moon takes about **29.53 days** to go from
new moon to new moon. The sun takes about **365.25 days** to return to the same place in the sky.
Twelve lunar months come to roughly 354 days, eleven short of the solar year.

A **lunisolar** calendar insists on keeping both. Months must follow the moon, so that the full moon
falls on the same day number every month. Years must follow the sun, so that a given month stays in
its season. The Tibetan calendar does this, as do the Hebrew and Chinese calendars. The Gregorian
calendar gives up on the moon entirely; the Islamic calendar gives up on the sun.

Keeping both has a price, and the Tibetan calendar pays it in two unusual coins: **leap months**, and
**doubled and skipped days**. Almost everything strange about the calendar follows from those two.

## The relation of 67 to 65

Every two or three years the calendar adds a thirteenth month, so that the months keep pace with the seasons.
The rule behind it is a single approximation, treated as exact:

> **67 lunar months = 65 solar months**

A "solar month" here is a twelfth of a solar year. So 65 twelfths of a year — five years and five
months — contain 67 lunar months. Two more lunar months than the 65 you would otherwise count.

Those two extra months are the **leap months**, and the relation fixes their rhythm precisely: two
leap months per 65 regular ones, spaced alternately 32 and 33 months apart. Since 65 solar months is
not a whole number of years, the pattern takes **65 years** to repeat, and in those 65 years each
month number 1–12 is the leap month exactly twice.

This is why the calendar is not "adjusted" or observed. It is computed, and it repeats.

## Counting months, not dates

The arithmetic numbers every lunar month in one running count from a fixed starting point, instead of working in years and months.
Janson calls it the **true month count**, Tibetan *zla dag* ཟླ་དག.

The starting point is called the epoch, and it is month zero.
Month 1 is the next lunar month, and so on, without regard to where years begin or end.
Leap months take their place in the count like any other month, so the count simply increases by one each month forever.

This is the single most useful idea in the whole system. Almost every question becomes easy once you
are counting months rather than naming them:

- *How many months between these two dates?* Subtract the counts.
- *What is the month after this one?* Add one.
- *Where does this month begin?* A formula in the count.

The awkward part is converting between a count and a name like "month 6 of 2151", because leap months
make the naming ambiguous: two months in a year can share the number 6.
This package does the conversion with `lunationFromMonth` and `monthFromLunation`.
The first turns a month, named by its year in the Tibetan royal era (2153, not 2026), into Janson's true month count.
The second goes the other way, over a narrower range of counts, because it also works out the month's first and last days,
and the exact arithmetic for those has nearer limits than the count itself.

## Leap months, and which twin is the leap one

When a leap month occurs, **two consecutive months carry the same number**. A year with a leap month
6 has two months numbered 6, one after the other.

Which of the two is *the leap one* is a convention, and traditions differ:

- **Phugpa, Tsurphu, Mongolian** — the leap month comes **first**.
- **Bhutanese** — the leap month comes **second**.

Janson calls this "an important difference" and notes the Bhutanese practice follows the Chinese
system rather than the Indian, and appears to be the original Kālacakra one. It matters because it
decides which physical lunar month a date like "the 15th of month 6" refers to — a whole month's
difference. In this package it is `TraditionConfig.leapMonthPosition`.

## Three lengths, all called a month

Three different periods get called "a month", and the numbers only make sense once they are kept
apart.

**The moon's circuit — about 27.32 days.** The time the moon takes to return to the same place
against the stars. This is the period the lunar mansions divide: the moon's path is cut into 27
mansions, so the moon crosses about one of them per day. A Tibetan astronomer states a position in
mansions and fractions of a mansion, the way a Western astrologer uses the twelve signs.

**The cycle of phases — about 29.53 days.** The time from one new moon to the next. It is longer than
the circuit, and the reason is worth following slowly, because nearly everything else follows from
it. A phase does not depend on where the moon is among the stars. It depends on where the moon is
relative to the **sun** — new moon when the two are together, full moon when they are opposite. In
the 27.32 days the moon takes to go once round, the sun has itself moved on about 27° along the same
path. So the moon arrives back at the star it started from and the sun is no longer there; it needs a
further 2.2 days to catch up. 27.32 + 2.2 ≈ 29.53.

**Thirty lunar days — a division, not a length.** The calendar's month is the cycle of phases, and it
is cut into **thirty equal parts**. One part, a lunar day, is the time the moon takes to gain 12° on
the sun, and 30 × 12° = 360°, one whole cycle of phases. So thirty lunar days *are* one cycle of
phases — 29.53 solar days — and one lunar day averages about 23 hours 37 minutes, a little less than
a solar day.

| | Length | What comes back |
|---|---|---|
| The moon's circuit | 27.32 days | the same star — the period the 27 mansions divide |
| The cycle of phases | 29.53 days | the same phase — the calendar's month |
| Thirty lunar days | 29.53 days | nothing: not a period at all, but the phase cycle cut in thirty |

That is the answer to the obvious question. A Tibetan month always has exactly thirty numbered days,
and it always lasts about twenty-nine and a half solar days. Thirty numbers cannot each have a solar
day of their own in twenty-nine and a half days, and the next section is what the calendar does about
it.

## Doubled and skipped days, the part that surprises everyone

Some day numbers in a Tibetan month occur twice and some never occur, which no Western calendar does.

A **lunar day** (*tithi* तिथि, Tibetan *tshes* ཚེས) is one thirtieth of a lunar month, the time the moon takes to gain 12° on the sun.
It is not a day from one sunrise to the next.
Because the moon's speed varies, a lunar day is sometimes a little longer than such a calendar day and sometimes a little shorter,
ranging roughly from 22 to 26 hours.

The rule for naming a calendar day is, in Janson's words:

> A calendar day is labelled by the lunar day that is current at the beginning of the calendar day.

He restates it straight away the other way round, and the second form is the easier one to reason
with: a lunar day gives its number (and month) to the calendar day **in which it ends**. The two are one rule —
the lunar day current at daybreak is the one that ends next.

Now consider what happens when lunar days drift against civil days:

- If a lunar day is short, **two** of them can end within one calendar day. The calendar day takes
  one number, and the other number is never used at all. That number is **skipped** — day 6 might
  simply not exist in a given month.
- If a lunar day is long, it can span a whole calendar day so that **no** lunar day ends during it.
  The lunar day current at its start is still current at the start of the next calendar day, so
  both take its number: the day takes the number of the following day. The number is **doubled** — day 21 occurs twice — and the first of the pair is the
  leap day.

This is not an error or a correction. It is what the rule produces, and Tibetan almanacs print it
plainly. Nor is it rare — it is the normal case, which follows directly from the half-day shortfall
above. Over Tibetan years 2027–2227 under Phugpa, which run from 1900 to 2101 CE, **94% of
months have a skipped day** and **64% have a doubled one as well**; a month comes out 30 calendar days
slightly more often than 29. A month
therefore has 29 or 30 *calendar* days while always having exactly 30 *lunar* days.

It matters enormously in practice, because a practice day tied to "the 10th" either happens twice, or
does not happen, in the months where the 10th is doubled or skipped. This package exposes it as
`isLeapDay` on a date, and `ObservanceConfig` carries the convention for which member of a doubled
pair an observance falls on.

## Mean motion, then corrections

The calculation of a date has two stages, and it is worth seeing the shape of it.

**Stage one: mean motion.** First the calculation pretends everything moves at its average speed.
Three quantities then advance at perfectly steady rates, each described by three numbers: a value at the epoch,
an increase per month, and an increase per lunar day.

| Quantity | What it tracks | Janson's constants |
|---|---|---|
| *mean date* | roughly, the day the lunar day would end if everything were uniform | `m₀`, `m₁`, `m₂` |
| *mean sun* | the sun's position around the year | `s₀`, `s₁`, `s₂` |
| *lunar anomaly* | where the moon is in its cycle of speeding up and slowing down | `a₀`, `a₁`, `a₂` |

**Stage two: corrections.** The moon and sun do not move uniformly, so two corrections are added.
Each is read from a small table of integers — `moon_tab` with eight entries, `sun_tab` with four —
extended by symmetry and interpolated between. The moon's correction can reach 25/60 of a day, the
sun's 11/60.

The corrected result is the **true date**: the exact moment a given lunar day ends, from which the
calendar day, the doubling and the skipping all follow.

Everything is exact arithmetic on whole numbers (integers), with fixed denominators.
Nothing is rounded, nothing uses floating point, and the answer is identical on every machine — which is the whole reason this package is built the way it is.

## What `a₂` is, and why there are two of them

Two real Tibetan calendars can print a different day number for the same date, and the likeliest reason is one number in the calculation.

That number is `a₂`, one of the nine constants above: **how far the moon moves, in one lunar day, through its cycle of speeding up and slowing down**.
The moon's position in that cycle is called its anomaly.
It decides the moon's correction, so `a₂` helps decide the exact moment a lunar day ends.

The cycle takes slightly *less* than one lunar month.
In one month the moon therefore goes once round it and a little further, `1 + a₁` circles, where `a₁` is that extra.
Divide by the 30 lunar days in a month and you get the exact figure for one lunar day:

```text
exact:    (1 + a₁)/30 = 3781/105840
rounded:         1/28 = 3780/105840
```

They differ by **one part in 105,840 of a circle per lunar day**, a hair.
`1/28` is a rounded figure, much easier to work with, and it is what the Men-Tsee-Khang almanac uses.
The exact value was proposed by **Minling Lochen Dharmashri** སྨིན་གླིང་ལོ་ཆེན་དྷརྨ་ཤྲཱི (1654–1717), and Edward Henning uses it in his computed calendars.
The Drukpa Lunar Calendar app and Rabten Choeling's website calendar show the days the exact value gives.

Why does a hair matter? Because of doubled and skipped days.
Almost always it changes nothing: the lunar day still ends comfortably inside the same calendar day, and both values give the same answer.
But occasionally a lunar day ends within that hair of the boundary between two calendar days,
and then the two values fall on **opposite sides of the boundary**.
The consequence is that *a different day number gets doubled or skipped*.

The effect is therefore:

- Rare — about **one day in 4,100**. Janson counts 9 divergences in 1900–1999 and 8 in 2000–2099.
- Never large — it moves a day number by one step.
  Very rarely that step is the first day of a month: from 2001 to 2100 (Tibetan 2127–2227) it happens once under Phugpa and once under Bhutanese.
  In Phugpa, month 9 of 2226 begins on 15 October 2099 with the rounded value and on 14 October with the exact one.
  In Bhutanese, month 3 of 2147 begins on 23 April 2020 with the rounded value and on 24 April with the exact one.
- Self-correcting — the calendars are back in step within a day.

But it is real, and if you compare two Tibetan calendars from different sources and find they
differ on one date in a decade, `a₂` is very likely why.

**Which value to use depends on whose calendar you want**, which is why this package ships both.
This is what is known for Phugpa:

| Value | Config | Calendars known to use it, or to show its dates |
|---|---|---|
| rounded | `PHUGPA_A2_ROUNDED`, the default | the Men-Tsee-Khang almanac for 2013, whose printed times Janson checked against both values; FPMT's monthly calendars, prepared from the Men-Tsee-Khang almanac, on 19 November 2025, the one day they cover on which the two values give different day numbers |
| exact | `PHUGPA_A2_EXACT` | Rabten Choeling's website calendar; the Drukpa Lunar Calendar app; Edward Henning's own calendars, which Janson says are computed with the exact value |

`PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT` give the same date on every day from 1 January 2026 to 5 November 2045 (Tibetan 2152–2172).
Which value Bhutan's state calendar uses is not known. See [traditions.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/traditions.md) for what is established about each,
and [validation-sources.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md) for the evidence and its limits.

## Where traditions differ, in summary

| | Differs by | Effect |
|---|---|---|
| Epoch constants | `m₀`, `s₀`, `a₀`, and the epoch date | Everything shifts |
| Leap-month rule | which point in the 65-month pattern triggers a leap month | Leap months fall in different years |
| Leap-month position | whether the leap month precedes or follows its twin | A date can be a month out |
| `a₂` | rounded or exact | About one day in 4,100 |
| Weekday naming | Bhutan names the days one planet ahead | Names only; no date moves |

The mean motion rates `m₁`, `s₁`, `a₁` and the correction tables are **shared** by every version
Janson documents. The traditions are closer than the list suggests — but each difference is enough to
produce a calendar that looks entirely reasonable and is wrong for its intended community, which is
why this package takes all of them as configuration rather than assuming any.

**The Mongolian version**, which this package does not ship, is known as New Genden (Mongolian *Tögs buyant*, "Very virtuous").
Janson writes that Sumpa Khenpo Yeshe Paljor, a Tibetan monk of Mongolian origin, created it in 1786 CE; its calculations start from 1747 CE, the beginning of that sixty-year cycle.
Janson, citing Berzin, says that the Buryats and Tuvinians of Siberia follow it too, while the Kalmyks of Russia follow Phugpa.

## Why the months are named after stars

Tibetan months are usually just numbered, but they have names too, and an almanac prints them.
The oldest of those naming systems calls each month after a **lunar mansion**, one of the 27 star groups along the moon's path:
the one near which that month's full moon approximately falls.

Start from the marker. A month is a cycle of phases, and its most visible moment is the **full moon**.
At full moon the moon stands opposite the sun, and that position does two useful things at once. The
moon is above the horizon all night, so you can see plainly which mansion it is sitting in — at new
moon it is lost in the sun's glare and you can see nothing at all. And because it is opposite the sun,
where it sits also tells you where the sun is, and therefore the season.

So "the month whose full moon falls in *maghā*" is a name anchored to something a person can go
outside and look at. In Sanskrit that month becomes *māgha*; in Tibetan it takes the mansion's name
unchanged, *mchu*.

Twelve months, twelve names — but there are 27 mansions, so only twelve of them are ever used, and
which twelve is decided by arithmetic. Twelve names spread across 27 mansions is **2.25 mansions
apiece on average**, and since the calendar cannot use a quarter of a mansion, the real steps are
mostly 2 with an occasional 3:

| Month | Sanskrit | Mansion | Step from the month before |
|---|---|---|---|
| 1 | *maghā* | 9 | 2 |
| 2 | *uttaraphalgunī* | 11 | 2 |
| 3 | *citrā* | 13 | 2 |
| 4 | *viśākhā* | 15 | 2 |
| 5 | *jyeṣṭhā* | 17 | 2 |
| 6 | *pūrvāṣāḍhā* | 19 | 2 |
| 7 | *śravaṇā* | 21 | 2 |
| 8 | *bhadrapadā* | 24 + 25 | 3 |
| 9 | *aśvinī* | 0 | 3 |
| 10 | *kṛttikā* | 2 | 2 |
| 11 | *mṛgaśiras* | 4 | 2 |
| 12 | *puṣya* | 7 | 3 |

Nine steps of 2 and three of 3, which sum to 27 and close the circle. Month 8's step is counted from
24, the first of the two mansions it is named for, and month 1's from month 12 of the year before.

The three wide steps are where the quarter-mansions have piled up into a whole one.

**Month 8 is the one named after a pair.** Where the other eleven take a single mansion's name, this
one is called *khrums*, which is not a mansion name at all but the word *khrums stod* and *khrums
smad* share. Sanskrit does the same thing to the same pair: *pūrvabhadrapadā* and *uttarabhadrapadā*
become *bhadrapadā*, which Monier-Williams prints as the name common to the two. Why the tradition
names this month after both and not one of them is not something the sources here settle — months 9
and 12 sit on wide steps too and take a single name, so the step is not the reason. What is
established is that both languages drop the distinguishing word, which is why this package returns
the pair's name rather than picking a member.

Two last things stop this being more precise than it is.

**The names no longer track the sky.** The correspondence is approximate and always was — Janson says
the mansions are "chosen to be approximatively where the full moon occurs that month". A cycle of
phases is 29.53 days against a circuit of 27.32, and leap months shift things further, so the full
moon does not land in the same mansion every year. The names long ago became fixed labels for month
numbers.

**So the engine looks them up rather than computing them.** `monthNamesFor` takes a month number and
reads the table above; `lunarMansionFor` takes a date and computes where the moon actually is. One
is a name, the other is a position, and they will often differ — which is correct, not a bug.

It also explains why the mansion names and the seasonal month names line up at all. Both are
ultimately keyed to where the sun is, one by way of the full moon opposite it and the other directly.
That is one fact told two ways, which is why an almanac prints both and why `monthNamesFor` returns
every system side by side.

## The sixty-year cycle: one cycle, two reckonings, two name lists

Each Tibetan year also has a numbered place and a name in a cycle of sixty years that comes from India, and in Tibet is called the rabjung.
The words around it are confusing, because one word often gets used for several different things.

| Term | What it is |
|---|---|
| **Vṛhaspati / Bṛhaspati chakra** | The **cycle**. Jupiter takes almost twelve years to orbit the sun; a twelfth of that is a "Jovian year", and the Indian tradition gives each a name from a list of sixty, so the names repeat over five revolutions. |
| **saṃvatsara** | **One year** of that cycle. Hence "the saṃvatsara list" for the sixty names. |
| **jyotiṣa** | The **discipline** — Indian astral science. Not a cycle, and not a name for either list. |
| **Kālacakra** | Not a cycle either: the **system that carried this one to Tibet**. The rabjung count begins in 1027, but Janson gives that number without the reasoning, and records that 255 and 1027 were both used as era epochs — so "the Kālacakra arrived and the count starts there" is a story this document does not tell. |
| **rabjung** (*rab byung*) | The same cycle under its **Tibetan name**, taken from the name of its first year — Sanskrit *prabhava*, Tibetan *rab byung* — plus something India does not do: the cycles are **numbered**. |

### The two reckonings, and why Tibet matches the southern one

India counts this cycle in two ways, and they differ in whether a name is ever left out.
In the northern, or true, reckoning the names track Jupiter's computed position,
so every 85 or 86 years a solar year gets no name at all and one is **expunged** from the sequence.

Southern India stopped expunging. Sewell puts it precisely: expunction was "neglected from, and
including, the cycle beginning in A.D. 900", after which the southern reckoning is a plain sixty-year
rotation. Csoma's own heading says which side Tibet is on — his table gives the years "as they are
reckoned **south of the river Nermada**, in India, and in Tibet".

So the Tibetan and southern Indian answers to "which year is this?" agree rather than merely resemble
each other: **1027 CE is Prabhava in both**, which is checkable from this package's own table — 2026
is position 40, and 2026 − 1027 = 999, which is 39 positions on.

What Tibet adds is the **numbering** of the cycles, which is what makes the rabjung an *era* rather
than a rotation: a cycle number plus a position names a year unambiguously, where a bare name repeats
every sixty years.

### A second sixty-year cycle: the element–animal names

A year's element–animal name, such as fire-horse or earth-sheep, comes from a different sixty-year cycle, the Chinese one: five elements, each held for two years, beside twelve animals.
It is a name rather than a numbering, since the Tibetan calendar does not number the Chinese cycles.

The two cycles are the same length but do not start together.
1027 CE, year 1 of the first rabjung, was a fire-rabbit year, the fourth of the Chinese cycle, so **a year's position in the Chinese cycle is always its rabjung position plus three**, counting round past 60.
The year beginning in February 2026 (royal era 2153) is rabjung year 40 and position 43 of the Chinese cycle: `rabjungFor(year).year` gives the first number and `yearAttributesFor(year).cyclePosition` the second.

So a rabjung position does not index the element–animal name, and a sixty-entry table of names keyed on it would be wrong in every year.
One name makes that easy to miss: rabjung year 41 is Plavaṅga, "a monkey", whose Tibetan name is *spre'u* and whose `englishName` is "Monkey", yet it is always a **sheep** year, because position 44 of the Chinese cycle is the sheep.
Of the sixty Tibetan year names it is the only one that is an animal's word.

### Two Sanskrit name lists, for the one cycle

There are two lists of sixty Sanskrit names in play, and a `Rabjung` carries both, side by side in
`samvatsaraNames`, beside the Tibetan name and its English. Both are tabulated in
[names/rabjung.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md).

- The **Indic saṃvatsara list** — Varāhamihira's lineage, attested name by name in Monier-Williams
  and corroborated by Sewell. This is the one you are likely to have met: *Prabhava*, *Vibhava*.
- The list **the Tibetan names translate**, witnessed by Csoma de Kőrös (1834) and by Janson, whose
  table is Henning's.

They agree at most positions and carry **different names** at five — 16, 17, 18, 20 and 34 — where
the Tibetan follows the second list every time, and `samvatsaraNames.sanskritNamesDiffer` is `true`
there. So a Tibetan year name is not always a translation of the Indic Sanskrit name printed beside it. [names/rabjung.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md) tabulates both lists with a
verdict for every row where they differ, and [names/rabjung-sourcing.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung-sourcing.md)
records how that was established.

### What kind of words the sixty names are

The sixty year names are literary words, used in verse and almanacs rather than in speech.
English has *horse* for talking and *steed* for verse; Tibetan draws the same distinction,
and the sixty year names are all on the *steed* side: poetic synonyms (abhidhāna अभिधान; མངོན་བརྗོད *ngönjö*).

That is counted, not assumed. The great Tibetan–Tibetan dictionary marks a sense with that register
itself, and **54 of the sixty** carry the mark on the sense that states their year, checked against a
year computed independently from the cycle. The consequence for a reader is small but real: meeting
one of these names in an almanac is not like meeting an everyday word, and a plain English gloss of
one is a gloss of a literary synonym. [names/rabjung-sourcing.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung-sourcing.md)
carries the count and the six rows that are exceptions.
