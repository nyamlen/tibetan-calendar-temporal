/**
 * A consumer config with a common denominator large enough that its exact range spans only a few
 * thousand days either side of Julian day 0.
 *
 * @remarks
 * Not a calendar: `PHUGPA_A2_ROUNDED` with its mean lunar month put over `5656 · factor` and nudged by one in the
 * numerator, so the factor cannot cancel. With `factor` 10,007 the range spans about 97 years in
 * all around Julian day 0; with 100,003, about 9. `atEpoch` defaults to Phugpa's fractional part alone,
 * which puts the epoch at Julian day 0; passing Phugpa's own `atEpoch` puts it about 5,500 years
 * outside such a range.
 */

import { PHUGPA_A2_ROUNDED } from "../../src/traditions/phugpa.js";
import type { Rational, TraditionConfig } from "../../src/traditions/types.js";

export const fineTradition = (
	factor: number,
	atEpoch: Rational = { num: 4783, den: 5656 },
): TraditionConfig => ({
	...PHUGPA_A2_ROUNDED,
	id: "fine",
	name: "Fine",
	meanDate: {
		perMonth: { num: 167_025 * factor + 1, den: 5656 * factor },
		perDay: { num: 167_025 * factor + 1, den: 5656 * factor * 30 },
		atEpoch,
	},
});
