// node altered-recordings.mjs <steinert dir> <lotsawa dir> <rabten dir> <scratch dir>
// Runs compare.mjs once on the unaltered recordings, which must pass, and then once per alteration
// below on a copy of the one recording it alters, made in <scratch dir>; each altered run must fail.
// Prints, per alteration, the line that reported it.
import { spawnSync } from "node:child_process";
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const dirs = { steinert, lotsawa, rabten };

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
];

const readAll = (dir) =>
	readdirSync(dir)
		.sort()
		.map((name) => readFileSync(join(dir, name), "utf8"));

const run = (overrides) => {
	const args = ["steinert", "lotsawa", "rabten"].map((s) => overrides[s] ?? dirs[s]);
	const result = spawnSync(process.execPath, [join(here, "compare.mjs"), ...args], {
		encoding: "utf8",
	});
	const output = `${result.stdout}${result.stderr}`.trim().split("\n");
	return {
		status: result.status,
		last: output.findLast((line) => /differ from|Error|FAIL/.test(line)) ?? output.at(-1),
	};
};

const control = run({});
console.log(`unaltered: exit ${control.status}`);
let failed = control.status !== 0;
for (const { what, source, alter } of ALTERATIONS) {
	const copy = join(scratch, source);
	rmSync(copy, { recursive: true, force: true });
	cpSync(dirs[source], copy, { recursive: true });
	const before = JSON.stringify(readAll(copy));
	alter(copy);
	// An alteration that changes nothing would pass for one the run fails to catch.
	if (JSON.stringify(readAll(copy)) === before)
		throw new Error(`the alteration changed nothing: ${what}`);
	const { status, last } = run({ [source]: copy });
	if (status === 0) failed = true;
	console.log(`${status === 0 ? "NOT CAUGHT" : "caught    "} ${what}: ${last}`);
	rmSync(copy, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
