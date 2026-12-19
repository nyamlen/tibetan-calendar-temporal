// Lists the days on which BHUTAN_A2_ROUNDED and BHUTAN_A2_EXACT disagree, 1950 to 2047 CE, under two
// measures: day number, month or the first-of-a-doubled-pair mark; and any of those or the
// second-of-a-pair mark. Imports the built dist/; run `npm run build` first.
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = pathToFileURL(fileURLToPath(new URL("../../../dist/index.js", import.meta.url))).href;
const { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED, formatTibetanDate, isoToTibetan } = await import(dist);

const first = [];
const any = [];
const last = Temporal.PlainDate.from("2047-12-31");
for (
	let day = Temporal.PlainDate.from("1950-01-01");
	Temporal.PlainDate.compare(day, last) <= 0;
	day = day.add({ days: 1 })
) {
	const r = isoToTibetan(day, BHUTAN_A2_ROUNDED);
	const e = isoToTibetan(day, BHUTAN_A2_EXACT);
	const line = `${day}  rounded ${formatTibetanDate(r)}  exact ${formatTibetanDate(e)}`;
	const firstMark =
		r.day !== e.day ||
		r.month !== e.month ||
		r.isLeapMonth !== e.isLeapMonth ||
		r.isLeapDay !== e.isLeapDay;
	if (firstMark) first.push(line);
	if (firstMark || r.isDoubledDay !== e.isDoubledDay) any.push(line);
}
console.log(`${first.length} days differ in day number, month or first-of-a-doubled-pair mark:`);
console.log(first.join("\n"));
console.log(`${any.length} if the second-of-a-pair mark is counted too.`);
