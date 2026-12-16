// node compare.mjs <dir>
// Compares the holy days, practice days and moons Rabten Choeling's calendar prints from 2000 to 2100 with
// what getObservances gives for the same Tibetan dates under one set of conventions. Imports the built
// dist/, so run `npm run build` first. Exits non-zero unless every expectation below holds.
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { FIRST_YEAR, LAST_YEAR, marksOf, YEARLY } from "./parse.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const load = (path) => import(pathToFileURL(join(repo, path)).href);
const { isoToTibetan, monthsFor, PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } = await load("dist/index.js");
const { EXAMPLE_OBSERVANCES, getObservances } = await load("dist/observances/index.js");

const dir = process.argv[2];
if (dir === undefined) {
	console.error("usage: node compare.mjs <dir>");
	process.exit(2);
}

// A doubled date is kept on its first day, a skipped one on the day after, and a date whose month is
// doubled in the first of the two months. The new moon alone falls back: day 31 would be the next month.
const RABTEN = { doubledDay: "first", skippedDay: "following", leapMonth: "leap" };
const { doubledDay, skippedDay, leapMonth } = EXAMPLE_OBSERVANCES;
const EXAMPLE = { doubledDay, skippedDay, leapMonth };

const yearlyRules = Object.entries(YEARLY).map(([id, date]) => ({
	id,
	englishName: id,
	when: { type: "annual", dates: [date] },
}));
const monthly = (id, days) => ({ id, englishName: id, when: { type: "monthly", days } });
const monthlyRules = [
	monthly("Guru Puja", [10, 25]),
	monthly("eighth day", [8]),
	monthly("full moon", [15]),
	{ ...monthly("new moon", [30]), skippedDay: "preceding" },
];

const engineMarks = (rules, conventions, tradition) => {
	const config = {
		id: "rabten-probe",
		englishName: "Probe",
		levels: [],
		tags: [],
		...conventions,
		rules,
	};
	const marks = new Set();
	// getObservances refuses a span over ten years.
	for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
		const from = Temporal.PlainDate.from({ year, month: 1, day: 1 });
		const to = Temporal.PlainDate.from({ year, month: 12, day: 31 });
		for (const o of getObservances(from, to, config, tradition))
			marks.add(`${o.date.isoDate} ${o.rule.id}`);
	}
	return marks;
};

const printed = new Set();
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++)
	for (const { iso, mark } of marksOf(dir, year)) printed.add(`${iso} ${mark}`);
const isYearly = (entry) => Object.hasOwn(YEARLY, entry.slice(11));
const printedYearly = new Set([...printed].filter(isYearly));
const printedMonthly = new Set([...printed].filter((entry) => !isYearly(entry)));

const onlyIn = (a, b) => [...a].filter((entry) => !b.has(entry)).sort();
const both = (a, b) => [
	...onlyIn(a, b).map((entry) => `Rabten ${entry}`),
	...onlyIn(b, a).map((entry) => `engine ${entry}`),
];

// Which of two months with one number carries the yearly day, named as the engine names them.
const inDoubledMonths = { leap: [], regular: [] };
for (const entry of printedYearly) {
	const date = isoToTibetan(Temporal.PlainDate.from(entry.slice(0, 10)), PHUGPA_A2_EXACT);
	const { month } = YEARLY[entry.slice(11)];
	if (monthsFor(date.year, PHUGPA_A2_EXACT).filter((m) => m.month === month).length === 2)
		inDoubledMonths[date.isLeapMonth ? "leap" : "regular"].push(entry);
}

const exactExample = engineMarks(yearlyRules, EXAMPLE, PHUGPA_A2_EXACT);
const found = {
	yearlyPrinted: printedYearly.size,
	monthlyPrinted: printedMonthly.size,
	yearlyAgainstExact: both(printedYearly, engineMarks(yearlyRules, RABTEN, PHUGPA_A2_EXACT)),
	yearlyAgainstRounded: both(printedYearly, engineMarks(yearlyRules, RABTEN, PHUGPA_A2_ROUNDED)),
	monthlyAgainstExact: both(printedMonthly, engineMarks(monthlyRules, RABTEN, PHUGPA_A2_EXACT)),
	monthlyAgainstRounded: both(printedMonthly, engineMarks(monthlyRules, RABTEN, PHUGPA_A2_ROUNDED)),
	yearlyInTheFirstOfTwoMonths: inDoubledMonths.leap.length,
	yearlyInTheSecondOfTwoMonths: inDoubledMonths.regular,
	yearlyOnlyRabtenUnderTheExamplesConventions: onlyIn(printedYearly, exactExample).length,
	yearlyOnlyEngineUnderTheExamplesConventions: onlyIn(exactExample, printedYearly).length,
};

const YEARLY_DIFFERENCES = [
	"Rabten 2084-03-07 Losar",
	"engine 2084-02-07 Losar",
	"engine 2087-12-31 Sangpo Chu Tsom",
];
const NEW_MOON_2066 = "engine 2066-10-18 new moon";
const expected = {
	yearlyPrinted: 1310,
	monthlyPrinted: 6246,
	yearlyAgainstExact: YEARLY_DIFFERENCES,
	yearlyAgainstRounded: YEARLY_DIFFERENCES,
	monthlyAgainstExact: [NEW_MOON_2066],
	monthlyAgainstRounded: [
		"Rabten 2025-11-20 new moon",
		"Rabten 2099-10-13 new moon",
		"engine 2025-11-19 new moon",
		NEW_MOON_2066,
		"engine 2099-10-14 new moon",
	],
	yearlyInTheFirstOfTwoMonths: 43,
	yearlyInTheSecondOfTwoMonths: ["2084-03-07 Losar"],
	yearlyOnlyRabtenUnderTheExamplesConventions: 86,
	yearlyOnlyEngineUnderTheExamplesConventions: 87,
};
let failed = false;
for (const [what, want] of Object.entries(expected)) {
	const got = found[what];
	const ok = JSON.stringify(got) === JSON.stringify(want);
	if (!ok) failed = true;
	const shown = Array.isArray(got) ? `${got.length}: ${got.slice(0, 10).join("; ")}` : got;
	console.log(`${ok ? "ok  " : "FAIL"} ${what}: ${shown}`);
}
process.exit(failed ? 1 : 0);
