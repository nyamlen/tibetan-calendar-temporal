import { describe, expect, it } from "vitest";
import * as astrologyApi from "../src/astrology/index.js";
import {
	attributesFor,
	calendarDayAttributesFor,
	ELEMENTAL_YOGAS,
	elementalYoga,
	elementalYogaFor,
	LUNAR_MANSIONS,
	lunarDayAttributesFor,
	lunarMansionFor,
	monthAttributesFor,
	yearAttributesFor,
} from "../src/astrology/index.js";
import * as rootApi from "../src/index.js";
import {
	addDays,
	addMonths,
	addMonthsToDate,
	asTibetanWeekday,
	BHUTAN_A2_EXACT,
	BHUTAN_A2_ROUNDED,
	datesFor,
	daysBetween,
	daysInMonth,
	exactRangeFor,
	formatTibetanDate,
	formatTibetanMonth,
	hasLeapMonth,
	isoFromJulianDay,
	isoToTibetan,
	julianDayFromIso,
	leapMonthNumberFor,
	losarFor,
	lunationFromMonth,
	monthFromLunation,
	monthNamesFor,
	monthsBetween,
	monthsFor,
	monthsInYear,
	nextFullMoon,
	nextNewMoon,
	PHUGPA_A2_EXACT,
	PHUGPA_A2_ROUNDED,
	parseTibetanDate,
	parseTibetanMonth,
	rabjungFor,
	resolveDate,
	resolveMonth,
	SkippedDayError,
	type TibetanWeekday,
	tibetanDateExists,
	tibetanToIso,
	tibetanWeekday,
	weekdayNameFor,
	yearNameFor,
} from "../src/index.js";
import * as observancesApi from "../src/observances/index.js";
import {
	composeObservances,
	EXAMPLE_OBSERVANCES,
	getObservances,
	nextObservance,
	type ObservanceConfig,
	observancesOn,
} from "../src/observances/index.js";
import { temporalTypeNameOf } from "../src/temporal-kind.js";
import { thrownBy } from "./support/thrown.js";

// The rule this suite holds: every object a function returns, and every object reachable from it,
// is frozen and typed `readonly`; only the array a function itself returns is fresh and the caller's
// to sort or splice; a `Temporal` object is left as Temporal makes it; the exported constants are
// deeply frozen. It checks both halves: freezing at runtime, by walking real results, and `readonly`
// at typecheck, by the type assertion on every row.

// ---- The compile-time half -------------------------------------------------------------------

// What a type looks like with every field `readonly`, all the way down. It stops at a `Temporal`
// date (immutable by design) and at the branded weekday number, and it distributes over a union,
// so `Observance | null` and an optional field's `| undefined` keep their arms.
type DeepReadonly<T> = 0 extends 1 & T
	? never
	: unknown extends T
		? never
		: T extends Temporal.PlainDate | TibetanWeekday
			? T
			: T extends (...args: never) => unknown
				? T
				: T extends object
					? { readonly [K in keyof T]: DeepReadonly<T[K]> }
					: T;

// A function's own array is the caller's, so only its elements must be readonly.
type ReadonlyResult<T> = T extends unknown[] ? DeepReadonly<T[number]>[] : DeepReadonly<T>;

// Tells `{ readonly n: { readonly t: 1 } }` from `{ readonly n: { t: 1 } }`, which plain mutual
// assignability does not, because TypeScript ignores `readonly` when it checks assignment.
type Equals<X, Y> =
	(<G>() => G extends X ? 1 : 2) extends <G>() => G extends Y ? 1 : 2 ? true : false;

// An `any` or `unknown` anywhere in a type fails. Two limits are not caught: an overloaded export is
// checked on its last signature only, and a generic one on its constraint. No export is either
// today; give one that becomes so its own assertion.
//
// How to read a failure: "Type 'false' is not assignable to type 'true'" on a row's `typed` line
// means that export's return type, or a type reachable from it, has a field that is not `readonly`.
// Add the modifier to the type; never loosen this check.
const readonlyReturn = <F extends (...args: never) => unknown>(
	_f: F,
): Equals<ReturnType<F>, ReadonlyResult<ReturnType<F>>> => true as never;
const readonlyType = <T>(_value?: T): Equals<T, DeepReadonly<T>> => true as never;

// ---- Inputs ----------------------------------------------------------------------------------

const ISO = Temporal.PlainDate.from("2026-02-18");
const DATE = isoToTibetan(ISO);
const LOSAR = { year: 2153, month: 1, day: 1 };
const MONTH = { year: 2153, month: 1 };
const FROM = Temporal.PlainDate.from("2026-01-01");
const TO = Temporal.PlainDate.from("2026-12-31");

// EXAMPLE_OBSERVANCES has a period rule but no `ageFromYear` and no western rule, so the config the
// observance rows query adds an annual and a western rule that each build an `age` inside 2026.
const CONFIG: ObservanceConfig = composeObservances(EXAMPLE_OBSERVANCES, {
	id: "frozen-results",
	englishName: "Frozen results",
	add: [
		{
			id: "annual-with-age",
			englishName: "Annual with age",
			when: { type: "annual", dates: [{ month: 5, day: 10 }], ageFromYear: 2100 },
		},
		{
			id: "western-with-age",
			englishName: "Western with age",
			when: { type: "western", month: 7, day: 6, ageFromYear: 1935 },
		},
	],
});
const OCCURRENCES = getObservances(FROM, TO, CONFIG);
const firstDay = OCCURRENCES[0]?.date.isoDate ?? FROM;

// ---- The table -------------------------------------------------------------------------------

interface Row {
	// "object": every result is walked. "primitive": every result is null, not an object, or a
	// Temporal instance, so a later change that starts returning an object fails here.
	readonly kind: "object" | "primitive";
	readonly typed: true;
	readonly calls: () => readonly unknown[];
}

const ROWS: Record<string, Row> = {
	// The root entry point.
	addDays: {
		kind: "object",
		typed: readonlyReturn(addDays),
		calls: () => [addDays(DATE, 3), addDays(LOSAR, -40, BHUTAN_A2_ROUNDED)],
	},
	addMonths: {
		kind: "object",
		typed: readonlyReturn(addMonths),
		calls: () => [addMonths(MONTH, 1), addMonths(MONTH, 13, BHUTAN_A2_ROUNDED)],
	},
	addMonthsToDate: {
		kind: "object",
		typed: readonlyReturn(addMonthsToDate),
		calls: () => [
			addMonthsToDate(DATE, 1),
			addMonthsToDate(LOSAR, 2, { tradition: BHUTAN_A2_ROUNDED }),
		],
	},
	asTibetanWeekday: {
		kind: "primitive",
		typed: readonlyReturn(asTibetanWeekday),
		calls: () => [asTibetanWeekday(1)],
	},
	datesFor: {
		kind: "object",
		typed: readonlyReturn(datesFor),
		calls: () => [datesFor(MONTH), datesFor(MONTH, BHUTAN_A2_ROUNDED)],
	},
	daysBetween: {
		kind: "primitive",
		typed: readonlyReturn(daysBetween),
		calls: () => [daysBetween(LOSAR, DATE)],
	},
	daysInMonth: {
		kind: "primitive",
		typed: readonlyReturn(daysInMonth),
		calls: () => [daysInMonth(MONTH)],
	},
	exactRangeFor: {
		kind: "object",
		typed: readonlyReturn(exactRangeFor),
		calls: () => [exactRangeFor(), exactRangeFor(BHUTAN_A2_ROUNDED)],
	},
	formatTibetanDate: {
		kind: "primitive",
		typed: readonlyReturn(formatTibetanDate),
		calls: () => [formatTibetanDate(DATE)],
	},
	formatTibetanMonth: {
		kind: "primitive",
		typed: readonlyReturn(formatTibetanMonth),
		calls: () => [formatTibetanMonth(MONTH)],
	},
	hasLeapMonth: {
		kind: "primitive",
		typed: readonlyReturn(hasLeapMonth),
		calls: () => [hasLeapMonth(2153)],
	},
	isoFromJulianDay: {
		kind: "primitive",
		typed: readonlyReturn(isoFromJulianDay),
		calls: () => [isoFromJulianDay(julianDayFromIso(ISO))],
	},
	isoToTibetan: {
		kind: "object",
		typed: readonlyReturn(isoToTibetan),
		calls: () => [isoToTibetan(ISO), isoToTibetan(ISO, BHUTAN_A2_ROUNDED)],
	},
	julianDayFromIso: {
		kind: "primitive",
		typed: readonlyReturn(julianDayFromIso),
		calls: () => [julianDayFromIso(ISO)],
	},
	leapMonthNumberFor: {
		kind: "primitive",
		typed: readonlyReturn(leapMonthNumberFor),
		calls: () => [leapMonthNumberFor(2151), leapMonthNumberFor(2153)],
	},
	losarFor: {
		kind: "object",
		typed: readonlyReturn(losarFor),
		calls: () => [losarFor(2153), losarFor(2153, BHUTAN_A2_ROUNDED)],
	},
	lunationFromMonth: {
		kind: "primitive",
		typed: readonlyReturn(lunationFromMonth),
		calls: () => [lunationFromMonth(MONTH)],
	},
	monthFromLunation: {
		kind: "object",
		typed: readonlyReturn(monthFromLunation),
		calls: () => [monthFromLunation(lunationFromMonth(MONTH))],
	},
	monthNamesFor: {
		kind: "object",
		typed: readonlyReturn(monthNamesFor),
		calls: () => [monthNamesFor(MONTH), monthNamesFor(MONTH, BHUTAN_A2_ROUNDED)],
	},
	monthsBetween: {
		kind: "primitive",
		typed: readonlyReturn(monthsBetween),
		calls: () => [monthsBetween(MONTH, { year: 2154, month: 1 })],
	},
	monthsFor: {
		kind: "object",
		typed: readonlyReturn(monthsFor),
		calls: () => [monthsFor(2153), monthsFor(2153, BHUTAN_A2_ROUNDED)],
	},
	monthsInYear: {
		kind: "primitive",
		typed: readonlyReturn(monthsInYear),
		calls: () => [monthsInYear(2153)],
	},
	nextFullMoon: {
		kind: "object",
		typed: readonlyReturn(nextFullMoon),
		calls: () => [nextFullMoon(ISO), nextFullMoon(DATE, BHUTAN_A2_ROUNDED)],
	},
	nextNewMoon: {
		kind: "object",
		typed: readonlyReturn(nextNewMoon),
		calls: () => [nextNewMoon(ISO), nextNewMoon(DATE, BHUTAN_A2_ROUNDED)],
	},
	parseTibetanDate: {
		kind: "object",
		typed: readonlyReturn(parseTibetanDate),
		calls: () => [parseTibetanDate(formatTibetanDate(DATE))],
	},
	parseTibetanMonth: {
		kind: "object",
		typed: readonlyReturn(parseTibetanMonth),
		calls: () => [parseTibetanMonth(formatTibetanMonth(MONTH))],
	},
	rabjungFor: {
		kind: "object",
		typed: readonlyReturn(rabjungFor),
		calls: () => [rabjungFor(2153)],
	},
	resolveDate: {
		kind: "object",
		typed: readonlyReturn(resolveDate),
		calls: () => [resolveDate(LOSAR), resolveDate(LOSAR, BHUTAN_A2_ROUNDED)],
	},
	resolveMonth: {
		kind: "object",
		typed: readonlyReturn(resolveMonth),
		calls: () => [resolveMonth(MONTH), resolveMonth(MONTH, BHUTAN_A2_ROUNDED)],
	},
	tibetanDateExists: {
		kind: "primitive",
		typed: readonlyReturn(tibetanDateExists),
		calls: () => [tibetanDateExists(LOSAR)],
	},
	tibetanToIso: {
		kind: "primitive",
		typed: readonlyReturn(tibetanToIso),
		calls: () => [tibetanToIso(LOSAR)],
	},
	tibetanWeekday: {
		kind: "primitive",
		typed: readonlyReturn(tibetanWeekday),
		calls: () => [tibetanWeekday(julianDayFromIso(ISO))],
	},
	weekdayNameFor: {
		kind: "object",
		typed: readonlyReturn(weekdayNameFor),
		calls: () => [
			weekdayNameFor(asTibetanWeekday(1)),
			weekdayNameFor(asTibetanWeekday(1), BHUTAN_A2_ROUNDED),
		],
	},
	yearNameFor: {
		kind: "object",
		typed: readonlyReturn(yearNameFor),
		calls: () => [yearNameFor(2153)],
	},

	// ./astrology
	attributesFor: {
		kind: "object",
		typed: readonlyReturn(attributesFor),
		calls: () => [attributesFor(ISO), attributesFor(ISO, BHUTAN_A2_ROUNDED)],
	},
	calendarDayAttributesFor: {
		kind: "object",
		typed: readonlyReturn(calendarDayAttributesFor),
		calls: () => [calendarDayAttributesFor(ISO), calendarDayAttributesFor(DATE)],
	},
	elementalYoga: {
		kind: "object",
		typed: readonlyReturn(elementalYoga),
		calls: () => [elementalYoga("earth", "fire")],
	},
	elementalYogaFor: {
		kind: "object",
		typed: readonlyReturn(elementalYogaFor),
		calls: () => [elementalYogaFor(ISO)],
	},
	lunarDayAttributesFor: {
		kind: "object",
		typed: readonlyReturn(lunarDayAttributesFor),
		calls: () => [lunarDayAttributesFor(LOSAR)],
	},
	lunarMansionFor: {
		kind: "object",
		typed: readonlyReturn(lunarMansionFor),
		calls: () => [lunarMansionFor(ISO), lunarMansionFor(DATE, BHUTAN_A2_ROUNDED)],
	},
	monthAttributesFor: {
		kind: "object",
		typed: readonlyReturn(monthAttributesFor),
		calls: () => [monthAttributesFor(MONTH)],
	},
	yearAttributesFor: {
		kind: "object",
		typed: readonlyReturn(yearAttributesFor),
		calls: () => [yearAttributesFor(2153)],
	},

	// ./observances
	composeObservances: {
		kind: "object",
		typed: readonlyReturn(composeObservances),
		calls: () => [CONFIG],
	},
	getObservances: {
		kind: "object",
		typed: readonlyReturn(getObservances),
		calls: () => [
			OCCURRENCES,
			getObservances(FROM, TO, CONFIG, BHUTAN_A2_ROUNDED),
			getObservances(FROM, TO, structuredClone(CONFIG)),
		],
	},
	nextObservance: {
		kind: "object",
		typed: readonlyReturn(nextObservance),
		calls: () => [nextObservance(FROM, "chotrul-duchen", CONFIG)],
	},
	observancesOn: {
		kind: "object",
		typed: readonlyReturn(observancesOn),
		calls: () => [observancesOn(firstDay, CONFIG)],
	},
};

// Every exported constant, walked whole: a shipped config is deeply frozen, top level included.
const CONSTANTS: Record<string, { readonly typed: true; readonly value: unknown }> = {
	BHUTAN_A2_ROUNDED: { typed: readonlyType(BHUTAN_A2_ROUNDED), value: BHUTAN_A2_ROUNDED },
	BHUTAN_A2_EXACT: { typed: readonlyType(BHUTAN_A2_EXACT), value: BHUTAN_A2_EXACT },
	ELEMENTAL_YOGAS: { typed: readonlyType(ELEMENTAL_YOGAS), value: ELEMENTAL_YOGAS },
	EXAMPLE_OBSERVANCES: { typed: readonlyType(EXAMPLE_OBSERVANCES), value: EXAMPLE_OBSERVANCES },
	LUNAR_MANSIONS: { typed: readonlyType(LUNAR_MANSIONS), value: LUNAR_MANSIONS },
	PHUGPA_A2_ROUNDED: { typed: readonlyType(PHUGPA_A2_ROUNDED), value: PHUGPA_A2_ROUNDED },
	PHUGPA_A2_EXACT: { typed: readonlyType(PHUGPA_A2_EXACT), value: PHUGPA_A2_EXACT },
};

const requestedIsReadonly: true = readonlyType<SkippedDayError["requested"]>();

// ---- The walker ------------------------------------------------------------------------------

const isObject = (value: unknown): value is object =>
	value !== null && (typeof value === "object" || typeof value === "function");

// Collects the path of every object reachable through own keys that is not frozen. The array a
// function itself returns is skipped (`ownArray`), never a nested array and never its elements.
function unfrozenPaths(value: unknown, path: string, ownArray: boolean, out: Set<string>): void {
	if (!isObject(value) || typeof value === "function" || temporalTypeNameOf(value) !== null) return;
	if (!(ownArray && Array.isArray(value)) && !Object.isFrozen(value)) out.add(path);
	for (const key of Reflect.ownKeys(value)) {
		const step = Array.isArray(value) ? "[i]" : `.${String(key)}`;
		unfrozenPaths((value as Record<PropertyKey, unknown>)[key], `${path}${step}`, false, out);
	}
}

const barrelFunctions = () =>
	[rootApi, astrologyApi, observancesApi].flatMap((api) =>
		Object.entries(api as Record<string, unknown>).filter(
			([, value]) => typeof value === "function" && value !== SkippedDayError,
		),
	);

// ---- The tests -------------------------------------------------------------------------------

describe("the tables cover every export", () => {
	it("has one row for every function the three barrels export", () => {
		const names = [...new Set(barrelFunctions().map(([name]) => name))].sort();
		expect(Object.keys(ROWS).sort()).toEqual(names);
	});

	it("walks every constant the three barrels export", () => {
		const names = [rootApi, astrologyApi, observancesApi]
			.flatMap((api) => Object.entries(api as Record<string, unknown>))
			.filter(([, value]) => typeof value !== "function")
			.map(([name]) => name)
			.sort();
		expect(Object.keys(CONSTANTS).sort()).toEqual(names);
	});

	it("types every row's result readonly", () => {
		// The assertions are the `typed` fields, checked by `tsc`; this keeps them from being unused.
		const typed = [...Object.values(ROWS), ...Object.values(CONSTANTS)].map((row) => row.typed);
		expect(typed.every((value) => value === true)).toBe(true);
		expect(requestedIsReadonly).toBe(true);
	});
});

describe("the calls reach every shape that builds an object", () => {
	it("reaches an occurrence of every form, with a period and both kinds of age", () => {
		const reached = (type: string) => OCCURRENCES.filter((o) => o.rule.when.type === type);
		expect(reached("period").some((o) => o.period !== undefined)).toBe(true);
		expect(reached("annual").some((o) => o.age !== undefined)).toBe(true);
		expect(reached("western").some((o) => o.age !== undefined)).toBe(true);
		expect(reached("annual").some((o) => o.age === undefined)).toBe(true);
		for (const type of ["monthly", "formula", "counted"]) {
			expect(reached(type).length, type).toBeGreaterThan(0);
		}
	});

	it("reaches every attribute under Phugpa, and the unsourced ones as null under Bhutan", () => {
		const phugpa = attributesFor(ISO);
		expect([phugpa.month, phugpa.lunarDay, phugpa.yoga].every(isObject)).toBe(true);
		const bhutan = attributesFor(ISO, BHUTAN_A2_ROUNDED);
		expect([bhutan.month, bhutan.lunarDay, bhutan.yoga]).toEqual([null, null, null]);
	});

	it("reaches a tiger month name under Phugpa, and none under Bhutan", () => {
		expect(isObject(monthNamesFor(MONTH).fourSeasons.tigerEarlySpring)).toBe(true);
		expect(monthNamesFor(MONTH, BHUTAN_A2_ROUNDED).fourSeasons.tigerEarlySpring).toBeNull();
	});

	it("reaches an occurrence from nextObservance", () => {
		expect(isObject(nextObservance(FROM, "chotrul-duchen", CONFIG))).toBe(true);
	});
});

describe("every object a function returns is frozen", () => {
	it("freezes every object reachable from every result", () => {
		const bad = new Set<string>();
		for (const [name, row] of Object.entries(ROWS)) {
			for (const result of row.calls()) {
				if (row.kind === "primitive") {
					if (isObject(result) && temporalTypeNameOf(result) === null) bad.add(`${name}: object`);
					continue;
				}
				if (Array.isArray(result) && result.length === 0) bad.add(`${name}: empty array`);
				unfrozenPaths(result, `${name}()`, true, bad);
			}
		}
		expect([...bad]).toEqual([]);
	});

	it("deep-freezes every exported constant, top level included", () => {
		const bad = new Set<string>();
		for (const [name, { value }] of Object.entries(CONSTANTS)) {
			unfrozenPaths(value, name, false, bad);
		}
		expect([...bad]).toEqual([]);
	});

	it("never freezes an object the caller passes in", () => {
		const date = () => ({ year: 2153, month: 1, day: 1, isLeapMonth: false, isLeapDay: false });
		const month = () => ({ year: 2153, month: 1, isLeapMonth: false });
		const tradition = () => structuredClone(PHUGPA_A2_ROUNDED) as typeof PHUGPA_A2_ROUNDED;
		const config = () => structuredClone(CONFIG) as ObservanceConfig;
		const layer = () => ({ id: "input", englishName: "Input", add: [] as never[] });
		const passed: object[] = [];
		const keep = <T extends object>(value: T): T => {
			passed.push(value);
			return value;
		};

		addDays(keep(date()), 3, keep(tradition()));
		addMonths(keep(month()), 1, keep(tradition()));
		addMonthsToDate(keep(date()), 1, keep({ tradition: keep(tradition()) }));
		daysBetween(keep(date()), keep(date()));
		daysInMonth(keep(month()));
		formatTibetanDate(keep(date()));
		formatTibetanMonth(keep(month()));
		lunationFromMonth(keep(month()));
		monthNamesFor(keep(month()), keep(tradition()));
		monthsBetween(keep(month()), keep(month()));
		resolveDate(keep(date()));
		resolveMonth(keep(month()));
		tibetanDateExists(keep(date()));
		tibetanToIso(keep(date()), keep(tradition()));
		monthAttributesFor(keep(month()));
		lunarDayAttributesFor(keep(date()));
		composeObservances(keep(config()), keep(layer()));
		getObservances(FROM, TO, keep(config()), keep(tradition()));
		observancesOn(firstDay, keep(config()));
		nextObservance(FROM, "chotrul-duchen", keep(config()));

		const frozen = (value: unknown): boolean =>
			isObject(value) &&
			temporalTypeNameOf(value) === null &&
			(Object.isFrozen(value) || Object.values(value).some(frozen));
		expect(passed.filter(frozen)).toEqual([]);
	});

	it("freezes the requested fields of a SkippedDayError the package throws", () => {
		const thrown = thrownBy(() =>
			addMonthsToDate({ year: 2153, month: 2, day: 5 }, 1, { overflow: "reject" }),
		);
		expect(thrown).toBeInstanceOf(SkippedDayError);
		const bad = new Set<string>();
		unfrozenPaths((thrown as SkippedDayError).requested, "requested", false, bad);
		// The other construction path: the snapshot of the caller's own fields.
		const input = thrownBy(() => tibetanToIso({ year: 2153, month: 3, day: 5 }));
		expect(input).toBeInstanceOf(SkippedDayError);
		unfrozenPaths((input as SkippedDayError).requested, "requested (input)", false, bad);
		expect([...bad]).toEqual([]);
	});
});
