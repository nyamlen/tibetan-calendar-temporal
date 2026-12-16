/**
 * The shipped sentence that the choice between the two Phugpa configs makes no difference for a
 * stretch of years, read out of a document and measured.
 *
 * @remarks
 * The README and `docs/how-it-is-calculated.md` both state it, and each suite reads its own document,
 * so the reading and the measurement live here once.
 */

import { isoToTibetan } from "../../src/computation/conversion.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";

const SENTENCE =
	/`PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT` give the same date on every day from (\d+ [A-Z][a-z]+ \d{4}) to (\d+ [A-Z][a-z]+ \d{4}) \(Tibetan (\d+)–(\d+)\)/;

const MONTHS =
	"January February March April May June July August September October November December".split(
		" ",
	);

/** "5 November 2045", as the documents write a date. */
export function longDate(text: string): Temporal.PlainDate {
	const [day, name, year] = text.split(" ");
	const month = MONTHS.indexOf(name ?? "") + 1;
	return Temporal.PlainDate.from(
		{ year: Number(year), month, day: Number(day) },
		{ overflow: "reject" },
	);
}

/** The window a document states, or a throw if it no longer has the sentence. */
export function sameDateWindow(document: string) {
	const match = SENTENCE.exec(document);
	if (match === null) throw new Error("the document no longer states the window");
	return {
		from: longDate(match[1] as string),
		to: longDate(match[2] as string),
		tibetanYears: [Number(match[3]), Number(match[4])],
	};
}

/** Every day in `[from, to]` on which any field of the two configs' dates differs. */
export function phugpaDifferences(from: Temporal.PlainDate, to: Temporal.PlainDate): string[] {
	const found: string[] = [];
	for (let day = from; Temporal.PlainDate.compare(day, to) <= 0; day = day.add({ days: 1 })) {
		const rounded = JSON.stringify(isoToTibetan(day, PHUGPA_A2_ROUNDED));
		if (rounded !== JSON.stringify(isoToTibetan(day, PHUGPA_A2_EXACT))) found.push(day.toString());
	}
	return found;
}
