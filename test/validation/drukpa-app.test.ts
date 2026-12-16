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
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../../src/traditions/bhutan.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import type { TraditionConfig } from "../../src/traditions/types.js";
import { DRUKPA_APP_MONTHS, DRUKPA_APP_PLUS_MONTHS } from "../fixtures/drukpa-app.js";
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
