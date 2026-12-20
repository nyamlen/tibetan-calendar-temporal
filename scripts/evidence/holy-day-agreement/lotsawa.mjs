// What one recorded year of the Lotsawa House Phugpa calculator shows, read from the rendered text
// record-lotsawa.mjs saved. Shared by record-lotsawa.mjs, check-recording.mjs and compare.mjs.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const PAGE = "https://www.lotsawahouse.org/Static/tools/phugpa.html";
// The year typed gives the Tibetan year beginning about February of that Western year, so 1999 is
// typed to cover 1 January 2000, and 2100 to cover 31 December 2100.
export const FIRST_INPUT = 1999;
export const LAST_INPUT = 2100;
export const lotsawaFile = (dir, year) => join(dir, `lotsawa-${year}.json`);

const MONTHS = {
	Jan: 1,
	Feb: 2,
	Mar: 3,
	Apr: 4,
	May: 5,
	Jun: 6,
	Jul: 7,
	Aug: 8,
	Sep: 9,
	Oct: 10,
	Nov: 11,
	Dec: 12,
};
const pad = (n) => String(n).padStart(2, "0");

/**
 * Every day of the Tibetan year begun by typing `year`, in order, as `{ iso, month, day,
 * repeatedMonth, doubledMarker, afterSkipMarker, labels }`. In the day cell, "+" marks a doubled day
 * and "*" the day after a skipped number; "(+)" in a month's heading marks both months of a pair.
 * Refuses a recording with a gap, a duplicated day or a cell it cannot read.
 */
export function lotsawaDaysOf(dir, year) {
	const months = JSON.parse(readFileSync(lotsawaFile(dir, year), "utf8"));
	const days = [];
	let gregorian = year;
	let previousMonth = 0;
	for (const { heading, rows } of months) {
		const month = Number(/–\s*(\d+)(?:st|nd|rd|th) Tibetan Month/.exec(heading)?.[1]);
		if (!Number.isInteger(month)) throw new Error(`lotsawa ${year}: heading "${heading}"`);
		const repeatedMonth = /\(\+\)/.test(heading);
		for (const { dayCell, date, label } of rows) {
			const parsed = /^([A-Z][a-z]{2}) (\d{1,2})$/.exec(date);
			const day = Number(/^(\d{1,2})/.exec(dayCell)?.[1]);
			if (parsed === null || MONTHS[parsed[1]] === undefined || !Number.isInteger(day))
				throw new Error(`lotsawa ${year}: row ${JSON.stringify({ dayCell, date })}`);
			const westernMonth = MONTHS[parsed[1]];
			if (westernMonth < previousMonth) gregorian += 1;
			previousMonth = westernMonth;
			days.push({
				iso: `${gregorian}-${pad(westernMonth)}-${pad(Number(parsed[2]))}`,
				month,
				day,
				repeatedMonth,
				doubledMarker: dayCell.includes("+"),
				afterSkipMarker: dayCell.includes("*"),
				labels: label === "" ? [] : label.split("; "),
			});
		}
	}
	for (let i = 1; i < days.length; i++) {
		const gap = Temporal.PlainDate.from(days[i].iso).since(
			Temporal.PlainDate.from(days[i - 1].iso),
		).days;
		if (gap !== 1) throw new Error(`lotsawa ${year}: ${days[i - 1].iso} -> ${days[i].iso}`);
	}
	if (!days[0].iso.startsWith(`${year}-0`))
		throw new Error(`lotsawa ${year}: begins ${days[0].iso}`);
	return days;
}
