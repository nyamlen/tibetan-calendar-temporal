// What one recorded year of christian-steinert's Tibetan Buddhist Practice Dates says, read from the
// JSON its public API serves. Only the API's output is read; the site's source is never opened.
// Shared by record-steinert.mjs, check-recording.mjs and compare.mjs, so the manifest vouches for
// exactly what is compared.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const FIRST_YEAR = 2000;
export const LAST_YEAR = 2100;

const API = "https://practicedates.christian-steinert.de/dates";
export const steinertUrl = (year) => `${API}/${year}0101-${year}1231`;
export const steinertFile = (dir, year) => join(dir, `steinert-${year}.json`);

const pad = (n) => String(n).padStart(2, "0");

/**
 * Every day of a recorded year, in order, as `{ iso, month, day, repeatedDay, repeatedMonth,
 * practices }`, where `practices` is `[{ type, name, description }]` as served. Refuses a file that
 * does not hold every day of that year exactly once.
 */
export function steinertDaysOf(dir, year) {
	const served = JSON.parse(readFileSync(steinertFile(dir, year), "utf8"));
	if (!Array.isArray(served)) throw new Error(`steinert ${year}: not an array`);
	const days = served.map((d) => ({
		iso: `${d.year}-${pad(d.month)}-${pad(d.day)}`,
		month: d.tibMonth,
		day: d.tibDay,
		repeatedDay: d.repeatedTibDay,
		repeatedMonth: d.repeatedTibMonth,
		practices: d.practices.map(({ type, name, description }) => ({ type, name, description })),
	}));
	let expected = Temporal.PlainDate.from({ year, month: 1, day: 1 });
	for (const d of days) {
		if (d.iso !== expected.toString())
			throw new Error(`steinert ${year}: ${d.iso} where ${expected} was expected`);
		expected = expected.add({ days: 1 });
	}
	if (expected.year !== year + 1) throw new Error(`steinert ${year}: ends before 31 December`);
	return days;
}

export const sha256 = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
