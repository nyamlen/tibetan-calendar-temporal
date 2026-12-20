// node altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>
// Runs compare.mjs once on the unaltered recordings, which must pass, and then once per alteration
// below on a copy of the one recording it alters, made in <scratch dir>; each altered run must fail.
// The Drukpa app's alterations copy drukpa-readings.json and pass it with --drukpa.
// An altered run counts as caught only if it exits non-zero and the fault shows where SHOWS says.
// Prints, per alteration, where it showed.
import { spawnSync } from "node:child_process";
import {
	cpSync,
	existsSync,
	readdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const [steinert, lotsawa, rabten, scratch] = process.argv.slice(2);
if (scratch === undefined) {
	console.error(
		"usage: node altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>",
	);
	process.exit(2);
}
// The Drukpa app's source is one committed file, not a directory; it is passed with --drukpa.
const dirs = { steinert, lotsawa, rabten, drukpa: join(here, "drukpa-readings.json") };
const drukpaSquare = (readings, iso, name) => {
	const square = readings.squares.find((s) => s.iso === iso && s.names.includes(name));
	if (square === undefined) throw new Error(`no ${name} on ${iso}`);
	return square;
};

const editJson = (file, edit) => {
	const value = JSON.parse(readFileSync(file, "utf8"));
	edit(value);
	writeFileSync(file, JSON.stringify(value));
};
const steinertDay = (days, iso) => {
	const [y, m, d] = iso.split("-").map(Number);
	const day = days.find((x) => x.year === y && x.month === m && x.day === d);
	if (day === undefined) throw new Error(`no ${iso}`);
	return day;
};
const lotsawaRow = (months, date) => months.flatMap((m) => m.rows).find((r) => r.date === date);

const ALTERATIONS = [
	{
		what: "a label removed (Steinert's first Tara of 2050)",
		source: "steinert",
		alter: (dir) =>
			editJson(join(dir, "steinert-2050.json"), (days) => {
				const day = days.find((d) => d.practices.some((p) => p.name === "Tara"));
				day.practices = day.practices.filter((p) => p.name !== "Tara");
			}),
	},
	{
		what: 'a misspelt label (Lotsawa House\'s "Dakini Day", in the year typed 2050)',
		source: "lotsawa",
		alter: (dir) =>
			editJson(join(dir, "lotsawa-2050.json"), (months) => {
				const row = months.flatMap((m) => m.rows).find((r) => r.label === "Dakini Day");
				row.label = "Dakini Dya";
			}),
	},
	{
		what: "a holy day moved one day (Steinert's Je Tsongkhapa Day of 2050)",
		source: "steinert",
		alter: (dir) =>
			editJson(join(dir, "steinert-2050.json"), (days) => {
				const i = days.findIndex((d) => d.practices.some((p) => p.name === "Je Tsongkhapa Day"));
				const moved = days[i].practices.filter((p) => p.name === "Je Tsongkhapa Day");
				days[i].practices = days[i].practices.filter((p) => p.name !== "Je Tsongkhapa Day");
				days[i + 1].practices.push(...moved);
			}),
	},
	{
		what: "a page of another year (Lotsawa House's 2050 saved as 2051)",
		source: "lotsawa",
		alter: (dir) => cpSync(join(dir, "lotsawa-2050.json"), join(dir, "lotsawa-2051.json")),
	},
	{
		what: "a day number changed (Steinert's 2050-06-25, day 6, on no column's day)",
		source: "steinert",
		alter: (dir) =>
			editJson(join(dir, "steinert-2050.json"), (days) => {
				steinertDay(days, "2050-06-25").tibDay += 1;
			}),
	},
	{
		what: "a yearly day moved into the other month of a doubled pair (Lotsawa House's second Losar of 2019 removed)",
		source: "lotsawa",
		alter: (dir) =>
			editJson(join(dir, "lotsawa-2019.json"), (months) => {
				lotsawaRow(months, "Mar 7").label = "";
			}),
	},
	{
		what: "a yearly day moved into the other month of a doubled pair (Steinert's Tibetan New Year 2000 moved to the second month 1)",
		source: "steinert",
		alter: (dir) =>
			editJson(join(dir, "steinert-2000.json"), (days) => {
				const from = steinertDay(days, "2000-02-06");
				const moved = from.practices.filter((p) => p.name === "Tibetan New Year");
				from.practices = from.practices.filter((p) => p.name !== "Tibetan New Year");
				steinertDay(days, "2000-03-07").practices.push(...moved);
			}),
	},
	{
		what: "a leap label moved to the other month (Steinert's descriptions of the two months 6 of 2024 swapped)",
		source: "steinert",
		alter: (dir) =>
			editJson(join(dir, "steinert-2024.json"), (days) => {
				for (const d of days) {
					if (d.tibMonth !== 6 || d.repeatedTibMonth === 0) continue;
					const first = d.month === 7 || (d.month === 8 && d.day < 5);
					for (const p of d.practices)
						p.description = first
							? p.description.replace(/Tibetan month 6/, "repeated Tibetan month 6")
							: p.description.replace(/repeated Tibetan month 6/, "Tibetan month 6");
				}
			}),
	},
	{
		what: "a holy day moved one day (the Drukpa app's Medicine Buddha day of 15 March 2027, day 7, moved to day 9)",
		source: "drukpa",
		alter: (file) =>
			editJson(file, (readings) => {
				const square = drukpaSquare(readings, "2027-03-15", "Medicine Buddha day");
				square.iso = "2027-03-16";
				square.tibetanDay = 9;
			}),
	},
	{
		what: 'a misspelt label (the Drukpa app\'s "Dakini day" of 22 May 2006)',
		source: "drukpa",
		alter: (file) =>
			editJson(file, (readings) => {
				const square = drukpaSquare(readings, "2006-05-22", "Dakini day");
				square.names = square.names.map((n) => (n === "Dakini day" ? "Dakini dya" : n));
			}),
	},
];

// Where each alteration must show, besides a non-zero exit: an exit alone proves only that the
// pinned figures changed somewhere. `shows(control, altered, output)` gets both runs' reports (the
// altered one undefined if the run stopped) and its output.
const SHOWS = {
	"a label removed (Steinert's first Tara of 2050)": [
		"Steinert's column 8 has one occurrence fewer on the engine's days",
		(c, a) => a?.columnTable.steinert.d8.agree === c.columnTable.steinert.d8.agree - 1,
	],
	'a misspelt label (Lotsawa House\'s "Dakini Day", in the year typed 2050)': [
		"the run stops on the unknown label",
		(_c, _a, out) => out.includes("labels on neither list: Dakini Dya"),
	],
	"a holy day moved one day (Steinert's Je Tsongkhapa Day of 2050)": [
		"a prediction miss, a mark off its date, on Je Tsongkhapa's day",
		(_c, a) =>
			a?.placements.steinert.misses.some(
				(m) =>
					m.id.endsWith(" tsongkhapa") && m.misses.some((x) => x.startsWith("a mark off its date")),
			),
	],
	"a page of another year (Lotsawa House's 2050 saved as 2051)": [
		"the run stops on a Losar no column fits",
		(_c, _a, out) => /lotsawa 2051-\d\d-\d\d "Losar": 0 columns fit/.test(out),
	],
	"a day number changed (Steinert's 2050-06-25, day 6, on no column's day)": [
		"2050-06-25 among the days Steinert numbers differently",
		(_c, a) => a?.numberedDifferently.steinert.some((e) => e.startsWith("2050-06-25 ")),
	],
	"a yearly day moved into the other month of a doubled pair (Lotsawa House's second Losar of 2019 removed)":
		[
			"one Losar fewer in both months",
			(c, a) =>
				a?.placements.lotsawa.yearlyMonth.losar.both ===
				c.placements.lotsawa.yearlyMonth.losar.both - 1,
		],
	"a yearly day moved into the other month of a doubled pair (Steinert's Tibetan New Year 2000 moved to the second month 1)":
		[
			"a Losar in the second month",
			(c, a) =>
				c.placements.steinert.yearlyMonth.losar.second === undefined &&
				a?.placements.steinert.yearlyMonth.losar.second === 1,
		],
	"a leap label moved to the other month (Steinert's descriptions of the two months 6 of 2024 swapped)":
		[
			"Steinert's leap label on the first month once",
			(_c, a) =>
				a?.leapLabel.steinert.first === 1 &&
				a.leapLabel.steinert.second === 37 &&
				Object.keys(a.leapLabel.steinert).length === 2,
		],
	"a holy day moved one day (the Drukpa app's Medicine Buddha day of 15 March 2027, day 7, moved to day 9)":
		[
			// The month view's square stays on the 15th, so the 8 is marked on both days, not moved.
			"one skipped 8 fewer kept on the day before alone",
			(c, a) =>
				a !== undefined &&
				(a.placements.drukpa.skipped.d8?.preceding ?? 0) ===
					c.placements.drukpa.skipped.d8.preceding - 1,
		],
	'a misspelt label (the Drukpa app\'s "Dakini day" of 22 May 2006)': [
		"the run stops on the unknown label",
		(_c, _a, out) => out.includes("labels on neither list: Dakini dya"),
	],
};

const readAll = (path) =>
	statSync(path).isFile()
		? [readFileSync(path, "utf8")]
		: readdirSync(path)
				.sort()
				.map((name) => readFileSync(join(path, name), "utf8"));

const reportFile = join(scratch, "report.json");
const run = (overrides) => {
	const args = ["steinert", "lotsawa", "rabten"].map((s) => overrides[s] ?? dirs[s]);
	if (overrides.drukpa !== undefined) args.push("--drukpa", overrides.drukpa);
	rmSync(reportFile, { force: true });
	const result = spawnSync(
		process.execPath,
		[join(here, "compare.mjs"), ...args, "--json", reportFile],
		{ encoding: "utf8" },
	);
	const output = `${result.stdout}${result.stderr}`;
	return {
		status: result.status,
		output,
		report: existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, "utf8")) : undefined,
	};
};

const control = run({});
console.log(`unaltered: exit ${control.status}`);
let failed = control.status !== 0;
for (const { what, source, alter } of ALTERATIONS) {
	if (!Object.hasOwn(SHOWS, what)) throw new Error(`no expected effect for: ${what}`);
	const copy = join(scratch, source === "drukpa" ? "drukpa-readings.json" : source);
	rmSync(copy, { recursive: true, force: true });
	cpSync(dirs[source], copy, { recursive: true });
	const before = JSON.stringify(readAll(copy));
	alter(copy);
	// An alteration that changes nothing would pass for one the run fails to catch.
	if (JSON.stringify(readAll(copy)) === before)
		throw new Error(`the alteration changed nothing: ${what}`);
	const { status, output, report } = run({ [source]: copy });
	const [where, shows] = SHOWS[what];
	const caught = status !== 0 && shows(control.report, report, output) === true;
	if (!caught) failed = true;
	console.log(
		`${caught ? "caught    " : "NOT CAUGHT"} ${what}: ${where}${status === 0 ? " (exit 0)" : ""}`,
	);
	rmSync(copy, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
