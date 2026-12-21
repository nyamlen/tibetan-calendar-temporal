import {
	type CalendarId,
	COLUMN_DATES,
	type ColumnId,
	settingFor,
} from "../../scripts/evidence/holy-day-agreement/settings.ts";
import {
	isoToTibetan,
	PHUGPA_A2_EXACT,
	PHUGPA_A2_ROUNDED,
	type TraditionConfig,
} from "../../src/index.js";
import type { Observance, ObservanceConfig, ObservanceRule } from "../../src/observances/types.js";
import { A2_OF, printedColumns, settingSeen } from "./holy-day-settings.js";
import { getObservancesChunked } from "./observances-chunked.js";

// The computed holy-day table that docs/why-trust-these-dates.md quotes: per holy day, on how many
// occurrences of 2000–2100 CE (Tibetan 2126–2227) the five Phugpa calendars, each computed by the
// engine under its own settings (scripts/evidence/holy-day-agreement/settings.ts) and its own value of
// a₂, put it on different days, how far apart, and why.
//
// An occurrence is one Tibetan year's instance of a yearly holy day, or one Tibetan month's of a
// monthly one (the two months of a doubled pair separately), keyed as the evidence keys it:
// "2163 losar", "2152/9 d30", "2156/11L d30". The occurrences are enumerated from the engine's own
// months, as scripts/evidence/holy-day-agreement/engine.mjs's occurrencesOf does; the printed view in
// compare.mjs is held to this one occurrence by occurrence (test/holy-day-divergence.test.ts).

/** The five calendars, alphabetically by printed name, a leading "the" ignored. */
export const CALENDARS: readonly CalendarId[] = ["steinert", "drukpa", "fpmt", "lotsawa", "rabten"];
export type A2 = "rounded" | "exact";
const TRADITION: Readonly<Record<A2, TraditionConfig>> = {
	rounded: PHUGPA_A2_ROUNDED,
	exact: PHUGPA_A2_EXACT,
};
const a2Of = (calendar: CalendarId): A2 =>
	A2_OF[calendar] === PHUGPA_A2_ROUNDED ? "rounded" : "exact";

// Counted occurrences lie three days inside 2000–2100 CE, as compare.mjs's awayFromEdges has it.
const COUNTED = { from: "2000-01-04", to: "2100-12-28" } as const;
// The engine's months are read over a wider range, so that every occurrence touching the window is
// whole; its first and last month are not enumerated, being cut.
const ENUMERATED = { from: "1999-10-01", to: "2101-04-30" } as const;
const MARKED = { from: "2000-01-01", to: "2100-12-31" } as const;

const COLUMNS = Object.keys(COLUMN_DATES) as ColumnId[];

export type Cause = "doubled" | "skipped" | "yearlyMonth" | "a2";
const CAUSES: readonly Cause[] = ["doubled", "skipped", "yearlyMonth", "a2"];
type Kind = Exclude<Cause, "a2">;

/** How far apart two calendars put an occurrence, from the largest to the smallest. */
export type Distance = "notMarked" | "aboutAMonth" | "oneDay" | "bothDays";
const DISTANCES: readonly Distance[] = ["notMarked", "aboutAMonth", "oneDay", "bothDays"];

export interface Occurrence {
	readonly key: string;
	readonly column: ColumnId;
	/** Every day the occurrence could fall on, under either value of a₂, sorted. */
	readonly span: readonly string[];
	readonly causes: readonly Cause[];
	/** The kinds of date the occurrence falls on under each value of a₂. */
	readonly kinds: Readonly<Record<A2, readonly Kind[]>>;
	/** The days each printing calendar marks, under its own settings and value of a₂. */
	readonly marks: Readonly<Partial<Record<CalendarId, readonly string[]>>>;
}

export interface DivergenceRow {
	readonly column: ColumnId;
	readonly causes: readonly Cause[];
	/** All the holy day's occurrences in the window. */
	readonly of: number;
	/** Those of this row on which the calendars differ. */
	readonly differ: number;
	readonly distances: Readonly<Partial<Record<Distance, number>>>;
	readonly groups: readonly {
		readonly calendars: readonly { readonly id: CalendarId; readonly setting: string }[];
	}[];
	/** Calendars whose window never shows their setting for one of the row's causes, left out. */
	readonly notSeen: readonly CalendarId[];
	readonly differing: readonly string[];
}

export interface HolyDayTotal {
	readonly column: ColumnId;
	readonly of: number;
	readonly differ: number;
	readonly largest: Distance | null;
}

// ---- The engine's months under one value of a₂.
interface Day {
	readonly iso: string;
	readonly year: number;
	readonly month: number;
	readonly isLeapMonth: boolean;
	readonly day: number;
}
interface Month {
	readonly key: string;
	readonly year: number;
	readonly month: number;
	readonly days: Day[];
	order?: 0 | 1;
}
interface EngineCalendar {
	readonly dateOf: ReadonlyMap<string, Day>;
	readonly months: readonly Month[];
}
const monthKey = (t: { year: number; month: number; isLeapMonth: boolean }) =>
	`${t.year}/${t.month}${t.isLeapMonth ? "L" : ""}`;

const calendars = new Map<A2, EngineCalendar>();
function engineCalendar(a2: A2): EngineCalendar {
	const cached = calendars.get(a2);
	if (cached !== undefined) return cached;
	const dateOf = new Map<string, Day>();
	const months: Month[] = [];
	const end = Temporal.PlainDate.from(ENUMERATED.to);
	for (
		let d = Temporal.PlainDate.from(ENUMERATED.from);
		Temporal.PlainDate.compare(d, end) <= 0;
		d = d.add({ days: 1 })
	) {
		const t = isoToTibetan(d, TRADITION[a2]);
		const day: Day = {
			iso: d.toString(),
			year: t.year,
			month: t.month,
			isLeapMonth: t.isLeapMonth,
			day: t.day,
		};
		dateOf.set(day.iso, day);
		const key = monthKey(t);
		if (months.at(-1)?.key !== key) months.push({ key, year: t.year, month: t.month, days: [] });
		months.at(-1)?.days.push(day);
	}
	const byNumber = new Map<string, Month[]>();
	for (const m of months)
		byNumber.set(`${m.year}/${m.month}`, [...(byNumber.get(`${m.year}/${m.month}`) ?? []), m]);
	for (const twins of byNumber.values())
		if (twins.length === 2) for (const [i, m] of twins.entries()) m.order = i as 0 | 1;
	const calendar = { dateOf, months };
	calendars.set(a2, calendar);
	return calendar;
}

// ---- Occurrences.
interface Part {
	readonly kind: "plain" | Exclude<Kind, "yearlyMonth">;
	/** The days it could fall on: its day, both days of a doubled one, or either side of a skipped one. */
	readonly days: readonly string[];
}
interface Enumerated {
	readonly key: string;
	readonly column: ColumnId;
	readonly parts: readonly Part[];
}

function place(months: readonly Month[], index: number, day: number): Part {
	const month = months[index];
	if (month === undefined) throw new Error(`no month ${index}`);
	const hits = month.days.filter((d) => d.day === day).map((d) => d.iso);
	if (hits.length === 1) return { kind: "plain", days: hits };
	if (hits.length === 2) return { kind: "doubled", days: hits };
	if (hits.length !== 0) throw new Error(`${month.key}: day ${day} on ${hits.length} days`);
	const before =
		month.days.filter((d) => d.day < day).at(-1)?.iso ?? months[index - 1]?.days.at(-1)?.iso;
	const after = month.days.find((d) => d.day > day)?.iso ?? months[index + 1]?.days[0]?.iso;
	if (before === undefined || after === undefined)
		throw new Error(`${month.key}: day ${day} at the edge`);
	return { kind: "skipped", days: [before, after] };
}

const enumerations = new Map<A2, ReadonlyMap<string, Enumerated>>();
function enumerate(a2: A2): ReadonlyMap<string, Enumerated> {
	const cached = enumerations.get(a2);
	if (cached !== undefined) return cached;
	const { months } = engineCalendar(a2);
	const out = new Map<string, Enumerated>();
	months.forEach((month, index) => {
		if (index === 0 || index === months.length - 1) return;
		for (const column of COLUMNS) {
			const { month: m, day } = COLUMN_DATES[column];
			if (m === undefined) {
				const key = `${month.key} ${column}`;
				out.set(key, { key, column, parts: [place(months, index, day)] });
			} else if (month.month === m && month.order !== 1) {
				const parts = [place(months, index, day)];
				if (month.order === 0) parts.push(place(months, index + 1, day));
				const key = `${month.year} ${column}`;
				out.set(key, { key, column, parts });
			}
		}
	});
	enumerations.set(a2, out);
	return out;
}

function kindsOf(e: Enumerated): Kind[] {
	const kinds = new Set<Kind>();
	for (const part of e.parts) if (part.kind !== "plain") kinds.add(part.kind);
	if (e.parts.length === 2) kinds.add("yearlyMonth");
	return CAUSES.filter((c): c is Kind => kinds.has(c as Kind));
}

// ---- Each calendar's marks, keyed to their occurrence.
const LEAP_MONTH = { first: "leap", second: "regular", both: "both" } as const;

/**
 * The key of the occurrence an observance stands for: the day its rule names, not the day it landed
 * on, so that Losar put on the day before a skipped day 1 belongs to the new year.
 */
export function occurrenceKey(o: Observance, column: ColumnId, tradition: TraditionConfig): string {
	const { day } = COLUMN_DATES[column];
	let date = o.date;
	if (o.resolution === "dayBeforeSkipped" && date.day >= day)
		date = isoToTibetan(date.isoDate.add({ days: 1 }), tradition);
	else if (o.resolution === "dayAfterSkipped" && date.day <= day)
		date = isoToTibetan(date.isoDate.subtract({ days: 1 }), tradition);
	return COLUMN_DATES[column].month === undefined
		? `${monthKey(date)} ${column}`
		: `${date.year} ${column}`;
}

const markCache = new Map<string, ReadonlyMap<string, readonly string[]>>();
/** A calendar's marks under its settings and the given value of a₂: occurrence key to sorted days. */
export function marksFor(calendar: CalendarId, a2: A2): ReadonlyMap<string, readonly string[]> {
	const cacheKey = `${calendar} ${a2}`;
	const cached = markCache.get(cacheKey);
	if (cached !== undefined) return cached;
	const columns = printedColumns(calendar);
	const rules: ObservanceRule[] = columns.map((column) => {
		const { month, day } = COLUMN_DATES[column];
		const s = settingFor(calendar, column);
		return {
			id: column,
			englishName: column,
			when:
				month === undefined
					? { type: "monthly", days: [day] }
					: { type: "annual", dates: [{ month, day }] },
			doubledDay: s.doubled,
			skippedDay: s.skipped,
		};
	});
	const yearlyMonth = settingFor(calendar, columns[0] ?? "losar").yearlyMonth;
	const config: ObservanceConfig = {
		id: `${calendar}-settings`,
		englishName: `Holy days under ${calendar}'s settings`,
		doubledDay: "first",
		skippedDay: "following",
		leapMonth: LEAP_MONTH[yearlyMonth],
		rules,
	};
	const tradition = TRADITION[a2];
	const marks = new Map<string, string[]>();
	for (const o of getObservancesChunked(
		Temporal.PlainDate.from(MARKED.from),
		Temporal.PlainDate.from(MARKED.to),
		config,
		tradition,
	)) {
		const key = occurrenceKey(o, o.rule.id as ColumnId, tradition);
		marks.set(key, [...(marks.get(key) ?? []), o.date.isoDate.toString()].sort());
	}
	markCache.set(cacheKey, marks);
	return marks;
}

// ---- The counted occurrences of a column.
interface Core {
	readonly key: string;
	readonly column: ColumnId;
	readonly span: readonly string[];
	readonly causes: readonly Cause[];
	readonly kinds: Readonly<Record<A2, readonly Kind[]>>;
}
const coreCache = new Map<string, readonly Core[]>();
function cores(column: ColumnId, counted: boolean, only?: A2): readonly Core[] {
	const cacheKey = `${column} ${counted} ${only ?? ""}`;
	const cached = coreCache.get(cacheKey);
	if (cached !== undefined) return cached;
	const values: readonly A2[] = only === undefined ? ["rounded", "exact"] : [only];
	const keys = new Set(
		values.flatMap((a2) =>
			[...enumerate(a2).values()].filter((e) => e.column === column).map((e) => e.key),
		),
	);
	const out: Core[] = [];
	for (const key of keys) {
		const rounded = enumerate("rounded").get(key);
		const exact = enumerate("exact").get(key);
		const present = [rounded, exact].filter((e): e is Enumerated => e !== undefined);
		const span = [...new Set(present.flatMap((e) => e.parts.flatMap((p) => p.days)))].sort();
		if (counted) {
			if (rounded === undefined || exact === undefined)
				throw new Error(`${key}: under one value of a₂ only`);
			if ((span[0] ?? "") < COUNTED.from || (span.at(-1) ?? "9") > COUNTED.to) continue;
		}
		const kinds = { rounded: rounded ? kindsOf(rounded) : [], exact: exact ? kindsOf(exact) : [] };
		const differ = kinds.rounded.join() !== kinds.exact.join();
		const causes = CAUSES.filter((c) =>
			c === "a2" ? differ : [...kinds.rounded, ...kinds.exact].includes(c),
		);
		out.push({ key, column, span, causes, kinds });
	}
	out.sort((a, b) => (a.span[0] ?? "").localeCompare(b.span[0] ?? ""));
	coreCache.set(cacheKey, out);
	return out;
}

/**
 * Every counted occurrence of the column, with each printing calendar's marked days under its own
 * settings and value of a₂. `counted: false` gives every occurrence of the enumerated range, and `a2`
 * those enumerated under one value only; both are for the tests.
 */
export function occurrences(
	column: ColumnId,
	calendarIds: readonly CalendarId[] = CALENDARS,
	options: { readonly counted?: boolean; readonly a2?: A2 } = {},
): readonly Occurrence[] {
	const printing = calendarIds.filter((c) => printedColumns(c).includes(column));
	return cores(column, options.counted ?? true, options.a2).map((core) => ({
		...core,
		marks: Object.fromEntries(printing.map((c) => [c, marksFor(c, a2Of(c)).get(core.key) ?? []])),
	}));
}

// ---- Grouping, distance and the table.
const daysApart = (x: string, y: string) => Math.abs(Temporal.PlainDate.from(x).until(y).days);

// The farthest any day of one set lies from the nearest day of the other.
function distance(a: readonly string[], b: readonly string[]): Distance {
	if (a.length === 0 || b.length === 0) return "notMarked";
	const far = (from: readonly string[], to: readonly string[]) =>
		Math.max(...from.map((x) => Math.min(...to.map((y) => daysApart(x, y)))));
	const apart = Math.max(far(a, b), far(b, a));
	if (apart >= 25) return "aboutAMonth";
	if (a.every((x) => b.includes(x)) || b.every((x) => a.includes(x))) return "bothDays";
	if (apart === 1) return "oneDay";
	throw new Error(
		`${a.join("+")} and ${b.join("+")}: ${apart} days apart, which no distance names`,
	);
}

function settingLabel(calendar: CalendarId, column: ColumnId, causes: readonly Cause[]): string {
	const s = settingFor(calendar, column);
	const label = causes.map((c) => (c === "a2" ? a2Of(calendar) : s[c]));
	return label.length === 0 ? "plain" : label.join(", ");
}

const tableCache = new Map<string, readonly DivergenceRow[]>();
/** One row per holy day and combination of causes that occurs, for the given calendars. */
export function divergenceTable(
	options: { readonly calendars?: readonly CalendarId[]; readonly requireSeen?: boolean } = {},
): readonly DivergenceRow[] {
	const calendarIds = options.calendars ?? CALENDARS;
	const requireSeen = options.requireSeen ?? true;
	const cacheKey = `${calendarIds.join()} ${requireSeen}`;
	const cached = tableCache.get(cacheKey);
	if (cached !== undefined) return cached;
	const rows: DivergenceRow[] = [];
	for (const column of COLUMNS) {
		const all = occurrences(column, calendarIds);
		const byCauses = new Map<string, Occurrence[]>();
		for (const o of all)
			byCauses.set(o.causes.join(), [...(byCauses.get(o.causes.join()) ?? []), o]);
		const combinations = [...byCauses.keys()].sort((a, b) => causeRank(a) - causeRank(b));
		for (const combination of combinations) {
			const occs = byCauses.get(combination) ?? [];
			const causes = occs[0]?.causes ?? [];
			const printing = CALENDARS.filter(
				(c) => calendarIds.includes(c) && printedColumns(c).includes(column),
			);
			const notSeen = requireSeen
				? printing.filter((c) =>
						causes.some((cause) => cause !== "a2" && !settingSeen(c, column, cause)),
					)
				: [];
			const grouped = printing.filter((c) => !notSeen.includes(c));
			let partition: string | undefined;
			let partitionKey: string | undefined;
			let groups: DivergenceRow["groups"] = [];
			const distances: Partial<Record<Distance, number>> = {};
			const differing: string[] = [];
			for (const o of occs) {
				const bySet = new Map<string, CalendarId[]>();
				for (const c of grouped) {
					const days = (o.marks[c] ?? []).join("+");
					bySet.set(days, [...(bySet.get(days) ?? []), c]);
				}
				const firstOf = (cs: readonly CalendarId[]) =>
					Math.min(...cs.map((c) => CALENDARS.indexOf(c)));
				const sets = [...bySet.entries()].sort(([, a], [, b]) => firstOf(a) - firstOf(b));
				if (sets.length < 2) continue;
				const shape = sets.map(([, cs]) => cs.join(" ")).join(" | ");
				if (partition === undefined) {
					partition = shape;
					partitionKey = o.key;
					groups = sets.map(([, cs]) => ({
						calendars: cs.map((id) => ({ id, setting: settingLabel(id, column, causes) })),
					}));
				} else if (partition !== shape)
					throw new Error(
						`${partitionKey} and ${o.key} group the calendars differently: ${partition}; ${shape}`,
					);
				let largest: Distance = "bothDays";
				for (const [i, [a]] of sets.entries())
					for (const [b] of sets.slice(i + 1)) {
						const d = distance(a === "" ? [] : a.split("+"), b === "" ? [] : b.split("+"));
						if (DISTANCES.indexOf(d) < DISTANCES.indexOf(largest)) largest = d;
					}
				distances[largest] = (distances[largest] ?? 0) + 1;
				differing.push(o.key);
			}
			if (groups.length === 0)
				groups = [
					{ calendars: grouped.map((id) => ({ id, setting: settingLabel(id, column, causes) })) },
				];
			rows.push({
				column,
				causes,
				of: all.length,
				differ: differing.length,
				distances,
				groups,
				notSeen,
				differing,
			});
		}
	}
	tableCache.set(cacheKey, rows);
	return rows;
}
const causeRank = (combination: string) =>
	combination === ""
		? 0
		: combination.split(",").reduce((n, c) => n * 5 + CAUSES.indexOf(c as Cause) + 1, 0);

/** Per holy day, the distinct occurrences on which the calendars differ, over all its rows. */
export function holyDayTotals(): readonly HolyDayTotal[] {
	const table = divergenceTable();
	return COLUMNS.map((column) => {
		const rows = table.filter((r) => r.column === column);
		const keys = new Set(rows.flatMap((r) => r.differing));
		const seen = rows.flatMap((r) => DISTANCES.filter((d) => (r.distances[d] ?? 0) > 0));
		const largest = DISTANCES.find((d) => seen.includes(d)) ?? null;
		return { column, of: rows[0]?.of ?? 0, differ: keys.size, largest };
	});
}
