import { describe, expect, it } from "vitest";
import { LOTSAWA_HOLY_DAYS } from "../fixtures/lotsawa-holy-days.js";
import { engineLabelMarks, labelDifferences, unknownLabels } from "../support/label-calendars.js";
import { LOTSAWA, LOTSAWA_CONVENTIONS } from "../support/lotsawa-holy-days.js";

describe("Lotsawa House's labels, 21 February 2023 to 25 February 2028", () => {
	it("holds the labels the generator counted, every one compared", () => {
		expect(LOTSAWA_HOLY_DAYS).toHaveLength(499);
		expect(unknownLabels(LOTSAWA)).toEqual([]);
	});

	it("are the engine's under PHUGPA_A2_ROUNDED, in both directions", () => {
		expect(labelDifferences(LOTSAWA, engineLabelMarks(LOTSAWA, LOTSAWA_CONVENTIONS))).toEqual([]);
	});

	// Pinned counts, so that a change moving fewer marks than before cannot pass.
	it.each([
		["doubledDay", { ...LOTSAWA_CONVENTIONS, doubledDay: "second" }, 18],
		["skippedDay", { ...LOTSAWA_CONVENTIONS, skippedDay: "preceding" }, 20],
	] as const)(
		"differ in a pinned number of marks when %s alone is changed",
		(_name, conventions, count) => {
			expect(labelDifferences(LOTSAWA, engineLabelMarks(LOTSAWA, conventions))).toHaveLength(count);
		},
	);
});
