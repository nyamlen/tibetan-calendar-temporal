// node compare.mjs <dir>
// Compares the recorded pages of Rabten Choeling's calendar with this engine on every day from 2000 to
// 2100: day numbers, month numbers at month starts, the "leap" tag, and the element pair. Imports the
// built dist/, so run `npm run build` first. Exits non-zero unless every expectation below holds.
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { daysOf, FIRST_YEAR, LAST_YEAR } from "./parse.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const load = (path) => import(pathToFileURL(join(repo, path)).href);
const { isoToTibetan, monthsFor, PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } = await load("dist/index.js");
const { elementalYogaFor } = await load("dist/astrology/index.js");

const dir = process.argv[2];
if (dir === undefined) {
	console.error("usage: node compare.mjs <dir>");
	process.exit(2);
}

// The two configs' divergence days between 2000 and 2100; the engine's own list is asserted against it.
const DIVERGENCES = [
	"2001-02-10",
	"2006-05-10",
	"2025-11-19",
	"2045-11-06",
	"2046-07-18",
	"2046-10-18",
	"2064-07-19",
	"2099-10-14",
];
const ELEMENTS = { sa: "earth", chu: "water", me: "fire", lung: "wind", shing: "wood" };

const days = [];
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) days.push(...daysOf(dir, year));

const found = {
	days: days.length,
	monthStarts: days.filter((d) => d.startsMonth !== undefined).length,
	enginesOwnDivergences: [],
	dayNumbersAgainstExact: [],
	dayNumbersAgainstRounded: [],
	monthNumbersAgainstExact: [],
	elementPairsAgainstExact: [],
	elementPairsAgainstRounded: [],
	leapTagNotOnTheSecondMonth: [],
};
const pairs = new Map();
for (const printed of days) {
	const date = Temporal.PlainDate.from(printed.iso);
	const exact = isoToTibetan(date, PHUGPA_A2_EXACT);
	const rounded = isoToTibetan(date, PHUGPA_A2_ROUNDED);
	if (exact.day !== rounded.day) found.enginesOwnDivergences.push(printed.iso);
	if (exact.day !== printed.day) found.dayNumbersAgainstExact.push(printed.iso);
	if (rounded.day !== printed.day) found.dayNumbersAgainstRounded.push(printed.iso);
	if (printed.startsMonth !== undefined && printed.startsMonth !== exact.month)
		found.monthNumbersAgainstExact.push(printed.iso);

	const pair = printed.elements.map((e) => ELEMENTS[e]).join("-");
	if (elementalYogaFor(date, PHUGPA_A2_EXACT).elements.join("-") !== pair)
		found.elementPairsAgainstExact.push(printed.iso);
	if (elementalYogaFor(date, PHUGPA_A2_ROUNDED).elements.join("-") !== pair)
		found.elementPairsAgainstRounded.push(printed.iso);

	// The engine calls the first of two months with one number the leap month.
	const twins = monthsFor(exact.year, PHUGPA_A2_EXACT).filter((m) => m.month === exact.month);
	const second = twins.length === 2 && !exact.isLeapMonth;
	if (printed.leap !== second) found.leapTagNotOnTheSecondMonth.push(printed.iso);
	if (second) pairs.set(`${exact.year}/${exact.month}`, true);
}
found.doubledMonths = pairs.size;

const expected = {
	days: 36890,
	monthStarts: 1250,
	enginesOwnDivergences: DIVERGENCES,
	dayNumbersAgainstExact: [],
	dayNumbersAgainstRounded: DIVERGENCES,
	monthNumbersAgainstExact: [],
	elementPairsAgainstExact: [],
	elementPairsAgainstRounded: [
		"2021-01-10",
		"2021-04-11",
		"2089-12-18",
		"2091-01-15",
		"2098-06-15",
	],
	leapTagNotOnTheSecondMonth: [],
	doubledMonths: 38,
};
let failed = false;
for (const [what, want] of Object.entries(expected)) {
	const got = found[what];
	const ok = JSON.stringify(got) === JSON.stringify(want);
	if (!ok) failed = true;
	const shown = Array.isArray(got)
		? `${got.length} days ${got.slice(0, 10).join(" ")}`.trim()
		: String(got);
	console.log(`${ok ? "ok  " : "FAIL"} ${what}: ${shown}`);
}
process.exit(failed ? 1 : 0);
