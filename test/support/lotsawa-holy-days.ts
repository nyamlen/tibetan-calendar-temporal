import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import { LOTSAWA_HOLY_DAYS } from "../fixtures/lotsawa-holy-days.js";
import type { LabelCalendar, LabelConventions } from "./label-calendars.js";

// Shared by test/validation/lotsawa-holy-days.test.ts, which compares the engine with it, and
// test/why-trust-these-dates.test.ts, which asserts the figures the shipped document quotes from the
// same comparison.
// The labels the Lotsawa House Phugpa calculator prints from 21 February 2023 to 25 February 2028,
// held against the engine under PHUGPA_A2_ROUNDED, the config whose day numbers it prints. The
// conventions were read from its dates over this window before its century was compared
// (scripts/evidence/holy-day-agreement/, whose README gives the century's figures). It marks a label
// moved off a skipped date "(carried over)"; the test compares the label without the mark.

export const LOTSAWA_CONVENTIONS: LabelConventions = {
	doubledDay: "first",
	skippedDay: "following",
	// Its only yearly label is Losar, which it prints in both months of a doubled first month
	// (docs/sources/calendar-findings.md, "Lotsawa House prints Losar in both months when the first
	// month is doubled"). No first month is doubled in this window, so no
	// case here can tell this value from another, and the test does not flip it.
	leapMonth: "both",
};

const monthly = (...days: number[]) => ({ when: { type: "monthly", days } }) as const;
// On a skipped 30 it prints no new moon (calendar-findings.md, "Lotsawa House prints no new moon
// when day 30 is skipped").
const newMoon = { ...monthly(30), skippedDay: "omit" } as const;

export const LOTSAWA: LabelCalendar = {
	name: "Lotsawa",
	rows: LOTSAWA_HOLY_DAYS.map(({ iso, label }) => ({
		iso,
		label: label.replace(/ \(carried over\)$/, ""),
	})),
	from: "2023-02-21",
	to: "2028-02-25",
	rules: {
		Losar: { when: { type: "annual", dates: [{ month: 1, day: 1 }] } },
		"Medicine Buddha & Tara Day": monthly(8),
		"Guru Rinpoche Day": monthly(10),
		"Amitabha Buddha Day": monthly(15),
		"Full Moon": monthly(15),
		"Dakini Day": monthly(25),
		"Dharmapala Day": monthly(29),
		"Shakyamuni Buddha Day": newMoon,
		"New Moon": newMoon,
	},
	ignored: {},
	tradition: PHUGPA_A2_ROUNDED,
};
