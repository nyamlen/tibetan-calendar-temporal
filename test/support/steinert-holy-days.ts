import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import { STEINERT_HOLY_DAYS } from "../fixtures/steinert-holy-days.js";
import type { LabelCalendar, LabelConventions } from "./label-calendars.js";

// Shared by test/validation/steinert-holy-days.test.ts, which compares the engine with it, and
// test/why-trust-these-dates.test.ts, which asserts the figures the shipped document quotes from the
// same comparison.
// The practices christian-steinert's Tibetan Buddhist Practice Dates lists from 2024 to 2027, held
// against the engine under PHUGPA_A2_ROUNDED, the config whose day numbers it prints. The
// conventions were read from its dates over this window before its century was compared
// (scripts/evidence/holy-day-agreement/, whose README gives the century's figures); its descriptions
// state the skipped-day rule ("the event done on the previous Tibetan date").

export const STEINERT_CONVENTIONS: LabelConventions = {
	doubledDay: "second",
	skippedDay: "preceding",
	leapMonth: "leap",
};

const annual = (month: number, day: number) =>
	({ when: { type: "annual", dates: [{ month, day }] } }) as const;
const monthly = (...days: number[]) => ({ when: { type: "monthly", days } }) as const;

export const STEINERT: LabelCalendar = {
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
