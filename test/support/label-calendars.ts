import type { TraditionConfig } from "../../src/index.js";
import type { ObservanceConfig, ObservanceRule } from "../../src/observances/types.js";
import { getObservancesChunked } from "./observances-chunked.js";

// Shared by test/validation/steinert-holy-days.test.ts and test/validation/lotsawa-holy-days.test.ts,
// which hold the engine to the holy-day labels christian-steinert and Lotsawa House print, under the
// conventions read from their dates. Neither calendar states its rules in full, so a pass shows the
// engine can express its labels, not that the conventions are a tradition's.

export type LabelConventions = Pick<ObservanceConfig, "doubledDay" | "skippedDay" | "leapMonth">;

/** One label a calendar prints, its date rule, and a per-rule override of the conventions. */
export type LabelRule = Pick<ObservanceRule, "when" | "skippedDay">;

export interface LabelCalendar {
	readonly name: string;
	/** Every label the fixture holds, after `normalise`. */
	readonly rows: readonly { readonly iso: string; readonly label: string }[];
	readonly from: string;
	readonly to: string;
	/** Each compared label's rule, or rules where its days need a monthly and an annual one. */
	readonly rules: Readonly<Record<string, LabelRule | readonly LabelRule[]>>;
	/** Labels left out of the comparison, each with its reason. */
	readonly ignored: Readonly<Record<string, string>>;
	readonly tradition: TraditionConfig;
}

/** Labels the fixture holds that are neither compared nor ignored: a renamed holy day shows here. */
export function unknownLabels(calendar: LabelCalendar): string[] {
	return [
		...new Set(
			calendar.rows
				.map((r) => r.label)
				.filter((l) => !Object.hasOwn(calendar.rules, l) && !Object.hasOwn(calendar.ignored, l)),
		),
	].sort();
}

/** The engine's marks, `YYYY-MM-DD label`, over the calendar's window. */
export function engineLabelMarks(
	calendar: LabelCalendar,
	conventions: LabelConventions,
): Set<string> {
	const labelOf = new Map<string, string>();
	const rules = Object.entries(calendar.rules).flatMap(([label, rule]) =>
		(Array.isArray(rule) ? rule : [rule]).map((r: LabelRule, i) => {
			const id = `${label} ${i}`;
			labelOf.set(id, label);
			return { id, englishName: label, ...r };
		}),
	);
	const config: ObservanceConfig = {
		id: "label-calendar",
		englishName: calendar.name,
		...conventions,
		rules,
	};
	const marks = getObservancesChunked(
		Temporal.PlainDate.from(calendar.from),
		Temporal.PlainDate.from(calendar.to),
		config,
		calendar.tradition,
	);
	return new Set(marks.map((o) => `${o.date.isoDate} ${labelOf.get(o.rule.id)}`));
}

/** Every compared mark in one and not the other, prefixed with the calendar's name or `engine`, sorted. */
export function labelDifferences(calendar: LabelCalendar, engine: Set<string>): string[] {
	const printed = new Set(
		calendar.rows
			.filter((r) => Object.hasOwn(calendar.rules, r.label))
			.map((r) => `${r.iso} ${r.label}`),
	);
	return [
		...[...printed].filter((m) => !engine.has(m)).map((m) => `${calendar.name} ${m}`),
		...[...engine].filter((m) => !printed.has(m)).map((m) => `engine ${m}`),
	].sort();
}
