import { beforeAll, describe, expect, it } from "vitest";
import type { CalendarId, ColumnId } from "../scripts/evidence/holy-day-agreement/settings.ts";
import { COLUMN_DATES, YEARLY_COLUMNS } from "../scripts/evidence/holy-day-agreement/settings.ts";
import {
	CALENDARS,
	type DivergenceRow,
	divergenceTable,
	holyDayTotals,
	marksFor,
	type Occurrence,
	occurrences,
} from "./support/holy-day-divergence.js";
import { printedColumns } from "./support/holy-day-settings.js";

// The computed table: per holy day, on how many occurrences of 2000–2100 CE (Tibetan 2126–2227) the
// five Phugpa calendars, each computed by the engine with its own settings and its own a₂, put it on
// different days, and why. Building it runs the engine over the century ten times.

const COLUMNS = Object.keys(COLUMN_DATES) as ColumnId[];
const ids = (row: DivergenceRow) => row.groups.map((g) => g.calendars.map((c) => c.id));
const rowOf = (table: readonly DivergenceRow[], column: ColumnId, causes: readonly string[]) =>
	table.find((r) => r.column === column && r.causes.join() === causes.join());
const byKey = (column: ColumnId, key: string): Occurrence => {
	const found = occurrences(column).find((o) => o.key === key);
	if (found === undefined) throw new Error(`no occurrence ${key}`);
	return found;
};
// The days each calendar marks on an occurrence, under one value of a₂ for all of them.
const marksUnder = (o: Occurrence, a2: "rounded" | "exact") =>
	Object.fromEntries(
		CALENDARS.filter((c) => printedColumns(c).includes(o.column)).map((c) => [
			c,
			(marksFor(c, a2).get(o.key) ?? []).join("+"),
		]),
	) as Partial<Record<CalendarId, string>>;

let table: readonly DivergenceRow[];
beforeAll(() => {
	table = divergenceTable();
}, 300_000);

describe("the computed holy-day table", () => {
	it("Losar on a doubled day 1: four years, one day apart, two groups", () => {
		const row = rowOf(table, "losar", ["doubled"]);
		expect(row?.of).toBe(occurrences("losar").length);
		expect(row?.differ).toBe(4);
		expect(row?.distances).toEqual({ oneDay: 4 });
		expect(row && ids(row)).toEqual([
			["steinert", "fpmt"],
			["drukpa", "lotsawa", "rabten"],
		]);
		expect(row?.notSeen).toEqual([]);
		expect(row?.differing).toEqual(["2163 losar", "2164 losar", "2225 losar", "2226 losar"]);
	});

	it("gives the recorded days for Losar 2036", () => {
		const o = byKey("losar", "2163 losar");
		expect(o.marks.steinert).toEqual(["2036-02-28"]);
		expect(o.marks.lotsawa).toEqual(["2036-02-27"]);
		expect(o.marks.rabten).toEqual(["2036-02-27"]);
	});

	it("keys Losar on a skipped day 1, put on the day before, to its own year", () => {
		expect(byKey("losar", "2211 losar").marks.steinert).toEqual(["2084-02-06"]);
	});

	it("counts Losar in both months of a doubled first month once, about a month apart", () => {
		const o = byKey("losar", "2127 losar");
		expect(o.marks.lotsawa).toEqual(["2000-02-06", "2000-03-07"]);
		for (const c of ["steinert", "fpmt", "rabten", "drukpa"] as const)
			expect(o.marks[c]).toEqual(["2000-02-06"]);
		const rows = table.filter((r) => r.column === "losar" && r.differing.includes("2127 losar"));
		expect(rows.map((r) => r.causes)).toEqual([["yearlyMonth"]]);
		expect(rows[0]?.distances.aboutAMonth).toBeGreaterThan(0);
		expect(occurrences("losar").filter((x) => x.key === "2127 losar")).toHaveLength(1);
	});

	it("gives a monthly doubled date three groups, never a month apart", () => {
		const row = rowOf(table, "d8", ["doubled"]);
		expect(row && ids(row)).toEqual([["steinert"], ["drukpa", "lotsawa", "rabten"], ["fpmt"]]);
		expect(row?.distances.aboutAMonth).toBeUndefined();
		expect((row?.distances.bothDays ?? 0) + (row?.distances.oneDay ?? 0)).toBe(row?.differ);
	});

	it("attributes the new moon of November 2025 to a doubled date and to a₂", () => {
		const o = byKey("d30", "2152/9 d30");
		expect(o.causes).toContain("doubled");
		expect(o.causes).toContain("a2");
		// The design's counterfactual: recomputed under one value of a₂, some pair that differs agrees.
		const own = Object.entries(o.marks).map(([c, days]) => [c, (days ?? []).join("+")] as const);
		const under = marksUnder(o, "rounded");
		const pairs = own.flatMap(([a, da], i) =>
			own
				.slice(i + 1)
				.filter(([b, db]) => da !== db && under[a as CalendarId] === under[b as CalendarId]),
		);
		expect(pairs.length).toBeGreaterThan(0);
	});

	it("attributes to a₂ exactly the occurrences a₂ alone moves", () => {
		const differentKinds: string[] = [];
		const movedWithoutKinds: string[] = [];
		const misattributed: string[] = [];
		for (const column of COLUMNS)
			for (const o of occurrences(column)) {
				const kindsDiffer = o.kinds.rounded.join() !== o.kinds.exact.join();
				if (kindsDiffer) differentKinds.push(o.key);
				const moved =
					JSON.stringify(marksUnder(o, "rounded")) !== JSON.stringify(marksUnder(o, "exact"));
				if (moved && !kindsDiffer) movedWithoutKinds.push(o.key);
				if (kindsDiffer !== o.causes.includes("a2")) misattributed.push(o.key);
			}
		expect(movedWithoutKinds).toEqual([]);
		expect(misattributed).toEqual([]);
		expect(differentKinds.sort()).toEqual(["2152/9 d29", "2152/9 d30", "2173/5 d15", "2226/8 d30"]);
	});

	it("enumerates the same occurrences under both values of a₂, and every mark belongs to one", () => {
		const bad: string[] = [];
		for (const column of COLUMNS) {
			const all = new Set(occurrences(column, undefined, { counted: false }).map((o) => o.key));
			for (const a2 of ["rounded", "exact"] as const) {
				const keys = new Set(
					occurrences(column, undefined, { counted: false, a2 }).map((o) => o.key),
				);
				if ([...keys].sort().join() !== [...all].sort().join())
					bad.push(`${column} ${a2}: different occurrences`);
				for (const c of CALENDARS) {
					if (!printedColumns(c).includes(column)) continue;
					for (const key of marksFor(c, a2).keys())
						if (key.endsWith(` ${column}`) && !all.has(key))
							bad.push(`${c} ${a2} ${key}: no occurrence`);
				}
			}
		}
		expect(bad).toEqual([]);
		expect(byKey("d30", "2226/8 d30").marks.steinert).toEqual(["2099-10-14"]);
		expect(marksFor("steinert", "exact").get("2226/8 d30")).toBeUndefined();
	});

	it("totals each holy day over its rows", () => {
		for (const total of holyDayTotals()) {
			const keys = new Set(
				table.filter((r) => r.column === total.column).flatMap((r) => r.differing),
			);
			expect(total.differ).toBe(keys.size);
			expect(total.of).toBe(occurrences(total.column).length);
		}
	});

	it("lists FPMT apart for a yearly holy day on a skipped date, which its window never shows", () => {
		const rows = table.filter(
			(r) => YEARLY_COLUMNS.includes(r.column) && r.causes.includes("skipped"),
		);
		expect(rows.length).toBeGreaterThan(0);
		for (const row of rows) {
			expect(ids(row).flat()).not.toContain("fpmt");
			expect(row.notSeen).toContain("fpmt");
		}
	});

	it("counts only occurrences inside the window, three days in from each edge", () => {
		const outside = COLUMNS.flatMap((column) =>
			occurrences(column)
				.filter((o) => (o.span[0] ?? "") < "2000-01-04" || (o.span.at(-1) ?? "9") > "2100-12-28")
				.map((o) => o.key),
		);
		expect(outside).toEqual([]);
		expect(occurrences("losar")[0]?.key).toBe("2127 losar");
		expect(occurrences("d29").map((o) => o.key)).not.toContain("2227/10 d29");
	});

	it("finds no difference on a plain day", () => {
		for (const row of table.filter((r) => r.causes.length === 0)) expect(row.differ).toBe(0);
	});
});
