/**
 * Defines the numbers of the Phugpa (*phug-lugs*) calendar, from Janson's astronomical-functions section (§7)
 * with epoch E806.
 *
 * @remarks
 * Phugpa was introduced in 1447 CE and is, Janson writes, the most widespread version of the Tibetan calendar —
 * the one followed by H.H. the Dalai Lama. Dates computed for years before 1447 are a back-projection:
 * the earlier versions of the calendar, such as the original Kālacakra Tantra (*karaṇa*) one, used
 * different constants.
 *
 * @packageDocumentation
 */

// Every constant below is quoted from Janson's LaTeX source, never from PDF-extracted text.

import { deepFreeze } from "../freeze.js";
import type { TraditionConfig } from "./types.js";

// The engine reads a private frozen copy it takes on first use, so a consumer's own config mutated
// after that changes nothing the engine sees; freezing is what protects this shared singleton, whose
// mutation every later spread would pick up.
/**
 * The Phugpa calendar, with the rounded value of `a₂`.
 * Phugpa, as against the Tsurphu, Bhutanese and Mongolian versions, is the most widespread version of the Tibetan calendar,
 * and the one H.H. the Dalai Lama follows.
 * Its starting point is Janson's epoch E806.
 *
 * @remarks
 * Janson gives constants for three interchangeable epochs — E806, E1927 and E1987 — which all
 * produce the same calendar. E806 is used here because it makes the true month count `n`
 * non-negative for every date after 806 CE; see {@link TraditionConfig.epochYear}.
 *
 * It is checked day by day against four independent sources; `docs/why-trust-these-dates.md` states over which
 * years. It uses the rounded `a₂ = 1/28`, as the Men-Tsee-Khang almanac does; {@link PHUGPA_A2_EXACT}
 * uses the exact value, and gives the day numbers of the Drukpa Lunar Calendar app and of Rabten
 * Choeling's website calendar.
 *
 * **Deeply frozen**, correction tables included. This is the object the docs point a reader at for
 * `{ ...PHUGPA_A2_ROUNDED, … }`, so a mutation of it would be inherited by every later spread.
 *
 * @example
 * ```ts
 * import { PHUGPA_A2_ROUNDED } from "tibetan-calendar-temporal";
 * isoToTibetan(Temporal.PlainDate.from("2027-01-15"), PHUGPA_A2_ROUNDED);
 * ```
 */
export const PHUGPA_A2_ROUNDED: TraditionConfig = deepFreeze({
	id: "phugpa-a2-rounded",
	name: "Phugpa (rounded a₂)",

	epochYear: 806,
	epochMonth: 3,

	/**
	 * β* = 61 at E806. Janson gives 55 for E1927 and 0 for E1987; all three describe the same
	 * calendar because the month count differs correspondingly.
	 */
	intercalationIndexAtEpoch: 61,

	/**
	 * A month number has a leap month when its intercalation index is 48 or 49 — Janson's Phugpa
	 * leap-month rule, and the value from which the `+17` of the rounding rule is derived
	 * (`65 − 48`).
	 *
	 * Not shared with the other versions: Tsurphu uses 0, the Mongolian 46, the Bhutanese 57.
	 */
	leapIndexThreshold: 48,

	/**
	 * A leap month precedes the regular month sharing its number — the Indian convention, shared
	 * with Tsurphu and the Mongolian version.
	 *
	 * Stated rather than assumed: Bhutan does the opposite, and this is a choice Phugpa makes rather
	 * than the only possibility.
	 */
	leapMonthPosition: "before",

	meanDate: {
		/** m₁ = 29;31,50,0,480 ⟨60,60,6,707⟩ ≈ 29.530587 days, the mean lunar month. */
		perMonth: { num: 167_025, den: 5656 },
		/** m₂ = m₁ / 30, so mean date is linear in the lunar day count with no jump at months. */
		perDay: { num: 11_135, den: 11_312 },
		/**
		 * m₀ = 0;50,44,2,38 ⟨60,60,6,707⟩ + 2015501.
		 *
		 * The integer 2,015,501 is Janson's addition, not traditional: it shifts the result from
		 * a day-of-week reckoning to a Julian day number. It is congruent to −2 modulo 7, which
		 * is what keeps the weekday formula `(JD + 2) mod 7` correct.
		 */
		atEpoch: { num: 2_015_501 * 5656 + 4783, den: 5656 },
	},

	meanSun: {
		/** s₁ = 65/804 = 65/(12·67) circles per month. */
		perMonth: { num: 65, den: 804 },
		/** s₂ = s₁ / 30. */
		perDay: { num: 13, den: 4824 },
		/** s₀ = 24,57,5,2,16 ⟨27,60,60,6,67⟩. */
		atEpoch: { num: 743, den: 804 },
	},

	lunarAnomaly: {
		/** a₁ = 2,1 ⟨28,126⟩. */
		perMonth: { num: 253, den: 3528 },
		/**
		 * a₂ = 1,0 ⟨28,126⟩ = 1/28.
		 *
		 * @defaultValue `1/28`, the value the Men-Tsee-Khang almanac uses.
		 *
		 * This is a **known fork in the tradition**. Henning instead uses the mathematically more
		 * natural `(1 + a₁)/30 = 3781/105840`, proposed by Minling Lochen Dharmashri
		 * (1654–1717 CE), and his computed calendars follow it. The two differ on roughly one day
		 * in 4,100 days — Janson counts 9 divergences in 1900–1999 CE and 8 in 2000–2099 CE, though
		 * 16 in the single 65-year cycle 1027–1091 CE, so the rate is not uniform.
		 *
		 * Janson gives 10 February 2001, 10 May 2006 and 19 November 2025 as divergence dates.
		 * Because published validation sources straddle this fork, changing
		 * this value will make a handful of fixtures fail in a way that looks like an arithmetic
		 * bug and is not.
		 */
		perDay: { num: 1, den: 28 },
		/** a₀ = 3,97 ⟨28,126⟩. */
		atEpoch: { num: 475, den: 3528 },
	},

	/** moon_tab(0…7). Increments are at most 5, which bounds the correction at 25/60 days. */
	moonTab: [0, 5, 10, 15, 19, 22, 24, 25],

	/** sun_tab(0…3). Increments are at most 6, bounding the correction at 11/60 days. */
	sunTab: [0, 6, 10, 11],

	/**
	 * The month-animal rules Janson's astrological appendix states for this version.
	 *
	 * @remarks
	 * `weekdayOffset` and `nineNumbers` are deliberately **not** spelled out: both defaults are
	 * Phugpa's, and explicit defaults would be noise asserting nothing in the config the docs point at
	 * for `{ ...PHUGPA_A2_ROUNDED, … }`. The unnumbered months are a sourced fact rather than a gap — Janson:
	 * "only Tsurphu calendars give one of the 9 numbers to each month".
	 */
	naming: { monthAnimals: { tigerMonth: 11, elementRule: "son-of-year" } },
});

/**
 * Phugpa with the more precise value for one number of the moon's motion:
 * how far it moves each lunar day through its cycle of speeding up and slowing down (`a₂`).
 * Use it to match the Drukpa Lunar Calendar app, Rabten Choeling's calendar or Henning's own calendars.
 * The Men-Tsee-Khang almanac uses the rounded value, which is {@link PHUGPA_A2_ROUNDED}.
 *
 * @remarks
 * Identical to {@link PHUGPA_A2_ROUNDED} except for the lunar anomaly's increment per lunar day, which uses the
 * exact `(1 + a₁)/30 = 3781/105840` rather than the rounded `1/28`. The exact value was proposed by
 * Minling Lochen Dharmashri སྨིན་གླིང་ལོ་ཆེན་དྷརྨ་ཤྲཱི (1654–1717 CE); Edward Henning uses it in his
 * computed calendars.
 *
 * **Which of the two to use depends on the calendar you want to match**, and both are in use:
 *
 * - {@link PHUGPA_A2_ROUNDED} uses the rounded value, as the Men-Tsee-Khang almanac does.
 * - This uses the exact value, as Henning does. On every day compared, it gives the day numbers of the
 *   Drukpa Lunar Calendar app and of Rabten Choeling's calendar.
 *
 * To find out which of the two another calendar follows, look up the divergence dates below in it.
 * If you do not know which you want, keep the default. The two configs give the same date on every day from
 * 1 January 2026 to 5 November 2045, so between those days the choice makes no difference.
 *
 * Janson's estimate of the difference is one day in 4,100. His computer search found 9
 * divergences in 1900–1999 CE and 8 in 2000–2099 CE, though 16 in the single 65-year cycle
 * 1027–1091 CE, so the rate is not uniform. He gives 10 February 2001, 10 May 2006 and
 * 19 November 2025 as divergence dates.
 *
 * What it is checked against, with the windows in
 * [`docs/development/testing.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/development/testing.md):
 *
 * - **The Drukpa Lunar Calendar app**: every month number and day number of chosen whole months, which
 *   `docs/why-trust-these-dates.md` names. In all three doubled months checked, the app puts a plus sign on the
 *   second month, where {@link TibetanDate.isLeapMonth} marks the first.
 * - **Rabten Choeling's calendar**: its sojong days, in a committed suite; its day numbers were compared
 *   once, as [the sources record](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/validation-sources.md)
 *   says. It labels the second of two months with one number "leap", where
 *   {@link TibetanDate.isLeapMonth} marks the first.
 * - **Janson's divergence dates**, which are reproduced, but come from the same paper the
 *   arithmetic does, so they are not external.
 * - **Two negative controls**: Lotsawa House's calculator and FPMT's calendar give the day numbers of
 *   {@link PHUGPA_A2_ROUNDED} on the divergence dates they cover, and the suites assert that this config
 *   differs from them there.
 *
 * @see `docs/how-it-is-calculated.md` for what `a₂` is and why a difference of one part in 105,840
 * moves a date at all.
 */
export const PHUGPA_A2_EXACT: TraditionConfig = deepFreeze({
	...PHUGPA_A2_ROUNDED,
	id: "phugpa-a2-exact",
	name: "Phugpa (exact a₂)",
	lunarAnomaly: { ...PHUGPA_A2_ROUNDED.lunarAnomaly, perDay: { num: 3781, den: 105_840 } },
});
