// What one recorded month-view page of Rabten Choeling's calendar prints for each day. Shared by
// check-recording.mjs and compare.mjs, so the manifest vouches for exactly what is compared.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const FIRST_YEAR = 2000;
export const LAST_YEAR = 2100;
export const pageUrl = (year) => `https://www.rabten.eu/en/calendar?view=months&y=${year}&m=1`;
export const pageFile = (dir, year) => join(dir, `rabten-${year}.html`);

// The opening tag is matched to its closing `>`: today's cell carries a further attribute after the label.
const DAY = /d=(\d{4}-\d{2}-\d{2})" aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;

/**
 * Every day of a year's page, in order: the day number, whether it is tagged "leap", the pair of
 * weekday and mansion elements, and, on a month's first day, the month number. Throws on a page
 * holding another year, which is how the calendar answers a year outside its range, and on a page
 * without one readable entry for each day of the year.
 */
export function daysOf(dir, year) {
	const html = readFileSync(pageFile(dir, year), "utf8");
	const days = [...html.matchAll(DAY)].map(([, iso, label, body]) => {
		if (!iso.startsWith(`${year}-`)) throw new Error(`the page for ${year} holds ${iso}`);
		const day = /class="calMlTse">\s*(?:<[^>]*>[^<]*<\/[^>]*>\s*)*(\d+)/.exec(body)?.[1];
		if (day === undefined) throw new Error(`${iso}: no day number could be read`);
		const month = /month (\d+)(?: previous| later)? begins/.exec(label)?.[1];
		return {
			iso,
			day: Number(day),
			leap: body.includes('class="calLeap"'),
			elements: [...body.matchAll(/calElemSym is-([a-z]+)/g)].map((m) => m[1]),
			...(month === undefined ? {} : { startsMonth: Number(month) }),
		};
	});
	const { daysInYear } = Temporal.PlainDate.from({ year, month: 1, day: 1 });
	if (new Set(days.map((d) => d.iso)).size !== daysInYear || days.length !== daysInYear)
		throw new Error(`the page for ${year} holds ${days.length} days, not ${daysInYear}`);
	return days;
}

export const sha256 = (days) => createHash("sha256").update(JSON.stringify(days)).digest("hex");
