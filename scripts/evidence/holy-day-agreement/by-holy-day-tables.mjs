// node by-holy-day-tables.mjs [--write]
//
// The tables of the README's "Where the calendars put each holy day on different days", built from
// recorded-results.json's byHolyDay, so that no figure is copied by hand. Prints them; --write puts
// them into the README, between the section's opening prose and "### The Drukpa Lunar Calendar app".
// Run it after compare.mjs --write-recorded; test/holy-day-divergence.test.ts fails while the README's
// tables differ from what this builds.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const NAMES = {
	steinert: "christian-steinert",
	drukpa: "the Drukpa app",
	fpmt: "FPMT",
	lotsawa: "Lotsawa House",
	rabten: "Rabten Choeling",
};
const HOLY_DAYS = {
	losar: "Losar",
	chotrul: "Chötrul Düchen",
	sagaDawa: "Saga Dawa Düchen",
	chokhor: "Chökhor Düchen",
	lhabab: "Lhabab Düchen",
	tsongkhapa: "Je Tsongkhapa's day",
	d8: "8",
	d10: "10",
	d15: "15",
	d25: "25",
	d29: "29",
	d30: "30",
};
const CAUSES = {
	doubled: "a doubled date",
	skipped: "a skipped date",
	yearlyMonth: "two months with one number",
	a2: "the two values of `a₂`",
	"numbered differently": "a day numbered differently",
	"one-off": "a one-off",
	plain: "a plain date",
};
const DISTANCES = {
	notMarked: "one marks nothing",
	aboutAMonth: "about a month",
	oneDay: "one day",
	bothDays: "one marks both days",
	other: "other",
};
const SCOPES = {
	"FPMT's window, all four":
		"FPMT's window, 2022–2026 CE (Tibetan 2148–2153), with christian-steinert, Lotsawa House and Rabten Choeling",
	"the century, three":
		"The century, 2000–2100 CE (Tibetan 2126–2227): christian-steinert, Lotsawa House and Rabten Choeling",
	"the Drukpa app's months, with the century three":
		"The Drukpa app's 35 months, with christian-steinert, Lotsawa House and Rabten Choeling",
};
const FIRST_HEADING = "#### FPMT's window";
const NEXT_SECTION = "### The Drukpa Lunar Calendar app\n";

const fmt = (n) => n.toLocaleString("en-GB");
const causesOf = (label) =>
	label
		.split(", ")
		.map((c) => CAUSES[c])
		.join(" and ");
const rank = (label) => label.split(", ").map((c) => Object.keys(CAUSES).indexOf(c));
function byRank([a], [b]) {
	const ra = rank(a);
	const rb = rank(b);
	for (let i = 0; i < Math.max(ra.length, rb.length); i++)
		if ((ra[i] ?? -1) !== (rb[i] ?? -1)) return (ra[i] ?? -1) - (rb[i] ?? -1);
	return 0;
}
const groupsOf = (groups) =>
	Object.entries(groups)
		.map(
			([partition, n]) =>
				`${partition
					.split(" | ")
					.map((side) =>
						side
							.split(" ")
							.map((id) => NAMES[id])
							.join(", "),
					)
					.join(" / ")}${Object.keys(groups).length > 1 ? ` (${n})` : ""}`,
		)
		.join("; ");
const apartOf = (distances) =>
	Object.entries(distances)
		.map(([d, n]) => `${DISTANCES[d]}${Object.keys(distances).length > 1 ? ` (${n})` : ""}`)
		.join("; ");

/** The tables, as the README holds them, from recorded-results.json's parsed contents. */
export function tablesMarkdown(recorded) {
	const out = [];
	for (const { scope, result } of recorded.byHolyDay) {
		const heading = SCOPES[scope];
		if (heading === undefined) throw new Error(`no heading for the scope "${scope}"`);
		out.push(`#### ${heading}`, "");
		out.push(
			"| Holy day | Where it falls | Differ | How far apart | Calendars marking the same days |",
		);
		out.push("|---|---|---|---|---|");
		for (const column of Object.keys(HOLY_DAYS)) {
			const rows = result[column];
			if (rows === undefined) continue;
			if ((rows.plain?.differ ?? 0) !== 0)
				throw new Error(`${scope} ${column}: a plain date differs`);
			const of = Object.values(rows)[0].of;
			const total = new Set(Object.values(rows).flatMap((row) => row.differing)).size;
			out.push(`| **${HOLY_DAYS[column]}** | any cause | **${fmt(total)} of ${fmt(of)}** | | |`);
			for (const [label, row] of Object.entries(rows)
				.filter(([, r]) => r.differ > 0)
				.sort(byRank))
				out.push(
					`| | ${causesOf(label)} | ${fmt(row.differ)} | ${apartOf(row.distances)} | ${groupsOf(row.groups)} |`,
				);
		}
		out.push("");
	}
	return `${out.join("\n").trimEnd()}\n`;
}

/** The README's tables as they stand: from the first scope's heading to the next section. */
export function readmeTables(readme) {
	const start = readme.indexOf(FIRST_HEADING);
	const end = readme.indexOf(NEXT_SECTION);
	if (start < 0 || end < start) throw new Error("the README's tables were not found");
	return `${readme.slice(start, end).trimEnd()}\n`;
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
	const here = (name) => new URL(name, import.meta.url);
	const tables = tablesMarkdown(JSON.parse(readFileSync(here("recorded-results.json"), "utf8")));
	if (process.argv.includes("--write")) {
		const readme = readFileSync(here("README.md"), "utf8");
		const current = readmeTables(readme);
		writeFileSync(here("README.md"), readme.replace(current, tables));
	} else process.stdout.write(tables);
}
