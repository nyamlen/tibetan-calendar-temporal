// node compare.mjs <steinert dir> <lotsawa dir> <rabten dir> [--surveyed] [--json <file>] [--write-recorded]
//   [--drukpa <readings file>]
//
// Compares the holy days FPMT, christian-steinert, Lotsawa House, Rabten Choeling and the Drukpa
// Lunar Calendar app print, column by column, with each other and with the engine. Imports the built
// dist/, so run `npm run build` first.
// The recordings come from record-steinert.mjs, record-lotsawa.mjs and ../rabten-days/fetch.mjs, and
// check-recording.mjs vouches for them. FPMT is read from its committed fixture, the app from
// test/fixtures/drukpa-app.ts and drukpa-readings.json (--drukpa replaces the latter, for
// altered-recordings.mjs).
//
// --surveyed restricts Steinert and Lotsawa House to the windows surveyed before any century was
// run (their date fixtures' windows), from which PREDICTED below was read.
// Exits non-zero if PREDICTED misses in --surveyed mode, or if a century figure differs from
// recorded-results.json, which --write-recorded rewrites.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
	drukpaCalendar,
	fpmtCalendar,
	lotsawaCalendar,
	rabtenCalendar,
	steinertCalendar,
	UNNAMED_SQUARE,
} from "./calendars.mjs";
import { COLUMNS, IGNORED, LABELS, MONTHLY_COLUMNS } from "./columns.mjs";
import { engineCalendar, loadEngine, occurrencesOf } from "./engine.mjs";
import { PREDICTED, settingFor } from "./settings.ts";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const args = process.argv.slice(2);
const [steinertDir, lotsawaDir, rabtenDir] = args;
if (rabtenDir === undefined) {
	console.error(
		"usage: node compare.mjs <steinert dir> <lotsawa dir> <rabten dir> [--surveyed] [--json <file>]",
	);
	process.exit(2);
}
const surveyed = args.includes("--surveyed");
const jsonOut = args.includes("--json") ? args[args.indexOf("--json") + 1] : undefined;

// What each calendar's conventions were predicted to be, PREDICTED, lives in settings.ts, which says
// how they were read. This comparison reads PREDICTED alone, never settings.ts's OBSERVED: a miss is
// reported, not absorbed.
// Occurrences a fitted calendar is known to place otherwise, by the id this script gives them. Only
// for FPMT and Rabten, whose conventions are read from all of their data; Steinert's and Lotsawa
// House's are predictions, and a miss of theirs is reported, never listed here.
const EXCEPTIONS = {
	// The new moon of November 2025 is on both days 30, where its other two doubled 30s are on the second.
	fpmt: ["2152/9 d30"],
	rabten: ["2193/8 d30", "2211 losar"],
};

// The century run's figures, pinned in recorded-results.json once it has run, so that a recording
// or an engine that changes is caught.
const RECORDED_FILE = join(dirname(fileURLToPath(import.meta.url)), "recorded-results.json");
const writeRecorded = args.includes("--write-recorded");

const engine = await loadEngine(repo);
const { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } = engine;
const RANGE = ["1999-11-01", "2102-03-31"];
const cals = {
	rounded: engineCalendar(engine, PHUGPA_A2_ROUNDED, ...RANGE),
	exact: engineCalendar(engine, PHUGPA_A2_EXACT, ...RANGE),
};
const occurrences = { rounded: occurrencesOf(cals.rounded), exact: occurrencesOf(cals.exact) };

// Which a₂ each calendar's day numbers follow, as docs/sources/validation-sources.md records; the
// a₂ section below measures it again.
const A2 = {
	fpmt: "rounded",
	steinert: "rounded",
	lotsawa: "rounded",
	rabten: "exact",
	drukpa: "exact",
};

const calendars = [
	await fpmtCalendar(repo),
	steinertCalendar(steinertDir, surveyed ? { from: "2024-01-01", to: "2027-12-31" } : undefined),
	lotsawaCalendar(lotsawaDir, surveyed ? { from: "2023-02-21", to: "2028-02-25" } : undefined),
	rabtenCalendar(rabtenDir),
	await drukpaCalendar(
		repo,
		args.includes("--drukpa")
			? args[args.indexOf("--drukpa") + 1]
			: join(dirname(fileURLToPath(import.meta.url)), "drukpa-readings.json"),
	),
];
// Whether a calendar's recording holds a day: its window, or covers() for one with gaps.
const within = (cal, iso) => (cal.covers ? cal.covers(iso) : iso >= cal.from && iso <= cal.to);

// ---- Step 2: each label to its column, by label and date together.
function indexBySpan(occs) {
	const index = new Map();
	for (const occ of occs)
		for (const iso of occ.span) {
			const key = `${occ.column} ${iso}`;
			index.set(key, [...(index.get(key) ?? []), occ]);
		}
	return index;
}
const spanIndex = {
	rounded: indexBySpan(occurrences.rounded),
	exact: indexBySpan(occurrences.exact),
};

function assign(cal) {
	const a2 = A2[cal.id];
	const marks = new Map(); // occurrence id -> Set of iso
	const unknown = new Set();
	for (const { iso, label } of cal.marks) {
		const candidates = LABELS[cal.id][label];
		if (candidates === undefined) {
			if (!Object.hasOwn(IGNORED[cal.id], label)) unknown.add(label);
			continue;
		}
		const spanFits = candidates.flatMap((column) => spanIndex[a2].get(`${column} ${iso}`) ?? []);
		// A square whose name was not read can belong to several columns at once (a skipped 30's new
		// moon on the 29th), so it goes to each column whose possible days include its date, never to
		// one whose span merely touches it; it must fit at least one.
		if (label === UNNAMED_SQUARE) {
			const onPosition = spanFits.filter((occ) =>
				occ.parts.some((p) => [p.on, p.first, p.second, p.preceding, p.following].includes(iso)),
			);
			if (onPosition.length === 0)
				throw new Error(`${cal.id} ${iso}: an unnamed square fits no column`);
			for (const occ of onPosition) {
				if (!marks.has(occ.id)) marks.set(occ.id, new Set());
				marks.get(occ.id).add(iso);
			}
			continue;
		}
		const fits = spanFits;
		if (fits.length !== 1)
			throw new Error(
				`${cal.id} ${iso} "${label}": ${fits.length} columns fit (${fits.map((o) => o.id).join(", ")})`,
			);
		const [occ] = fits;
		if (!marks.has(occ.id)) marks.set(occ.id, new Set());
		marks.get(occ.id).add(iso);
	}
	if (unknown.size > 0)
		throw new Error(`${cal.id}: labels on neither list: ${[...unknown].join("; ")}`);
	return marks;
}

// Known answers the rule must reproduce before anything else is trusted.
const assigned = Object.fromEntries(calendars.map((cal) => [cal.id, assign(cal)]));
const occurrenceIdsOn = (calId, iso) =>
	[...assigned[calId]].filter(([, days]) => days.has(iso)).map(([id]) => id);
const KNOWN = [
	["steinert", "2027-03-15", "d8", "Steinert's day 7, day 8 skipped"],
	["steinert", "2024-07-10", "chokhor", "Chökhor Düchen 2024"],
	["fpmt", "2024-07-10", "chokhor", "Chökhor Düchen 2024"],
	["rabten", "2024-07-09", "chokhor", "Chökhor Düchen 2024"],
	["steinert", "2027-11-13", "d15", "the full moon on the second of two days 14"],
];
for (const [calId, iso, column, what] of KNOWN) {
	const got = occurrenceIdsOn(calId, iso);
	if (!got.some((id) => id.endsWith(` ${column}`)))
		throw new Error(
			`known answer missed: ${calId} ${iso} should be ${column} (${what}); got ${got.join(", ") || "nothing"}`,
		);
	console.log(`known answer: ${calId} ${iso} is ${got.join(", ")} (${what})`);
}

// ---- Step 3: placement at doubled, skipped and leap dates, and the predictions.
const columnOf = (id) => id.split(" ")[1];
const printsColumn = (cal, column) =>
	Object.values(LABELS[cal.id]).some((cs) => cs.includes(column));
const insideWindow = (cal, occ) => [...occ.span].every((iso) => within(cal, iso));
const occurrencesIn = (cal) =>
	occurrences[A2[cal.id]].filter(
		(occ) => printsColumn(cal, occ.column) && insideWindow(cal, occ) && !undetermined(cal, occ),
	);

// A square whose name was not read (the Drukpa app's newer months) cannot always say which column it
// belongs to. An occurrence is undetermined, and left out of every count, where such a square lies on
// one of its days and either its column is one an unnamed square is never given (Chötrul Düchen on
// 1/15 is also the full moon), or the square is on the day before or after a skipped date that is
// another column's own day (the 30 after a skipped 29). report.undetermined lists them.
const unnamedDays = Object.fromEntries(
	calendars.map((c) => [
		c.id,
		new Set(c.marks.filter((m) => m.label === UNNAMED_SQUARE).map((m) => m.iso)),
	]),
);
const plainDayOf = Object.fromEntries(
	["rounded", "exact"].map((a2) => {
		const index = new Map();
		for (const occ of occurrences[a2])
			for (const p of occ.parts)
				if (p.on !== undefined) index.set(p.on, [...(index.get(p.on) ?? []), occ.column]);
		return [a2, index];
	}),
);
function undetermined(cal, occ) {
	const unnamed = unnamedDays[cal.id];
	if (unnamed.size === 0) return false;
	const unnamedColumns = LABELS[cal.id][UNNAMED_SQUARE] ?? [];
	for (const part of occ.parts) {
		for (const iso of [part.on, part.first, part.second, part.preceding, part.following]) {
			if (iso === undefined || !unnamed.has(iso)) continue;
			if (!unnamedColumns.includes(occ.column)) return true;
			const othersOwnDay = (plainDayOf[A2[cal.id]].get(iso) ?? []).some((c) => c !== occ.column);
			if ((iso === part.preceding || iso === part.following) && othersOwnDay) return true;
		}
	}
	return false;
}

function partPlacement(part, days) {
	const has = (iso) => days.has(iso);
	if (part.kind === "plain") return has(part.on) ? "on" : "none";
	const [a, b, names] =
		part.kind === "doubled"
			? [part.first, part.second, ["first", "second"]]
			: [part.preceding, part.following, ["preceding", "following"]];
	if (has(a) && has(b)) return "both";
	return has(a) ? names[0] : has(b) ? names[1] : part.kind === "skipped" ? "omit" : "none";
}

/**
 * Whether the calendar numbers a day of the occurrence differently from the engine under its own
 * a₂: then where it puts the day is a fact about its dates, not its conventions.
 */
const renumbered = (cal, occ) =>
	[...occ.span].some(
		(iso) => cal.dayOf.has(iso) && cal.dayOf.get(iso) !== cals[A2[cal.id]].dateOf.get(iso).day,
	);

const prediction = (cal, column, what) =>
	PREDICTED[cal.id].byColumn[column]?.[what] ?? PREDICTED[cal.id][what];

const placements = {};
for (const cal of calendars) {
	const tally = {
		doubled: {},
		skipped: {},
		yearlyMonth: {},
		monthlyInDoubledMonth: {},
		plain: {},
		misses: [],
		exceptions: [],
		renumbered: [],
	};
	const bump = (group, column, value) => {
		group[column] ??= {};
		group[column][value] = (group[column][value] ?? 0) + 1;
	};
	for (const occ of occurrencesIn(cal)) {
		const days = assigned[cal.id].get(occ.id) ?? new Set();
		const placed = (part) => partPlacement(part, days);
		const allPositions = new Set(
			occ.parts.flatMap((p) => [p.on, p.first, p.second, p.preceding, p.following]),
		);
		const stray = [...days].filter((iso) => !allPositions.has(iso));
		if (renumbered(cal, occ)) {
			tally.renumbered.push({ id: occ.id, days: [...days], stray });
			continue;
		}
		// A mark on a day the occurrence could not fall on, under any convention, is a miss: it is
		// a holy day the calendar puts somewhere else, which no prediction may absorb.
		const misses = stray.map((iso) => `a mark off its date: ${iso}`);
		const partMarked = (part) =>
			[part.on, part.first, part.second, part.preceding, part.following].some((iso) =>
				days.has(iso),
			);
		if (occ.parts.length === 2) {
			const marked = occ.parts.map(partMarked);
			const month =
				marked[0] && marked[1] ? "both" : marked[0] ? "first" : marked[1] ? "second" : "none";
			bump(tally.yearlyMonth, occ.column, month);
			const predicted = prediction(cal, occ.column, "yearlyMonth");
			if (predicted !== null && month !== predicted) misses.push(`month ${month}`);
		}
		if (MONTHLY_COLUMNS.includes(occ.column) && occ.parts[0].order !== undefined) {
			const marked = partMarked(occ.parts[0]);
			bump(
				tally.monthlyInDoubledMonth,
				occ.column,
				`${occ.parts[0].order === 0 ? "first" : "second"} month: ${marked ? "marked" : "none"}`,
			);
			if (!marked && occ.parts[0].kind !== "skipped")
				misses.push(
					`nothing in the ${occ.parts[0].order === 0 ? "first" : "second"} of two months`,
				);
		}
		for (const part of occ.parts) {
			const p = placed(part);
			// In a year with two months, the month the calendar leaves empty says nothing about days.
			if (occ.parts.length === 2 && !partMarked(part)) continue;
			if (part.kind === "plain") {
				bump(tally.plain, occ.column, p);
				if (p !== "on") misses.push(`plain day: ${p}`);
				continue;
			}
			bump(tally[part.kind], occ.column, p);
			if (p !== prediction(cal, occ.column, part.kind)) misses.push(`${part.kind}: ${p}`);
		}
		if (misses.length === 0) continue;
		const entry = { id: occ.id, days: [...days].sort(), misses };
		(EXCEPTIONS[cal.id]?.includes(occ.id) ? tally.exceptions : tally.misses).push(entry);
	}
	placements[cal.id] = tally;
}

// ---- The engine under each calendar's predicted conventions, under both values of a₂.
const divergent = new Set(
	[...cals.rounded.dateOf]
		.filter(([iso, t]) => cals.exact.dateOf.get(iso).day !== t.day)
		.map(([iso]) => iso),
);
function engineMarks(cal, tradition) {
	const p = PREDICTED[cal.id];
	const rules = Object.entries(COLUMNS)
		.filter(([column]) => printsColumn(cal, column))
		.map(([column, { month, day }]) => ({
			id: column,
			englishName: column,
			when:
				month === undefined
					? { type: "monthly", days: [day] }
					: { type: "annual", dates: [{ month, day }] },
			...(p.byColumn[column] === undefined
				? {}
				: {
						...(p.byColumn[column].skipped && { skippedDay: p.byColumn[column].skipped }),
						...(p.byColumn[column].doubled && { doubledDay: p.byColumn[column].doubled }),
					}),
		}));
	const config = {
		id: `${cal.id}-probe`,
		englishName: "Probe",
		levels: [],
		tags: [],
		doubledDay: p.doubled,
		skippedDay: p.skipped,
		leapMonth: p.yearlyMonth === "first" ? "leap" : p.yearlyMonth === "second" ? "regular" : "both",
		rules,
	};
	const marks = new Set();
	const fromYear = Number(cal.from.slice(0, 4));
	const toYear = Number(cal.to.slice(0, 4));
	for (let year = fromYear; year <= toYear; year++) {
		const from = Temporal.PlainDate.from({ year, month: 1, day: 1 });
		const to = Temporal.PlainDate.from({ year, month: 12, day: 31 });
		for (const o of engine.getObservances(from, to, config, tradition))
			marks.add(`${o.date.isoDate} ${o.rule.id}`);
	}
	return marks;
}
const calendarMarks = (cal) => {
	const out = new Set();
	for (const [id, days] of assigned[cal.id])
		for (const iso of days) out.add(`${iso} ${columnOf(id)}`);
	return out;
};
// Three days in from each edge, so an occurrence cut by the window is not counted.
const awayFromEdges = (cal, entry) => {
	const iso = entry.slice(0, 10);
	// The app's months are compared whole, as test/validation/drukpa-app.test.ts compares them.
	if (cal.covers) return cal.covers(iso);
	return (
		iso >= Temporal.PlainDate.from(cal.from).add({ days: 3 }).toString() &&
		iso <= Temporal.PlainDate.from(cal.to).subtract({ days: 3 }).toString()
	);
};
function classify(cal, entry, a2) {
	const iso = entry.slice(0, 10);
	const column = entry.slice(11);
	const occ = spanIndex[a2].get(`${column} ${iso}`)?.[0];
	if (occ === undefined) return "unexplained";
	// Under the a₂ the calendar does not follow, a divergence day differs by construction; under its
	// own, a divergence day says nothing, so the occurrence is classed like any other.
	if (a2 !== A2[cal.id] && [...occ.span].some((d) => divergent.has(d))) return "a₂";
	if (
		[...occ.span].some((d) => cal.dayOf.has(d) && cal.dayOf.get(d) !== cals[a2].dateOf.get(d).day)
	)
		return "day number";
	if (occ.parts.length === 2 || occ.parts.some((p) => p.kind !== "plain")) return "convention";
	if (!assigned[cal.id].has(occ.id)) return "omitted";
	return "unexplained";
}
const againstEngine = {};
const engineUnderOwnA2 = {};
for (const cal of calendars) {
	// The days of the calendar's undetermined occurrences, wherever they lie (one reaching past a
	// recorded month is undetermined too): neither side's marks there are compared.
	const unplaced = new Set(
		occurrences[A2[cal.id]]
			.filter((occ) => printsColumn(cal, occ.column) && undetermined(cal, occ))
			.flatMap((occ) =>
				occ.parts.flatMap((p) =>
					[p.on, p.first, p.second, p.preceding, p.following]
						.filter(Boolean)
						.map((iso) => `${iso} ${occ.column}`),
				),
			),
	);
	const compared = (e) => awayFromEdges(cal, e) && !unplaced.has(e);
	const printed = new Set([...calendarMarks(cal)].filter(compared));
	againstEngine[cal.id] = {};
	for (const a2 of ["rounded", "exact"]) {
		const tradition = a2 === "rounded" ? PHUGPA_A2_ROUNDED : PHUGPA_A2_EXACT;
		const computed = new Set([...engineMarks(cal, tradition)].filter(compared));
		if (a2 === A2[cal.id]) engineUnderOwnA2[cal.id] = computed;
		const only = (a, b, who) =>
			[...a]
				.filter((e) => !b.has(e))
				.sort()
				.map((e) => ({ who, entry: e, why: classify(cal, e, a2) }));
		const differences = [...only(printed, computed, cal.id), ...only(computed, printed, "engine")];
		const byClass = {};
		for (const d of differences) byClass[d.why] = (byClass[d.why] ?? 0) + 1;
		againstEngine[cal.id][a2] = {
			printed: printed.size,
			computed: computed.size,
			byClass,
			differences,
		};
	}
}

// ---- The table: per calendar and column, the occurrences whose days the calendar marks are exactly
// the engine's under the calendar's own a₂ and conventions. An occurrence the calendar numbers
// differently is counted apart, and one it leaves unmarked counts as agreeing only if the engine
// leaves it unmarked too.
const columnTable = {};
for (const cal of calendars) {
	columnTable[cal.id] = {};
	const computed = engineUnderOwnA2[cal.id];
	for (const occ of occurrencesIn(cal)) {
		if (![...occ.span].every((iso) => awayFromEdges(cal, `${iso} ${occ.column}`))) continue;
		const positions = new Set(
			occ.parts.flatMap((p) => [p.on, p.first, p.second, p.preceding, p.following]),
		);
		const engineDays = [...positions]
			.filter((iso) => iso !== undefined && computed.has(`${iso} ${occ.column}`))
			.sort()
			.join("+");
		const calendarDays = [...(assigned[cal.id].get(occ.id) ?? [])].sort().join("+");
		columnTable[cal.id][occ.column] ??= {
			occurrences: 0,
			agree: 0,
			numberedDifferently: 0,
			differ: [],
		};
		const cell = columnTable[cal.id][occ.column];
		cell.occurrences++;
		if (renumbered(cal, occ)) cell.numberedDifferently++;
		else if (engineDays === calendarDays) cell.agree++;
		else cell.differ.push(`${occ.id} ${calendarDays || "-"}, engine ${engineDays || "-"}`);
	}
}

// ---- The a₂ column: on the days the two values of a₂ number differently, which a calendar follows.
const { ESZTHOFF_DATES } = await import(
	new URL("../../../test/fixtures/crosscheck-eszthoff.ts", import.meta.url).href
);
const eszthoff = {
	id: "eszthoff",
	from: ESZTHOFF_DATES[0].iso,
	to: ESZTHOFF_DATES.at(-1).iso,
	dayOf: new Map(ESZTHOFF_DATES.map((r) => [r.iso, r.day])),
};
const a2Column = {};
for (const cal of [...calendars, eszthoff]) {
	const dates = [...divergent].filter((iso) => within(cal, iso) && cal.dayOf.has(iso)).sort();
	const follows = (iso) =>
		cal.dayOf.get(iso) === cals.rounded.dateOf.get(iso).day
			? "rounded"
			: cal.dayOf.get(iso) === cals.exact.dateOf.get(iso).day
				? "exact"
				: "neither";
	const tally = {};
	for (const iso of dates) tally[follows(iso)] = (tally[follows(iso)] ?? 0) + 1;
	a2Column[cal.id] = {
		dates: dates.length,
		...tally,
		list: dates.map((iso) => `${iso} ${follows(iso)}`),
	};
}

// ---- Every day a calendar numbers differently from the engine under its own a₂: a fact about its
// dates, which separates a date difference from a holy-day one.
const numberedDifferently = Object.fromEntries(
	calendars.map((cal) => [
		cal.id,
		[...cal.dayOf]
			.filter(([iso, day]) => cals[A2[cal.id]].dateOf.get(iso).day !== day)
			.map(([iso, day]) => `${iso} ${day}, the engine ${cals[A2[cal.id]].dateOf.get(iso).day}`)
			.sort(),
	]),
);

// ---- Which of two months with one number a calendar labels leap.
const leapLabel = {};
for (const cal of calendars) {
	if (cal.leapLabelled === null) {
		leapLabel[cal.id] = cal.leapNote ?? "not stated: both months are marked alike";
		continue;
	}
	const tally = {};
	const firsts = cals[A2[cal.id]].months.filter((m) => m.order === 0);
	for (const first of firsts) {
		const second = cals[A2[cal.id]].months[cals[A2[cal.id]].months.indexOf(first) + 1];
		// A pair counts where the recording holds both months: whole, or for a calendar with gaps, at
		// least one day of each.
		if (
			cal.covers
				? !first.days.some((d) => cal.covers(d.iso)) || !second.days.some((d) => cal.covers(d.iso))
				: first.days[0].iso < cal.from || second.days.at(-1).iso > cal.to
		)
			continue;
		const a = first.days.some((d) => cal.leapLabelled.has(d.iso));
		const b = second.days.some((d) => cal.leapLabelled.has(d.iso));
		const which = a && b ? "both" : a ? "first" : b ? "second" : "neither";
		tally[which] = (tally[which] ?? 0) + 1;
	}
	leapLabel[cal.id] = tally;
}

// ---- Step 4: whether the calendars agree with each other, by kind of date.
function kindOf(occ) {
	// A doubled or skipped date in a year with two such months is counted apart, so that this row
	// shows only whether the calendars choose the same month.
	if (occ.parts.length === 2)
		return occ.parts.every((p) => p.kind === "plain")
			? "yearly, in a year with two such months"
			: "yearly, in a year with two such months, its date doubled or skipped";
	const kind = occ.parts[0].kind === "plain" ? "plain" : occ.parts[0].kind;
	return occ.parts[0].order === undefined ? kind : `${kind}, in a doubled month`;
}
function pairwise(scope, ids) {
	const members = calendars.filter((c) => ids.includes(c.id));
	const from = members.reduce((a, c) => (c.from > a ? c.from : a), "0000");
	const to = members.reduce((a, c) => (c.to < a ? c.to : a), "9999");
	const result = {};
	for (const occ of occurrences.rounded) {
		if ([...occ.span].some((iso) => iso < from || iso > to)) continue;
		if (members.some((c) => !insideWindow(c, occ))) continue;
		const printing = members.filter((c) => printsColumn(c, occ.column) && !undetermined(c, occ));
		if (printing.length < 2) continue;
		const sets = printing.map((c) => [
			c.id,
			[...(assigned[c.id].get(occ.id) ?? [])].sort().join("+"),
		]);
		const speaking = sets.filter(([, s]) => s !== "");
		const renumbering = printing.filter((c) => renumbered(c, occ)).map((c) => c.id);
		const kind = [...occ.span].some((iso) => divergent.has(iso))
			? "a day the two values of a₂ number differently"
			: renumbering.length > 0
				? `numbered differently by ${renumbering.join(", ")}`
				: kindOf(occ);
		result[occ.column] ??= {};
		result[occ.column][kind] ??= {
			occurrences: 0,
			agree: 0,
			alone: 0,
			silentSomewhere: 0,
			differ: [],
		};
		const cell = result[occ.column][kind];
		// Agreement needs two calendars to mark the occurrence; one that only one marks is counted
		// apart, never as agreeing or differing.
		if (speaking.length === 0) {
			cell.none = (cell.none ?? 0) + 1;
			continue;
		}
		if (speaking.length === 1) {
			cell.alone++;
			continue;
		}
		cell.occurrences++;
		if (speaking.length < sets.length) cell.silentSomewhere++;
		if (speaking.every(([, s]) => s === speaking[0][1])) cell.agree++;
		else cell.differ.push({ id: occ.id, ...Object.fromEntries(sets) });
	}
	return { scope, from, to, calendars: ids, result };
}
const agreement = [
	pairwise("FPMT's window, all four", ["fpmt", "steinert", "lotsawa", "rabten"]),
	pairwise("the century, three", ["steinert", "lotsawa", "rabten"]),
	pairwise("the Drukpa app's months, with the century three", [
		"drukpa",
		"steinert",
		"lotsawa",
		"rabten",
	]),
];

// ---- Step 5: per holy day, the occurrences on which the calendars mark different days, and why.
// Its own loop, not pairwise()'s counters: a calendar that marks nothing counts as differing
// ("notMarked"), and an occurrence carries every cause that applies, without precedence. The settings
// are settings.ts's settingFor (PREDICTED with OBSERVED), so a calendar's consistent setting is not a
// one-off here; test/support/holy-day-divergence.ts computes the same view from the engine alone, and
// test/holy-day-divergence.test.ts holds the two to each other occurrence by occurrence.
const ALPHABETICAL = ["steinert", "drukpa", "fpmt", "lotsawa", "rabten"];
const CAUSE_ORDER = ["doubled", "skipped", "yearlyMonth", "a2", "numbered differently", "one-off"];
const DISTANCES = ["notMarked", "aboutAMonth", "oneDay", "bothDays", "other"];
const LEAP_MONTH = { first: "leap", second: "regular", both: "both" };
const occurrenceById = {
	rounded: new Map(occurrences.rounded.map((o) => [o.id, o])),
	exact: new Map(occurrences.exact.map((o) => [o.id, o])),
};
const positionsOf = (occ) =>
	occ.parts.flatMap((p) => [p.on, p.first, p.second, p.preceding, p.following]).filter(Boolean);
function kindsOf(occ) {
	const kinds = new Set(occ.parts.filter((p) => p.kind !== "plain").map((p) => p.kind));
	if (occ.parts.length === 2) kinds.add("yearlyMonth");
	return ["doubled", "skipped", "yearlyMonth"].filter((k) => kinds.has(k));
}
// The engine's marks under the calendar's settings, by settingFor, under its own a₂.
function settingsMarks(cal) {
	const columns = Object.keys(COLUMNS).filter((column) => printsColumn(cal, column));
	const rules = columns.map((column) => {
		const { month, day } = COLUMNS[column];
		const s = settingFor(cal.id, column);
		return {
			id: column,
			englishName: column,
			when:
				month === undefined
					? { type: "monthly", days: [day] }
					: { type: "annual", dates: [{ month, day }] },
			doubledDay: s.doubled,
			skippedDay: s.skipped,
		};
	});
	const config = {
		id: `${cal.id}-settings`,
		englishName: "Settings",
		doubledDay: "first",
		skippedDay: "following",
		leapMonth: LEAP_MONTH[settingFor(cal.id, columns[0]).yearlyMonth],
		rules,
	};
	const tradition = A2[cal.id] === "rounded" ? PHUGPA_A2_ROUNDED : PHUGPA_A2_EXACT;
	const marks = new Set();
	for (let year = Number(cal.from.slice(0, 4)); year <= Number(cal.to.slice(0, 4)); year++) {
		const from = Temporal.PlainDate.from({ year, month: 1, day: 1 });
		const to = Temporal.PlainDate.from({ year, month: 12, day: 31 });
		for (const o of engine.getObservances(from, to, config, tradition))
			marks.add(`${o.date.isoDate} ${o.rule.id}`);
	}
	return marks;
}
const underSettings = Object.fromEntries(calendars.map((cal) => [cal.id, settingsMarks(cal)]));
const daysApart = (a, b) => Math.abs(Temporal.PlainDate.from(a).until(b).days);
// The farthest any day of one set lies from the nearest day of the other, as the computed view
// measures it; "other" is a distance the computed view never meets.
function distance(a, b) {
	if (a.length === 0 || b.length === 0) return "notMarked";
	const far = (from, to) =>
		Math.max(...from.map((x) => Math.min(...to.map((y) => daysApart(x, y)))));
	const apart = Math.max(far(a, b), far(b, a));
	if (apart >= 25) return "aboutAMonth";
	if (a.every((x) => b.includes(x)) || b.every((x) => a.includes(x))) return "bothDays";
	return apart === 1 ? "oneDay" : "other";
}
function byHolyDay(scope, ids) {
	const members = ALPHABETICAL.filter((id) => ids.includes(id)).map((id) =>
		calendars.find((c) => c.id === id),
	);
	const result = {};
	const of = {};
	const setAside = [];
	for (const occ of occurrences.rounded) {
		const exact = occurrenceById.exact.get(occ.id);
		if (exact === undefined) throw new Error(`${occ.id}: under one value of a₂ only`);
		const printing = members.filter((c) => printsColumn(c, occ.column));
		if (printing.length < 2) continue;
		const positions = [...positionsOf(occ), ...positionsOf(exact)];
		if (!members.every((c) => positions.every((iso) => awayFromEdges(c, `${iso} ${occ.column}`))))
			continue;
		const own = (c) => occurrenceById[A2[c.id]].get(occ.id);
		if (printing.some((c) => undetermined(c, own(c)))) continue;
		const causes = new Set([...kindsOf(occ), ...kindsOf(exact)]);
		if (kindsOf(occ).join() !== kindsOf(exact).join()) causes.add("a2");
		const days = printing.map((c) => [c.id, [...(assigned[c.id].get(occ.id) ?? [])].sort()]);
		for (const [c, [, marked]] of printing.map((c, i) => [c, days[i]])) {
			if (renumbered(c, own(c))) {
				causes.add("numbered differently");
				continue;
			}
			const computed = [
				...new Set(
					positionsOf(own(c)).filter((iso) => underSettings[c.id].has(`${iso} ${occ.column}`)),
				),
			].sort();
			if (computed.join("+") !== marked.join("+")) causes.add("one-off");
		}
		const label = CAUSE_ORDER.filter((c) => causes.has(c)).join(", ") || "plain";
		// Every occurrence a calendar numbers differently or places as a one-off, whether or not the
		// calendars happen to agree on it: the computed view cannot see either.
		if (causes.has("numbered differently") || causes.has("one-off")) setAside.push(occ.id);
		of[occ.column] = (of[occ.column] ?? 0) + 1;
		result[occ.column] ??= {};
		result[occ.column][label] ??= { differ: 0, distances: {}, groups: {}, differing: [] };
		const cell = result[occ.column][label];
		const bySet = new Map();
		for (const [id, marked] of days)
			bySet.set(marked.join("+"), [...(bySet.get(marked.join("+")) ?? []), id]);
		if (bySet.size < 2) continue;
		const sets = [...bySet.entries()];
		const partition = sets.map(([, cs]) => cs.join(" ")).join(" | ");
		cell.groups[partition] = (cell.groups[partition] ?? 0) + 1;
		let largest = "bothDays";
		for (const [i, [a]] of sets.entries())
			for (const [b] of sets.slice(i + 1)) {
				const d = distance(a === "" ? [] : a.split("+"), b === "" ? [] : b.split("+"));
				if (DISTANCES.indexOf(d) < DISTANCES.indexOf(largest) || d === "other") largest = d;
			}
		cell.distances[largest] = (cell.distances[largest] ?? 0) + 1;
		cell.differ++;
		cell.differing.push(occ.id);
	}
	for (const [column, rows] of Object.entries(result))
		for (const label of Object.keys(rows)) rows[label] = { of: of[column], ...rows[label] };
	return { scope, calendars: ids, result, setAside };
}
// What a calendar's own numbering does to its holy days: every occurrence with a day it numbers
// differently, by how its marks compare with the engine's under the calendar's settings.
// docs/why-trust-these-dates.md quotes these figures.
const numberingEffect = Object.fromEntries(
	calendars
		.filter((cal) => numberedDifferently[cal.id].length > 0)
		.map((cal) => {
			const effect = { same: 0, dayEarlier: [], onlyPrinted: [], notPrinted: [], other: [] };
			for (const occ of occurrencesIn(cal)) {
				if (!renumbered(cal, occ)) continue;
				const marked = [...(assigned[cal.id].get(occ.id) ?? [])].sort();
				const computed = [...new Set(positionsOf(occ))]
					.filter((iso) => underSettings[cal.id].has(`${iso} ${occ.column}`))
					.sort();
				const earlier = computed.map((iso) =>
					Temporal.PlainDate.from(iso).subtract({ days: 1 }).toString(),
				);
				if (marked.join() === computed.join()) effect.same++;
				else if (marked.length === 0) effect.notPrinted.push(occ.id);
				else if (computed.length === 0) effect.onlyPrinted.push(occ.id);
				else if (marked.join() === earlier.join()) effect.dayEarlier.push(occ.id);
				else effect.other.push(occ.id);
			}
			return [cal.id, effect];
		}),
);
const holyDays = [
	byHolyDay("FPMT's window, all four", ["fpmt", "steinert", "lotsawa", "rabten"]),
	byHolyDay("the century, three", ["steinert", "lotsawa", "rabten"]),
	byHolyDay("the Drukpa app's months, with the century three", [
		"drukpa",
		"steinert",
		"lotsawa",
		"rabten",
	]),
];

// ---- Step 7: the Drukpa app's months worth a screenshot, 2023 to 2030 CE: those where a column it
// prints falls on a doubled or skipped date or in a doubled month, under the a₂ its day numbers follow.
// "held" means its recording already covers every day the occurrence could fall on.
const drukpa = calendars.find((c) => c.id === "drukpa");
const worthAScreenshot = {};
for (const occ of occurrences[A2.drukpa]) {
	if (!printsColumn(drukpa, occ.column)) continue;
	if ([...occ.span].some((iso) => iso < "2023-01-01" || iso > "2030-12-31")) continue;
	const special = occ.parts.filter((p) => p.kind !== "plain" || p.order !== undefined);
	if (special.length === 0) continue;
	const days = special.flatMap((p) =>
		[p.on, p.first, p.second, p.preceding, p.following].filter(Boolean),
	);
	const kinds = special.map((p) =>
		p.kind === "plain"
			? "in a doubled month"
			: p.order === undefined
				? p.kind
				: `${p.kind}, in a doubled month`,
	);
	for (const yearMonth of new Set(days.map((iso) => iso.slice(0, 7)))) {
		worthAScreenshot[yearMonth] ??= { held: true, occurrences: [] };
		const entry = worthAScreenshot[yearMonth];
		entry.held &&= days
			.filter((iso) => iso.startsWith(yearMonth))
			.every((iso) => drukpa.covers(iso));
		entry.occurrences.push(`${occ.id}: ${[...new Set(kinds)].join("; ")}`);
	}
}

// ---- Step B's worth test, for Steinert and Lotsawa House over their date fixtures' windows: the
// occurrences a test of their labels could catch a flipped convention at (a doubled or skipped date,
// or a yearly day in a year with two such months, which the calendar marks), and how many of them
// FPMT's fixture does not already hold, being outside its window or placed by FPMT on other days.
const FIXTURE_WINDOWS = {
	steinert: ["2024-01-01", "2027-12-31"],
	lotsawa: ["2023-02-21", "2028-02-25"],
};
const fpmt = calendars.find((c) => c.id === "fpmt");
const sensitivity = {};
for (const [id, [from, to]] of Object.entries(FIXTURE_WINDOWS)) {
	const cal = calendars.find((c) => c.id === id);
	const tally = { sensitive: 0, heldByFpmt: 0, notHeldByFpmt: 0 };
	for (const occ of occurrencesIn(cal)) {
		if ([...occ.span].some((iso) => iso < from || iso > to)) continue;
		if (occ.parts.length === 1 && occ.parts[0].kind === "plain") continue;
		const days = [...(assigned[id].get(occ.id) ?? [])].sort().join("+");
		if (days === "" || renumbered(cal, occ)) continue;
		tally.sensitive++;
		const fpmtDays = [...(assigned.fpmt.get(occ.id) ?? [])].sort().join("+");
		if (insideWindow(fpmt, occ) && printsColumn(fpmt, occ.column) && fpmtDays === days)
			tally.heldByFpmt++;
		else tally.notHeldByFpmt++;
	}
	sensitivity[id] = tally;
}

// ---- Report.
const report = {
	surveyed,
	windows: Object.fromEntries(calendars.map((c) => [c.id, [c.from, c.to]])),
	placements,
	againstEngine,
	a2Column,
	numberedDifferently,
	numberingEffect,
	leapLabel,
	agreement,
	worthAScreenshot,
	sensitivity,
	columnTable,
	byHolyDay: holyDays,
	undetermined: Object.fromEntries(
		calendars.map((c) => [
			c.id,
			occurrences[A2[c.id]]
				.filter(
					(occ) =>
						printsColumn(c, occ.column) &&
						[...occ.span].some((iso) => within(c, iso)) &&
						undetermined(c, occ),
				)
				.map((occ) => occ.id),
		]),
	),
};
if (jsonOut !== undefined) writeFileSync(jsonOut, `${JSON.stringify(report, null, "\t")}\n`);

for (const cal of calendars) {
	const t = placements[cal.id];
	console.log(`\n== ${cal.name}, ${cal.from} to ${cal.to}`);
	for (const group of ["doubled", "skipped", "yearlyMonth", "monthlyInDoubledMonth"])
		for (const [column, counts] of Object.entries(t[group]))
			console.log(`  ${group} ${column}: ${JSON.stringify(counts)}`);
	console.log(
		`  occurrences set aside, a day numbered differently or a mark off its date: ${t.renumbered.length}`,
	);
	console.log(`  prediction misses: ${t.misses.length}`);
	for (const m of t.misses.slice(0, 40))
		console.log(`    ${m.id} ${m.days.join("+") || "-"}: ${m.misses.join("; ")}`);
	for (const a2 of ["rounded", "exact"]) {
		const e = againstEngine[cal.id][a2];
		console.log(
			`  engine ${a2}: printed ${e.printed}, computed ${e.computed}, differences ${JSON.stringify(e.byClass)}`,
		);
	}
	console.log(`  leap label: ${JSON.stringify(leapLabel[cal.id])}`);
	console.log(
		`  days numbered differently from the engine under its a₂: ${numberedDifferently[cal.id].length}`,
	);
}
console.log("\n== a₂ column");
for (const [id, a] of Object.entries(a2Column))
	console.log(
		`  ${id}: ${a.dates} dates, ${JSON.stringify({ ...a, list: undefined, dates: undefined })}`,
	);
for (const { scope, from, to, result } of agreement) {
	console.log(`\n== agreement, ${scope}, ${from} to ${to}`);
	for (const [column, kinds] of Object.entries(result))
		for (const [kind, c] of Object.entries(kinds))
			console.log(
				`  ${column} ${kind}: ${c.agree} of ${c.occurrences} agree; ${c.differ.length} differ; ${c.silentSomewhere} with a calendar silent; ${c.alone} marked by one calendar alone`,
			);
}

for (const { scope, result } of holyDays) {
	console.log(`\n== by holy day, ${scope}: occurrences on which the calendars mark different days`);
	for (const [column, rows] of Object.entries(result))
		for (const [label, row] of Object.entries(rows))
			if (row.differ > 0)
				console.log(
					`  ${column} [${label}] ${row.differ} of ${row.of}; ${JSON.stringify(row.distances)}; ${JSON.stringify(row.groups)}`,
				);
}

console.log("\n== Drukpa app months worth a screenshot, 2023 to 2030 CE");
for (const [yearMonth, { held, occurrences: occs }] of Object.entries(worthAScreenshot).sort())
	console.log(`  ${yearMonth}${held ? " (held)" : ""}: ${occs.join(", ")}`);

console.log(
	"\n== the table: occurrences on the engine's days under the calendar's conventions (k of n; numbered differently)",
);
console.log(
	`| Calendar | ${Object.values(COLUMNS)
		.map((c) => c.name)
		.join(" | ")} |`,
);
console.log(
	`|---|${Object.keys(COLUMNS)
		.map(() => "---")
		.join("|")}|`,
);
for (const cal of calendars) {
	const cells = Object.keys(COLUMNS).map((column) => {
		const c = columnTable[cal.id][column];
		if (c === undefined) return "—";
		return `${c.agree} of ${c.occurrences - c.numberedDifferently}${c.numberedDifferently ? ` (+${c.numberedDifferently})` : ""}`;
	});
	console.log(`| ${cal.name} | ${cells.join(" | ")} |`);
}
for (const cal of calendars)
	for (const [column, c] of Object.entries(columnTable[cal.id]))
		for (const d of c.differ) console.log(`  differs: ${cal.id} ${column} ${d}`);

console.log("\n== step B: convention-sensitive occurrences in the date fixtures' windows");
for (const [id, t] of Object.entries(sensitivity)) console.log(`  ${id}: ${JSON.stringify(t)}`);

const missed = Object.values(placements).reduce((n, t) => n + t.misses.length, 0);
if (surveyed && missed > 0) {
	console.log(`\n${missed} prediction misses in the surveyed windows`);
	process.exit(1);
}
if (!surveyed) {
	const summary = `${JSON.stringify(summaryOf(report), null, "\t")}\n`;
	if (writeRecorded) writeFileSync(RECORDED_FILE, summary);
	else if (!existsSync(RECORDED_FILE))
		console.log("\nno recorded-results.json yet: nothing holds this run");
	else if (readFileSync(RECORDED_FILE, "utf8") !== summary) {
		console.log("\nthe century figures differ from recorded-results.json");
		process.exit(1);
	}
}

// Every count and listed date of the report, without the per-occurrence detail of agreement.
function summaryOf(r) {
	const placementsSummary = Object.fromEntries(
		Object.entries(r.placements).map(([id, t]) => [
			id,
			{
				...t,
				misses: t.misses.map((m) => `${m.id} ${m.days.join("+") || "-"}: ${m.misses.join("; ")}`),
				exceptions: t.exceptions.map((m) => m.id),
				renumbered: t.renumbered.length,
			},
		]),
	);
	const counts = (kinds) =>
		Object.fromEntries(
			Object.entries(kinds).map(([kind, c]) => [
				kind,
				`${c.agree} of ${c.occurrences} agree; ${c.silentSomewhere} with a calendar silent; ${c.alone} marked by one calendar alone`,
			]),
		);
	const agreementSummary = r.agreement.map(({ scope, from, to, result }) => ({
		scope,
		from,
		to,
		result: Object.fromEntries(
			Object.entries(result).map(([column, kinds]) => [column, counts(kinds)]),
		),
	}));
	return {
		windows: r.windows,
		placements: placementsSummary,
		againstEngine: r.againstEngine,
		a2Column: r.a2Column,
		numberedDifferently: r.numberedDifferently,
		numberingEffect: r.numberingEffect,
		leapLabel: r.leapLabel,
		agreement: agreementSummary,
		worthAScreenshot: r.worthAScreenshot,
		sensitivity: r.sensitivity,
		columnTable: r.columnTable,
		undetermined: r.undetermined,
		byHolyDay: r.byHolyDay,
	};
}
