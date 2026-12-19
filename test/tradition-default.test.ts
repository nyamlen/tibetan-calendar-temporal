import { describe, expect, it } from "vitest";
import * as astrology from "../src/astrology/index.js";
import * as root from "../src/index.js";
import * as observances from "../src/observances/index.js";

// README.md and docs/guide.md say: "Every function that computes a date takes one, as its last
// argument or as `tradition` in its options, and uses `PHUGPA_A2_ROUNDED` when you pass none", and
// "Every function accepts your config in place of a shipped one, the observance functions included."
// Both quantify over the exports, so both are held over every function export of the three barrels:
// an export missing from both tables below fails, so a new one has to be classified.

const { PHUGPA_A2_ROUNDED, BHUTAN_A2_ROUNDED, EXAMPLE_OBSERVANCES } = { ...root, ...observances };
type Tradition = typeof PHUGPA_A2_ROUNDED;

const iso = (s: string) => Temporal.PlainDate.from(s);
const date = { year: 2153, month: 7, day: 11 };
const month = { year: 2153, month: 7 };

// One call per export, the tradition passed as the export takes it; `undefined` means "pass none".
const takesTradition: Record<string, (t: Tradition | undefined) => unknown> = {
	addDays: (t) => root.addDays(date, 3, t),
	addMonths: (t) => root.addMonths(month, 2, t),
	addMonthsToDate: (t) =>
		root.addMonthsToDate(date, 2, t === undefined ? undefined : { tradition: t }),
	datesFor: (t) => root.datesFor(month, t),
	daysBetween: (t) => root.daysBetween(date, { year: 2153, month: 9, day: 1 }, t),
	daysInMonth: (t) => root.daysInMonth(month, t),
	exactRangeFor: (t) => root.exactRangeFor(t),
	hasLeapMonth: (t) => root.hasLeapMonth(2154, t),
	isoFromJulianDay: (t) => root.isoFromJulianDay(2461276, t),
	isoToTibetan: (t) => root.isoToTibetan(iso("2026-08-23"), t),
	leapMonthNumberFor: (t) => root.leapMonthNumberFor(2154, t),
	losarFor: (t) => root.losarFor(2154, t),
	lunationFromMonth: (t) => root.lunationFromMonth(month, t),
	monthFromLunation: (t) => root.monthFromLunation(root.lunationFromMonth(month), t),
	monthNamesFor: (t) => root.monthNamesFor(month, t),
	monthsBetween: (t) => root.monthsBetween(month, { year: 2154, month: 3 }, t),
	monthsFor: (t) => root.monthsFor(2154, t),
	monthsInYear: (t) => root.monthsInYear(2154, t),
	nextFullMoon: (t) => root.nextFullMoon(iso("2026-08-23"), t),
	nextNewMoon: (t) => root.nextNewMoon(iso("2026-08-23"), t),
	resolveDate: (t) => root.resolveDate(date, t),
	resolveMonth: (t) => root.resolveMonth(month, t),
	tibetanDateExists: (t) => root.tibetanDateExists(date, t),
	tibetanToIso: (t) => root.tibetanToIso(date, t),
	weekdayNameFor: (t) => root.weekdayNameFor(root.asTibetanWeekday(3), t),
	getObservances: (t) =>
		observances.getObservances(iso("2027-05-01"), iso("2027-06-30"), EXAMPLE_OBSERVANCES, t),
	nextObservance: (t) =>
		observances.nextObservance(iso("2027-01-01"), "saga-dawa-duchen", EXAMPLE_OBSERVANCES, t),
	observancesOn: (t) => observances.observancesOn(iso("2027-05-20"), EXAMPLE_OBSERVANCES, t),
	attributesFor: (t) => astrology.attributesFor(iso("2026-09-01"), t),
	elementalYogaFor: (t) => astrology.elementalYogaFor(iso("2026-09-01"), t),
	lunarDayAttributesFor: (t) => astrology.lunarDayAttributesFor(date, t),
	lunarMansionFor: (t) => astrology.lunarMansionFor(iso("2026-09-01"), t),
	monthAttributesFor: (t) => astrology.monthAttributesFor(month, t),
};

// Function exports that take no tradition, and why: none of them depends on which version of the
// calendar is meant.
const takesNone: Record<string, string> = {
	SkippedDayError: "an error class",
	asTibetanWeekday: "brands a weekday number",
	formatTibetanDate: "formats fields it is given",
	formatTibetanMonth: "formats fields it is given",
	parseTibetanDate: "parses a string into fields",
	parseTibetanMonth: "parses a string into fields",
	julianDayFromIso: "a Western date's Julian day, the same in every version",
	tibetanWeekday: "a Julian day's weekday number, the same in every version",
	rabjungFor: "the sixty-year cycle, a function of the year number alone",
	yearNameFor: "the year's element and animal, a function of the year number alone",
	composeObservances: "combines two observance configs; computes no date",
	calendarDayAttributesFor: "the calendar day's labels, a function of the Julian day alone",
	elementalYoga: "pairs two elements it is given",
	yearAttributesFor: "the year's five elements, a function of the year number alone",
};

// What a call gave: its value with Temporal objects as strings, or the code it threw. Two configs
// "give the same answer" when these are equal, so a refusal (TCT_ATTRIBUTE_NOT_SOURCED under Bhutan)
// counts as an answer too.
const outcome = (call: () => unknown): string => {
	try {
		return JSON.stringify(call(), (_key, value) =>
			value instanceof Temporal.PlainDate ? value.toString() : value,
		);
	} catch (error) {
		return `throws ${(error as { code?: string }).code}`;
	}
};

describe("which exports take a tradition", () => {
	it("classifies every function export of the three barrels", () => {
		const exported = [root, observances, astrology].flatMap((barrel) =>
			Object.entries(barrel)
				.filter(([, value]) => typeof value === "function")
				.map(([name]) => name),
		);
		const unclassified = exported.filter(
			(name) => !(name in takesTradition) && !(name in takesNone),
		);
		expect(unclassified).toEqual([]);
		const stale = [...Object.keys(takesTradition), ...Object.keys(takesNone)].filter(
			(name) => !exported.includes(name),
		);
		expect(stale).toEqual([]);
	});
});

describe.each(Object.entries(takesTradition))("%s", (_name, call) => {
	it("uses PHUGPA_A2_ROUNDED when given none", () => {
		expect(outcome(() => call(PHUGPA_A2_ROUNDED))).not.toMatch(/^throws/);
		expect(outcome(() => call(undefined))).toBe(outcome(() => call(PHUGPA_A2_ROUNDED)));
	});

	it("accepts a config of your own in place of a shipped one, Bhutan's included", () => {
		for (const shipped of [PHUGPA_A2_ROUNDED, BHUTAN_A2_ROUNDED]) {
			const yours = { ...shipped };
			expect(outcome(() => call(yours))).toBe(outcome(() => call(shipped)));
		}
	});
});
