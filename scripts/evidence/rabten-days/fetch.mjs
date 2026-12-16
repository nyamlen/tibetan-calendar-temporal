// node fetch.mjs <dir>
// Saves the month-view page of every year Rabten Choeling's calendar holds, 2000 to 2100, into <dir>,
// which should be outside the repository: the pages are Rabten's. A page already there is kept.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { FIRST_YEAR, LAST_YEAR, pageFile, pageUrl } from "./parse.mjs";

const dir = process.argv[2];
if (dir === undefined) {
	console.error("usage: node fetch.mjs <dir>");
	process.exit(2);
}
mkdirSync(dir, { recursive: true });
let fetched = 0;
for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
	if (existsSync(pageFile(dir, year))) continue;
	const response = await fetch(pageUrl(year));
	if (!response.ok) throw new Error(`${pageUrl(year)} answered ${response.status}`);
	writeFileSync(pageFile(dir, year), await response.text());
	fetched++;
	await new Promise((resolve) => setTimeout(resolve, 400));
}
console.log(`fetched ${fetched} of ${LAST_YEAR - FIRST_YEAR + 1} pages`);
