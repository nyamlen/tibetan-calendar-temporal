/**
 * The engine against the Drukpa Lunar Calendar app's month view.
 *
 * @remarks
 * The months were chosen because the versions of the calendar differ in them, so this settles which
 * value of `a₂` the app's day numbers match, and gives no rate of agreement. See
 * `test/fixtures/drukpa-app.ts` for provenance, why the fixture is hand-curated, and what it does
 * not establish.
 */

import { describe, expect, it } from "vitest";
import { isoToTibetan } from "../../src/computation/conversion.js";
import { getObservances } from "../../src/observances/index.js";
import type { ObservanceConfig, ObservanceRule } from "../../src/observances/types.js";
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../../src/traditions/bhutan.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import type { TraditionConfig } from "../../src/traditions/types.js";
import {
	DRUKPA_APP_MONTHS,
	DRUKPA_APP_PLUS_MONTHS,
	DRUKPA_APP_SQUARES,
} from "../fixtures/drukpa-app.js";
import { A2_DIVERGENCE_DATES } from "../fixtures/janson-epoch.js";
import { drukpaAppDays } from "../support/drukpa-app.js";

const DAYS = drukpaAppDays();

const engineDate = (iso: string, config: TraditionConfig) =>
	isoToTibetan(Temporal.PlainDate.from(iso), config);

function mismatches(config: TraditionConfig) {
	return DAYS.flatMap(({ iso, month, day }) => {
		const t = engineDate(iso, config);
		return t.month === month && t.day === day
			? []
			: [{ iso, app: `${month}/${day}`, engine: `${t.month}/${t.day}` }];
	});
}

describe("the fixture is worth checking against", () => {
	it("holds eight whole months, 243 days, in date order", () => {
		const isos = DAYS.map((d) => d.iso);
		expect(DRUKPA_APP_MONTHS).toHaveLength(8);
		expect(isos).toHaveLength(243);
		expect(new Set(isos).size).toBe(243);
		expect([...isos].sort()).toEqual(isos);
	});

	it("holds a doubled day, a skipped day and a day of a leap month", () => {
		// Read from the app's own cells, within one Western and one Tibetan month.
		const steps = DAYS.slice(1).flatMap((after, i) => {
			const before = DAYS[i];
			return before?.month === after.month && before.iso.slice(0, 7) === after.iso.slice(0, 7)
				? [after.day - before.day]
				: [];
		});
		expect(steps).toContain(0);
		expect(steps).toContain(2);
		expect(DAYS.some((d) => engineDate(d.iso, PHUGPA_A2_EXACT).isLeapMonth)).toBe(true);
	});
});

describe("PHUGPA_A2_EXACT reproduces it", () => {
	it("agrees on the month and day number of every day", () => {
		expect(mismatches(PHUGPA_A2_EXACT)).toEqual([]);
	});

	it("agrees on the Tibetan year and month the app prints above each month", () => {
		const bad = DRUKPA_APP_MONTHS.flatMap(({ yearMonth, tibetanYear, tibetanMonth }) => {
			const t = engineDate(`${yearMonth}-01`, PHUGPA_A2_EXACT);
			return t.year === tibetanYear && t.month === tibetanMonth
				? []
				: [{ yearMonth, engine: `${t.year}-${t.month}` }];
		});
		expect(bad).toEqual([]);
	});
});

describe("the other configs do not", () => {
	it("PHUGPA_A2_ROUNDED differs on Janson's three divergence dates and nowhere else", () => {
		expect(mismatches(PHUGPA_A2_ROUNDED).map((m) => m.iso)).toEqual(
			A2_DIVERGENCE_DATES.map((r) => r.iso).sort(),
		);
	});

	it.each([
		["BHUTAN_A2_ROUNDED", BHUTAN_A2_ROUNDED],
		["BHUTAN_A2_EXACT", BHUTAN_A2_EXACT],
	])("%s differs on 23 days, so the app is not Bhutan's calendar", (_name, config) => {
		// On 21 the day number differs. On two, 2024-10-01 and 02, only the month number does, because
		// Bhutan's leap month of 2151 is another month than Phugpa's.
		const bad = mismatches(config);
		const day = (monthAndDay: string) => monthAndDay.split("/")[1];
		expect(bad).toHaveLength(23);
		expect(bad.filter((m) => day(m.app) !== day(m.engine))).toHaveLength(21);
	});
});

// The app's holy-day squares against the engine's holy days under the conventions read from the
// app's own dates: a doubled date's first day, the day before a skipped one, and a yearly day in the
// first of two months with one number. The app states no rule, so this shows the engine can express
// its squares, not that the conventions are the tradition's. The days are those of the squares'
// names in scripts/evidence/holy-day-agreement/drukpa-readings.json; the app prints Je Tsongkhapa's
// day on no square here, and 10/25 is also its Dakini day.
type DrukpaConventions = Pick<ObservanceConfig, "doubledDay" | "skippedDay" | "leapMonth">;
const DRUKPA_CONVENTIONS: DrukpaConventions = {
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
const SQUARES = DRUKPA_APP_SQUARES.flatMap(({ yearMonth, days }) =>
	days.split(" ").map((d) => `${yearMonth}-${d.padStart(2, "0")}`),
);

function squareDifferences(conventions: DrukpaConventions): string[] {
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
	const app = new Set(SQUARES);
	return [
		...[...app].filter((iso) => !engine.has(iso)).map((iso) => `app ${iso}`),
		...[...engine].filter((iso) => !app.has(iso)).map((iso) => `engine ${iso}`),
	].sort();
}

describe("the app's holy-day squares", () => {
	it("are 57, in the eight months of the day numbers", () => {
		expect(SQUARES).toHaveLength(57);
		expect(new Set(SQUARES).size).toBe(57);
		expect(DRUKPA_APP_SQUARES.map((m) => m.yearMonth)).toEqual(
			DRUKPA_APP_MONTHS.map((m) => m.yearMonth),
		);
	});

	it("are the engine's holy days under PHUGPA_A2_EXACT, in both directions, but for three", () => {
		expect(squareDifferences(DRUKPA_CONVENTIONS)).toEqual(
			[
				// Western New Year.
				"app 2027-01-01",
				// The Western birthday of H.E. Gyalwa Dokhampa.
				"app 2027-03-29",
				// An anniversary of the 8th Gyalwang Drukpa, 22 of the first month 6.
				"app 2024-07-27",
			].sort(),
		);
	});

	// Pinned counts, so that a change moving fewer marks than before cannot pass. leapMonth rests on
	// one case, Chökhor Düchen of 9 July 2024.
	it.each([
		["doubledDay", { ...DRUKPA_CONVENTIONS, doubledDay: "second" }, 9],
		// 6, not 7: the skipped 29 of November 2027 moves onto 27 November, already a new-moon square.
		["skippedDay", { ...DRUKPA_CONVENTIONS, skippedDay: "following" }, 6],
		["leapMonth", { ...DRUKPA_CONVENTIONS, leapMonth: "regular" }, 4],
	] as const)(
		"differ in a pinned number of marks when %s alone is changed",
		(_name, conventions, count) => {
			expect(squareDifferences(conventions)).toHaveLength(count);
		},
	);
});

describe("the months the app marks with a plus sign", () => {
	it("are the engine's regular months, each directly after its leap month", () => {
		expect(DRUKPA_APP_PLUS_MONTHS).toHaveLength(2);
		const found = DRUKPA_APP_PLUS_MONTHS.map(({ iso }) => {
			const first = engineDate(iso, PHUGPA_A2_EXACT);
			const eve = Temporal.PlainDate.from(iso).subtract({ days: 1 }).toString();
			const before = engineDate(eve, PHUGPA_A2_EXACT);
			return [iso, first.month, first.day, first.isLeapMonth, before.month, before.isLeapMonth];
		});
		expect(found).toEqual(
			DRUKPA_APP_PLUS_MONTHS.map(({ iso, month }) => [iso, month, 1, false, month, true]),
		);
	});
});
