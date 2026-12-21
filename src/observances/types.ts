/**
 * The shapes of the observance layer: {@link ObservanceRule}, the {@link ObservanceConfig} that
 * collects them, and the {@link Observance} a query returns.
 *
 * @remarks
 * ## Why this is a separate entry point
 *
 * Everything under `computation/` makes a **falsifiable** claim. A constant checks against
 * Janson's paper; a date checks against an almanac; a disagreement is a bug in one of the two.
 *
 * Nothing here does. Which days an institution observes, which half of a doubled day it keeps,
 * and whether it observes at all in a leap month are **conventions**, and the published sources
 * differ about them. Janson's holidays section, following Berzin, says an observance falling on
 * a doubled date is kept on the first of the pair — while noting he had not checked that against
 * published calendars. FPMT says the second, and its own calendars place the 2024 Chokhor Duchen
 * there, on 10 July. Kopan Monastery observed the same Chokhor Duchen on the 9th.
 *
 * That is not a defect in the sources. It is what a convention looks like. So this layer holds
 * conventions as **injected data, cited in its docblocks and docs**, never as logic, and ships
 * behind its own subpath so that a consumer wanting only date conversion never inherits anyone's.
 *
 * @packageDocumentation
 */

import type { TibetanDate, TibetanName } from "../types.js";

/**
 * Which calendar day carries an observance whose date is doubled.
 *
 * @remarks
 * A doubled date is one number shared by two consecutive calendar days, the first of which
 * almanacs mark "Extra". Both are the same Tibetan date, so this is not a question the arithmetic
 * can answer, and the institutions differ in practice.
 *
 * - `"first"` — the leap day. Janson's holidays section, citing Berzin. Kopan Monastery observed
 *   the 2024 Chokhor Duchen this way, on 9 July.
 * - `"second"` — the ordinary day. FPMT's published guidance, and what its own calendars print;
 *   the Liberation Prison Project calendar observed the same 2024 Chokhor Duchen on 10 July.
 * - `"both"` — emit an {@link Observance} for each. The honest option for a display that does not
 *   want to choose on the reader's behalf, and the one that reproduces FPMT's "July 9 or July 10".
 */
export type DoubledDayChoice = "first" | "second" | "both";

/**
 * What happens when an observance's date is skipped that month.
 *
 * @remarks
 * A skipped date is a number no calendar day carries. The two published sources agree here, which
 * they do not on doubled days: both Janson's holidays section and FPMT's guidance say the
 * observance moves to the **preceding** day.
 *
 * - `"preceding"` — the day before the missing number. Principled as well as sourced: the skipped
 *   number's lunar day begins and ends inside the calendar day numbered one lower, so that day
 *   does carry it astronomically even though it is not named for it.
 * - `"following"` — the day after the one carrying the number below the missing one, so a skipped 30
 *   rolls into the next month's first day, and a skipped day followed by a doubled one lands on the
 *   first half of the doubled day. Not sourced by either publication above: it is the choice for a
 *   tradition that moves a skipped observance later.
 * - `"omit"` — no {@link Observance} at all. Correct for a caller who wants only exact matches,
 *   but it makes an annual observance vanish from a year, which neither source above does.
 */
export type SkippedDayChoice = "preceding" | "following" | "omit";

/**
 * Which of two months sharing a number carries an observance, in a year that has a leap month.
 *
 * @remarks
 * Janson's holidays section says observances are "usually not celebrated in leap months", with
 * the New Year the stated exception. FPMT's calendars do the opposite for the case this
 * repository has evidence for: the 2024 Chokhor Duchen is printed in leap month 6, and the 4th of
 * the regular month 6 that follows carries no observance at all.
 *
 * Hence a setting rather than a rule. `"regular"` follows Janson, `"leap"` follows FPMT, and
 * `"both"` observes in each.
 *
 * **For a `period` the setting chooses which twin each endpoint's month means, and the span runs
 * between them.** It is not "in each twin" as it is for an `annual` date: under `"both"` the span
 * starts on the earlier twin and ends on the later, so it covers every day between, and under
 * `"leap"` or `"regular"` the two endpoints can name different months. Measured for `PHUGPA_A2_ROUNDED` in
 * Tibetan 2143 (2016 CE), which has leap month 4: a period from 4/1 to 4/30 covers 29 days under
 * `"regular"` (the regular month 4 only), 30 under `"leap"` (the leap month 4 only) and 59 under
 * `"both"`; a period from 4/28 to 5/5 covers 8 days under `"regular"` and 37 under both `"leap"`
 * and `"both"`, because under `"leap"` it starts on leap 4/28 (`2016-06-03`) and must cross all of
 * regular month 4 to reach 5/5. So a part-month span in a year with a twin is a question to answer
 * deliberately; a whole-month span, such as Saga Dawa, is what the three values say they are.
 */
export type LeapMonthChoice = "regular" | "leap" | "both";

/**
 * The named rule a `formula` form tests every calendar day against.
 *
 * @remarks
 * - `"lunarDayPlusWeekdayMod4"` — holds when the Tibetan day number plus the weekday's number
 *   (Sunday 0) leaves 1 or 2 when divided by four.
 *
 * **This union is open to additions.** Further formulas may be added in a minor release, so a
 * consumer switching on one handles an unknown value with a `default` branch.
 */
export type FormulaName = "lunarDayPlusWeekdayMod4";

/**
 * A Tibetan month and day, the date an annual observance is fixed to.
 *
 * @remarks
 * `month` is the month's number, 1-12; whether a leap month of that number carries the observance
 * is the {@link ObservanceConfig.leapMonth} convention's question, never a field here. A date
 * entry with any other key — `isLeapMonth` above all — is refused rather than read as the month
 * alone.
 */
export type TibetanMonthDay = { readonly month: number; readonly day: number };

/**
 * When an observance falls, as one of a small set of forms discriminated by `type`.
 *
 * @remarks
 * - `"monthly"` — on each of the listed day numbers, every month. A leap month's pair both carry
 *   it, because the leap-month convention is about observances that have one occurrence a year.
 * - `"annual"` — on each of the listed Tibetan month-and-day dates, once a year.
 * - `"western"` — on a Gregorian month and day, once a year: FPMT prints H.H. the Dalai Lama's
 *   birthday on 6 July, which is not a Tibetan calendar fact. A 29 February occurs in leap years only and is
 *   not moved in the others. It reads no per-rule setting, and its results are always `"exact"`.
 *
 * - `"period"` — on every calendar day whose Tibetan date lies from `first` to `last` inclusive, in
 *   month order within one Tibetan year: a stretch such as the whole of Saga Dawa. It is a
 *   **membership test** and not two resolved endpoints, so a doubled number inside the span
 *   contributes both its days and a skipped number contributes none, and neither `doubledDay` nor
 *   `skippedDay` is read. A skipped number named as an endpoint still bounds the span. The only
 *   per-rule setting is `leapMonth`, which chooses which twin each endpoint's month means in a year
 *   with two months of that number; under `"both"` `first` takes the earlier twin and `last` the
 *   later, so the span covers both. **The span runs between its endpoints**, so with a twin it can
 *   cover days whose numbers lie outside `first` to `last`: under `PHUGPA_A2_ROUNDED` in Tibetan 2143 (2016 CE,
 *   leap month 4) a period from 4/1 to 4/30 is 29 days under `"regular"`, 30 under `"leap"` and 59
 *   under `"both"`, and one from 4/28 to 5/5 is 8, 37 and 37 days. See {@link LeapMonthChoice}. A
 *   span may not cross the new year. Its results are `"inPeriod"`, one per calendar day, each
 *   carrying {@link Observance.period}.
 *
 * - `"formula"` — on every calendar day for which the named {@link FormulaName} holds. Each calendar
 *   day is tested, not each day number: the two halves of a doubled date differ in weekday and may
 *   differ in result, and a skipped number is never seen. It reads no per-rule setting, and its
 *   results are always `"exact"`.
 *
 * - `"counted"` — on a schedule counted from an annual anchor, the shape of the sojong (vow renewal)
 *   calendar. Each Tibetan year `anchor` resolves as an `annual` date does, under the rule's
 *   `doubledDay`, `skippedDay` and `leapMonth`, and that calendar day is an occurrence. From each
 *   anchor the count alternates a **waning** step and a **waxing** step: a waning step is
 *   `waningDays.oddMonth` or `.evenMonth` days by the parity of the Tibetan month containing the
 *   occurrence it starts from, a leap month taking its own number's parity; a waxing step is always
 *   `waxingDays`. Each landing is an occurrence. The count stops at the last landing eight or more
 *   days before the next year's anchor, which replaces whatever the count would have put near it.
 *   Each `exclude` entry resolves to a calendar day under the same three settings as the anchor, and
 *   a **counted** occurrence on that day is dropped, the count going on from it; an anchor is never
 *   dropped. Every step is 13-16 days, a fortnight's, and is checked. Results are `"counted"`,
 *   except an anchor, which keeps its own resolution (`"exact"`, `"firstOfDoubled"`, ...). A result
 *   carries no interval: a consumer recovers a 14-day fortnight from the previous occurrence.
 *   **Each part of the sojong rule rests on a source.** The fortnight lengths, 15 days waxing, 14 waning
 *   in an odd month and 15 in an even one, are Geshe Gyaltsen's explanation in Ven. Thubten Chöying's notes.
 *   How a leap month counts (by its own number's parity), the yearly anchor, 1/15, and `exclude` 1/1 (no sojong on Losar), with `leapMonth: "leap"`,
 *   `doubledDay: "first"` and `skippedDay: "following"`, are read from Rabten Choeling's schedule,
 *   which states no method and which the rule reproduces in full.
 *   FPMT's calendar prints one run of sojongs in 2022 a day earlier, which this form does not express.
 *   How far the rule agrees with Rabten's calendar, and the years measured, are
 *   in `docs/why-trust-these-dates.md`. **`skippedDay: "omit"`
 *   is refused**, set on the rule or inherited from the config: an omitted anchor leaves that year
 *   with no anchor and the schedule undefined, so a query's answer would depend on where its range
 *   starts.
 *
 * `annual` and `western` take a year window, `fromYear` and `untilYear` (both inclusive; absent
 * means unbounded), and `ageFromYear`. **Each counts its own form's calendar**: on `annual` a
 * Tibetan year, numbered as {@link TibetanDate.year} is (2153 is the year that begins on
 * `2026-02-18` CE); on `western` a Western year. On `annual` the year tested is that of the date the
 * occurrence **stands for**, the Tibetan year whose 1/1 or 12/30 (or any other date) it is, and not
 * that of the day it lands on, so a `skippedDay` shift over the new year does not move it between
 * years. A Tibetan month-12 date can fall in January: `2026-01-31` is Tibetan 2152, so
 * `untilYear: 2152` keeps it and `untilYear: 2151` does not, whatever its Western year. A 1/1 whose
 * day is skipped under `"preceding"` lands on the last day of the year before and still counts as
 * the new year's, in the window and in `age`; a 12/30 skipped under `"following"` lands on the next
 * year's first day and still counts as the old year's.
 *
 * **This union is open to additions.** Further forms may be added in a minor release, so a
 * consumer switching on `type` handles an unknown value with a `default` branch.
 */
export type ObservanceWhen =
	| {
			readonly type: "monthly";
			readonly days: readonly number[];
	  }
	| {
			readonly type: "annual";
			readonly dates: readonly TibetanMonthDay[];
			/** First Tibetan year (inclusive) the observance is kept, numbered as `TibetanDate.year`. */
			readonly fromYear?: number;
			/** Last Tibetan year (inclusive) the observance is kept, numbered as `TibetanDate.year`. */
			readonly untilYear?: number;
			/** The Tibetan year counted as age 0; see {@link Observance.age}. */
			readonly ageFromYear?: number;
	  }
	| {
			readonly type: "period";
			/** The span's first Tibetan month and day. */
			readonly first: TibetanMonthDay;
			/** The span's last Tibetan month and day: not before `first`, in the same Tibetan year. */
			readonly last: TibetanMonthDay;
	  }
	| {
			readonly type: "western";
			/** Gregorian month, 1-12. */
			readonly month: number;
			/** Day of that month; 29 February is accepted and occurs in leap years only. */
			readonly day: number;
			/** First Western year (inclusive) the observance is kept. */
			readonly fromYear?: number;
			/** Last Western year (inclusive) the observance is kept. */
			readonly untilYear?: number;
			/** The Western year counted as age 0; see {@link Observance.age}. */
			readonly ageFromYear?: number;
	  }
	| {
			readonly type: "formula";
			/** The formula tested against each calendar day. */
			readonly formula: FormulaName;
	  }
	| {
			readonly type: "counted";
			/** The Tibetan date each year's count starts from, resolved as an `annual` date is. */
			readonly anchor: TibetanMonthDay;
			/** Days of every waxing step, 13-16. */
			readonly waxingDays: number;
			/** Days of a waning step by the parity of the month it starts in, each 13-16. */
			readonly waningDays: { readonly oddMonth: number; readonly evenMonth: number };
			/**
			 * Dates whose resolved calendar day drops a counted occurrence. The anchor is never dropped.
			 */
			readonly exclude?: readonly TibetanMonthDay[];
	  };

/**
 * A named grouping of rules, declared once on the config and named by each rule's
 * {@link ObservanceRule.level}.
 *
 * @remarks
 * The engine never acts on a level. It is a label a consumer filters or groups by, declared so that
 * a rule naming one that does not exist is an error rather than a silent typo.
 *
 * Who may keep a practice is a claim about initiation, and it differs between traditions and
 * institutions, so the levels are the config's to declare and the package builds in no scale.
 */
export interface ObservanceLevel {
	/** Identifier a rule names in {@link ObservanceRule.level}. Unique within a config. */
	readonly id: string;

	/** English name. */
	readonly englishName: string;

	/** The Tibetan name, where there is one. */
	readonly tibetanName?: TibetanName;
}

/** One observance: what it is called and when it falls. */
export interface ObservanceRule {
	/** Stable identifier, e.g. `"chokhor-duchen"`. Unique within a config. */
	readonly id: string;

	/** English name. */
	readonly englishName: string;

	/** The Tibetan name, where there is one. */
	readonly tibetanName?: TibetanName;

	/** The id of one of the config's {@link ObservanceConfig.levels}. */
	readonly level?: string;

	/**
	 * Labels for a consumer to filter on, distinct and non-empty, each declared in the config's
	 * {@link ObservanceConfig.tags}. The engine never acts on one.
	 *
	 * @remarks
	 * An array of strings, never one delimited string: there is no delimiter, so a tag may contain a
	 * comma, and a single string such as `"tsok"` in place of `["tsok"]` is refused, because a JSON
	 * config written with one would otherwise be read as a list of its characters.
	 */
	readonly tags?: readonly string[];

	/** When the observance falls. */
	readonly when: ObservanceWhen;

	/** Overrides the config's {@link ObservanceConfig.doubledDay} for this rule alone. */
	readonly doubledDay?: DoubledDayChoice;

	/** Overrides the config's {@link ObservanceConfig.skippedDay} for this rule alone. */
	readonly skippedDay?: SkippedDayChoice;

	/** Overrides the config's {@link ObservanceConfig.leapMonth} for this rule alone. */
	readonly leapMonth?: LeapMonthChoice;
}

/**
 * The days a centre marks, as a named set of rules, with the conventions for a date that is doubled,
 * skipped or in a leap month.
 *
 * @remarks
 * Plain data, like `PHUGPA_A2_ROUNDED`, so an institution that differs spreads one rather than subclassing:
 *
 * ```ts
 * const kopan = { ...EXAMPLE_OBSERVANCES, id: "kopan", doubledDay: "first" as const };
 * ```
 *
 * It is a required argument of every query: no config is the default, because which days a
 * practice keeps is a convention and the package does not choose one for a caller.
 *
 * **An object carrying a key this type does not have is refused**, naming the key, so a config
 * written for an earlier shape fails rather than being half-read.
 */
export interface ObservanceConfig {
	/** Stable identifier, e.g. `"example"`. */
	readonly id: string;

	/** English name. */
	readonly englishName: string;

	/** The Tibetan name, where there is one. */
	readonly tibetanName?: TibetanName;

	/** Default for rules that do not set {@link ObservanceRule.doubledDay}. */
	readonly doubledDay: DoubledDayChoice;

	/** Default for rules that do not set {@link ObservanceRule.skippedDay}. */
	readonly skippedDay: SkippedDayChoice;

	/** Default for rules that do not set {@link ObservanceRule.leapMonth}. */
	readonly leapMonth: LeapMonthChoice;

	/** The levels rules may name. A rule naming a level not declared here is refused. */
	readonly levels?: readonly ObservanceLevel[];

	/**
	 * The tags rules may carry, distinct and non-empty. A rule carrying a tag not declared here is
	 * refused, as one naming an undeclared level is; a declared tag no rule carries is allowed.
	 *
	 * @remarks
	 * The list a front end offers as filters, so it need not gather them from the rules.
	 */
	readonly tags?: readonly string[];

	/**
	 * The rules. Their order is the order of results within one day: the first rule listed comes
	 * first. Across days, results are in date order.
	 */
	readonly rules: readonly ObservanceRule[];
}

/**
 * The differences between one {@link ObservanceConfig} and another, to be combined with
 * {@link composeObservances}.
 *
 * @remarks
 * Plain JSON-able data: a centre that differs from a base configuration writes only what differs.
 * `id`, `englishName` and `tibetanName` name the **result**, and are never read from the base. Every
 * other field is optional, and absent means no change.
 *
 * - `remove`: ids of base rules to drop.
 * - `replace`: rules that take the place, at the same position, of the base rule with the same id.
 * - `add`: rules appended after the base's.
 * - `removeLevels`: ids of base levels to drop. A rule that still names one is refused.
 * - `replaceLevels`: levels that take the place, at the same position, of the base level with the
 *   same id. Rules naming that id are unaffected.
 * - `addLevels`: levels appended after the base's remaining ones, in the order given.
 * - `removeTags`: base tags to drop. A rule that still carries one is refused.
 * - `addTags`: tags appended after the base's remaining ones, in the order given. A tag the base
 *   already declares, or one named twice, is a no-op, so a layer may pass every tag its rules carry.
 * - `conventions`: entries `{ id, doubledDay?, skippedDay?, leapMonth? }`, each changing those
 *   conventions on the base rule with that id, in place; the rule's other fields are the base's.
 *   This is how to change a rule that carries its own value, which the defaults below do not reach.
 * - `doubledDay`, `skippedDay`, `leapMonth`: the result's defaults in place of the base's.
 *
 * **The keys are exactly these**, and any other is refused, naming it.
 */
export interface ObservanceLayer {
	/** Stable identifier of the composed config. */
	readonly id: string;

	/** English name of the composed config. */
	readonly englishName: string;

	/** The Tibetan name of the composed config, where there is one. */
	readonly tibetanName?: TibetanName;

	/** Ids of base rules to drop. */
	readonly remove?: readonly string[];

	/** Rules replacing the base rules that share their ids, in place. */
	readonly replace?: readonly ObservanceRule[];

	/** Rules appended after the base's, in the order given. */
	readonly add?: readonly ObservanceRule[];

	/** Ids of base levels to drop. */
	readonly removeLevels?: readonly string[];

	/** Levels replacing the base levels that share their ids, in place. */
	readonly replaceLevels?: readonly ObservanceLevel[];

	/** Levels appended after the base's remaining ones, in the order given. */
	readonly addLevels?: readonly ObservanceLevel[];

	/** Base tags to drop. A rule that still carries one is refused. */
	readonly removeTags?: readonly string[];

	/**
	 * Tags appended after the base's remaining ones, in the order given; one already declared, or
	 * named twice, is a no-op. A rule the layer adds or replaces may carry only a declared tag.
	 */
	readonly addTags?: readonly string[];

	/**
	 * Changes to the conventions of base rules, in place, each entry naming a base rule by `id` and
	 * giving at least one of `doubledDay`, `skippedDay` and `leapMonth`. Fields an entry does not give
	 * keep the base rule's values. Any other key, an entry giving none of the three, an id the base
	 * does not have, and an id also in `remove`, `replace` or `add` are refused.
	 */
	readonly conventions?: readonly Pick<
		ObservanceRule,
		"id" | "doubledDay" | "skippedDay" | "leapMonth"
	>[];

	/** Replaces the base's {@link ObservanceConfig.doubledDay}. */
	readonly doubledDay?: DoubledDayChoice;

	/** Replaces the base's {@link ObservanceConfig.skippedDay}. */
	readonly skippedDay?: SkippedDayChoice;

	/** Replaces the base's {@link ObservanceConfig.leapMonth}. */
	readonly leapMonth?: LeapMonthChoice;
}

/**
 * How an observance came to land on the day it did.
 *
 * @remarks
 * Reported so a consumer can show the almanac-style footnote rather than presenting a moved date
 * as if it were exact. `"dayBeforeSkipped"` and `"dayAfterSkipped"` in particular are worth
 * surfacing: the observance is a day away from its nominal date, and a practitioner will want to
 * know why.
 *
 * **This union is open to additions.** Further values may be added in a minor release, so a consumer
 * switching on a resolution, or keying a table of labels on one, handles an unknown value with a
 * `default` branch or a fallback entry.
 */
export type ObservanceResolution =
	| "exact"
	| "dayBeforeSkipped"
	| "dayAfterSkipped"
	| "firstOfDoubled"
	| "secondOfDoubled"
	| "inPeriod"
	| "counted";

/** One occurrence of one rule on one calendar day. */
export interface Observance {
	/** The day it falls on. Always a real calendar day. */
	readonly date: TibetanDate;

	/**
	 * The rule that produced it.
	 *
	 * @remarks
	 * The engine's own copy of the config's rule, made when the config was first validated: deeply
	 * frozen, and never the object the caller passed, so mutating the config afterwards changes
	 * neither this nor any later answer.
	 */
	readonly rule: ObservanceRule;

	/** How it landed here. */
	readonly resolution: ObservanceResolution;

	/**
	 * Years since the rule's `ageFromYear`: the occurrence's year minus it, in the form's own
	 * calendar — Tibetan years on `annual`, Western on `western`. On `annual` that is the year the
	 * occurrence stands for, not the year of the day it landed on if `skippedDay` moved it over the
	 * new year. Absent when the rule names no `ageFromYear`, and absent rather than negative before
	 * it.
	 */
	readonly age?: number;

	/**
	 * For a `"period"` rule, the first and last calendar days of the whole span this day belongs to.
	 *
	 * @remarks
	 * Calendar days, so they can differ from the rule's `first` and `last` numbers when those are
	 * skipped or doubled. They describe the span as a whole, not the part inside the query's range, so
	 * a query that cuts into a span still reports where it begins and ends. Absent on every other form.
	 */
	readonly period?: { readonly first: TibetanDate; readonly last: TibetanDate };
}
