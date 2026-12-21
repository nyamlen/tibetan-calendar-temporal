import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
	attributesFor,
	ELEMENTAL_YOGAS,
	lunarMansionFor,
	monthAttributesFor,
	yearAttributesFor,
} from "../src/astrology/index.js";
import {
	isoToTibetan,
	julianDayFromIso,
	losarFor,
	tibetanDateExists,
	tibetanToIso,
	tibetanWeekday,
} from "../src/computation/conversion.js";
import { scalingFor } from "../src/computation/scaling.js";
import { rabjungFor, yearNameFor } from "../src/cycles.js";
import { formatTibetanDate, formatTibetanMonth } from "../src/format.js";
import { monthNamesFor } from "../src/month-names.js";
import {
	datesFor,
	exactRangeFor,
	hasLeapMonth,
	leapMonthNumberFor,
	monthsFor,
	monthsInYear,
	resolveMonth,
} from "../src/months.js";
import { addMonths, nextFullMoon } from "../src/navigation.js";
import {
	composeObservances,
	EXAMPLE_OBSERVANCES,
	getObservances,
	nextObservance,
	type ObservanceConfig,
	type ObservanceWhen,
	observancesOn,
} from "../src/observances/index.js";
import { parseTibetanDate } from "../src/parse.js";
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../src/traditions/bhutan.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../src/traditions/phugpa.js";
import type { TraditionNaming } from "../src/traditions/types.js";
import { SkippedDayError } from "../src/types.js";
import { getObservancesChunked } from "./support/observances-chunked.js";
import { thrownBy } from "./support/thrown.js";

const iso = (s: string) => Temporal.PlainDate.from(s);

const GUIDE_URL = new URL("../docs/guide.md", import.meta.url);
const guideText = readFileSync(GUIDE_URL, "utf8");
const INVALID_CONFIG = "TCT_INVALID_OBSERVANCE_CONFIG";

/** The fenced blocks of one language in the guide, in document order. */
const fences = (language: string): string[] =>
	[...guideText.matchAll(new RegExp(`\`\`\`${language}\\n([\\s\\S]*?)\`\`\``, "g"))].map(
		(match) => match[1] ?? "",
	);

/** The one block of a language that opens with `start`: the guide is parsed, never restated. */
const fenceStarting = (language: string, start: string): string => {
	const found = fences(language).filter((block) => block.startsWith(start));
	expect(found, `${language} blocks starting ${JSON.stringify(start)}`).toHaveLength(1);
	return found[0] ?? "";
};

/** Runs a block of the guide, with the names it uses supplied, and returns what `result` names. */
const runBlock = (
	code: string,
	scope: Record<string, unknown>,
	result: string,
	language: "js" | "ts" = "js",
): unknown => {
	const plain = language === "ts" ? stripTypeScriptTypes(code) : code;
	// The imports are the scope: the guide's own import lines are not run.
	const body = plain
		.split("\n")
		.filter((line) => !line.startsWith("import ") && !/^\s+from '/.test(line))
		.join("\n");
	return new Function(...Object.keys(scope), `${body}\nreturn ${result};`)(...Object.values(scope));
};

/** The rows of the markdown table whose header line is `header`, as trimmed cells. */
const tableRows = (header: string): string[][] => {
	const lines = guideText.split("\n");
	const start = lines.indexOf(header);
	expect(start, header).toBeGreaterThan(-1);
	const rows: string[][] = [];
	for (const line of lines.slice(start + 2)) {
		if (!line.startsWith("|")) break;
		rows.push(
			line
				.split("|")
				.slice(1, -1)
				.map((cell) => cell.trim()),
		);
	}
	return rows;
};

const backticked = (cell: string | undefined): string[] =>
	[...(cell ?? "").matchAll(/`([\w-]+)`/g)].map((match) => match[1] ?? "");

/**
 * Every claim `docs/guide.md` makes that states a value, asserted exactly as written there.
 *
 * The guide took the long-form material the README shed when it became a landing page, and these
 * cases came with it. They are split out of `test/readme.test.ts` rather than left there because a
 * suite named for one document while guarding another is a suite nobody will think to update: the
 * failure names the wrong file, and the person fixing it edits the wrong prose.
 *
 * The split was per-case, not per-block. The four `describe`s in the README suite did not align
 * with the README/guide boundary at all — its "usage examples" block alone spanned material that
 * landed on both sides — so each `it` was triaged on where its example now lives.
 *
 * `docs/guide.md` ships to npm, so these examples are contract for a consumer exactly as the
 * README's are. If one changes, change the guide in the same commit.
 */
describe("guide examples", () => {
	const date = isoToTibetan(iso("2026-08-12"));

	// The date's route back to its own month, and the invariant that makes it usable: the number on
	// the date is the number on the month containing it.
	it("carries the lunation of the month containing it", () => {
		const month = monthsFor(date.year).find((m) => m.monthCode === date.monthCode);
		expect(date.lunation).toBe(month?.lunation);
		expect(month?.yearName).toEqual(yearNameFor(date.year));
	});

	// Until 2026-11-16 this read "named nyi ma and still reports Saturn and earth".
	it("says a Bhutanese Saturday is nyi ma, the Sun, fire", () => {
		const saturday = isoToTibetan(iso("2026-02-14"), BHUTAN_A2_ROUNDED);
		expect(saturday.weekdayName.wylie).toBe("nyi ma");
		expect(saturday.weekdayName.planet).toBe("sun");
		expect(saturday.weekdayName.element).toBe("fire");
	});

	it("numbers the weekday as ISO 8601 and names it through Temporal", () => {
		expect(date.dayOfWeek).toBe(3);
		expect(date.isoDate.dayOfWeek).toBe(3);
		expect(date.isoDate.toLocaleString("en-GB", { weekday: "long" })).toBe("Wednesday");
		// The Tibetan numbering, 0 = Saturday, kept separate from the ISO field. Available both as
		// a field and from a Julian day, and the two must agree.
		expect(date.tibetanWeekday).toBe(4);
		expect(tibetanWeekday(julianDayFromIso(iso("2026-08-12")))).toBe(4);
	});

	it("numbers lunations consecutively, with the leap month before its twin", () => {
		const lunations = monthsFor(2151).map((m) => m.lunation);
		for (let i = 1; i < lunations.length; i++) {
			expect(lunations[i]).toBe((lunations[i - 1] ?? Number.NaN) + 1);
		}
		const months = monthsFor(2151);
		const leap = months.find((m) => m.monthCode === "M06L");
		const regular = months.find((m) => m.monthCode === "M06");
		expect(leap?.lunation).toBe((regular?.lunation ?? Number.NaN) - 1);
	});

	it("reads the documented dates back, including a skipped one", () => {
		expect(parseTibetanDate("2153-M12-08")).toEqual({
			year: 2153,
			month: 12,
			day: 8,
			isLeapMonth: false,
			isLeapDay: false,
		});
		expect(tibetanToIso(parseTibetanDate("2153-M12-08")).toString()).toBe("2027-01-15");
		expect(formatTibetanDate(parseTibetanDate("2152-M09-30 (leap)"))).toBe("2152-M09-30 (leap)");

		const skipped = parseTibetanDate("2150-M12-29");
		expect(tibetanDateExists(skipped)).toBe(false);

		for (const rejected of ["2153-M12-8", "2153-m12-08", "2153-12-08"]) {
			try {
				parseTibetanDate(rejected);
				expect.unreachable(`${rejected} should be refused`);
			} catch (error) {
				expect((error as { code?: string }).code, rejected).toBe("TCT_INVALID_ARGUMENT");
			}
		}
	});

	// The message text is pinned here only because the README prints it. Everywhere else the suite
	// asserts on `error.code`, which is the contract; wording is not and may change.
	it("reports and throws on the documented skipped date", () => {
		expect(tibetanDateExists({ year: 2150, month: 12, day: 29 })).toBe(false);
		expect(() => tibetanToIso({ year: 2150, month: 12, day: 29 })).toThrow(SkippedDayError);
		expect(() => tibetanToIso({ year: 2150, month: 12, day: 29 })).toThrow(
			"Tibetan date 2150-M12-29 is skipped: no calendar day carries it.",
		);
	});

	it("puts the full moon on the 14th of the documented month that skips its 15th", () => {
		// The window 1 January 2022 to 25 February 2028 holds exactly one such month; the polyfill
		// probe named the case as one its run could not reach.
		expect(tibetanDateExists({ year: 2153, month: 11, day: 15 })).toBe(false);
		expect(nextFullMoon(iso("2026-12-22")).isoDate.toString()).toBe("2026-12-23");
		const day = isoToTibetan(iso("2026-12-23"));
		expect([day.year, day.month, day.day, day.isFullMoon]).toEqual([2153, 11, 14, true]);
	});

	it("distinguishes the halves of the documented doubled date", () => {
		expect(isoToTibetan(iso("2025-11-19")).isLeapDay).toBe(true);
		expect(isoToTibetan(iso("2025-11-20")).isLeapDay).toBe(false);
		expect(isoToTibetan(iso("2025-11-19")).isDoubledDay).toBe(true);
		expect(tibetanToIso({ year: 2152, month: 9, day: 30, isLeapDay: true }).toString()).toBe(
			"2025-11-19",
		);
		expect(tibetanToIso({ year: 2152, month: 9, day: 30 }).toString()).toBe("2025-11-20");
	});

	it("selects the documented leap month", () => {
		const leap = isoToTibetan(iso("2024-07-06"));
		expect(leap.monthCode).toBe("M06L");
		expect(leap.isLeapMonth).toBe(true);
		expect(tibetanToIso({ year: 2151, month: 6, day: 1, isLeapMonth: true }).toString()).toBe(
			"2024-07-06",
		);
		expect(tibetanToIso({ year: 2151, month: 6, day: 1 }).toString()).toBe("2024-08-05");
	});

	// The composed case the README warns about, and the one that caught the drafting error.
	it("needs both flags where a leap month and a doubled day coincide", () => {
		expect(
			tibetanToIso({
				year: 2151,
				month: 6,
				day: 4,
				isLeapMonth: true,
				isLeapDay: true,
			}).toString(),
		).toBe("2024-07-09");
		expect(tibetanToIso({ year: 2151, month: 6, day: 4, isLeapMonth: true }).toString()).toBe(
			"2024-07-10",
		);
	});

	it("ignores isLeapDay on a day that is not doubled", () => {
		const fields = { year: 2151, month: 6, day: 5, isLeapMonth: true };
		expect(isoToTibetan(iso("2024-07-11")).isDoubledDay).toBe(false);
		expect(tibetanToIso({ ...fields, isLeapDay: true }).toString()).toBe("2024-07-11");
		expect(tibetanToIso(fields).toString()).toBe("2024-07-11");
	});

	it("reads a day by id, level and tags, as the guide's first example does", () => {
		const day = observancesOn(iso("2026-03-03"), EXAMPLE_OBSERVANCES);
		// The ids the guide prints, parsed from its own comment, in the order it prints them: the
		// order of the rules in the config.
		const block = fenceStarting("js", "import { getObservances, observancesOn");
		const printed = /day\.map\(\(o\) => o\.rule\.id\);\s*\/\/ (\[.*\])/.exec(block)?.[1];
		expect(printed, "the guide's printed ids").toBeDefined();
		const guideIds = JSON.parse((printed ?? "[]").replaceAll("'", '"')) as string[];
		expect(guideIds).toHaveLength(4);
		expect(day.map((o) => o.rule.id)).toEqual(guideIds);
		expect(guideIds).toEqual(["chotrul-duchen", "sojong", "fire-puja", "medicine-buddha"]);
		const duchen = day.find((o) => o.rule.tags?.includes("duchen"));
		expect(duchen?.rule.id).toBe("chotrul-duchen");
		expect(duchen?.rule.level).toBe("everyone");
	});

	it("groups a month by the config's levels, one heading per level, with per-practice switches", () => {
		const block = fenceStarting("js", "const month = getObservances(");
		type Group = { title: string; items: { rule: { id: string } }[] };
		const groupsOf = (config: unknown): Group[] =>
			runBlock(
				block
					.replace(/EXAMPLE_OBSERVANCES/g, "config")
					.replace(/Temporal\.PlainDate\.from/g, "plain"),
				{ getObservances, config, plain: iso },
				"groups",
			) as Group[];
		const month = getObservances(iso("2026-03-01"), iso("2026-03-31"), EXAMPLE_OBSERVANCES);
		const groups = groupsOf(EXAMPLE_OBSERVANCES);
		expect((EXAMPLE_OBSERVANCES.levels ?? []).map((l) => l.id)).toEqual([
			"everyone",
			"no-empowerment",
			"empowerment",
		]);
		const shownIds = month.map((o) => o.rule.id).filter((id) => id !== "dharma-protector-day");
		expect(groups.flatMap((g) => g.items.map((o) => o.rule.id))).toEqual(
			expect.arrayContaining(shownIds),
		);
		expect(groups.flatMap((g) => g.items)).toHaveLength(shownIds.length);
		expect(month.length).toBeGreaterThan(shownIds.length);
		expect(groups.at(-1)).toMatchObject({ title: "Other", items: [] });

		// A rule with no level lands in the last group, where a loop over the levels alone drops it.
		const withOpenDay = composeObservances(EXAMPLE_OBSERVANCES, {
			id: "with-open-day",
			englishName: "With an open day",
			add: [
				{
					id: "open-day",
					englishName: "Open day",
					when: { type: "western", month: 3, day: 21 },
				},
			],
		});
		const other = groupsOf(withOpenDay).at(-1);
		expect(other?.items.map((o) => o.rule.id)).toEqual(["open-day"]);
		const droppedByLevelsAlone = (withOpenDay.levels ?? []).flatMap((level) =>
			month.filter((o) => o.rule.level === level.id),
		);
		expect(droppedByLevelsAlone.some((o) => o.rule.id === "open-day")).toBe(false);
	});

	it("moves the 2024 Chokhor Duchen to 9 July under the guide's Kopan layer", () => {
		const kopan = composeObservances(EXAMPLE_OBSERVANCES, {
			id: "kopan",
			englishName: "Kopan",
			doubledDay: "first",
		});
		const onNinth = observancesOn(iso("2024-07-09"), kopan).filter(
			(o) => o.rule.id === "chokhor-duchen",
		);
		expect(onNinth.map((o) => o.resolution)).toEqual(["firstOfDoubled"]);
		const shipped = observancesOn(iso("2024-07-10"), EXAMPLE_OBSERVANCES).filter(
			(o) => o.rule.id === "chokhor-duchen",
		);
		expect(shipped.map((o) => o.resolution)).toEqual(["secondOfDoubled"]);
	});

	it("refuses a misspelt layer key by name, with the documented code", () => {
		let thrown: { code?: string; message?: string } | undefined;
		try {
			composeObservances(EXAMPLE_OBSERVANCES, {
				id: "x",
				englishName: "X",
				doubleDay: "first",
			} as never);
		} catch (error) {
			thrown = error as { code?: string; message?: string };
		}
		expect(thrown?.code).toBe("TCT_INVALID_OBSERVANCE_CONFIG");
		expect(thrown?.message).toContain("doubleDay");
	});

	// The README prints the three convention fields, their allowed values and EXAMPLE_OBSERVANCES's defaults as a
	// table. A default changing there and not here would put a wrong date in front of a reader.
	it("documents EXAMPLE_OBSERVANCES's convention defaults correctly", () => {
		expect(EXAMPLE_OBSERVANCES.doubledDay).toBe("second");
		expect(EXAMPLE_OBSERVANCES.skippedDay).toBe("preceding");
		expect(EXAMPLE_OBSERVANCES.leapMonth).toBe("leap");
	});

	// The list of `resolution` values reads as exhaustive, and once was not -- it omitted
	// "firstOfDoubled", which any config setting `doubledDay: 'first'` produces. Asserting the set
	// rather than a sample is the point.
	it("produces every resolution the README lists, and no other", () => {
		// Read from the guide, so a list that drifts from what the engine produces fails here.
		const guide = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8");
		const paragraph = guide
			.split("\n\n")
			.find((p) => p.startsWith("Every result carries a `resolution`"));
		expect(paragraph).toBeDefined();
		const documented = [...(paragraph ?? "").matchAll(/`"(\w+)"`/g)].map((m) => m[1]).sort();
		expect(documented).toHaveLength(7);
		const seen = new Set<string>();
		for (const doubledDay of ["first", "second", "both"] as const) {
			const config = { ...EXAMPLE_OBSERVANCES, id: `readme-${doubledDay}`, doubledDay };
			// A wide window on purpose: "exact" and the two doubled cases appear within months, but a
			// rule's own day being skipped is rarer than a skipped day, so a few years would not
			// exercise "dayBeforeSkipped" and the assertion would pass for the wrong reason.
			for (const o of getObservancesChunked(iso("2010-01-01"), iso("2030-12-31"), config)) {
				seen.add(o.resolution);
			}
		}
		expect([...seen].sort()).toEqual(documented);
	});

	// The guide's `myCentre` layer, written as it is there.
	const myCentre = composeObservances(EXAMPLE_OBSERVANCES, {
		id: "my-centre",
		englishName: "My centre",
		replaceLevels: [{ id: "everyone", englishName: "Open to all" }],
		addLevels: [{ id: "centre", englishName: "Our centre" }],
		remove: ["fire-puja"],
		add: [
			{
				id: "founder-birthday",
				englishName: "Founder’s birthday",
				level: "centre",
				when: { type: "western", month: 7, day: 6, ageFromYear: 1950 },
			},
			{
				id: "founding-day",
				englishName: "Founding day",
				level: "centre",
				when: { type: "annual", dates: [{ month: 4, day: 15 }], ageFromYear: 2113 },
				skippedDay: "following",
			},
		],
	});

	it("applies the documented layer: renamed level, removed rule, added rules, base untouched", () => {
		expect(myCentre.levels?.map((l) => [l.id, l.englishName])).toEqual([
			["everyone", "Open to all"],
			["no-empowerment", "Practitioners, no empowerment needed"],
			["empowerment", "Practitioners, empowerment required"],
			["centre", "Our centre"],
		]);
		expect(myCentre.rules.some((r) => r.id === "fire-puja")).toBe(false);
		expect(EXAMPLE_OBSERVANCES.rules.some((r) => r.id === "fire-puja")).toBe(true);
		expect(Object.isFrozen(myCentre)).toBe(true);
	});

	it("reports the founder's Western birthday age as the guide states", () => {
		const birthday = observancesOn(iso("2026-07-06"), myCentre).find(
			(o) => o.rule.id === "founder-birthday",
		);
		expect(birthday?.age).toBe(76);
	});

	it("counts an annual rule's ageFromYear in Tibetan years, and a Western year there gives 203", () => {
		const founding = (config: typeof myCentre) =>
			getObservances(iso("2026-01-01"), iso("2026-12-31"), config).filter(
				(o) => o.rule.id === "founding-day",
			);
		const [occurrence] = founding(myCentre);
		expect(occurrence?.date.year).toBe(2153);
		// The guide's "2153 is the year that begins on 2026-02-18", and its "about 127 ahead".
		expect(losarFor(2153).isoDate.toString()).toBe("2026-02-18");
		expect(2153 - iso("2026-02-18").year).toBe(127);
		expect(occurrence?.age).toBe(40);
		const wrong = composeObservances(myCentre, {
			id: "wrong",
			englishName: "Wrong",
			replace: [
				{
					id: "founding-day",
					englishName: "Founding day",
					level: "centre",
					when: { type: "annual", dates: [{ month: 4, day: 15 }], ageFromYear: 1950 },
					skippedDay: "following",
				},
			],
		});
		expect(founding(wrong)[0]?.age).toBe(203);
	});

	it("describes a rule's form with a default branch, as the guide's switch does", () => {
		const block = fenceStarting("ts", "import { EXAMPLE_OBSERVANCES, type ObservanceWhen }");
		const describeWhen = runBlock(
			block.replace(/describeWhen\(EXAMPLE_OBSERVANCES[^\n]*\n/, ""),
			{ EXAMPLE_OBSERVANCES },
			"describeWhen",
			"ts",
		) as (when: unknown) => string;
		const tara = EXAMPLE_OBSERVANCES.rules.find((r) => r.id === "tara");
		expect(describeWhen(tara?.when)).toBe("days 8 of every month");
		expect(block).toContain("// 'days 8 of every month'");
		const forms = ["monthly", "annual", "period", "western", "formula", "counted"];
		const described = new Set(
			EXAMPLE_OBSERVANCES.rules.map((r) => describeWhen(r.when)).filter((d) => !d.includes("days")),
		);
		expect(forms.every((form) => block.includes(`case '${form}'`))).toBe(true);
		for (const description of described) expect(description).not.toContain("does not know");
		expect(describeWhen({ type: "eclipse" })).toBe("a form this release does not know: eclipse");
	});

	it("chains nextObservance through a Western year's sojong days and a Tibetan year's, as the guide does", () => {
		const scope = { Temporal, nextObservance, EXAMPLE_OBSERVANCES, losarFor };
		const western = runBlock(
			fenceStarting("js", "const found = [];"),
			scope,
			"found",
		) as ReturnType<typeof nextObservance>[];
		const tibetan = runBlock(
			fenceStarting("js", "const tibetan = [];"),
			scope,
			"tibetan",
		) as ReturnType<typeof nextObservance>[];
		const ends = (list: typeof western) => [
			list.at(0)?.date.isoDate.toString(),
			list.at(-1)?.date.isoDate.toString(),
		];
		expect(western).toHaveLength(25);
		expect(ends(western)).toEqual(["2026-01-03", "2026-12-23"]);
		expect(tibetan).toHaveLength(24);
		expect(ends(tibetan)).toEqual(["2026-03-03", "2027-02-05"]);
		// The numbers and dates printed beside each loop are the ones the loop gives.
		expect(guideText).toContain("found.length;   // 25 — 3 January to 23 December 2026");
		expect(guideText).toContain("tibetan.length;   // 24 — 3 March 2026 to 5 February 2027");
		expect(losarFor(2153).isoDate.subtract({ days: 1 }).toString()).toBe("2026-02-17");
	});

	describe("the shape of a config", () => {
		type Loose = Record<string, unknown> & { rules: Record<string, unknown>[] };
		const printed = (): Loose =>
			JSON.parse(fenceStarting("json", '{\n  "id": "my-centre"')) as Loose;
		const codeOf = (config: unknown) =>
			thrownBy(() => observancesOn(iso("2026-01-01"), config as never))?.code;
		const fieldTable = (header: string) =>
			tableRows(header).flatMap((row) =>
				backticked(row[0]).map((name) => ({ name, required: row[1] === "yes" })),
			);
		const configFields = fieldTable("| Field of the config | Required | |");
		const ruleFields = fieldTable("| Field of a rule | Required | |");

		it("is a complete config as printed, and does what the guide's rules do", () => {
			const config = printed();
			const found = getObservances(iso("2026-03-01"), iso("2026-03-31"), config as never);
			expect(found.some((o) => o.rule.id === "tara")).toBe(true);
			const open = found.filter((o) => o.rule.id === "open-day");
			expect(open.map((o) => o.date.isoDate.toString())).toEqual(["2026-03-21"]);
			expect(open[0]?.rule.level).toBeUndefined();
		});

		it("lists every field it requires, and refuses a config or a rule that lacks one", () => {
			expect(configFields.map((f) => f.name)).toEqual([
				"id",
				"englishName",
				"doubledDay",
				"skippedDay",
				"leapMonth",
				"rules",
				"levels",
				"tags",
				"tibetanName",
			]);
			for (const field of configFields.filter((f) => f.required)) {
				const config = printed();
				delete config[field.name];
				expect(codeOf(config), `config without ${field.name}`).toBe(INVALID_CONFIG);
			}
			expect(ruleFields.map((f) => f.name)).toEqual([
				"id",
				"englishName",
				"when",
				"level",
				"tags",
				"doubledDay",
				"skippedDay",
				"leapMonth",
				"tibetanName",
			]);
			for (const field of ruleFields.filter((f) => f.required)) {
				const config = printed();
				delete config.rules[0]?.[field.name];
				expect(codeOf(config), `rule without ${field.name}`).toBe(INVALID_CONFIG);
			}
		});

		it("accepts a config or a rule without a field it calls optional, and refuses a key it does not list", () => {
			for (const field of configFields.filter((f) => !f.required)) {
				const config = printed();
				delete config[field.name];
				// Optional together with what depends on it: a rule naming an undeclared level or tag is refused.
				if (field.name === "levels") for (const rule of config.rules) delete rule.level;
				if (field.name === "tags") for (const rule of config.rules) delete rule.tags;
				expect(codeOf(config), `config without ${field.name}`).toBeUndefined();
			}
			for (const field of ruleFields.filter((f) => !f.required)) {
				const config = printed();
				delete config.rules[0]?.[field.name];
				expect(codeOf(config), `rule without ${field.name}`).toBeUndefined();
			}
			expect(codeOf({ ...printed(), extra: 1 })).toBe(INVALID_CONFIG);
			const config = printed();
			(config.rules[0] as Record<string, unknown>).extra = 1;
			expect(codeOf(config)).toBe(INVALID_CONFIG);
		});

		it("names the when forms the guide lists, and no other", () => {
			const sentence = guideText
				.split("\n\n")
				.find((p) => p.startsWith("A key that is not in these tables"));
			const named = [...(sentence ?? "").matchAll(/(?<![\w`])`(\w+)` \(/g)].map((m) => m[1]);
			expect(named).toEqual(["monthly", "annual", "western", "period", "formula", "counted"]);
			for (const rule of EXAMPLE_OBSERVANCES.rules) expect(named).toContain(rule.when.type);
		});

		it("validates the whole config on first use, once per object, and does not freeze it", () => {
			// A rule that cannot occur on the day asked about, with a level the config never declares.
			const bad = printed();
			bad.rules.push({
				id: "far-off",
				englishName: "Far off",
				level: "pubic",
				when: { type: "annual", dates: [{ month: 6, day: 1 }] },
			});
			expect(codeOf(bad)).toBe(INVALID_CONFIG);

			const good = printed();
			expect(codeOf(good)).toBeUndefined();
			expect(Object.isFrozen(good)).toBe(false);
			const year = (config: unknown) =>
				getObservances(iso("2026-01-01"), iso("2026-12-31"), config as never).map(
					(o) => `${o.rule.id} ${o.date.isoDate}`,
				);
			const before = year(good);
			expect(before.length).toBeGreaterThan(0);
			(good.rules[0] as Record<string, unknown>).level = "pubic";
			(good.rules[0] as Record<string, unknown>).id = "renamed";
			expect(year(good), "an edit in place is ignored: the answer is unchanged").toEqual(before);
			expect(codeOf(structuredClone(good))).toBe(INVALID_CONFIG);
		});

		it("loads a file with the guide's idiom, and names the file when it is refused", () => {
			const loadConfig = runBlock(
				fenceStarting("ts", "import { readFileSync } from 'node:fs';"),
				{ readFileSync, observancesOn, Temporal },
				"loadConfig",
				"ts",
			) as (path: string) => unknown;
			const dir = mkdtempSync(join(tmpdir(), "guide-config-"));
			try {
				const path = join(dir, "my-centre.json");
				writeFileSync(path, JSON.stringify(printed()));
				expect((loadConfig(path) as { id: string }).id).toBe("my-centre");

				const bad = printed();
				bad.rules.push({
					id: "far-off",
					englishName: "Far off",
					level: "pubic",
					when: { type: "annual", dates: [{ month: 6, day: 1 }] },
				});
				writeFileSync(path, JSON.stringify(bad));
				const refusal = thrownBy(() => loadConfig(path));
				expect(refusal?.message).toContain(path);
				expect(refusal?.code).toBeUndefined();
			} finally {
				rmSync(dir, { recursive: true, force: true });
			}
		});
	});

	describe("which conventions each form reads", () => {
		const SETTINGS = {
			doubledDay: "first",
			skippedDay: "following",
			leapMonth: "regular",
		} as const;
		const names = Object.keys(SETTINGS) as (keyof typeof SETTINGS)[];
		const FORMS: Record<ObservanceWhen["type"], ObservanceWhen> = {
			monthly: { type: "monthly", days: [8] },
			annual: { type: "annual", dates: [{ month: 4, day: 15 }] },
			period: { type: "period", first: { month: 4, day: 1 }, last: { month: 4, day: 30 } },
			western: { type: "western", month: 7, day: 6 },
			formula: { type: "formula", formula: "lunarDayPlusWeekdayMod4" },
			counted: {
				type: "counted",
				anchor: { month: 1, day: 15 },
				waxingDays: 15,
				waningDays: { oddMonth: 14, evenMonth: 15 },
			},
		};
		const configOf = (rule: Omit<ObservanceConfig["rules"][number], "id" | "englishName">) =>
			({
				...EXAMPLE_OBSERVANCES,
				id: "forms",
				rules: [{ id: "r", englishName: "R", ...rule }],
			}) as ObservanceConfig;
		const rows = tableRows("| Form | Reads |");

		it("lists every form once, and a rule may set exactly the conventions its row gives", () => {
			expect(rows.flatMap((row) => backticked(row[0])).sort()).toEqual(Object.keys(FORMS).sort());
			for (const row of rows) {
				const cell = row[1] ?? "";
				const reads: string[] = cell === "all three" ? names : backticked(cell);
				expect(reads.length === 0, cell).toBe(cell === "none");
				for (const form of backticked(row[0]) as ObservanceWhen["type"][]) {
					for (const name of names) {
						const config = configOf({ when: FORMS[form], [name]: SETTINGS[name] });
						const code = thrownBy(() => observancesOn(iso("2026-01-01"), config))?.code;
						expect(code, `${name} on ${form}`).toBe(
							reads.includes(name) ? undefined : INVALID_CONFIG,
						);
					}
				}
			}
		});

		it("keeps a monthly rule in both months of a leap pair, whatever the leapMonth default", () => {
			const row = rows.find((r) => backticked(r[0]).includes("monthly"));
			expect(row?.[1]).toContain("it is kept in both months of a leap pair");
			for (const tradition of [
				PHUGPA_A2_ROUNDED,
				PHUGPA_A2_EXACT,
				BHUTAN_A2_ROUNDED,
				BHUTAN_A2_EXACT,
			]) {
				const leap = leapMonthNumberFor(2154, tradition);
				const twins = monthsFor(2154, tradition).filter((m) => m.month === leap);
				expect(twins).toHaveLength(2);
				for (const leapMonth of ["regular", "leap", "both"] as const) {
					// `skippedDay: "preceding"` keeps the rule in a month whose 8th is skipped.
					const config = {
						...configOf({ when: FORMS.monthly, doubledDay: "first", skippedDay: "preceding" }),
						leapMonth,
					};
					for (const { firstDay, lastDay } of twins) {
						const found = getObservances(firstDay, lastDay, config, tradition);
						expect(found, `${tradition.id} ${leapMonth} from ${firstDay}`).toHaveLength(1);
					}
				}
			}
		});
	});

	describe("a layer", () => {
		const kopan = composeObservances(EXAMPLE_OBSERVANCES, {
			id: "kopan",
			englishName: "Kopan",
			doubledDay: "first",
		});
		const tarasOn = (config: typeof kopan, from: string, to: string) =>
			getObservances(iso(from), iso(to), config)
				.filter((o) => o.rule.id === "tara")
				.map((o) => `${o.date.isoDate.toString()} ${o.resolution}`);

		it("states its own id and englishName, which compose refuses to read from the base", () => {
			for (const layer of [{ doubledDay: "first" }, { id: "x" }, { englishName: "X" }]) {
				const thrown = thrownBy(() => composeObservances(EXAMPLE_OBSERVANCES, layer as never));
				expect(thrown?.code).toBe(INVALID_CONFIG);
			}
		});

		it("reaches only the rules that set no value of their own, and the guide names the six that do", () => {
			const paragraph = guideText
				.split("\n\n")
				.find((p) => p.startsWith("**A default reaches only the rules that do not set"));
			expect(paragraph).toBeDefined();
			const ids = new Set(EXAMPLE_OBSERVANCES.rules.map((r) => r.id));
			const sentence = (paragraph ?? "").split("Kopan's layer")[0] ?? "";
			const named = backticked(sentence).filter((token) => ids.has(token));
			const carrying = EXAMPLE_OBSERVANCES.rules
				.filter(
					(r) =>
						r.doubledDay !== undefined || r.skippedDay !== undefined || r.leapMonth !== undefined,
				)
				.map((r) => r.id);
			expect(named).toHaveLength(6);
			expect([...named].sort()).toEqual([...carrying].sort());
			// The doubled eighth of 15 and 16 May 2024: tara has its own `both`, so Kopan's default does
			// not move it, while the shipped example and Kopan agree on it.
			expect(tarasOn(EXAMPLE_OBSERVANCES, "2024-05-14", "2024-05-17")).toEqual([
				"2024-05-15 firstOfDoubled",
				"2024-05-16 secondOfDoubled",
			]);
			expect(tarasOn(kopan, "2024-05-14", "2024-05-17")).toEqual([
				"2024-05-15 firstOfDoubled",
				"2024-05-16 secondOfDoubled",
			]);
		});

		it("lists the example's declared tags in order", () => {
			const listed =
				/Its tags are declared in `EXAMPLE_OBSERVANCES\.tags`, in the order the rules first use them: (.*)\./.exec(
					guideText,
				)?.[1];
			expect(listed?.split(", ").map((t) => t.replaceAll("`", ""))).toEqual(
				EXAMPLE_OBSERVANCES.tags,
			);
		});

		it("lists every rule of EXAMPLE_OBSERVANCES in the guide's table", () => {
			const code = (text: string) => `\`${text}\``;
			const expected = EXAMPLE_OBSERVANCES.rules.map((r) => [
				code(r.id),
				r.englishName,
				code(r.when.type),
				r.level === undefined ? "" : code(r.level),
				(r.tags ?? []).map(code).join(", "),
				(["doubledDay", "skippedDay", "leapMonth"] as const)
					.filter((key) => r[key] !== undefined)
					.map((key) => code(`${key}: ${r[key]}`))
					.join(", "),
			]);
			expect(tableRows("| id | English name | form | level | tags | own settings |")).toEqual(
				expected,
			);
		});

		it("changes one convention, as the guide's example does, and refuses a partial replace", () => {
			const taraFirstHalf = runBlock(
				fenceStarting("js", "const taraFirstHalf = composeObservances"),
				{ EXAMPLE_OBSERVANCES, composeObservances },
				"taraFirstHalf",
			) as typeof kopan;
			expect(tarasOn(taraFirstHalf, "2024-05-14", "2024-05-17")).toEqual([
				"2024-05-15 firstOfDoubled",
			]);
			expect(guideText).toContain("// 15 May 2024: 'firstOfDoubled'. 16 May 2024: no tara.");
			// The guide still says `replace` takes complete rules, so a partial one must be refused.
			const partial = thrownBy(() =>
				composeObservances(kopan, {
					id: "partial",
					englishName: "Partial",
					replace: [{ id: "tara", doubledDay: "first" } as never],
				}),
			);
			expect(partial?.code).toBe(INVALID_CONFIG);
		});
	});

	describe("a config written for a newer release", () => {
		const tara = EXAMPLE_OBSERVANCES.rules.find((r) => r.id === "tara");
		const written = {
			...EXAMPLE_OBSERVANCES,
			id: "newer",
			rules: [
				tara,
				{ id: "eclipse-practice", englishName: "Eclipse practice", when: { type: "eclipse" } },
			],
		};

		it("is refused as a whole, and the guide's filter makes it queryable", () => {
			const refusal = thrownBy(() => observancesOn(iso("2026-01-08"), written as never));
			expect(refusal?.code).toBe(INVALID_CONFIG);
			const usable = runBlock(
				fenceStarting("js", "const known = ["),
				{ config: written },
				"usable",
			) as typeof EXAMPLE_OBSERVANCES;
			expect(usable.rules.map((r) => r.id)).toEqual(["tara"]);
			expect(getObservances(iso("2026-01-01"), iso("2026-01-31"), usable).length).toBeGreaterThan(
				0,
			);
		});

		it("names the six forms the filter keeps, which are the six the validator knows", () => {
			const known = fenceStarting("js", "const known = [");
			const forms = [...(known.split("\n")[0]?.matchAll(/'(\w+)'/g) ?? [])].map((m) => m[1]);
			expect(forms).toEqual(["monthly", "annual", "period", "western", "formula", "counted"]);
			for (const rule of EXAMPLE_OBSERVANCES.rules) expect(forms).toContain(rule.when.type);
		});
	});

	describe("the printed tsconfig", () => {
		const root = fileURLToPath(new URL("..", import.meta.url));
		const printed = JSON.parse(fenceStarting("json", '{\n  "compilerOptions"')) as {
			compilerOptions: Record<string, unknown>;
		};

		/**
		 * Type-checks `sources` under the guide's printed options. Two things beyond them are harness
		 * plumbing and not part of what is printed: `paths`, which sends the package's two names at
		 * `src/` so no build is needed, and `typeRoots`, which finds `@types/node` from outside the
		 * repository. The verbatim tsconfig against the packed tarball is proved by hand in a clean
		 * consumer, because this repository's own tsconfig would mask the defect class.
		 */
		const compile = (sources: Record<string, string>) => {
			const dir = mkdtempSync(join(tmpdir(), "guide-tsc-"));
			try {
				for (const [name, text] of Object.entries(sources)) writeFileSync(join(dir, name), text);
				writeFileSync(
					join(dir, "tsconfig.json"),
					JSON.stringify({
						compilerOptions: {
							...printed.compilerOptions,
							typeRoots: [join(root, "node_modules", "@types")],
							paths: {
								"tibetan-calendar-temporal": [join(root, "src", "index.ts")],
								"tibetan-calendar-temporal/observances": [
									join(root, "src", "observances", "index.ts"),
								],
							},
						},
						files: Object.keys(sources),
					}),
				);
				const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
				const run = spawnSync(process.execPath, [tsc, "-p", join(dir, "tsconfig.json")], {
					encoding: "utf8",
					cwd: dir,
				});
				return { status: run.status, output: `${run.stdout}${run.stderr}` };
			} finally {
				rmSync(dir, { recursive: true, force: true });
			}
		};

		it("sets the target the README's condition names, and the two options a Node consumer needs", () => {
			expect(printed.compilerOptions).toMatchObject({
				target: "ESNext",
				noEmit: true,
				types: ["node"],
			});
		});

		it("type-checks every TypeScript block of the guide, with the default branch of the switch", () => {
			const blocks = fences("ts");
			expect(blocks).toHaveLength(2);
			const result = compile(
				Object.fromEntries(blocks.map((block, index) => [`block${index}.ts`, block])),
			);
			expect(result).toEqual({ status: 0, output: "" });
		}, 120_000);

		it("fails on the guide's old default branch, so the check above is measuring", () => {
			const block = fenceStarting("ts", "import { EXAMPLE_OBSERVANCES, type ObservanceWhen }");
			const old = block.replace(
				/default: return `[^\n]*\n/,
				["default: return `a $", "{when.type} rule`;\n"].join(""),
			);
			expect(old).not.toBe(block);
			const result = compile({ "old.ts": old });
			expect(result.status).not.toBe(0);
			expect(result.output).toContain("TS2339");
		}, 120_000);
	});

	it("reports the documented skipped date with the documented code", () => {
		let thrown: unknown;
		try {
			tibetanToIso({ year: 2150, month: 12, day: 29 });
		} catch (error) {
			thrown = error;
		}
		expect(thrown).toBeInstanceOf(SkippedDayError);
		expect((thrown as { code?: string }).code).toBe("TCT_SKIPPED_DAY");
		expect((thrown as SkippedDayError).requested).toEqual({ year: 2150, month: 12, day: 29 });
	});

	describe("the obstacle year", () => {
		const section = guideText.split("\n### The obstacle year")[1]?.split("\n### ")[0] as string;

		// Each `expression;   // value` line of a block, with the block's other lines as its setup.
		const statedValues = (block: string, scope: Record<string, unknown>) => {
			const lines = block.split("\n");
			const claim = /^(.*);\s+\/\/ (true|false|\d+)\b/;
			const setup = lines.filter((line) => !claim.test(line)).join("\n");
			return lines.flatMap((line) => {
				const match = claim.exec(line);
				if (!match) return [];
				const [, expression = "", stated = ""] = match;
				return [{ stated, actual: String(runBlock(setup, scope, expression)) }];
			});
		};

		it("is present, and cites the source it quotes", () => {
			expect(section).toBeDefined();
			expect(section).toContain("https://mentseekhang.org/amulets/");
			expect(section).toContain("lo-kag | obstacle year");
		});

		it("states ages that are the twelve-year animal return in the Tibetan count, 1 at birth", () => {
			const quoted = /obstacle years of ([\d, ]+) etc/.exec(section)?.[1] ?? "";
			const ages = quoted.split(",").map((n) => Number(n.trim()));
			expect(ages.length).toBeGreaterThan(3);
			ages.forEach((age, i) => {
				expect(age).toBe(13 + 12 * i);
			});
			const birth = 2130;
			const animal = (year: number) => yearNameFor(year).animal;
			for (const age of ages) {
				expect(animal(birth + age - 1)).toBe(animal(birth));
			}
			// 13 is the first return, so no earlier age matches.
			for (let age = 2; age < (ages[0] ?? 0); age++) {
				expect(animal(birth + age - 1)).not.toBe(animal(birth));
			}
			// The Western count the guide gives instead is one lower.
			expect(section).toContain(
				`ages ${(ages[0] ?? 0) - 1}, ${(ages[1] ?? 0) - 1}, ${(ages[2] ?? 0) - 1}`,
			);
		});

		it("prints values that the engine computes", () => {
			const names = fenceStarting("js", "import { yearNameFor }");
			const dates = fenceStarting("js", "import { isoToTibetan }");
			const stated = [
				...statedValues(names, { yearNameFor }),
				...statedValues(dates, { isoToTibetan, Temporal }),
			];
			expect(stated.length).toBe(4);
			expect(stated.filter(({ stated, actual }) => stated !== actual)).toEqual([]);
		});
	});

	/**
	 * The `./astrology` section, added 2026-09-12. Every value it prints, asserted — `docs/guide.md`
	 * ships in the tarball, so its examples are contract exactly as the README's are.
	 */
	describe("what kind of day it is", () => {
		const day = attributesFor(iso("2026-09-01"));

		it("states the year's power and body elements correctly", () => {
			expect(day.year.power).toBe("fire");
			expect(day.year.body).toBe("water");
		});

		it("states a block's Tibetan label correctly", () => {
			expect(day.year.tibetanNames.body.wylie).toBe("chu");
		});

		it("states the lunar mansion correctly", () => {
			expect(day.lunarMansion.index).toBe(26);
			expect(day.lunarMansion.sanskritName.iast).toBe("revatī");
			expect(day.lunarMansion.tibetanName.wylie).toBe("nam gru");
			expect(day.lunarMansion.element).toBe("water");
		});

		it("states the yoga and its favorability correctly", () => {
			expect(day.yoga?.englishName).toBe("death");
			expect(day.yoga?.sanskritName.iast).toBe("maraṇa");
			expect(day.yoga?.favorable).toBe(false);
			expect(day.yoga?.auspiciousness.englishName).toBe("worst");
		});

		it("is right that the yoga is Tuesday's fire paired with the water of Revatī", () => {
			expect(day.date.isoDate.dayOfWeek).toBe(2);
			expect(day.date.weekdayName.element).toBe("fire");
			expect(day.lunarMansion.element).toBe("water");
			expect(day.lunarMansion.sanskritName.iast).toBe("revatī");
			expect([...(day.yoga?.elements ?? [])].sort()).toEqual(["fire", "water"]);
		});

		it("prints every cell of the ten-yoga table as the package ships it", () => {
			// Read from the document: ninety cells restated here would pass while the guide drifted.
			const header =
				"| Pair | `englishName` | Tibetan | Wylie | Phonetic | Sanskrit | Devanāgarī | `favorable` | `auspiciousness` |";
			const lines = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8").split(
				String.fromCharCode(10),
			);
			const start = lines.indexOf(header);
			expect(start).toBeGreaterThan(-1);
			const printed = lines.slice(start + 2, start + 12).map((line) =>
				line
					.split("|")
					.slice(1, -1)
					.map((cell) => cell.trim()),
			);
			const shipped = ELEMENTAL_YOGAS.map((yoga) => [
				yoga.elements.join(" + "),
				yoga.englishName,
				yoga.tibetanName.tibetan,
				yoga.tibetanName.wylie,
				yoga.tibetanName.phonetic,
				yoga.sanskritName.iast,
				yoga.sanskritName.devanagari,
				yoga.favorable ? "yes" : "no",
				`${yoga.auspiciousness.englishName} (${yoga.auspiciousness.tibetanName.tibetan})`,
			]);
			expect(printed).toEqual(shipped);
		});

		it("is right that the lunar day and the calendar day disagree", () => {
			expect(day.lunarDay?.animal).not.toBe(day.calendarDay.animal);
		});

		it("is right about what a doubled date shares and what it does not", () => {
			const first = attributesFor(iso("2024-05-15"));
			const second = attributesFor(iso("2024-05-16"));
			expect(first.lunarDay).toEqual(second.lunarDay);
			expect(first.month).toEqual(second.month);
			expect(first.calendarDay).not.toEqual(second.calendarDay);
			expect(first.yoga).not.toBe(second.yoga);
			// "can differ", so pinned on a pair where it does, by value.
			expect([first.lunarMansion.index, second.lunarMansion.index]).toEqual([7, 8]);
		});

		it("is right that Bhutan reports null and the primitive throws", () => {
			expect(attributesFor(iso("2026-09-01"), BHUTAN_A2_ROUNDED).month).toBeNull();
			expect(attributesFor(iso("2026-09-01"), BHUTAN_A2_ROUNDED).yoga).toBeNull();
			expect(attributesFor(iso("2026-09-01"), BHUTAN_A2_ROUNDED).lunarMansion.index).toBe(
				lunarMansionFor(iso("2026-09-01"), BHUTAN_A2_ROUNDED).index,
			);
			let thrown: unknown;
			try {
				monthAttributesFor({ year: 2153, month: 1 }, BHUTAN_A2_ROUNDED);
			} catch (error) {
				thrown = error;
			}
			expect((thrown as { code?: string }).code).toBe("TCT_ATTRIBUTE_NOT_SOURCED");
		});
	});

	describe("naming a month", () => {
		it("prints the example's values", () => {
			const names = monthNamesFor({ year: 2153, month: 1 });
			expect(names.mansion.tibetanName.wylie).toBe("mchu");
			expect(names.mansion.sanskritName.iast).toBe("maghā");
			expect(names.indianMonth.sanskritName.iast).toBe("māgha");
			expect(names.fourSeasons.month1EarlySpring.season).toBe("spring");
			expect(names.fourSeasons.month1EarlySpring.tibetanName.wylie).toBe("dpyid zla ra ba");
			expect(names.sixSeasons.month3EarlySpring.sanskritName.iast).toBe("śiśira");
		});

		it("prints every cell of the month-by-month table as the engine computes it", () => {
			// Read from the document rather than restated here: there are too many cells to
			// keep in step by hand, and a restated copy would pass while the guide drifted.
			const header =
				"| Month | `mansion` | Tibetan | Phonetic | Sanskrit | `indianMonth` | `month1LateWinter` | `month1EarlySpring` | `tigerEarlySpring`, Phugpa | `sixSeasons.month3EarlySpring` |";
			const lines = readFileSync(new URL("../docs/guide.md", import.meta.url), "utf8").split("\n");
			const start = lines.indexOf(header);
			expect(start).toBeGreaterThan(-1);
			const printed = lines.slice(start + 2, start + 14).map((line) =>
				line
					.split("|")
					.slice(1, -1)
					.map((cell) => cell.trim()),
			);

			const words = (entry: { season: string; part: string } | null) =>
				entry === null ? "null" : `${entry.part} ${entry.season}`;
			const computed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((month) => {
				const { mansion, indianMonth, fourSeasons, sixSeasons } = monthNamesFor({
					year: 2153,
					month,
				});
				return [
					String(month),
					mansion.tibetanName.wylie,
					mansion.tibetanName.tibetan,
					mansion.tibetanName.phonetic,
					`*${mansion.sanskritName.iast}*`,
					`*${indianMonth.sanskritName.iast}*`,
					words(fourSeasons.month1LateWinter),
					words(fourSeasons.month1EarlySpring),
					words(fourSeasons.tigerEarlySpring),
					words(sixSeasons.month3EarlySpring),
				];
			});
			expect(printed).toEqual(computed);
		});

		it("is right about spring's months in three columns, and Bhutan's null", () => {
			const springs = (pick: (month: number) => { season: string }) =>
				[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((month) => pick(month).season === "spring");
			const of = (month: number) => monthNamesFor({ year: 2153, month });
			expect(springs((m) => of(m).fourSeasons.month1LateWinter)).toEqual([2, 3, 4]);
			expect(springs((m) => of(m).fourSeasons.month1EarlySpring)).toEqual([1, 2, 3]);
			expect(springs((m) => of(m).sixSeasons.month3EarlySpring)).toEqual([3, 4]);
			expect(
				monthNamesFor({ year: 2153, month: 1 }, BHUTAN_A2_ROUNDED).fourSeasons.tigerEarlySpring,
			).toBeNull();
			const month1 = of(1).sixSeasons.month3EarlySpring;
			expect([month1.season, month1.part, month1.tibetanName.wylie]).toEqual([
				"dewy",
				"early",
				"dgun smad",
			]);
		});
	});
});

// Prose in the guide that states a value, held to the engine the way its examples are: each figure is
// read out of the guide's own sentence and measured, never restated here.
describe("guide statements about observance ranges and periods", () => {
	const flat = guideText.replace(/\s+/g, " ");

	it("states the span rule as the engine applies it, from the dates the guide prints", () => {
		const printed =
			/`getObservances` accepts (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2}) and refuses (\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/.exec(
				flat,
			);
		expect(printed, "the guide's span sentence").not.toBeNull();
		const [, a, b, c, d] = printed as RegExpExecArray;
		const call = (from: string, to: string) => () =>
			getObservances(iso(from as string), iso(to as string), EXAMPLE_OBSERVANCES);
		expect(thrownBy(call(a as string, b as string))).toBeUndefined();
		expect(thrownBy(call(c as string, d as string))?.code).toBe("TCT_SPAN_TOO_WIDE");
	});

	it("gives the leap-twin period figures the engine measures, in Tibetan 2143", () => {
		const printed =
			/from 4\/1 to 4\/30 covers (\d+) days under `'regular'`, (\d+) under `'leap'` and (\d+) under `'both'`; a period from 4\/28 to 5\/5 covers (\d+), (\d+) and (\d+) days/.exec(
				flat,
			);
		expect(printed, "the guide's twin sentence").not.toBeNull();
		const stated = (printed as RegExpExecArray).slice(1).map(Number);
		const days = (
			first: { month: number; day: number },
			last: { month: number; day: number },
			leapMonth: "regular" | "leap" | "both",
		) =>
			getObservances(iso("2016-01-01"), iso("2016-12-31"), {
				...EXAMPLE_OBSERVANCES,
				id: "twin",
				rules: [{ id: "p", englishName: "P", leapMonth, when: { type: "period", first, last } }],
			} as never).length;
		const choices = ["regular", "leap", "both"] as const;
		const whole = [
			{ month: 4, day: 1 },
			{ month: 4, day: 30 },
		] as const;
		const part = [
			{ month: 4, day: 28 },
			{ month: 5, day: 5 },
		] as const;
		expect(stated).toEqual([
			...choices.map((choice) => days(...whole, choice)),
			...choices.map((choice) => days(...part, choice)),
		]);
		expect(isoToTibetan(iso("2016-05-07"))).toMatchObject({
			year: 2143,
			month: 4,
			isLeapMonth: true,
		});
	});
});

describe("two more cases: the year's first day, and the range's edges", () => {
	const TRADITIONS = { PHUGPA_A2_ROUNDED, PHUGPA_A2_EXACT, BHUTAN_A2_ROUNDED, BHUTAN_A2_EXACT };

	/** The first or last whole month a tradition computes, found by galloping `addMonths`. */
	const edgeMonth = (tradition: typeof PHUGPA_A2_ROUNDED, direction: 1 | -1) => {
		let month = resolveMonth({ year: 2153, month: 1 }, tradition);
		let step = 1;
		for (;;) {
			const next = thrownBy(() => addMonths(month, direction * step, tradition))
				? undefined
				: addMonths(month, direction * step, tradition);
			if (next !== undefined) {
				month = next;
				step *= 2;
			} else if (step === 1) {
				return month;
			} else {
				step = 1;
			}
		}
	};

	it("states Losar as the guide prints it, under both traditions", () => {
		const block = fenceStarting("js", "formatTibetanDate(losarFor(2211))");
		expect(block).toContain(`// "${formatTibetanDate(losarFor(2211))}"`);
		expect(block).toContain(
			`// "${formatTibetanDate(losarFor(2027, BHUTAN_A2_ROUNDED))}", with M01L after it`,
		);
		expect(formatTibetanDate(losarFor(2211))).toBe("2211-M01L-02");
		expect(
			monthsFor(2027, BHUTAN_A2_ROUNDED)
				.slice(0, 2)
				.map((m) => m.monthCode),
		).toEqual(["M01", "M01L"]);
	});

	it("throws for day 1 of 1928, the year the guide names under PHUGPA_A2_ROUNDED", () => {
		expect(guideText).toContain("1928 among them under `PHUGPA_A2_ROUNDED`");
		expect(thrownBy(() => tibetanToIso({ year: 1928, month: 1, day: 1 }))?.code).toBe(
			"TCT_SKIPPED_DAY",
		);
		expect(formatTibetanDate(losarFor(1928))).toBe("1928-M01-02");
	});

	it("states each tradition's whole-month range as the guide's table prints it", () => {
		const computed = Object.entries(TRADITIONS).map(([name, tradition]) => {
			const first = edgeMonth(tradition, -1);
			const last = edgeMonth(tradition, 1);
			return [
				`\`${name}\``,
				`\`${formatTibetanMonth(first)}\``,
				datesFor(first, tradition)[0]?.isoDate.toString(),
				`\`${formatTibetanMonth(last)}\``,
				datesFor(last, tradition).at(-1)?.isoDate.toString(),
			];
		});
		expect(tableRows("| Tradition | First whole month | From | Last whole month | To |")).toEqual(
			computed,
		);
	});

	it("states why the range ends, from each tradition's own denominator", () => {
		const scaled = Object.fromEntries(
			Object.entries(TRADITIONS).map(([name, t]) => [name, scalingFor(t)]),
		);
		const comma = (n: number) => n.toLocaleString("en-US");
		expect(guideText).toContain(
			`that is ${comma(scaled.PHUGPA_A2_ROUNDED?.exactToJulianDay ?? 0)} days either side`,
		);
		expect(scaled.BHUTAN_A2_ROUNDED?.exactToJulianDay).toBe(
			scaled.PHUGPA_A2_ROUNDED?.exactToJulianDay,
		);
		const henning = scaled.PHUGPA_A2_EXACT?.commonDenominator ?? 0;
		const almanac = scaled.PHUGPA_A2_ROUNDED?.commonDenominator ?? 0;
		expect(henning / almanac).toBe(15);
		expect(guideText).toContain(`15 times larger: ${comma(henning)} against ${comma(almanac)}`);
	});

	it("tabulates the closed forms' range, which every one of the three answers at and refuses past", () => {
		const parse = (cell: string) => {
			const match = /^(-?[\d,]+) \((-?[\d,]+) CE\)$/.exec(cell);
			if (match?.[1] === undefined || match[2] === undefined) throw new Error(`cell ${cell}`);
			return [Number(match[1].replaceAll(",", "")), Number(match[2].replaceAll(",", ""))] as const;
		};
		const rows = tableRows("| Tradition | Closed forms from | To |");
		const wrong: string[] = [];
		for (const [name, tradition] of Object.entries(TRADITIONS)) {
			const row = rows.find((r) => r[0] === `\`${name}\``);
			if (row?.[1] === undefined || row[2] === undefined) {
				wrong.push(`${name}: no row`);
				continue;
			}
			const [from, fromCe] = parse(row[1]);
			const [to, toCe] = parse(row[2]);
			if (from - fromCe !== 127 || to - toCe !== 127) wrong.push(`${name}: eras`);
			if (toCe + fromCe !== 2 * tradition.epochYear) wrong.push(`${name}: asymmetry`);
			for (const f of [hasLeapMonth, leapMonthNumberFor, monthsInYear]) {
				const code = (year: number) => thrownBy(() => f(year, tradition))?.code;
				if (code(from) !== undefined || code(to) !== undefined)
					wrong.push(`${name} ${f.name}: refuses an edge`);
				if (
					code(from - 1) !== "TCT_OUTSIDE_EXACT_RANGE" ||
					code(to + 1) !== "TCT_OUTSIDE_EXACT_RANGE"
				) {
					wrong.push(`${name} ${f.name}: answers past an edge`);
				}
			}
		}
		expect(rows.length).toBe(4);
		expect(wrong).toEqual([]);
	});

	it("names the three cycle functions that answer for every safe integer year", () => {
		expect(guideText).toContain(
			"`yearNameFor` and `yearAttributesFor` read only the year's place in the Chinese sixty-year cycle, and `rabjungFor` only its place in the rabjung, so they answer for every safe integer year.",
		);
		const wrong: string[] = [];
		const max = Number.MAX_SAFE_INTEGER;
		for (const f of [yearNameFor, rabjungFor, yearAttributesFor]) {
			const code = (year: number) => thrownBy(() => f(year))?.code;
			if (code(max) !== undefined || code(-max) !== undefined)
				wrong.push(`${f.name}: refuses an edge`);
			if (code(max + 1) !== "TCT_FIELD_OUT_OF_RANGE")
				wrong.push(`${f.name}: answers past the edge`);
		}
		expect(wrong).toEqual([]);
	});

	it("exactRangeFor agrees with the galloping search, under every tradition", () => {
		for (const tradition of Object.values(TRADITIONS)) {
			const range = exactRangeFor(tradition);
			expect(range.firstMonth).toEqual(edgeMonth(tradition, -1));
			expect(range.lastMonth).toEqual(edgeMonth(tradition, 1));
		}
	});

	it("states exactRangeFor's answer as the guide prints it", () => {
		const block = fenceStarting("js", "const range = exactRangeFor(BHUTAN_A2_ROUNDED);");
		const range = exactRangeFor(BHUTAN_A2_ROUNDED);
		expect(block).toContain(`// "${formatTibetanMonth(range.firstMonth)}"`);
		expect(block).toContain(`// "${range.lastMonth.lastDay.toString()}"`);
		expect(block).toContain(`// ${range.lastYearMonths.length}
`);
		expect(formatTibetanMonth(range.firstMonth)).toBe("-245591-M10");
	});

	it("refuses every edge year whole but answers its months, under every tradition", () => {
		for (const tradition of Object.values(TRADITIONS)) {
			for (const month of [edgeMonth(tradition, -1), edgeMonth(tradition, 1)]) {
				expect(thrownBy(() => monthsFor(month.year, tradition))?.code).toBe(
					"TCT_OUTSIDE_EXACT_RANGE",
				);
				expect(thrownBy(() => resolveMonth(month, tradition))).toBeUndefined();
			}
		}
	});

	it("answers inside the table at every edge, and refuses past the exact range by as much as the guide says", () => {
		const stated = Number(/up to (\d+) days beyond the table/.exec(guideText)?.[1]);
		const answers = (
			from: Temporal.PlainDate,
			to: Temporal.PlainDate,
			tradition: typeof PHUGPA_A2_ROUNDED,
		) => thrownBy(() => getObservances(from, to, EXAMPLE_OBSERVANCES, tradition)) === undefined;
		const beyond: number[] = [];
		for (const tradition of Object.values(TRADITIONS)) {
			const first = datesFor(edgeMonth(tradition, -1), tradition)[0]?.isoDate;
			const last = datesFor(edgeMonth(tradition, 1), tradition).at(-1)?.isoDate;
			if (first === undefined || last === undefined) throw new Error("no edge day");
			expect(answers(first, first.add({ days: 20 }), tradition)).toBe(true);
			expect(answers(last.subtract({ days: 20 }), last, tradition)).toBe(true);
			let before = 0;
			while (before < 60 && answers(first.subtract({ days: before + 1 }), first, tradition))
				before++;
			let after = 0;
			while (after < 60 && answers(last, last.add({ days: after + 1 }), tradition)) after++;
			expect(before).toBeLessThan(60);
			expect(after).toBeLessThan(60);
			beyond.push(before, after);
		}
		expect(Math.max(...beyond)).toBe(stated);
	});
});

describe("the year's Sanskrit names, and which English to show", () => {
	it("prints what rabjungFor returns for year 34", () => {
		const block = fenceStarting("js", "const year34 = rabjungFor(2147);");
		const year34 = rabjungFor(2147);
		const { indic, asWrittenInTibet, sanskritNamesDiffer } = year34.samvatsaraNames;
		for (const value of [
			year34.englishName,
			year34.tibetanName.wylie,
			indic.sanskritName.iast,
			indic.englishName,
			asWrittenInTibet.sanskritInTibetanScript,
		]) {
			expect(block).toContain(`// "${value}"`);
		}
		expect(block).toContain(`// ${sanskritNamesDiffer}
`);
		expect(year34.year).toBe(34);
	});

	it("names the five positions where the lists differ, and the two shipped readings", () => {
		const differing = Array.from({ length: 60 }, (_, i) => rabjungFor(2114 + i)).filter(
			(r) => r.samvatsaraNames.sanskritNamesDiffer,
		);
		expect(differing.map((r) => r.year)).toEqual([16, 17, 18, 20, 34]);
		expect(guideText).toContain("At five positions, 16, 17, 18, 20 and 34");
		expect(rabjungFor(2133).samvatsaraNames.indic.sanskritName.iast).toBe("Vyaya");
		expect(rabjungFor(2163).samvatsaraNames.indic.sanskritName.iast).toBe("Anala");
	});
});

describe("three things that make this calendar hard, under the other traditions", () => {
	it("says the examples are PHUGPA_A2_ROUNDED and where the leap month sits under each", () => {
		expect(guideText).toContain("The examples below use `PHUGPA_A2_ROUNDED`, the default");
		expect(guideText).toContain(
			"Under `PHUGPA_A2_ROUNDED` the leap month is the **first** of the two,\nand under `BHUTAN_A2_ROUNDED` the **second**",
		);
		expect(PHUGPA_A2_ROUNDED.leapMonthPosition).toBe("before");
		expect(BHUTAN_A2_ROUNDED.leapMonthPosition).toBe("after");
	});

	it("prints the BHUTAN_A2_ROUNDED dates the engine computes", () => {
		const block = fenceStarting(
			"js",
			"tibetanToIso({ year: 2151, month: 8, day: 1, isLeapMonth: true }, BHUTAN_A2_ROUNDED);",
		);
		const lines = block.trim().split("\n");
		const wrong: string[] = [];
		for (const line of lines) {
			const match = /^tibetanToIso\((\{.*\}), BHUTAN_A2_ROUNDED\);\s+\/\/ (\S+)$/.exec(line);
			if (match?.[1] === undefined || match[2] === undefined) {
				wrong.push(`unparsed: ${line}`);
				continue;
			}
			const fields = Function(`return ${match[1]}`)();
			const got = tibetanToIso(fields, BHUTAN_A2_ROUNDED).toString();
			if (got !== match[2]) wrong.push(`${line} gives ${got}`);
		}
		expect(lines.length).toBe(5);
		expect(wrong).toEqual([]);
	});

	it("states PHUGPA_A2_EXACT's day 29 on 19 November 2025", () => {
		expect(guideText).toContain(
			"under `PHUGPA_A2_EXACT`, 19 November 2025 is the second of the two days\ncarrying day 29",
		);
		const date = isoToTibetan(iso("2025-11-19"), PHUGPA_A2_EXACT);
		expect([date.month, date.day, date.isDoubledDay, date.isLeapDay]).toEqual([9, 29, true, false]);
	});
});

describe("the days the two Phugpa configs disagree on", () => {
	it("lists them as the guide prints, Janson's three dates among them", { timeout: 60_000 }, () => {
		const block = fenceStarting("js", "const key = (date) =>");
		const differ = runBlock(
			block,
			{ isoToTibetan, PHUGPA_A2_EXACT, Temporal },
			"differ",
		) as string[];
		const printed = /differ;\s+\/\/ (\[.*\])/.exec(block)?.[1];
		expect(JSON.parse(printed ?? "null")).toEqual(differ);
		for (const date of ["2001-02-10", "2006-05-10", "2025-11-19"]) expect(differ).toContain(date);
	});
});

describe("what a tradition config holds, and making your own", () => {
	const fieldTable = tableRows(
		"| Field | What it says | `PHUGPA_A2_ROUNDED` | `BHUTAN_A2_ROUNDED` |",
	);

	it("lists every field of a shipped config, and no other", () => {
		const listed = fieldTable.flatMap((row) => backticked(row[0]));
		expect(listed).toEqual(Object.keys(PHUGPA_A2_ROUNDED));
		expect(Object.keys(BHUTAN_A2_ROUNDED)).toEqual(Object.keys(PHUGPA_A2_ROUNDED));
	});

	// `naming`'s members are optional, so no shipped config carries all of them and Object.keys cannot
	// list them. The list is held against the type both ways at typecheck, and the row against the list.
	it("names every member of naming in the naming row", () => {
		const namingMembers = [
			"weekdayOffset",
			"monthAnimals",
			"nineNumbers",
		] as const satisfies readonly (keyof TraditionNaming)[];
		type Missing = Exclude<keyof TraditionNaming, (typeof namingMembers)[number]>;
		const complete: [Missing] extends [never] ? true : false = true;
		expect(complete).toBe(true);
		const namingRow = fieldTable.find((row) => row[0] === "`naming`");
		expect(backticked(namingRow?.[1])).toEqual([...namingMembers]);
		expect(namingRow?.[2]).toBe(`\`${Object.keys(PHUGPA_A2_ROUNDED.naming ?? {}).join("`, `")}\``);
		expect(namingRow?.[3]).toBe(`\`weekdayOffset: ${BHUTAN_A2_ROUNDED.naming?.weekdayOffset}\``);
		expect(Object.keys(BHUTAN_A2_ROUNDED.naming ?? {})).toEqual(["weekdayOffset"]);
	});

	it("prints each config's own scalar values", () => {
		const cells = (field: string) => fieldTable.find((row) => row[0] === field) ?? [];
		for (const [column, config] of [
			[2, PHUGPA_A2_ROUNDED],
			[3, BHUTAN_A2_ROUNDED],
		] as const) {
			expect(cells("`id`, `name`")[column]).toBe(`\`'${config.id}'\`, \`'${config.name}'\``);
			expect(cells("`epochYear`, `epochMonth`")[column]).toBe(
				`${config.epochYear}, ${config.epochMonth}`,
			);
			expect(cells("`intercalationIndexAtEpoch`")[column]).toBe(
				String(config.intercalationIndexAtEpoch),
			);
			expect(cells("`leapIndexThreshold`")[column]).toBe(String(config.leapIndexThreshold));
			expect(cells("`leapMonthPosition`")[column]).toBe(`\`'${config.leapMonthPosition}'\``);
		}
		expect(PHUGPA_A2_ROUNDED.naming?.monthAnimals).toBeDefined();
		expect(BHUTAN_A2_ROUNDED.naming?.weekdayOffset).toBe(1);
		expect(PHUGPA_A2_ROUNDED.moonTab).toEqual(BHUTAN_A2_ROUNDED.moonTab);
		expect(PHUGPA_A2_ROUNDED.sunTab).toEqual(BHUTAN_A2_ROUNDED.sunTab);
	});

	it("is right that each exact config differs from its rounded one only in lunarAnomaly, id and name", () => {
		const differing = (a: object, b: object) =>
			Object.keys(a).filter(
				(key) =>
					JSON.stringify((a as Record<string, unknown>)[key]) !==
					JSON.stringify((b as Record<string, unknown>)[key]),
			);
		expect(differing(PHUGPA_A2_ROUNDED, PHUGPA_A2_EXACT)).toEqual(["id", "name", "lunarAnomaly"]);
		expect(differing(BHUTAN_A2_ROUNDED, BHUTAN_A2_EXACT)).toEqual(["id", "name", "lunarAnomaly"]);
	});

	it("gives the leap months it prints, and refuses the partial config with the code it names", () => {
		const block = fenceStarting("js", "const mine = { ...PHUGPA_A2_ROUNDED");
		const [build, refuse] = block.split("\n\n");
		const mine = runBlock(build ?? "", { PHUGPA_A2_ROUNDED, leapMonthNumberFor }, "mine");
		expect(block).toContain(
			`leapMonthNumberFor(2151, mine);   // ${leapMonthNumberFor(2151, mine as typeof PHUGPA_A2_ROUNDED)}`,
		);
		expect(leapMonthNumberFor(2151, mine as typeof PHUGPA_A2_ROUNDED)).toBe(10);
		expect(block).toContain(
			`Phugpa gives ${leapMonthNumberFor(2151)}, the Bhutanese calendar ${leapMonthNumberFor(2151, BHUTAN_A2_ROUNDED)}`,
		);
		expect(
			thrownBy(() =>
				runBlock(refuse ?? "", { PHUGPA_A2_ROUNDED, isoToTibetan, Temporal }, "undefined"),
			)?.code,
		).toBe("TCT_INVALID_TRADITION_CONFIG");
		expect(refuse).toContain("// throws TCT_INVALID_TRADITION_CONFIG, naming leapIndexThreshold");
		expect(
			thrownBy(() =>
				runBlock(refuse ?? "", { PHUGPA_A2_ROUNDED, isoToTibetan, Temporal }, "undefined"),
			)?.message,
		).toContain("leapIndexThreshold");
	});

	it("prints both markings of 20 March 2027", () => {
		const block = fenceStarting("js", "const leapSecond = ");
		const scope = { PHUGPA_A2_EXACT, Temporal, formatTibetanDate, isoToTibetan };
		const leapSecond = runBlock(block, scope, "leapSecond") as typeof PHUGPA_A2_EXACT;
		const day = iso("2027-03-20");
		expect(block).toContain(
			`formatTibetanDate(isoToTibetan(day, PHUGPA_A2_EXACT));  // '${formatTibetanDate(isoToTibetan(day, PHUGPA_A2_EXACT))}'`,
		);
		expect(block).toContain(
			`formatTibetanDate(isoToTibetan(day, leapSecond));       // '${formatTibetanDate(isoToTibetan(day, leapSecond))}'`,
		);
		expect(formatTibetanDate(isoToTibetan(day, PHUGPA_A2_EXACT))).toBe("2154-M02L-13");
	});

	// The guide says "Every day keeps its month and day number" with no range, so it is held over every
	// whole year of PHUGPA_A2_EXACT's exact range, not over the years it was first measured in. Months,
	// not days: a day sweep of the same range took 300 s. A month with the same number, the same first
	// and last day and the same skipped and doubled days numbers every one of its days the same.
	it("is right that every day keeps its month and day number, over the whole exact range", {
		timeout: 180_000,
	}, () => {
		const leapSecond = {
			...PHUGPA_A2_EXACT,
			id: "leap-second",
			name: "Leap second",
			leapMonthPosition: "after" as const,
		};
		expect(guideText).toContain(
			"Every day keeps its month and day number; only which month of each pair is the leap month changes.",
		);
		const { firstMonth, lastMonth } = exactRangeFor(PHUGPA_A2_EXACT);
		const bad: string[] = [];
		let flagged = 0;
		for (let year = firstMonth.year + 1; year < lastMonth.year; year++) {
			const a = monthsFor(year, PHUGPA_A2_EXACT);
			const b = monthsFor(year, leapSecond);
			if (a.length !== b.length) bad.push(String(year));
			a.forEach((month, i) => {
				const other = b[i];
				if (
					other === undefined ||
					month.year !== other.year ||
					month.month !== other.month ||
					!month.firstDay.equals(other.firstDay) ||
					!month.lastDay.equals(other.lastDay) ||
					month.skippedDays.join() !== other.skippedDays.join() ||
					month.doubledDays.join() !== other.doubledDays.join()
				) {
					bad.push(`${year}/${i}`);
				}
				if (other !== undefined && month.isLeapMonth !== other.isLeapMonth) flagged++;
			});
		}
		expect(bad).toEqual([]);
		expect(flagged).toBeGreaterThan(0);
	});
});

describe("how the two kinds of config meet", () => {
	it("is right that no tradition config has the conventions, and that a rule's own value wins", () => {
		expect(guideText).toContain(
			"A `TraditionConfig` has no such settings, so the two never override each other.",
		);
		expect(guideText).toContain(
			"a rule's own `doubledDay`, `skippedDay` or `leapMonth` replaces the config's default for that rule.",
		);
		const conventions = {
			doubledDay: "first",
			skippedDay: "preceding",
			leapMonth: "leap",
		} as const;
		for (const tradition of [
			PHUGPA_A2_ROUNDED,
			PHUGPA_A2_EXACT,
			BHUTAN_A2_ROUNDED,
			BHUTAN_A2_EXACT,
		]) {
			expect(Object.keys(tradition).filter((key) => key in conventions)).toEqual([]);
			for (const [key, value] of Object.entries(conventions)) {
				const code = thrownBy(() =>
					isoToTibetan(iso("2026-01-01"), { ...tradition, [key]: value }),
				)?.code;
				expect(code, `${key} on ${tradition.id}`).toBe("TCT_INVALID_TRADITION_CONFIG");
			}
		}
		// Phugpa's 2154 has two months 2. The dates come from the year's own months, so each
		// setting is tried where its two values give different days.
		const months = monthsFor(2154);
		const plain = months.filter((m) => m.month !== 2);
		const doubled = plain.find((m) => m.doubledDays.length > 0);
		const skipped = plain.find((m) => m.skippedDays.length > 0);
		const cases = [
			["doubledDay", "first", "second", { month: doubled?.month, day: doubled?.doubledDays[0] }],
			[
				"skippedDay",
				"preceding",
				"following",
				{ month: skipped?.month, day: skipped?.skippedDays[0] },
			],
			["leapMonth", "leap", "regular", { month: 2, day: 15 }],
		] as const;
		for (const [name, first, second, date] of cases) {
			const dayUnder = (byDefault: string, own?: string) => {
				const rule = { id: "r", englishName: "R", when: { type: "annual", dates: [date] } };
				const config = {
					id: "own",
					englishName: "Own",
					...conventions,
					[name]: byDefault,
					rules: [own === undefined ? rule : { ...rule, [name]: own }],
				} as unknown as ObservanceConfig;
				return getObservances(iso("2027-01-01"), iso("2028-03-31"), config)
					.filter((o) => o.date.year === 2154)
					.map((o) => o.date.isoDate.toString());
			};
			expect(dayUnder(first), name).toHaveLength(1);
			expect(dayUnder(first), name).not.toEqual(dayUnder(second));
			expect(dayUnder(first, second), name).toEqual(dayUnder(second));
			expect(dayUnder(second, first), name).toEqual(dayUnder(first));
		}
	});

	it("prints the 2027 Saga Dawa Duchen it computes under each tradition", () => {
		const block = fenceStarting("js", "const sagaDawa = (tradition) => getObservances(");
		const sagaDawa = runBlock(
			block.split("\n\n")[0] ?? "",
			{ getObservances, EXAMPLE_OBSERVANCES, Temporal },
			"sagaDawa",
		) as (tradition: typeof PHUGPA_A2_ROUNDED) => { date: { isoDate: Temporal.PlainDate } };
		for (const [name, tradition] of [
			["PHUGPA_A2_ROUNDED", PHUGPA_A2_ROUNDED],
			["BHUTAN_A2_ROUNDED", BHUTAN_A2_ROUNDED],
		] as const) {
			expect(block).toContain(
				`sagaDawa(${name}).date.isoDate.toString();  // '${sagaDawa(tradition).date.isoDate.toString()}'`,
			);
		}
		expect(sagaDawa(PHUGPA_A2_ROUNDED).date.isoDate.toString()).toBe("2027-06-18");
		expect(sagaDawa(BHUTAN_A2_ROUNDED).date.isoDate.toString()).toBe("2027-05-20");
	});

	it("names the leap months and the month each tradition gives 20 May 2027", () => {
		expect(leapMonthNumberFor(2154, PHUGPA_A2_ROUNDED)).toBe(2);
		expect(leapMonthNumberFor(2154, BHUTAN_A2_ROUNDED)).toBe(5);
		expect(guideText).toContain(
			"In Tibetan year 2154, Phugpa's leap month is month 2 and Bhutan's is month 5",
		);
		const may20 = iso("2027-05-20");
		expect([
			isoToTibetan(may20, PHUGPA_A2_ROUNDED).month,
			isoToTibetan(may20, PHUGPA_A2_ROUNDED).day,
		]).toEqual([3, 15]);
		expect([
			isoToTibetan(may20, BHUTAN_A2_ROUNDED).month,
			isoToTibetan(may20, BHUTAN_A2_ROUNDED).day,
		]).toEqual([4, 15]);
		expect(guideText).toContain(
			"20 May 2027 is the fifteenth of month 3 under Phugpa and of month 4 under Bhutan",
		);
		const rule = EXAMPLE_OBSERVANCES.rules.find((r) => r.id === "saga-dawa-duchen");
		expect(rule?.when).toEqual({ type: "annual", dates: [{ month: 4, day: 15 }] });
	});

	// The sentence says which lunations differ and that the numbers agree again from month 6, so every
	// month of 2154 is compared, lunation by lunation, and not only the one day it names.
	it("is right about which months of 2154 the two traditions number differently", () => {
		expect(guideText).toContain(
			"so the two calendars number three lunations differently: from 7 April 2027, Phugpa's months 2, 3 and 4 are Bhutan's 3, 4 and 5.",
		);
		expect(guideText).toContain(
			"The lunation on either side carries the same number in both but is the leap month in only one, Phugpa's leap 2 before them and Bhutan's leap 5 after, and from month 6 the two agree again.",
		);
		const phugpa = monthsFor(2154, PHUGPA_A2_ROUNDED);
		const bhutan = monthsFor(2154, BHUTAN_A2_ROUNDED);
		// Pair the months by position: `lunation` counts from each config's own epoch, so it differs
		// across traditions; the same lunation starts on the same day or one day apart.
		expect(phugpa).toHaveLength(bhutan.length);
		const apart = phugpa.map((m, i) =>
			Math.abs(m.firstDay.until(bhutan[i]?.firstDay ?? m.firstDay).days),
		);
		expect(Math.max(...apart)).toBeLessThanOrEqual(1);
		const pairs = phugpa.map((m, i) => [m, bhutan[i]] as const);
		const differing = pairs.filter(([p, b]) => p.month !== b?.month);
		expect(differing.map(([p]) => p.monthCode)).toEqual(["M02", "M03", "M04"]);
		expect(differing.map(([, b]) => b?.monthCode)).toEqual(["M03", "M04", "M05"]);
		expect(differing[0]?.[0].firstDay.toString()).toBe("2027-04-07");
		const leapMarkOnly = pairs.filter(
			([p, b]) => p.month === b?.month && p.isLeapMonth !== b?.isLeapMonth,
		);
		expect(leapMarkOnly.map(([p, b]) => `${p.monthCode}/${b?.monthCode}`)).toEqual([
			"M02L/M02",
			"M05/M05L",
		]);
		const fromMonth6 = phugpa.findIndex((m) => m.monthCode === "M06");
		expect(phugpa.slice(fromMonth6).map((m) => m.monthCode)).toEqual(
			bhutan.slice(fromMonth6).map((m) => m.monthCode),
		);
	});
});
