// node check-recording.mjs <steinert dir> <lotsawa dir> [--write]
// Compares a recording with recorded-manifest.json: for each year, where it was read, its number of
// days and of holy-day labels, and a SHA-256 of what the reader parsed from it. No third-party page
// or answer enters the repository; this manifest stands in for them.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FIRST_INPUT, LAST_INPUT, lotsawaDaysOf, PAGE } from "./lotsawa.mjs";
import { FIRST_YEAR, LAST_YEAR, sha256, steinertDaysOf, steinertUrl } from "./steinert.mjs";

const [steinertDir, lotsawaDir, flag] = process.argv.slice(2);
if (lotsawaDir === undefined) {
	console.error("usage: node check-recording.mjs <steinert dir> <lotsawa dir> [--write]");
	process.exit(2);
}
const MANIFEST = join(dirname(fileURLToPath(import.meta.url)), "recorded-manifest.json");

const found = { steinert: [], lotsawa: [] };
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
	const days = steinertDaysOf(steinertDir, year);
	const labels = days.reduce((n, d) => n + d.practices.length, 0);
	found.steinert.push({ url: steinertUrl(year), days: days.length, labels, sha256: sha256(days) });
}
for (let year = FIRST_INPUT; year <= LAST_INPUT; year++) {
	const days = lotsawaDaysOf(lotsawaDir, year);
	const labels = days.reduce((n, d) => n + d.labels.length, 0);
	found.lotsawa.push({
		url: `${PAGE}, year ${year}`,
		days: days.length,
		labels,
		sha256: sha256(days),
	});
}

if (flag === "--write") {
	writeFileSync(MANIFEST, `${JSON.stringify(found, null, "\t")}\n`);
	console.log(
		`wrote ${found.steinert.length} Steinert years and ${found.lotsawa.length} Lotsawa House years`,
	);
	process.exit(0);
}
const recorded = JSON.parse(readFileSync(MANIFEST, "utf8"));
let changed = 0;
for (const source of ["steinert", "lotsawa"]) {
	if (recorded[source].length !== found[source].length) {
		console.error(
			`${source}: ${found[source].length} years, the manifest ${recorded[source].length}`,
		);
		changed++;
	}
	found[source].forEach((row, i) => {
		if (JSON.stringify(row) === JSON.stringify(recorded[source][i])) return;
		console.error(`changed since the committed run: ${row.url}`);
		changed++;
	});
}
if (changed > 0) process.exit(1);
console.log(
	`all ${found.steinert.length} Steinert years and ${found.lotsawa.length} Lotsawa House years read as the manifest records`,
);
