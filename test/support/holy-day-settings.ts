import { readFileSync } from "node:fs";
import {
	type CalendarId,
	type ColumnId,
	ONE_OFFS,
	settingFor,
} from "../../scripts/evidence/holy-day-agreement/settings.ts";
import type { TraditionConfig } from "../../src/index.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";

// What the recorded century says about each calendar's settings, read from the pinned
// recorded-results.json, which npm test can read where it cannot read the recordings themselves.

/** The value of `a₂` whose day numbers each calendar prints (docs/sources/validation-sources.md). */
export const A2_OF: Readonly<Record<CalendarId, TraditionConfig>> = {
	fpmt: PHUGPA_A2_ROUNDED,
	steinert: PHUGPA_A2_ROUNDED,
	lotsawa: PHUGPA_A2_ROUNDED,
	rabten: PHUGPA_A2_EXACT,
	drukpa: PHUGPA_A2_EXACT,
};

type Counts = Readonly<Record<string, Readonly<Record<string, number>>>>;
interface Recorded {
	readonly placements: Readonly<
		Record<CalendarId, Readonly<Record<"doubled" | "skipped" | "yearlyMonth", Counts>>>
	>;
	readonly columnTable: Readonly<Record<CalendarId, Readonly<Record<string, unknown>>>>;
}
let cached: Recorded | undefined;
function recorded(): Recorded {
	cached ??= JSON.parse(
		readFileSync(
			new URL("../../scripts/evidence/holy-day-agreement/recorded-results.json", import.meta.url),
			"utf8",
		),
	) as Recorded;
	return cached;
}

/** The columns a calendar prints: those under it in recorded-results.json's `columnTable`. */
export function printedColumns(calendar: CalendarId): ColumnId[] {
	return Object.keys(recorded().columnTable[calendar]) as ColumnId[];
}

/**
 * Whether the calendar's window shows its setting for `cause` at this column: a count for the
 * setting's value under some printed column with the same source and value (this column alone for a
 * `"column"` source), and no other value at this column beyond its listed one-offs.
 */
export function settingSeen(
	calendar: CalendarId,
	column: ColumnId,
	cause: "doubled" | "skipped" | "yearlyMonth",
): boolean {
	const setting = settingFor(calendar, column);
	const value = setting[cause];
	const source = setting.source[cause];
	const counts = recorded().placements[calendar][cause];
	const alike = printedColumns(calendar).filter((c) => {
		if (source === "column") return c === column;
		const other = settingFor(calendar, c);
		return other.source[cause] === source && other[cause] === value;
	});
	if (!alike.some((c) => (counts[c]?.[value] ?? 0) > 0)) return false;
	const others = Object.entries(counts[column] ?? {})
		.filter(([v]) => v !== value)
		.reduce((n, [, count]) => n + count, 0);
	return others <= ONE_OFFS[calendar].filter((id) => id.split(" ")[1] === column).length;
}
