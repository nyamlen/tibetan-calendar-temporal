// Each calendar read into one shape: the window it covers, the day number it prints on each Western
// day, every label it prints, and the days of the months it labels leap.
//
//   { id, name, from, to, dayOf: Map<iso, number>, marks: [{ iso, label }], leapLabelled: Set<iso> | null }
//
// leapLabelled is null where the calendar does not say which of two months is the leap one.
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { daysOf as rabtenDaysOf } from "../rabten-days/parse.mjs";
import { marksOf as rabtenMarksOf } from "../rabten-holy-days/parse.mjs";
import { FIRST_INPUT, LAST_INPUT, lotsawaDaysOf } from "./lotsawa.mjs";
import { FIRST_YEAR, LAST_YEAR, steinertDaysOf } from "./steinert.mjs";

// The century every recorded calendar is clipped to.
export const CENTURY = { from: `${FIRST_YEAR}-01-01`, to: `${LAST_YEAR}-12-31` };

const inside = (iso, { from, to }) => iso >= from && iso <= to;

export async function fpmtCalendar(repo) {
	const url = pathToFileURL(join(repo, "test", "fixtures", "fpmt-observances.ts")).href;
	const { FPMT_OBSERVANCES } = await import(url);
	const marks = [];
	for (const row of FPMT_OBSERVANCES) {
		for (const label of row.labels ?? []) marks.push({ iso: row.iso, label });
		if (row.moon !== undefined) marks.push({ iso: row.iso, label: `${row.moon} moon icon` });
	}
	return {
		id: "fpmt",
		name: "FPMT",
		from: FPMT_OBSERVANCES[0].iso,
		to: FPMT_OBSERVANCES.at(-1).iso,
		dayOf: new Map(FPMT_OBSERVANCES.map((row) => [row.iso, row.day])),
		marks,
		leapLabelled: new Set(FPMT_OBSERVANCES.filter((row) => row.isLeapMonth).map((row) => row.iso)),
	};
}

export function steinertCalendar(dir, window = CENTURY) {
	const dayOf = new Map();
	const marks = [];
	const leapLabelled = new Set();
	for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
		for (const d of steinertDaysOf(dir, year)) {
			if (!inside(d.iso, window)) continue;
			dayOf.set(d.iso, d.day);
			for (const p of d.practices) {
				marks.push({ iso: d.iso, label: p.name });
				// Its own word for a leap month, in the practices' descriptions: "Day 8 of repeated
				// Tibetan month 6". Only days with a practice carry one.
				if (/repeated Tibetan month/.test(p.description)) leapLabelled.add(d.iso);
			}
		}
	}
	return { id: "steinert", name: "christian-steinert", ...window, dayOf, marks, leapLabelled };
}

export function lotsawaCalendar(dir, window = CENTURY) {
	const dayOf = new Map();
	const marks = [];
	for (let year = FIRST_INPUT; year <= LAST_INPUT; year++) {
		for (const d of lotsawaDaysOf(dir, year)) {
			if (!inside(d.iso, window)) continue;
			dayOf.set(d.iso, d.day);
			// "(carried over)" marks a label moved off a skipped date; the date rule places it anyway.
			for (const label of d.labels)
				marks.push({ iso: d.iso, label: label.replace(/ \(carried over\)$/, "") });
		}
	}
	return { id: "lotsawa", name: "Lotsawa House", ...window, dayOf, marks, leapLabelled: null };
}

export function rabtenCalendar(dir, window = CENTURY) {
	const dayOf = new Map();
	const marks = [];
	const leapLabelled = new Set();
	for (let year = FIRST_YEAR; year <= LAST_YEAR; year++) {
		for (const d of rabtenDaysOf(dir, year)) {
			if (!inside(d.iso, window)) continue;
			dayOf.set(d.iso, d.day);
			if (d.leap) leapLabelled.add(d.iso);
		}
		for (const { iso, mark } of rabtenMarksOf(dir, year))
			if (inside(iso, window)) marks.push({ iso, label: mark });
	}
	return { id: "rabten", name: "Rabten Choeling", ...window, dayOf, marks, leapLabelled };
}
