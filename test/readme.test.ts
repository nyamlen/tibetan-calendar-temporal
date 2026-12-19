import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { attributesFor } from "../src/astrology/index.js";
import {
	isoFromJulianDay,
	isoToTibetan,
	julianDayFromIso,
	losarFor,
	tibetanDateExists,
	tibetanToIso,
} from "../src/computation/conversion.js";
import { rabjungFor, yearNameFor } from "../src/cycles.js";
import { formatTibetanDate } from "../src/format.js";
import {
	datesFor,
	daysInMonth,
	hasLeapMonth,
	leapMonthNumberFor,
	monthsFor,
} from "../src/months.js";
import { addMonths, monthsBetween, nextFullMoon } from "../src/navigation.js";
import { EXAMPLE_OBSERVANCES, getObservances } from "../src/observances/index.js";
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../src/traditions/bhutan.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../src/traditions/phugpa.js";
import { a2Differences, sameDateWindow } from "./support/a2-choice.js";

const iso = (s: string) => Temporal.PlainDate.from(s);

/**
 * Every claim the README's usage section makes, asserted exactly as written there.
 *
 * Examples in a README rot silently: nothing compiles them, and a reader who copies one that no
 * longer works concludes the library is broken. This suite is the reason the README can state
 * concrete outputs instead of hedging with "something like".
 *
 * Writing it caught a real error before publication — the leap-month example claimed
 * `{ month: 6, day: 4, isLeapMonth: true }` returned 9 July 2024 when it returns the 10th,
 * because that date is a doubled day and needs `isLeapDay` too. If an example here changes,
 * change the README in the same commit.
 */
describe("README usage examples", () => {
	const date = isoToTibetan(iso("2026-08-12"));

	// The quickstart, which is the most-read code in the repository and was the one example nothing
	// asserted. It states five values in the README's first 40 lines; a reader who copies it and gets
	// a different answer concludes the library is broken before reaching anything else.
	it("produces the quickstart's values", () => {
		const day = isoToTibetan(iso("2026-08-23"));

		expect(formatTibetanDate(day)).toBe("2153-M07-11");
		expect(yearNameFor(day.year).element).toBe("fire");
		expect(rabjungFor(day.year).cycle).toBe(17);
		expect(rabjungFor(day.year).year).toBe(40);
		expect(day.weekdayName.tibetan).toBe("ཉི་མ");
		expect(day.weekdayName.phonetic).toBe("nyima");
		expect(tibetanToIso({ year: 2153, month: 7, day: 11 }).toString()).toBe("2026-08-23");
		expect(losarFor(2153).isoDate.toString()).toBe("2026-02-18");
	});

	it("converts a Western date", () => {
		expect(formatTibetanDate(date)).toBe("2153-M06-30");
		expect(date.month).toBe(6);
		expect(date.day).toBe(30);
	});

	it("serialises to the documented JSON", () => {
		expect(JSON.parse(JSON.stringify(date))).toEqual({
			year: 2153,
			yearStartsIn: 2026,
			month: 6,
			monthCode: "M06",
			isLeapMonth: false,
			day: 30,
			isDoubledDay: false,
			isLeapDay: false,
			isFullMoon: false,
			isNewMoon: true,
			isoDate: "2026-08-12",
			dayOfWeek: 3,
			tibetanWeekday: 4,
			weekdayName: {
				tibetan: "ལྷག་པ",
				wylie: "lhag pa",
				phonetic: "lhakpa",
				planet: "mercury",
				element: "water",
			},
			lunation: 15_094,
		});
	});

	it("converts back, with the royal-era year 127 ahead of yearStartsIn", () => {
		expect(tibetanToIso({ year: 2153, month: 6, day: 30 }).toString()).toBe("2026-08-12");
		expect(date.year - date.yearStartsIn).toBe(127);
	});

	it("builds the documented month grid", () => {
		const leapYear = monthsFor(2151);
		expect(leapYear.length).toBe(13);
		expect(leapYear.map((m) => m.monthCode).join(" ")).toBe(
			"M01 M02 M03 M04 M05 M06L M06 M07 M08 M09 M10 M11 M12",
		);
		expect(hasLeapMonth(2151)).toBe(true);
		expect(leapMonthNumberFor(2151)).toBe(6);

		const month = monthsFor(2153)[0];
		expect(month?.year).toBe(2153);
		expect(month?.yearName).toMatchObject({ element: "fire", animal: "horse", gender: "male" });
		expect(month?.monthCode).toBe("M01");
		expect(month?.days).toBe(29);
		expect(month?.skippedDays).toEqual([7]);
		expect(month?.doubledDays).toEqual([]);
		expect(month?.firstDay.toString()).toBe("2026-02-18");
		expect(month?.lastDay.toString()).toBe("2026-03-18");
	});

	it("passes a month on without the year travelling separately", () => {
		const month = monthsFor(2153)[0];
		if (month === undefined) expect.unreachable("2153 has months");
		expect(daysInMonth(month)).toBe(29);
		expect(tibetanDateExists({ ...month, day: 8 })).toBe(true);
	});

	it("builds a whole year from monthsFor and datesFor", () => {
		const year = monthsFor(2153).flatMap((month) => datesFor(month));
		expect(year.length).toBe(354);
	});

	// The README shipped this line POINT-FREE — `flatMap(datesFor)` — for as long as the assertion
	// above existed, and the assertion never caught it because it transcribed the intent and wrapped
	// the callback while doing so. `flatMap` calls back with `(value, index, array)`, so the array
	// index landed in `datesFor`'s optional `config` parameter and the documented line could never
	// have run. Found by a consumer spike on 2026-08-25, not by this suite.
	//
	// So: assert an example as WRITTEN, not as meant. A suite that quietly repairs the example it is
	// checking reports success on a README that throws.
	it("refuses the point-free form the README used to show", () => {
		expect(() => monthsFor(2153).flatMap(datesFor as never)).toThrow(/TraditionConfig/);
	});

	it("names the year as documented", () => {
		const losar = isoToTibetan(iso("2026-02-18"));
		expect(formatTibetanDate(losar)).toBe("2153-M01-01");
		expect(yearNameFor(losar.year)).toMatchObject({
			element: "fire",
			animal: "horse",
			gender: "male",
		});
		expect(rabjungFor(losar.year)).toMatchObject({
			cycle: 17,
			year: 40,
			englishName: "Overwhelming",
		});
	});

	it("shows the documented difference between the two traditions", () => {
		const day = iso("2025-11-19");
		expect(formatTibetanDate(isoToTibetan(day))).toBe("2152-M09-30 (leap)");
		expect(formatTibetanDate(isoToTibetan(day, PHUGPA_A2_EXACT))).toBe("2152-M09-29");
	});

	it("gives the leap months the build-your-own example prints", () => {
		const readmeText = readFileSync(new URL("../README.md", import.meta.url), "utf8");
		const mine = {
			...PHUGPA_A2_ROUNDED,
			id: "my-calendar",
			name: "My calendar",
			leapIndexThreshold: 57,
		};
		expect(readmeText).toContain(
			"const mine = { ...PHUGPA_A2_ROUNDED, id: 'my-calendar', name: 'My calendar', leapIndexThreshold: 57 };",
		);
		expect(leapMonthNumberFor(2151)).toBe(6);
		expect(leapMonthNumberFor(2151, mine)).toBe(10);
		expect(leapMonthNumberFor(2151, BHUTAN_A2_ROUNDED)).toBe(8);
		expect(readmeText).toContain("leapMonthNumberFor(2151);        // 6  — Phugpa");
		expect(readmeText).toContain(
			"leapMonthNumberFor(2151, mine);  // 10 — Phugpa with Bhutan's leap-month threshold",
		);
		expect(readmeText).toContain("Bhutan's own calendar gives 8 there");
		expect(mine.leapIndexThreshold).toBe(BHUTAN_A2_ROUNDED.leapIndexThreshold);
	});

	/**
	 * The Interoperability section's claim that these are Julian day *numbers*, not Julian *dates*.
	 * The worked value is the one a reader coming from an astronomy library will check first: JD
	 * 2440588.0 is 1970-01-01 at noon UT, and the JDN naming that whole day is the same integer.
	 */
	it("uses Julian day numbers, refusing the fractional Julian date form", () => {
		expect(julianDayFromIso(iso("1970-01-01"))).toBe(2_440_588);
		try {
			isoFromJulianDay(2_440_588.5);
			expect.unreachable("a fractional Julian day should be refused");
		} catch (error) {
			expect((error as { code?: string }).code).toBe("TCT_FIELD_OUT_OF_RANGE");
		}
	});
});

// The "Observances" section. Every date printed in a README comment is asserted here, because a
// worked example that drifts is worse than none -- see docs/development/testing.md on the contract suites.
describe("README observance examples", () => {
	it("lists the four great days of 2026 as documented", () => {
		const duchen = getObservances(iso("2026-01-01"), iso("2026-12-31"), EXAMPLE_OBSERVANCES).filter(
			(o) => o.rule.tags?.includes("duchen"),
		);

		expect(duchen.map((o) => `${o.rule.englishName}: ${o.date.isoDate}`)).toEqual([
			"Day of Miracles: 2026-03-03",
			"Lord Buddha's birth, enlightenment and parinirvana: 2026-05-31",
			"Lord Buddha's first teaching: 2026-07-18",
			"Lord Buddha's descent from God Realm of Thirty Three: 2026-11-01",
		]);
	});

	it("puts 2027's Saga Dawa Duchen a month apart under the two traditions, as the README says", () => {
		const readmeText = readFileSync(new URL("../README.md", import.meta.url), "utf8");
		const sagaDawa = (tradition: typeof PHUGPA_A2_ROUNDED) =>
			getObservances(iso("2027-01-01"), iso("2027-12-31"), EXAMPLE_OBSERVANCES, tradition)
				.find((o) => o.rule.id === "saga-dawa-duchen")
				?.date.isoDate.toString();
		expect(sagaDawa(PHUGPA_A2_ROUNDED)).toBe("2027-06-18");
		expect(sagaDawa(BHUTAN_A2_ROUNDED)).toBe("2027-05-20");
		expect(readmeText).toContain(
			"Saga Dawa Duchen in 2027 is 18 June for Phugpa and 20 May for the Bhutanese calendar",
		);
		expect(readmeText).toContain("Saga Dawa Duchen is the fifteenth of month 4");
		expect(EXAMPLE_OBSERVANCES.rules.find((r) => r.id === "saga-dawa-duchen")?.when).toEqual({
			type: "annual",
			dates: [{ month: 4, day: 15 }],
		});
	});

	it("says the example ships nineteen rules, fourteen of them with a Tibetan name", () => {
		expect(EXAMPLE_OBSERVANCES.rules).toHaveLength(19);
		expect(EXAMPLE_OBSERVANCES.rules.filter((r) => r.tibetanName !== undefined)).toHaveLength(14);
	});

	it("computes Losar without the day-1 trap the section warns about", () => {
		expect(losarFor(2153).isoDate.toString()).toBe("2026-02-18");
	});
});

/**
 * The "Errors and validation" section, and the code table in the API section.
 *
 * Codes are the contract a consumer branches on, so a code printed in the README that the engine
 * does not throw is a broken `switch` in someone's app. `test/public-api.test.ts` pins the codes
 * against the engine; this pins the README's worked examples against both.
 */
describe("README error examples", () => {
	it("answers false for both predicate examples", () => {
		expect(tibetanDateExists({ year: 2150, month: 12, day: 29 })).toBe(false);
		expect(tibetanDateExists({ year: 2153, month: 13, day: 1 })).toBe(false);
	});

	// The royal-era warning. The README claims Gregorian 2026 passed as a royal-era year lands in
	// 1899 with no throw -- which is exactly why it is a documentation problem and not a guard.
	it("silently returns an 1899 date for the royal-era mistake", () => {
		const wrong = tibetanToIso({ year: 2026, month: 6, day: 30 });
		expect(wrong.year).toBe(1899);
		expect(isoToTibetan(wrong).yearStartsIn).toBe(1899);
	});

	it("names the polyfill and Node 26 in the import-time guard, as quoted", () => {
		// The guard cannot fire under test -- the suite runs on Node 26 -- so the README's quoted
		// message is checked against the source that produces it.
		const source = readFileSync(
			new URL("../src/computation/conversion.ts", import.meta.url),
			"utf8",
		);
		expect(source).toContain("Temporal ships enabled from Node 26");
		expect(source).toContain("temporal-polyfill/global");
	});
});

/**
 * The API section's Navigation and Year-names blocks. Signatures in a table cannot rot silently,
 * but the worked snippets beside them can, so those are asserted like every other README claim.
 */
describe("README navigation examples", () => {
	it("chains the phases directly, as documented", () => {
		let moon = nextFullMoon(iso("2026-01-01"));
		const first = moon.isoDate.toString();
		moon = nextFullMoon(moon);
		expect(moon.isFullMoon).toBe(true);
		expect(Temporal.PlainDate.compare(moon.isoDate, iso(first))).toBeGreaterThan(0);
	});

	it("builds the documented year picker", () => {
		const years = [];
		for (let y = 2140; y <= 2160; y++) {
			years.push({ year: y, name: yearNameFor(y), rabjung: rabjungFor(y), leap: hasLeapMonth(y) });
		}
		expect(years).toHaveLength(21);
		expect(years[13]).toMatchObject({
			year: 2153,
			name: { element: "fire", animal: "horse", gender: "male" },
			rabjung: { cycle: 17, year: 40 },
			leap: false,
		});
		// A picker wants the leap years visible; 2151 is one.
		expect(years.filter((y) => y.leap).map((y) => y.year)).toContain(2151);
	});

	it("lays out a month grid with datesFor, one entry per calendar day", () => {
		const [first] = monthsFor(2153);
		if (first === undefined) expect.unreachable("2153 has months");
		const dates = datesFor(first);
		expect(dates).toHaveLength(first.days);
		expect(dates[0]?.isoDate.toString()).toBe("2026-02-18");
	});

	// The padding cells either side of a grid: ISO days stepped and converted, which is the one
	// walk the README still shows by hand, because datesFor cannot produce a neighbouring month's days.
	it("fills the cells before a month by stepping ISO days", () => {
		const [first] = monthsFor(2153);
		if (first === undefined) expect.unreachable("2153 has months");
		const before: string[] = [];
		let day = first.firstDay.subtract({ days: 3 });
		for (let i = 0; i < 3; i++, day = day.add({ days: 1 })) {
			before.push(formatTibetanDate(isoToTibetan(day)));
		}
		expect(before).toEqual(["2152-M12-28", "2152-M12-29", "2152-M12-30"]);
	});

	it("steps months into and out of a leap pair, as the table says", () => {
		expect(addMonths({ year: 2151, month: 5 }, 1).monthCode).toBe("M06L");
		expect(monthsBetween({ year: 2151, month: 5 }, { year: 2151, month: 7 })).toBe(3);
		expect(monthsBetween({ year: 2153, month: 5 }, { year: 2153, month: 7 })).toBe(2);
	});

	// The losarFor docblock's M01L case, which the README's Losar note now also has to survive.
	it("opens some years in a leap month", () => {
		expect(losarFor(2146).monthCode).toBe("M01L");
		expect(losarFor(2153).monthCode).toBe("M01");
	});
	// The `./astrology` usage block, added with the subpath on 2026-09-12.
	it("prints the astrological attributes it claims for 1 September 2026", () => {
		const day = attributesFor(Temporal.PlainDate.from("2026-09-01"));
		expect(day.year.power).toBe("fire");
		expect(day.year.life).toBe("fire");
		expect(day.yoga?.englishName).toBe("death");
		expect(day.yoga?.favorable).toBe(false);
		// The README says the lunar day's animal is "a different label for the same date".
		expect(day.lunarDay?.animal).not.toBe(day.calendarDay.animal);
	});
});

describe("the README's exact-range row", () => {
	// Until 2026-09-23 the row said PHUGPA_A2_ROUNDED "does not [run out], within Temporal's own range". It does,
	// around ISO year 236,312. Read the four years out of the row, and hold each to the engine on both
	// sides: a year one inside converts, a year one past refuses with the code.
	const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
	const row =
		readme.split("\n").find((line) => line.startsWith("| `TCT_OUTSIDE_EXACT_RANGE` |")) ?? "";
	const year = (text: string) => Number(text.replace("−", "-").replaceAll(",", ""));
	const stated =
		/`PHUGPA_A2_ROUNDED` and `BHUTAN_A2_ROUNDED` are exact from about ISO year (−?[\d,]+) to ([\d,]+); `PHUGPA_A2_EXACT` and `BHUTAN_A2_EXACT` from about (−?[\d,]+) to ([\d,]+)\./.exec(
			row,
		);

	it("states both ranges in the form this suite reads", () => {
		expect(stated).not.toBeNull();
	});

	it("says the year functions answer far past those ranges, with the example it gives", () => {
		expect(row).toContain("`hasLeapMonth(300000)` answers");
		expect(hasLeapMonth(300000)).toBeTypeOf("boolean");
		expect(hasLeapMonth(300000, PHUGPA_A2_EXACT)).toBeTypeOf("boolean");
	});

	const ranges = [
		{
			configs: [PHUGPA_A2_ROUNDED, BHUTAN_A2_ROUNDED],
			from: year(stated?.[1] ?? "0"),
			to: year(stated?.[2] ?? "0"),
		},
		{
			configs: [PHUGPA_A2_EXACT, BHUTAN_A2_EXACT],
			from: year(stated?.[3] ?? "0"),
			to: year(stated?.[4] ?? "0"),
		},
	];
	const pad = (y: number) =>
		y < 0 ? `-${String(-y).padStart(6, "0")}` : `+${String(y).padStart(6, "0")}`;

	for (const { configs, from, to } of ranges) {
		for (const config of configs) {
			it(`${config.id}: converts inside ${from} to ${to}, and refuses past both ends`, () => {
				expect(isoToTibetan(iso(`${pad(from + 1)}-01-01`), config).year).toBeTypeOf("number");
				expect(isoToTibetan(iso(`${pad(to - 1)}-12-31`), config).year).toBeTypeOf("number");
				for (const past of [`${pad(from - 1)}-12-31`, `${pad(to + 1)}-01-01`]) {
					let code: unknown;
					try {
						isoToTibetan(iso(past), config);
					} catch (error) {
						code = (error as { code?: unknown }).code;
					}
					expect(code, past).toBe("TCT_OUTSIDE_EXACT_RANGE");
				}
			});
		}
	}
});

describe("the README's advice to keep the default", () => {
	const window = sameDateWindow(readFileSync(new URL("../README.md", import.meta.url), "utf8"));

	it("names the window in both eras", () => {
		const years = [window.from, window.to].map((day) => isoToTibetan(day).year);
		expect(window.tibetanYears).toEqual(years);
	});

	it("is right that the choice makes no difference inside it", { timeout: 60_000 }, () => {
		expect(a2Differences(window.from, window.to)).toEqual([]);
	});

	it("ends the window on the last such day", () => {
		const next = window.to.add({ days: 1 });
		expect(a2Differences(next, next)).toEqual([next.toString()]);
	});
});

describe("the README's window for the two Bhutanese configs", () => {
	it("is true on every day, and both its ends are the last such days", { timeout: 60_000 }, () => {
		const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
		const { from, to, tibetanYears } = sameDateWindow(readme, "BHUTAN");
		const [before, after] = [from.subtract({ days: 1 }), to.add({ days: 1 })];
		expect(tibetanYears).toEqual(
			[from, to].map((day) => isoToTibetan(day, BHUTAN_A2_ROUNDED).year),
		);
		expect(a2Differences(before, after, "BHUTAN")).toEqual([before, after].map(String));
	});
});

describe("the README's type-checking requirement", () => {
	const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
	const guide = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8");

	// The two documents once disagreed: the guide said no `lib` change is ever needed, and the README
	// gave the condition. Both state the condition now, and the guide's printed tsconfig meets it.
	it("states the same condition on `lib` as the guide, and neither states it unconditionally", () => {
		for (const text of [readme, guide]) {
			expect(text).toContain('No `"lib"` setting is needed **if your `target` is `ESNext`**');
			expect(text).not.toContain('No `"lib"` change is needed');
			expect(text).toContain('"lib": ["ES2024", "ESNext.Temporal"]');
		}
	});

	it("is not a count that depends on what a project imports", () => {
		expect(readme).not.toMatch(/twelve\s+`TS2503`/);
	});
});
