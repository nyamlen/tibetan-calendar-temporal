# tibetan-calendar-temporal

Compute Tibetan calendar dates in JavaScript — leap months, doubled and skipped days, moon phases, year names, holy days and practice days — for almanac applications, practice calendars, and anything that has to show a Tibetan date and be right about it.

It computes two calendars: **Phugpa**, the most widespread version of the Tibetan calendar, which is the default; and the **Bhutanese** calendar of the Royal Government of Bhutan.
The **Tsurphu** (Karma Kagyu) and **Mongolian** calendars are **not included yet**: each will be exported once the engine can compute it exactly and its dates have been checked against an almanac of its own — see [Traditions](#traditions).

Its dates are checked against calendars drawn from the almanacs published by the traditional calendar authorities, which do not come from Svante Janson's *Tibetan Calendar Mathematics*, the paper its arithmetic is built from, and against independent implementations written by other people — see [why you can trust these dates](docs/why-trust-these-dates.md).

An almanac built on this package is at [nyamlen.app](https://nyamlen.app).
To see what it computes month by month — skipped and doubled days, leap months, both traditions — open that almanac.

It has three entry points:

- **`tibetan-calendar-temporal`** — convert dates both ways, lay out months, step through the calendar and name years.
- **`tibetan-calendar-temporal/astrology`** — what kind of day it is, as an almanac prints it: its elements, animals, lunar mansion and elemental yoga.
- **`tibetan-calendar-temporal/observances`** — holy days and practice days, as rules you configure; one example config ships.

If a date, a name or a value differs from a published almanac, please [report it](https://github.com/nyamlen/tibetan-calendar-temporal/issues/new/choose): the form asks for the date, the tradition and the source.

## Quick start

```sh
npm install tibetan-calendar-temporal
```

It needs Node 26 or later, where `Temporal` is built in, or a polyfill — see [Requirements](#requirements).

```js
import { isoToTibetan, tibetanToIso, losarFor, formatTibetanDate, yearNameFor, rabjungFor } from 'tibetan-calendar-temporal';

const day = isoToTibetan(Temporal.PlainDate.from('2026-08-23'));

formatTibetanDate(day);          // "2153-M07-11" — royal-era year 2153, month 7, day 11
day.weekdayName.tibetan;         // "ཉི་མ"
day.weekdayName.phonetic;        // "nyima"       — Sunday, the sun's day
yearNameFor(day.year).element;   // "fire"        — Fire Male Horse year
rabjungFor(day.year);            // { cycle: 17, year: 40, … }

tibetanToIso({ year: 2153, month: 7, day: 11 }).toString();   // "2026-08-23" — and back again
losarFor(2153).isoDate.toString();                            // "2026-02-18" — Tibetan New Year
```

Zero runtime dependencies, MIT licensed, built on [Temporal](https://tc39.es/proposal-temporal/docs/).
Every claim of agreement with an almanac states the range of years it was checked over — see [why you can trust these dates](docs/why-trust-these-dates.md).

## Contents

- [What you get](#what-you-get)
- [Why you can trust the dates](#why-you-can-trust-the-dates)
- [How this compares](#how-this-compares)
- [Requirements](#requirements)
- [Usage](#usage)
  - [Converting a Western date](#converting-a-western-date)
  - [Converting back](#converting-back)
  - [Building a month grid](#building-a-month-grid)
  - [Naming a year](#naming-a-year)
  - [Errors and validation](#errors-and-validation)
  - [Traditions](#traditions)
  - [Observances](#observances)
  - [Astrological attributes](#astrological-attributes)
- [API](#api)
  - [`tibetan-calendar-temporal`](#tibetan-calendar-temporal-1)
  - [`tibetan-calendar-temporal/observances`](#tibetan-calendar-temporalobservances)
  - [`tibetan-calendar-temporal/astrology`](#tibetan-calendar-temporalastrology)
- [Internationalisation](#internationalisation)
- [Provenance](#provenance)
- [Documentation](#documentation)
- [Licence](#licence)

## What you get

| | |
|---|---|
| **Conversion, both ways** | Western ↔ Tibetan, total in both directions. Every calendar day has a Tibetan date; a Tibetan date that no day carries is reported rather than guessed |
| **The hard cases, handled** | Leap months, doubled days and skipped days — the three things that make this calendar a calculation rather than a lookup. Roughly one of each every couple of months |
| **Two calendars, four configs** | Phugpa and Bhutanese, each in two parameterisations. Constants and rules are injected as data, so a further tradition is a config object rather than a code change |
| **A full almanac row** | Fifteen fields per date: royal-era year, month code, day, true full and new moon, ISO and Tibetan weekday with its planet and element. The element–animal year name and the year's place in the rabjung, the sixty-year cycle, are properties of the *year*, so they are closed-form lookups rather than one value repeated on all 354 days |
| **Month grids** | A year's months in calendar order with their boundaries, and one entry per calendar day of a month, so a grid needs no arithmetic of its own |
| **Date arithmetic** | Add days or months, count between two dates, find the next true full or new moon, and reduce a month to one sortable integer for a database key |
| **Names in three renderings** | Tibetan script, Wylie, and THL Simplified phonetics (with eleven recorded corrections) for every weekday, element, gender, animal and rabjung year — each checked by machine against independent sources before it shipped |
| **Holy days and practice days** | The great holy days and the monthly cycle, as configurable rules. Each result says *how* it landed on its day, so a display can show the almanac's footnote instead of presenting a moved date as an exact one |
| **Astrological attributes** | What kind of day it is, not just which day: the year's five elements, the month's and lunar day's labels, the calendar day's own, and the elemental yoga — which needs the moon's real position, not a cycle. A separate subpath, sourced piece by piece |
| **Fast, and computed rather than looked up** | No date tables, no network, nothing asynchronous: every answer is integer arithmetic done on the spot, identical on every platform. On a 2026 laptop a conversion takes about 7 µs, a month grid about 0.14 ms and a year of holy days and practice days in 2–3 ms, so it can run in a render path — [measured, with the machine](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/bench/RESULTS.md#re-recorded-2026-11-18) |

Everything is a pure function over plain objects. No classes, no instances, no hidden state.

**Why `Temporal.PlainDate`, and never `Date`.** Temporal is the language's replacement for `Date`.
`Date` can express only the Gregorian calendar, and it is a timestamp rather than a day, so it lands on a different calendar day depending on where the user is sitting.
`PlainDate` is a calendar day with no time and no zone, which is exactly what a Tibetan date labels.
[The full argument](docs/guide.md#why-temporalplaindate-and-never-date) is in the guide.

## Why you can trust the dates

The dates are checked against calendars drawn from the almanacs published by the traditional calendar authorities: day by day against FPMT's monthly calendars, prepared from the Men-Tsee-Khang almanac, and on chosen days against the Royal Government of Bhutan's own calendar.
Those almanacs do not come from Janson's paper, the source of this package's arithmetic, so agreeing with them is independent evidence.
The dates are also checked day by day against independent implementations written by other people.
`PHUGPA_A2_EXACT` also gives the day numbers of the Drukpa Lunar Calendar app and of Rabten Choeling's website calendar, on [every day compared](docs/why-trust-these-dates.md#phugpa-with-the-exact-value).
Who calculates either calendar is not known, so this shows the dates are in use, not that the arithmetic is independently confirmed.

The engine itself is a clean-room implementation of Svante Janson's *Tibetan Calendar Mathematics*, written from that paper alone, and every claim it makes about agreement comes with the range of years over which that agreement was checked.
Agreement quoted without its window is not evidence.

The three entry points make different kinds of claim.
The root's arithmetic comes from Janson alone, and its dates are checked against published calendars.
`./astrology` computes its cycles and the lunar mansion from Janson, with the mansion's element table from Henning, whom Janson cites; the yoga's `favorable` flag is FPMT's convention, and its `auspiciousness` grading a Tibetan dictionary's.
`./observances` makes no claim about which days should be kept: that is convention, and published sources differ, so its rules are data you supply.

Wherever a source differs from the package, the full account shows the difference with the evidence about it.
It also states what is *not* established — which traditions are expressible but unshipped, and which questions no available source can settle.

**[Read the full account →](docs/why-trust-these-dates.md)**

## How this compares

| | `tibetan-date-calculator` | `@hnw/date-tibetan` | `caltib` | this package |
|---|---|---|---|---|
| Language | TypeScript, types shipped | JavaScript | Python | TypeScript, types shipped |
| Module format | CommonJS, ESM and UMD | ESM, plus a CommonJS build | Python package, no dependencies in its core | ESM; `require()` also works on Node 26 |
| Date type | legacy `Date` | `Date` + Julian day | takes `datetime.date` | `Temporal.PlainDate` |
| Traditions | Phugpa | Phugpa, Bhutanese, Mongolian, as fixed classes | Phugpa, Mongolian, Tsurphu and others, plus astronomical reforms | Phugpa, Bhutanese; more addable as data |
| Lunar-anomaly constant `a₂` | rounded, judged from its dates | rounded, judged from its dates | not stated | rounded or exact, one config each |
| What a date carries | a `TibetanDate` class instance | a 6-element tuple | not stated | 15 fields, names in three scripts |
| Holy days and practice days | — | — | — | configurable rules; each result says how it reached its day |
| Astrological data | — | — | — | attributes, the lunar mansion and the yoga; no planets or eclipses |
| Checked against almanacs | not stated | not stated | not stated; measures drift against a planetary ephemeris | yes, per config, each agreement with the years checked |

The table compares libraries.
Edward Henning's open-source calendar software is a program rather than a library, and it computes a full astrological almanac — planets and eclipses included — which this package does not attempt.
`@hnw/date-tibetan` is the shortest route to a Mongolian date, and `caltib` offers Tsurphu, which this package does not ship.
**[When to use which →](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/other-implementations.md)**

## Requirements

**Node 26 or later**, where `Temporal` is enabled by default.
The package does not bundle a polyfill — that is what keeps it at zero runtime dependencies — so on any runtime without `Temporal`, an older Node or an older browser, you supply one.

The failure mode if you do not is **not** a helpful `TypeError` at the call that needed a date.
The engine touches `Temporal` while the module is evaluating, so a runtime without it fails on `import`, before your code has called anything:

```js
import 'tibetan-calendar-temporal';
// Error: tibetan-calendar-temporal requires the Temporal API, which is not available in this
// runtime. Temporal ships enabled from Node 26; Node 24 has it behind --harmony-temporal. On
// older runtimes or in a browser, import a polyfill before this package:
// `import "temporal-polyfill/global";`
```

That message is a guard the package raises deliberately.
Without it you would get a bare `ReferenceError: Temporal is not defined` naming neither the requirement nor the fix.

**Using a polyfill.** Install [`temporal-polyfill`](https://www.npmjs.com/package/temporal-polyfill)
and import it once, before this package, in your app's entry module:

```js
import 'temporal-polyfill/global';
import { isoToTibetan } from 'tibetan-calendar-temporal';
```

The same applies in a browser: `Temporal` ships in Chrome and Edge from 144, Firefox from 139 and Safari from 27.3 (December 2026), on macOS and iOS alike.
Visitors on anything older still need the polyfill.
Use a polyfill rather than Node 24's `--harmony-temporal` flag, which nothing here has been run against.
[Running it anywhere](docs/guide.md#running-it-anywhere) in the guide covers testing under the polyfill, the flag, and `engines`, which npm treats as advisory.

**TypeScript 7 or later, if you type-check.**
This is a *separate* requirement from the runtime one, and meeting that one does not meet this: the `Temporal` namespace type ships in TypeScript's own lib files only from 7.0, so on 5.x every declaration here fails with `TS2503: Cannot find namespace 'Temporal'`.

```sh
npm i -D typescript@^7
```

No `"lib"` setting is needed **if your `target` is `ESNext`**; otherwise add `"lib": ["ES2024", "ESNext.Temporal"]`.
Do **not** install `temporal-polyfill`, `temporal-spec` or any other typings package to fix it.
[The guide's tsconfig](docs/guide.md#type-checking-needs-typescript-7-which-the-runtime-requirement-does-not-imply)
is a working example.

## Usage

### Converting a Western date

```js
import { isoToTibetan, formatTibetanDate } from 'tibetan-calendar-temporal';

const date = isoToTibetan(Temporal.PlainDate.from('2026-08-12'));

formatTibetanDate(date);   // "2153-M06-30"
date.month;                // 6
date.day;                  // 30
```

The full object:

```json
{
  "year": 2153,
  "yearStartsIn": 2026,
  "month": 6,
  "monthCode": "M06",
  "isLeapMonth": false,
  "day": 30,
  "isDoubledDay": false,
  "isLeapDay": false,
  "isFullMoon": false,
  "isNewMoon": true,
  "isoDate": "2026-08-12",
  "dayOfWeek": 3,
  "tibetanWeekday": 4,
  "weekdayName": { "tibetan": "ལྷག་པ", "wylie": "lhag pa", "phonetic": "lhakpa",
                   "planet": "mercury", "element": "water" },
  "lunation": 15094
}
```

### Converting back

```js
import { tibetanToIso } from 'tibetan-calendar-temporal';

tibetanToIso({ year: 2153, month: 6, day: 30 }).toString();   // "2026-08-12"
```

`year` is the **royal-era** number an almanac prints (2153), not the Gregorian year the Tibetan year began in (2026, exposed as `yearStartsIn`).
The two differ by 127.

> **This is the one mistake the library cannot catch for you.**
> Passing Gregorian 2026 where royal-era 2153 is meant returns a well-formed date in **1899** — because 2026 *is* a valid royal-era year.
> No guard can tell the two apart, so nothing throws.
> If your years come from user input or another system, convert explicitly and sanity-check the result:
>
> ```js
> const tibetanYear = gregorianYear + 127;
> const date = tibetanToIso({ year: tibetanYear, month: 6, day: 30 });
> // Or check after the fact, which also catches an off-by-one at a year boundary:
> isoToTibetan(date).yearStartsIn;   // should be the Gregorian year you started from
> ```

### Building a month grid

`monthsFor` gives a year's months in calendar order, and where a leap month sits depends on the tradition: under `PHUGPA_A2_ROUNDED` — the default, and the example below — it sits immediately **before** the regular month it shares a number with, while `BHUTAN_A2_ROUNDED` numbers from the preceding month, so its leap month **follows** its twin.
Reconstructing that ordering yourself is the part most easily got wrong, which is why `monthsFor` and `datesFor` exist; prefer them to a hand-rolled walk.

**A tradition's months are not the other's renumbered, and the leap pair is not even in the same place.**
Switching config does not just flip the pair around; it changes which lunation is doubled and renumbers everything after it.
For 2151 the thirteen lunations are the same thirteen, but:

```text
PHUGPA_A2_ROUNDED  M01 M02 M03 M04 M05 M06L M06 M07 M08  M09  M10 M11 M12
BHUTAN_A2_ROUNDED  M01 M02 M03 M04 M05 M06  M07 M08 M08L M09  M10 M11 M12
```

`leapMonthNumberFor(2151)` is **6** under `PHUGPA_A2_ROUNDED` and **8** under `BHUTAN_A2_ROUNDED`, and Phugpa's `M06L` is Bhutan's `M06`.
So a month identified as `(year, month, isLeapMonth)` under one tradition names a different month under the other — always pair a stored month with the config it came from.

```js
import { monthsFor, hasLeapMonth, leapMonthNumberFor } from 'tibetan-calendar-temporal';

const months = monthsFor(2151);
months.length;                                 // 13
months.map((m) => m.monthCode).join(' ');
// "M01 M02 M03 M04 M05 M06L M06 M07 M08 M09 M10 M11 M12"

hasLeapMonth(2151);                            // true
leapMonthNumberFor(2151);                      // 6
```

Each month carries its own boundaries, so a grid needs no further conversion to lay out:

```js
const month = monthsFor(2153)[0];
month.year;                      // 2153
month.yearName;                  // { element: 'fire', animal: 'horse', gender: 'male', … }
month.monthCode;                 // "M01"
month.days;                      // 29
month.skippedDays;               // [7] — no day is numbered 7
month.doubledDays;               // [] — and none twice
month.firstDay.toString();       // "2026-02-18" — Losar
month.lastDay.toString();        // "2026-03-18"
```

Every `TibetanMonth` carries a `lunation`, and so does every `TibetanDate`, naming the month that date falls in — so a date has a direct route back to its own month rather than needing a two-key search that is easy to get wrong across a leap pair.

A month identifies itself, so it can be passed on without the year travelling separately:

```js
import { daysInMonth, tibetanDateExists } from 'tibetan-calendar-temporal';

daysInMonth(month);                       // 29 — a TibetanMonth is accepted directly
tibetanDateExists({ ...month, day: 8 });  // true
```

> **`days` counts calendar days, not date numbers.**
> Date numbers always run 1–30; the span is 29 or 30, because some numbers are skipped and some are carried by two days.
> So `for (d = 1; d <= days; d++)` builds a **wrong** grid.
>
> **Use `datesFor`.**
> It walks the month and hands back one `TibetanDate` per calendar day, each carrying both the number to print and the ISO date it falls on, so there is no walk to get wrong:
>
> ```js
> for (const date of datesFor(month)) {
>   render(date.day, date.isoDate);   // date.day is the number to print — never the loop index
> }
> ```

A grid usually needs cells on either side of the month — the days that finish the previous month and start the next, so the first row can begin on the right weekday.
Those are not this month's days, so `datesFor` does not produce them: step **ISO** days and convert each one.
`isoToTibetan` is total, so the walk never has to know where the neighbouring month began or whether it was a leap month, and each result carries the month it belongs to.

```js
let day = month.firstDay.subtract({ days: 3 });

for (let i = 0; i < 3; i++, day = day.add({ days: 1 })) {
  const date = isoToTibetan(day);
  formatTibetanDate(date);   // "2152-M12-28", then "2152-M12-29", then "2152-M12-30"
}
```

Use it only for the cells outside the month: inside it, `datesFor` is what keeps a doubled or skipped date number right.

`hasLeapMonth`, `leapMonthNumberFor` and `monthsInYear` are closed forms over the year and never touch lunar arithmetic, so reach for them rather than for `monthsFor(y).length` when the months themselves are not wanted.

`datesFor` lays out one month's calendar days; combine it with `monthsFor` to build a whole year —
`monthsFor(2153).flatMap((month) => datesFor(month))` gives 354 entries.
[The guide](docs/guide.md#the-cost-of-a-year) records what a year costs to serialise.

**Wrap the callback; do not pass one of these functions to `map` or `flatMap` point-free.**
`flatMap` calls back with `(value, index, array)`, and the second parameter of every function here that takes a `TraditionConfig` is that config — so the array index lands in the config slot and the call throws `TCT_INVALID_TRADITION_CONFIG`.
TypeScript refuses it outright; JavaScript gets a throw rather than a wrong calendar.
A function whose signature ends at its first parameter survives point-free use, `yearNameFor` and `rabjungFor` among them; wrapping costs nothing and is never wrong, so wrap.

### Naming a year

```js
const losar = isoToTibetan(Temporal.PlainDate.from('2026-02-18'));

formatTibetanDate(losar);        // "2153-M01-01"  — Losar, Tibetan New Year
yearNameFor(losar.year);         // { element: 'fire', animal: 'horse', gender: 'male', … }
rabjungFor(losar.year);          // { cycle: 17, year: 40, englishName: "Overwhelming", tibetanName: { … }, samvatsaraNames: { … } }
```

**Year naming is a lookup, not a field on the date.**
Both are closed forms over the year alone — three modulos, no lunar arithmetic — so they take a year number and never a date.
Putting them on every date would repeat one value across all 354 days of the year, which would more than double what a serialised year costs.

`yearNameFor` gives the element–animal name practitioners recognise.
`rabjungFor` gives the Indian 60-year cycle, which is a *numbering* rather than a name — and it indexes the year differently, so the two are kept apart deliberately.
See [docs/development/architecture.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/architecture.md#why-rabjung-is-separate-from-yearname).

### Errors and validation

Two kinds of failure concern your input, and telling them apart matters because they call for different responses.

**A skipped date is not an error in your code.**
It is a fact about the calendar, and the right response is usually to show the user something rather than to log a bug.
It arrives as `SkippedDayError`, the only error class this package exports.

**Every other failure about your input is a `RangeError`** carrying a machine-readable `code`; the two that are not about your input are plain `Error`s, listed in the [API section](#errors).
Branch on `error.code`, never on the message text — codes are part of the API and never change; wording is not and may improve in any release.

```js
tibetanDateExists({ year: 2150, month: 12, day: 29 });   // false — skipped
tibetanDateExists({ year: 2153, month: 13, day: 1 });    // false — no such month
```

`tibetanDateExists` is `false` exactly where `tibetanToIso` throws for a reason about the *date*.
It deliberately still throws on a malformed `TraditionConfig`, because that is a bug in your program rather than a statement about a date.
The full code list is in the [API section](#errors); the worked `switch` over every code is in [the guide](docs/guide.md#handling-errors).

### Traditions

**The package ships two calendars in four configurations.**
Phugpa (*phug pa*) is, in Janson's words, "the most widespread version" of the Tibetan calendar; Bhutanese is the calendar of the Royal Government of Bhutan.
Each ships twice, because each has two defensible parameterisations:

```js
import { PHUGPA_A2_ROUNDED, PHUGPA_A2_EXACT, BHUTAN_A2_ROUNDED, BHUTAN_A2_EXACT } from 'tibetan-calendar-temporal';

const day = Temporal.PlainDate.from('2025-11-19');

formatTibetanDate(isoToTibetan(day));                   // "2152-M09-30 (leap)"
formatTibetanDate(isoToTibetan(day, PHUGPA_A2_EXACT));   // "2152-M09-29"
```

**A tradition config is a plain object describing one version of the calendar**: where its count starts, its leap-month rule, how fast the date, the sun and the moon's anomaly advance, the corrections applied to them, and how it labels weekdays and months.
Every function that computes a date takes one, as its last argument or as `tradition` in its options, and uses `PHUGPA_A2_ROUNDED` when you pass none.
[Every field, in plain words](docs/guide.md#what-a-tradition-config-holds-and-making-your-own), is in the guide.
A tradition config contains no holy days, but it affects when they fall: an observance rule names a Tibetan date, such as the fifteenth of month 4, and the tradition config determines which Western day that is.
[Observances](#observances) shows an example.

`PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT` differ in exactly one constant, the lunar anomaly increment `a₂` — how far the moon advances, in one lunar day, through its cycle of speeding up and slowing down — and are otherwise identical; a test asserts that.
`PHUGPA_A2_ROUNDED` uses the rounded `a₂ = 1/28`, as the Men-Tsee-Khang almanac does, and is the default.
`PHUGPA_A2_EXACT` uses the exact `3781/105840`, as Edward Henning's calendars do.
**To match the Drukpa Lunar Calendar app, use `PHUGPA_A2_EXACT`**: it gives the app's month and day numbers on [every day compared](docs/why-trust-these-dates.md#phugpa-with-the-exact-value).
Where two months have the same number, the app puts a plus sign on the second in all three pairs checked, and this package marks the first as the leap month.
The app's seller also publishes Vietnamese lunar calendars; in the Chinese and Vietnamese calendars, and in Bhutan's, a leap month follows the regular month with its number, which may be why the app marks the second one.
[How to mark the second month the same way](docs/guide.md#what-a-tradition-config-holds-and-making-your-own) is in the guide.
`PHUGPA_A2_EXACT` gives the day numbers of [Rabten Choeling's website calendar](https://www.rabten.eu/en/calendar) too.
If you do not know which you want, keep the default: `PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT` give the same date on every day from 1 January 2026 to 5 November 2045 (Tibetan 2152–2172), so in those years the choice makes no difference.
For Bhutan the choice is the same one: `BHUTAN_A2_ROUNDED` and `BHUTAN_A2_EXACT` give the same date on every day from 25 April 2020 to 1 July 2047 (Tibetan 2147–2174).
Bhutan also places its leap month *after* the regular month sharing its number, where every other version places it before, and names its weekdays one planet ahead of Tibet — both are configuration, not special cases in the arithmetic.

They differ on about **one day in 4,100 days** — nine days in the twentieth century and eight in the twenty-first, `2025-11-19` above being one of them.
That is a long-run average rather than a schedule, and the divergences cluster: Janson counts sixteen in the 65 years from 1027, so back-projection is worse than the headline rate suggests.
All three counts are reproduced by the engine and asserted in `test/computation/conversion.test.ts`.
The evidence for the default is in [docs/decisions/2026-08-12-lunar-anomaly-a2-default.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/decisions/2026-08-12-lunar-anomaly-a2-default.md).

**You can build your own config.** Spread a shipped one and replace whole fields:

```js
const mine = { ...PHUGPA_A2_ROUNDED, id: 'my-calendar', name: 'My calendar', leapIndexThreshold: 57 };

leapMonthNumberFor(2151);        // 6  — Phugpa
leapMonthNumberFor(2151, mine);  // 10 — Phugpa with Bhutan's leap-month threshold
```

Bhutan's own calendar gives 8 there: a version of the calendar is its whole set of constants, not one rule.
Every function accepts your config in place of a shipped one, the observance functions included.

**Two other versions are not shipped: Tsurphu** (*mtshur phu*), the Karma Kagyu system, **and the Mongolian** calendar, used in Mongolia and by the Buryats and Tuvinians.
Neither ships because nothing here has been validated against an almanac of its own, and an unvalidated calendar published with this library's authority is exactly the failure this project exists to avoid.
For a Mongolian date today, `@hnw/date-tibetan` is the shortest route; see [when to use which](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/other-implementations.md).

The engine is designed to take a further version as configuration.
Every astronomical constant is injected through a `TraditionConfig` rather than hardcoded, including the scaling denominator, which is *derived* from the constants rather than fixed — Phugpa gives 102,317,040 and Tsurphu gives 1,534,755,600.
So adding Tsurphu is a new config object, from Janson's Appendix A.2:

```js
const TSURPHU = { ...PHUGPA_A2_ROUNDED, id: 'tsurphu', name: 'Tsurphu', /* …Janson App. A.2 constants… */ };

isoToTibetan(Temporal.PlainDate.from('2026-08-12'), TSURPHU);
```

Configs are validated when first used, so a partial or mistyped one is rejected with the offending field named rather than failing somewhere inside the arithmetic.
Every field is documented where your editor shows it, on the `TraditionConfig` type in the package's own declarations; the design behind them is in [docs/development/architecture.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/architecture.md#core-types).
Note that validation checks **shape, not astronomy** — plausible constants that are wrong will produce a plausible calendar that is wrong, which is what [docs/development/testing.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md) exists to catch.

### Observances

Which days an institution marks — the great holy days and the monthly cycle — ship behind a separate subpath:

```js
import { getObservances, observancesOn, EXAMPLE_OBSERVANCES } from 'tibetan-calendar-temporal/observances';

const duchen = getObservances(
  Temporal.PlainDate.from('2026-01-01'),
  Temporal.PlainDate.from('2026-12-31'),
  EXAMPLE_OBSERVANCES,
).filter((o) => o.rule.tags?.includes('duchen'));

duchen.map((o) => `${o.rule.englishName}: ${o.date.isoDate}`);
// [ "Day of Miracles: 2026-03-03",
//   "Lord Buddha's birth, enlightenment and parinirvana: 2026-05-31",
//   "Lord Buddha's first teaching: 2026-07-18",
//   "Lord Buddha's descent from God Realm of Thirty Three: 2026-11-01" ]
```

**The tradition numbers the days; the observance config decides which of them keeps a holy day when its date is doubled or skipped, or its month occurs twice.**
Where a rule names a Tibetan date — Saga Dawa Duchen is the fifteenth of month 4 — the tradition config turns it into a Western day.
The observance functions take the tradition last, after the observance config, and use `PHUGPA_A2_ROUNDED` when you pass none.
Where two versions number a year's months differently, one rule lands a month apart: under `EXAMPLE_OBSERVANCES`, Saga Dawa Duchen in 2027 is 18 June for Phugpa and 20 May for the Bhutanese calendar.
[How the two configs meet](docs/guide.md#two-kinds-of-config) is in the guide.

Each `Observance` has three fields that are always there — `date`, the `TibetanDate` it falls on and always a real calendar day; `rule`, the rule that produced it, carrying `id`, `englishName`, and the `level` and `tags` the config gave it; and `resolution`, how it landed there — and two that appear only where they apply: `age`, the years since a rule's `ageFromYear`, and `period`, the first and last calendar days of the whole span a `period` rule's day belongs to.
The `rule` is the engine's own deeply frozen copy, made when the config was first used, and never the object you passed: changing your config afterwards changes neither this nor any later answer, and a fresh object is checked and copied again.

**`EXAMPLE_OBSERVANCES` ships nineteen rules**, as an example of how to populate a config and not as any institution's calendar: the four great days (tagged `duchen`), seven persons' days (tagged `anniversary`), the whole of Saga Dawa, sojong, the fire puja, and the monthly Medicine Buddha, Tara, Heruka, Ḍākinī and Dharma Protector days.
Each rule names a `level` the config declares, so a front end can group what is for everyone apart from what needs an empowerment, and fourteen carry a verified Tibetan name.
Sojong is a **counted schedule** — each Tibetan year's count starts on the full moon of month 1, and a fortnight is 14 or 15 days.
How long each fortnight runs comes from Geshe Gyaltsen's explanation, in Ven. Thubten Chöying's notes; where each year's count starts, how a leap month counts, and that no sojong falls on Losar, are read from Rabten Choeling's published schedule, which the rule reproduces.
The fire puja is Lama Zopa Rinpoche's published rule, a formula over the day number and the weekday, applied as he gives it.
FPMT's calendar also adjusts it around doubled and skipped days in a way the published advice mentions but doesn't spell out.
[What each is checked against](docs/why-trust-these-dates.md), and how often FPMT's calendar differs, is stated there, with its window.

It is a separate import for a reason.
Everything on the root export makes a **falsifiable** claim: a constant checks against Janson, a date against an almanac, and a disagreement is a bug in one of the two.
Nothing here does.
Which half of a doubled day an observance falls on, and whether an annual one is kept in a leap month at all, are **conventions**, and the published sources differ — Janson, following Berzin, says the first of a doubled pair; FPMT says the second.
So the conventions are injected data, cited in its docblocks and docs, never logic, and a consumer who only wants date conversion never inherits anyone's.

### Astrological attributes

*What kind of day is this?* — the question an almanac view asks after it has the date.
A separate subpath, so a consumer who only converts dates never loads it.

```ts
import { attributesFor } from "tibetan-calendar-temporal/astrology";

const day = attributesFor(Temporal.PlainDate.from("2026-09-01"));

day.year.power;          // "fire" — 2026 is a Fire Horse year
day.year.life;           // "fire", and body, fortune and spirit each run on their own cycle
day.calendarDay.animal;  // the sunrise-to-sunrise day's animal
day.lunarDay?.animal;    // the lunar day's, which is a different label for the same date
day.yoga?.englishName;   // "death" — the least auspicious of the ten
day.yoga?.favorable;     // false
```

**A day carries two sets of labels that differ, and almanacs print both.**
The lunar day is the thirtieth of a lunation; the calendar day runs sunrise to sunrise.
On a doubled date the two halves share `year`, `month` and `lunarDay` and differ in `calendarDay`, and can differ in `yoga` and `lunarMansion` — that is the calendar, not a bug.

**`month`, `lunarDay` and `yoga` are `null` for the Bhutanese traditions.**
Janson tabulates no month-animal list for that version, and Bhutan shifts the weekday by one day, which no source carries through to the yoga's weekday element, so the package refuses rather than handing over Phugpa's answers; the primitives throw `TCT_ATTRIBUTE_NOT_SOURCED` where the composition reports `null`.

The yoga's `favorable` flag is FPMT's convention and is in neither Janson nor Henning; `auspiciousness` is a Tibetan dictionary's four-way grading of the same ten yogas, with its groups read from the order it lists them in.
What is validated, over which years, and against what, is in [docs/why-trust-these-dates.md](docs/why-trust-these-dates.md).

## API

The complete surface, across all three entry points.
Everything is a pure function over plain objects — same input, same output, no side effects.
Wherever a `tradition?` parameter appears below it is a `TraditionConfig` defaulting to `PHUGPA_A2_ROUNDED`, passed last and positionally; a function with a second choice takes both in an `options?` bag instead, whose tradition key is also `tradition`.
A signature below with neither `tradition?` nor `options?` takes no tradition at all: what it computes is the same in every shipped tradition.

The type declarations under `dist/` also describe internal modules; the `exports` map refuses a deep import of them, so what is listed here is the whole of what can be imported.

### `tibetan-calendar-temporal`

#### Conversion

| Export | Signature | Notes |
|---|---|---|
| `isoToTibetan` | `(date: Temporal.PlainDate, tradition?) => TibetanDate` | Total; every calendar day has a Tibetan date |
| `tibetanToIso` | `(input: TibetanDateFields, tradition?) => Temporal.PlainDate` | Throws `SkippedDayError`, or `RangeError` on out-of-range input |
| `tibetanDateExists` | `(input: TibetanDateFields, tradition?) => boolean` | The predicate counterpart. `false` for a skipped date, an out-of-range field or a missing leap month; **throws** for anything else, including a date past the exact range — where the day was never computed, so `false` would be a claim about arithmetic that was refused |
| `losarFor` | `(year: number, tradition?) => TibetanDate` | Tibetan New Year. Not `{ month: 1, day: 1 }` — that throws where day 1 is skipped |

#### Months

`year` here is the royal era, matching `TibetanDate.year` — 2153, not 2026.

`hasLeapMonth`, `leapMonthNumberFor` and `monthsInYear` are closed forms over the year alone: no lunar arithmetic, a handful of integer operations, and exact far beyond the years `monthsFor` answers, to about ±3.75·10¹⁴; the [guide](docs/guide.md#two-more-cases-the-years-first-day-and-the-ranges-edges) tabulates each tradition's limits.
The others compute month boundaries, so they evaluate the calendar and are bounded by the tradition's exact range.

| Export | Signature | Notes |
|---|---|---|
| `monthsFor` | `(year: number, tradition?) => TibetanMonth[]` | The year's months in calendar order, 12 or 13. Tiles Losar to the day before the next Losar, leap month first of its pair |
| `resolveMonth` | `(month: TibetanMonthFields, tradition?) => TibetanMonth` | A month's identity to the month itself. Replaces `addMonths(m, 0)` and the `monthsFor().find()` search, which returns the wrong half of a leap pair when it matches on the number alone |
| `resolveDate` | `(date: TibetanDateFields, tradition?) => TibetanDate` | The same one tier down, replacing `addDays(d, 0)`. Throws `SkippedDayError` if no calendar day carries the date. Two passes, not a lookup |
| `daysInMonth` | `(month: TibetanMonthFields, tradition?) => number` | **Calendar days**, 29 or 30 — not the highest date number, which is always 30. Accepts a `TibetanDate` directly |
| `hasLeapMonth` | `(year: number, tradition?) => boolean` | Whether the year has a thirteenth month. Not called `isLeapYear`: a Tibetan leap year gains a *month*, not a day |
| `leapMonthNumberFor` | `(year: number, tradition?) => number \| undefined` | Which month number is doubled, or `undefined` |
| `monthsInYear` | `(year: number, tradition?) => number` | 12 or 13 |
| `datesFor` | `(month: TibetanMonthFields, tradition?) => TibetanDate[]` | The month's calendar days, labelled — one entry per day, so a doubled number appears twice and a skipped one not at all. Bounded at 29 or 30 |
| `exactRangeFor` | `(tradition?) => ExactRange` | The first and last whole months the tradition computes, with the months of each edge year that resolve, in calendar order |

#### Navigation

Arithmetic happens on the calendar's two **integer coordinate lines** — the Julian day for solar days, the lunation for months — never on the labels.
Labels are partial (a skipped date names no day) and non-injective (a leap year has two months numbered 6), which is where ambiguity comes from; in coordinate space a leap month is simply the next lunation.

| Export | Signature | Notes |
|---|---|---|
| `addDays` | `(date: TibetanDateFields, days: number, tradition?) => TibetanDate` | **Solar** days, the unit elapsed-time reckonings use. Total — it can never land on a skipped date, because stepping real days never reaches a label no day carries |
| `daysBetween` | `(from: TibetanDateFields, to: TibetanDateFields, tradition?) => number` | Signed. If both dates came from this package, `a.isoDate.until(b.isoDate)` is the better route; this is for dates you built yourself |
| `addMonths` | `(month: TibetanMonthFields & { day?: never }, months: number, tradition?) => TibetanMonth` | Month in, month out, so **total**. `+1` from a leap month is its twin. A `TibetanDate` does **not** compile — it would discard the day silently; use `addMonthsToDate` |
| `addMonthsToDate` | `(date: TibetanDateFields, months: number, options?) => TibetanDate` | "The same day next month". `options` is `{ overflow?, tradition? }`, and any other key is refused; `overflow` is `"constrain"` (default — fall to the nearest **lower** existing day, or day 2 when day 1 is skipped) or `"reject"`. A doubled day keeps the start's half, leap or regular, and an ordinary start lands on the regular half |
| `monthsBetween` | `(from: TibetanMonthFields, to: TibetanMonthFields, tradition?) => number` | Signed, counted in **lunations** — month 5 to month 7 is three in a year that doubles month 6, two otherwise |
| `lunationFromMonth` | `(month: TibetanMonthFields, tradition?) => number` | The month as one sortable integer, for a database or cache key. No consumer-side route: it needs the intercalation index |
| `monthFromLunation` | `(lunation: number, tradition?) => TibetanMonth` | The inverse, for a stored coordinate with no year in hand. Narrower domain than its inverse — it returns boundaries, so it evaluates the calendar |
| `nextFullMoon` | `(date: Temporal.PlainDate \| TibetanDate, tradition?) => TibetanDate` | Strictly after. **Not** `day === 15`: when 15 is skipped the full moon is on the day numbered 14, about one month in forty-four. Takes a *resolved* date, so it chains — a bare `{ year, month, day }` names no calendar and is refused; pass `resolveDate(…)` |
| `nextNewMoon` | `(date: Temporal.PlainDate \| TibetanDate, tradition?) => TibetanDate` | Strictly after. On a doubled 30 it is the **second** of the pair, not the leap day |

These two chain with themselves: the resolved date they return is a date they accept.

```js
let moon = nextFullMoon(Temporal.PlainDate.from('2026-01-01'));
moon = nextFullMoon(moon);   // the one after that — no .isoDate needed
```

This is the only parameter in the package spanning two calendars, so it takes only shapes that say which one they mean — a `Temporal` instance, or a resolved `TibetanDate`.
A bare `{ year, month, day }` is a genuine value of both this package's Tibetan shape and Temporal's own, so it names neither and is refused rather than guessed at.
Pass `resolveDate({ … })` for a Tibetan date, or `Temporal.PlainDate.from({ … })` for a Western one.

#### Year names

Closed forms over the year alone — no lunar arithmetic, no config, and exact for any safe integer year, including ones where `losarFor` must refuse.

| Export | Signature | Notes |
|---|---|---|
| `yearNameFor` | `(year: number) => TibetanYearName` | `{ element, animal, gender }`. Element and gender repeat every ten years, the animal every twelve, the whole name every sixty; plus `elementName`, `genderName` and `animalName` in Tibetan script, Wylie and phonetics — which is why there are no separate lookups for those three |
| `rabjungFor` | `(year: number) => Rabjung` | `{ cycle, year, englishName, tibetanName, samvatsaraNames }` — `cycle`/`year` are the sixty-year numbering from 1027 CE, a *numbering* rather than a name (rabjung year 1 is the fourth year of the element–animal cycle, Fire Rabbit). `tibetanName` is the **Tibetan** name at that position and `englishName` its English, the one to show as the year's meaning. `samvatsaraNames` holds the Sanskrit name as the Indic list and the list written in Tibet carry it; they name different things at five positions, which `sanskritNamesDiffer` flags — see [the guide](docs/guide.md#the-years-sanskrit-names-and-which-english-to-show) |
| `weekdayNameFor` | `(weekday: TibetanWeekday, tradition?) => TibetanWeekdayName` | Tibetan name of a weekday. Takes the **Tibetan** numbering, 0 = Saturday. Takes a tradition because Bhutan names its days one planet ahead. `monthNamesFor` takes one too; `yearNameFor` and `rabjungFor` take none |
| `asTibetanWeekday` | `(value: number) => TibetanWeekday` | Validates 0–6 and brands. The way in for a number this package did not produce — parsed JSON, a form field. `weekdayNameFor(date.dayOfWeek)` is a **compile error**: ISO runs 1–7 from Monday, Tibetan 0–6 from Saturday |

A year picker is a loop over these plus `hasLeapMonth`; there is no range function, because building the list is the consumer's business and nothing about it can go wrong.

```js
const years = [];
for (let y = 2140; y <= 2160; y++) {
  years.push({ year: y, name: yearNameFor(y), rabjung: rabjungFor(y), leap: hasLeapMonth(y) });
}
```

#### Month names

| Export | Signature | Notes |
|---|---|---|
| `monthNamesFor` | `(month: TibetanMonthFields, tradition?) => MonthNames` | The month's lunar-mansion name, its Indian month name (`indianMonth`, Sanskrit: *māgha* for month 1, where the mansion is *maghā*), and its season in **all four** seasonal systems at once — `fourSeasons.month1LateWinter`, `fourSeasons.month1EarlySpring`, `fourSeasons.tigerEarlySpring` and `sixSeasons.month3EarlySpring` — because almanacs print several and no source makes one a tradition's only answer. The same `season` key names different months in different systems. `tigerEarlySpring` is `null` for a tradition without a sourced Tiger month (Bhutan). A leap month takes its regular month's names. See [the guide](docs/guide.md#naming-a-month) for the month-by-month table |

#### Formatting

The two are exact inverses: `formatTibetanDate(parseTibetanDate(s)) === s`.
Neither takes a config, because naming a date needs no calendar.

| Export | Signature | Notes |
|---|---|---|
| `formatTibetanDate` | `(date: TibetanDateFields) => string` | `"2153-M06-30"`, with `L` on a leap month and a trailing `(leap)` on a leap day. A `TibetanDate` is assignable, so pass one straight in |
| `parseTibetanDate` | `(text: string) => Readonly<TibetanDateFields>` | Strict — the canonical form only. Returns the naming fields rather than a resolved date, so a **skipped** date parses rather than throwing; pass it to `tibetanToIso` or `tibetanDateExists` |
| `formatTibetanMonth` | `(month: TibetanMonthFields) => string` | `"2151-M06L"` for a leap month, `"2151-M06"` for its twin. A `TibetanDate` is accepted and its day dropped, as `daysInMonth` also does |
| `parseTibetanMonth` | `(text: string) => Readonly<TibetanMonthFields>` | The inverse, and strict for the same reason. Compose with `resolveMonth` to resolve it |

#### Interoperability

The Julian day number is a single running count of days, which calendar programs use to convert between any two calendars; Janson's paper writes its formulas with it.
These are the extension point, not internals that leaked.

**These are Julian day *numbers*, not Julian *dates*.**
The distinction bites when wiring this to an astronomy library.
A Julian Date (JD) is a real number whose integer values fall at **noon UT**, so JD 2440588.0 is 1970-01-01 12:00.
A Julian Day Number (JDN) is the integer naming a whole day.
This package uses JDN only — integers throughout, no fractions, which is the same no-floating-point rule that makes every result identical across platforms.
Passing a fractional JD throws `TCT_FIELD_OUT_OF_RANGE` rather than silently truncating; floor it, and mind the half-day offset in whichever direction you are converting.

| Export | Signature | Notes |
|---|---|---|
| `julianDayFromIso` | `(date: Temporal.PlainDate) => number` | Also accepts a `PlainDateTime`, a `ZonedDateTime`, or an ISO string — but not a bare `{ year, month, day }` object, which is ambiguous with this package's own Tibetan-date input. A `PlainDate` from a **second Temporal implementation** is accepted: every date argument on the surface is tested by brand, not by `instanceof`. The calendar must be `iso8601` — convert with `.withCalendar("iso8601")`, which names the same day |
| `isoFromJulianDay` | `(julianDay: number, tradition?) => Temporal.PlainDate` | Takes a tradition because the exact-range bound it enforces belongs to the tradition |
| `tibetanWeekday` | `(julianDay: number) => TibetanWeekday` | The Tibetan day of week, `0` = Saturday, one per planet — not the ISO `dayOfWeek` field. Also on every `TibetanDate` as `tibetanWeekday`, which is what to use when you have one |

#### Tradition configs

Two traditions, Phugpa and Bhutanese, each in two parameterisations.
See [Traditions](#traditions) above.

| Export | Notes |
|---|---|
| `PHUGPA_A2_ROUNDED` | The default. Lunar anomaly increment `a₂ = 1/28`, as the Men-Tsee-Khang almanac uses |
| `PHUGPA_A2_EXACT` | Identical but for `a₂`, the exact `3781/105840`, as Henning uses. Gives the day numbers of the Drukpa Lunar Calendar app and of Rabten Choeling's website calendar. Differs on ~1 day in 4,100 days |
| `BHUTAN_A2_ROUNDED` | The Bhutanese calendar, with `a₂ = 1/28` as `PHUGPA_A2_ROUNDED` has. Its own epoch and constants, so its leap month is usually a different month of the same year, and now and then falls a year apart; it places a leap month after the regular month sharing its number, and names weekdays one planet ahead |
| `BHUTAN_A2_EXACT` | Identical to `BHUTAN_A2_ROUNDED` but for `a₂`, as `PHUGPA_A2_EXACT` is to `PHUGPA_A2_ROUNDED` |

#### Errors

`SkippedDayError` is the only exported error class, and carries a frozen copy of the offending date fields as `.requested`.
Every failure about your **input** is a `RangeError`;
the two that are not about your input — `TCT_INTERNAL` and `TCT_MISSING_TEMPORAL` — are plain `Error`s, as the at-a-glance signal that the fault is not yours.
Every one carries a `code`, which is what to branch on rather than the type.
`tibetanDateExists` answers `false` for a `SkippedDayError` and for the codes `TCT_FIELD_OUT_OF_RANGE` and `TCT_NO_SUCH_LEAP_MONTH`, and rethrows everything else.

| `error.code` | Thrown by | Meaning |
|---|---|---|
| `TCT_SKIPPED_DAY` | `tibetanToIso`, `resolveDate`, `addDays`, `daysBetween`, `addMonthsToDate` | The date is well-formed but no calendar day carries its number. Not a bug in your code — see [Errors and validation](#errors-and-validation) |
| `TCT_FIELD_OUT_OF_RANGE` | every function taking a date, a year or a Julian day | A number is wrong: not an integer, or outside 1–12 / 1–30 — or a bare-number argument is not a number at all. The one to surface to a user |
| `TCT_INVALID_ARGUMENT` | the same functions, plus `parseTibetanDate`, and `nextObservance` for a `ruleId` that is not a string or names no rule | The argument is the wrong *kind* of thing — a `Temporal.PlainDate` where a Tibetan date belongs, `null`, an unknown options key. A bug in the calling code rather than bad data |
| `TCT_NO_SUCH_LEAP_MONTH` | every function taking a Tibetan month's or date's **fields**, except `tibetanDateExists`, which answers `false`, and the two formatters | `isLeapMonth: true` for a month with no leap twin that year |
| `TCT_OUTSIDE_EXACT_RANGE` | any conversion, `getObservances` and `observancesOn` for a range reaching past the end, `nextObservance` for a `from` past it, and the closed-form year functions `hasLeapMonth`, `leapMonthNumberFor`, `monthsInYear` | Beyond where this tradition's integer arithmetic stays exact. For a conversion, `PHUGPA_A2_ROUNDED` and `BHUTAN_A2_ROUNDED` are exact from about ISO year −245,737 to 236,312; `PHUGPA_A2_EXACT` and `BHUTAN_A2_EXACT` from about −20,781 to 11,356. Both ranges end inside Temporal's own. The three year functions have a bound of their own, far wider: `hasLeapMonth(300000)` answers |
| `TCT_INVALID_TRADITION_CONFIG` | any function taking a tradition | The `TraditionConfig` is malformed or is not one at all. The message names the field or the key |
| `TCT_INVALID_OBSERVANCE_CONFIG` | `getObservances`, `observancesOn`, `nextObservance`, `composeObservances` | The `ObservanceConfig`, one of its rules, or a `composeObservances` layer is malformed. The message names the field or id |
| `TCT_SPAN_TOO_WIDE` | `getObservances` | `to.year - from.year` is more than 10. Chunk it; the function is pure, so concatenating is correct |
| `TCT_ATTRIBUTE_NOT_SOURCED` | `monthAttributesFor`, `lunarDayAttributesFor`, `elementalYogaFor` | Your input is fine; no source gives this attribute for this tradition: `monthAttributesFor` and `lunarDayAttributesFor` under a tradition with no `naming.monthAnimals`, `elementalYogaFor` under a nonzero `naming.weekdayOffset`. Both shipped Bhutanese configs meet both conditions. `attributesFor` reports the same gap as `null` instead |
| `TCT_MISSING_TEMPORAL` | the `import` itself, and any date entry point if the global `Temporal` is deleted afterwards | No `Temporal` in this runtime — see [Requirements](#requirements) |
| `TCT_INTERNAL` | `isoToTibetan`, and the arithmetic primitives beneath it | An invariant the engine proves for itself did not hold. A bug here rather than in your input; please [report it](https://github.com/nyamlen/tibetan-calendar-temporal/issues) |

Codes are stable and part of the API. Message text is not — match on the code.
The edge cases of each code are in [the guide](docs/guide.md#what-each-code-covers).

#### Types

Type-only exports, erased at runtime: `TibetanDate`, `TibetanDateFields`, `TibetanMonth`, `TibetanMonthFields`, `ExactRange`, `TibetanYearName`, `Rabjung`, `SamvatsaraNames`, `TibetanName`, `SanskritName`, `TibetanWeekdayName`, `TibetanWeekdayElement`, `TibetanWeekday`, `TibetanPlanet`, `TibetanElement`, `TibetanAnimal`, `TibetanGender`, `TraditionConfig`, `TraditionNaming`, `TraditionMonthAnimals`, `TraditionNineNumbers`, `MeanMotion`, `Rational`, `TibetanCalendarErrorCode`, `MonthOverflow`, `AddMonthsToDateOptions`, `MonthNames`, `FourSeasonMonthName`, `SixSeasonMonthName`.

### `tibetan-calendar-temporal/observances`

A separate subpath, so a consumer who only converts dates never loads it.
`config` here is a required `ObservanceConfig`, and `tradition` is the `TraditionConfig`, defaulting to `PHUGPA_A2_ROUNDED`; both are positional, config first — see [Two kinds of config](docs/guide.md#two-kinds-of-config).

| Export | Signature | Notes |
|---|---|---|
| `getObservances` | `(from: Temporal.PlainDate, to: Temporal.PlainDate, config: ObservanceConfig, tradition?: TraditionConfig) => Observance[]` | Date order, and within a day the order of the rules in the config. Returns `[]` if `to` precedes `from`; throws when `to.year - from.year` is above 10 |
| `observancesOn` | `(date: Temporal.PlainDate, config: ObservanceConfig, tradition?: TraditionConfig) => Observance[]` | The single-day case; results in the order of the config's rules |
| `nextObservance` | `(from: Temporal.PlainDate, ruleId: string, config: ObservanceConfig, tradition?: TraditionConfig) => Observance \| null` | The first occurrence of one rule strictly after `from`. `null` means none within 10 years, or before the end of the computable range, not never |
| `composeObservances` | `(base: ObservanceConfig, layer: ObservanceLayer) => ObservanceConfig` | A base and a layer of differences give a new validated, frozen configuration; the inputs are never changed |
| `EXAMPLE_OBSERVANCES` | | An example config. Its practice days follow FPMT's published calendars, which [what is validated](docs/why-trust-these-dates.md) says how far; its sojong counts fortnights as Geshe Gyaltsen explains them in Ven. Thubten Chöying's notes, from a yearly start read from Rabten Choeling's schedule, and its Heruka, Ḍākinī and Dharma Protector day names are authored from Cornu's dedications. It claims no lineage |

Type-only exports: `Observance`, `ObservanceConfig`, `ObservanceRule`, `ObservanceWhen`, `ObservanceLayer`, `ObservanceLevel`, `TibetanMonthDay`, `FormulaName`, `ObservanceResolution`, `DoubledDayChoice`, `SkippedDayChoice`, `LeapMonthChoice`.

Note that `SkippedDayError` is exported from the **root** only. Nothing in this layer throws it —
a skipped day is handled by the `skippedDay` convention instead.

Full detail: [docs/development/architecture.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/architecture.md).

### `tibetan-calendar-temporal/astrology`

A separate subpath, like `./observances`.
`tradition?` is a `TraditionConfig`, defaulting to `PHUGPA_A2_ROUNDED`, passed last and positionally as on the root: `attributesFor(date, BHUTAN_A2_ROUNDED)`.

| Export | Signature | Notes |
|---|---|---|
| `attributesFor` | `(date: Temporal.PlainDate \| TibetanDate, tradition?) => DayAttributes` | Everything about one day. `month`, `lunarDay` and `yoga` are `null` where unsourced |
| `yearAttributesFor` | `(year: number) => YearAttributes` | Royal era, and no tradition: closed forms on the year alone |
| `monthAttributesFor` | `(month: TibetanMonthFields, tradition?) => MonthAttributes` | Throws `TCT_ATTRIBUTE_NOT_SOURCED` for the Bhutanese configs |
| `lunarDayAttributesFor` | `(date: TibetanDateFields, tradition?) => LunarDayAttributes` | Tibetan fields in, so a **skipped** lunar day can be asked about. Throws `TCT_ATTRIBUTE_NOT_SOURCED` for the Bhutanese configs |
| `calendarDayAttributesFor` | `(date: Temporal.PlainDate \| TibetanDate) => CalendarDayAttributes` | Congruences on the Julian day; the number differs in Tsurphu calendars, which is not modelled |
| `lunarMansionFor` | `(date: Temporal.PlainDate \| TibetanDate, tradition?) => LunarMansion` | `{ index, tibetanName, sanskritName, element }`, index 0–26 as Janson and Henning number them, and no English name, because no source prints one. Needs the moon's real position; a published almanac sometimes prints the next mansion, late in a mansion — how often is in [why-trust-these-dates.md](docs/why-trust-these-dates.md). |
| `elementalYogaFor` | `(date: Temporal.PlainDate \| TibetanDate, tradition?) => ElementalYoga` | The weekday's element paired with the lunar mansion's. Throws `TCT_ATTRIBUTE_NOT_SOURCED` under a nonzero `naming.weekdayOffset`, which both shipped Bhutanese configs have |
| `elementalYoga` | `(a: TibetanWeekdayElement, b: TibetanWeekdayElement) => ElementalYoga` | The pair alone, order-insensitive |
| `ELEMENTAL_YOGAS` | | The ten, frozen: Henning's names, FPMT's favorability, and the *tshig mdzod chen mo*'s four-way grading as `auspiciousness` |
| `LUNAR_MANSIONS` | | All 27, frozen, in index order — the table `lunarMansionFor` looks a day up in |

Type-only exports: `DayAttributes`, `YearAttributes`, `MonthAttributes`, `LunarDayAttributes`, `CalendarDayAttributes`, `ElementalYoga`, `YogaAuspiciousness`, `TibetanTrigram`, `LunarMansion`.

A date argument is a `Temporal.PlainDate` or a resolved `TibetanDate` — never loose `{ year, month, day }`, which is a value of both calendars and would make the ambiguity silent.
`monthAttributesFor` and `lunarDayAttributesFor` are the exceptions, and the reason is that their argument is Tibetan-only: there is nothing to disambiguate, and fields are what lets a skipped lunar day be named at all.

## Internationalisation

**What ships:** the *Tibetan* name of a thing — Tibetan script, Wylie, and THL Simplified Phonetic Transcription (with eleven recorded corrections) — on `weekdayName`, and on `elementName` / `genderName` / `animalName` under the `TibetanYearName` that `yearNameFor` returns; and on every member of `monthNamesFor`'s result except `indianMonth`, which is the Indian month's Sanskrit name and has no Tibetan of its own.

**What deliberately does not ship:** translations into any other language.
What ships instead is a stable key your own i18n layer maps from — `TibetanElement`, `TibetanGender`, `TibetanAnimal` and `TibetanPlanet` are lowercase identifiers and are **contract**, twenty-six in total.

Western weekday names need nothing from this package: the Tibetan week is the same seven-day cycle, so `date.isoDate.toLocaleString('fr', { weekday: 'long' })` covers every locale CLDR carries.

Every Tibetan string was verified before it was written down: two independent EWTS implementations must agree on the script, it must read back as the same Wylie, and a dictionary must carry it — Wiktionary at exactly that title for the weekday, element, gender and animal names, other dictionaries for the rest (see the sourcing records).
That check earns its keep: Janson gives Saturday as `spen ma` in his day-of-week table and `spen pa` in his Bhutan appendix, and this package ships `spen pa`.
See [docs/names/vocabulary.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/vocabulary.md).

[The guide](docs/guide.md#displaying-tibetan-names) covers the Bhutanese weekday shift, the CLDR curiosities, and localising observance labels.

## Provenance

Implemented from Svante Janson, *Tibetan Calendar Mathematics* ([arXiv:1401.6285](https://arxiv.org/abs/1401.6285)) as a clean-room build.
It shares no code with any existing implementation — see [CONTRIBUTING.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/CONTRIBUTING.md) for the rules that keep it that way.

**How it was built.** I, Andreas Bothner, am a software architect with over 25 years in software development, a practising Buddhist for over a decade who has lived for fifteen months at a monastic centre, and a student of Sanskrit and Tibetan, so this project is a personal one.
I built it over three months, from August to November 2026, with Claude Code, Anthropic's AI coding assistant:
it wrote the code, tests and documentation under my direction and review, and the design decisions are mine.
That changes where trust has to come from, not how much is needed.
The calendar arithmetic is taken from Janson's paper alone, and the dates are checked against independent published calendars over stated ranges of years — see [why you can trust these dates](docs/why-trust-these-dates.md).
The test suite holds over 2,400 tests.
Before 1.0.0 the code went through a source code review, two security reviews, an adversarial review, a maintainability review and an audit of every documentation comment, each by sessions that had not written the code under review, and through blind builds by clients working from a packed tarball alone.
The clean-room rule binds the assistant as it binds any contributor: no session read another implementation's source.
What a model saw in training cannot be ruled out, so the evidence of independent derivation is the commit history itself, where the arithmetic is built up step by step from the paper's sections.

<details>
<summary><strong>Why the name says "Tibetan" when Bhutan and Mongolia have their own calendars</strong></summary>

Because that is how the field describes the family, not because their calendars are treated as lesser.
Svante Janson — whose *Tibetan Calendar Mathematics* this engine is derived from — writes that "Bhutan and Mongolia also use versions of the Tibetan calendar", opens his Bhutan appendix "Bhutan uses a version of the Tibetan calendar as an official calendar", and opens his Mongolia appendix "The Mongolian calendar is a version of the Tibetan."

All of them descend from the Kālacakra कालचक्र system, which is the honest name for the family; "Tibetan calendar" is the name people search for.
Bhutan's is an official state calendar in Dzongkha with its own eighteenth-century description and its own leap-month and weekday conventions; Mongolia's carries two national holidays and dates its constitution by the sixty-year cycle.
Neither is a dialect of the other.

Traditions here are **data, not packages** — a variant is a `TraditionConfig`, never a separate install.

</details>

## Documentation

| | |
|---|---|
| [docs/how-it-is-calculated.md](docs/how-it-is-calculated.md) | **Start here if the calendar is new to you.** What a lunisolar calendar has to solve, leap months, why days are doubled and skipped, and what `a₂` is |
| [docs/guide.md](docs/guide.md) | The long-form companion to this file: the calendar's hard cases, where a day begins, working with the two configs, and running it outside Node 26 |
| [docs/why-trust-these-dates.md](docs/why-trust-these-dates.md) | What has been validated, against what, and over which years — and what has not. Written for a non-programmer |
| [docs/README.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/README.md) | Every document, grouped by who reads it |
| [docs/other-implementations.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/other-implementations.md) | The other software that computes Tibetan dates, and when to use it instead |
| [docs/development/architecture.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/architecture.md) | Layered model, API design, package structure, core types, tooling |
| [docs/development/testing.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md) | Three-tier testing strategy and validation sources |
| [docs/sources/validation-sources.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md) | Every source checked against, its **lineage**, what it settles, and what has been tried and rejected |
| [docs/development/roadmap.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/roadmap.md) | Implementation phases and release status |
| [docs/names/rabjung.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md) | The 60 rabjung year names, with the provenance of every column |
| [docs/decisions/](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/decisions/) | Decision records |
| [CONTRIBUTING.md](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/CONTRIBUTING.md) | Clean-room constraint, dev setup, how to add validation data |

## Licence

MIT — see [LICENSE](LICENSE). Fork it, build on it, ship commercial products with it.
