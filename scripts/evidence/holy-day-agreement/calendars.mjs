// Each calendar read into one shape: the window it covers, the day number it prints on each Western
// day, every label it prints, and the days of the months it labels leap.
//
//   { id, name, from, to, covers?, dayOf: Map<iso, number>, marks: [{ iso, label }],
//     leapLabelled: Set<iso> | null, leapNote? }
//
// leapLabelled is null where the leap label cannot be read off the recording; leapNote then says why.
// covers(iso), where present, replaces from..to for a calendar with gaps.
import { readFileSync } from "node:fs";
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

// The Drukpa Lunar Calendar app: nine separate months, so besides from and to it has covers(iso),
// which every window check uses instead. Day numbers from test/fixtures/drukpa-app.ts (compared with
// the app by Andreas) and, for March 2028, drukpa-readings.json (read by Claude); squares and their
// names from drukpa-readings.json, whose sources say who read and who checked each.
export async function drukpaCalendar(repo, readingsFile) {
	const url = pathToFileURL(join(repo, "test", "fixtures", "drukpa-app.ts")).href;
	const { DRUKPA_APP_MONTHS } = await import(url);
	const readings = JSON.parse(readFileSync(readingsFile, "utf8"));
	const months = [
		...DRUKPA_APP_MONTHS,
		{ yearMonth: "2028-03", ...readings.march2028FirstMonth, days: readings.march2028Days },
	];
	const dayOf = new Map();
	for (const { yearMonth, days } of months) {
		const cells = days.split(" ");
		const { daysInMonth } = Temporal.PlainYearMonth.from(yearMonth);
		if (cells.length !== daysInMonth)
			throw new Error(`drukpa ${yearMonth}: ${cells.length} cells for ${daysInMonth} days`);
		cells.forEach((cell, i) => {
			const match = /^(\d{1,2})(?:\/\d{1,2})?$/.exec(cell);
			if (match === null) throw new Error(`drukpa ${yearMonth}: unreadable cell "${cell}"`);
			dayOf.set(`${yearMonth}-${String(i + 1).padStart(2, "0")}`, Number(match[1]));
		});
	}
	const marks = [];
	for (const square of readings.squares) {
		if (dayOf.get(square.iso) !== square.tibetanDay)
			throw new Error(
				`drukpa ${square.iso}: square says day ${square.tibetanDay}, month view ${dayOf.get(square.iso)}`,
			);
		for (const label of square.names) marks.push({ iso: square.iso, label });
	}
	const isos = [...dayOf.keys()].sort();
	return {
		id: "drukpa",
		name: "Drukpa Lunar Calendar app",
		from: isos[0],
		to: isos.at(-1),
		covers: (iso) => dayOf.has(iso),
		dayOf,
		marks,
		leapLabelled: null,
		// DRUKPA_APP_PLUS_MONTHS: both plus signs Andreas read are outside these months.
		leapNote:
			"not measurable in these months: the plus sign Andreas read on 2026-12-16 is on the second of two months in both pairs checked (2024-08-05, 2027-04-07), and its meaning is not known",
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
