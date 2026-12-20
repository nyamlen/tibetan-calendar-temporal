import type { ObservanceConfig, ObservanceRule } from "../../src/observances/types.js";
import { PHUGPA_A2_EXACT } from "../../src/traditions/phugpa.js";
import { RABTEN_HOLY_DAYS, RABTEN_YEARLY_DATES } from "../fixtures/rabten-holy-days.js";
import { getObservancesChunked } from "./observances-chunked.js";

// Shared by test/validation/rabten-holy-days.test.ts, which holds the engine to Rabten Choeling's
// holy days, and test/why-trust-these-dates.test.ts, which asserts the figures the shipped document
// quotes from the same comparison.

export type RabtenConventions = Pick<ObservanceConfig, "doubledDay" | "skippedDay" | "leapMonth">;

// A doubled date is kept on its first day, a skipped one on the day after, and a yearly date whose
// month is doubled in the first of the two months. Read from Rabten's dates; Rabten states no rule.
export const RABTEN_CONVENTIONS: RabtenConventions = {
	doubledDay: "first",
	skippedDay: "following",
	leapMonth: "leap",
};

const yearlyRules: ObservanceRule[] = Object.entries(RABTEN_YEARLY_DATES).map(([id, date]) => ({
	id,
	englishName: id,
	when: { type: "annual", dates: [date] },
}));
const monthly = (id: string, days: number[]): ObservanceRule => ({
	id,
	englishName: id,
	when: { type: "monthly", days },
});
// Day 31 would be the next month, so the new moon alone falls back to the day before.
export const RABTEN_NEW_MOON_RULE = {
	...monthly("new moon", [30]),
	skippedDay: "preceding",
} as const;
const monthlyRules: ObservanceRule[] = [
	monthly("Guru Puja", [10, 25]),
	monthly("eighth day", [8]),
	monthly("full moon", [15]),
	RABTEN_NEW_MOON_RULE,
];

/** The engine's marks, `YYYY-MM-DD name`, from 2000 to 2100 under `PHUGPA_A2_EXACT`. */
export function rabtenEngineMarks(conventions: RabtenConventions): Set<string> {
	const config: ObservanceConfig = {
		id: "rabten-holy-days",
		englishName: "Holy days, as Rabten Choeling prints them",
		...conventions,
		rules: [...yearlyRules, ...monthlyRules],
	};
	const marks = getObservancesChunked(
		Temporal.PlainDate.from("2000-01-01"),
		Temporal.PlainDate.from("2100-12-31"),
		config,
		PHUGPA_A2_EXACT,
	);
	return new Set(marks.map((o) => `${o.date.isoDate} ${o.rule.id}`));
}

/** Rabten's marks, `YYYY-MM-DD name`. */
export const RABTEN_MARKS: ReadonlySet<string> = new Set(
	RABTEN_HOLY_DAYS.map((r) => `${r.iso} ${r.mark}`),
);

/** Every mark in one and not the other, prefixed `Rabten` or `engine`, sorted. */
export function rabtenDifferences(engine: Set<string>): string[] {
	return [
		...[...RABTEN_MARKS].filter((m) => !engine.has(m)).map((m) => `Rabten ${m}`),
		...[...engine].filter((m) => !RABTEN_MARKS.has(m)).map((m) => `engine ${m}`),
	].sort();
}
