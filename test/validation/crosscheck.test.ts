import { describe, expect, it } from "vitest";
import { isoToTibetan, tibetanDateExists } from "../../src/computation/conversion.js";
import { PHUGPA_A2_EXACT } from "../../src/traditions/phugpa.js";
import { ESZTHOFF_DATES } from "../fixtures/crosscheck-eszthoff.js";
import { LOTSAWA_DATES } from "../fixtures/crosscheck-lotsawa.js";
import type { CrosscheckRow } from "../fixtures/crosscheck-row.js";
import { STEINERT_DATES } from "../fixtures/crosscheck-steinert.js";
import { computed, mismatchesIn, resolve } from "../support/crosscheck.js";

const iso = (s: string) => Temporal.PlainDate.from(s);

// Tier 2. The Losar table proves the engine agrees with Janson; this proves it agrees with an
// independent implementation of the same tradition, day by day, including everything Losar never
// touches -- doubled days, leap months, and every ordinary day in between.
describe("Lotsawa House Phugpa calculator, 2023-02-21 to 2028-02-25", () => {
	it("agrees on every day", () => {
		expect(mismatchesIn(LOTSAWA_DATES)).toEqual([]);
	});

	// Guards the fixture rather than the engine. If a regeneration silently returns a shorter or
	// blander range, the suite above would still pass while testing much less.
	it("covers the features it is supposed to exercise", () => {
		expect(LOTSAWA_DATES.length).toBe(1831);
		expect(LOTSAWA_DATES.filter((r) => r.isDoubledDay === true).length).toBeGreaterThan(50);
		expect(LOTSAWA_DATES.filter((r) => r.isLeapMonth === true).length).toBeGreaterThan(50);
		expect(new Set(LOTSAWA_DATES.map((r) => r.month)).size).toBe(12);
	});

	// Skipped dates have no row, because they name no calendar day. Their absence is therefore
	// itself an assertion: every gap in the fixture's day numbers must be a date the engine also
	// refuses to resolve.
	it("has a gap exactly where the engine reports a skipped date", () => {
		const wrong: string[] = [];
		for (let i = 1; i < LOTSAWA_DATES.length; i++) {
			const previous = resolve(LOTSAWA_DATES[i - 1] as CrosscheckRow);
			const current = resolve(LOTSAWA_DATES[i] as CrosscheckRow);
			if (current.month !== previous.month) continue;
			if (current.isLeapMonth !== previous.isLeapMonth) continue;
			for (let missing = previous.day + 1; missing < current.day; missing++) {
				const input = {
					year: isoToTibetan(iso(current.iso)).year,
					month: current.month,
					day: missing,
					isLeapMonth: current.isLeapMonth,
				};
				if (tibetanDateExists(input)) {
					wrong.push(`${current.iso}: ${current.month}/${missing} absent upstream but resolves`);
				}
			}
		}
		expect(wrong).toEqual([]);
	});

	// The negative control for the a2 decision. Henning's value must disagree with this source
	// somewhere in range -- specifically at 2025-11-19 -- or the fixture is not discriminating and
	// the agreement above proves less than it appears to.
	it("disagrees with Henning's a2 exactly where Janson says it should", () => {
		const disagreements = LOTSAWA_DATES.filter((row) => {
			const t = isoToTibetan(iso(row.iso), PHUGPA_A2_EXACT);
			return t.day !== row.day || t.isDoubledDay !== row.isDoubledDay;
		}).map((row) => row.iso);

		expect(disagreements).toContain("2025-11-19");
	});
});

// A third implementation, independent of both the engine and Lotsawa House.
describe("eszthoff/tibetan-date-calculator, 2023-2027", () => {
	it("agrees on every day", () => {
		expect(mismatchesIn(ESZTHOFF_DATES)).toEqual([]);
	});

	it("covers the features it is supposed to exercise", () => {
		expect(ESZTHOFF_DATES.length).toBe(1826);
		expect(ESZTHOFF_DATES.filter((r) => r.isDoubledDay === true).length).toBeGreaterThan(50);
		expect(ESZTHOFF_DATES.filter((r) => r.isLeapMonth === true).length).toBeGreaterThan(50);
	});
});

// christian-steinert agrees with the engine and with Lotsawa House on the a2 fork, but uses a
// different rule for which number a skipped date consumes. The disagreements are catalogued
// rather than asserted away -- see docs/development/testing.md, "Where christian-steinert differs".
describe("christian-steinert, 2024-2027", () => {
	const mismatches = mismatchesIn(STEINERT_DATES);

	it("christian-steinert differs on exactly 23 days, each one higher, each at a skipped date, Lotsawa siding with the engine", () => {
		expect(STEINERT_DATES).toHaveLength(1461);
		expect(mismatches).toHaveLength(23);
		const lotsawa = new Map(LOTSAWA_DATES.map((row) => [row.iso, row]));
		const unexpected = mismatches.flatMap(({ expected, actual }) => {
			const problems: string[] = [];
			if (expected.day !== actual.day + 1) problems.push("Steinert is not exactly one higher");
			// The engine skips the number Steinert gives this day.
			const date = isoToTibetan(iso(actual.iso));
			const steinertNumber = {
				year: date.year,
				month: date.month,
				isLeapMonth: date.isLeapMonth,
				day: actual.day + 1,
			};
			if (tibetanDateExists(steinertNumber))
				problems.push("Steinert's number is not skipped by the engine");
			const witness = lotsawa.get(actual.iso);
			if (witness === undefined) problems.push("Lotsawa House has no row");
			else if (JSON.stringify(resolve(witness)) !== JSON.stringify(actual))
				problems.push("Lotsawa House differs from the engine");
			return problems.map((problem) => `${actual.iso}: ${problem}`);
		});
		expect(unexpected).toEqual([]);
	});

	it("differs only in the day number, never the month or the leap-month flag", () => {
		const structural = mismatches.filter(
			({ expected, actual }) =>
				actual.month !== expected.month || actual.isLeapMonth !== expected.isLeapMonth,
		);
		expect(structural).toEqual([]);
	});

	it("differs only by one, and only adjacent to a skipped or doubled date", () => {
		const unexpected = mismatches.filter(
			({ expected, actual }) => Math.abs(actual.day - expected.day) !== 1,
		);
		expect(unexpected).toEqual([]);
	});

	// Only 2025-11-19 of Janson's three falls inside this fixture's range. The other two are
	// covered against the default config in test/computation/conversion.test.ts.
	it("agrees on the a2 divergence date in range", () => {
		const row = STEINERT_DATES.find((r) => r.iso === "2025-11-19") as CrosscheckRow;
		expect(computed(row)).toEqual(resolve(row));
	});
});
