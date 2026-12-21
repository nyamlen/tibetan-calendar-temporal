import {
	type CalendarId,
	COLUMN_DATES,
	type ColumnId,
	ONE_OFFS,
} from "../../scripts/evidence/holy-day-agreement/settings.ts";
import {
	type Cause,
	type Distance,
	type DivergenceRow,
	divergenceTable,
	holyDayTotals,
	type Occurrence,
	occurrences,
} from "./holy-day-divergence.js";

// The two tables of docs/why-trust-these-dates.md, "Where the calendars put a holy day on different
// days", written from the computed table, so that the suite compares the page's rows with figures no
// one copied. Rows on which no calendar differs are left out; the page's sentences state them, and the
// suite asserts those sentences separately.

export const PAGE_NAMES: Readonly<Record<CalendarId, string>> = {
	steinert: "christian-steinert",
	drukpa: "the Drukpa app",
	fpmt: "FPMT",
	lotsawa: "Lotsawa House",
	rabten: "Rabten Choeling",
};

const HOLY_DAYS: Readonly<Record<ColumnId, string>> = {
	losar: "Losar",
	chotrul: "Chötrul Düchen",
	sagaDawa: "Saga Dawa Düchen",
	chokhor: "Chökhor Düchen",
	lhabab: "Lhabab Düchen",
	tsongkhapa: "Je Tsongkhapa's day",
	d8: "Day 8",
	d10: "Day 10",
	d15: "Day 15",
	d25: "Day 25",
	d29: "Day 29",
	d30: "Day 30",
};

const DISTANCE_WORDS: Readonly<Record<Distance, string>> = {
	notMarked: "one marks nothing",
	aboutAMonth: "about a month",
	oneDay: "one day",
	bothDays: "one marks both days",
};

const SETTING_WORDS: Readonly<Record<string, string>> = {
	"doubled first": "first day",
	"doubled second": "second day",
	"doubled both": "both days",
	"skipped preceding": "day before",
	"skipped following": "day after",
	"skipped omit": "no day",
	"yearlyMonth first": "first month",
	"yearlyMonth both": "both months",
};

const FALLS_ON: Readonly<Record<string, string>> = {
	doubled: "on a doubled day",
	skipped: "on a skipped day",
	yearlyMonth: "in a doubled month",
	"doubled,yearlyMonth": "on a doubled day in a doubled month",
	"skipped,yearlyMonth": "on a skipped day in a doubled month",
	"doubled,a2": "on a day doubled under one value of `a₂` only",
	"skipped,a2": "on a day skipped under one value of `a₂` only",
};

const known = (table: Readonly<Record<string, string>>, key: string): string => {
	const words = table[key];
	if (words === undefined) throw new Error(`the page has no words for "${key}"`);
	return words;
};

const dayMonth = (iso: string) =>
	Temporal.PlainDate.from(iso).toLocaleString("en-GB", { day: "numeric", month: "long" });
const yearOf = (iso: string) => Temporal.PlainDate.from(iso).year;

function occurrenceNamed(row: DivergenceRow, key: string): Occurrence {
	const found = occurrences(row.column).find((o) => o.key === key);
	if (found === undefined) throw new Error(`no occurrence ${key}`);
	return found;
}

/** The days each of a row's groups marks on one occurrence, in the row's group order. */
function daysByGroup(row: DivergenceRow, o: Occurrence): (readonly string[])[] {
	return row.groups.map((g) => o.marks[g.calendars[0]?.id as CalendarId] ?? []);
}

/** The row's example: its first occurrence after 2026 CE, or its only one. */
export function exampleOf(row: DivergenceRow): Occurrence {
	const all = row.differing.map((key) => occurrenceNamed(row, key));
	const next = all.find((o) => yearOf(o.span[0] as string) > 2026);
	if (next !== undefined) return next;
	const [only] = all;
	if (all.length !== 1 || only === undefined)
		throw new Error(`${row.column} ${row.causes}: no example after 2026, and not one only`);
	return only;
}

function exampleCell(row: DivergenceRow): string {
	const o = exampleOf(row);
	const days = daysByGroup(row, o);
	const [year] = o.key.split(" ");
	const cell = `${yearOf(days.flat()[0] as string)} (Tibetan ${year}): ${days
		.map((d) => d.map(dayMonth).join(" and "))
		.join("; ")}`;
	// The days are computed; where a calendar prints this very one otherwise, the cell says where to look.
	const printedOtherwise = Object.values(ONE_OFFS).some((keys) => keys.includes(o.key));
	return printedOtherwise ? `${cell} (as computed; what is printed is below)` : cell;
}

function groupsCell(row: DivergenceRow): string {
	const names = (ids: readonly CalendarId[]) => ids.map((id) => PAGE_NAMES[id]).join(", ");
	// Where a₂ is a cause, one setting can stand for two different days, so the days themselves are given.
	if (row.causes.includes("a2")) {
		if (row.differing.length !== 1) throw new Error(`${row.column}: more than one a₂ occurrence`);
		const o = occurrenceNamed(row, row.differing[0] as string);
		return daysByGroup(row, o)
			.map((days, i) => {
				const ids = row.groups[i]?.calendars.map((c) => c.id) ?? [];
				return `${days.map((d) => `${dayMonth(d)} ${yearOf(d)}`).join(" and ")}: ${names(ids)}`;
			})
			.join("; ");
	}
	const cell = row.groups
		.map((g) => {
			const settings = new Set(g.calendars.map((c) => c.setting));
			if (settings.size !== 1)
				throw new Error(`${row.column} ${row.causes}: mixed settings in a group`);
			const values = ([...settings][0] as string).split(", ");
			const words = row.causes.map((cause: Cause, i) =>
				known(SETTING_WORDS, `${cause} ${values[i]}`),
			);
			return `${words.join(", ")}: ${names(g.calendars.map((c) => c.id))}`;
		})
		.join("; ");
	return row.notSeen.length === 0 ? cell : `${cell} (not seen: ${names(row.notSeen)})`;
}

function distanceCell(row: DivergenceRow): string {
	const [distance, ...others] = Object.keys(row.distances) as Distance[];
	if (distance === undefined || others.length > 0)
		throw new Error(`${row.column} ${row.causes}: not one distance`);
	return DISTANCE_WORDS[distance];
}

/** Every distance a holy day's rows hold, the smallest first. */
function distancesCell(column: ColumnId): string {
	const rows = divergenceTable().filter((r) => r.column === column);
	const order: readonly Distance[] = ["bothDays", "oneDay", "aboutAMonth", "notMarked"];
	return order
		.filter((d) => rows.some((r) => (r.distances[d] ?? 0) > 0))
		.map((d) => DISTANCE_WORDS[d])
		.join(", or ");
}

/** One of the page's two tables, as its Markdown lines. */
export function pageTable(kind: "yearly" | "monthly"): string[] {
	const yearly = kind === "yearly";
	const lines = yearly
		? [
				"| Holy day | Where its date falls | Years they differ | How far apart | Where each calendar's settings put it | An example |",
				"|---|---|---|---|---|---|",
			]
		: [
				"| Day of the month | Where it falls | Months they differ | How far apart | Where each calendar's settings put it |",
				"|---|---|---|---|---|",
			];
	const end = yearly ? " | |" : " |";
	for (const total of holyDayTotals()) {
		const { month, day } = COLUMN_DATES[total.column];
		if ((month !== undefined) !== yearly) continue;
		const name = yearly
			? `**${HOLY_DAYS[total.column]}**, month ${month}, day ${day}`
			: `**${HOLY_DAYS[total.column]}**`;
		const of = total.of.toLocaleString("en-US");
		lines.push(
			`| ${name} | any cause | **${total.differ} of ${of}** | ${distancesCell(total.column)} |${end}`,
		);
		for (const row of divergenceTable()) {
			if (row.column !== total.column || row.differ === 0) continue;
			const cells = [
				"",
				known(FALLS_ON, row.causes.join()),
				String(row.differ),
				distanceCell(row),
				groupsCell(row),
				...(yearly ? [exampleCell(row)] : []),
			];
			lines.push(`|${cells.map((c) => (c === "" ? " " : ` ${c} `)).join("|")}|`);
		}
	}
	return lines;
}
