// The engine's side of the comparison: every day's Tibetan date under a config, the months, and for
// each column every occurrence with the calendar days it could fall on. Imports the built dist/.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { COLUMNS } from "./columns.mjs";

export async function loadEngine(repo) {
	const load = (path) => import(pathToFileURL(join(repo, path)).href);
	return { ...(await load("dist/index.js")), ...(await load("dist/observances/index.js")) };
}

const keyOf = (t) => `${t.year}/${t.month}${t.isLeapMonth ? "L" : ""}`;

/**
 * The engine's calendar from `from` to `to` (ISO strings) under `tradition`: `dateOf` maps each day
 * to `{ year, month, isLeapMonth, day }`, and `months` lists each month in order with its days.
 */
export function engineCalendar(engine, tradition, from, to) {
	const dateOf = new Map();
	const months = [];
	const end = Temporal.PlainDate.from(to);
	for (
		let d = Temporal.PlainDate.from(from);
		Temporal.PlainDate.compare(d, end) <= 0;
		d = d.add({ days: 1 })
	) {
		const t = engine.isoToTibetan(d, tradition);
		const iso = d.toString();
		dateOf.set(iso, { year: t.year, month: t.month, isLeapMonth: t.isLeapMonth, day: t.day });
		const key = keyOf(t);
		if (months.at(-1)?.key !== key)
			months.push({ key, year: t.year, month: t.month, isLeapMonth: t.isLeapMonth, days: [] });
		months.at(-1).days.push({ iso, day: t.day });
	}
	// Which of two months with one number this is: 0 the earlier, 1 the later; undefined if the
	// number occurs once that year.
	const pairs = new Map();
	for (const m of months) {
		const id = `${m.year}/${m.month}`;
		pairs.set(id, [...(pairs.get(id) ?? []), m]);
	}
	for (const twins of pairs.values())
		if (twins.length === 2) for (const [i, m] of twins.entries()) m.order = i;
	return { tradition, from, to, dateOf, months };
}

/** Where day number `day` of month `index` falls: plain, doubled or skipped, with its calendar days. */
function place(cal, index, day) {
	const month = cal.months[index];
	const hits = month.days.filter((d) => d.day === day).map((d) => d.iso);
	if (hits.length === 1) return { kind: "plain", on: hits[0] };
	if (hits.length === 2) return { kind: "doubled", first: hits[0], second: hits[1] };
	if (hits.length !== 0) throw new Error(`${month.key}: day ${day} on ${hits.length} days`);
	const before =
		month.days.filter((d) => d.day < day).at(-1)?.iso ?? cal.months[index - 1]?.days.at(-1).iso;
	const after = month.days.find((d) => d.day > day)?.iso ?? cal.months[index + 1]?.days[0].iso;
	return { kind: "skipped", preceding: before, following: after };
}

const daysOfPart = (part) =>
	[part.on, part.first, part.second, part.preceding, part.following].filter(Boolean);
const shift = (iso, n) => Temporal.PlainDate.from(iso).add({ days: n }).toString();

/**
 * Every occurrence of every column, as `{ id, column, parts, span }`. A monthly column has one part,
 * its month; a yearly one has a part per month with its number, two in a year whose month is doubled.
 * `span` is every day a part could fall on, and the day either side.
 */
export function occurrencesOf(cal) {
	const out = [];
	const add = (id, column, parts) => {
		const days = parts.flatMap(daysOfPart);
		if (days.some((d) => d === undefined) || days.length === 0) return; // at the edge of the computed range
		const span = new Set(days.flatMap((d) => [shift(d, -1), d, shift(d, 1)]));
		out.push({ id, column, parts, span });
	};
	cal.months.forEach((month, index) => {
		if (index === 0 || index === cal.months.length - 1) return;
		for (const [column, { month: m, day }] of Object.entries(COLUMNS)) {
			if (m === undefined) {
				const order = month.order;
				add(`${month.key} ${column}`, column, [
					{ ...place(cal, index, day), order, month: month.key },
				]);
			} else if (month.month === m && month.order !== 1) {
				const parts = [{ ...place(cal, index, day), order: month.order, month: month.key }];
				if (month.order === 0)
					parts.push({ ...place(cal, index + 1, day), order: 1, month: cal.months[index + 1].key });
				add(`${month.year} ${column}`, column, parts);
			}
		}
	});
	return out;
}
