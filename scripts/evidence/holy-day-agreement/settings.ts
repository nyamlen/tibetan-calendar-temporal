// Each calendar's settings: the one home read by compare.mjs and by the computed holy-day table
// (test/support/holy-day-divergence.ts), so that the two views use the same settings.
//
// Erasable TypeScript only and no imports: compare.mjs loads this file under Node's type stripping.

export type CalendarId = "fpmt" | "steinert" | "lotsawa" | "rabten" | "drukpa";
export type ColumnId =
	| "losar"
	| "chotrul"
	| "sagaDawa"
	| "chokhor"
	| "lhabab"
	| "tsongkhapa"
	| "d8"
	| "d10"
	| "d15"
	| "d25"
	| "d29"
	| "d30";

/** The month and day of each column, as columns.mjs's COLUMNS gives them; no month for a monthly day. */
export const COLUMN_DATES: Readonly<
	Record<ColumnId, { readonly month?: number; readonly day: number }>
> = {
	losar: { month: 1, day: 1 },
	chotrul: { month: 1, day: 15 },
	sagaDawa: { month: 4, day: 15 },
	chokhor: { month: 6, day: 4 },
	lhabab: { month: 9, day: 22 },
	tsongkhapa: { month: 10, day: 25 },
	d8: { day: 8 },
	d10: { day: 10 },
	d15: { day: 15 },
	d25: { day: 25 },
	d29: { day: 29 },
	d30: { day: 30 },
};
export const YEARLY_COLUMNS: readonly ColumnId[] = [
	"losar",
	"chotrul",
	"sagaDawa",
	"chokhor",
	"lhabab",
	"tsongkhapa",
];

export type Doubled = "first" | "second" | "both";
export type Skipped = "preceding" | "following" | "omit";
export type YearlyMonth = "first" | "second" | "both";

interface ColumnSettings {
	readonly doubled?: Doubled;
	readonly skipped?: Skipped;
}
interface Predicted {
	readonly doubled: Doubled;
	readonly skipped: Skipped;
	readonly yearlyMonth: YearlyMonth | null;
	readonly byColumn: Readonly<Partial<Record<ColumnId, ColumnSettings>>>;
}

// What each calendar's conventions were read to be, from the windows surveyed before the century
// was run: Steinert 2024 to 2027, Lotsawa House 21 February 2023 to 25 February 2028 (their date
// fixtures' windows); Rabten and FPMT from their whole recordings, so for those two a hit shows the
// conventions can express the calendar, not that they predict it.
//   doubled: which day of a doubled date; skipped: where a skipped date's day goes;
//   yearlyMonth: which of two months with one number keeps a yearly day ("leap" is the first);
//   byColumn: a column that departs from the calendar's own default.
// Committed before the century run. Never edited after it: a miss is reported, not absorbed.
// null: no case in the surveyed window, so nothing was predicted.
// Moved here from compare.mjs on 2026-12-20. The predictions for FPMT, Steinert, Lotsawa House and
// Rabten Choeling were committed in 352eafa, before the century run; the app's entry was added after
// it, as its own comment says.
const YEARLY_SECOND = { doubled: "second" } as const;
export const PREDICTED: Readonly<Record<CalendarId, Predicted>> = {
	fpmt: {
		doubled: "both",
		skipped: "omit",
		yearlyMonth: "first",
		byColumn: {
			d15: { skipped: "preceding" },
			d30: { doubled: "second", skipped: "following" },
			losar: YEARLY_SECOND,
			chotrul: YEARLY_SECOND,
			sagaDawa: YEARLY_SECOND,
			chokhor: YEARLY_SECOND,
			lhabab: YEARLY_SECOND,
			tsongkhapa: YEARLY_SECOND,
		},
	},
	steinert: { doubled: "second", skipped: "preceding", yearlyMonth: "first", byColumn: {} },
	// Lotsawa House's only yearly day is Losar, and no first month is doubled in the surveyed window.
	// Its century was looked at before this was written (calendar-findings.md, "Lotsawa House prints
	// Losar in both months when the first month is doubled"), so its
	// yearlyMonth is recorded below as observed, never as predicted.
	lotsawa: {
		doubled: "first",
		skipped: "following",
		yearlyMonth: null,
		byColumn: { d30: { skipped: "omit" } },
	},
	rabten: {
		doubled: "first",
		skipped: "following",
		yearlyMonth: "first",
		byColumn: { d30: { skipped: "preceding" } },
	},
	// Added after the century run, read from the same nine months it is compared over, so like
	// Rabten's and FPMT's a hit shows the conventions can express the app, not that they predict it.
	drukpa: { doubled: "first", skipped: "preceding", yearlyMonth: "first", byColumn: {} },
};

interface Observed {
	readonly doubled?: Doubled;
	readonly skipped?: Skipped;
	readonly yearlyMonth?: YearlyMonth;
	readonly byColumn?: Readonly<Partial<Record<ColumnId, ColumnSettings>>>;
}
// Settings seen in the century but never predicted. compare.mjs's comparison with the engine keeps
// reading PREDICTED alone, so a miss of a prediction is still reported there; these serve the
// per-holy-day views.
export const OBSERVED: Readonly<Partial<Record<CalendarId, Observed>>> = {
	// calendar-findings.md, "Lotsawa House prints Losar in both months when the first month is doubled".
	lotsawa: { yearlyMonth: "both" },
	// calendar-findings.md, "christian-steinert prints no new moon when day 30 is skipped": 7 of 7 in
	// recorded-results.json's placements.steinert.skipped.d30.
	steinert: { byColumn: { d30: { skipped: "omit" } } },
};

/**
 * Every occurrence on which a calendar departs from its own setting, by the evidence's ids
 * (compare.mjs: `<tibetan year> <column>` or `<tibetan year>/<month><L if leap> <column>`).
 */
export const ONE_OFFS: Readonly<Record<CalendarId, readonly string[]>> = {
	// calendar-findings.md, "FPMT prints no Tsog or Protector puja on a skipped 25 or 29", its last
	// sentence: the new moon of November 2025 on both days 30.
	fpmt: ["2152/9 d30"],
	steinert: [
		// calendar-findings.md, "christian-steinert marks both days of four doubled dates".
		"2148/4 d25",
		"2176/6 d25",
		"2193/5 d25",
		"2170/7 d30",
		// calendar-findings.md, "christian-steinert prints no Tibetan New Year in 2084".
		"2211 losar",
	],
	lotsawa: [],
	rabten: [
		// calendar-findings.md, "Rabten Choeling prints nothing on two skipped dates, where its rule
		// elsewhere moves the day": the new moon of 18 October 2066.
		"2193/8 d30",
		// calendar-findings.md, "Rabten Choeling puts Losar 2084 in the second month 1".
		"2211 losar",
	],
	drukpa: [],
};

/**
 * Where a setting comes from: `"column"` a byColumn entry only this column has; `"yearly"` a yearly
 * column's own or shared value (and always for yearlyMonth); `"config"` a monthly column's calendar
 * value.
 */
export type Source = "config" | "yearly" | "column";

export interface Setting {
	readonly doubled: Doubled;
	readonly skipped: Skipped;
	readonly yearlyMonth: YearlyMonth;
	readonly source: {
		readonly doubled: Source;
		readonly skipped: Source;
		readonly yearlyMonth: Source;
	};
}

/** A calendar's settings for a column: OBSERVED where it has a value, else PREDICTED's. */
export function settingFor(calendar: CalendarId, column: ColumnId): Setting {
	const predicted = PREDICTED[calendar];
	const observed = OBSERVED[calendar];
	const yearly = YEARLY_COLUMNS.includes(column);
	const field = <F extends "doubled" | "skipped">(
		name: F,
	): { value: NonNullable<Predicted[F]>; source: Source } => {
		const entryOf = (c: ColumnId) =>
			observed?.byColumn?.[c]?.[name] ?? predicted.byColumn[c]?.[name];
		const fromColumn = entryOf(column);
		if (fromColumn !== undefined) {
			const shared = yearly && YEARLY_COLUMNS.every((c) => entryOf(c) === fromColumn);
			return {
				value: fromColumn as NonNullable<Predicted[F]>,
				source: shared ? "yearly" : "column",
			};
		}
		return {
			value: (observed?.[name] ?? predicted[name]) as NonNullable<Predicted[F]>,
			source: yearly ? "yearly" : "config",
		};
	};
	const doubled = field("doubled");
	const skipped = field("skipped");
	const yearlyMonth = observed?.yearlyMonth ?? predicted.yearlyMonth;
	if (yearlyMonth === null) throw new Error(`${calendar}: no yearlyMonth, predicted or observed`);
	return {
		doubled: doubled.value,
		skipped: skipped.value,
		yearlyMonth,
		source: { doubled: doubled.source, skipped: skipped.source, yearlyMonth: "yearly" },
	};
}
