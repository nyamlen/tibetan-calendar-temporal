/**
 * An example list of holy days and practice days, showing how to write one, with FPMT's published conventions.
 *
 * @remarks
 * Plain data, like `PHUGPA_A2_ROUNDED`, so an institution that differs spreads it, or writes a layer for
 * `composeObservances`, rather than replacing it. It is an **example** and claims no lineage. The
 * conventions at its top are FPMT's, from its page explaining the dates: "Special days which fall on
 * double days are usually celebrated on the second day, but may be celebrated on the first day if it
 * is more convenient. Special days which fall on missing days are usually celebrated on the
 * preceding day."
 *
 * Every rule that FPMT labels on its calendars was checked against FPMT's own published monthly
 * calendars, day by day, under FPMT's labels. Which years that covers, and how closely the rules
 * agree, is in `docs/why-trust-these-dates.md`. The page is
 * <https://fpmt.org/media/resources/dharma-dates/dates-explained/>.
 *
 * ## Levels
 *
 * Three, named by what a practice requires: `everyone`, `no-empowerment` and `empowerment`. The
 * assignments are authored except where [`docs/observances.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/observances.md) cites a publisher's notice. The
 * engine never acts on a level.
 *
 * ## Tags
 *
 * Six, declared in `tags` in the order the rules first use them: `duchen`, `merit-multiplying`,
 * `anniversary`, `practice`, `from-restricted-practice` and `tsok`. They are authored and unsourced:
 * no publisher found groups its days by these words. The engine never acts on a tag.
 *
 * ## English names
 *
 * The four great days and five of the seven anniversaries carry FPMT's own labels, word for word, each
 * following one year's printing where FPMT's varies. Jetsün Milarepa and Je Gampopa are FPMT's
 * "Milarepa" and "Gampopa" with the teacher's title added. The Heruka, Ḍākinī and Dharma Protector day
 * names are authored, composed from the dedications Cornu's summary of Dudjom Rinpoche gives those
 * days. The others, and the level names and the config's own, are authored too. [`docs/observances.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/observances.md)
 * gives each name's basis.
 *
 * ## Tibetan names
 *
 * Fourteen rules carry one: the four great days, Saga Dawa, sojong, the fire puja and the seven
 * persons of the anniversaries. Each is held, character for character, to
 * `test/fixtures/observance-names.ts`, which `scripts/verify-observance-names.mjs` generates from
 * independent sources. Every other rule is named in English only.
 *
 * ## What is deliberately absent
 *
 * - **Losar.** It is a calendar fact, not a convention — day 1 of month 1, or day 2 where day 1 is
 *   skipped — so it lives in the root export as `losarFor`, alongside the conversions.
 * - **Western-dated birthdays and anniversaries of a centre's own people.** The data is
 *   institution-specific and changes within a decade, so a config carries its own;
 *   `docs/guide.md` shows a worked one.
 * - **Precepts and Naga puja.** FPMT prints them, and no rule for either is known.
 * - **Eclipses**, which a front end dates.
 * - **Karma Rishi.** FPMT prints it as a seven-day period in 2026 only, and no rule for it is known.
 * - **Day qualities and advice codes.** Codes such as `FD-EW`, `GCH` and `NMP` on FPMT's calendars
 *   qualify a day — an elemental favourability, a "no medical procedure" advice — and are not
 *   observances. The elemental ones (`FD-*`, `UD-*`) are computed, on the `./astrology` subpath.
 *
 * ## Sojong and the fire puja
 *
 * **Sojong** (*sojong* གསོ་སྦྱོང་; Sanskrit *poṣadha* पोषध) is a `counted` rule, and each part of it
 * rests on a source: the fortnight lengths on Geshe Gyaltsen's explanation in Ven. Thubten Chöying's
 * notes, the yearly anchor, the Losar exclusion and how a leap month counts on Rabten Choeling's schedule, which states no
 * method and which the rule reproduces in full.
 * It overrides the config's conventions with `doubledDay: "first"` and `skippedDay: "following"`,
 * the pair that reproduces that schedule.
 * FPMT's calendar prints one run of sojongs in 2022 CE a day earlier.
 *
 * The **fire puja** is the `lunarDayPlusWeekdayMod4` formula: Lama Zopa Rinpoche's published rule,
 * applied as he gives it. FPMT's calendar also adjusts it around doubled and skipped days in a way
 * the published advice mentions but doesn't spell out; how often the two differ, and the years measured,
 * are in `docs/why-trust-these-dates.md`.
 *
 * @packageDocumentation
 */

import { deepFreeze } from "../freeze.js";
import type { ObservanceConfig } from "./types.js";

/**
 * An example configuration, with FPMT's doubled-day, skipped-day and leap-month conventions.
 *
 * @remarks
 * **Deeply frozen**, `rules` and each rule object included, so `EXAMPLE_OBSERVANCES.rules.push(mine)`
 * throws instead of adding the rule for every caller in the process. To extend it, spread it:
 * `{ ...EXAMPLE_OBSERVANCES, rules: [...EXAMPLE_OBSERVANCES.rules, mine] }`, or use
 * `composeObservances`.
 *
 * Its levels and tags are authored. The tags in particular are unsourced: no publisher found groups
 * its days by these words, so filter on them as this package's grouping, not a tradition's.
 */
export const EXAMPLE_OBSERVANCES: ObservanceConfig = deepFreeze({
	id: "example",
	englishName: "Example practice calendar",

	/**
	 * FPMT's guidance and its own calendars agree: the 2024 Chokhor Duchen is printed on 10 July,
	 * the second of the doubled pair. Janson's holidays section, following Berzin, says the first
	 * — which is what Kopan Monastery observed, on 9 July. Set `doubledDay: "first"` to follow
	 * that line instead.
	 */
	doubledDay: "second",

	/** The one convention both sources agree on. */
	skippedDay: "preceding",

	/**
	 * Janson says observances are "usually not celebrated in leap months". FPMT does the opposite
	 * in the case there is evidence for: the 2024 Chokhor Duchen is in leap month 6, and the 4th of
	 * the regular month 6 that follows carries nothing.
	 */
	leapMonth: "leap",

	levels: [
		{ id: "everyone", englishName: "For everyone" },
		{ id: "no-empowerment", englishName: "Practitioners, no empowerment needed" },
		{ id: "empowerment", englishName: "Practitioners, empowerment required" },
	],

	tags: [
		"duchen",
		"merit-multiplying",
		"anniversary",
		"practice",
		"from-restricted-practice",
		"tsok",
	],

	rules: [
		// ---- The great holy days, each a fixed Tibetan date ----
		{
			id: "chotrul-duchen",
			englishName: "Day of Miracles",
			tibetanName: {
				tibetan: "ཆོ་འཕྲུལ་དུས་ཆེན",
				wylie: "cho 'phrul dus chen",
				phonetic: "chontrül düchen",
			},
			level: "everyone",
			tags: ["duchen", "merit-multiplying"],
			when: { type: "annual", dates: [{ month: 1, day: 15 }] },
		},
		{
			id: "saga-dawa-duchen",
			englishName: "Lord Buddha's birth, enlightenment and parinirvana",
			tibetanName: {
				tibetan: "ས་ག་ཟླ་བ་དུས་ཆེན",
				wylie: "sa ga zla ba dus chen",
				phonetic: "saga dawa düchen",
			},
			level: "everyone",
			tags: ["duchen", "merit-multiplying"],
			when: { type: "annual", dates: [{ month: 4, day: 15 }] },
		},
		{
			id: "chokhor-duchen",
			englishName: "Lord Buddha's first teaching",
			tibetanName: {
				tibetan: "ཆོས་འཁོར་དུས་ཆེན",
				wylie: "chos 'khor dus chen",
				phonetic: "chönkhor düchen",
			},
			level: "everyone",
			tags: ["duchen", "merit-multiplying"],
			when: { type: "annual", dates: [{ month: 6, day: 4 }] },
		},
		{
			id: "lhabab-duchen",
			englishName: "Lord Buddha's descent from God Realm of Thirty Three",
			tibetanName: {
				tibetan: "ལྷ་བབས་དུས་ཆེན",
				wylie: "lha babs dus chen",
				phonetic: "lhabap düchen",
			},
			level: "everyone",
			tags: ["duchen", "merit-multiplying"],
			when: { type: "annual", dates: [{ month: 9, day: 22 }] },
		},

		// ---- Seven persons, each on one Tibetan date ----
		//
		// Named by FPMT's labels, with the teacher's title added to the two that print none, Jetsün Milarepa and
		// Je Gampopa. The label does not say whether the day is a birth or a passing,
		// and FPMT does not either, so neither does the tag.
		{
			id: "milarepa",
			englishName: "Jetsün Milarepa",
			tibetanName: {
				tibetan: "རྗེ་བཙུན་མི་ལ་རས་པ",
				wylie: "rje btsun mi la ras pa",
				phonetic: "jetsün milarepa",
			},
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 1, day: 14 }] },
		},
		{
			id: "guru-rinpoche",
			englishName: "Guru Rinpoche",
			tibetanName: { tibetan: "གུ་རུ་རིན་པོ་ཆེ", wylie: "gu ru rin po che", phonetic: "guru rinpoché" },
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 5, day: 10 }] },
		},
		{
			id: "gampopa",
			englishName: "Je Gampopa",
			tibetanName: { tibetan: "རྗེ་སྒམ་པོ་པ", wylie: "rje sgam po pa", phonetic: "jé gampopa" },
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 6, day: 15 }] },
		},
		{
			id: "karmapa-16",
			englishName: "Sixteenth Karmapa",
			tibetanName: {
				tibetan: "རྒྱལ་དབང་ཀརྨ་པ་བཅུ་དྲུག་པ",
				wylie: "rgyal dbang karma pa bcu drug pa",
				phonetic: "gyelwang karmapa chudrukpa",
			},
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 9, day: 9 }] },
		},
		{
			id: "tsongkhapa",
			englishName: "Lama Tsong Khapa",
			tibetanName: { tibetan: "རྗེ་ཙོང་ཁ་པ", wylie: "rje tsong kha pa", phonetic: "jé tsongkhapa" },
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 10, day: 25 }] },
		},
		{
			id: "sakya-pandita",
			englishName: "Sakya Pandita",
			tibetanName: { tibetan: "ས་སྐྱ་པཎྜི་ཏ", wylie: "sa skya paN+Di ta", phonetic: "sakya pandita" },
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 11, day: 14 }] },
		},
		{
			id: "dudjom-rinpoche",
			englishName: "Dudjom Rinpoche",
			tibetanName: {
				tibetan: "བདུད་འཇོམས་རིན་པོ་ཆེ",
				wylie: "bdud 'joms rin po che",
				phonetic: "dünjom rinpoché",
			},
			level: "everyone",
			tags: ["anniversary"],
			when: { type: "annual", dates: [{ month: 11, day: 18 }] },
		},

		// ---- A month ----
		{
			id: "saga-dawa-month",
			englishName: "Saga Dawa, Lord Buddha's month",
			tibetanName: { tibetan: "ས་ག་ཟླ་བ", wylie: "sa ga zla ba", phonetic: "saga dawa" },
			level: "everyone",
			tags: ["merit-multiplying"],
			when: { type: "period", first: { month: 4, day: 1 }, last: { month: 4, day: 30 } },
		},

		// ---- Counted and computed schedules ----
		{
			// Fortnight lengths: Geshe Gyaltsen's explanation in Ven. Thubten Chöying's notes. Leap-month
			// parity, anchor, exclusion and the two overrides: Rabten Choeling's schedule, which states no method.
			// FPMT's calendar departs for one run in 2022 CE.
			id: "sojong",
			englishName: "Sojong (vow renewal)",
			tibetanName: { tibetan: "གསོ་སྦྱོང", wylie: "gso sbyong", phonetic: "sojong" },
			level: "no-empowerment",
			tags: ["practice"],
			doubledDay: "first",
			skippedDay: "following",
			when: {
				type: "counted",
				anchor: { month: 1, day: 15 },
				waxingDays: 15,
				waningDays: { oddMonth: 14, evenMonth: 15 },
				exclude: [{ month: 1, day: 1 }],
			},
		},
		{
			// The practice is restricted, which the tag says; many centres let non-initiates take part.
			id: "fire-puja",
			englishName: "Fire puja",
			tibetanName: { tibetan: "སྦྱིན་སྲེག", wylie: "sbyin sreg", phonetic: "jinsek" },
			level: "no-empowerment",
			tags: ["from-restricted-practice", "practice"],
			when: { type: "formula", formula: "lunarDayPlusWeekdayMod4" },
		},

		// ---- The monthly cycle ----
		//
		// Every rule below overrides both day conventions, because FPMT's calendars show the
		// monthly practices behaving differently from the annual ones. Its published guidance —
		// second of a doubled pair, preceding day for a skipped one — governs "special days", and
		// the great days above follow it. The monthly cycle instead tracks the printed numbers: a
		// doubled 8th is labelled on **both** days, and a skipped 25th is simply not observed that
		// month rather than moved to the 24th. Checked against FPMT's calendars (see
		// `docs/why-trust-these-dates.md` for the years); with the annual conventions applied
		// instead, the monthly rules miss occurrences and invent others.
		{
			id: "medicine-buddha",
			englishName: "Medicine Buddha puja",
			level: "no-empowerment",
			tags: ["practice"],
			doubledDay: "both",
			skippedDay: "omit",
			when: { type: "monthly", days: [8, 15] },
		},
		{
			id: "tara",
			englishName: "Tara puja",
			level: "no-empowerment",
			tags: ["practice"],
			doubledDay: "both",
			skippedDay: "omit",
			when: { type: "monthly", days: [8] },
		},
		{
			// FPMT records that tsog is a commitment for those who have taken a Highest Yoga Tantra
			// initiation. The day can be marked by anyone; the tsok within it is for initiates.
			id: "heruka-day",
			englishName: "Heruka Day",
			level: "no-empowerment",
			tags: ["tsok", "practice"],
			doubledDay: "both",
			skippedDay: "omit",
			when: { type: "monthly", days: [10] },
		},
		{
			id: "dakini-day",
			englishName: "Ḍākinī Day",
			level: "no-empowerment",
			tags: ["tsok", "practice"],
			doubledDay: "both",
			skippedDay: "omit",
			when: { type: "monthly", days: [25] },
		},
		{
			id: "dharma-protector-day",
			englishName: "Dharma Protector Day",
			level: "empowerment",
			tags: ["tsok", "practice"],
			doubledDay: "both",
			skippedDay: "omit",
			when: { type: "monthly", days: [29] },
		},
	],
});
