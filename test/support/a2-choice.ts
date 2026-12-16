/**
 * The shipped sentences that the two configs of one version give the same date for a stretch of
 * years, read out of a document and measured.
 *
 * @remarks
 * The README and `docs/how-it-is-calculated.md` both state Phugpa's, and the README Bhutan's. Each suite
 * reads its own document, so the reading and the measurement live here once.
 */

import { isoToTibetan } from "../../src/computation/conversion.js";
import { BHUTAN_A2_EXACT, BHUTAN_A2_ROUNDED } from "../../src/traditions/bhutan.js";
import { PHUGPA_A2_EXACT, PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";

const PAIRS = {
	PHUGPA: { rounded: PHUGPA_A2_ROUNDED, exact: PHUGPA_A2_EXACT },
	BHUTAN: { rounded: BHUTAN_A2_ROUNDED, exact: BHUTAN_A2_EXACT },
};
type Version = keyof typeof PAIRS;

const SENTENCE =
	/`(\w+)_A2_ROUNDED` and `\1_A2_EXACT` give the same date on every day from (\d+ [A-Z][a-z]+ \d{4}) to (\d+ [A-Z][a-z]+ \d{4}) \(Tibetan (\d+)–(\d+)\)/g;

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
export function sameDateWindow(document: string, version: Version = "PHUGPA") {
	const match = [...document.matchAll(SENTENCE)].find((m) => m[1] === version);
	if (match === undefined) throw new Error("the document no longer states the window");
	return {
		from: longDate(match[2] as string),
		to: longDate(match[3] as string),
		tibetanYears: [Number(match[4]), Number(match[5])],
	};
}

/** Every day in `[from, to]` on which any field of the two configs' dates differs. */
export function a2Differences(
	from: Temporal.PlainDate,
	to: Temporal.PlainDate,
	version: Version = "PHUGPA",
): string[] {
	const pair = PAIRS[version];
	const found: string[] = [];
	for (let day = from; Temporal.PlainDate.compare(day, to) <= 0; day = day.add({ days: 1 })) {
		const rounded = JSON.stringify(isoToTibetan(day, pair.rounded));
		if (rounded !== JSON.stringify(isoToTibetan(day, pair.exact))) found.push(day.toString());
	}
	return found;
}
