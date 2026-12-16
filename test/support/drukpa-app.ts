/**
 * The Drukpa app's printed cells, unfolded to one row per day.
 *
 * @remarks
 * Shared by `test/validation/drukpa-app.test.ts` and `test/why-trust-these-dates.test.ts`, so that
 * the shipped page's figures are counted from the same reading of the fixture that the validation
 * suite holds the engine to.
 */

import { DRUKPA_APP_MONTHS } from "../fixtures/drukpa-app.js";

export interface DrukpaAppDay {
	readonly iso: string;
	readonly month: number;
	readonly day: number;
}

/** Every day of the fixture, in date order. Throws if a month has a missing, extra or unreadable cell. */
export function drukpaAppDays(): readonly DrukpaAppDay[] {
	return DRUKPA_APP_MONTHS.flatMap(({ yearMonth, tibetanMonth, days }) => {
		const { daysInMonth } = Temporal.PlainYearMonth.from(yearMonth);
		const cells = days.split(" ");
		if (cells.length !== daysInMonth) {
			throw new Error(`${yearMonth}: ${cells.length} cells for ${daysInMonth} days`);
		}
		let month = tibetanMonth;
		return cells.map((cell, index) => {
			const iso = `${yearMonth}-${String(index + 1).padStart(2, "0")}`;
			const match = /^(\d{1,2})(?:\/(\d{1,2}))?$/.exec(cell);
			if (match === null) throw new Error(`${iso}: unreadable cell "${cell}"`);
			if (match[2] !== undefined) month = Number(match[2]);
			return { iso, month, day: Number(match[1]) };
		});
	});
}
