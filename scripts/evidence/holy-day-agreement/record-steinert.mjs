// node record-steinert.mjs <dir> [fromYear] [toYear]
// Saves the public API's answer for each year, 2000 to 2100 by default, into <dir> as
// steinert-YYYY.json, one request at a time with a pause between them. The directory goes outside the
// repository: the answers are the site's. A year already saved is not fetched again.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { FIRST_YEAR, LAST_YEAR, steinertDaysOf, steinertFile, steinertUrl } from "./steinert.mjs";

const [dir, from = FIRST_YEAR, to = LAST_YEAR] = process.argv.slice(2);
if (dir === undefined) {
	console.error("usage: node record-steinert.mjs <dir> [fromYear] [toYear]");
	process.exit(2);
}
mkdirSync(dir, { recursive: true });
for (let year = Number(from); year <= Number(to); year++) {
	if (existsSync(steinertFile(dir, year))) continue;
	const response = await fetch(steinertUrl(year));
	if (!response.ok) throw new Error(`${steinertUrl(year)}: ${response.status}`);
	writeFileSync(steinertFile(dir, year), await response.text());
	steinertDaysOf(dir, year);
	process.stderr.write(`${year} `);
	await new Promise((resolve) => setTimeout(resolve, 1500));
}
process.stderr.write("\n");
