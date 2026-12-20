// The table's columns, and which of each calendar's labels may belong to which column.
//
// A label alone does not decide the column (Steinert's "Tsog" is on days 10 and 25), and a printed day
// number alone does not either (Steinert puts day 8's practices on a day it numbers 7 when 8 is
// skipped). So a mark is assigned to the one column, among those its label may belong to, whose date
// the engine puts within one day of the mark: see assignColumn in compare.mjs. Every label a calendar
// prints is either here or in IGNORED with its reason, and an unknown label stops the run, so a
// renamed holy day cannot silently drop out of the table.

export const COLUMNS = {
	losar: { month: 1, day: 1, name: "Losar" },
	chotrul: { month: 1, day: 15, name: "Chötrul Düchen" },
	sagaDawa: { month: 4, day: 15, name: "Saga Dawa Düchen" },
	chokhor: { month: 6, day: 4, name: "Chökhor Düchen" },
	lhabab: { month: 9, day: 22, name: "Lhabab Düchen" },
	tsongkhapa: { month: 10, day: 25, name: "Je Tsongkhapa's day" },
	d8: { day: 8, name: "8" },
	d10: { day: 10, name: "10" },
	d15: { day: 15, name: "15" },
	d25: { day: 25, name: "25" },
	d29: { day: 29, name: "29" },
	d30: { day: 30, name: "30" },
};
export const YEARLY_COLUMNS = Object.keys(COLUMNS).filter((c) => COLUMNS[c].month !== undefined);
export const MONTHLY_COLUMNS = Object.keys(COLUMNS).filter((c) => COLUMNS[c].month === undefined);

// Verbatim label -> the columns it may belong to.
export const LABELS = {
	fpmt: {
		"Losar, Tibetan New Year": ["losar"],
		"Losar Tibetan New Year": ["losar"],
		"Losar: Tibetan New Year": ["losar"],
		"Day of Miracles": ["chotrul"],
		"Lord Buddha's birth, enlightenment and parinirvana": ["sagaDawa"],
		"Lord Buddha's birth, Enlightenment and parinirvana": ["sagaDawa"],
		"Lord Buddha's first teaching": ["chokhor"],
		"Lord Buddha's Descent from God Realm of 33": ["lhabab"],
		"Lord Buddha's descent from God Realm of Thirty Three": ["lhabab"],
		"Lama Tsong Khapa": ["tsongkhapa"],
		"Tara puja": ["d8"],
		Tsog: ["d10", "d25"],
		"Protector puja": ["d29"],
		// FPMT prints the moons as an icon, not a label; fpmtCalendar turns the icon into these two.
		"full moon icon": ["d15"],
		"new moon icon": ["d30"],
	},
	steinert: {
		"Tibetan New Year": ["losar"],
		"Day of Miracles": ["chotrul"],
		"Buddha's Birth, Enlightenment and Paranirvana": ["sagaDawa"],
		"Buddha's first teaching": ["chokhor"],
		"Buddha's descent from Tushita": ["lhabab"],
		"Je Tsongkhapa Day": ["tsongkhapa"],
		Tara: ["d8"],
		Tsog: ["d10", "d25"],
		"Tsog (Special Heruka Tsog)": ["d10", "d25"],
		"Tsog (Special Vajayogini Tsog)": ["d10", "d25"],
		"Full Moon": ["d15"],
		"Protector Puja": ["d29"],
		"New Moon": ["d30"],
	},
	lotsawa: {
		Losar: ["losar"],
		"Medicine Buddha & Tara Day": ["d8"],
		"Guru Rinpoche Day": ["d10"],
		"Amitabha Buddha Day": ["d15"],
		"Full Moon": ["d15"],
		"Dakini Day": ["d25"],
		"Dharmapala Day": ["d29"],
		"Shakyamuni Buddha Day": ["d30"],
		"New Moon": ["d30"],
	},
	rabten: {
		Losar: ["losar"],
		"Chötrul Düchen": ["chotrul"],
		"Saga Dawa Düchen": ["sagaDawa"],
		"Chökhor Düchen": ["chokhor"],
		"Lhabab Düchen": ["lhabab"],
		"Gaden Ngamchö": ["tsongkhapa"],
		"eighth day": ["d8"],
		"Guru Puja": ["d10", "d25"],
		"full moon": ["d15"],
		"new moon": ["d30"],
	},
};

const FPMT_ANNIVERSARY = "a teacher's anniversary or birthday, which no other calendar here prints";
const FPMT_SAME_COLUMN = "on days whose columns another label of FPMT's already gives";
export const IGNORED = {
	fpmt: {
		"Fire puja": "a practice with no column",
		"Naga puja": "a practice with no column",
		Sojong:
			"held by test/validation/fpmt-observances.test.ts; its days are 15 and 30, given by the moons",
		Precepts: FPMT_SAME_COLUMN,
		"Medicine Buddha": `on days 8 and 15; ${FPMT_SAME_COLUMN} (Tara puja, the full moon)`,
		"Guru Rinpoche": "5/10; Steinert's Guru Rinpoche day is 5/15, so no two calendars share it",
		"Karma Rishi": "a practice with no column",
		"Solar eclipse": "an eclipse; the moon icon gives the column",
		"Solar Eclipse": "an eclipse; the moon icon gives the column",
		"Lunar eclipse": "an eclipse; the moon icon gives the column",
		"Lunar Eclipse": "an eclipse; the moon icon gives the column",
		"Sixteenth Karmapa": FPMT_ANNIVERSARY,
		Milarepa: FPMT_ANNIVERSARY,
		Gampopa: FPMT_ANNIVERSARY,
		"Lama Thubten Yeshe": FPMT_ANNIVERSARY,
		"Lama Zopa Rinpoche": FPMT_ANNIVERSARY,
		"Lama Zopa Rinpoche's birthday": FPMT_ANNIVERSARY,
		"Sakya Pandita": FPMT_ANNIVERSARY,
		"Dudjom Rinpoche": FPMT_ANNIVERSARY,
		"Sakya Trichen's 78th birthday": "a Western-date birthday",
		"Sakya Trichen's 79th birthday": "a Western-date birthday",
		"His Holiness the Sajkya Trichen's 80th birthday": "a Western-date birthday",
		"His Holiness Sakya Trichen's 77th birthday": "a Western-date birthday",
		"His Holiness Sakya Trichen's 81st birthday": "a Western-date birthday",
		"His Holiness the Dalai Lama's 87th birthday": "a Western-date birthday",
		"His Holiness the Dalai Lama's 88th birthday": "a Western-date birthday",
		"His Holiness the Dalai Lama's 89th birthday": "a Western-date birthday",
		"His Holiness the Dalai Lama's 90th birthday": "a Western-date birthday",
		"His Holiness the Dalai Lama's 91st birthday": "a Western-date birthday",
	},
	steinert: {
		"Medicine Buddha": "on days 8 and 15, whose columns Tara and Full Moon give",
		Precepts: "on many days, among them the columns' days, which other labels give",
		"Dalai Lama Birthday": "a Western-date birthday",
		"Guru Rinpoche Universal Prayer Day":
			"5/15; FPMT's Guru Rinpoche day is 5/10, so no two calendars share it",
	},
	lotsawa: {},
	// Rabten's other yearly days are already filtered by parse.mjs's YEARLY list: the ones below are
	// those of its thirteen that no other calendar here prints.
	rabten: {
		"Geshe Rabten Rinpoche — Parinirvana": "a teacher's anniversary",
		"Tsamling Chisang": "5/15; printed by no other calendar here",
		"Trijang Rinpoche — Parinirvana": "a teacher's anniversary",
		"Ling Rinpoche — Parinirvana": "a teacher's anniversary",
		"Sangpo Chu Tsom": "11/6; printed by no other calendar here",
		"Chökyi Gyaltsen — Parinirvana": "a teacher's anniversary",
		Gutor: "12/29; printed by no other calendar here",
	},
};
