import { describe, expect, it } from "vitest";
import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import { LOTSAWA_HOLY_DAYS } from "../fixtures/lotsawa-holy-days.js";
import {
	engineLabelMarks,
	type LabelCalendar,
	type LabelConventions,
	labelDifferences,
	unknownLabels,
} from "../support/label-calendars.js";

// The labels the Lotsawa House Phugpa calculator prints from 21 February 2023 to 25 February 2028,
// held against the engine under PHUGPA_A2_ROUNDED, the config whose day numbers it prints. The
// conventions were read from its dates over this window before its century was compared
// (scripts/evidence/holy-day-agreement/, whose README gives the century's figures). It marks a label
// moved off a skipped date "(carried over)"; the test compares the label without the mark.

const CONVENTIONS: LabelConventions = {
	doubledDay: "first",
	skippedDay: "following",
	// Its only yearly label is Losar, which it prints in both months of a doubled first month
	// (docs/sources/calendar-findings.md, entry 1). No first month is doubled in this window, so no
	// case here can tell this value from another, and the test does not flip it.
	leapMonth: "both",
};

const monthly = (...days: number[]) => ({ when: { type: "monthly", days } }) as const;
// On a skipped 30 it prints no new moon (calendar-findings.md, entry 6).
const newMoon = { ...monthly(30), skippedDay: "omit" } as const;

const LOTSAWA: LabelCalendar = {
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

describe("Lotsawa House's labels, 21 February 2023 to 25 February 2028", () => {
	it("holds the labels the generator counted, every one compared", () => {
		expect(LOTSAWA_HOLY_DAYS).toHaveLength(499);
		expect(unknownLabels(LOTSAWA)).toEqual([]);
	});

	it("are the engine's under PHUGPA_A2_ROUNDED, in both directions", () => {
		expect(labelDifferences(LOTSAWA, engineLabelMarks(LOTSAWA, CONVENTIONS))).toEqual([]);
	});

	// Pinned counts, so that a change moving fewer marks than before cannot pass.
	it.each([
		["doubledDay", { ...CONVENTIONS, doubledDay: "second" }, 18],
		["skippedDay", { ...CONVENTIONS, skippedDay: "preceding" }, 20],
	] as const)(
		"differ in a pinned number of marks when %s alone is changed",
		(_name, conventions, count) => {
			expect(labelDifferences(LOTSAWA, engineLabelMarks(LOTSAWA, conventions))).toHaveLength(count);
		},
	);
});
