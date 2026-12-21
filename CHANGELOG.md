# Changelog

Every release states each change a consumer can see.
A change in behaviour that raises no error is marked **Silent change**, because nothing in your code will tell you about it.

## 2.0.1 — 2026-12-21

No date changes and no code changes: only documentation, doc comments and the package description differ from 2.0.0.

### Documentation

- The trust page has a new section, "Where the calendars put a holy day on different days". For five Phugpa calendars over 2000–2100 CE it says how often each holy day differs, by how much and why. Losar differs in 8 of 101 years and Je Tsongkhapa's day in 12.
- The trust page states which settings reproduce the holy days of four more calendars, each checked by a test:
  - Rabten Choeling: 7,555 of 7,556 holy days, Guru Puja days and moons, 2000–2100 CE. The other is Losar 2084, which Rabten prints in the second of two months numbered 1.
  - The Drukpa Lunar Calendar app: 220 of the 253 days it marks in 34 months of 2001–2030 CE. The other 33 are the app's own observances.
  - christian-steinert: 624 of the 631 practices compared, 2024–2027 CE. The other seven fall beside a skipped day, where that calendar numbers the day by another rule.
  - Lotsawa House: all 499 labels, February 2023 to February 2028 CE.
- `PHUGPA_A2_EXACT` is now compared with 1,028 days of the Drukpa Lunar Calendar app, up from 243, and gives the app's month and day number on every one.
- The guide explains every field of a tradition config and how to make your own, including one that marks the second month of a pair as the leap month.
- The README and the guide say what each config decides about a holy day. The tradition config determines which Western day a Tibetan date falls on. The observance config decides which day keeps the holy day when that date is doubled or skipped, or its month occurs twice.
- The guide lists which of `doubledDay`, `skippedDay` and `leapMonth` each rule form reads, and which one to change when your centre's calendar has a holy day on a different day.
- Correction: the README no longer says that the engine can already express the Tsurphu and Mongolian calendars, or that adding Tsurphu needs no change to any computation module. Each will be exported once the engine can compute it exactly and its dates have been checked against an almanac of its own.
- The README's comparison table compares libraries only. It adds `caltib` and a row for the constant `a₂`; Henning's software is described below the table.
- Sentences about other calendars, in the trust page and the doc comments, state what each one prints, without judging it.
- Every shipped document has a contents list. Two headings of how-it-is-calculated.md are reworded, so links to those two sections change.

### Package metadata

- The description says "holy days and practice days" instead of "observances", and no longer mentions phonetics, to stay within npm's 255 characters. The package still ships them.

## 2.0.0 — 2026-12-16

No date changes: every configuration computes what it did in 1.2.0, and the default is the same one under its new name.

### Changed

- **Breaking:** the four tradition configs are renamed, after the one constant in which the two of each pair differ, `a₂`, rounded or exact. The old names are gone, with no aliases. Each config's `id` and `name` change with it, which raises no error: check any code that stores or compares an `id`.

  | 1.x | 2.0.0 | `id` | `name` |
  |---|---|---|---|
  | `PHUGPA` | `PHUGPA_A2_ROUNDED` | `phugpa-a2-rounded` | Phugpa (rounded a₂) |
  | `PHUGPA_HENNING` | `PHUGPA_A2_EXACT` | `phugpa-a2-exact` | Phugpa (exact a₂) |
  | `BHUTAN` | `BHUTAN_A2_ROUNDED` | `bhutan-a2-rounded` | Bhutanese (rounded a₂) |
  | `BHUTAN_HENNING` | `BHUTAN_A2_EXACT` | `bhutan-a2-exact` | Bhutanese (exact a₂) |

- **Silent change:** two observances of `EXAMPLE_OBSERVANCES` name the teacher with his title, in `englishName` and `tibetanName`: "Milarepa" is now "Jetsün Milarepa" (རྗེ་བཙུན་མི་ལ་རས་པ, *jetsün milarepa*) and "Gampopa" is "Je Gampopa" (རྗེ་སྒམ་པོ་པ, *jé gampopa*). The rule ids, `milarepa` and `gampopa`, are unchanged.

### Documentation

- `PHUGPA_A2_EXACT` gives the month and day numbers of the Drukpa Lunar Calendar app on every day compared, and the day numbers of Rabten Choeling's website calendar. The README, the trust page, how-it-is-calculated.md and the doc comments say so, and say which month of a doubled pair each calendar marks.
- The README says which config to use: keep the default if you do not know. The two Phugpa configs give the same date on every day from 1 January 2026 to 5 November 2045, and the two Bhutanese ones from 25 April 2020 to 1 July 2047.
- Correction: how-it-is-calculated.md said that the choice of `a₂` never moves a month boundary. It can: from 2001 to 2100 it moves the first day of one month under Phugpa and of one under Bhutanese.
- The trust page says that the choice of `a₂` can also move a holy day, with an example.
- Phugpa is described as the most widespread version of the Tibetan calendar, in Janson's words, and no longer by what most Tibetans use.
- `./astrology` says which labels belong to the Chinese system and which to the Indian one.
- how-it-is-calculated.md tells the history of the Mongolian version, which this package does not ship.
- The README's phonetic for གཞོན་ནུ་དཔལ is corrected to *Zhönnu Pel*.

## 1.2.0 — 2026-12-12

### Changed

- **Silent change:** every object a function returns, and every object reachable from it, is now frozen. Newly frozen are the results of `parseTibetanDate`, `parseTibetanMonth`, `yearNameFor`, `monthNamesFor`, `lunarMansionFor`, `yearAttributesFor`, `monthAttributesFor`, `lunarDayAttributesFor`, `calendarDayAttributesFor` and `attributesFor`, and every occurrence `getObservances`, `observancesOn` and `nextObservance` return, with its `period`. In 1.1.0 these could be written to. Now a write throws a `TypeError` in strict-mode code, which includes every ES module, and is silently ignored in sloppy-mode CommonJS. Only the array a function itself returns is fresh and yours to sort or splice; to change a result, spread it: `{ ...date, day: 9 }`.
- **Silent change:** `lunarMansionFor`, and `attributesFor`'s `lunarMansion`, return the matching `LUNAR_MANSIONS` entry, so two results for one mansion are the same object.
- The types of returned objects are `readonly`: `TibetanName`, `SanskritName`, `TibetanWeekdayName`, `TibetanYearName`, `Rational`, `MeanMotion`, `LunarMansion`, `YearAttributes`, `MonthAttributes`, `LunarDayAttributes`, `CalendarDayAttributes`, `DayAttributes`, and the fields of `SkippedDayError.requested`. A write to any of these now fails to compile. Some of these types also describe objects you build: the `tibetanName` of an `ObservanceLevel`, `ObservanceRule`, `ObservanceConfig` or `ObservanceLayer`, and the mean motions (`Rational`, `MeanMotion`) of your own `TraditionConfig`. Writing into those after building them stops compiling too.
- `parseTibetanDate` and `parseTibetanMonth` return `Readonly<TibetanDateFields>` and `Readonly<TibetanMonthFields>`. A parsed result still passes to every function taking those fields; to change one, spread it: `{ ...parseTibetanDate(s), isLeapDay: true }`. Assigning it to a variable typed `TibetanDateFields` still compiles, and a write through that variable throws.

### Documentation

- The trust page and the README open with the almanac checks, and the trust page follows each figure below full agreement with what the evidence shows about it.
- The shipped documents and doc comments are rewritten in plain language: each says first what a thing is.
- The sojong rule, described before as inferred and not sourced, is now described by what each part rests on.
- The fire puja rule names its source, Lama Zopa Rinpoche, and says that FPMT's calendar adjusts it around doubled and skipped days.
- The `PHUGPA_HENNING` and `BHUTAN_HENNING` comments say to use them only to conform to Henning's calendars.
- The guide's Immutability section states the rule for every returned object, and the doc comments of `yearNameFor`, `monthNamesFor`, `parseTibetanDate` and `parseTibetanMonth` say their results are frozen.
- how-it-is-calculated.md explains that the rabjung and the element–animal names are two sixty-year cycles, three apart.
- The README's Quick start also converts back to a Western date and finds Losar, and its comparison table names the traditions.

### Package metadata

- Two keywords added: `svante-janson` and `typescript`.

## 1.1.0 — 2026-12-06

### New

- `exactRangeFor(tradition)` returns the first and last whole months a tradition can compute, and the months of the two edge years that lie inside that range, in calendar order. Its result type, `ExactRange`, is exported.
- Every `TibetanMonth` carries `skippedDays` and `doubledDays`: the day numbers no calendar day carries, and those two calendar days carry, each ascending.
- Observance configs declare their tags: `ObservanceConfig.tags` lists them, and `ObservanceLayer.addTags` and `removeTags` change them in `composeObservances`. `EXAMPLE_OBSERVANCES` declares its six tags.
- `Rabjung` gains `englishName`, the English of the Tibetan year name, and `samvatsaraNames`, both Sanskrit lists: the Indic name with its English, the Sanskrit as written in Tibet, and `sanskritNamesDiffer` where the two name different things.

### Changed

- A config whose rules carry a tag it does not declare is now refused with `TCT_INVALID_OBSERVANCE_CONFIG`, naming the tag. That includes a copy of `EXAMPLE_OBSERVANCES` given a rule with a new tag, and a composition that adds or replaces such a rule without naming the tag in `addTags`.
- A custom `TraditionConfig` whose epoch month lies outside its own exact range is now refused with `TCT_INVALID_TRADITION_CONFIG`. The four shipped configs are unaffected.
- **Silent change:** the object `rabjungFor` returns is now frozen, and its fields are `readonly` in the types. In 1.0.5 its top-level fields (`cycle`, `year`) could be overwritten. Now a write throws a `TypeError` in strict-mode code, which includes every ES module, and is silently ignored in sloppy-mode CommonJS. An object literal typed `Rabjung` needs the two new fields.
- **Silent change:** results carry new keys, so anything that serialises them, lists their keys or compares them with stored output sees a difference. The new keys are `skippedDays` and `doubledDays` on every `TibetanMonth`, `englishName` and `samvatsaraNames` on every `Rabjung`, `tags` on `EXAMPLE_OBSERVANCES`, and `tags` on every `composeObservances` result built on a config that declares tags.

### Performance

- To find each month's skipped and doubled days, the package now checks each lunar day of a month when it builds the month. That costs about 10 µs more for a month looked up on its own (`resolveMonth`, `addMonths`, `monthFromLunation`) and about 0.14 ms more for a year's first `monthsFor` call. Year grids and observance views take the same time as before, and `addMonthsToDate` is faster.

### Documentation

- The guide:
  - says the leap month is the first of the two under `PHUGPA` and the second under `BHUTAN`;
  - says its awkward-date examples are `PHUGPA` and gives the `BHUTAN` counterparts, with a note on 19 November 2025 under `PHUGPA_HENNING`;
  - shows how to list the days on which `PHUGPA` and `PHUGPA_HENNING` disagree;
  - says why the exact range ends where it does, tabulates how far `hasLeapMonth`, `leapMonthNumberFor` and `monthsInYear` answer, and says that `yearNameFor`, `rabjungFor` and `yearAttributesFor` answer for every safe integer year;
  - explains the TS2503 and TS2304 errors a TypeScript 5 or 6 checker reports for `Temporal`;
  - describes both Sanskrit lists in "The year's Sanskrit names, and which English to show".
- The guide and how-it-is-calculated.md describe the year names as `Rabjung` now ships them.
- Doc comments:
  - `PHUGPA_HENNING` lists its divergence dates without calling one "the next";
  - `YearAttributes` says what the year's three numbers are used for, and `MonthAttributes.number` what the nine numbers are;
  - `lunarDayAttributesFor` gives both reasons it refuses under Bhutan in one place;
  - `TibetanTrigram` says the eight are the I Ching's three-line figures;
  - `ObservanceLevel` says why levels are the config's to declare, and `EXAMPLE_OBSERVANCES` says its tags are authored and unsourced;
  - `monthsInYear` says what it counts at the two edge years.
- The README:
  - shows `rabjungFor`'s English name;
  - says the closed-form year functions are exact to about ±3.75·10¹⁴ years, linking to the guide's table;
  - links the almanac at nyamlen.app and the new issue forms for reporting a wrong date or an API or documentation problem.

### Package metadata

- The package's homepage is [nyamlen.app](https://nyamlen.app).

## 1.0.5 — 2026-11-24

Documentation and package metadata only; no code changed.

- The package description is shortened to 251 characters. The registry keeps only 255, so 1.0.4's description was cut off mid-word; it now names the same things in full.
- The README opens with a one-line summary of each of the three entry points, then a Quick start: the install line, a note that it needs Node 26 or a polyfill, and an example that now shows the weekday's name in Tibetan script beside its phonetics.
- The README no longer says every date it returns can be traced to a source and a range of years, which overstated it for dates no source covers; it says every claim of agreement states the range of years it was checked over.
- The README's "Why you can trust the dates" says which source each entry point rests on.
- The README is shorter: the case for `Temporal.PlainDate`, the Node 24 `--harmony-temporal` and `engines` details, and the edge cases of each error code are in the guide, and the README links to them. The Project identity section is removed.
- The README's comparison table names the traditions `@hnw/date-tibetan` covers, and a note says what Henning's Zhönnu Pal system is.
- The guide's "Handling errors" gains "What each code covers"; its "Displaying Tibetan names" gains a note on shipping a Tibetan font with an application.

## 1.0.4 — 2026-11-23

Package metadata only; no code changed.

- The package description now says it is for JavaScript and names the observances, the lunar mansion and elemental yoga, the names in Tibetan script with phonetics, that dates are checked against independent published calendars, and that it has zero dependencies.
- Removed keywords: `mongolian` and `tsurphu`. Neither calendar is included yet; each keyword returns in the release that exports its calendar.

## 1.0.3 — 2026-11-23

Documentation only; no code changed.

- The README's Provenance section says who built the package and over what period, and how many tests its suite holds.

## 1.0.2 — 2026-11-22

Documentation and package metadata only; no code changed.

- The README says the Phugpa calendar is the basis of the almanacs most Tibetans use, and that the Tsurphu and Mongolian calendars will be exported once their dates have been checked against an almanac of their own.
- The README's Provenance section says how the package was built: with Claude Code, under the maintainer's direction and review.
- The README, the guide and why-trust-these-dates.md no longer describe how the project's own API or documents changed before 1.0.0, which no released version ever exposed.
- New keyword: `lunisolar-calendar`.

## 1.0.1 — 2026-11-22

Documentation only; no code changed.

- The README now says at the top which calendars the package computes, Phugpa (the default) and Bhutanese, and that the Tsurphu and Mongolian calendars are not included.

## 1.0.0 — 2026-11-22

The first release.
Nothing earlier is recorded: the only version before it, 0.0.1, was a placeholder that exported nothing.

What it contains is described in the [README](README.md) and the [guide](docs/guide.md); what its dates are checked against is in [why-trust-these-dates.md](docs/why-trust-these-dates.md).
