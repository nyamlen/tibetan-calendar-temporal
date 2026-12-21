import { existsSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { OBSERVED, ONE_OFFS, settingFor } from "../scripts/evidence/holy-day-agreement/settings.ts";
import * as astrology from "../src/astrology/index.js";
import { isoToTibetan } from "../src/computation/conversion.js";
import { royalEraFromYear } from "../src/computation/epoch.js";
import * as root from "../src/index.js";
import * as observances from "../src/observances/index.js";
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../src/traditions/bhutan.js";
import { BHUTAN_UNPAIRED_LEAPS_IN_JANSON_YEARS } from "./fixtures/bhutan.js";
import { CROSS_VERSION_LEAP } from "./fixtures/cross-version-leap.js";
import { ESZTHOFF_DATES } from "./fixtures/crosscheck-eszthoff.js";
import { LOTSAWA_DATES } from "./fixtures/crosscheck-lotsawa.js";
import { STEINERT_DATES } from "./fixtures/crosscheck-steinert.js";
import { DRUKPA_APP_MONTHS, DRUKPA_APP_PLUS_MONTHS } from "./fixtures/drukpa-app.js";
import { FPMT_OBSERVANCES } from "./fixtures/fpmt-observances.js";
import {
	A2_DIVERGENCE_COUNTS,
	A2_DIVERGENCE_DATES,
	JANSON_EPOCH,
} from "./fixtures/janson-epoch.js";
import { LOSAR_DATES } from "./fixtures/losar.js";
import { RABTEN_YEARLY_DATES } from "./fixtures/rabten-holy-days.js";
import { RABTEN_SOJONG } from "./fixtures/rabten-sojong.js";
import { RGOB_DAYS } from "./fixtures/rgob.js";
import { YOGA_NAMES } from "./fixtures/yoga-names.js";
import {
	a2ForkDivergences,
	bhutanDayMismatches,
	bhutanStart,
	TRUSTED_DAYS,
	trustedEnd,
} from "./support/bhutan.js";
import { mismatchesIn } from "./support/crosscheck.js";
import {
	DRUKPA_APP_SQUARE_DATES,
	DRUKPA_CONVENTIONS,
	drukpaAppDays,
	squareDifferences,
} from "./support/drukpa-app.js";
import { fpmtMoonComparison, fpmtNumberingMismatches } from "./support/fpmt.js";
import { fpmtLabelComparison } from "./support/fpmt-config.js";
import {
	favorabilityContradictions,
	favorabilityDays,
	favorabilityDisagreements,
	mansionDays,
	mansionDisagreements,
} from "./support/fpmt-yoga.js";
import {
	CALENDARS,
	divergenceTable,
	holyDayTotals,
	type Occurrence,
	occurrences,
} from "./support/holy-day-divergence.js";
import { PAGE_NAMES, pageTable } from "./support/holy-day-page-tables.js";
import { A2_OF, printedColumns } from "./support/holy-day-settings.js";
import {
	engineLabelMarks,
	type LabelCalendar,
	labelDifferences,
} from "./support/label-calendars.js";
import { LOTSAWA, LOTSAWA_CONVENTIONS } from "./support/lotsawa-holy-days.js";
import { getObservancesChunked } from "./support/observances-chunked.js";
import {
	RABTEN_CONVENTIONS,
	RABTEN_MARKS,
	RABTEN_NEW_MOON_RULE,
	rabtenDifferences,
	rabtenEngineMarks,
} from "./support/rabten-holy-days.js";
import { STEINERT, STEINERT_CONVENTIONS } from "./support/steinert-holy-days.js";
import { thrownBy } from "./support/thrown.js";
import { VERSIONS } from "./support/versions.js";

/**
 * Every figure, window and count in `docs/why-trust-these-dates.md`.
 *
 * @remarks
 * That page ships to npm, and it is almost entirely windows, counts and agreement claims — the values
 * likeliest to drift. It had no suite until 2026-09-18, and the gap had cost four false statements:
 * a Bhutanese row count that included 273 days no test compares, a citation example claiming three
 * implementations over a year only one source reaches, four sources said to "overlap across the same
 * period" that share only two years, and three implementations said to side with the engine on a day
 * none of them has data for.
 *
 * The rules are `test/guide.test.ts`'s, and two more that the page's content forces.
 *
 * - **Read the page, never restate it.** Every figure is captured out of the prose or a table row and
 *   compared with a value **computed** from the fixtures and the engine.
 * - **Measure with the validation suites' own predicates**, from `test/support/`. A second definition
 *   of "agrees" would make the page and the suite two claims under one word.
 * - **Anchor windows to data.** `docs/development/testing.md` is checked as well, but second: two documents that
 *   share an error agree with each other.
 * - **Nothing numeric escapes classification.** Every digit and every number word on the page must lie
 *   inside a claim — asserted, or listed as not assertable with its reason — so a figure added later
 *   fails here until someone decides which it is.
 *
 * Matching runs on the page with every run of whitespace collapsed to one space, so a claim does not
 * break when a sentence is re-wrapped.
 */

const document = readFileSync(new URL("../docs/why-trust-these-dates.md", import.meta.url), "utf8");
const text = document.replace(/\s+/g, " ");
const testingDocument = readFileSync(
	new URL("../docs/development/testing.md", import.meta.url),
	"utf8",
);

// ---- formatting, in the page's own conventions ----------------------------------------------------

const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];
const plain = (iso: string) => Temporal.PlainDate.from(iso);
const monthName = (date: Temporal.PlainDate) => MONTHS[date.month - 1] as string;
/** "1 January 2022" — the prose form. */
const long = (date: Temporal.PlainDate) => `${date.day} ${monthName(date)} ${date.year}`;
/** "1 Jan 2022" — the table form. */
const short = (date: Temporal.PlainDate) =>
	`${date.day} ${monthName(date).slice(0, 3)} ${date.year}`;
const count = (n: number) => n.toLocaleString("en-US");

/**
 * The number words the page uses, and nothing else. A word missing from this table cannot be asserted,
 * which is the point: it has to be added deliberately.
 */
const NUMBER_WORDS: Record<number, string> = {
	1: "one",
	2: "two",
	3: "three",
	4: "four",
	5: "five",
	6: "six",
	7: "seven",
	8: "eight",
	9: "nine",
	10: "ten",
	25: "twenty-five",
	27: "twenty-seven",
	30: "thirty",
	34: "thirty-four",
	100: "hundred",
};
const word = (n: number) => NUMBER_WORDS[n] ?? `<${n} has no number word>`;

/** "just over six years": a window of at least that many whole years, and less than half a year more. */
function justOver(from: Temporal.PlainDate, to: Temporal.PlainDate): string {
	const length = from.until(to.add({ days: 1 }), { largestUnit: "years" });
	const over = length.months > 0 || length.days > 0;
	if (!over || length.months >= 6) return `<${length.toString()} is not "just over" a whole year>`;
	return `just over ${word(length.years)} years`;
}

function windowOf(rows: readonly { iso: string }[]) {
	const isos = rows.map((row) => row.iso).sort();
	return { first: plain(isos[0] as string), last: plain(isos[isos.length - 1] as string) };
}

// ---- the measurements the page quotes ---------------------------------------------------------------

interface Source {
	name: string;
	kind: "published almanac" | "independent implementation";
	rows: readonly { iso: string }[];
	/** The days the engine computes differently, by the validation suite's own predicate. */
	differing: readonly string[];
}

const PHUGPA_SOURCES: readonly Source[] = [
	{
		name: "FPMT monthly calendars",
		kind: "published almanac",
		rows: FPMT_OBSERVANCES,
		differing: fpmtNumberingMismatches().map((row) => row.iso),
	},
	...(
		[
			["Lotsawa House", LOTSAWA_DATES],
			["eszthoff", ESZTHOFF_DATES],
			["christian-steinert", STEINERT_DATES],
		] as const
	).map(([name, rows]) => ({
		name,
		kind: "independent implementation" as const,
		rows,
		differing: mismatchesIn(rows).map(({ expected }) => expected.iso),
	})),
];
const IMPLEMENTATIONS = PHUGPA_SOURCES.filter((s) => s.kind === "independent implementation");
const FULL_AGREEMENT = PHUGPA_SOURCES.filter((s) => s.differing.length === 0);
const sourceNamed = (name: string) => {
	const source = PHUGPA_SOURCES.find((s) => s.name === name);
	if (source === undefined) throw new Error(`no source named ${name}`);
	return source;
};
const agreeCell = (source: Source) =>
	source.differing.length === 0 ? "all" : count(source.rows.length - source.differing.length);

const PHUGPA_ROWS = PHUGPA_SOURCES.reduce((sum, s) => sum + s.rows.length, 0);
const UNION = new Set(PHUGPA_SOURCES.flatMap((s) => s.rows.map((row) => row.iso)));
const UNION_WINDOW = windowOf([...UNION].map((iso) => ({ iso })));
const OVERLAP = {
	first: PHUGPA_SOURCES.map((s) => windowOf(s.rows).first)
		.sort(Temporal.PlainDate.compare)
		.at(-1),
	last: PHUGPA_SOURCES.map((s) => windowOf(s.rows).last).sort(Temporal.PlainDate.compare)[0],
};

const LEAP_ROWS = CROSS_VERSION_LEAP.length * VERSIONS.length;
const LEAP_COMMENTED = CROSS_VERSION_LEAP.filter((row) => row.commented).map((row) => row.year);

const APP_DAYS = drukpaAppDays();
const APP_WINDOW = windowOf(APP_DAYS);
const appDifferences = (tradition: typeof root.PHUGPA_A2_EXACT) =>
	APP_DAYS.filter((row) => {
		const date = isoToTibetan(plain(row.iso), tradition);
		return date.month !== row.month || date.day !== row.day;
	}).map((row) => row.iso);

/** Both months of every doubled pair from 2000 to 2100 CE, the years Rabten Choeling's calendar shows. */
const doubledPairsShownByRabten = () => {
	const [first, last] = [plain("2000-01-01"), plain("2100-12-31")];
	let pairs = 0;
	for (let year = 2126; year <= 2227; year++) {
		const months = root.monthsFor(year, root.PHUGPA_A2_EXACT);
		for (const leap of months.filter((m) => m.isLeapMonth)) {
			const regular = months.find((m) => m.month === leap.month && !m.isLeapMonth);
			if (
				regular !== undefined &&
				Temporal.PlainDate.compare(leap.firstDay, first) >= 0 &&
				Temporal.PlainDate.compare(regular.lastDay, last) <= 0
			)
				pairs += 1;
		}
	}
	return pairs;
};

const TOTAL_ROWS =
	PHUGPA_ROWS + TRUSTED_DAYS + RGOB_DAYS.length + APP_DAYS.length + LOSAR_DATES.length + LEAP_ROWS;
/** The total as the page rounds it, always down: "More than" a round thousand never overstates it. */
const ROUNDED_TOTAL = { lead: "More than", figure: count(Math.floor(TOTAL_ROWS / 1000) * 1000) };

const LOSAR_WINDOW = windowOf(LOSAR_DATES.map((row) => ({ iso: row.losar })));

// The both-eras rule, stated on this page and in docs/development/testing.md's Tier 2 and asserted as the first
// claim below: a window states the Tibetan years it spans, the year holding its first day to
// the year holding its last. A year-only CE window spans 1 January of its first year to 31 December
// of its last; a window of Janson's Y years converts each end to the royal era.
const tibetanYears = (
	first: Temporal.PlainDate,
	last: Temporal.PlainDate,
	tradition = root.PHUGPA_A2_ROUNDED,
) => [isoToTibetan(first, tradition).year, isoToTibetan(last, tradition).year];
const wholeYears = (firstYear: number, lastYear: number, tradition = root.PHUGPA_A2_ROUNDED) =>
	tibetanYears(plain(`${firstYear}-01-01`), plain(`${lastYear}-12-31`), tradition);
const FPMT_WINDOW = windowOf(FPMT_OBSERVANCES);
const RABTEN_WINDOW = windowOf(RABTEN_SOJONG);

/**
 * The example's rules under FPMT's labels, measured by the validation suite's own predicate.
 * The monthly groups are the five rules that follow FPMT's day-number labels.
 */
const LABEL_RESIDUALS = fpmtLabelComparison().residuals;
const MONTHLY_GROUPS = ["medicine-buddha", "tara", "heruka-day+dakini-day", "dharma-protector-day"];
const MONTHLY_RESIDUAL_DAYS = [
	...new Set(
		LABEL_RESIDUALS.filter((r) => MONTHLY_GROUPS.some((g) => r.includes(` ${g}: `))).map((r) =>
			r.slice(0, 10),
		),
	),
];
const FPMT_NUMBERING_DAYS = sourceNamed("FPMT monthly calendars").differing;
const FIRE_PUJA_MISSES = LABEL_RESIDUALS.filter((r) => r.includes(" fire-puja: ")).length;

/** FPMT's sojongs that the example's rule does not put on the same day, and whether they form one run. */
const SOJONG_DEPARTURES = (() => {
	const dates = LABEL_RESIDUALS.filter((r) => r.endsWith(" sojong: fpmt")).map((r) =>
		r.slice(0, 10),
	);
	const printed = FPMT_OBSERVANCES.filter((row) => (row.labels ?? []).includes("Sojong")).map(
		(row) => row.iso,
	);
	const first = dates[0] ?? "";
	const last = dates.at(-1) ?? "";
	const inside = printed.filter((iso) => iso >= first && iso <= last);
	return {
		dates,
		contiguous: inside.length === dates.length,
		years: [...new Set(dates.map((iso) => plain(iso).year))],
	};
})();
const RGOB_WINDOW = windowOf(RGOB_DAYS);
const LOTSAWA_WINDOW = windowOf(LOTSAWA_DATES);

/** Every leap month the engine puts inside the Phugpa union window, as `year/month`. */
function leapMonthsIn(isos: Iterable<string>): Set<string> {
	const found = new Set<string>();
	for (const iso of isos) {
		const date = isoToTibetan(plain(iso));
		if (date.isLeapMonth) found.add(`${date.year}/${date.month}`);
	}
	return found;
}

/** The day-number difference on each day a source differs, as a set: the page says "one". */
function dayDifferences(
	rows: readonly { iso: string; day: number }[],
	differing: readonly string[],
) {
	return new Set(
		rows
			.filter((row) => differing.includes(row.iso))
			.map((row) => Math.abs(isoToTibetan(plain(row.iso)).day - row.day)),
	);
}
const onlyValue = (values: Set<number>) =>
	values.size === 1 ? word([...values][0] as number) : `<${[...values].join(", ")}>`;

/** The page's residual shape: one year far above the others, which come before it. */
const MANSION_BY_YEAR = (() => {
	const byYear = new Map<number, number>();
	for (const day of mansionDisagreements()) {
		const year = plain(day.iso).year;
		byYear.set(year, (byYear.get(year) ?? 0) + 1);
	}
	return byYear;
})();
const pct = (agreed: number, of: number) => ((100 * agreed) / of).toFixed(1);

/** RGoB's featured days, read through the engine rather than off the fixture's notes. */
const RGOB_FEATURES = (() => {
	let skipped = 0;
	let doubled = 0;
	let losar = 0;
	for (const row of RGOB_DAYS) {
		const date = isoToTibetan(plain(row.iso), BHUTAN_A2_ROUNDED);
		const previous = isoToTibetan(plain(row.iso).subtract({ days: 1 }), BHUTAN_A2_ROUNDED);
		if (previous.month === date.month && date.day - previous.day === 2) skipped += 1;
		if (date.isLeapDay) doubled += 1;
		if (date.month === 1 && date.day === 1 && !date.isLeapMonth) losar += 1;
	}
	return { skipped, doubled, losar };
})();

/** The section of the page between two markers, in its original line structure. */
function between(start: RegExp, end: RegExp): string {
	const from = start.exec(document);
	if (from === null) return "";
	const rest = document.slice(from.index + from[0].length);
	const to = end.exec(rest);
	return to === null ? "" : rest.slice(0, to.index);
}
const paragraphs = (section: string) =>
	section.split(/\n\s*\n/).filter((piece) => piece.trim() !== "");

// Rabten Choeling's holy days against the engine, computed once for the claims that quote them.
let rabtenDifferencesMemo: string[] | undefined;
function rabtenComparison(): string[] {
	rabtenDifferencesMemo ??= rabtenDifferences(rabtenEngineMarks(RABTEN_CONVENTIONS));
	return rabtenDifferencesMemo;
}

// ---- the claims ------------------------------------------------------------------------------------

interface Claim {
	/** What the claim says, which is what a failure reports. */
	what: string;
	pattern: RegExp;
	/** The computed values its capture groups must read, in order. */
	expected?: () => readonly (string | number)[];
	/** Why it cannot be asserted. A claim has this or `expected`, never both. */
	notAssertable?: string;
}

// The Drukpa app's, Steinert's and Lotsawa House's holy days against the engine, by the validation
// suites' own predicates, computed once for the claims that quote them.
let squaresMemo: string[] | undefined;
const drukpaSquares = () => {
	squaresMemo ??= squareDifferences(DRUKPA_CONVENTIONS);
	return squaresMemo;
};
const labelMemo = new Map<string, string[]>();
const labelComparison = (calendar: LabelCalendar, conventions: typeof STEINERT_CONVENTIONS) => {
	const known = labelMemo.get(calendar.name);
	if (known !== undefined) return known;
	const differences = labelDifferences(calendar, engineLabelMarks(calendar, conventions));
	labelMemo.set(calendar.name, differences);
	return differences;
};
/** The rows a label calendar compares, as `labelDifferences` reads them, and the rows it ignores. */
const comparedRows = (calendar: LabelCalendar) =>
	calendar.rows.filter((row) => Object.hasOwn(calendar.rules, row.label));
const ignoredRows = (calendar: LabelCalendar) =>
	calendar.rows.filter((row) => Object.hasOwn(calendar.ignored, row.label));
/** A `doubledDay` or `skippedDay` value as the page words it. */
const sideWord = (choice: string | undefined) =>
	({ first: "first", second: "second", preceding: "before", following: "after" })[choice ?? ""] ??
	`<${choice}>`;
const fromOf = (calendar: LabelCalendar) => plain(calendar.from);
const toOf = (calendar: LabelCalendar) => plain(calendar.to);

// ---- "Where the calendars put a holy day on different days" ----

/** A sentence of the page word for word, each `{}` a value its claim computes. */
const said = (sentence: string) =>
	new RegExp(
		sentence
			.split("{}")
			.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
			// Short, and never past a sentence's end: an open `.+?` would stretch from an earlier match of
			// the first words, and its span would then hide every unclassified figure in between.
			.join("((?:(?!\\. ).){1,80}?)"),
	);
const FINDINGS =
	"https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/sources/calendar-findings.md";

/** What compare.mjs measured from the century recordings, which stay outside the repository. */
const RECORDED: {
	readonly placements: {
		readonly drukpa: {
			readonly skipped: Readonly<Record<string, Readonly<Record<string, number>>>>;
		};
	};
	readonly numberedDifferently: Readonly<Record<string, readonly string[]>>;
	readonly numberingEffect: Readonly<
		Record<
			"steinert" | "fpmt",
			Readonly<Record<"dayEarlier" | "onlyPrinted" | "notPrinted" | "other", readonly string[]>>
		>
	>;
	readonly byHolyDay: readonly {
		readonly scope: string;
		readonly result: Readonly<
			Record<string, Readonly<Record<string, { readonly differing: readonly string[] }>>>
		>;
	}[];
} = JSON.parse(
	readFileSync(
		new URL("../scripts/evidence/holy-day-agreement/recorded-results.json", import.meta.url),
		"utf8",
	),
);

/** The value, or a marker that fails the claim and says why. */
const when = (holds: boolean, value: string | number, why: string) => (holds ? value : `<${why}>`);
const named = (keys: readonly string[]): Occurrence[] =>
	keys.map((key) => {
		const column = key.split(" ")[1] as Parameters<typeof occurrences>[0];
		const found = occurrences(column).find((o) => o.key === key);
		if (found === undefined) throw new Error(`no occurrence ${key}`);
		return found;
	});
const rowName = (r: { column: string; causes: readonly string[] }) => `${r.column} ${r.causes}`;
const isYearly = (column: string) => !/^d\d+$/.test(column);
const dayNumber = (iso: string, tradition = root.PHUGPA_A2_ROUNDED) =>
	isoToTibetan(plain(iso), tradition).day;
/** christian-steinert's differently numbered days: the date, its number and the engine's. */
const steinertNumbers = () =>
	(RECORDED.numberedDifferently.steinert ?? []).map((entry) => {
		const [, iso = "", own, engine] = /^(\S+) (\d+), the engine (\d+)$/.exec(entry) ?? [];
		return { iso, own: Number(own), engine: Number(engine) };
	});
/** Those on which two lunar days end: the engine's next number is two higher. */
const endsTwoLunarDays = ({ iso, engine }: { iso: string; engine: number }) =>
	(dayNumber(plain(iso).add({ days: 1 }).toString()) - engine + 30) % 30 === 2;
const dayAndMonth = (iso: string) => `${plain(iso).day} ${monthName(plain(iso))}`;
const both = (days: readonly string[]) => {
	const [a, b] = days.map(plain);
	if (a === undefined || b === undefined || days.length !== 2) return `<${days}>`;
	return `${a.day} and ${b.day} ${monthName(b)} ${b.year}`;
};
/** The two days of a doubled occurrence, under the rounded value christian-steinert follows. */
const doubledDays = (key: string) => {
	const [o] = named([key]);
	return o?.kinds.rounded.includes("doubled") ? o.span : [];
};
const LOSAR_YEARS = Array.from({ length: 101 }, (_, i) => 2127 + i);
const PHUGPA_CONFIGS = [root.PHUGPA_A2_ROUNDED, root.PHUGPA_A2_EXACT];

/** Every setting `settings.ts` lists as seen in the century and never predicted. */
const OBSERVED_SETTINGS = Object.values(OBSERVED).flatMap(({ byColumn, ...own }) => [
	...Object.keys(own),
	...Object.values(byColumn ?? {}).flatMap((column) => Object.keys(column)),
]);

const totalOf = (column: string) => {
	const total = holyDayTotals().find((t) => t.column === column);
	if (total === undefined) throw new Error(`no holy day ${column}`);
	return total;
};
const rowsOf = (column: string, causes?: string) =>
	divergenceTable().filter(
		(r) => r.column === column && (causes === undefined || r.causes.join() === causes),
	);

const HOLY_DAY_CLAIMS: readonly Claim[] = [
	{
		what: "the summary's window, and agreement on an ordinary date",
		pattern: said(
			"**In short**, over {}–{} CE (Tibetan {}–{}), with each calendar's settings: - **On an ordinary date the calendars {}**, on every holy day.",
		),
		expected: () => {
			const plainRows = divergenceTable().filter((r) => r.causes.length === 0);
			const agree = plainRows.length === 12 && plainRows.every((r) => r.differ === 0);
			return [2000, 2100, ...wholeYears(2000, 2100), when(agree, "agree", "they differ")];
		},
	},
	{
		what: "the summary of Losar",
		pattern: said(
			"**Losar differs in {} of {} years.** In {}, day 1 is doubled and the calendars are {} apart; in {}, the first month is doubled and Lotsawa House prints Losar in both, {} apart; in {} day 1 is skipped in a doubled first month.",
		),
		expected: () => {
			const [doubled] = rowsOf("losar", "doubled");
			const [month] = rowsOf("losar", "yearlyMonth");
			const [skipped] = rowsOf("losar", "skipped,yearlyMonth");
			const total = totalOf("losar");
			if (!doubled || !month || !skipped) return ["<a row is missing>"];
			const whole = doubled.differ + month.differ + skipped.differ === total.differ;
			return [
				when(whole, total.differ, "another cause"),
				total.of,
				doubled.differ,
				when(Object.keys(doubled.distances).join() === "oneDay", "one day", "farther"),
				month.differ,
				when(Object.keys(month.distances).join() === "aboutAMonth", "about a month", "other"),
				named(skipped.differing)
					.map((o) => plain(o.span[0] as string).year)
					.join(),
			];
		},
	},
	{
		what: "the summary of the other yearly holy days",
		pattern: said(
			"**The other yearly holy days differ only on a doubled or skipped day, and always by {}**: Lhabab Düchen in {} of {} years, Saga Dawa Düchen and Chökhor Düchen in {}, Chötrul Düchen in {} and Je Tsongkhapa's day in {}.",
		),
		expected: () => {
			const others = ["lhabab", "sagaDawa", "chokhor", "chotrul", "tsongkhapa"];
			const differing = others.flatMap((c) => rowsOf(c)).filter((r) => r.differ > 0);
			const asSaid = differing.every(
				(r) =>
					(r.causes.includes("doubled") || r.causes.includes("skipped")) &&
					Object.keys(r.distances).join() === "oneDay",
			);
			const [lhabab, sagaDawa, chokhor, chotrul, tsongkhapa] = others.map(totalOf);
			return [
				when(asSaid, "one day", "another cause or distance"),
				lhabab?.differ ?? "",
				lhabab?.of ?? "",
				when(sagaDawa?.differ === chokhor?.differ, chokhor?.differ ?? "", "two figures"),
				chotrul?.differ ?? "",
				tsongkhapa?.differ ?? "",
			];
		},
	},
	{
		what: "the summary of the monthly practice days",
		pattern: said(
			"**The monthly practice days differ on every doubled or skipped day but {}.** So each differs in about {} to {} months of every hundred: day {} least often, in {} of {} months, and day {} most often, in {}.",
		),
		expected: () => {
			const totals = holyDayTotals()
				.filter((t) => !isYearly(t.column))
				.sort((a, b) => a.differ - b.differ);
			const [least, most] = [totals[0], totals.at(-1)];
			if (least === undefined || most === undefined) return ["<no monthly day>"];
			const irregular = totals
				.flatMap((t) => occurrences(t.column))
				.filter((o) => o.causes.includes("doubled") || o.causes.includes("skipped")).length;
			const differ = totals.reduce((sum, t) => sum + t.differ, 0);
			return [
				word(irregular - differ),
				Math.round((100 * least.differ) / least.of),
				Math.round((100 * most.differ) / most.of),
				least.column.slice(1),
				least.differ,
				count(least.of),
				most.column.slice(1),
				most.differ,
			];
		},
	},
	{
		what: "the summary of a₂",
		pattern: said("**The two values of `a₂` matter for {} new moons and for {} yearly holy day.**"),
		expected: () => {
			const rows = divergenceTable().filter((r) => r.causes.includes("a2") && r.differ > 0);
			const moons = rows.filter((r) => r.column === "d30").reduce((n, r) => n + r.differ, 0);
			const yearly = rows.some((r) => isYearly(r.column));
			return [
				when(
					rows.every((r) => r.column === "d30"),
					word(moons),
					"another day",
				),
				when(!yearly, "no", "a"),
			];
		},
	},
	{
		what: "the calendars compared, the cases they differ in, and agreement outside them",
		pattern: said(
			"On most dates the {} calendars above put the holy days below on the same day. They can differ in {} cases:",
		),
		expected: () => {
			const plainRows = divergenceTable().filter((r) => r.causes.length === 0);
			return [
				when(
					plainRows.length === 12 && plainRows.every((r) => r.differ === 0),
					word(CALENDARS.length),
					"they differ on a plain date",
				),
				word(
					new Set(divergenceTable().flatMap((r) => r.causes.filter((cause) => cause !== "a2")))
						.size,
				),
			];
		},
	},
	{
		what: "what a doubled day is",
		pattern: said(
			"**A doubled day**: two calendar days have the same number. Each calendar has its own setting for which one it keeps.",
		),
		notAssertable: "a definition",
	},
	{
		what: "what a doubled month is",
		pattern: said(
			"**A doubled month**: two months of the year have the same number. A yearly holy day can be kept in the first, the second or both.",
		),
		notAssertable: "a definition",
	},
	{
		what: "the other ways the calendars differ",
		pattern: said(
			"now and then because of the two values of `a₂`, and in christian-steinert's calendar by another rule, described after the tables. Outside these cases, every calendar that marks one of the holy days in the tables marks it on the same day.",
		),
		notAssertable: "introduces what the claims below assert",
	},
	{
		what: "the tables' window",
		pattern: said(
			"The tables are computed by this package over {}–{} CE (Tibetan {}–{}). Each calendar is given the settings read from its dates and its own value of `a₂`: `PHUGPA_A2_ROUNDED` for {}, {} and {}, `PHUGPA_A2_EXACT` for {} and {}.",
		),
		expected: () => [
			2000,
			2100,
			...wholeYears(2000, 2100),
			...PHUGPA_CONFIGS.flatMap((config) =>
				CALENDARS.filter((c) => A2_OF[c] === config).map((c) => PAGE_NAMES[c]),
			),
		],
	},
	{
		what: "how the tables' rows and distances are read",
		pattern: said(
			'divide that count by cause: one with several causes is counted once, in the row of its combination.** "How far apart" is the largest distance between any two of the calendars; "one marks nothing" means that at least one of them has no such day that month.',
		),
		notAssertable:
			"says how the table is read; test/holy-day-divergence.test.ts holds the counting",
	},
	{
		what: "which year a row's example is",
		pattern: said("and is the row's first after 2026 CE, or its only one."),
		notAssertable: "exampleOf in test/support/holy-day-page-tables.ts chooses by it, or throws",
	},
	{
		what: "the table of the yearly holy days",
		pattern: /(\| Holy day \| Where its date falls .+?\|) With these settings/,
		expected: () => [pageTable("yearly").join(" ")],
	},
	{
		what: "what a doubled month moves",
		pattern: said(
			"With these settings a doubled month moves only Losar, and only for {}, which prints it in both months; the other {} keep a yearly holy day in the first of the two. Losar {}, described below, is the one exception.",
		),
		expected: () => {
			const moved = CALENDARS.filter((c) => settingFor(c, "losar").yearlyMonth === "both");
			const others = CALENDARS.filter((c) => settingFor(c, "losar").yearlyMonth === "first");
			const monthOnly = divergenceTable().filter((r) => r.causes.join() === "yearlyMonth");
			const onlyLosar = monthOnly.every((r) => (r.column === "losar") === r.differ > 0);
			const yearlyOneOffs = new Set(
				Object.values(ONE_OFFS)
					.flat()
					.filter((key) => isYearly(key.split(" ")[1] as string)),
			);
			return [
				when(onlyLosar, moved.map((c) => PAGE_NAMES[c]).join(), "another holy day moves"),
				word(others.length),
				[...yearlyOneOffs].map((key) => Number(key.split(" ")[0]) - 127).join(),
			];
		},
	},
	{
		what: "the monthly days in a doubled month",
		pattern: said(
			"A doubled month causes no difference here: every calendar keeps these days in {} months, each by its own setting for a doubled or skipped day.",
		),
		expected: () => {
			const unmarked = CALENDARS.flatMap((c) =>
				printedColumns(c)
					.filter((column) => !isYearly(column))
					.flatMap((column) =>
						occurrences(column).filter(
							(o) =>
								o.kinds.rounded.length + o.kinds.exact.length === 0 && o.marks[c]?.length !== 1,
						),
					),
			);
			return [when(unmarked.length === 0, "both", `${unmarked.length} not marked`)];
		},
	},
	{
		what: "the table of the monthly practice days",
		pattern: /(\| Day of the month \| Where it falls .+?\|) \*\*How little/,
		expected: () => [pageTable("monthly").join(" ")],
	},
	{
		what: "how many of the dates the two values of a₂ number differently",
		pattern: said(
			"Over the whole century the two values number only {} of these dates differently, {} of them a yearly holy day. The calendars differ on {} of the four, the new moons of {} and {}.",
		),
		expected: () => {
			const moved = [...new Set(divergenceTable().map((r) => r.column))]
				.flatMap((column) => occurrences(column))
				.filter((o) => o.causes.includes("a2"));
			const differing = named(
				divergenceTable()
					.filter((r) => r.causes.includes("a2"))
					.flatMap((r) => r.differing),
			);
			return [
				word(moved.length),
				when(!moved.some((o) => isYearly(o.column)), "none", "a yearly one"),
				word(differing.length),
				...differing.map((o) => {
					const date = plain(o.span[0] as string);
					return when(o.column === "d30", `${monthName(date)} ${date.year}`, `${o.key}`);
				}),
			];
		},
	},
	{
		what: "who marks which holy days",
		pattern: said(
			"Lotsawa House marks no yearly one but Losar, Rabten Choeling has no practice on day {}, and the Drukpa app is left out for Saga Dawa Düchen and Je Tsongkhapa's day, because no name was read on those dates.",
		),
		expected: () => {
			const lacks = (c: (typeof CALENDARS)[number]) =>
				[...new Set(divergenceTable().map((r) => r.column))].filter(
					(column) => !printedColumns(c).includes(column),
				);
			const asSaid =
				lacks("lotsawa").join() === "chotrul,sagaDawa,chokhor,lhabab,tsongkhapa" &&
				lacks("drukpa").join() === "sagaDawa,tsongkhapa" &&
				lacks("steinert").length + lacks("fpmt").length === 0;
			return [when(asSaid, lacks("rabten").join().slice(1), "other holy days are missing")];
		},
	},
	{
		what: "what FPMT's years do not show",
		pattern: said(
			'FPMT\'s {} years have no yearly holy day on a skipped day; its [published guidance](https://fpmt.org/media/resources/dharma-dates/dates-explained/) says such days are "usually celebrated on the preceding day".',
		),
		expected: () => {
			const unseen = divergenceTable().filter((r) => r.notSeen.length > 0);
			const skippedYearly = divergenceTable().filter(
				(r) => isYearly(r.column) && r.causes.includes("skipped"),
			);
			const onlyFpmt = unseen.every((r) => r.notSeen.join() === "fpmt");
			return [
				when(
					onlyFpmt &&
						unseen.map(rowName).join("|") === skippedYearly.map(rowName).join("|") &&
						unseen.length > 0,
					word(FPMT_WINDOW.last.year - FPMT_WINDOW.first.year + 1),
					"another case is not seen",
				),
			];
		},
	},
	{
		what: "which settings rest on another day's",
		pattern: said(
			'A setting seen on one monthly practice day is taken to hold for the calendar\'s others unless they show otherwise, and one seen on a yearly holy day for its other yearly ones: FPMT\'s "no day" on a skipped {} or {} is read from days {} and {}, and its yearly "second day", like the Drukpa app\'s yearly "first day", from one case, Chökhor Düchen {}.',
		),
		expected: () => {
			const inWindow = (o: Occurrence) =>
				o.span.every((iso) => iso >= "2022-01-04" && iso <= "2026-12-28");
			const skippedIn = (["d8", "d10", "d25", "d29"] as const).map((column) => ({
				day: column.slice(1),
				seen: occurrences(column).some((o) => {
					const numbered = FPMT_OBSERVANCES.filter((row) => o.span.includes(row.iso));
					return (
						inWindow(o) &&
						o.causes.includes("skipped") &&
						numbered.every((row) => row.day === dayNumber(row.iso))
					);
				}),
			}));
			const doubledYearly = (
				["losar", "chotrul", "sagaDawa", "chokhor", "lhabab", "tsongkhapa"] as const
			)
				.flatMap((column) => occurrences(column))
				.filter((o) => inWindow(o) && o.causes.includes("doubled") && o.marks.fpmt?.length === 1);
			return [
				...skippedIn.filter((c) => !c.seen).map((c) => c.day),
				...skippedIn.filter((c) => c.seen).map((c) => c.day),
				doubledYearly
					.map((o) => when(o.column === "chokhor", o.span[0]?.slice(0, 4) ?? "", o.key))
					.join(),
			];
		},
	},
	{
		what: "the windows the settings are read from",
		pattern: said(
			"FPMT's are read from {}–{} CE (Tibetan {}–{}), and Rabten Choeling's from the whole century. The Drukpa app's are read from its {} months above and from {}, whose {} is its only yearly holy day seen on a skipped day.",
		),
		expected: () => [
			FPMT_WINDOW.first.year,
			FPMT_WINDOW.last.year,
			...tibetanYears(FPMT_WINDOW.first, FPMT_WINDOW.last),
			word(DRUKPA_APP_MONTHS.length),
			...(() => {
				const seen = Object.entries(RECORDED.placements.drukpa.skipped).filter(([c]) =>
					isYearly(c),
				);
				const days = occurrences("chotrul")
					.filter((o) => o.kinds.exact.includes("skipped"))
					.map((o) => (o.marks.drukpa ?? [""])[0] as string)
					.filter((iso) => iso >= "2023-01-01" && iso <= "2030-12-31");
				const [iso = ""] = days;
				const outside = !DRUKPA_APP_MONTHS.some((m) => iso.startsWith(m.yearMonth));
				const [[column, values] = ["", {}], ...more] = seen;
				const once = Object.values(values).join() === "1" && more.length === 0;
				return [
					when(
						days.length === 1 && outside,
						`${monthName(plain(iso))} ${plain(iso).year}`,
						"among the months above",
					),
					when(once && column === "chotrul", "Chötrul Düchen", `${seen}`),
				];
			})(),
		],
	},
	{
		what: "the settings seen only in the century",
		pattern: said(
			"then checked against the whole century. {} were seen only there: christian-steinert prints no new moon when day {} is skipped, and Lotsawa House prints Losar in {} months when the first month is doubled.",
		),
		expected: () => [
			word(OBSERVED_SETTINGS.length),
			when(settingFor("steinert", "d30").skipped === "omit", 30, "it prints one"),
			settingFor("lotsawa", "losar").yearlyMonth,
		],
	},
	{
		what: "what losarFor gives where day 1 or month 1 is irregular",
		pattern: said(
			"`losarFor` gives the day after the last day of the old year, which is how Janson defines the new year. So it is the {} of the two days when day 1 is doubled, the day {} when day 1 is skipped, and in the {} month when the first month is doubled.",
		),
		expected: () => {
			const bad: string[] = [];
			const seen = { doubled: 0, skipped: 0, month: 0 };
			for (const config of PHUGPA_CONFIGS)
				for (const year of LOSAR_YEARS) {
					const iso = root.losarFor(year, config).isoDate;
					const [before, on, next] = [-1, 0, 1].map((days) =>
						isoToTibetan(iso.add({ days }), config),
					);
					if (before?.year !== year - 1 || on?.year !== year || on.month !== 1) bad.push(`${year}`);
					if (on?.day === 1 && next?.day === 1) seen.doubled++;
					if (on?.day === 2) seen.skipped++;
					if (root.leapMonthNumberFor(year, config) === 1) {
						seen.month++;
						if (!on?.isLeapMonth) bad.push(`${year}: not the first month`);
					}
				}
			const holds = bad.length === 0 && seen.doubled > 0 && seen.skipped > 0 && seen.month > 0;
			return holds ? ["first", "after", "first"] : [`<${bad}>`];
		},
	},
	{
		what: "the conventions a caller sets",
		pattern: said(
			"the choice is the caller's: [the {} conventions](guide.md#the-three-conventions)",
		),
		expected: () => [word(["doubledDay", "skippedDay", "leapMonth"].length)],
	},
	{
		// test/holy-day-divergence.test.ts, "the printed and computed disagreements coincide", holds the
		// comparison itself; the claims below hold the two things set apart.
		what: "what the comparison with the printed calendars sets apart",
		pattern: said(
			"where they differ from each other is what the tables say, apart from two things.",
		),
		notAssertable: "held by test/holy-day-divergence.test.ts",
	},
	{
		what: "christian-steinert's differently numbered days",
		pattern: said(
			`The first is that christian-steinert's day number is {} higher than the engine's on [{} of the century's {} days](${FINDINGS}#christian-steinert-numbers-545-days-of-the-century-differently-from-the-engine)`,
		),
		expected: () => {
			const days = steinertNumbers();
			const apart = new Set(days.map((d) => (d.own - d.engine + 30) % 30));
			const current = days.every((d) => dayNumber(d.iso) === d.engine);
			return [
				when(current, [...apart].map(word).join(), "the engine's numbers have changed"),
				count(days.length),
				count(plain("2000-01-01").until("2101-01-01", { largestUnit: "days" }).days),
			];
		},
	},
	{
		what: "what its numbering does to its holy days",
		pattern: said(
			"So {} of them, {} of them yearly, fall one day earlier than in the tables; and in {} of the {} months whose day {} the engine skips, christian-steinert has a day 30 and prints the new moon on it.",
		),
		expected: () => {
			const { dayEarlier, onlyPrinted, other } = RECORDED.numberingEffect.steinert;
			const skipped = occurrences("d30").filter((o) => o.kinds.rounded.includes("skipped"));
			return [
				when(other.length === 0, dayEarlier.length, "marks elsewhere"),
				dayEarlier.filter((key) => isYearly(key.split(" ")[1] as string)).length,
				when(
					onlyPrinted.every((key) => skipped.some((o) => o.key === key)),
					onlyPrinted.length,
					"another date",
				),
				skipped.length,
				30,
			];
		},
	},
	{
		what: "the days two lunar days end on, and the others",
		pattern: said(
			"On {} of the {} days two lunar days end on the same calendar day: christian-steinert gives it the number of the second, and the engine the number of the first, by Janson's rule quoted [above](#the-tibetan-phugpa-calendar). The other {} all fall between {} and {} July; what causes them is not known.",
		),
		expected: () => {
			const days = steinertNumbers();
			const others = days.filter((d) => !endsTwoLunarDays(d));
			const july = others.map((d) => plain(d.iso)).filter((d) => d.month === 7);
			return [
				days.length - others.length,
				days.length,
				when(july.length === others.length, others.length, "not all in July"),
				Math.min(...july.map((d) => d.day)),
				Math.max(...july.map((d) => d.day)),
			];
		},
	},
	{
		what: "the count of single dates",
		pattern: said(
			"The second is {} single dates that a calendar prints differently from its other dates of the same kind:",
		),
		expected: () => [
			word(
				new Set([
					...ONE_OFFS.steinert,
					...ONE_OFFS.lotsawa,
					...ONE_OFFS.rabten,
					...RECORDED.numberingEffect.steinert.notPrinted,
				]).size,
			),
		],
	},
	{
		what: "Losar 2084",
		pattern: said(
			`**Losar {} (Tibetan {}).** The first month is doubled, and the first of the two has no day 1. \`losarFor\` gives {}, the day after the old year ends. Lotsawa House prints Losar on {} and {}, as in the table; Rabten Choeling prints it on [{}](${FINDINGS}#rabten-choeling-puts-losar-2084-in-the-second-month-1), day {} of the second month, and christian-steinert prints [no New Year](${FINDINGS}#christian-steinert-prints-no-tibetan-new-year-in-2084).`,
		),
		expected: () => {
			const [o] = named(["2211 losar"]);
			const losar = root.losarFor(2211);
			const rabten = rabtenComparison().find(
				(d) => d.startsWith("Rabten ") && d.endsWith(" Losar"),
			);
			const printed = rabten?.slice(7, 17) ?? "";
			const second = isoToTibetan(plain(printed), root.PHUGPA_A2_EXACT);
			const oneOff =
				ONE_OFFS.steinert.includes("2211 losar") && !ONE_OFFS.lotsawa.includes("2211 losar");
			return [
				losar.isoDate.year,
				2211,
				when(
					losar.isLeapMonth && losar.day === 2,
					dayAndMonth(losar.isoDate.toString()),
					"regular",
				),
				...(o?.marks.lotsawa ?? []).map(dayAndMonth),
				dayAndMonth(printed),
				when(oneOff && second.month === 1 && !second.isLeapMonth, second.day, "elsewhere"),
			];
		},
	},
	{
		what: "the new moon of October 2066",
		pattern: said(
			`**The new moon of {}.** Day {} is skipped. Rabten Choeling puts its other new moons with a skipped day 30 on the day before, which the engine gives as {}; it prints [no new moon that month](${FINDINGS}#rabten-choeling-prints-nothing-on-two-skipped-dates-where-its-rule-elsewhere-moves-the-day).`,
		),
		expected: () => {
			const [key, ...more] = ONE_OFFS.rabten.filter((k) => k.endsWith(" d30"));
			const [o] = named([key ?? ""]);
			const [iso = "", ...rest] = o?.marks.rabten ?? [];
			const printed = [...RABTEN_MARKS].some(
				(mark) => mark.startsWith(iso) && /new moon/.test(mark),
			);
			const alone = more.length === 0 && rest.length === 0 && !printed;
			return [
				when(alone, `${monthName(plain(iso))} ${plain(iso).year}`, "not one new moon"),
				when(o?.kinds.exact.includes("skipped") === true, 30, "not skipped"),
				dayAndMonth(iso),
			];
		},
	},
	{
		what: "christian-steinert's four doubled days",
		pattern: said(
			`**{} doubled days.** christian-steinert prints the practice on [both days](${FINDINGS}#christian-steinert-marks-both-days-of-four-doubled-dates): day {} on {}, and day {} on {}. On other doubled days it prints it on the {}, and that is the day the engine gives with \`doubledDay\` set to \`'second'\`; \`'both'\` gives the two.`,
		),
		expected: () => {
			const keys = ONE_OFFS.steinert.filter((key) => !key.endsWith(" losar"));
			const on = (column: string) => keys.filter((key) => key.endsWith(` ${column}`));
			return [
				word(keys.length),
				25,
				on("d25")
					.map((key) => both(doubledDays(key)))
					.join(", ")
					.replace(/, (?=[^,]*$)/, " and "),
				30,
				...on("d30").map((key) => both(doubledDays(key))),
				settingFor("steinert", "d25").doubled,
			];
		},
	},
	{
		what: "the three practices christian-steinert does not print",
		pattern: said(
			`**{} practices.** christian-steinert prints [no practice](${FINDINGS}#christian-steinert-prints-no-practice-on-three-of-its-days-25-and-29) on {} and {}, which it numbers {}, and on {}, which it numbers {}. In its other months it prints one on those numbers. The engine gives day 29 on {} and day 25 on {}; in {} day 29 is doubled, and \`'second'\` gives {}.`,
		),
		expected: () => {
			const { notPrinted } = RECORDED.numberingEffect.steinert;
			const [a, tsog, c, ...more] = named(notPrinted);
			if (!a || !tsog || !c || more.length > 0) return [`<${notPrinted}>`];
			const engine = (o: Occurrence) => o.marks.steinert?.[0] ?? "";
			// Its own numbers: the engine's, but for the days RECORDED lists.
			const own = (iso: string) =>
				steinertNumbers().find((d) => d.iso === iso)?.own ?? dayNumber(iso);
			const [firstHalf = ""] = c.span;
			return [
				word(notPrinted.length),
				long(plain(engine(a))),
				long(plain(firstHalf)),
				when(own(engine(a)) === own(firstHalf), own(firstHalf), "two numbers"),
				long(plain(engine(tsog))),
				own(engine(tsog)),
				long(plain(engine(a))),
				long(plain(engine(tsog))),
				when(
					c.kinds.rounded.includes("doubled"),
					`${monthName(plain(firstHalf))} ${plain(firstHalf).year}`,
					"not doubled",
				),
				dayAndMonth(engine(c)),
			];
		},
	},
	{
		what: "the count of FPMT's single dates",
		pattern: said("FPMT's {} years have {} more, and the Drukpa app's months {}:"),
		expected: () => {
			const { dayEarlier, onlyPrinted, notPrinted, other } = RECORDED.numberingEffect.fpmt;
			return [
				word(FPMT_WINDOW.last.year - FPMT_WINDOW.first.year + 1),
				word(
					ONE_OFFS.fpmt.length +
						dayEarlier.length +
						onlyPrinted.length +
						notPrinted.length +
						other.length,
				),
				when(ONE_OFFS.drukpa.length === 0, "none", "some"),
			];
		},
	},
	{
		what: "FPMT's new moon of November 2025",
		pattern: said(
			`**The new moon of {}.** FPMT's new-moon icon is on [both {} November](${FINDINGS}#fpmt-prints-no-tsog-or-protector-puja-on-a-skipped-25-or-29), the two days numbered {}. On its other {} doubled days 30 the icon is on the {}, the day the engine gives with \`'second'\`.`,
		),
		expected: () => {
			const icons = new Set(
				FPMT_OBSERVANCES.filter((row) => row.moon === "new").map((row) => row.iso),
			);
			const doubled = occurrences("d30").filter(
				(o) =>
					o.kinds.rounded.includes("doubled") &&
					o.span.every((iso) => FPMT_OBSERVANCES.some((row) => row.iso === iso)),
			);
			const days = (o: Occurrence) => o.span.filter((iso) => dayNumber(iso) === 30);
			const twice = doubled.filter((o) => days(o).every((iso) => icons.has(iso)));
			const second = doubled.filter(
				(o) => !icons.has(days(o)[0] ?? "") && icons.has(days(o)[1] ?? ""),
			);
			const [o] = twice;
			if (o === undefined || twice.length !== 1) return [`<${twice.length} with two icons>`];
			const [a = "", b = ""] = days(o);
			return [
				`${monthName(plain(b))} ${plain(b).year}`,
				`${plain(a).day} and ${plain(b).day}`,
				30,
				word(doubled.length - 1),
				when(second.length === doubled.length - 1, "second", "elsewhere"),
			];
		},
	},
	{
		what: "the practice days FPMT numbers differently",
		pattern: said(
			"**{} of the [{} days FPMT numbers differently](#what-is-not-established).** {} is FPMT's day {}, and it prints tsog there; the engine numbers that day {} and skips {}. {} is the engine's day {}; FPMT numbers it {}, skips {}, and prints no Tara puja that month.",
		),
		expected: () => {
			const row = (iso: string) => FPMT_OBSERVANCES.find((r) => r.iso === iso);
			const [tsog = "", , tara = ""] = FPMT_NUMBERING_DAYS;
			const month = isoToTibetan(plain(tara));
			const taras = FPMT_OBSERVANCES.filter((r) => {
				const d = isoToTibetan(plain(r.iso));
				return (
					d.year === month.year &&
					d.month === month.month &&
					d.isLeapMonth === month.isLeapMonth &&
					(r.labels ?? []).some((label) => /Tara/.test(label))
				);
			});
			const next = plain(tara).add({ days: 1 }).toString();
			return [
				word(
					RECORDED.numberingEffect.fpmt.onlyPrinted.length +
						RECORDED.numberingEffect.fpmt.notPrinted.length,
				),
				word(FPMT_NUMBERING_DAYS.length),
				long(plain(tsog)),
				when((row(tsog)?.labels ?? []).includes("Tsog"), row(tsog)?.day ?? "", "no tsog"),
				dayNumber(tsog),
				dayNumber(tsog) - 1,
				long(plain(tara)),
				dayNumber(tara),
				row(tara)?.day ?? "",
				when(taras.length === 0 && row(next)?.day === 9, 8, "a Tara puja, or no skip"),
			];
		},
	},
];

const CLAIMS: readonly Claim[] = [
	...HOLY_DAY_CLAIMS,
	// What has been checked, and over what years
	{
		what: "the both-eras rule, as the page states it",
		pattern:
			/a window of whole Western years runs from (\d+) January of its first year to (\d+) December of its last; a window of Janson's years converts each end to the royal era, which is the CE year plus (\d+)\./,
		expected: () => {
			const [first, last] = [plain("2000-01-01"), plain("2000-12-31")];
			return [first.day, last.day, royalEraFromYear(2000) - 2000];
		},
	},
	// How much has actually been checked
	{
		what: "the total, rounded",
		pattern: /(More than) \*\*([\d,]+) rows\*\* of published calendar data/,
		expected: () => [ROUNDED_TOTAL.lead, ROUNDED_TOTAL.figure],
	},
	{
		what: "the total, as the headline the page declines",
		pattern: /the useful summary is not "([\d,]+) days verified"/,
		expected: () => [ROUNDED_TOTAL.figure],
	},
	{
		what: "the summary table's Bhutanese row",
		pattern:
			/\| Bhutanese days, (.+?) – (.+?) \(Tibetan (\d+)–(\d+)\) \| ([\d,]+) \| one lineage \(Henning's software\) \|/,
		expected: () => [
			short(bhutanStart),
			short(trustedEnd),
			...tibetanYears(bhutanStart, trustedEnd, BHUTAN_A2_EXACT),
			count(TRUSTED_DAYS),
		],
	},
	{
		what: "the summary table's Phugpa row",
		pattern:
			/\| Phugpa days, (.+?) – (.+?) \(Tibetan (\d+)–(\d+)\) \| ([\d,]+) \| \*\*(\w+) independent sources\*\* \|/,
		expected: () => [
			short(UNION_WINDOW.first),
			short(UNION_WINDOW.last),
			...tibetanYears(UNION_WINDOW.first, UNION_WINDOW.last),
			count(PHUGPA_ROWS),
			word(PHUGPA_SOURCES.length),
		],
	},
	{
		what: "the summary table's Royal Government row",
		pattern:
			/\| Royal Government of Bhutan days, (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) \| (\d+) \| an independent almanac \|/,
		expected: () => [
			RGOB_WINDOW.first.year,
			RGOB_WINDOW.last.year,
			...wholeYears(RGOB_WINDOW.first.year, RGOB_WINDOW.last.year, BHUTAN_A2_ROUNDED),
			RGOB_DAYS.length,
		],
	},
	{
		what: "the summary table's Drukpa app row",
		pattern:
			/\| Phugpa days with the exact `a₂`, ([\w-]+) months of (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) \| ([\d,]+) \| the Drukpa Lunar Calendar app \|/,
		expected: () => [
			word(DRUKPA_APP_MONTHS.length),
			APP_WINDOW.first.year,
			APP_WINDOW.last.year,
			...tibetanYears(APP_WINDOW.first, APP_WINDOW.last, root.PHUGPA_A2_EXACT),
			count(APP_DAYS.length),
		],
	},
	{
		what: "the summary table's Losar row",
		pattern: /\| Losar, (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) \| (\d+) \| Janson \|/,
		expected: () => [
			LOSAR_WINDOW.first.year,
			LOSAR_WINDOW.last.year,
			...tibetanYears(LOSAR_WINDOW.first, LOSAR_WINDOW.last),
			LOSAR_DATES.length,
		],
	},
	{
		what: "the summary table's leap-month row, and the years resting on Janson's unprinted rows",
		pattern:
			/\| Leap months across (\w+) traditions, (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) \| (\d+) \| Janson \(for (\d+)–(\d+) CE, Tibetan (\d+)–(\d+), Janson's own values from his published source files, which he left out of the printed paper\) \|/,
		expected: () => [
			word(VERSIONS.length),
			CROSS_VERSION_LEAP[0]?.year ?? "",
			CROSS_VERSION_LEAP.at(-1)?.year ?? "",
			royalEraFromYear(CROSS_VERSION_LEAP[0]?.year ?? Number.NaN),
			royalEraFromYear(CROSS_VERSION_LEAP.at(-1)?.year ?? Number.NaN),
			LEAP_ROWS,
			Math.min(...LEAP_COMMENTED),
			Math.max(...LEAP_COMMENTED),
			royalEraFromYear(Math.min(...LEAP_COMMENTED)),
			royalEraFromYear(Math.max(...LEAP_COMMENTED)),
		],
	},
	{
		what: "the count of qualifications after the summary table",
		pattern: /\*\*(\w+) honest qualifications, and they are the reason/,
		expected: () => [
			word(paragraphs(between(/a headline\s+number\.\*\*/, /So the useful summary/)).length),
		],
	},
	{
		what: "the Phugpa rows as comparisons: sources, overlap, union",
		pattern:
			/The ([\d,]+) Phugpa rows are \*\*comparisons, not distinct days\*\*: the (\w+) sources overlap only in part — all (\w+) cover the same days only from (.+?) to (.+?) — and between them they cover \*\*([\d,]+) distinct days\*\*, every day from (.+?) to (.+?) \(Tibetan (\d+)–(\d+)\)\. /,
		expected: () => [
			count(PHUGPA_ROWS),
			word(PHUGPA_SOURCES.length),
			word(PHUGPA_SOURCES.length),
			OVERLAP.first ? long(OVERLAP.first) : "",
			OVERLAP.last ? long(OVERLAP.last) : "",
			count(UNION.size),
			long(UNION_WINDOW.first),
			long(UNION_WINDOW.last),
			...tibetanYears(UNION_WINDOW.first, UNION_WINDOW.last),
		],
	},
	{
		what: "the argument for presenting comparisons",
		pattern:
			/Four independent sources agreeing on the same day is much stronger evidence than one source checked on four times as many days/,
		notAssertable: "an argument about evidence, not a measurement",
	},
	{
		what: "the Bhutanese rows and their duration",
		pattern:
			/And the ([\d,]+) Bhutanese rows, though far the largest block, descend from \*\*a single lineage\*\*\. They establish that the engine reproduces Henning's Bhutanese calendar for (just over \w+ years), from (.+?) to (.+?)\./,
		expected: () => [
			count(TRUSTED_DAYS),
			justOver(bhutanStart, trustedEnd),
			long(bhutanStart),
			long(trustedEnd),
		],
	},
	{
		what: "the shared-misreading caveat",
		pattern: /because a shared misreading would appear in both/,
		notAssertable: "an argument about lineage",
	},
	{
		what: "the Royal Government rows, twice",
		pattern:
			/The (\S+) Royal Government rows are the only genuinely independent check on Bhutanese day numbers, and (\S+) is what it is\./,
		expected: () => [word(RGOB_DAYS.length), word(RGOB_DAYS.length)],
	},
	{
		what: "the useful summary",
		pattern:
			/It is: \*\*(\w+) independent Phugpa sources which between them cover every day from (.+?) to (.+?) \(Tibetan (\d+)–(\d+)\), (just over \w+ years) of Bhutanese dates against one lineage plus (\S+) government-published days, and (\d+) years of Losar against Janson\.\*\*/,
		expected: () => [
			word(PHUGPA_SOURCES.length),
			long(UNION_WINDOW.first),
			long(UNION_WINDOW.last),
			...tibetanYears(UNION_WINDOW.first, UNION_WINDOW.last),
			justOver(bhutanStart, trustedEnd),
			word(RGOB_DAYS.length),
			LOSAR_DATES.length,
		],
	},

	// The Tibetan (Phugpa) calendar
	{
		what: "the Phugpa section's opening: sources, union window, implementations",
		pattern:
			/Checked \*\*day by day against (\w+) independent sources, which between them cover every day from (.+?) to (.+?) \(Tibetan (\d+)–(\d+)\)\*\* — FPMT's own published monthly calendars and (\w+) independent implementations\./,
		expected: () => [
			word(PHUGPA_SOURCES.length),
			long(UNION_WINDOW.first),
			long(UNION_WINDOW.last),
			...tibetanYears(UNION_WINDOW.first, UNION_WINDOW.last),
			word(IMPLEMENTATIONS.length),
		],
	},
	{
		what: "the advice to quote one source's window",
		pattern: /a claim resting on one of them should quote that source's/,
		notAssertable: "advice to the reader",
	},
	{
		what: "the per-source row for FPMT",
		pattern:
			/\| FPMT monthly calendars \| (published almanac) \| (.+?) \| (.+?) \| ([\d,]+) \| ([\d,]+) — (\w+) days differ, explained below \|/,
		expected: () => {
			const s = sourceNamed("FPMT monthly calendars");
			const w = windowOf(s.rows);
			return [
				s.kind,
				short(w.first),
				short(w.last),
				count(s.rows.length),
				agreeCell(s),
				word(s.differing.length),
			];
		},
	},
	...(["Lotsawa House", "eszthoff", "christian-steinert"] as const).map(
		(name): Claim => ({
			what: `the per-source row for ${name}`,
			pattern: new RegExp(
				`\\| ${name} \\| (independent implementation) \\| (.+?) \\| (.+?) \\| ([\\d,]+) \\| (all|[\\d,]+) \\|`,
			),
			expected: () => {
				const s = sourceNamed(name);
				const w = windowOf(s.rows);
				return [s.kind, short(w.first), short(w.last), count(s.rows.length), agreeCell(s)];
			},
		}),
	),
	{
		what: "christian-steinert's differences",
		pattern: /It differs from the engine on (\d+) days, each by (\w+) number beside a skipped date/,
		expected: () => {
			const s = sourceNamed("christian-steinert");
			return [s.differing.length, onlyValue(dayDifferences(STEINERT_DATES, s.differing))];
		},
	},
	{
		what: "Janson's day-naming rule, which christian-steinert departs from",
		pattern:
			/the engine follows the rule Janson states for naming a day when two lunar days end on it, in §6 of his paper, the section on days: "if two lunar days end the same calendar day, then the calendar day gets the name of the first of them"\./,
		notAssertable: "a quotation of Janson's LaTeX source, §6, which is kept out of the repository",
	},
	{
		what: "Lotsawa House on christian-steinert's differing days",
		pattern:
			/gives it the name of the second, and Lotsawa House gives the same number as the engine on all (\d+)\./,
		expected: () => {
			const steinert = sourceNamed("christian-steinert");
			const lotsawa = sourceNamed("Lotsawa House");
			const siding = steinert.differing.filter(
				(iso) => lotsawa.rows.some((row) => row.iso === iso) && !lotsawa.differing.includes(iso),
			);
			return [
				siding.length === steinert.differing.length
					? siding.length
					: `<${siding.length} of ${steinert.differing.length}>`,
			];
		},
	},
	{
		what: "the sources agreeing on every day, and the leap months they span",
		pattern:
			/(\w+) of the (\w+), ([^,]+), agree on every single day in range, including every doubled date, (\w+) leap months and every skipped date\./,
		expected: () => {
			const all = leapMonthsIn(UNION);
			const spanned = FULL_AGREEMENT.every(
				(s) => [...leapMonthsIn(s.rows.map((r) => r.iso))].join() === [...all].join(),
			);
			return [
				word(FULL_AGREEMENT.length),
				word(PHUGPA_SOURCES.length),
				FULL_AGREEMENT.map((s) => s.name).join(" and "),
				all.size === 2 && spanned ? "both" : `<${all.size} leap months, spanned: ${spanned}>`,
			];
		},
	},
	{
		what: "the Phugpa window's duration",
		pattern: /Outside that window of (just over \w+ years) the evidence is thinner/,
		expected: () => [justOver(UNION_WINDOW.first, UNION_WINDOW.last)],
	},
	{
		what: "Losar",
		pattern:
			/\*\*Losar, (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\)\*\* — Janson prints the Tibetan New Year for (\d+) consecutive years\. The engine reproduces all (\d+)\./,
		expected: () => [
			LOSAR_WINDOW.first.year,
			LOSAR_WINDOW.last.year,
			...tibetanYears(LOSAR_WINDOW.first, LOSAR_WINDOW.last),
			LOSAR_DATES.length,
			LOSAR_DATES.length,
		],
	},
	{
		what: "the epoch",
		pattern:
			/\*\*The epoch year, (\d+) CE \(Tibetan (\d+)\)\*\* — the founding constants match his to (\w+) decimal places\./,
		expected: () => [
			JANSON_EPOCH.julianCalendarDate.split(" ").at(-1) ?? "",
			royalEraFromYear(Number(JANSON_EPOCH.julianCalendarDate.split(" ").at(-1))),
			word(
				Math.max(
					...[JANSON_EPOCH.meanDate, JANSON_EPOCH.meanSun, JANSON_EPOCH.lunarAnomaly].map(
						(value) => String(value).split(".")[1]?.length ?? 0,
					),
				),
			),
		],
	},
	{
		what: "the a₂ divergences before 1927",
		pattern:
			/\*\*(\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\)\*\* — Janson's own computer search found (\d+) places where two defensible values of one lunar constant give different dates in what he calls the first (\d+)-year cycle\. The engine reproduces all (\d+), and his counts for the twentieth and twenty-first centuries too\. This is the only external check on calendar output before (\d+)\./,
		expected: () => {
			const early = A2_DIVERGENCE_COUNTS.find((row) => row.from < 1900);
			const modern = [1900, 2000].every((from) =>
				A2_DIVERGENCE_COUNTS.some((row) => row.from === from && row.to === from + 99),
			);
			if (early === undefined || !modern) return ["<the fixture lost a window>"];
			return [
				early.from,
				early.to,
				royalEraFromYear(early.from),
				royalEraFromYear(early.to),
				early.count,
				early.to - early.from + 1,
				early.count,
				LOSAR_WINDOW.first.year,
			];
		},
	},

	// Phugpa with the exact value
	{
		what: "which config each Phugpa section checks",
		pattern:
			/the rounded value; the exact one has \[its own section\]\(#phugpa-with-the-exact-value\)/,
		notAssertable: "a pointer; `check:links` resolves its fragment",
	},
	{
		what: "what the exact config is",
		pattern:
			/`PHUGPA_A2_EXACT` is Phugpa with a more precise value for one number of the moon's motion, `a₂`\./,
		notAssertable: "a description; `test/public-api.test.ts` holds the two configs' constants",
	},
	{
		what: "the exact config's agreement with the Drukpa app, and its window",
		pattern:
			/on (all) ([\d,]+) days compared, which are ([\w-]+) whole months between (\w+ \d+) and (\w+ \d+) \(Tibetan (\d+)–(\d+)\)\./,
		expected: () => {
			const { first, last } = APP_WINDOW;
			return [
				appDifferences(root.PHUGPA_A2_EXACT).length === 0 ? "all" : "<not all>",
				count(APP_DAYS.length),
				word(DRUKPA_APP_MONTHS.length),
				`${monthName(first)} ${first.year}`,
				`${monthName(last)} ${last.year}`,
				...tibetanYears(first, last, root.PHUGPA_A2_EXACT),
			];
		},
	},
	{
		what: "the rounded config's differences from the Drukpa app, which are Janson's dates",
		pattern:
			/`PHUGPA_A2_ROUNDED` differs from the app on (\w+) of those days, (.+?), (.+?) and (.+?): the (\w+) dates Janson gives as examples of the two values/,
		expected: () => {
			const differing = appDifferences(root.PHUGPA_A2_ROUNDED);
			const janson = A2_DIVERGENCE_DATES.map((row) => row.iso).sort();
			return [
				word(differing.length),
				...differing.map((iso) => long(plain(iso))),
				differing.join() === janson.join() ? word(janson.length) : `<Janson: ${janson.join(", ")}>`,
			];
		},
	},
	{
		what: "Rabten Choeling's day numbers",
		pattern:
			/`PHUGPA_A2_EXACT` gives its day number on \[every day compared\]\([^)]+\), 2000 to 2100 CE \(Tibetan \d+–\d+\), in a comparison made once, in December 2026\./,
		notAssertable:
			"compared once, on 2026-12-16, by scripts/evidence/rabten-days; no fixture holds Rabten's day numbers, only its sojong days",
	},
	{
		what: "the Tibetan years of the Rabten comparison",
		pattern: /, (\d+) to (\d+) CE \(Tibetan (\d+)–(\d+)\), in a comparison made once/,
		expected: () => [2000, 2100, ...wholeYears(2000, 2100, root.PHUGPA_A2_EXACT)],
	},
	{
		what: "the conventions that give Rabten Choeling's holy days",
		pattern:
			/keeps a holy day on the (\w+) of (\w+) days with the same number and on the day (\w+) a skipped one, and a yearly day in the (\w+) of (\w+) months with the same number; the new moon alone falls on the day (\w+) a skipped day (\d+)\./,
		expected: () => {
			const side = (choice: string) =>
				({ first: "first", second: "second", preceding: "before", following: "after" })[choice] ??
				`<${choice}>`;
			// "leap" keeps a yearly day in the leap month, which Phugpa places first.
			const leapFirst = root.PHUGPA_A2_EXACT.leapMonthPosition === "before";
			const month =
				RABTEN_CONVENTIONS.leapMonth === "leap" ? (leapFirst ? "first" : "second") : "<not leap>";
			return [
				side(RABTEN_CONVENTIONS.doubledDay),
				word(2),
				side(RABTEN_CONVENTIONS.skippedDay),
				month,
				word(2),
				side(RABTEN_NEW_MOON_RULE.skippedDay),
				...(RABTEN_NEW_MOON_RULE.when.type === "monthly" ? RABTEN_NEW_MOON_RULE.when.days : []),
			];
		},
	},
	{
		what: "Rabten Choeling's settings that differ from the example configuration's",
		pattern:
			/(\w+) of its (\w+) settings, for doubled and for skipped dates, differ from the example configuration's/,
		expected: () => {
			const keys = ["doubledDay", "skippedDay", "leapMonth"] as const;
			const differing = keys.filter(
				(key) => RABTEN_CONVENTIONS[key] !== observances.EXAMPLE_OBSERVANCES[key],
			);
			return [
				differing.join() === "doubledDay,skippedDay" ? word(differing.length) : `<${differing}>`,
				word(keys.length),
			];
		},
	},
	{
		what: "the Rabten holy days the engine gives",
		pattern:
			/gives ([\d,]+) of the ([\d,]+) holy days, Guru Puja days and moons Rabten prints from (\d+) to (\d+) CE \(Tibetan (\d+)–(\d+)\)\./,
		expected: () => {
			const rabtenOnly = rabtenComparison().filter((d) => d.startsWith("Rabten ")).length;
			return [
				count(RABTEN_MARKS.size - rabtenOnly),
				count(RABTEN_MARKS.size),
				2000,
				2100,
				...wholeYears(2000, 2100, root.PHUGPA_A2_EXACT),
			];
		},
	},
	{
		what: "the Rabten holy day the engine puts elsewhere",
		pattern:
			/The other is Losar (\d+), which Rabten prints on \[(\d+) (\w+)\]\(\S+\), day (\d+) of the (\w+) of the (\w+) months numbered (\d+); the engine gives (\d+) (\w+), day (\d+) of the first, because that month has no day (\d+) and Janson's new year is the day after the old year ends\./,
		expected: () => {
			const rabtenOnly = rabtenComparison().filter((d) => d.startsWith("Rabten "));
			const [only] = rabtenOnly;
			if (rabtenOnly.length !== 1 || !only?.endsWith(" Losar")) return [`<${rabtenOnly}>`];
			const printed = plain(only.slice(7, 17));
			const engineLosar = rabtenComparison()
				.filter((d) => d.startsWith("engine ") && d.endsWith(" Losar"))
				.map((d) => plain(d.slice(7, 17)))
				.find((date) => date.year === printed.year);
			if (engineLosar === undefined) return ["<no engine Losar that year>"];
			const rabtenDay = root.isoToTibetan(printed, root.PHUGPA_A2_EXACT);
			const engineDay = root.isoToTibetan(engineLosar, root.PHUGPA_A2_EXACT);
			const losar = RABTEN_YEARLY_DATES.Losar;
			return [
				printed.year,
				printed.day,
				monthName(printed),
				rabtenDay.day,
				// The second of two months numbered alike is the regular one under Phugpa's leap-first rule.
				rabtenDay.isLeapMonth ? "<the leap month>" : "second",
				word(2),
				rabtenDay.month,
				engineLosar.day,
				monthName(engineLosar),
				engineDay.isLeapMonth ? engineDay.day : `<${engineDay.day}, not in the leap month>`,
				losar?.day ?? "<no Losar date>",
			];
		},
	},
	{
		what: "the Rabten holy days only the engine gives",
		pattern:
			/Under those settings the engine also gives a holy day on (\w+) days where Rabten prints none, each for a date that is skipped that year: that year's Losar, \[a new moon in (\w+) (\d+) and a yearly day in (\w+) (\d+)\]\(\S+\)\./,
		expected: () => {
			const engineOnly = rabtenComparison()
				.filter((d) => d.startsWith("engine "))
				.map((d) => ({ date: plain(d.slice(7, 17)), mark: d.slice(18) }));
			const notSkipped = engineOnly.filter(({ date, mark }) => {
				const at = root.isoToTibetan(date, root.PHUGPA_A2_EXACT);
				const day = mark === "new moon" ? 30 : RABTEN_YEARLY_DATES[mark]?.day;
				return root.tibetanDateExists(
					{ year: at.year, month: at.month, day: day ?? 0, isLeapMonth: at.isLeapMonth },
					root.PHUGPA_A2_EXACT,
				);
			});
			const newMoon = engineOnly.find(({ mark }) => mark === "new moon")?.date;
			const yearly = engineOnly.find(
				({ mark }) =>
					mark !== "new moon" && mark !== "Losar" && Object.hasOwn(RABTEN_YEARLY_DATES, mark),
			)?.date;
			if (notSkipped.length > 0 || newMoon === undefined || yearly === undefined)
				return [`<${engineOnly.map(({ date, mark }) => `${date} ${mark}`)}>`];
			return [
				word(engineOnly.length),
				monthName(newMoon),
				newMoon.year,
				monthName(yearly),
				yearly.year,
			];
		},
	},
	{
		what: "which calendars' holy days the Observances section compares",
		pattern:
			/Holy days also depend on the observance rules: (both) calendars' are compared under \[Observances\]\(#observances\) below\./,
		notAssertable:
			"names the app and Rabten Choeling, the two calendars of the paragraph above; their figures are asserted under Observances",
	},
	{
		what: "the number of calendars after Rabten Choeling",
		pattern:
			/\*\*So are the holy days of (three) more calendars, each under its own settings\.\*\*/,
		notAssertable: "counts the three paragraphs that follow, whose figures are asserted below",
	},
	{
		what: "the settings that give the Drukpa app's holy days",
		pattern:
			/The Drukpa Lunar Calendar app keeps a holy day on the (\w+) day when its day number is doubled, and on the day (\w+) when it is skipped\./,
		expected: () => [
			sideWord(DRUKPA_CONVENTIONS.doubledDay),
			sideWord(DRUKPA_CONVENTIONS.skippedDay),
		],
	},
	{
		what: "the settings that give christian-steinert's practices",
		pattern:
			/keeps a practice on the (\w+) day when its day number is doubled, and on the day (\w+) when it is skipped\./,
		expected: () => [
			sideWord(STEINERT_CONVENTIONS.doubledDay),
			sideWord(STEINERT_CONVENTIONS.skippedDay),
		],
	},
	{
		what: "the settings that give Lotsawa House's holy days",
		pattern:
			/The Lotsawa House calculator keeps a holy day on the (\w+) day when its day number is doubled, and on the day (\w+) when it is skipped,/,
		expected: () => [
			sideWord(LOTSAWA_CONVENTIONS.doubledDay),
			sideWord(LOTSAWA_CONVENTIONS.skippedDay),
		],
	},
	{
		what: "the days the Drukpa app marks as holy days, and its window",
		pattern:
			/It marks ([\d,]+) of the ([\d,]+) days in its ([\w-]+) months of (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) as holy days\./,
		expected: () => [
			count(DRUKPA_APP_SQUARE_DATES.length),
			count(APP_DAYS.length),
			word(DRUKPA_APP_MONTHS.length),
			APP_WINDOW.first.year,
			APP_WINDOW.last.year,
			...tibetanYears(APP_WINDOW.first, APP_WINDOW.last, root.PHUGPA_A2_EXACT),
		],
	},
	{
		what: "the app's holy days the engine gives, and the app's own",
		pattern:
			/With those settings `PHUGPA_A2_EXACT` gives ([\d,]+) of them, and (no) day the app leaves unmarked; the other (\d+) are the app's own observances/,
		expected: () => {
			const appOnly = drukpaSquares().filter((d) => d.startsWith("app ")).length;
			const engineOnly = drukpaSquares().filter((d) => d.startsWith("engine ")).length;
			return [
				count(DRUKPA_APP_SQUARE_DATES.length - appOnly),
				engineOnly === 0 ? "no" : `<${engineOnly}>`,
				appOnly,
			];
		},
	},
	{
		what: "Steinert's practices the engine gives, its window and the four it ignores",
		pattern:
			/`PHUGPA_A2_ROUNDED` gives the day of ([\d,]+) of the ([\d,]+) practices it compares, of (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\); the other (\w+) of its ([\d,]+) are H\.H\. the Dalai Lama's birthday, a Western date\./,
		expected: () => {
			const steinertOnly = labelComparison(STEINERT, STEINERT_CONVENTIONS).filter((d) =>
				d.startsWith(`${STEINERT.name} `),
			).length;
			const ignored = ignoredRows(STEINERT);
			return [
				count(comparedRows(STEINERT).length - steinertOnly),
				count(comparedRows(STEINERT).length),
				fromOf(STEINERT).year,
				toOf(STEINERT).year,
				...wholeYears(fromOf(STEINERT).year, toOf(STEINERT).year),
				ignored.every((row) => row.label === "Dalai Lama Birthday")
					? word(ignored.length)
					: "<not all the Dalai Lama's birthday>",
				count(STEINERT.rows.length),
			];
		},
	},
	{
		what: "the Steinert practices the engine does not give, and why",
		pattern:
			/The (\w+) it does not give fall on (\w+) days, each beside a skipped day number, where Steinert numbers the day (one) higher than the engine: when two lunar days end on the same calendar day, Steinert gives that day the second number and the engine, following Janson's rule, the first, so a practice whose number Steinert skips falls (one) day earlier\./,
		expected: () => {
			const differences = labelComparison(STEINERT, STEINERT_CONVENTIONS);
			const steinert = differences.filter((d) => d.startsWith(`${STEINERT.name} `));
			const engine = differences.filter((d) => d.startsWith("engine "));
			const dateOf = (d: string) => d.split(" ")[1] as string;
			const days = [...new Set(steinert.map(dateOf))];
			// On the day after each, the engine's date of the practice, Steinert prints a day number one
			// higher than the engine's.
			const higher = days.map((iso) => {
				const next = plain(iso).add({ days: 1 });
				const row = STEINERT_DATES.find((r) => r.iso === next.toString());
				return row === undefined
					? Number.NaN
					: row.day - isoToTibetan(next, root.PHUGPA_A2_ROUNDED).day;
			});
			const earlier = steinert.map((d, i) => {
				const twin = engine[i];
				return twin === undefined ? Number.NaN : plain(dateOf(d)).until(plain(dateOf(twin))).days;
			});
			return [
				word(steinert.length),
				word(days.length),
				higher.every((n) => n === 1) ? "one" : `<${higher.join(", ")}>`,
				engine.length === steinert.length && earlier.every((n) => n === 1)
					? "one"
					: `<${earlier.join(", ")}>`,
			];
		},
	},
	{
		what: "Lotsawa House's labels left out on a skipped 30, the labels the engine gives and its window",
		pattern:
			/prints neither the new moon nor Shakyamuni Buddha Day when day (\d+) is skipped; `PHUGPA_A2_ROUNDED` gives (all) ([\d,]+) of its labels from (.+?) to (.+?) \(Tibetan (\d+)–(\d+)\)\./,
		expected: () => {
			// Exactly the two labels the sentence names are left out on a skipped date, both of one day.
			const omitted = Object.entries(LOTSAWA.rules).flatMap(([label, rule]) =>
				[rule].flat().some((r) => r.skippedDay === "omit") ? [{ label, rule }] : [],
			);
			const days = new Set(
				omitted.flatMap(({ rule }) =>
					[rule].flat().flatMap((r) => (r.when.type === "monthly" ? r.when.days : [])),
				),
			);
			const labels = omitted.map(({ label }) => label).sort();
			const named = labels.join() === "New Moon,Shakyamuni Buddha Day" && days.size === 1;
			return [
				named ? ([...days][0] ?? "<none>") : `<${labels.join(", ")} on ${[...days].join(", ")}>`,
				labelComparison(LOTSAWA, LOTSAWA_CONVENTIONS).length === 0 ? "all" : "<not all>",
				count(comparedRows(LOTSAWA).length),
				long(fromOf(LOTSAWA)),
				long(toOf(LOTSAWA)),
				...tibetanYears(fromOf(LOTSAWA), toOf(LOTSAWA)),
			];
		},
	},
	{
		what: "the months the Drukpa app marks with a plus sign",
		pattern:
			/\*\*Both calendars mark the other month of a doubled pair\.\*\* The app puts a plus sign on the (second) of the two months in all (three) pairs checked, month (\d+) of (\d+), month (\d+) of (\d+) and month (\d+) of (\d+)\./,
		expected: () => {
			const marked = DRUKPA_APP_PLUS_MONTHS.map(({ iso }) => ({
				date: isoToTibetan(plain(iso), root.PHUGPA_A2_EXACT),
				eve: isoToTibetan(plain(iso).subtract({ days: 1 }), root.PHUGPA_A2_EXACT),
			}));
			const second = marked.every(
				({ date, eve }) =>
					date.day === 1 && !date.isLeapMonth && eve.isLeapMonth && eve.month === date.month,
			);
			return [
				second ? "second" : "<not the second>",
				word(marked.length),
				...marked.flatMap(({ date }) => [date.month, date.year]),
			];
		},
	},
	{
		what: "the number of doubled months Rabten Choeling's calendar shows",
		pattern: /"leap" in all (\d+) pairs it shows\./,
		expected: () => [doubledPairsShownByRabten()],
	},
	{
		what: "which month Rabten Choeling's calendar labels leap, and which this package does",
		pattern:
			/Rabten Choeling's calendar labels the second one "leap" in all \d+ pairs it shows\. This package, following the Phugpa rule Janson states, calls the first one the leap month\./,
		notAssertable:
			"Rabten's label was read once, on 2026-12-16, and no fixture holds it; the package's half is asserted with the app's plus sign above",
	},
	{
		what: "the holy day the choice of value moves",
		pattern:
			/Where the two values give a day a different number, a holy day tied to that number can move too\. In this package's example configuration, Dharma Protector Day is day (\d+) of the month: in (\w+ \d+) it falls on the (\d+)th with either value, and with the exact one on the (\d+)th as well\./,
		expected: () => {
			const [first, last] = [plain("2025-11-01"), plain("2025-11-30")];
			const daysUnder = (tradition: typeof root.PHUGPA_A2_EXACT) =>
				observances
					.getObservances(first, last, observances.EXAMPLE_OBSERVANCES, tradition)
					.filter((o) => o.rule.id === "dharma-protector-day")
					.map((o) => o.date);
			const exact = daysUnder(root.PHUGPA_A2_EXACT);
			const rounded = daysUnder(root.PHUGPA_A2_ROUNDED).map((d) => d.isoDate.day);
			const exactDays = exact.map((d) => d.isoDate.day);
			const both = exactDays.filter((day) => rounded.includes(day));
			const only = exactDays.filter((day) => !rounded.includes(day));
			return [
				[...new Set(exact.map((d) => d.day))].join(", "),
				`${monthName(first)} ${first.year}`,
				both.length === rounded.length ? both.join(", ") : `<rounded: ${rounded.join(", ")}>`,
				only.join(", "),
			];
		},
	},

	// The Bhutanese calendar
	{
		what: "the Bhutanese window",
		pattern: /Checked \*\*day by day from (.+?) to (.+?)\*\* against calendar data descending from/,
		expected: () => [long(bhutanStart), long(trustedEnd)],
	},
	{
		what: "the Royal Government days and what they contain",
		pattern:
			/\*\*(\S+) days of the Royal Government of Bhutan's own published calendar\*\* for (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\), including (\w+) skipped days, (\w+) doubled days and Losar\./,
		expected: () => [
			word(RGOB_DAYS.length),
			RGOB_WINDOW.first.year,
			RGOB_WINDOW.last.year,
			...wholeYears(RGOB_WINDOW.first.year, RGOB_WINDOW.last.year, BHUTAN_A2_ROUNDED),
			word(RGOB_FEATURES.skipped),
			word(RGOB_FEATURES.doubled),
		],
	},
	{
		what: "the per-source row for Henning's lineage",
		pattern:
			/\| Henning's lineage \| calendar data from Edward Henning's Bhutanese calendar software \| (.+?) \| (.+?) \| ([\d,]+) \| (\w+), with `BHUTAN_A2_EXACT` \|/,
		expected: () => [
			short(bhutanStart),
			short(trustedEnd),
			count(TRUSTED_DAYS),
			bhutanDayMismatches(BHUTAN_A2_EXACT).length === 0 ? "all" : "<not all>",
		],
	},
	{
		what: "the per-source row for the Royal Government",
		pattern:
			/\| Royal Government of Bhutan \| the government's own published calendar, read from a scan by a person \| (.+?) \| (.+?) \| (\d+), chosen rather than consecutive \| (\w+) \|/,
		expected: () => {
			const wrong = RGOB_DAYS.filter(
				(row) => isoToTibetan(plain(row.iso), BHUTAN_A2_ROUNDED).day !== row.day,
			);
			return [
				short(RGOB_WINDOW.first),
				short(RGOB_WINDOW.last),
				RGOB_DAYS.length,
				wrong.length === 0 ? "all" : `<${wrong.length} differ>`,
			];
		},
	},
	{
		what: "the count of Bhutanese qualifications",
		pattern: /(\w+) qualifications, all of which matter:/,
		expected: () => [
			word(
				between(/all of which matter:/, /### Observances/)
					.split("\n")
					.filter((line) => line.startsWith("- ")).length,
			),
		],
	},
	{
		what: "where the Bhutanese window ends, and why",
		pattern:
			/The window ends on \*\*(.+?)\*\*, not at the end of the year, because the upstream source carries (\w+) leap month Janson does not list\./,
		expected: () => [long(trustedEnd), word(BHUTAN_UNPAIRED_LEAPS_IN_JANSON_YEARS)],
	},
	{
		what: "the rounded and exact Bhutanese configs' differences inside the window",
		pattern:
			/validates `BHUTAN_A2_EXACT`, not `BHUTAN_A2_ROUNDED`; the (\w+) differ on (\w+) days inside the window\./,
		expected: () => [
			word([BHUTAN_A2_ROUNDED, BHUTAN_A2_EXACT].length),
			word(a2ForkDivergences(bhutanStart, trustedEnd).length),
		],
	},
	{
		what: "the size of the only independent Bhutanese check",
		pattern:
			/That government calendar is the only genuinely independent check, and it is (\S+) days\./,
		expected: () => [word(RGOB_DAYS.length)],
	},

	// Observances
	{
		what: "the observance window",
		pattern:
			/\*\*FPMT's own published monthly calendars for (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\)\*\*/,
		expected: () => [
			FPMT_WINDOW.first.year,
			FPMT_WINDOW.last.year,
			...tibetanYears(FPMT_WINDOW.first, FPMT_WINDOW.last),
		],
	},
	{
		what: "how far the example's monthly rules follow FPMT's labels",
		pattern:
			/label on all but (\w+) days of that window, (\w+) of them days where FPMT's day number is not the engine's\./,
		expected: () => [
			word(MONTHLY_RESIDUAL_DAYS.length),
			MONTHLY_RESIDUAL_DAYS.every((iso) => FPMT_NUMBERING_DAYS.includes(iso)) &&
			MONTHLY_RESIDUAL_DAYS.length === 2
				? "both"
				: `<${MONTHLY_RESIDUAL_DAYS.join(", ")}>`,
		],
	},
	{
		what: "the sojong rule's Rabten window and FPMT's one run",
		pattern:
			/Rabten Choeling's published schedule, which states no method\. The rule reproduces that schedule from (.+?) to (.+?), ([\d,]+) days, in both directions\. FPMT's own calendar prints (\w+) run of (\w+) sojongs in (\d+), (.+?) to (.+?), \[each a day (earlier)\]\(\S+\) than the rule gives\./,
		expected: () => [
			long(RABTEN_WINDOW.first),
			long(RABTEN_WINDOW.last),
			count(RABTEN_SOJONG.length),
			SOJONG_DEPARTURES.contiguous ? "one" : "<not one run>",
			String(SOJONG_DEPARTURES.dates.length),
			SOJONG_DEPARTURES.years.join(", "),
			dayAndMonth(SOJONG_DEPARTURES.dates[0] ?? ""),
			dayAndMonth(SOJONG_DEPARTURES.dates.at(-1) ?? ""),
			when(
				SOJONG_DEPARTURES.dates.every((iso) =>
					LABEL_RESIDUALS.includes(`${plain(iso).add({ days: 1 })} sojong: engine`),
				),
				"earlier",
				"not each a day earlier",
			),
		],
	},
	{
		what: "the fire puja formula's agreement with FPMT's labels",
		pattern: /agrees with FPMT's labels on ([\d,]+) of ([\d,]+) days, ([\d.]+)%\./,
		expected: () => [
			count(FPMT_OBSERVANCES.length - FIRE_PUJA_MISSES),
			count(FPMT_OBSERVANCES.length),
			pct(FPMT_OBSERVANCES.length - FIRE_PUJA_MISSES, FPMT_OBSERVANCES.length),
		],
	},
	{
		// The notes' fortnight rule: a waxing (full-moon) fortnight is 15 days, a waning one 14 at the
		// end of an odd month and 15 at the end of an even one. The run's first sojong ends a fortnight
		// the rule would not give, and so does the first sojong after the run.
		what: "the fortnights at either end of FPMT's run",
		pattern:
			/The fortnight that leads into the run is a day (\w+) than the notes give, and the one that leads out of it a day (\w+); why is not known\./,
		expected: () => {
			const printed = FPMT_OBSERVANCES.filter((row) => (row.labels ?? []).includes("Sojong"))
				.map((row) => row.iso)
				.sort();
			const ruleLength = (iso: string) => {
				const date = isoToTibetan(plain(iso));
				if (date.day >= 8 && date.day <= 22) return 15;
				return date.month % 2 === 1 ? 14 : 15;
			};
			const lengthAt = (end: string | undefined) => {
				const at = printed.indexOf(end ?? "");
				const start = printed[at - 1];
				if (at < 1 || start === undefined) return "<no fortnight>";
				const over = plain(start).until(plain(end as string)).days - ruleLength(end as string);
				return { [-1]: "shorter", 1: "longer" }[over] ?? `<${over} days off>`;
			};
			const first = SOJONG_DEPARTURES.dates[0];
			const afterLast = printed[printed.indexOf(SOJONG_DEPARTURES.dates.at(-1) ?? "") + 1];
			return [lengthAt(first), lengthAt(afterLast)];
		},
	},
	{
		what: "the implementations siding with the engine on FPMT's three days",
		pattern:
			/No cause has been shown, and wherever the independent implementations have data, they (give) the engine's day number\./,
		expected: () => {
			const days = sourceNamed("FPMT monthly calendars").differing;
			const everyReachingSides = days.every((iso) =>
				IMPLEMENTATIONS.filter((s) => s.rows.some((row) => row.iso === iso)).every(
					(s) => !s.differing.includes(iso),
				),
			);
			return [everyReachingSides ? "give" : "<an implementation with data differs>"];
		},
	},
	{
		// The approved wording, with the window it may carry only on this page and in testing.md.
		// "A month holding a doubled or skipped day" is the engine's Tibetan month: one of its day
		// numbers is carried by two calendar days, or one of 1–30 is missing.
		what: "the fire puja's differing days, in the approved wording",
		pattern:
			/This is Lama Zopa Rinpoche's published rule, applied as he gives it\. FPMT's calendar also adjusts it around doubled and skipped days in a way the published advice mentions but doesn't spell out; in (\w+) years, (\d+) of the (\d+) days where the two differ fall in a month holding a doubled or skipped day\./,
		expected: () => {
			const days = LABEL_RESIDUALS.filter((r) => r.includes(" fire-puja: ")).map((r) =>
				r.slice(0, 10),
			);
			const irregular = days.filter((iso) => {
				const date = isoToTibetan(plain(iso));
				const month = [];
				for (let offset = -31; offset <= 31; offset++) {
					const other = isoToTibetan(plain(iso).add({ days: offset }));
					if (
						other.year === date.year &&
						other.month === date.month &&
						other.isLeapMonth === date.isLeapMonth
					)
						month.push(other);
				}
				return month.some((d) => d.isLeapDay) || new Set(month.map((d) => d.day)).size < 30;
			});
			return [
				word(FPMT_WINDOW.last.year - FPMT_WINDOW.first.year + 1),
				irregular.length,
				FIRE_PUJA_MISSES,
			];
		},
	},

	// What is not established
	{
		what: "the Tsurphu and Mongolian leap-month window",
		pattern:
			/leap months are checked against Janson for (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\), using for (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\)\s+Janson's own values from his published source files/,
		expected: () => [
			CROSS_VERSION_LEAP[0]?.year ?? "",
			CROSS_VERSION_LEAP.at(-1)?.year ?? "",
			royalEraFromYear(CROSS_VERSION_LEAP[0]?.year ?? Number.NaN),
			royalEraFromYear(CROSS_VERSION_LEAP.at(-1)?.year ?? Number.NaN),
			Math.min(...LEAP_COMMENTED),
			Math.max(...LEAP_COMMENTED),
			royalEraFromYear(Math.min(...LEAP_COMMENTED)),
			royalEraFromYear(Math.max(...LEAP_COMMENTED)),
		],
	},
	{
		what: "the three days FPMT differs on, and their size",
		pattern:
			/\*\*(\w+) days differ from FPMT's calendar\*\*, and they are not smoothed over: (\S+), (\S+) and (\S+)\. Each is a (\w+)-number difference/,
		expected: () => {
			const s = sourceNamed("FPMT monthly calendars");
			return [
				word(s.differing.length),
				...s.differing,
				onlyValue(dayDifferences(FPMT_OBSERVANCES, s.differing)),
			];
		},
	},
	{
		what: "the implementations' numbers on FPMT's three days",
		pattern:
			/as far as the (\w+) other implementations reach: (\S+) and (.+?), \[recorded for the whole century\]\(\S+\), give the engine's day number on all (\w+) days, and (\w+) on the last (\w+), the (\w+) its data covers\./,
		expected: () => {
			const days = sourceNamed("FPMT monthly calendars").differing;
			// The recordings stay outside the repository; recorded-results.json lists every day of
			// 2000–2100 on which a calendar's number is not the engine's.
			const agreeing = (["steinert", "lotsawa"] as const).filter((id) =>
				days.every((iso) => !RECORDED.numberedDifferently[id]?.some((e) => e.startsWith(iso))),
			);
			const eszthoff = sourceNamed("eszthoff");
			const covered = days.filter((iso) => eszthoff.rows.some((row) => row.iso === iso));
			const last =
				covered.join() === days.slice(-covered.length).join() &&
				covered.every((iso) => !eszthoff.differing.includes(iso));
			return [
				word(IMPLEMENTATIONS.length),
				...agreeing.map((id) => PAGE_NAMES[id]),
				word(days.length),
				when(last, eszthoff.name, "eszthoff differs"),
				word(covered.length),
				word(covered.length),
			];
		},
	},
	{
		what: "the four explanations",
		pattern: /Four explanations were tested and every one ruled out/,
		notAssertable: "history of an investigation, recorded in docs/development/testing.md",
	},
	{
		what: "the unsettled Bhutanese constant",
		pattern: /\*\*One Bhutanese constant cannot be settled\*\* by any source available today/,
		notAssertable: "a claim that no source exists",
	},
	{
		what: "the next date deciding the Bhutanese a₂ fork",
		pattern: /have passed or lie decades ahead; the next is in (\d+) CE\./,
		expected: () => [
			a2ForkDivergences(trustedEnd.add({ days: 1 }), plain("2100-12-31"), 1)[0]?.slice(0, 4) ?? "",
		],
	},
	{
		what: "the start of the Phugpa system",
		pattern: /\*\*The calendar is usable from 1447\*\*, when the Phugpa system was introduced/,
		notAssertable: "a historical fact",
	},
	{
		what: "the year's five elements",
		pattern: /the year's five elements/,
		notAssertable:
			"a description of Janson's cycles, checked against his tables in the astrology suites",
	},
	{
		// Counted as moons, measured by the validation suite's own predicate. The icons FPMT adds on
		// the first half of some doubled dates are recorded in docs/development/testing.md, not here (Andreas,
		// 2026-09-19), so "FPMT marks" is icons less those twins.
		what: "the moon agreement, its window, and the one moon a day apart",
		pattern:
			/\*\*Full and new moons\*\* are checked against the moons FPMT marks on its monthly calendars, from (.+?) to (.+?)\. Over those (\w+) years FPMT marks (\d+) full and new moons, and the engine puts (\d+) of them on the same day\. The (\d+)th is the new moon of (\w+) (\d+), where the two give different dates\. Day (\d+) is skipped that month, so the engine places the new moon on the (\d+)th, and FPMT marks it (\w+) day later, on the (\d+)th\./,
		expected: () => {
			const moons = fpmtMoonComparison();
			const [engine] = moons.unmatchedEngineMoons;
			const [icon] = moons.unmatchedIcons;
			if (
				moons.unmatchedEngineMoons.length !== 1 ||
				moons.unmatchedIcons.length !== 1 ||
				!engine ||
				!icon
			)
				return ["<not exactly one moon a day apart>"];
			const engineDate = plain(engine.iso);
			const iconDate = plain(icon.iso);
			const tibetan = isoToTibetan(engineDate);
			return [
				long(FPMT_WINDOW.first),
				long(FPMT_WINDOW.last),
				word(FPMT_WINDOW.last.year - FPMT_WINDOW.first.year + 1),
				moons.icons.length - moons.twinIcons.length,
				// "on the same day", so the same-day list, not the wider one that also accepts a
				// doubled twin: today they are equal, and the day they part the sentence is wrong.
				moons.sameDayEngineMoons.length,
				moons.engineMoons.length,
				monthName(engineDate),
				engineDate.year,
				engine.kind === "new" && tibetan.isNewMoon && tibetan.day === 29
					? 30
					: "<not a skipped 30>",
				engineDate.day,
				word(engineDate.until(iconDate).days),
				iconDate.day,
			];
		},
	},
	{
		// What every source does with the month around that new moon. The astronomical half of the last
		// sentence is measured outside the suite, in scripts/evidence/fpmt-moons/compare.mjs; what is
		// asserted here is that FPMT's mark is on the day after the engine's.
		what: "the month after February 2025's new moon, its Sojong, and FPMT's mark",
		pattern:
			/FPMT's calendar, the (\w+) implementations and Janson's table of Losar dates all begin the new year, month 1, on (\d+) February\. So the (\d+)th is the last day of the old month, the day of its new moon, and FPMT's own calendar puts that new moon's Sojong on the (\d+)th, as Rabten Choeling's schedule does\. FPMT's other moons follow the Tibetan calendar rather than astronomy, and its mark on the (\d+)th falls on the date of the astronomical new moon in Universal Time/,
		expected: () => {
			const moons = fpmtMoonComparison();
			const [engine] = moons.unmatchedEngineMoons;
			const [icon] = moons.unmatchedIcons;
			if (moons.unmatchedEngineMoons.length !== 1 || !engine || !icon)
				return ["<not exactly one moon a day apart>"];
			const newMoon = plain(engine.iso);
			const next = newMoon.add({ days: 1 });
			const monthOne = (rows: readonly { iso: string; month: number; day: number }[]) =>
				rows.some((row) => row.iso === next.toString() && row.month === 1 && row.day === 1);
			const everySource =
				[FPMT_OBSERVANCES, LOTSAWA_DATES, ESZTHOFF_DATES, STEINERT_DATES].every(monthOne) &&
				LOSAR_DATES.some((row) => row.losar === next.toString());
			const lastDay = isoToTibetan(next).month !== isoToTibetan(newMoon).month;
			const fpmtSojong = FPMT_OBSERVANCES.some(
				(row) => row.iso === engine.iso && (row.labels ?? []).includes("Sojong"),
			);
			const rabtenSojong = RABTEN_SOJONG.some((row) => row.iso === engine.iso);
			return [
				word(IMPLEMENTATIONS.length),
				everySource ? next.day : "<not every source begins the month then>",
				lastDay ? newMoon.day : "<not the month's last day>",
				fpmtSojong && rabtenSojong ? newMoon.day : "<a Sojong elsewhere>",
				icon.iso === next.toString() ? next.day : "<FPMT's mark is elsewhere>",
			];
		},
	},
	{
		what: "the mansion figure, its days, and the Henning comparison tied to them",
		pattern:
			/agrees, for Phugpa, with FPMT's published codes on \*\*([\d.]+)%\*\* of the ([\d,]+) days in (\d+)–(\d+) CE \(Tibetan (\d+)–(\d+)\) whose code can name one\. Henning's published daily calendars, compared outside the test suite, give the same mansion as this engine on all ([\d,]+) of those days/,
		expected: () => [
			pct(mansionDays.length - mansionDisagreements().length, mansionDays.length),
			count(mansionDays.length),
			FPMT_WINDOW.first.year,
			FPMT_WINDOW.last.year,
			...tibetanYears(FPMT_WINDOW.first, FPMT_WINDOW.last),
			// The Henning comparison runs outside the suite, over exactly these days, in
			// scripts/evidence/henning-mansions/compare.mjs. Extending FPMT's data moves this figure,
			// and the sentence must then be re-measured with that harness, not re-typed.
			count(mansionDays.length),
		],
	},
	{
		what: "FPMT's moon against the two computed calendars",
		pattern:
			/differ from FPMT on the same ones: FPMT's moon runs slightly ahead of both, mostly on days/,
		notAssertable:
			"Henning's calendars are compared outside the suite, in scripts/evidence/henning-mansions/",
	},
	{
		what: "the mansion residual's shape over time, and the days fitting no pattern",
		pattern:
			/and far more often in (\d+) than in any other year\. No cause is established, and \*\*(\w+) days in (\w+) years fit no pattern at all\*\*/,
		expected: () => {
			const years = [...MANSION_BY_YEAR.keys()];
			const peak = years.reduce((a, b) =>
				(MANSION_BY_YEAR.get(b) ?? 0) > (MANSION_BY_YEAR.get(a) ?? 0) ? b : a,
			);
			const peakCount = MANSION_BY_YEAR.get(peak) ?? 0;
			const far = years
				.filter((y) => y !== peak)
				.every((y) => 2 * (MANSION_BY_YEAR.get(y) ?? 0) <= peakCount);
			const middle = mansionDisagreements().filter((d) => d.position >= 0.15 && d.position <= 0.85);
			return [
				far ? peak : `<${peak} is not far above the others>`,
				word(middle.length),
				word(FPMT_WINDOW.last.year - FPMT_WINDOW.first.year + 1),
			];
		},
	},
	{
		what: "the favorability figure and its own days",
		pattern:
			/agrees with their printed prefixes on ([\d.]+)% of the ([\d,]+) days whose code can be read/,
		expected: () => [
			pct(favorabilityDays.length - favorabilityDisagreements.length, favorabilityDays.length),
			count(favorabilityDays.length),
		],
	},
	{
		what: "the yoga's other days, each outvoted by FPMT's own calendars",
		pattern:
			/On each of the (\w+) days where they differ, FPMT's own calendars print the opposite verdict for the same pair of elements on more than a (\w+) other days, and the same verdict on none, so these (\w+) are almost certainly misprints\./,
		expected: () => {
			const days = favorabilityContradictions();
			const outvoted = days.every((day) => day.sameWay === 0 && day.otherWay > 100);
			return [
				word(days.length),
				outvoted ? word(100) : "<not every day outvoted by a hundred>",
				word(days.length),
			];
		},
	},
	{
		what: "the dictionary's yogas, groups, and FPMT's favorable ones",
		pattern:
			/states the same element pair for each of the (\w+) yogas and grades them into (\w+) groups, shipped as `auspiciousness`; its grading agrees with FPMT's favorable (\w+)\. That is a check on the (\w+) rows of a table/,
		expected: () => {
			const favorable = astrology.ELEMENTAL_YOGAS.filter((y) => y.favorable);
			const agrees = astrology.ELEMENTAL_YOGAS.every(
				(y) => y.favorable === ["good", "restorative"].includes(y.auspiciousness.englishName),
			);
			return [
				word(YOGA_NAMES.length),
				word(new Set(YOGA_NAMES.map((y) => y.auspiciousness)).size),
				agrees ? word(favorable.length) : "<the grading and FPMT disagree>",
				word(astrology.ELEMENTAL_YOGAS.length),
			];
		},
	},
	{
		what: "what is not computed",
		pattern:
			/Nor are two things his main text describes and almanacs print, the twenty-seven astronomical yogas and the karaṇas/,
		notAssertable:
			"their location is in Janson's LaTeX, which is deliberately kept out of the repository",
	},

	// Why the results are identical everywhere
	{
		what: "the polyfill builds compared",
		pattern: /under the built-in `Temporal` and under three\s+polyfill builds/,
		notAssertable:
			"a count of the implementations a run used, recorded with its versions in docs/development/testing.md",
	},
	{
		what: "the count of design decisions",
		pattern: /(\w+) design decisions do most of the work here, and (\w+) are structural/,
		expected: () => {
			const bold = paragraphs(between(/a matter of\s+care:/, /## How to cite/)).filter((p) =>
				p.startsWith("**"),
			).length;
			return [word(bold), bold === 2 ? "both" : `<${bold}>`];
		},
	},
	{
		what: "daybreak",
		pattern: /about 5 a\.m\. local mean solar time/,
		notAssertable: "held by the absence of any location input, not by a measurement",
	},
	{
		what: "the sunrise argument",
		pattern: /would make every answer depend on one/,
		notAssertable: "an argument",
	},

	// How to cite this
	{
		what: "the citation example, which names one source and its exact window",
		pattern:
			/"agrees with (.+?)'s calculator on every day from (.+?) to (.+?)" is the claim that can be checked\./,
		expected: () => {
			const s = sourceNamed("Lotsawa House");
			return [
				s.differing.length === 0 ? s.name : "<does not agree on every day>",
				long(LOTSAWA_WINDOW.first),
				long(LOTSAWA_WINDOW.last),
			];
		},
	},

	// Numbers the page carries that are not claims at all
	{
		what: "the lineage argument",
		pattern:
			/because the two did not arrive at their answer the same way\. Two programs descended from the same source/,
		notAssertable: "an argument; its link is checked below",
	},
	{
		what: "what the engine can express",
		pattern: /The engine can express both, and their leap months/,
		notAssertable: "a statement about expressiveness; test/support/versions.ts builds both configs",
	},
	{
		what: "the opening's example of an error",
		pattern: /a day number one higher than the almanac prints/,
		notAssertable: "an illustration",
	},
	{
		what: "the paper's arXiv identifier, in the link text and the address",
		pattern: /\[arXiv:1401\.6285\]\(https:\/\/arxiv\.org\/abs\/1401\.6285\)/,
		notAssertable: "provenance",
	},
];

// ---- the suite -------------------------------------------------------------------------------------

describe("why-trust-these-dates claims", () => {
	// The holy-day table over the century, built once here rather than inside the first claim's time.
	beforeAll(() => {
		divergenceTable();
	}, 300_000);

	const matchesOf = (claim: Claim) => [
		...text.matchAll(new RegExp(claim.pattern.source, `${claim.pattern.flags}g`)),
	];

	it("finds every claim exactly once", () => {
		const wrong = CLAIMS.map((claim) => ({
			what: claim.what,
			found: matchesOf(claim).length,
		})).filter((entry) => entry.found !== 1);
		expect(wrong).toEqual([]);
	});

	it("classifies every claim as asserted or not assertable, never both", () => {
		const unclassified = CLAIMS.filter(
			(claim) => (claim.expected === undefined) === (claim.notAssertable === undefined),
		).map((claim) => claim.what);
		expect(unclassified).toEqual([]);
	});

	it.each(
		CLAIMS.filter((claim) => claim.expected !== undefined).map(
			(claim) => [claim.what, claim] as const,
		),
	)("%s", { timeout: 30_000 }, (_what, claim) => {
		const [match] = matchesOf(claim);
		expect(match, "the page no longer says this").toBeDefined();
		const read = (match as RegExpExecArray).slice(1).map((group) => group.toLowerCase());
		const computed = (claim.expected as () => readonly (string | number)[])().map((value) =>
			String(value).toLowerCase(),
		);
		expect(read).toEqual(computed);
	});

	/**
	 * The guard against the gap CLAUDE.md records for the docblock suite, which "is maintained by hand
	 * and nothing checks it is complete". A figure added to the page later fails here until it is either
	 * asserted or listed with the reason it cannot be.
	 */
	it("leaves no figure on the page unclassified", () => {
		const spans = CLAIMS.flatMap((claim) =>
			matchesOf(claim).map((m) => [m.index, m.index + m[0].length] as const),
		);
		const words = Object.values(NUMBER_WORDS)
			.concat("both")
			.sort((a, b) => b.length - a.length);
		// `(?<!_A)`: the 2 of a config's name, as in `PHUGPA_A2_EXACT`, is not a figure.
		const token = new RegExp(
			`(?<!_A)\\d+(?:[.,]\\d+)*|(?<![\\w-])(?:${words.join("|")})(?!\\w)`,
			"gi",
		);
		const unclaimed = [...text.matchAll(token)]
			.filter((m) => !spans.some(([from, to]) => m.index >= from && m.index < to))
			.map((m) => `"${m[0]}" in "…${text.slice(Math.max(0, m.index - 40), m.index + 40)}…"`);
		expect(unclaimed).toEqual([]);
	});

	it("covers every day of each source's window, and of the union", () => {
		const gaps: string[] = [];
		const days = (w: { first: Temporal.PlainDate; last: Temporal.PlainDate }) =>
			w.first.until(w.last, { largestUnit: "days" }).days + 1;
		for (const s of PHUGPA_SOURCES) {
			if (new Set(s.rows.map((r) => r.iso)).size !== days(windowOf(s.rows))) gaps.push(s.name);
		}
		if (UNION.size !== days(UNION_WINDOW)) gaps.push("the union");
		expect(gaps).toEqual([]);
	});

	it("contains the Losar the Royal Government rows are said to include", () => {
		expect(RGOB_FEATURES.losar).toBe(1);
	});

	it("holds the shipped sojong rule to Rabten's days, in both directions, as the page says", () => {
		const rule = observances.EXAMPLE_OBSERVANCES.rules.find((r) => r.id === "sojong");
		expect(rule).toBeDefined();
		const config = {
			...observances.EXAMPLE_OBSERVANCES,
			id: "sojong-only",
			rules: rule === undefined ? [] : [rule],
		};
		const engine = new Set(
			getObservancesChunked(RABTEN_WINDOW.first, RABTEN_WINDOW.last, config).map((o) =>
				o.date.isoDate.toString(),
			),
		);
		const rabten = new Set(RABTEN_SOJONG.map((row) => row.iso));
		expect({
			missing: [...rabten].filter((iso) => !engine.has(iso)),
			invented: [...engine].filter((iso) => !rabten.has(iso)),
		}).toEqual({ missing: [], invented: [] });
	});

	it("does not call FPMT's observance set by a school's name", () => {
		// Kopan Monastery, also Gelug, prints the opposite doubled-day choice for the 2024 Chokhor
		// Duchen, so "Gelug" claimed a universality the data contradicts — the reason the export was
		// renamed DEFAULT_OBSERVANCES.
		expect(document).not.toMatch(/Gelug/);
		expect(Object.keys(observances)).toContain("EXAMPLE_OBSERVANCES");
	});

	it("ships no Tsurphu or Mongolian calendar on any entry point", () => {
		const names = [root, observances, astrology].flatMap((barrel) => Object.keys(barrel));
		expect(names.filter((name) => /tsurphu|mongol/i.test(name))).toEqual([]);
	});

	it("refuses month and lunar-day attributes and the yoga for both Bhutanese traditions", () => {
		const codes = [BHUTAN_A2_ROUNDED, BHUTAN_A2_EXACT].flatMap((tradition) => [
			thrownBy(() => astrology.elementalYogaFor(Temporal.PlainDate.from("2026-09-01"), tradition))
				?.code,
			thrownBy(() => astrology.monthAttributesFor({ year: 2153, month: 1 }, tradition))?.code,
			thrownBy(() => astrology.lunarDayAttributesFor({ year: 2153, month: 1, day: 1 }, tradition))
				?.code,
		]);
		expect(codes).toEqual(Array(6).fill("TCT_ATTRIBUTE_NOT_SOURCED"));
	});

	describe("links into the repository", () => {
		const BASE = "https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/";
		const slugify = (heading: string) =>
			heading
				.trim()
				.toLowerCase()
				.replace(/[^\p{L}\p{N}\s-]/gu, "")
				.replace(/\s+/g, "-");
		const links = [...document.matchAll(/\]\((https:\/\/github\.com\/[^)\s]+)\)/g)].map(
			(m) => m[1] as string,
		);

		it("are all to this repository's main branch", () => {
			expect(links.length).toBeGreaterThan(0);
			expect(links.filter((link) => !link.startsWith(BASE))).toEqual([]);
		});

		it("resolve to a file, and a fragment to one of its headings", () => {
			const broken: string[] = [];
			for (const link of links) {
				const [path, fragment] = link.slice(BASE.length).split("#") as [string, string | undefined];
				const url = new URL(`../${path}`, import.meta.url);
				if (!existsSync(url)) {
					broken.push(`${link}: no such file`);
					continue;
				}
				if (fragment === undefined) continue;
				const headings = [...readFileSync(url, "utf8").matchAll(/^#{1,6}\s+(.+?)\s*$/gm)].map((m) =>
					slugify(m[1] as string),
				);
				if (!headings.includes(fragment)) broken.push(`${link}: no heading #${fragment}`);
			}
			expect(broken).toEqual([]);
		});
	});

	/**
	 * Second, and deliberately so. Every window above is anchored to its fixture; this checks only that
	 * `docs/development/testing.md`, the one other document allowed to state a window, says the same. Two documents
	 * sharing an error would pass this and fail the anchors, which is why it is not the anchor.
	 */
	describe("docs/development/testing.md states the same windows", () => {
		it.each(PHUGPA_SOURCES.map((s) => [s.name, s] as const))("%s", (_name, s) => {
			const row = new RegExp(
				`^\\| ${s.name} \\| (.+?) – (.+?) \\(Tibetan (\\d+)–(\\d+)\\), ([\\d,]+) days \\|`,
				"m",
			).exec(testingDocument);
			const w = windowOf(s.rows);
			expect(row?.slice(1)).toEqual([
				short(w.first),
				short(w.last),
				...tibetanYears(w.first, w.last).map(String),
				count(s.rows.length),
			]);
		});

		it("the Drukpa app's months", () => {
			const stated =
				/holds ([\w-]+) whole months of the app's month view, ([\d,]+) days: (.+?) CE \(Tibetan (\d+)–(\d+)\)\./.exec(
					testingDocument,
				);
			const { first, last } = APP_WINDOW;
			// "July and October 2024" names the year once, so the months are read off the names alone.
			const named = [...(stated?.[3] ?? "").matchAll(/[A-Z][a-z]+/g)].map((m) => m[0]);
			const years = [...(stated?.[3] ?? "").matchAll(/\d{4}/g)].map((m) => Number(m[0]));
			const months = DRUKPA_APP_MONTHS.map((row) => plain(`${row.yearMonth}-01`));
			expect([stated?.[1], stated?.[2], named, years, stated?.[4], stated?.[5]]).toEqual([
				word(DRUKPA_APP_MONTHS.length),
				count(APP_DAYS.length),
				months.map(monthName),
				[...new Set(months.map((m) => m.year))],
				...tibetanYears(first, last, root.PHUGPA_A2_EXACT).map(String),
			]);
		});

		it("the union and the Bhutanese window", () => {
			const union =
				/^\| Cross-check fixtures, day by day \| (.+?) – (.+?) \(Tibetan (\d+)–(\d+)\), between them \|/m.exec(
					testingDocument,
				);
			const bhutan =
				/^\| `BHUTAN_A2_EXACT`, day by day \| (.+?) – (.+?) \(Tibetan (\d+)–(\d+)\) \|/m.exec(
					testingDocument,
				);
			expect([union?.slice(1), bhutan?.slice(1)]).toEqual([
				[
					short(UNION_WINDOW.first),
					short(UNION_WINDOW.last),
					...tibetanYears(UNION_WINDOW.first, UNION_WINDOW.last).map(String),
				],
				[
					short(bhutanStart),
					short(trustedEnd),
					...tibetanYears(bhutanStart, trustedEnd, BHUTAN_A2_EXACT).map(String),
				],
			]);
		});
	});
});
