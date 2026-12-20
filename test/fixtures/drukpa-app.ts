/**
 * Thirty-four whole months of the Drukpa Lunar Calendar app, as its month view shows them.
 *
 * @remarks
 * **HAND-CURATED, and one of the deliberate exceptions to the generated-fixture rule.** The app
 * shows its calendar only on a phone's screen: there is no page, feed or file to parse, so a
 * generator could only wrap a reading of a picture.
 *
 * The app is "Drukpa Lunar Calendar", App Store id 973390275, copyright Drukpa Publications. Andreas
 * Bothner took the screenshots in the English interface: eight months on 2026-12-16 (2001-02,
 * 2006-05, 2024-07, 2024-10, 2025-11, 2027-01, 2027-03, 2027-11), and on 2026-12-20 the other 26,
 * the months from 2023 to 2030 CE in which a holy day falls on a doubled or skipped date or in a
 * doubled month.
 *
 * **How the cells were read.** For each batch two AI models read the screenshots, each seeing only
 * the images and not the other reading; every cell was equal (243 in the first batch; 785 in the
 * 26 months of the second, whose reading of March 2027 also equals the first batch's). Andreas then
 * compared every month below with the app and found no difference. Do not extend this file from a
 * machine reading that no person has compared with the app.
 *
 * **What it does not establish.** Who calculates the app's calendar, what they call it, and whether
 * it runs Henning's software are not known, so agreement with it is not independent confirmation of
 * the arithmetic. The months were chosen because versions of the Tibetan calendar differ in them, or
 * because a holy day falls on an irregular date in them, so no rate of agreement may be taken from
 * them. It is not evidence for Bhutan's calendar.
 */

/** One Western month of the app's month view. */
export interface DrukpaAppMonth {
	/** The Western month, `YYYY-MM`. */
	readonly yearMonth: string;
	/** The Tibetan year printed above the month, which is that of the 1st. */
	readonly tibetanYear: number;
	/** The Tibetan month printed above the month, which is that of the 1st. */
	readonly tibetanMonth: number;
	/** One cell per Western day, in order, as printed; `1/10` is the first day of Tibetan month 10. */
	readonly days: string;
}

// biome-ignore format: one month per line, so that a row can be held against the app's screen.
export const DRUKPA_APP_MONTHS: readonly DrukpaAppMonth[] = [
	{ yearMonth: "2001-02", tibetanYear: 2127, tibetanMonth: 12, days: "8 9 10 11 12 13 14 15 16 18 19 20 21 22 23 24 25 26 27 28 29 29 30 1/1 2 3 4 5" },
	{ yearMonth: "2006-05", tibetanYear: 2133, tibetanMonth: 3, days: "4 5 6 7 8 9 10 11 12 12 13 14 15 16 17 18 19 20 21 23 24 25 26 27 28 29 30 1/4 2 3 4" },
	{ yearMonth: "2023-04", tibetanYear: 2150, tibetanMonth: 2, days: "11 12 13 14 15 15 16 17 18 19 21 22 23 24 25 26 27 28 29 30 1/3 2 3 4 5 6 7 8 9 10" },
	{ yearMonth: "2024-02", tibetanYear: 2150, tibetanMonth: 12, days: "22 22 23 24 25 26 27 28 30 1/1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20" },
	{ yearMonth: "2024-05", tibetanYear: 2151, tibetanMonth: 3, days: "23 24 25 26 27 28 29 30 1/4 3 4 5 6 7 8 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23" },
	{ yearMonth: "2024-06", tibetanYear: 2151, tibetanMonth: 4, days: "24 26 27 28 29 30 1/5 2 3 4 5 6 7 8 9 10 11 12 13 14 14 15 16 18 19 20 21 22 23 24" },
	{ yearMonth: "2024-07", tibetanYear: 2151, tibetanMonth: 5, days: "25 26 27 29 30 1/6 2 3 4 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 22 23 24 25 26" },
	{ yearMonth: "2024-08", tibetanYear: 2151, tibetanMonth: 6, days: "27 28 29 30 1/6 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 24 25 26 27 28" },
	{ yearMonth: "2024-09", tibetanYear: 2151, tibetanMonth: 6, days: "29 30 1/7 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 17 18 19 20 21 22 23 24 25 26 27 28" },
	{ yearMonth: "2024-10", tibetanYear: 2151, tibetanMonth: 7, days: "29 30 1/8 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 21 22 23 24 25 26 26 27 28 29" },
	{ yearMonth: "2024-11", tibetanYear: 2151, tibetanMonth: 8, days: "30 1/9 2 3 4 5 6 7 8 9 10 11 12 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30" },
	{ yearMonth: "2024-12", tibetanYear: 2151, tibetanMonth: 9, days: "30 1/10 2 3 4 5 6 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 1/11" },
	{ yearMonth: "2025-02", tibetanYear: 2151, tibetanMonth: 12, days: "3 4 5 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 25 26 27 28 29 1/1" },
	{ yearMonth: "2025-06", tibetanYear: 2152, tibetanMonth: 4, days: "6 7 8 9 10 11 12 12 13 14 15 16 17 18 19 20 21 22 23 24 26 27 28 29 30 1/5 2 3 4 5" },
	{ yearMonth: "2025-11", tibetanYear: 2152, tibetanMonth: 9, days: "11 12 13 14 15 16 17 18 19 21 22 23 24 25 26 27 28 29 29 30 1/10 2 3 4 5 6 7 8 9 10" },
	{ yearMonth: "2026-02", tibetanYear: 2152, tibetanMonth: 12, days: "15 16 17 18 19 20 21 22 23 24 25 25 26 27 28 29 30 1/1 2 3 4 5 6 8 9 10 11 12" },
	{ yearMonth: "2026-05", tibetanYear: 2153, tibetanMonth: 3, days: "15 16 17 18 19 20 21 22 22 23 24 25 26 27 28 30 1/4 2 3 4 5 6 7 8 9 10 11 12 13 14 15" },
	{ yearMonth: "2026-07", tibetanYear: 2153, tibetanMonth: 5, days: "17 17 18 19 20 21 22 23 24 26 27 28 29 30 1/6 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17" },
	{ yearMonth: "2026-12", tibetanYear: 2153, tibetanMonth: 10, days: "23 24 25 26 27 28 29 30 1/11 2 3 3 4 5 6 7 8 9 10 11 12 13 14 16 17 18 19 20 21 22 23" },
	{ yearMonth: "2027-01", tibetanYear: 2153, tibetanMonth: 11, days: "24 25 26 27 28 29 30 1/12 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 22 23 24 24" },
	{ yearMonth: "2027-03", tibetanYear: 2154, tibetanMonth: 1, days: "24 25 26 27 28 28 29 30 1/2 2 3 4 5 6 7 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24" },
	{ yearMonth: "2027-04", tibetanYear: 2154, tibetanMonth: 2, days: "25 26 27 28 29 30 1/2 2 3 4 5 6 7 8 9 10 11 13 14 15 16 17 18 19 20 21 21 22 23 24" },
	{ yearMonth: "2027-05", tibetanYear: 2154, tibetanMonth: 2, days: "25 26 27 28 29 30 1/3 2 3 4 5 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26" },
	{ yearMonth: "2027-06", tibetanYear: 2154, tibetanMonth: 3, days: "27 28 29 30 1/4 2 3 4 5 6 7 8 9 11 12 13 14 15 16 16 17 18 19 20 21 22 23 24 25 26" },
	{ yearMonth: "2027-11", tibetanYear: 2154, tibetanMonth: 9, days: "3 4 5 6 7 8 9 10 11 12 13 14 14 15 17 18 19 20 21 22 23 24 25 26 27 28 30 1/10 2 2" },
	{ yearMonth: "2028-05", tibetanYear: 2155, tibetanMonth: 3, days: "7 8 9 10 11 12 14 15 16 17 18 19 20 21 22 23 24 25 25 26 27 28 29 30 1/4 2 3 4 5 7 8" },
	{ yearMonth: "2028-11", tibetanYear: 2155, tibetanMonth: 9, days: "14 15 16 17 18 19 20 21 22 23 24 26 27 28 29 30 1/10 2 3 4 5 6 7 8 9 10 11 12 13 14" },
	{ yearMonth: "2028-12", tibetanYear: 2155, tibetanMonth: 10, days: "15 16 17 18 19 20 21 22 23 24 25 26 27 28 30 1/11 2 3 4 5 6 6 7 8 9 10 11 12 13 14 15" },
	{ yearMonth: "2029-06", tibetanYear: 2156, tibetanMonth: 4, days: "20 21 22 23 24 25 26 27 28 29 29 30 1/5 2 3 4 5 7 8 9 10 11 12 13 14 15 16 17 18 19" },
	{ yearMonth: "2029-11", tibetanYear: 2156, tibetanMonth: 9, days: "25 26 27 28 29 30 1/10 3 4 5 6 7 8 9 10 11 12 13 14 15 16 16 17 18 19 20 21 22 23 24" },
	{ yearMonth: "2029-12", tibetanYear: 2156, tibetanMonth: 10, days: "26 27 28 29 30 1/11 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26" },
	{ yearMonth: "2030-01", tibetanYear: 2156, tibetanMonth: 11, days: "27 28 29 1/11 2 3 4 5 6 7 8 9 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 25 26 27 28" },
	{ yearMonth: "2030-02", tibetanYear: 2156, tibetanMonth: 11, days: "29 30 1/12 2 3 4 5 6 7 8 9 10 11 12 12 13 14 15 16 17 19 20 21 22 23 24 25 26" },
	{ yearMonth: "2030-07", tibetanYear: 2157, tibetanMonth: 5, days: "1/5 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 18 19 20 21 22 23 24 25 25 26 27 28 29 30 1/6" },
];

/**
 * The Western days on which each month above shows a holy-day square.
 *
 * @remarks
 * The 26 months of 2026-12-20 were read with their cells, two AI models agreeing, and compared with
 * the app by Andreas with them.
 *
 * The first eight months' 57 squares were read differently. Claude read the squares from the eight
 * screenshots on 2026-12-16. Andreas Bothner then took each
 * one from the app: he read three in the app on 2026-12-16 (9 July 2024, 27 July 2024, 29 March
 * 2027), and on 2026-12-20 he photographed the day view of 55, every square but the last two of
 * those, each on its listed date with the month view's Tibetan day. Only the dates are held here.
 * The names the day views print were transcribed by an AI model and no person has compared them
 * with the app, so they stay in
 * `scripts/evidence/holy-day-agreement/drukpa-readings.json`. Andreas checked, when he took the day
 * views, that they and the three he read cover every square the eight month views show.
 */
// biome-ignore format: one month per line, as above.
export const DRUKPA_APP_SQUARES: readonly { readonly yearMonth: string; readonly days: string }[] = [
	{ yearMonth: "2001-02", days: "1 3 8 17 21 23 24" },
	{ yearMonth: "2006-05", days: "5 7 13 22 26 27" },
	{ yearMonth: "2023-04", days: "5 15 19 20 28 30" },
	{ yearMonth: "2024-02", days: "5 8 9 10 17 19 23 24" },
	{ yearMonth: "2024-05", days: "3 7 8 14 15 18 23 26" },
	{ yearMonth: "2024-06", days: "1 5 6 14 16 22 25" },
	{ yearMonth: "2024-07", days: "1 4 5 9 14 16 21 27 30" },
	{ yearMonth: "2024-08", days: "3 4 12 14 19 28" },
	{ yearMonth: "2024-09", days: "1 2 11 13 18 27" },
	{ yearMonth: "2024-10", days: "1 2 10 12 17 26 31" },
	{ yearMonth: "2024-11", days: "1 9 11 15 22 25 29 30" },
	{ yearMonth: "2024-12", days: "8 10 15 24 25 29 30" },
	{ yearMonth: "2025-02", days: "5 7 12 22 27 28" },
	{ yearMonth: "2025-06", days: "2 3 5 11 14 20 24 25" },
	{ yearMonth: "2025-11", days: "5 11 14 18 20 28 30" },
	{ yearMonth: "2026-02", days: "1 11 16 17 18 24 26" },
	{ yearMonth: "2026-05", days: "1 12 15 16 17 18 19 20 21 22 23 24 25 26 31" },
	{ yearMonth: "2026-07", days: "4 9 10 11 12 13 14 18 22 24 29" },
	{ yearMonth: "2026-12", days: "3 7 8 17 19 23 24 25" },
	{ yearMonth: "2027-01", days: "1 2 6 7 15 17 22" },
	{ yearMonth: "2027-03", days: "2 7 8 15 17 22 29" },
	{ yearMonth: "2027-04", days: "1 5 6 14 16 20" },
	{ yearMonth: "2027-05", days: "1 5 6 13 15 20 30" },
	{ yearMonth: "2027-06", days: "3 4 11 12 13 18 22 29" },
	{ yearMonth: "2027-11", days: "6 8 14 20 23 26 27" },
	{ yearMonth: "2028-05", days: "2 4 8 18 23 24 30 31" },
	{ yearMonth: "2028-11", days: "2 9 11 15 16 24 26" },
	{ yearMonth: "2028-12", days: "1 11 14 15 24 25 26 31" },
	{ yearMonth: "2029-06", days: "6 10 12 19 21 26 30" },
	{ yearMonth: "2029-11", days: "1 5 6 13 15 20 30" },
	{ yearMonth: "2029-12", days: "4 5 13 15 20 24 25 30" },
	{ yearMonth: "2030-01", days: "1 3 11 14 19 28" },
	{ yearMonth: "2030-02", days: "1 2 10 12 18 27" },
	{ yearMonth: "2030-07", days: "8 10 15 18 24 29 30" },
];

/**
 * The first day of each month the app marks with a plus sign, in the three doubled months checked.
 *
 * @remarks
 * Andreas Bothner read the first two in the app on 2026-12-16, in its Tibetan-calendar mode and day
 * view. The month views of 2026-12-20 show all three: the cell of each of these days reads `1/6+`,
 * `1/2+` and `1/11+`, and the heading of the next Western month carries the plus on the month
 * number. The month rows above leave the plus out. In each pair the plus is on the second of the
 * two months with one number. What it means to the app's makers is not known.
 */
export const DRUKPA_APP_PLUS_MONTHS: readonly { readonly iso: string; readonly month: number }[] = [
	{ iso: "2024-08-05", month: 6 },
	{ iso: "2027-04-07", month: 2 },
	{ iso: "2030-01-04", month: 11 },
];
