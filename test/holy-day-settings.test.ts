import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
	type CalendarId,
	COLUMN_DATES,
	type ColumnId,
	ONE_OFFS,
	settingFor,
} from "../scripts/evidence/holy-day-agreement/settings.ts";
import { DRUKPA_CONVENTIONS } from "./support/drukpa-app.js";
import { FPMT_CONFIG } from "./support/fpmt-config.js";
import { printedColumns, settingSeen } from "./support/holy-day-settings.js";
import { LOTSAWA_CONVENTIONS } from "./support/lotsawa-holy-days.js";
import { RABTEN_CONVENTIONS, RABTEN_NEW_MOON_RULE } from "./support/rabten-holy-days.js";
import { STEINERT_CONVENTIONS } from "./support/steinert-holy-days.js";

// Each calendar's settings have one home, scripts/evidence/holy-day-agreement/settings.ts, read by
// compare.mjs and by the computed holy-day table. These tests hold that home to what the calendars
// were recorded to print (recorded-results.json) and to the conventions the validation suites use.

const EVIDENCE = new URL("../scripts/evidence/holy-day-agreement/", import.meta.url);
interface Placements {
	doubled: Record<string, Record<string, number>>;
	skipped: Record<string, Record<string, number>>;
	yearlyMonth: Record<string, Record<string, number>>;
	misses: string[];
	exceptions: string[];
}
const recorded = JSON.parse(readFileSync(new URL("recorded-results.json", EVIDENCE), "utf8")) as {
	placements: Record<CalendarId, Placements>;
};
const CALENDARS: readonly CalendarId[] = ["fpmt", "steinert", "lotsawa", "rabten", "drukpa"];
const YEARLY: readonly ColumnId[] = [
	"losar",
	"chotrul",
	"sagaDawa",
	"chokhor",
	"lhabab",
	"tsongkhapa",
];
const FIELDS = ["doubled", "skipped", "yearlyMonth"] as const;
const idOf = (entry: string) => entry.split(" ").slice(0, 2).join(" ");
const columnOfId = (id: string) => id.split(" ")[1];
// Steinert prints no new moon on a skipped 30, seven times in the century: a setting (OBSERVED), which
// compare.mjs still reports as a miss of the committed prediction.
const steinertSkipped30 = (calendar: CalendarId, entry: string) =>
	calendar === "steinert" && entry.endsWith(": skipped: omit") && columnOfId(idOf(entry)) === "d30";

describe("settingFor", () => {
	it("gives FPMT's yearly doubled date the second day, as the yearly setting", () => {
		const s = settingFor("fpmt", "losar");
		expect(s.doubled).toBe("second");
		expect(s.source.doubled).toBe("yearly");
	});

	it("reads the settings seen in the century but never predicted", () => {
		expect(settingFor("lotsawa", "losar").yearlyMonth).toBe("both");
		const s = settingFor("steinert", "d30");
		expect(s.skipped).toBe("omit");
		expect(s.source.skipped).toBe("column");
		expect(settingFor("rabten", "d30").skipped).toBe("preceding");
	});

	it("gives the months and days of columns.mjs's COLUMNS", async () => {
		// A computed specifier: a literal .mjs one fails typecheck (TS7016).
		const { COLUMNS } = (await import(new URL("columns.mjs", EVIDENCE).href)) as {
			COLUMNS: Record<string, { month?: number; day: number }>;
		};
		expect(COLUMN_DATES).toEqual(
			Object.fromEntries(
				Object.entries(COLUMNS).map(([id, { month, day }]) => [
					id,
					month === undefined ? { day } : { month, day },
				]),
			),
		);
	});
});

describe("settingSeen", () => {
	it("is true only where the calendar's window shows the setting", () => {
		expect(settingSeen("fpmt", "losar", "doubled")).toBe(true);
		expect(settingSeen("fpmt", "losar", "skipped")).toBe(false);
		expect(settingSeen("drukpa", "losar", "doubled")).toBe(true);
		expect(settingSeen("steinert", "d30", "skipped")).toBe(true);
	});

	it("is not undone by a calendar's listed one-offs", () => {
		expect(settingSeen("steinert", "d25", "doubled")).toBe(true);
		expect(settingSeen("steinert", "losar", "yearlyMonth")).toBe(true);
	});
});

describe("the settings against the recorded placements", () => {
	it("every column's placements show its setting, but for the listed one-offs", () => {
		const bad: string[] = [];
		for (const calendar of CALENDARS)
			for (const column of printedColumns(calendar))
				for (const field of FIELDS) {
					if (field === "yearlyMonth" && !YEARLY.includes(column)) continue;
					const counts = recorded.placements[calendar][field][column];
					if (counts === undefined) continue;
					const setting = settingFor(calendar, column)[field];
					const others = Object.entries(counts)
						.filter(([value]) => value !== setting)
						.reduce((n, [, count]) => n + count, 0);
					const listed = ONE_OFFS[calendar].filter((id) => columnOfId(id) === column).length;
					if (others > listed)
						bad.push(
							`${calendar} ${column} ${field}: ${JSON.stringify(counts)}, setting ${setting}`,
						);
				}
		expect(bad).toEqual([]);
	});

	it("the one-offs are the evidence's misses and exceptions", () => {
		const bad: string[] = [];
		for (const calendar of CALENDARS) {
			const { misses, exceptions } = recorded.placements[calendar];
			const evidence = new Set([...misses.map(idOf), ...exceptions]);
			for (const id of ONE_OFFS[calendar])
				if (!evidence.has(id)) bad.push(`${calendar} ${id}: listed, not in the evidence`);
			for (const entry of [...misses, ...exceptions])
				if (!ONE_OFFS[calendar].includes(idOf(entry)) && !steinertSkipped30(calendar, entry))
					bad.push(`${calendar} ${entry}: not listed`);
		}
		expect(bad).toEqual([]);
	});
});

describe("the two homes of the settings agree where both were seen", () => {
	const leapOf = { first: "leap", second: "regular", both: "both" } as const;
	const homes = {
		steinert: STEINERT_CONVENTIONS,
		lotsawa: LOTSAWA_CONVENTIONS,
		rabten: RABTEN_CONVENTIONS,
		drukpa: DRUKPA_CONVENTIONS,
	} as const;

	it.each(Object.keys(homes) as (keyof typeof homes)[])("%s", (calendar) => {
		const conventions = homes[calendar];
		const bad: string[] = [];
		for (const column of printedColumns(calendar)) {
			const s = settingFor(calendar, column);
			if (s.source.doubled !== "column" && s.doubled !== conventions.doubledDay)
				bad.push(`${column} doubled: ${s.doubled}, conventions ${conventions.doubledDay}`);
			if (s.source.skipped !== "column" && s.skipped !== conventions.skippedDay)
				bad.push(`${column} skipped: ${s.skipped}, conventions ${conventions.skippedDay}`);
			if (YEARLY.includes(column) && leapOf[s.yearlyMonth] !== conventions.leapMonth)
				bad.push(`${column} yearlyMonth: ${s.yearlyMonth}, conventions ${conventions.leapMonth}`);
		}
		expect(bad).toEqual([]);
	});

	it("Rabten Choeling's new moon", () => {
		expect(RABTEN_NEW_MOON_RULE.skippedDay).toBe(settingFor("rabten", "d30").skipped);
	});

	// FPMT's yearly skipped setting was never seen, and the two homes give different values for it,
	// which no shipped figure uses; only the doubled date is compared.
	it("FPMT's doubled date", () => {
		expect(FPMT_CONFIG.doubledDay).toBe(settingFor("fpmt", "losar").doubled);
	});
});
