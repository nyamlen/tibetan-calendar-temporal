import { describe, expect, it } from "vitest";
import {
	attributesFor,
	calendarDayAttributesFor,
	elementalYoga,
	elementalYogaFor,
	lunarDayAttributesFor,
	lunarMansionFor,
	monthAttributesFor,
	yearAttributesFor,
} from "../src/astrology/index.js";
import {
	addDays,
	addMonths,
	addMonthsToDate,
	asTibetanWeekday,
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
	PHUGPA_A2_ROUNDED,
	parseTibetanDate,
	parseTibetanMonth,
	rabjungFor,
	resolveDate,
	resolveMonth,
	tibetanDateExists,
	tibetanToIso,
	tibetanWeekday,
	weekdayNameFor,
	yearNameFor,
} from "../src/index.js";
import {
	composeObservances,
	EXAMPLE_OBSERVANCES,
	getObservances,
	nextObservance,
	observancesOn,
} from "../src/observances/index.js";
import { COARSE } from "./support/coarse-tradition.js";
import { thrownBy } from "./support/thrown.js";

// Part B of the tradition-parameter plan, 2026-09-24. The README promises that every failure
// carries a code, and a value interpolated straight into a message broke that for any input a
// template literal cannot render: a Symbol throws, and so does an object whose `toString` does. A
// bigint rendered as its digits and so could not be told from a number or a string. This table
// enumerates **every runtime export of all three barrels** that takes a scalar, a config or a bag —
// not the list a grep for `received ${` produced, which missed the function-name subjects.
//
// Every call must either answer or throw a coded error. "Answer" is allowed only where the row says
// so: a bag with no prototype is an empty bag, and `tibetanDateExists` reports a bad field as a date
// that does not exist, by its allowlist.
//
// A Proxy passed **as a config** — revoked, or with any one trap that throws — is held to the same
// rule: the validators read the caller's object in one guarded pass and refuse a throw from it with the
// config code (decided 2026-11-16, docs/decisions/2026-08-12-error-codes-not-classes.md). Nothing is
// left out of these tables for being the caller's own code.

const throwing = () => {
	throw new Error("trap");
};

const revokedProxy = (() => {
	const { proxy, revoke } = Proxy.revocable({}, {});
	revoke();
	return proxy;
})();

const revokedFunctionProxy = (() => {
	const { proxy, revoke } = Proxy.revocable(() => 1, {});
	revoke();
	return proxy;
})();

const HOSTILE: readonly (readonly [string, unknown])[] = [
	["Symbol", Symbol("x")],
	[
		"function with a throwing name getter",
		Object.defineProperty(() => 1, "name", { get: throwing }),
	],
	["function with a Symbol name", Object.defineProperty(() => 1, "name", { value: Symbol("x") })],
	["function Proxy throwing from get", new Proxy(() => 1, { get: throwing })],
	["revoked function Proxy", revokedFunctionProxy],
	["bigint", 10n],
	["numeric string", "10"],
	[
		"throwing toString",
		{
			toString() {
				throw new Error("toString");
			},
		},
	],
	["null-prototype object", Object.create(null)],
	["revoked Proxy", revokedProxy],
	["Symbol-named constructor", { constructor: { name: Symbol("x") } }],
	// One throwing trap each. A revoked Proxy throws at the first trap any code reaches, which is
	// usually a guard that already catches it — so on its own it hid a message helper that did not.
	...(["get", "has", "ownKeys", "getOwnPropertyDescriptor", "getPrototypeOf"] as const).map(
		(trap) => [`Proxy throwing from ${trap}`, new Proxy({}, { [trap]: throwing })] as const,
	),
];

const ISO = Temporal.PlainDate.from("2026-02-18");
const LOSAR = { year: 2153, month: 1, day: 1 };
const MONTH = { year: 2153, month: 1 };
const RULE = EXAMPLE_OBSERVANCES.rules[0];
const LEVEL_CONFIG = EXAMPLE_OBSERVANCES;

type Call = (value: unknown) => unknown;
type Row = readonly [shape: string, call: Call, answers?: readonly string[]];

// `as never` throughout: every call here is one TypeScript would refuse, which is the point — these
// are the calls a plain-JavaScript consumer can make.
const v = (value: unknown) => value as never;

const SCALAR: readonly Row[] = [
	["isoFromJulianDay(julianDay)", (x) => isoFromJulianDay(v(x))],
	["isoToTibetan(date)", (x) => isoToTibetan(v(x))],
	["julianDayFromIso(date)", (x) => julianDayFromIso(v(x))],
	["losarFor(year)", (x) => losarFor(v(x))],
	["tibetanWeekday(julianDay)", (x) => tibetanWeekday(v(x))],
	["rabjungFor(year)", (x) => rabjungFor(v(x))],
	["yearNameFor(year)", (x) => yearNameFor(v(x))],
	["weekdayNameFor(weekday)", (x) => weekdayNameFor(v(x))],
	["asTibetanWeekday(value)", (x) => asTibetanWeekday(v(x))],
	["hasLeapMonth(year)", (x) => hasLeapMonth(v(x))],
	["leapMonthNumberFor(year)", (x) => leapMonthNumberFor(v(x))],
	["monthsFor(year)", (x) => monthsFor(v(x))],
	["monthsInYear(year)", (x) => monthsInYear(v(x))],
	["monthFromLunation(lunation)", (x) => monthFromLunation(v(x))],
	["addDays(fields, days)", (x) => addDays(LOSAR, v(x))],
	["addMonths(monthFields, months)", (x) => addMonths(MONTH, v(x))],
	["addMonthsToDate(fields, months)", (x) => addMonthsToDate(LOSAR, v(x))],
	["nextFullMoon(date)", (x) => nextFullMoon(v(x))],
	["nextNewMoon(date)", (x) => nextNewMoon(v(x))],
	["parseTibetanDate(text)", (x) => parseTibetanDate(v(x))],
	["parseTibetanMonth(text)", (x) => parseTibetanMonth(v(x))],
	["yearAttributesFor(year)", (x) => yearAttributesFor(v(x))],
	["calendarDayAttributesFor(date)", (x) => calendarDayAttributesFor(v(x))],
	["elementalYogaFor(date)", (x) => elementalYogaFor(v(x))],
	["lunarMansionFor(date)", (x) => lunarMansionFor(v(x))],
	["attributesFor(date)", (x) => attributesFor(v(x))],
	["elementalYoga(weekdayElement, mansion)", (x) => elementalYoga(v(x), "fire")],
	["elementalYoga(weekdayElement, mansion) second", (x) => elementalYoga("fire", v(x))],
	["getObservances(from, to, config) from", (x) => getObservances(v(x), ISO, EXAMPLE_OBSERVANCES)],
	["getObservances(from, to, config) to", (x) => getObservances(ISO, v(x), EXAMPLE_OBSERVANCES)],
	["observancesOn(date, config)", (x) => observancesOn(v(x), EXAMPLE_OBSERVANCES)],
	[
		"nextObservance(from, ruleId, config) from",
		(x) => nextObservance(v(x), "tara", EXAMPLE_OBSERVANCES),
	],
	// The whole fields argument, where a date or month object belongs.
	["tibetanToIso(fields)", (x) => tibetanToIso(v(x))],
	["tibetanDateExists(fields)", (x) => tibetanDateExists(v(x))],
	["resolveDate(fields)", (x) => resolveDate(v(x))],
	["addDays(fields, days) fields", (x) => addDays(v(x), 1)],
	["daysBetween(from, to) from", (x) => daysBetween(v(x), LOSAR)],
	["addMonthsToDate(fields, months) fields", (x) => addMonthsToDate(v(x), 1)],
	["formatTibetanDate(fields)", (x) => formatTibetanDate(v(x))],
	["lunarDayAttributesFor(fields)", (x) => lunarDayAttributesFor(v(x))],
	["resolveMonth(monthFields)", (x) => resolveMonth(v(x))],
	["daysInMonth(monthFields)", (x) => daysInMonth(v(x))],
	["datesFor(monthFields)", (x) => datesFor(v(x))],
	["lunationFromMonth(monthFields)", (x) => lunationFromMonth(v(x))],
	["addMonths(monthFields, months) month", (x) => addMonths(v(x), 1)],
	["monthsBetween(from, to) from", (x) => monthsBetween(v(x), MONTH)],
	["formatTibetanMonth(monthFields)", (x) => formatTibetanMonth(v(x))],
	["monthNamesFor(monthFields)", (x) => monthNamesFor(v(x))],
	["monthAttributesFor(monthFields)", (x) => monthAttributesFor(v(x))],
];

// One field of a fields object, the others valid.
const dateFieldRows = (field: string): Row[] => {
	const at = (x: unknown) => v({ ...LOSAR, [field]: x });
	return [
		[`tibetanToIso({ ${field} })`, (x) => tibetanToIso(at(x))],
		// Allowlisted: a field out of range is a date that does not exist, so `false` is its answer.
		[`tibetanDateExists({ ${field} })`, (x) => tibetanDateExists(at(x)), ["false"]],
		[`resolveDate({ ${field} })`, (x) => resolveDate(at(x))],
		[`addDays({ ${field} }, 1)`, (x) => addDays(at(x), 1)],
		[`daysBetween({ ${field} }, fields)`, (x) => daysBetween(at(x), LOSAR)],
		[`addMonthsToDate({ ${field} }, 1)`, (x) => addMonthsToDate(at(x), 1)],
		[`formatTibetanDate({ ${field} })`, (x) => formatTibetanDate(at(x))],
		[`lunarDayAttributesFor({ ${field} })`, (x) => lunarDayAttributesFor(at(x))],
	];
};
const monthFieldRows = (field: string): Row[] => {
	const at = (x: unknown) => v({ ...MONTH, [field]: x });
	return [
		[`resolveMonth({ ${field} })`, (x) => resolveMonth(at(x))],
		[`daysInMonth({ ${field} })`, (x) => daysInMonth(at(x))],
		[`datesFor({ ${field} })`, (x) => datesFor(at(x))],
		[`lunationFromMonth({ ${field} })`, (x) => lunationFromMonth(at(x))],
		[`addMonths({ ${field} }, 1)`, (x) => addMonths(at(x), 1)],
		[`monthsBetween({ ${field} }, monthFields)`, (x) => monthsBetween(at(x), MONTH)],
		[`formatTibetanMonth({ ${field} })`, (x) => formatTibetanMonth(at(x))],
		[`monthNamesFor({ ${field} })`, (x) => monthNamesFor(at(x))],
		[`monthAttributesFor({ ${field} })`, (x) => monthAttributesFor(at(x))],
	];
};
const FIELD: readonly Row[] = [
	...["year", "month", "day", "isLeapMonth", "isLeapDay"].flatMap(dateFieldRows),
	...["year", "month", "isLeapMonth"].flatMap(monthFieldRows),
];

// The tradition, passed positionally where it is the only choice.
const CONFIG: readonly Row[] = [
	["isoFromJulianDay(2461000, tradition)", (x) => isoFromJulianDay(2461000, v(x))],
	["isoToTibetan(date, tradition)", (x) => isoToTibetan(ISO, v(x))],
	["tibetanToIso(fields, tradition)", (x) => tibetanToIso(LOSAR, v(x))],
	["tibetanDateExists(fields, tradition)", (x) => tibetanDateExists(LOSAR, v(x))],
	["losarFor(year, tradition)", (x) => losarFor(2153, v(x))],
	["weekdayNameFor(weekday, tradition)", (x) => weekdayNameFor(v(0), v(x))],
	["monthsFor(year, tradition)", (x) => monthsFor(2153, v(x))],
	["exactRangeFor(tradition)", (x) => exactRangeFor(v(x))],
	["resolveMonth(monthFields, tradition)", (x) => resolveMonth(MONTH, v(x))],
	["daysInMonth(monthFields, tradition)", (x) => daysInMonth(MONTH, v(x))],
	["hasLeapMonth(year, tradition)", (x) => hasLeapMonth(2153, v(x))],
	["leapMonthNumberFor(year, tradition)", (x) => leapMonthNumberFor(2153, v(x))],
	["monthsInYear(year, tradition)", (x) => monthsInYear(2153, v(x))],
	["datesFor(monthFields, tradition)", (x) => datesFor(MONTH, v(x))],
	["resolveDate(fields, tradition)", (x) => resolveDate(LOSAR, v(x))],
	["addDays(fields, 1, tradition)", (x) => addDays(LOSAR, 1, v(x))],
	["daysBetween(fields, fields, tradition)", (x) => daysBetween(LOSAR, LOSAR, v(x))],
	["addMonths(monthFields, 1, tradition)", (x) => addMonths(MONTH, 1, v(x))],
	["monthsBetween(monthFields, monthFields, tradition)", (x) => monthsBetween(MONTH, MONTH, v(x))],
	["lunationFromMonth(monthFields, tradition)", (x) => lunationFromMonth(MONTH, v(x))],
	["monthFromLunation(0, tradition)", (x) => monthFromLunation(0, v(x))],
	["nextFullMoon(date, tradition)", (x) => nextFullMoon(ISO, v(x))],
	["nextNewMoon(date, tradition)", (x) => nextNewMoon(ISO, v(x))],
	["monthNamesFor(monthFields, tradition)", (x) => monthNamesFor(MONTH, v(x))],
	["monthAttributesFor(monthFields, tradition)", (x) => monthAttributesFor(MONTH, v(x))],
	["lunarDayAttributesFor(fields, tradition)", (x) => lunarDayAttributesFor(LOSAR, v(x))],
	["elementalYogaFor(date, tradition)", (x) => elementalYogaFor(ISO, v(x))],
	["lunarMansionFor(date, tradition)", (x) => lunarMansionFor(ISO, v(x))],
	["attributesFor(date, tradition)", (x) => attributesFor(ISO, v(x))],
	// Inside a bag: addMonthsToDate's tradition. ./observances takes both choices positionally.
	[
		"addMonthsToDate(fields, 1, { tradition })",
		(x) => addMonthsToDate(LOSAR, 1, v({ tradition: x })),
	],
	["getObservances(from, to, config)", (x) => getObservances(ISO, ISO, v(x))],
	[
		"getObservances(from, to, config, tradition)",
		(x) => getObservances(ISO, ISO, EXAMPLE_OBSERVANCES, v(x)),
	],
	["observancesOn(date, config)", (x) => observancesOn(ISO, v(x))],
	["observancesOn(date, config, tradition)", (x) => observancesOn(ISO, EXAMPLE_OBSERVANCES, v(x))],
	[
		"nextObservance(from, ruleId, config) ruleId",
		(x) => nextObservance(ISO, v(x), EXAMPLE_OBSERVANCES),
	],
	["nextObservance(from, ruleId, config)", (x) => nextObservance(ISO, "tara", v(x))],
	[
		"nextObservance(from, ruleId, config, tradition)",
		(x) => nextObservance(ISO, "tara", EXAMPLE_OBSERVANCES, v(x)),
	],
	...["id", "englishName", "doubledDay", "skippedDay", "leapMonth"].map(
		(field): Row => [
			`composeObservances(base, layer) layer.${field}`,
			(x) => composeObservances(EXAMPLE_OBSERVANCES, v({ id: "l", englishName: "L", [field]: x })),
			field === "id" || field === "englishName" ? ["numeric string"] : [],
		],
	),
	...["id", "doubledDay", "skippedDay", "leapMonth"].map(
		(field): Row => [
			`composeObservances(base, layer) layer.conventions entry ${field}`,
			(x) =>
				composeObservances(
					EXAMPLE_OBSERVANCES,
					v({
						id: "l",
						englishName: "L",
						conventions: [{ id: "tara", doubledDay: "first", [field]: x }],
					}),
				),
		],
	),
];

// A consumer's ObservanceConfig, whose rule fields the validator renders. `LEVEL_CONFIG` declares a
// level so that a rule's `level` is a value under test rather than always undeclared.
const withRule = (patch: object) =>
	v({
		...LEVEL_CONFIG,
		levels: [{ id: "lv", englishName: "Level" }],
		rules: [{ ...RULE, ...patch }],
	});
// A non-empty string is a valid id, name or tag, so the one hostile value that is one answers.
const STRING_OK = ["numeric string"];
const withWhen = (when: unknown) => withRule({ when });
const COUNTED = {
	type: "counted",
	anchor: { month: 1, day: 15 },
	waxingDays: 15,
	waningDays: { oddMonth: 14, evenMonth: 15 },
	exclude: [{ month: 1, day: 1 }],
};
const RULE_FIELD: readonly Row[] = [
	[
		"getObservances(…, config) monthly days entry",
		(x) => getObservances(ISO, ISO, withWhen({ type: "monthly", days: [x] })),
	],
	[
		"getObservances(…, config) when.type",
		(x) => getObservances(ISO, ISO, withWhen({ type: x, days: [1] })),
	],
	[
		"getObservances(…, config) annual dates entry month",
		(x) => getObservances(ISO, ISO, withWhen({ type: "annual", dates: [{ month: x, day: 1 }] })),
	],
	[
		"getObservances(…, config) annual dates entry day",
		(x) => getObservances(ISO, ISO, withWhen({ type: "annual", dates: [{ month: 1, day: x }] })),
	],
	[
		"getObservances(…, config) period first endpoint month",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "period", first: { month: x, day: 1 }, last: { month: 12, day: 30 } }),
			),
	],
	[
		"getObservances(…, config) period first endpoint day",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "period", first: { month: 1, day: x }, last: { month: 12, day: 30 } }),
			),
	],
	[
		"getObservances(…, config) period last endpoint month",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "period", first: { month: 1, day: 1 }, last: { month: x, day: 1 } }),
			),
	],
	[
		"getObservances(…, config) period last endpoint day",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "period", first: { month: 1, day: 1 }, last: { month: 1, day: x } }),
			),
	],
	[
		"getObservances(…, config) formula name",
		(x) => getObservances(ISO, ISO, withWhen({ type: "formula", formula: x })),
	],
	[
		"getObservances(…, config) counted anchor month",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, anchor: { month: x, day: 15 } })),
	],
	[
		"getObservances(…, config) counted anchor day",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, anchor: { month: 1, day: x } })),
	],
	[
		"getObservances(…, config) counted waxingDays",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, waxingDays: x })),
	],
	[
		"getObservances(…, config) counted waningDays oddMonth",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ ...COUNTED, waningDays: { oddMonth: x, evenMonth: 15 } }),
			),
	],
	[
		"getObservances(…, config) counted waningDays evenMonth",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ ...COUNTED, waningDays: { oddMonth: 14, evenMonth: x } }),
			),
	],
	[
		"getObservances(…, config) counted exclude entry month",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, exclude: [{ month: x, day: 1 }] })),
	],
	[
		"getObservances(…, config) counted exclude entry day",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, exclude: [{ month: 1, day: x }] })),
	],
	[
		"getObservances(…, config) western month",
		(x) => getObservances(ISO, ISO, withWhen({ type: "western", month: x, day: 1 })),
	],
	[
		"getObservances(…, config) western day",
		(x) => getObservances(ISO, ISO, withWhen({ type: "western", month: 1, day: x })),
	],
	[
		"getObservances(…, config) annual fromYear",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "annual", dates: [{ month: 1, day: 1 }], fromYear: x }),
			),
	],
	[
		"getObservances(…, config) western fromYear",
		(x) => getObservances(ISO, ISO, withWhen({ type: "western", month: 1, day: 1, fromYear: x })),
	],
	[
		"getObservances(…, config) annual untilYear",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "annual", dates: [{ month: 1, day: 1 }], untilYear: x }),
			),
	],
	[
		"getObservances(…, config) western untilYear",
		(x) => getObservances(ISO, ISO, withWhen({ type: "western", month: 1, day: 1, untilYear: x })),
	],
	[
		"getObservances(…, config) annual ageFromYear",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "annual", dates: [{ month: 1, day: 1 }], ageFromYear: x }),
			),
	],
	[
		"getObservances(…, config) western ageFromYear",
		(x) =>
			getObservances(ISO, ISO, withWhen({ type: "western", month: 1, day: 1, ageFromYear: x })),
	],
	[
		"getObservances(…, config) tags element",
		(x) =>
			getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, tags: [x], rules: [{ ...RULE, tags: [x] }] })),
		STRING_OK,
	],
	[
		"getObservances(…, config) declared tags element",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, tags: [x] })),
		STRING_OK,
	],
	["getObservances(…, config) rule level", (x) => getObservances(ISO, ISO, withRule({ level: x }))],
	[
		"getObservances(…, config) levels entry id",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, levels: [{ id: x, englishName: "L" }] })),
		STRING_OK,
	],
	...["tibetan", "wylie", "phonetic"].map(
		(part): Row => [
			`getObservances(…, config) tibetanName.${part}`,
			(x) =>
				getObservances(
					ISO,
					ISO,
					withRule({ tibetanName: { tibetan: "a", wylie: "a", phonetic: "a", [part]: x } }),
				),
			STRING_OK,
		],
	),
	[
		"getObservances(…, config) rule id",
		(x) => getObservances(ISO, ISO, withRule({ id: x })),
		STRING_OK,
	],
	[
		"getObservances(…, config) rule englishName",
		(x) => getObservances(ISO, ISO, withRule({ englishName: x })),
		STRING_OK,
	],
];

// Where a whole object belongs, so a Proxy is the caller's own code throwing, and is refused with the config code.
const layerWith = (patch: object) => v({ id: "l", englishName: "L", ...patch });
const RULE_OBJECT: readonly Row[] = [
	["composeObservances(base, layer) base", (x) => composeObservances(v(x), layerWith({}))],
	["composeObservances(base, layer) layer", (x) => composeObservances(EXAMPLE_OBSERVANCES, v(x))],
	...[
		"tibetanName",
		"remove",
		"replace",
		"add",
		"removeLevels",
		"replaceLevels",
		"addLevels",
		"removeTags",
		"addTags",
		"conventions",
	].flatMap((field): Row[] => [
		[
			`composeObservances(base, layer) layer.${field}`,
			(x) => composeObservances(EXAMPLE_OBSERVANCES, layerWith({ [field]: x })),
		],
		...(field === "tibetanName"
			? []
			: ([
					[
						`composeObservances(base, layer) layer.${field} entry`,
						(x: unknown) => composeObservances(EXAMPLE_OBSERVANCES, layerWith({ [field]: [x] })),
						// A new tag no rule carries is a valid declaration, so the string that is one answers.
						field === "addTags" ? STRING_OK : undefined,
					],
				] as Row[])),
	]),
	...["tibetan", "wylie", "phonetic"].map(
		(part): Row => [
			`composeObservances(base, layer) layer.tibetanName.${part}`,
			(x) =>
				composeObservances(
					EXAMPLE_OBSERVANCES,
					layerWith({ tibetanName: { tibetan: "a", wylie: "a", phonetic: "a", [part]: x } }),
				),
			STRING_OK,
		],
	),
	[
		"getObservances(…, config) monthly days",
		(x) => getObservances(ISO, ISO, withWhen({ type: "monthly", days: x })),
	],
	["getObservances(…, config) when", (x) => getObservances(ISO, ISO, withWhen(x))],
	[
		"getObservances(…, config) annual dates entry",
		(x) => getObservances(ISO, ISO, withWhen({ type: "annual", dates: [x] })),
	],
	["getObservances(…, config) tags", (x) => getObservances(ISO, ISO, withRule({ tags: x }))],
	[
		"getObservances(…, config) declared tags",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, tags: x })),
	],
	[
		"getObservances(…, config) counted anchor itself",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, anchor: x })),
	],
	[
		"getObservances(…, config) counted waningDays itself",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, waningDays: x })),
	],
	[
		"getObservances(…, config) counted exclude entry itself",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, exclude: [x] })),
	],
	[
		"getObservances(…, config) counted exclude itself",
		(x) => getObservances(ISO, ISO, withWhen({ ...COUNTED, exclude: x })),
	],
	[
		"getObservances(…, config) period first endpoint",
		(x) =>
			getObservances(
				ISO,
				ISO,
				withWhen({ type: "period", first: x, last: { month: 12, day: 30 } }),
			),
	],
	[
		"getObservances(…, config) period last endpoint",
		(x) =>
			getObservances(ISO, ISO, withWhen({ type: "period", first: { month: 1, day: 1 }, last: x })),
	],
	[
		"getObservances(…, config) levels entry",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, levels: [x] })),
	],
	[
		"getObservances(…, config) levels",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, levels: x })),
	],
	[
		"getObservances(…, config) tibetanName",
		(x) => getObservances(ISO, ISO, withRule({ tibetanName: x })),
	],
	[
		"getObservances(…, config) rule",
		(x) => getObservances(ISO, ISO, v({ ...LEVEL_CONFIG, rules: [x] })),
	],
];

// A bag with nothing to read is empty, and so answers: no prototype, or a Proxy over `{}` whose only
// trap is one reading an empty object never calls.
const EMPTY_BAGS = [
	"null-prototype object",
	"Proxy throwing from has",
	"Proxy throwing from getOwnPropertyDescriptor",
];

// The bag itself, and its other key.
const BAG: readonly Row[] = [
	["addMonthsToDate(fields, 1, options)", (x) => addMonthsToDate(LOSAR, 1, v(x)), EMPTY_BAGS],
	[
		"addMonthsToDate(fields, 1, { overflow })",
		(x) => addMonthsToDate(LOSAR, 1, v({ overflow: x })),
	],
];

/**
 * What a call did with one hostile value: `null` if acceptable, otherwise a description of the
 * escape. `answers` lists the value names, or the literal result `"false"`, allowed to return.
 */
const escapeOf = (call: Call, name: string, value: unknown, answers: readonly string[]) => {
	let result: unknown;
	const error = thrownBy(() => {
		result = call(value);
	});
	if (error === undefined) {
		return answers.includes(name) || answers.includes(String(result))
			? null
			: `${name}: answered instead of throwing`;
	}
	return typeof error.code === "string" && error.code.startsWith("TCT_")
		? null
		: `${name}: escaped uncoded — ${error.constructor?.name}: ${error.message}`;
};

const table = (label: string, rows: readonly Row[], values: typeof HOSTILE) =>
	describe(label, () => {
		it.each(rows.map((row) => [row[0], row] as const))("%s never escapes uncoded", (_, row) => {
			const [, call, answers = []] = row;
			const escapes = values
				.map(([name, value]) => escapeOf(call, name, value, answers))
				.filter((found) => found !== null);
			expect(escapes).toEqual([]);
		});
	});

table("a hostile value as the argument", SCALAR, HOSTILE);
table("a hostile value as one field", FIELD, HOSTILE);
table("a hostile value as the tradition or config", CONFIG, HOSTILE);
table("a hostile value in a consumer's observance rule", RULE_FIELD, HOSTILE);
table("a hostile object in a consumer's observance rule", RULE_OBJECT, HOSTILE);
table("a hostile value as the options bag", BAG, HOSTILE);

describe('a message tells 10n, the string "10" and the number 10 apart', () => {
	// `describe` in src/errors.ts exists for exactly this, and these sites bypassed it: both said
	// "received 10", and `losarFor(10n)` introduced itself as "losarFor(10)".
	it.each([
		["isoFromJulianDay(julianDay)", (x: unknown) => isoFromJulianDay(v(x))],
		["losarFor(year)", (x: unknown) => losarFor(v(x))],
		["monthsFor(year)", (x: unknown) => monthsFor(v(x))],
		["hasLeapMonth(year)", (x: unknown) => hasLeapMonth(v(x))],
		["rabjungFor(year)", (x: unknown) => rabjungFor(v(x))],
		["weekdayNameFor(weekday)", (x: unknown) => weekdayNameFor(v(x))],
		["asTibetanWeekday(value)", (x: unknown) => asTibetanWeekday(v(x))],
		["addDays(fields, days)", (x: unknown) => addDays(LOSAR, v(x))],
		["yearAttributesFor(year)", (x: unknown) => yearAttributesFor(v(x))],
	])("%s", (_, call) => {
		const bigint = thrownBy(() => call(10n))?.message ?? "";
		const string = thrownBy(() => call("10"))?.message ?? "";
		expect(bigint).toContain("10n");
		expect(string).toContain('"10"');
		expect(bigint).not.toMatch(/\(10\)|received 10(?!n)/);
		expect(string).not.toMatch(/\(10\)|received 10\b/);
	});
});

describe("a consumer config whose arithmetic outruns Temporal", () => {
	const OUTSIDE = "TCT_OUTSIDE_EXACT_RANGE";
	const far = { year: 300_000, month: 1, day: 1 };

	it("refuses with the exact-range code wherever Temporal would have thrown uncoded", () => {
		const calls: [string, () => unknown][] = [
			["isoFromJulianDay", () => isoFromJulianDay(2e8, COARSE)],
			["losarFor", () => losarFor(300_000, COARSE)],
			["monthsFor", () => monthsFor(300_000, COARSE)],
			["resolveDate", () => resolveDate(far, COARSE)],
			["tibetanToIso", () => tibetanToIso(far, COARSE)],
			["monthFromLunation", () => monthFromLunation(4e6, COARSE)],
			["addDays", () => addDays({ year: 2153, month: 1, day: 1 }, 1e8, COARSE)],
			[
				"nextObservance",
				() =>
					nextObservance(
						Temporal.PlainDate.from("+275755-01-01"),
						"tara",
						EXAMPLE_OBSERVANCES,
						COARSE,
					),
			],
			["tibetanDateExists", () => tibetanDateExists(far, COARSE)],
		];
		const wrong = calls
			.map(([name, run]) => [name, thrownBy(run)?.code ?? "no coded throw"] as const)
			.filter(([, code]) => code !== OUTSIDE);
		expect(wrong).toEqual([]);
	});

	it("answers or refuses with the code at the negative edge, which is one day inside Temporal's", () => {
		// The clamp leaves 4.9 million days of slack at the positive end and one at the negative.
		const first = Temporal.PlainDate.from("-271821-04-20");
		expect(julianDayFromIso(first)).toBe(-97_559_412);
		const date = isoToTibetan(first, COARSE);
		const uncoded: string[] = [];
		for (let year = date.year - 1; year <= date.year + 1; year++) {
			for (let month = 1; month <= 12; month++) {
				for (const [name, run] of [
					["datesFor", () => datesFor({ year, month }, COARSE)],
					["daysInMonth", () => daysInMonth({ year, month }, COARSE)],
					["resolveMonth", () => resolveMonth({ year, month }, COARSE)],
				] as [string, () => unknown][]) {
					const error = thrownBy(run);
					if (error !== undefined && error.code !== OUTSIDE)
						uncoded.push(`${name} ${year}/${month}: ${error.message}`);
				}
			}
			const error = thrownBy(() => monthsFor(year, COARSE));
			if (error !== undefined && error.code !== OUTSIDE)
				uncoded.push(`monthsFor ${year}: ${error.message}`);
		}
		expect(uncoded).toEqual([]);
	});

	it("names Temporal in the refusal only when the clamp, not exactness, set the bound", () => {
		expect(thrownBy(() => isoFromJulianDay(97_559_413, COARSE))?.message).toContain(
			"and Temporal can name the day",
		);
		expect(thrownBy(() => isoFromJulianDay(97_559_413))?.message).not.toContain("Temporal");
	});

	it("refuses the first month past the last representable one in every month export", () => {
		// Bisect for the last year whose months all convert.
		const converts = (year: number): boolean => {
			try {
				monthsFor(year, COARSE);
				return true;
			} catch {
				return false;
			}
		};
		let low = 2153;
		let high = 400_000;
		expect(converts(low)).toBe(true);
		expect(converts(high)).toBe(false);
		while (high - low > 1) {
			const mid = Math.floor((low + high) / 2);
			if (converts(mid)) low = mid;
			else high = mid;
		}
		expect(monthsFor(low, COARSE).length).toBeGreaterThan(0);
		// The first month of the failing year that daysInMonth cannot answer for.
		const firstPastMonth = [...Array(12).keys()]
			.map((i) => i + 1)
			.find((month) => thrownBy(() => daysInMonth({ year: high, month }, COARSE)) !== undefined);
		expect(firstPastMonth).toBeDefined();
		const firstPast = { year: high, month: firstPastMonth as number };
		const wrong = (
			[
				["datesFor", () => datesFor(firstPast, COARSE)],
				["daysInMonth", () => daysInMonth(firstPast, COARSE)],
				["resolveMonth", () => resolveMonth(firstPast, COARSE)],
				["monthsFor", () => monthsFor(high, COARSE)],
			] as [string, () => unknown][]
		)
			.map(([name, run]) => [name, thrownBy(run)?.code ?? "no coded throw"] as const)
			.filter(([, code]) => code !== OUTSIDE);
		expect(wrong).toEqual([]);
	});

	// The one config whose exact range Temporal clamps, so its edges are Temporal's, not exactness's.
	it("exactRangeFor answers, with both edges inside Temporal's range", () => {
		const range = exactRangeFor(COARSE);
		const earliest = Temporal.PlainDate.from("-271821-04-19");
		const latest = Temporal.PlainDate.from("+275760-09-13");
		expect(Temporal.PlainDate.compare(range.firstMonth.firstDay, earliest)).toBe(1);
		expect(Temporal.PlainDate.compare(range.lastMonth.lastDay, latest)).toBe(-1);
	});
});

describe("a typed array where a config holds a plain object", () => {
	// `structuredClone` keeps a typed array's elements and drops the keys assigned onto it, and
	// `Object.freeze` throws on a non-empty one, so the freeze of the private copy has to be guarded
	// like the clone. Expando keys make the original pass the first validation.
	const typed = (fields: object) => Object.assign(new Uint8Array(1), fields);
	const MOTIONS = ["meanDate", "meanSun", "lunarAnomaly"] as const;
	const PARTS = ["perMonth", "perDay", "atEpoch"] as const;

	it("is refused with the config code in every rational and mean motion", () => {
		const calls: [string, () => unknown][] = MOTIONS.flatMap((motion) => [
			[
				motion,
				() =>
					isoToTibetan(
						ISO,
						v({ ...PHUGPA_A2_ROUNDED, id: "t", [motion]: typed(PHUGPA_A2_ROUNDED[motion]) }),
					),
			],
			...PARTS.map((part): [string, () => unknown] => [
				`${motion}.${part}`,
				() =>
					isoToTibetan(
						ISO,
						v({
							...PHUGPA_A2_ROUNDED,
							id: "t",
							[motion]: {
								...PHUGPA_A2_ROUNDED[motion],
								[part]: typed(PHUGPA_A2_ROUNDED[motion][part]),
							},
						}),
					),
			]),
		]);
		const wrong = calls
			.map(([name, run]) => [name, thrownBy(run)?.code ?? "no coded throw"] as const)
			.filter(([, code]) => code !== "TCT_INVALID_TRADITION_CONFIG");
		expect(wrong).toEqual([]);
	});

	it("is refused with a code in an observance rule", () => {
		const calls: [string, () => unknown][] = [
			["when", () => getObservances(ISO, ISO, withWhen(typed({ type: "monthly", days: [8] })))],
			[
				"annual dates entry",
				() =>
					getObservances(
						ISO,
						ISO,
						withWhen({ type: "annual", dates: [typed({ month: 1, day: 1 })] }),
					),
			],
			[
				"rule",
				() =>
					getObservances(
						ISO,
						ISO,
						v({ ...EXAMPLE_OBSERVANCES, rules: [typed(EXAMPLE_OBSERVANCES.rules[0] ?? {})] }),
					),
			],
		];
		const wrong = calls
			.map(([name, run]) => [name, thrownBy(run)?.code ?? "no coded throw"] as const)
			.filter(([, code]) => !code.startsWith("TCT_"));
		expect(wrong).toEqual([]);
	});
});
