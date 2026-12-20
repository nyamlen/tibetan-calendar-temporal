import { describe, expect, it } from "vitest";
import { RABTEN_HOLY_DAYS, RABTEN_YEARLY_DATES } from "../fixtures/rabten-holy-days.js";
import {
	RABTEN_CONVENTIONS,
	rabtenDifferences,
	rabtenEngineMarks,
} from "../support/rabten-holy-days.js";

// The holy days, Guru Puja days and moons Rabten Choeling's calendar prints, 2000 to 2100, held
// against the engine under the conventions read from Rabten's dates (test/support/rabten-holy-days.ts).
// Rabten states no rule, so this shows the engine can express Rabten's days, not that the
// conventions are the tradition's. PHUGPA_A2_EXACT is the config whose day numbers Rabten prints;
// the PHUGPA_A2_ROUNDED comparison (two more new moons differ) stays in
// scripts/evidence/rabten-holy-days/compare.mjs.

const CENTURY_TIMEOUT = 120_000;

describe("Rabten Choeling's holy days, Guru Puja days and moons, 2000 to 2100", () => {
	it("holds the marks the generator counted", () => {
		const yearly = RABTEN_HOLY_DAYS.filter((r) => Object.hasOwn(RABTEN_YEARLY_DATES, r.mark));
		expect(yearly).toHaveLength(1310);
		expect(RABTEN_HOLY_DAYS.length - yearly.length).toBe(6246);
	});

	it(
		"are the engine's under PHUGPA_A2_EXACT, in both directions, but for four known marks",
		() => {
			expect(rabtenDifferences(rabtenEngineMarks(RABTEN_CONVENTIONS))).toEqual([
				// Losar 2084: the first month 1 of that year has no day 1, so the engine keeps Losar on
				// its day 2; Rabten prints it on day 1 of the second month 1, after its own Chötrul Düchen.
				"Rabten 2084-03-07 Losar",
				// Day 30 is skipped and day 29 doubled; Rabten prints no new moon that month.
				"engine 2066-10-18 new moon",
				"engine 2084-02-07 Losar",
				// 6 of month 11 is skipped that year; Rabten prints no Sangpo Chu Tsom.
				"engine 2087-12-31 Sangpo Chu Tsom",
			]);
		},
		CENTURY_TIMEOUT,
	);

	it.each([
		["doubledDay", { ...RABTEN_CONVENTIONS, doubledDay: "second" }],
		["skippedDay", { ...RABTEN_CONVENTIONS, skippedDay: "preceding" }],
		["leapMonth", { ...RABTEN_CONVENTIONS, leapMonth: "regular" }],
	] as const)(
		"differ from Rabten's by more than the four known marks when %s alone is changed",
		(_name, conventions) => {
			expect(rabtenDifferences(rabtenEngineMarks(conventions)).length).toBeGreaterThan(4);
		},
		CENTURY_TIMEOUT,
	);
});
