// Compares @hnw/date-tibetan's Tibetan dates with PHUGPA_A2_ROUNDED and PHUGPA_A2_EXACT on the nine
// days around the three dates from 2000 to 2026 on which the two values of a₂ give a different day
// number. Only the dates @hnw computes are read, never its source.
//
// @hnw/date-tibetan is resolved from the caller's working directory, installed in a scratch
// directory outside the repository (CLAUDE.md: generation-time packages never become dependencies).
// Imports the built dist/; run `npm run build` first.
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const requireFromCwd = createRequire(join(process.cwd(), "noop.js"));
const hnwPath = requireFromCwd.resolve("@hnw/date-tibetan");
const { CalendarTibetan } = await import(pathToFileURL(hnwPath).href);
const version = requireFromCwd("@hnw/date-tibetan/package.json").version;
const dist = pathToFileURL(fileURLToPath(new URL("../../../dist/index.js", import.meta.url))).href;
const root = await import(dist);

const days = [
	"2001-02-09",
	"2001-02-10",
	"2001-02-11",
	"2006-05-09",
	"2006-05-10",
	"2006-05-11",
	"2025-11-18",
	"2025-11-19",
	"2025-11-20",
];
const ours = (iso, tradition) => {
	const t = root.isoToTibetan(Temporal.PlainDate.from(iso), tradition);
	return `${t.month}${t.isLeapMonth ? "L" : ""}/${t.day}${t.isDoubledDay && t.isLeapDay ? " (first of doubled)" : ""}`;
};
let rounded = 0;
let exact = 0;
console.log(`@hnw/date-tibetan ${version}`);
for (const iso of days) {
	const [y, m, d] = iso.split("-").map(Number);
	const [, , month, leapMonth, day, leapDay] = new CalendarTibetan().fromGregorian(y, m, d).get();
	const hnw = `${month}${leapMonth ? "L" : ""}/${day}${leapDay ? " (first of doubled)" : ""}`;
	const r = ours(iso, root.PHUGPA_A2_ROUNDED);
	const e = ours(iso, root.PHUGPA_A2_EXACT);
	if (hnw === r) rounded++;
	if (hnw === e) exact++;
	console.log(`${iso}  hnw ${hnw.padEnd(22)} rounded ${r.padEnd(22)} exact ${e}`);
}
console.log(
	`hnw equals PHUGPA_A2_ROUNDED on ${rounded} of ${days.length} days, PHUGPA_A2_EXACT on ${exact}.`,
);
