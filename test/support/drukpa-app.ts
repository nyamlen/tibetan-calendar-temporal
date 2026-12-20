/**
 * The Drukpa app's printed cells, unfolded to one row per day.
 *
 * @remarks
 * Shared by `test/validation/drukpa-app.test.ts` and `test/why-trust-these-dates.test.ts`, so that
 * the shipped page's figures are counted from the same reading of the fixture that the validation
 * suite holds the engine to.
 */

import { getObservances } from "../../src/observances/index.js";
import type { ObservanceConfig, ObservanceRule } from "../../src/observances/types.js";
import { PHUGPA_A2_EXACT } from "../../src/traditions/phugpa.js";
import { DRUKPA_APP_MONTHS, DRUKPA_APP_SQUARES } from "../fixtures/drukpa-app.js";

export type DrukpaConventions = Pick<ObservanceConfig, "doubledDay" | "skippedDay" | "leapMonth">;

// Read from the app's dates; the app states no rule.
export const DRUKPA_CONVENTIONS: DrukpaConventions = {
	doubledDay: "first",
	skippedDay: "preceding",
	leapMonth: "leap",
};
const annual = (id: string, month: number, day: number): ObservanceRule => ({
	id,
	englishName: id,
	when: { type: "annual", dates: [{ month, day }] },
});
const DRUKPA_RULES: ObservanceRule[] = [
	{
		id: "monthly",
		englishName: "monthly",
		when: { type: "monthly", days: [8, 10, 15, 25, 29, 30] },
	},
	annual("Losar", 1, 1),
	annual("Chötrul Düchen", 1, 15),
	annual("Saga Dawa Düchen", 4, 15),
	annual("Chökhor Düchen", 6, 4),
	annual("Lhabab Düchen", 9, 22),
];

/** Every day the app marks with a holy-day square, as an ISO date. */
export const DRUKPA_APP_SQUARE_DATES: readonly string[] = DRUKPA_APP_SQUARES.flatMap(
	({ yearMonth, days }) => days.split(" ").map((d) => `${yearMonth}-${d.padStart(2, "0")}`),
);

/**
 * The squares against the engine's holy days under `PHUGPA_A2_EXACT` and the given conventions, over
 * the fixture's months: `app <iso>` for a square the engine does not give, `engine <iso>` for the
 * reverse, sorted.
 */
export function squareDifferences(conventions: DrukpaConventions): string[] {
	const config: ObservanceConfig = {
		id: "drukpa-app-squares",
		englishName: "Holy days, as the Drukpa Lunar Calendar app marks them",
		...conventions,
		rules: DRUKPA_RULES,
	};
	const engine = new Set(
		DRUKPA_APP_MONTHS.flatMap(({ yearMonth }) => {
			const month = Temporal.PlainYearMonth.from(yearMonth);
			return getObservances(
				month.toPlainDate({ day: 1 }),
				month.toPlainDate({ day: month.daysInMonth }),
				config,
				PHUGPA_A2_EXACT,
			).map((o) => o.date.isoDate.toString());
		}),
	);
	const app = new Set(DRUKPA_APP_SQUARE_DATES);
	return [
		...[...app].filter((iso) => !engine.has(iso)).map((iso) => `app ${iso}`),
		...[...engine].filter((iso) => !app.has(iso)).map((iso) => `engine ${iso}`),
	].sort();
}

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
