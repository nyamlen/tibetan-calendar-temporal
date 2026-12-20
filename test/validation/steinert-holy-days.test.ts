import { describe, expect, it } from "vitest";
import { STEINERT_HOLY_DAYS } from "../fixtures/steinert-holy-days.js";
import { engineLabelMarks, labelDifferences, unknownLabels } from "../support/label-calendars.js";
import { STEINERT, STEINERT_CONVENTIONS } from "../support/steinert-holy-days.js";

describe("christian-steinert's practices, 2024 to 2027", () => {
	it("holds the practices the generator counted, every label compared or ignored", () => {
		expect(STEINERT_HOLY_DAYS).toHaveLength(635);
		expect(unknownLabels(STEINERT)).toEqual([]);
	});

	it("are the engine's under PHUGPA_A2_ROUNDED, in both directions, but on three days it numbers otherwise", () => {
		// On each, Steinert skips another day number than the engine (three of the 23 days of
		// test/validation/crosscheck.test.ts) and puts the practices by its own numbering, one day
		// before the engine's.
		expect(labelDifferences(STEINERT, engineLabelMarks(STEINERT, STEINERT_CONVENTIONS))).toEqual([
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
		["doubledDay", { ...STEINERT_CONVENTIONS, doubledDay: "first" }, 36],
		["skippedDay", { ...STEINERT_CONVENTIONS, skippedDay: "following" }, 43],
		["leapMonth", { ...STEINERT_CONVENTIONS, leapMonth: "regular" }, 18],
	] as const)(
		"differ in a pinned number of marks when %s alone is changed",
		(_name, conventions, count) => {
			expect(labelDifferences(STEINERT, engineLabelMarks(STEINERT, conventions))).toHaveLength(
				count,
			);
		},
	);
});
