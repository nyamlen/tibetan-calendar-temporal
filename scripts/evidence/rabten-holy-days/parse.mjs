// The holy days, practice days and moons that one recorded month-view page of Rabten Choeling's calendar
// prints. The pages are those ../rabten-days/fetch.mjs saves. Shared by check-recording.mjs and
// compare.mjs, so the manifest vouches for exactly what is compared.
import { readFileSync } from "node:fs";
import { daysOf, pageFile } from "../rabten-days/parse.mjs";

export { FIRST_YEAR, LAST_YEAR, pageUrl, sha256 } from "../rabten-days/parse.mjs";

/**
 * The thirteen yearly days Rabten dates by the Tibetan calendar, and the date each is kept on. The
 * page prints a name on a Western day and states no rule, so each date here is the Tibetan date the
 * name falls on in most years.
 */
export const YEARLY = {
	Losar: { month: 1, day: 1 },
	"Chötrul Düchen": { month: 1, day: 15 },
	"Geshe Rabten Rinpoche — Parinirvana": { month: 1, day: 18 },
	"Saga Dawa Düchen": { month: 4, day: 15 },
	"Tsamling Chisang": { month: 5, day: 15 },
	"Chökhor Düchen": { month: 6, day: 4 },
	"Trijang Rinpoche — Parinirvana": { month: 9, day: 12 },
	"Lhabab Düchen": { month: 9, day: 22 },
	"Ling Rinpoche — Parinirvana": { month: 10, day: 21 },
	"Gaden Ngamchö": { month: 10, day: 25 },
	"Sangpo Chu Tsom": { month: 11, day: 6 },
	"Chökyi Gyaltsen — Parinirvana": { month: 11, day: 19 },
	Gutor: { month: 12, day: 29 },
};

// Days the Tibetan calendar does not date. Listed so that a name nobody has seen is refused, not dropped.
const NOT_TIBETAN = new Set([
	"All Saints",
	"Birthday of Gonsar Tulku Rinpoche",
	"Birthday of H.H. the Dalai Lama",
	"Birthday of Trijang Choktrul Rinpoche",
	"Birthday of Yangsi Rinpoche",
	"Chinese New Year",
	"Christmas",
	"Dragon Boat Festival",
	"Easter Sunday",
	"Epiphany",
	"Good Friday",
	"Mid-Autumn Festival",
	"New Year",
	"Pentecost",
]);

// An eclipse replaces the moon's own mark.
const MOONS = {
	"Full moon": "full moon",
	"Lunar eclipse": "full moon",
	"New moon": "new moon",
	"Solar eclipse": "new moon",
	"Eighth day": "eighth day",
};

const DAY = /d=(\d{4}-\d{2}-\d{2})" aria-label="[^"]*"[^>]*>([\s\S]*?)<\/a>/g;

/** Every mark of a year's page, in page order, as `{ iso, mark }`. */
export function marksOf(dir, year) {
	const dayCount = daysOf(dir, year).length;
	const html = readFileSync(pageFile(dir, year), "utf8");
	const marks = [];
	let seen = 0;
	for (const [, iso, body] of html.matchAll(DAY)) {
		seen++;
		for (const [, names] of body.matchAll(/class="calMlObs">([^<]*)</g)) {
			for (const name of names.split(" · ")) {
				if (Object.hasOwn(YEARLY, name)) marks.push({ iso, mark: name });
				else if (!NOT_TIBETAN.has(name)) throw new Error(`${iso}: unknown name "${name}"`);
			}
		}
		for (const [, title] of body.matchAll(/class="calMoonDot[^"]*" title="([^"]*)"/g)) {
			if (!Object.hasOwn(MOONS, title)) throw new Error(`${iso}: unknown moon "${title}"`);
			marks.push({ iso, mark: MOONS[title] });
		}
		if (body.includes("calTag is-tsog")) marks.push({ iso, mark: "Guru Puja" });
	}
	if (seen !== dayCount)
		throw new Error(`the page for ${year}: ${seen} days read, not ${dayCount}`);
	return marks;
}
