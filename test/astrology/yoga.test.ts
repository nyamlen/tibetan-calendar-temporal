import { describe, expect, it } from "vitest";
import { MANSION_ELEMENTS, mansionElement } from "../../src/astrology/mansion-elements.js";
import { MANSION_COUNT, mansionNumber } from "../../src/astrology/mansions.js";
import { ELEMENTAL_YOGAS, elementalYoga } from "../../src/astrology/yoga.js";
import { trueMonthCount } from "../../src/computation/calendar.js";
import { isoToTibetan } from "../../src/computation/conversion.js";
import { yearFromRoyalEra } from "../../src/computation/epoch.js";
import { scalingFor } from "../../src/computation/scaling.js";
import { weekdayNameFor } from "../../src/cycles.js";
import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import type { TibetanWeekdayElement } from "../../src/types.js";
import { YOGA_AUSPICIOUSNESS, YOGA_NAMES } from "../fixtures/yoga-names.js";
import { thrownBy } from "../support/thrown.js";

/**
 * The ten pairings, and the one structural property that matters: the pair is **unordered**.
 *
 * Janson says so outright — "the order of these two elements does not matter and the combination is
 * regarded as an unordered pair" — so symmetry is his definition rather than a convenience, and a
 * lookup keyed on the arrival order would silently produce twenty yogas where there are ten.
 */

const ELEMENTS: readonly TibetanWeekdayElement[] = ["earth", "water", "fire", "wind"];

const scaled = scalingFor(PHUGPA_A2_ROUNDED);

const iso = (s: string) => Temporal.PlainDate.from(s);

describe("the ten yogas", () => {
	it("are exactly ten, which is what an unordered pair of four elements gives", () => {
		// 4 matched + 6 mixed. Eleven would mean a duplicate; nine, a missing row.
		expect(ELEMENTAL_YOGAS).toHaveLength(10);
	});

	it("cover every pairing of the four elements exactly once", () => {
		const covered = new Set<string>();
		for (const first of ELEMENTS) {
			for (const second of ELEMENTS) covered.add(elementalYoga(first, second).sanskritName.iast);
		}
		expect(covered.size).toBe(10);
		expect([...covered].sort()).toEqual(ELEMENTAL_YOGAS.map((y) => y.sanskritName.iast).sort());
	});

	it("are symmetric in their arguments", () => {
		const bad: string[] = [];
		for (const first of ELEMENTS) {
			for (const second of ELEMENTS) {
				const forward = elementalYoga(first, second);
				const backward = elementalYoga(second, first);
				if (forward !== backward) bad.push(`${first}+${second} ≠ ${second}+${first}`);
			}
		}
		expect(bad).toEqual([]);
	});

	it("return one object per yoga, so two days sharing one are comparable by identity", () => {
		// The pair is printed as Henning prints it rather than re-sorted, so what makes two days
		// comparable is object identity, not a canonical tuple. Asserted because the alternative — a
		// fresh object per call — would pass every other test here and quietly break `===`.
		expect(elementalYoga("fire", "water")).toBe(elementalYoga("water", "fire"));
		expect(elementalYoga("fire", "water").elements).toEqual(["fire", "water"]);
	});

	// Part B of the tradition-parameter plan, 2026-09-24: it had no guard, trusting TypeScript's
	// closed union, so from JavaScript a misspelt element reached `assertInternal` and was reported as
	// the engine's bug — `TCT_INTERNAL`, "please report this" — and a Symbol escaped uncoded.
	it.each([
		["a misspelt element first", () => elementalYoga("fyre" as never, "water")],
		["a misspelt element second", () => elementalYoga("fire", "Water" as never)],
		["an absent second element", () => (elementalYoga as (a: unknown) => unknown)("fire")],
	])("refuses %s as the caller's error, not the engine's", (_, call) => {
		expect(thrownBy(call)?.code).toBe("TCT_INVALID_ARGUMENT");
	});

	it("hold six of the ten favorable, which is FPMT's division", () => {
		// Janson ranks none of them and Henning's page carries the names rather than the judgement, so
		// this binary is FPMT's claim. `test/validation/fpmt-observances.test.ts` checks it day by day
		// against their printed prefixes. The tshig mdzod chen mo's grading is a separate field, below.
		expect(ELEMENTAL_YOGAS.filter((yoga) => yoga.favorable)).toHaveLength(6);
		expect(
			ELEMENTAL_YOGAS.filter((yoga) => !yoga.favorable).map((yoga) => yoga.sanskritName.iast),
		).toEqual(["alābha", "pratikūla", "dahana", "maraṇa"]);
	});

	it("hold every matched pair favorable and no mixed pair involving fire and water", () => {
		// Structural, from the table's own shape: the four same-element yogas are all favorable, and
		// fire+water is the one the sources call death.
		const matched = ELEMENTAL_YOGAS.filter((yoga) => yoga.elements[0] === yoga.elements[1]);
		expect(matched).toHaveLength(4);
		expect(matched.every((yoga) => yoga.favorable)).toBe(true);
		expect(elementalYoga("fire", "water").englishName).toBe("death");
	});

	it("carry a name in all three columns for every row", () => {
		const bad = ELEMENTAL_YOGAS.filter(
			(yoga) => !yoga.sanskritName.iast || !yoga.tibetanName.wylie || !yoga.englishName,
		).map((yoga) => yoga.elements.join("+"));
		expect(bad).toEqual([]);
	});

	it("prints the English key first, then the names, on every row", () => {
		// Key-first is a surface-wide rule (docs/decisions/2026-09-13-names-keyed-by-language.md): an
		// English word printed after two name blocks reads as describing the second of them. Property
		// order is what a console or JSON.stringify shows, so it is pinned rather than left to chance.
		const orders = new Set(ELEMENTAL_YOGAS.map((yoga) => Object.keys(yoga).join(",")));
		expect([...orders]).toEqual([
			"englishName,tibetanName,sanskritName,elements,favorable,auspiciousness",
		]);
	});

	it("is frozen, like every other shipped table here", () => {
		expect(Object.isFrozen(ELEMENTAL_YOGAS)).toBe(true);
		expect(Object.isFrozen(ELEMENTAL_YOGAS[0])).toBe(true);
		expect(Object.isFrozen(ELEMENTAL_YOGAS[0]?.elements)).toBe(true);
	});
});

describe("auspiciousness, the tshig mdzod chen mo's grading", () => {
	const groupOf = (yoga: (typeof ELEMENTAL_YOGAS)[number]) => yoga.auspiciousness.englishName;

	it("puts each yoga in the group list order gives it", () => {
		// Pinned as values, per yoga. The grouping is an inference from the dictionary's list order, so
		// the assignment is the claim; a test comparing only against the fixture would pass if both were
		// regenerated from a different reading.
		expect(
			Object.fromEntries(ELEMENTAL_YOGAS.map((yoga) => [yoga.englishName, groupOf(yoga)])),
		).toEqual({
			accomplishment: "good",
			nectar: "good",
			increase: "good",
			excellence: "restorative",
			youth: "restorative",
			powerful: "restorative",
			deficiency: "bad",
			opposition: "bad",
			burning: "bad",
			death: "worst",
		});
	});

	it("never diverges from FPMT's favorable: good and restorative are exactly the favorable six", () => {
		// Two independent claims — FPMT's day-quality prefix and a Tibetan dictionary's grading — that
		// are held to be one judgement. Neither is computed from the other, so a disagreement surfaces
		// here instead of being reconciled.
		const diverging = ELEMENTAL_YOGAS.filter(
			(yoga) => yoga.favorable !== (groupOf(yoga) === "good" || groupOf(yoga) === "restorative"),
		).map((yoga) => yoga.englishName);
		expect(diverging).toEqual([]);
	});

	it("shares one frozen object per group", () => {
		const good = elementalYoga("earth", "earth").auspiciousness;
		expect(elementalYoga("water", "water").auspiciousness).toBe(good);
		expect(new Set(ELEMENTAL_YOGAS.map((yoga) => yoga.auspiciousness)).size).toBe(4);
		expect(Object.isFrozen(good)).toBe(true);
		expect(Object.isFrozen(good.tibetanName)).toBe(true);
		expect(Object.keys(good)).toEqual(["englishName", "tibetanName"]);
	});

	it("carries the verified group names, in the dictionary's group sizes", () => {
		const shipped = [...new Set(ELEMENTAL_YOGAS.map((yoga) => yoga.auspiciousness))];
		expect(
			YOGA_AUSPICIOUSNESS.map((row) => ({
				englishName: row.englishName,
				tibetanName: { tibetan: row.tibetan, wylie: row.wylie, phonetic: row.phonetic },
			})),
		).toEqual(
			["good", "restorative", "bad", "worst"].map((name) =>
				shipped.find((a) => a.englishName === name),
			),
		);
		expect(YOGA_AUSPICIOUSNESS.map((row) => row.members)).toEqual(
			["good", "restorative", "bad", "worst"].map(
				(name) => ELEMENTAL_YOGAS.filter((yoga) => groupOf(yoga) === name).length,
			),
		);
	});

	it("marks how far each English name is from the Tibetan, and that membership is inferred", () => {
		expect(YOGA_AUSPICIOUSNESS.every((row) => row.groupedByOrder)).toBe(true);
		expect(YOGA_AUSPICIOUSNESS.map((row) => [row.englishName, row.englishTier])).toEqual([
			["good", "printed"],
			["restorative", "composed"],
			["bad", "printed"],
			["worst", "through-sanskrit"],
		]);
		expect(YOGA_AUSPICIOUSNESS.map((row) => row.alternative?.englishName ?? null)).toEqual([
			null,
			"healing",
			null,
			"very bad",
		]);
	});
});

describe("a yoga from a mansion number", () => {
	it("answers for every one of the 27 mansions", () => {
		const bad: string[] = [];
		for (let index = 0; index < MANSION_COUNT; index++) {
			const yoga = elementalYoga("fire", mansionElement(index));
			if (!yoga.sanskritName.iast) bad.push(`mansion ${index}`);
			if (!yoga.elements.includes(mansionElement(index))) bad.push(`mansion ${index}: element`);
		}
		expect(bad).toEqual([]);
	});

	it("uses the Indian four and never a Chinese element", () => {
		// `wood` and `iron` are year elements and cannot appear here. A table accidentally typed
		// against `TibetanElement` would pass a typecheck and fail this.
		expect(new Set(MANSION_ELEMENTS)).toEqual(new Set(["earth", "water", "fire", "wind"]));
	});
});

describe("the two halves of a doubled day", () => {
	/**
	 * The bug A2 named, and the one a test checking only that a value came back cannot see.
	 *
	 * A doubled date is two calendar days sharing one Tibetan `(month, day)`. Their Julian days
	 * differ by one, so the **weekday element differs, and the yoga can** (it does on the pair below) — and
	 * `mansionNumber` cannot tell them apart from the Tibetan date alone, which is why it takes
	 * `firstOfDoubledPair`. Computing the yoga from the date fields gives both days one answer, and
	 * it is wrong for the first.
	 */
	it("get different yogas on 2024-05-15/16, where equality is the bug", () => {
		// 2024-05-15 and 2024-05-16 are both Tibetan month 4 day 8; the first carries isLeapDay.
		const first = isoToTibetan(iso("2024-05-15"), PHUGPA_A2_ROUNDED);
		const second = isoToTibetan(iso("2024-05-16"), PHUGPA_A2_ROUNDED);
		expect(first.day).toBe(second.day);
		expect(first.month).toBe(second.month);
		expect(first.isDoubledDay).toBe(true);
		expect(first.isLeapDay).toBe(true);
		expect(second.isLeapDay).toBe(false);

		const yogaOf = (date: typeof first) => {
			const monthCount = trueMonthCount(
				PHUGPA_A2_ROUNDED,
				yearFromRoyalEra(date.year),
				date.month,
				date.isLeapMonth,
			);
			const weekday = weekdayNameFor(date.tibetanWeekday, PHUGPA_A2_ROUNDED).element;
			return elementalYoga(
				weekday,
				mansionElement(mansionNumber(scaled, date.day, monthCount, date.isLeapDay)),
			);
		};

		// The weekday element alone already differs, since the Julian days are consecutive.
		expect(weekdayNameFor(first.tibetanWeekday, PHUGPA_A2_ROUNDED).element).not.toBe(
			weekdayNameFor(second.tibetanWeekday, PHUGPA_A2_ROUNDED).element,
		);
		expect(yogaOf(first).sanskritName.iast).not.toBe(yogaOf(second).sanskritName.iast);
	});
});

describe("the yoga names match the verified fixture", () => {
	// `scripts/verify-month-and-yoga-names.mjs` needs the network and two converters outside the repo,
	// so it runs before a release. This is what stops a hand-edit to the table between runs, on the
	// pattern `test/names.test.ts` set for the name vocabulary.
	it("has one fixture row per shipped yoga, and no other", () => {
		expect(YOGA_NAMES.map((row) => row.elements.join("+")).sort()).toEqual(
			ELEMENTAL_YOGAS.map((yoga) => yoga.elements.join("+")).sort(),
		);
	});

	it.each(YOGA_NAMES)("$wylie carries the verified Tibetan and Sanskrit", (row) => {
		const yoga = ELEMENTAL_YOGAS.find((y) => y.elements.join("+") === row.elements.join("+"));
		expect(yoga?.tibetanName).toEqual({
			tibetan: row.tibetan,
			wylie: row.wylie,
			phonetic: row.phonetic,
		});
		expect(yoga?.sanskritName).toEqual({ iast: row.iast, devanagari: row.devanagari });
		expect(yoga?.englishName).toBe(row.englishName);
		expect(yoga?.auspiciousness.englishName).toBe(row.auspiciousness);
	});

	it("has every element pair stated by the tshig mdzod chen mo as well as Henning", () => {
		// The pairs rested on Henning alone, whom Janson cites. The verifier refuses to write unless the
		// dictionary's enumeration states the same pair for every yoga; this pins that it did.
		expect(
			YOGA_NAMES.filter((row) => !row.elementsAttestedIn.includes("tshig mdzod chen mo")),
		).toEqual([]);
	});

	it("has a word-for-word dictionary source for every English name, two replacing Henning's", () => {
		// Pinned as values: a regenerated fixture that dropped a replacement would still pass the
		// per-row comparison above, and so would one that quietly reinstated Henning's word.
		expect(YOGA_NAMES.filter((row) => row.englishSource === null)).toEqual([]);
		expect(
			YOGA_NAMES.filter((row) => row.englishReplaces !== null).map((row) => [
				row.englishReplaces,
				row.englishName,
				row.englishSource.dictionary,
				row.englishSource.page,
			]),
		).toEqual([
			["progress", "increase", "Jäschke 1881", 357],
			["discord", "opposition", "Monier-Williams 1899", 661],
		]);
		expect(elementalYoga("fire", "fire").englishName).toBe("increase");
		expect(elementalYoga("water", "wind").englishName).toBe("opposition");
	});

	it("ships the two corrected spellings, not Henning's", () => {
		// Pinned as values: a test asserting only that the fixture and the table agree would still pass
		// if both were regenerated from an uncorrected source.
		expect(elementalYoga("earth", "wind").tibetanName.wylie).toBe("mi 'phrod");
		expect(elementalYoga("earth", "wind").tibetanName.tibetan).toBe("མི་འཕྲོད");
		expect(elementalYoga("earth", "fire").tibetanName.wylie).toBe("bsreg pa");
		expect(YOGA_NAMES.flatMap((row) => row.correctedFrom ?? [])).toEqual(["mi phrod", "sreg pa"]);
	});
});
