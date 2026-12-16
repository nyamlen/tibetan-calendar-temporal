// node check-recording.mjs <dir> [--write]
// Compares what the recorded pages print for each day with recorded-manifest.json. The hash is of the
// parsed days and not of the page, because a page changes every day: it marks today's cell.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { daysOf, FIRST_YEAR, LAST_YEAR, pageUrl, sha256 } from "./parse.mjs";

const dir = process.argv[2];
if (dir === undefined) {
	console.error("usage: node check-recording.mjs <dir> [--write]");
	process.exit(2);
}
const MANIFEST = join(dirname(fileURLToPath(import.meta.url)), "recorded-manifest.json");
const rows = [];
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
	const days = daysOf(dir, year);
	rows.push({ url: pageUrl(year), days: days.length, sha256: sha256(days) });
}
if (process.argv[3] === "--write") {
	writeFileSync(MANIFEST, `${JSON.stringify(rows, null, "\t")}\n`);
	console.log(`wrote ${rows.length} rows`);
	process.exit(0);
}
const recorded = JSON.parse(readFileSync(MANIFEST, "utf8"));
const changed = rows.filter((row, i) => JSON.stringify(row) !== JSON.stringify(recorded[i]));
if (changed.length > 0 || recorded.length !== rows.length) {
	for (const row of changed) console.error(`changed since the committed run: ${row.url}`);
	process.exit(1);
}
console.log(`all ${rows.length} pages print the days the manifest records`);
