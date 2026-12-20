import { describe, expect, it } from "vitest";
import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import { STEINERT_HOLY_DAYS } from "../fixtures/steinert-holy-days.js";
import {
	engineLabelMarks,
	type LabelCalendar,
	type LabelConventions,
	labelDifferences,
	unknownLabels,
} from "../support/label-calendars.js";

// The practices christian-steinert's Tibetan Buddhist Practice Dates lists from 2024 to 2027, held
// against the engine under PHUGPA_A2_ROUNDED, the config whose day numbers it prints. The
// conventions were read from its dates over this window before its century was compared
// (scripts/evidence/holy-day-agreement/, whose README gives the century's figures); its descriptions
// state the skipped-day rule ("the event done on the previous Tibetan date").

const CONVENTIONS: LabelConventions = {
	doubledDay: "second",
	skippedDay: "preceding",
	leapMonth: "leap",
};

const annual = (month: number, day: number) =>
	({ when: { type: "annual", dates: [{ month, day }] } }) as const;
const monthly = (...days: number[]) => ({ when: { type: "monthly", days } }) as const;

const STEINERT: LabelCalendar = {
	name: "Steinert",
	// Its two special Tsogs, of 11/25 and 12/10, take the place of that day's Tsog.
	rows: STEINERT_HOLY_DAYS.map(({ iso, name }) => ({
		iso,
		label: name.startsWith("Tsog (Special") ? "Tsog" : name,
	})),
	from: "2024-01-01",
	to: "2027-12-31",
	rules: {
		"Tibetan New Year": annual(1, 1),
		"Day of Miracles": annual(1, 15),
		"Buddha's Birth, Enlightenment and Paranirvana": annual(4, 15),
		"Guru Rinpoche Universal Prayer Day": annual(5, 15),
		"Buddha's first teaching": annual(6, 4),
		"Buddha's descent from Tushita": annual(9, 22),
		"Je Tsongkhapa Day": annual(10, 25),
		Tara: monthly(8),
		"Medicine Buddha": monthly(8, 15),
		Tsog: monthly(10, 25),
		"Full Moon": monthly(15),
		"Protector Puja": monthly(29),
		"New Moon": monthly(30),
		// Days 8, 15 and 30, the fifteen days of Chötrul, and two of the great days.
		Precepts: [
			monthly(8, 15, 30),
			{
				when: {
					type: "annual",
					dates: [
						...Array.from({ length: 15 }, (_, i) => ({ month: 1, day: i + 1 })),
						{ month: 6, day: 4 },
						{ month: 9, day: 22 },
					],
				},
			},
		],
	},
	ignored: { "Dalai Lama Birthday": "a Western date, 6 July" },
	tradition: PHUGPA_A2_ROUNDED,
};

describe("christian-steinert's practices, 2024 to 2027", () => {
	it("holds the practices the generator counted, every label compared or ignored", () => {
		expect(STEINERT_HOLY_DAYS).toHaveLength(635);
		expect(unknownLabels(STEINERT)).toEqual([]);
	});

	it("are the engine's under PHUGPA_A2_ROUNDED, in both directions, but on three days it numbers otherwise", () => {
		// On each, Steinert skips another day number than the engine (three of the 23 days of
		// test/validation/crosscheck.test.ts) and puts the practices by its own numbering, one day
		// before the engine's.
		expect(labelDifferences(STEINERT, engineLabelMarks(STEINERT, CONVENTIONS))).toEqual([
			// Steinert skips 15 and numbers 18 September 2024 day 16, where the engine numbers it 15
			// and skips 16, so Steinert's 15 goes to the day before, 17 September.
			"Steinert 2024-09-17 Full Moon",
			"Steinert 2024-09-17 Medicine Buddha",
			"Steinert 2024-09-17 Precepts",
			// Steinert numbers 26 February 2025 day 28 and skips 29; the engine skips 30.
			"Steinert 2025-02-26 Protector Puja",
			// Steinert numbers 12 and 13 November 2027 both 14 and skips 15; the engine skips 16.
			"Steinert 2027-11-13 Full Moon",
			"Steinert 2027-11-13 Medicine Buddha",
			"Steinert 2027-11-13 Precepts",
			"engine 2024-09-18 Full Moon",
			"engine 2024-09-18 Medicine Buddha",
			"engine 2024-09-18 Precepts",
			"engine 2025-02-27 Protector Puja",
			"engine 2027-11-14 Full Moon",
			"engine 2027-11-14 Medicine Buddha",
			"engine 2027-11-14 Precepts",
		]);
	});

	// Pinned counts, not a bare "more than fourteen": a change that moved fewer marks than before
	// would still pass an inequality.
	it.each([
		["doubledDay", { ...CONVENTIONS, doubledDay: "first" }, 36],
		["skippedDay", { ...CONVENTIONS, skippedDay: "following" }, 43],
		["leapMonth", { ...CONVENTIONS, leapMonth: "regular" }, 18],
	] as const)(
		"differ in a pinned number of marks when %s alone is changed",
		(_name, conventions, count) => {
			expect(labelDifferences(STEINERT, engineLabelMarks(STEINERT, conventions))).toHaveLength(
				count,
			);
		},
	);
});
