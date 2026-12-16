/**
 * The public data shapes: {@link TibetanDate}, its unresolved counterpart
 * {@link TibetanDateFields}, and {@link SkippedDayError}.
 *
 * @remarks
 * ## How this shape is organised
 *
 * Two axes, and the distinction between them is load-bearing:
 *
 * - **Date components are flat**, because `Temporal.PlainDate` is flat — `.year`, `.month`,
 *   `.day`, `.monthCode`. This package is Temporal-native, and a consumer moving between a
 *   `TibetanDate` and a `Temporal.PlainDate` should not have to learn a second access
 *   pattern.
 * - **Naming systems are grouped under a `*Name` field** — `weekdayName` on the date,
 *   `yearName` on a {@link TibetanMonth}. Names a date can regenerate from its own fields are
 *   lookups instead: `yearNameFor`, `rabjungFor`, and `monthNamesFor`, which returns every
 *   month-naming system at once and so could not be one `monthName` field without choosing a system.
 *
 * `month` is therefore a number, as `Temporal.PlainDate.month` is: `date.month === 11` and
 * `` `${date.month}` `` behave as a Temporal user expects.
 *
 * @packageDocumentation
 */

import {
	assertSafeYear,
	describe,
	rangeError,
	type TibetanCalendarErrorCode,
	thrownDetail,
} from "./errors.js";
// A value-import cycle: `format.ts` imports this file back. It is safe only while every reference
// across it sits inside a function body; a module-level use of either side's exports would hit a
// TDZ `ReferenceError` whose appearance depends on which barrel loads first. It stays because `SkippedDayError`'s
// message formats the requested date the one way the package formats dates.
import { formatTibetanDate } from "./format.js";
import { temporalKindOf, temporalTypeNameOf } from "./temporal-kind.js";

// Grouping everything instead — `year.number`, `month.code`, `day.isLeap` — was considered and
// rejected. It is more uniform, but it makes `month` an object where `Temporal.PlainDate.month`
// is a number, which fails silently: `date.month === 11` is quietly `false` and
// `${date.month}` renders `[object Object]`.

/**
 * The five elements of the 60-year cycle, in the order of Janson's ten-year cycle table (§4).
 *
 * @remarks
 * Each element occupies two consecutive years of the ten-year cycle, one male and one female.
 *
 * These are **not** simply the Chinese celestial stems renamed. The Chinese cycle names years by
 * ten stems (*jiǎ*, *yǐ*, *bǐng*, …), each of which merely associates with an element and a
 * gender; Janson notes that "in the Tibetan calendar, the element and gender are used to name
 * the year; the Chinese celestial stems are usually not used". The values also differ in
 * rendering: the Chinese *wǔxíng* 金 is conventionally *metal*, where the Tibetan
 * (*lcags* ལྕགས) is **iron**. Hence `Tibetan`, not `Chinese`, in the name.
 */
export type TibetanElement = "wood" | "fire" | "earth" | "iron" | "water";

// The `Tibetan` prefix is for consistency with the rest of the package rather than to claim a
// distinct cycle.
/**
 * The twelve animals of the 60-year cycle, in the order of Janson's twelve-year cycle table (§4).
 *
 * @remarks
 * Unlike {@link TibetanElement}, this cycle *is* one-to-one with the Chinese one — same twelve
 * animals, same order, same phase; Janson calls it "the well-known cycle of animals found in the
 * Chinese and many other Asian calendars".
 *
 * The English renderings are Janson's, following Henning. Common variants are Mouse/Rat,
 * Bird/Rooster and Sheep/Goat.
 *
 * These are the *year* animals, which Phugpa and Tsurphu share. The traditions differ about
 * animal names for **months** — Phugpa sets month 11 = Tiger, Tsurphu month 1 = Tiger. The month's
 * animal is computed by `monthAttributesFor`, from the `./astrology` entry point, for a config
 * carrying `naming.monthAnimals` (`PHUGPA_A2_ROUNDED` and `PHUGPA_A2_EXACT`); under a config without one, such
 * as `BHUTAN_A2_ROUNDED` and `BHUTAN_A2_EXACT`, it throws `TCT_ATTRIBUTE_NOT_SOURCED`.
 */
export type TibetanAnimal =
	| "mouse"
	| "ox"
	| "tiger"
	| "rabbit"
	| "dragon"
	| "snake"
	| "horse"
	| "sheep"
	| "monkey"
	| "bird"
	| "dog"
	| "pig";

/** The alternating gender of the 60-year cycle — Chinese *yin* and *yang*. */
export type TibetanGender = "male" | "female";

// The two numbering fields are grouped rather than flattened to `rabjungCycle` / `rabjungYear`
// because they are only meaningful together — unlike `year` and `yearStartsIn`, each of which
// stands alone.
/**
 * A year's place in the rabjung (*rab byung*), the Indian cycle of sixty years that Tibet numbers,
 * with the year's own name. It is a **numbering**, and it is not the Chinese element–animal cycle.
 *
 * @remarks
 * `cycle` and `year` are the numbering. Janson §4 is explicit: the Indian cycles are numbered, so
 * cycle plus position identifies a year unambiguously, whereas "the Chinese cycles are not numbered
 * in the Tibetan calendar" and are used only as names. That is the distinction that keeps this
 * separate from {@link TibetanYearName}. The cycles assign a year **different positions** — 2026 CE
 * is year 40 of the Indian cycle but year 43 of the Chinese one (the sixty-year table in Janson's
 * appendix) — so indexing one cycle's name table with the other's number is wrong for every year,
 * and wrong quietly.
 *
 * The position carries three names. `tibetanName` is the Tibetan tradition's, and `englishName` is
 * its English: **show `englishName` as the year's meaning.** `samvatsaraNames` holds the cycle's
 * Sanskrit name, as the two receptions of one list carry it: the Indic list, and the Sanskrit
 * written in Tibet. The two name different things at positions 16, 17, 18, 20 and 34, and
 * `sanskritNamesDiffer` says where. `samvatsaraNames.indic.englishName` glosses the Indic word only,
 * so it may differ from `englishName` at any position (at 34 it is "belonging to night, nocturnal"
 * beside "All-possessing"); show it beside the Sanskrit, never as the year's meaning. All sixty
 * positions, with the evidence for each, are in
 * [`docs/names/rabjung.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md).
 *
 * The result is frozen, and so is every name in it.
 *
 * @see {@link TibetanYearName} for the element–animal name, which is what practitioners
 * normally use.
 */
export interface Rabjung {
	/**
	 * Which rabjung cycle, counting the cycle beginning in 1027 CE as 1.
	 *
	 * @remarks
	 * Cycle 17 runs 1987–2046. Computed as `⌈(Y − 1026) / 60⌉` where `Y` is
	 * {@link TibetanDate.yearStartsIn}.
	 */
	readonly cycle: number;

	/**
	 * The year's place within its cycle, 1–60, where 1 is *rab byung* (Prabhava) itself.
	 *
	 * @remarks
	 * Computed as `(Y − 1026) amod 60`. Do not assume this indexes the element–animal name — it
	 * does not, and the offset is three.
	 */
	readonly year: number;

	/**
	 * The English of the Tibetan name: what to show as the year's meaning.
	 *
	 * @remarks
	 * **Authored**: no source publishes English for these sixty that may be reproduced here. What is
	 * checked is that the word glossed is the right one, a Tibetan dictionary headword whose entry
	 * names this year, as [`docs/names/rabjung.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md) describes.
	 */
	readonly englishName: string;

	/** The Tibetan tradition's name at this position. */
	readonly tibetanName: TibetanName;

	/** The cycle's Sanskrit name at this position, as the Indic list and as Tibet wrote it. */
	readonly samvatsaraNames: SamvatsaraNames;
}

/**
 * The Sanskrit name of a rabjung position, as two copies of the one sixty-year list carry it:
 * the one used in India and the one written in Tibet.
 *
 * @remarks
 * The Tibetan names translate a Sanskrit list, and two copies of that list survive: the Indic one,
 * and the one written in Tibet in Tibetan letters. At five positions, 16, 17, 18, 20 and 34, they
 * carry different names, and {@link SamvatsaraNames.sanskritNamesDiffer} is `true` there.
 *
 * Neither entry is the Tibetan name's meaning; that is {@link Rabjung.englishName}.
 */
export interface SamvatsaraNames {
	/**
	 * The name in the Indic list, with an English gloss of that word.
	 *
	 * @remarks
	 * `englishName` is Monier-Williams' wording, verbatim, at every position but two: at 31 and 57
	 * it is **composed** from his entries for the word's parts, since he glosses no entry for the
	 * whole. It glosses the Indic word, so it can differ from {@link Rabjung.englishName} at any
	 * position, and at 34 the two have nothing in common.
	 *
	 * At 20 and 50 the Indic list prints two readings, अव्यय/व्यय and नल/अनल. One ships: at 20,
	 * Vyaya व्यय, the reading Monier-Williams gives as this year; at 50, Anala अनल, fire, which the
	 * Tibetan *me* translates.
	 */
	readonly indic: { readonly englishName: string; readonly sanskritName: SanskritName };

	/**
	 * The name as the list written in Tibet carries it: Sanskrit in Tibetan letters.
	 *
	 * @remarks
	 * `sanskritInTibetanScript` is **Sanskrit written in Tibetan script, not a Tibetan word**, as
	 * Csoma de Kőrös prints it. No Latin form ships, because none can be derived correctly: the
	 * script does not distinguish *b* from *v*, long vowels from short, or *ṛ*, and drops voicing.
	 */
	readonly asWrittenInTibet: { readonly sanskritInTibetanScript: string };

	/**
	 * Whether the two copies of the list carry different names: `true` at positions 16, 17, 18, 20 and 34.
	 *
	 * @remarks
	 * It compares names, not glosses. Where the names agree, the Tibetan can still translate a
	 * reading the Indic list did not take, as at 29 and 52.
	 */
	readonly sanskritNamesDiffer: boolean;
}

/**
 * The name of a Tibetan year in the Chinese 60-year cycle: element, gender and animal.
 *
 * @remarks
 * This is what practitioners actually recognise — "Fire–Horse" — and is a **name**, not a
 * numbering. It is the culturally correct label for historical dates, where
 * {@link TibetanDate.year}'s royal-era numbering is a modern back-projection.
 *
 * The gender is often omitted in speech, "Fire–Horse" being used for "Fire–male–Horse".
 */
export interface TibetanYearName {
	/** One of the five elements. Computed as `⌈z / 2⌉` where `z = (Y − 3) amod 10`. */
	readonly element: TibetanElement;

	/** One of the twelve animals. Computed as `(Y − 3) amod 12`. */
	readonly animal: TibetanAnimal;

	// Storing the gender, though the animal determines it: recomputing it at every call site is worse
	// than one derived field.
	/**
	 * The year's gender.
	 *
	 * @remarks
	 * Redundant, and deliberately so. Janson notes the gender is the year modulo 2 and is
	 * therefore already determined by the animal — every Horse year is male, every Sheep year
	 * female. It is stored anyway because almanacs print it as part of the name: this interface
	 * models a name as printed, not a minimal encoding.
	 */
	readonly gender: TibetanGender;

	/** The element's Tibetan name — ཤིང *shing* for wood, མེ *me* for fire, and so on. */
	readonly elementName: TibetanName;

	/** The gender's Tibetan name — ཕོ *pho* for male, མོ *mo* for female. */
	readonly genderName: TibetanName;

	/** The animal's Tibetan name — རྟ *rta* for horse, སྟག *stag* for tiger, and so on. */
	readonly animalName: TibetanName;
}

// Why a brand rather than a runtime check alone: the deciding argument is **reversibility, not
// safety**. Widening a parameter later is non-breaking; narrowing one is not. Branded-now to
// plain-`number`-later stays available forever, and the reverse never does — which is why this
// lands before 1.0.0 rather than after. Types erase and the brand does not survive `JSON.parse`,
// `structuredClone` or a database read; neither limit changes the direction.
/**
 * A Tibetan weekday number, 0 = Saturday through 6 = Friday — **branded**, so an ISO
 * `dayOfWeek` cannot be passed where one belongs.
 *
 * @remarks
 * A `number` at runtime; the brand exists only at compile time and erases completely.
 *
 * ## What it prevents
 *
 * The two numberings differ, and both are on {@link TibetanDate}:
 * {@link TibetanDate.dayOfWeek} is ISO, 1 = Monday through 7 = Sunday, and
 * {@link TibetanDate.tibetanWeekday} is Tibetan, 0 = Saturday. Without the brand,
 * `weekdayNameFor(date.dayOfWeek)` would compile and return **the wrong name on six days of
 * seven**; on the seventh, ISO Sunday, it throws. With it, that is a compile error, and the two
 * legitimate sources flow through untouched.
 *
 * ## Limits
 *
 * Types erase, so a JavaScript consumer keeps the slip. And the brand does not survive
 * `JSON.parse`, `structuredClone` or a database read — which is why {@link asTibetanWeekday}
 * exists and **validates** rather than being a bare cast.
 */
export type TibetanWeekday = number & { readonly __tibetanWeekday: unique symbol };

/**
 * Checks that `value` is a Tibetan weekday number and brands it.
 *
 * @remarks
 * The way back in from a number this package did not produce: a parsed JSON payload, a form
 * field, a database column. It validates rather than asserting, because the values that reach it
 * are precisely the ones no compiler has seen.
 *
 * `asTibetanWeekday(7)` throws `TCT_FIELD_OUT_OF_RANGE`, and so does any other value that is not
 * an integer 0–6 — a non-integer, `NaN`, and a value that is not a number at all (`"3"`, `null`).
 *
 * @throws RangeError with code `TCT_FIELD_OUT_OF_RANGE` if `value` is not an integer 0–6.
 *
 * @example
 * ```ts
 * weekdayNameFor(asTibetanWeekday(Number(fromJson.weekday))).wylie;
 * ```
 */
export function asTibetanWeekday(value: number): TibetanWeekday {
	assertTibetanWeekday("asTibetanWeekday", value);
	return value;
}

/**
 * Refuses a value that is not a Tibetan weekday number, an integer 0–6.
 *
 * @param subject - The export, which opens the message.
 * @throws RangeError with code `TCT_FIELD_OUT_OF_RANGE`.
 */
export function assertTibetanWeekday(
	subject: string,
	value: unknown,
): asserts value is TibetanWeekday {
	if (!Number.isInteger(value) || (value as number) < 0 || (value as number) > 6) {
		throw rangeError(
			"TCT_FIELD_OUT_OF_RANGE",
			`${subject}: expected an integer 0-6, received ${describe(value)}. This is the Tibetan ` +
				"numbering — 0 is Saturday — not the ISO dayOfWeek, which runs 1-7 from Monday",
		);
	}
}

// Name objects are shared rather than copied: a `TibetanDate` holds a pointer, so building a year
// of dates costs pointer fields rather than thousands of strings — and freezing is what keeps that
// sharing safe.
/**
 * A Sanskrit name: IAST with full diacritics, and the same word in Devanāgarī.
 *
 * @remarks
 * Carried by the lunar mansion, Indian-month and six-season names of `monthNamesFor`, and by the
 * lunar mansions and elemental yogas of the `./astrology` entry point, and by the Indic name in a
 * {@link Rabjung}'s `samvatsaraNames`. A `TibetanDate` holds none.
 *
 * An object carrying both keys them `tibetanName` beside `sanskritName`, rather than calling either
 * one `name`. Instances are **shared and frozen**.
 */
export interface SanskritName {
	/** The word in Latin letters with all its accents (IAST). */
	readonly iast: string;

	/**
	 * Devanāgarī.
	 *
	 * @remarks
	 * Derived from the other field by the verification scripts, never typed by hand, so the two
	 * fields always spell the same word. Usually transliterated from the IAST; for a rabjung name the
	 * IAST is derived from this instead. Where Monier-Williams heads the word with a different
	 * orthography — *saṃpanna* संपन्न against his सम्पन्न — this follows the IAST, so a lookup
	 * in his dictionary needs the other spelling.
	 */
	readonly devanagari: string;
}

// This package ships no translations into other languages because authoring them would mean
// writing content in languages nobody here reads. English is the one exception, and only where a
// name has no English identity elsewhere, as the rabjung positions do not.
/**
 * A name in Tibetan, in three renderings: script, Wylie and phonetics.
 *
 * @remarks
 * Carried by every Tibetan name this package ships, including the weekday name on each
 * {@link TibetanDate}. {@link SanskritName} is its counterpart, and an object carrying both keys
 * them `tibetanName` beside `sanskritName`.
 *
 * **There is deliberately no English field.** For an element or an animal the English identity is
 * already carried by the sibling union — `TibetanYearName.element` *is* `"fire"` — so a gloss here
 * would duplicate it. Those unions are the i18n contract: they are stable lowercase identifiers, and
 * a consumer's message catalogue keys off them to produce French, Russian or anything else. This
 * package ships no translations. A rabjung position is a bare integer 1–60 with no sibling union to
 * carry an English identity, so its English sits beside this name, as {@link Rabjung.englishName},
 * marked as authored.
 *
 * Every shipped value is checked against sources by a verification script, and the evidence for
 * each family is in `docs/names/`. For the weekday, element, gender and animal vocabulary, two
 * independent EWTS implementations must agree on the script, it must read back as the same Wylie,
 * and English Wiktionary must have an entry at exactly that title; the phonetic comes from THL's
 * own converter — see [`docs/names/vocabulary.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/vocabulary.md).
 * The sixty rabjung Tibetan names rest on Janson's Wylie, Csoma de Kőrös' grammar and the two
 * EWTS converters, and their phonetics on THL's converter, checked by `verify:rabjung-names` —
 * see [`docs/names/rabjung.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md) and
 * [`docs/names/rabjung-sourcing.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung-sourcing.md).
 *
 * Instances are **shared and frozen**.
 */
export interface TibetanName {
	/** Tibetan script. First, because it is the name; the other two are ways of reaching it. */
	readonly tibetan: string;

	/**
	 * The spelling in Latin letters (Extended Wylie transliteration), and the **key** rather than a convenience.
	 *
	 * @remarks
	 * ASCII, one spelling to one string, and the form Janson prints. Phonetics collide — མཆུ *mchu*
	 * (a month name) and ཆུ *chu* (water) both render *chu* — so lookups, logs and tests key on this.
	 */
	readonly wylie: string;

	/**
	 * THL Simplified Phonetic Transcription (Germano & Tournadre, 2003), from THL's own converter.
	 *
	 * @remarks
	 * A published standard rather than a house style, which is what makes the column verifiable.
	 * Multi-syllable names are THL's word-separated output: a two-syllable name is one word (*penpa*), a
	 * longer one is split into words (*saga dawa düchen*). A few shipped values are recorded
	 * corrections of THL's output, and the sourcing records in `docs/names/` name them.
	 * Not an identifier: see {@link TibetanName.wylie}.
	 */
	readonly phonetic: string;
}

/** One of the seven "planets" a weekday is named for. */
export type TibetanPlanet = "saturn" | "sun" | "moon" | "mars" | "mercury" | "jupiter" | "venus";

/**
 * The element a weekday carries — **not** one of the five year elements.
 *
 * @remarks
 * A genuinely different set. The years cycle through wood, fire, earth, iron and water; the
 * weekdays take earth, fire, water and **wind**, which is not a year element at all. Janson gives
 * the weekday elements as the last column of his day-of-week table and the year elements in a
 * separate one. {@link TibetanElement} cannot represent `wind`.
 */
export type TibetanWeekdayElement = "earth" | "fire" | "water" | "wind";

/**
 * The Tibetan name of a weekday: the three renderings, plus the weekday's planet and element.
 *
 * @remarks
 * In Tibet the name of the day essentially *is* the planet's name. Under Bhutan, where
 * `TraditionNaming.weekdayOffset` shifts the weekday, the name, `planet` and `element` all move
 * together: a Bhutanese Saturday is *nyi ma*, `sun`, `fire`. That the element moves is an
 * inference no source states, which is why `elementalYogaFor`, from the `./astrology` entry
 * point, throws `TCT_ATTRIBUTE_NOT_SOURCED` under such a tradition.
 * The element is the day's astrological attribute, which combines with the lunar mansion's own
 * element in the almanac's elemental yoga.
 */
export interface TibetanWeekdayName extends TibetanName {
	/** The planet of the weekday, shifted with the name by `weekdayOffset`. */
	readonly planet: TibetanPlanet;

	/** The day's astrological element. See {@link TibetanWeekdayElement} — `wind` is possible. */
	readonly element: TibetanWeekdayElement;
}

/**
 * A single day in the Tibetan calendar, as produced by `isoToTibetan`.
 *
 * @remarks
 * Every instance describes a **real calendar day**. Skipped dates — numbers that no calendar
 * day carries — can never be represented here; that is why there is no `isSkippedDay` field.
 * See {@link SkippedDayError}.
 *
 * A returned date is frozen, so assigning to one of its fields throws in strict mode.
 *
 * Do not format this by hand as `` `${year}-${month}-${day}` ``. That produces a well-formed
 * ISO-looking string which is not an ISO date, and which silently loses leap-month and
 * doubled-day information. Use the package's formatting function.
 *
 * **Year-level naming is deliberately not here.** The element–animal name and the rabjung position
 * are properties of the *year*, so on a date they would be one value repeated for every day of a
 * year of 354, 355, 383, 384 or 385 days — together about half of a serialised year. Both are closed
 * forms over {@link TibetanDate.year} alone: use `yearNameFor(date.year)` and
 * `rabjungFor(date.year)`, neither of which takes a config or evaluates the calendar.
 * {@link TibetanMonth.yearName} keeps one-hop access on the `monthsFor` → `datesFor` path.
 *
 * {@link TibetanDate.weekdayName} stays because it is the one name a date cannot regenerate from
 * itself: `weekdayNameFor` needs the `TraditionConfig` — Bhutan names its weekdays one planet ahead
 * of Tibet — and a serialised date carries none.
 */
export interface TibetanDate {
	/**
	 * The year in the royal-era numbering, counting from the 127 BC epoch.
	 *
	 * @remarks
	 * This is the number Tibetan almanacs print — 2153, not 2026. It is **not** Janson's *Y*;
	 * see {@link TibetanDate.yearStartsIn} for that, and do not "correct" this field to match
	 * the paper. The relationship is `year = yearStartsIn + 127`, applied only at the public
	 * boundary; everything under `computation/` works in *Y*.
	 *
	 * For historical dates this is a modern label applied backwards. Janson dates the royal-era
	 * count to the second half of the twentieth century and records that epochs of 255 and 1027
	 * have also been used. It is not wrong, but it asserts a numbering that was not in use at the
	 * time — `yearNameFor(year)` gives the element–animal name, which is the culturally correct
	 * label for such dates.
	 */
	readonly year: number;

	/**
	 * The Gregorian year in which this Tibetan year begins, in the present era (Janson's *Y*).
	 *
	 * @remarks
	 * Exposed for cross-referencing the paper and other implementations, which are uniformly
	 * written in terms of *Y*. It differs from `isoDate.year` for the dates from 1 January to the
	 * day before Losar.
	 *
	 * For Tibetan 2077–2227 (CE 1950–2100), Phugpa Losar falls between 4 February and 7 March and
	 * Bhutanese Losar between 2 February and 5 March. The calendar drifts against the Gregorian
	 * year, so far from the present Losar can fall in any month. Before about CE 720 it can fall in
	 * December of the previous Gregorian year, and `yearStartsIn` is then that year plus one: the
	 * last Phugpa Losar in December is 31 December CE 718, in Tibetan 846.
	 */
	readonly yearStartsIn: number;

	/**
	 * Month number, 1–12.
	 *
	 * @remarks
	 * A leap month **shares its number with an adjacent month**, so in a leap year two months carry
	 * one number. The number alone is therefore not a unique key within a year; pair it with
	 * {@link TibetanDate.isLeapMonth}, or use {@link TibetanDate.monthCode}.
	 *
	 * Which of the pair is the leap month is the tradition's to say — first under Phugpa, second
	 * under the Bhutanese version. Do not assume an order here.
	 */
	readonly month: number;

	/**
	 * The month as a Temporal-style code: `"M01"` through `"M12"`, with an `L` suffix for a leap
	 * month, e.g. `"M01L"`.
	 *
	 * @remarks
	 * Unlike {@link TibetanDate.month} this is unique within a year, which makes it the safe key
	 * for grouping or sorting.
	 */
	readonly monthCode: string;

	/** Whether this is the leap month of the two sharing this number — not necessarily the first. */
	readonly isLeapMonth: boolean;

	/**
	 * Day number within the month, 1–30.
	 *
	 * @remarks
	 * Numbered by the lunar day current at the calendar day's start, so the sequence is not
	 * always contiguous: a number may be skipped, or carried by two consecutive calendar days.
	 */
	readonly day: number;

	/**
	 * Whether this day's number is shared with an adjacent calendar day.
	 *
	 * @remarks
	 * `true` on **both** days of the pair. To distinguish them, use
	 * {@link TibetanDate.isLeapDay} or the differing {@link TibetanDate.dayOfWeek}.
	 */
	readonly isDoubledDay: boolean;

	/**
	 * Whether this is the **first** day of a doubled pair — the one almanacs mark "Extra".
	 *
	 * @remarks
	 * Always `false` when {@link TibetanDate.isDoubledDay} is `false`. Two booleans are needed
	 * rather than one because a consumer must be able to answer both "is this number shared" and
	 * "which of the two is this", and no single flag says both.
	 *
	 * Which of the two an observance falls on is a **convention, and the sources differ**. FPMT's
	 * dharma-dates guidance says such days are "usually celebrated on the second day, but may be
	 * celebrated on the first day if it is more convenient". Janson §11, holidays, following Berzin,
	 * gives the opposite rule — the first, this leap day — while noting he has not checked it
	 * against published calendars. Neither is derivable from the arithmetic, so this package makes
	 * it a caller's choice rather than picking one.
	 *
	 * The Tibetan New Year is **not** an exception to this. Janson's Losar remark concerns leap
	 * *months* — Losar is the first day of the year even when that year opens with a leap month 1,
	 * where other observances are usually not kept in a leap month at all. That is a separate axis
	 * from which half of a doubled day an observance falls on, and conflating the two is easy.
	 */
	readonly isLeapDay: boolean;

	/**
	 * Whether the true full moon falls in this calendar day.
	 *
	 * @remarks
	 * Janson §6 defines the full moon as the instant ending lunar day 15, so the calendar day
	 * carrying it is `⌊true_date(15, n)⌋` — the same expression that labels every other day. Do
	 * **not** substitute `day === 15`: that is right only when 15 is not skipped, and wrong
	 * precisely in the months where it is.
	 *
	 * When 15 is skipped, lunar days 14 and 15 both end in one calendar day, which by the labelling
	 * rule takes the earlier name. The full moon is then carried by the day numbered **14**.
	 *
	 * Janson notes the true elongation differs from the astronomical value by about 2°, roughly
	 * four hours, so this usually — but not always — agrees with the astronomical full moon.
	 */
	readonly isFullMoon: boolean;

	/**
	 * Whether the true new moon falls in this calendar day.
	 *
	 * @remarks
	 * The counterpart of {@link TibetanDate.isFullMoon}: the new moon is the instant ending lunar
	 * day 30, which is also where the lunar month ends. The same caveats apply — `day === 30` is
	 * wrong when 30 is skipped, and when 30 is doubled the new moon falls in the **second** of the
	 * pair, not the leap day.
	 */
	readonly isNewMoon: boolean;

	/**
	 * The corresponding Western calendar day.
	 *
	 * @remarks
	 * Proleptic Gregorian, because that is what `Temporal.PlainDate` is. The civil Gregorian
	 * calendar begins in 1582, so for earlier dates this is a back-projection alongside the
	 * royal-era numbering: historical sources give Julian dates, which run ten days behind it from
	 * 1 March 1500 to 28 February 1700 (so in 1582), by fewer days earlier, by none in the third
	 * century CE, and by more from March 1700.
	 */
	readonly isoDate: Temporal.PlainDate;

	/**
	 * ISO day of week: 1 = Monday through 7 = Sunday.
	 *
	 * @remarks
	 * Deliberately the ISO numbering rather than the Tibetan one, which runs 0 = Saturday through
	 * 6 = Friday. The Tibetan and Western weekdays are the same seven-day cycle, so no
	 * information is lost, and matching `Temporal.PlainDate.dayOfWeek` avoids an off-by-one that
	 * would be invisible in most tests. For the Tibetan numbering see {@link
	 * TibetanDate.tibetanWeekday}.
	 */
	readonly dayOfWeek: number;

	// Computed here from the Julian day the conversion already holds. It is flat rather than grouped
	// because it is a date component; the name groups under `*Name` — see `weekdayName`.
	/**
	 * Tibetan day of week: 0 = Saturday through 6 = Friday.
	 *
	 * @remarks
	 * The same seven-day cycle as {@link TibetanDate.dayOfWeek}, differently numbered. Each day
	 * corresponds to one of the seven "planets", and the Tibetan name of the day is essentially the
	 * name of the planet — 0 Saturn (*spen pa*), 1 Sun (*nyi ma*), 2 Moon (*zla ba*), 3 Mars
	 * (*mig dmar*), 4 Mercury (*lhag pa*), 5 Jupiter (*phur bu*), 6 Venus (*pa sangs*). Janson's
	 * day-of-week section gives the table; the correspondence reached Tibet from India and goes back
	 * to Roman astrology, which is why it matches the Latin and English weekday names.
	 *
	 * Saturday is *spen pa*, not the *spen ma* Janson's table prints — his own Bhutan appendix uses
	 * *spen pa*, and Wiktionary and CLDR both agree with the appendix. See [`docs/names/vocabulary.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/vocabulary.md).
	 *
	 * This is not a display convenience. Janson notes that the date and the day of week are usually
	 * given together because that *resolves the ambiguity when days are repeated*: both halves of a
	 * doubled pair carry the same {@link TibetanDate.day}, and the weekday is what tells them apart.
	 * He also lists it as the first of the five components (*lnga bsdus*) that make up the calendar.
	 *
	 * Field and function carry one name: this is exactly `tibetanWeekday(julianDayFromIso(isoDate))`.
	 * For its name see {@link TibetanDate.weekdayName}.
	 */
	readonly tibetanWeekday: TibetanWeekday;

	/**
	 * The Tibetan name of {@link TibetanDate.tibetanWeekday} — script, Wylie, phonetics, and the
	 * planet the day is named for.
	 *
	 * @remarks
	 * **Tradition-dependent, which nothing else about the weekday is.** Bhutan names its weekdays
	 * one planet ahead of Tibet: day 0 is *spen pa* in Tibet and *nyi ma* in Bhutan. The number
	 * above and the Western weekday are identical in both, which is why Janson notes the difference
	 * vanishes when dates are written in English. The name follows the tradition the date was
	 * built with, so `isoToTibetan(day, BHUTAN_A2_ROUNDED).weekdayName` is already the Bhutanese name and
	 * needs no second lookup; `weekdayNameFor` with a different config than the date was built
	 * with gives a name that disagrees with it.
	 *
	 * For a weekday name in a **Western language**, do not look here — use `Intl` on
	 * {@link TibetanDate.isoDate}, which covers every locale CLDR carries:
	 *
	 * ```ts
	 * date.isoDate.toLocaleString("fr", { weekday: "long" }); // "mercredi"
	 * ```
	 *
	 * This package ships the Tibetan name and no translations; see the README's
	 * Internationalisation section for why, and for how to localise the rest.
	 */
	readonly weekdayName: TibetanWeekdayName;

	/**
	 * The number of this date's month in one running count of months, new moon to new moon:
	 * the same integer {@link TibetanMonth.lunation} carries.
	 *
	 * @remarks
	 * The date's route back to its own month: `monthFromLunation(date.lunation)`, with the tradition
	 * the date was built with, returns it. The alternative is to match two keys — `monthsFor(d.year)
	 * .find(m => m.month === d.month && m.isLeapMonth === d.isLeapMonth)` — and the second key is the
	 * one that gets forgotten, which silently picks the wrong half of a leap pair.
	 *
	 * Zero is the tradition's epoch, so values are large, and negative before it. It is a coordinate,
	 * not a month number.
	 */
	readonly lunation: number;
}

/**
 * One month of a Tibetan year, as produced by `monthsFor`.
 *
 * @remarks
 * Every instance describes a real, contiguous span of calendar days. The months of a year tile it
 * exactly: the first begins at Losar and the last ends the day before the next Losar, with no gap
 * and no overlap.
 *
 * Three things about this shape mislead if skimmed, and each is a way to build a wrong calendar.
 *
 * **{@link TibetanMonth.days} counts calendar days, not date numbers.** The numbering always runs
 * 1–30; the *span* is 29 or 30 days, because some numbers are skipped and some are carried by two
 * consecutive days. So `for (let d = 1; d <= days; d++)` is wrong and produces a silently bad grid.
 * Use `datesFor(month)`, which returns one entry per calendar day with the numbering already
 * right — a doubled number appearing twice and a skipped one not at all. Walking
 * {@link TibetanMonth.firstDay} to {@link TibetanMonth.lastDay} with `isoToTibetan` gives the same
 * answer and is the route for the *padding* cells of a UI grid, which belong to neighbouring
 * months that `datesFor` cannot reach — but inside the month, `datesFor` is what to reach for.
 *
 * **{@link TibetanMonth.month} is not a unique key within the year.** In a leap year two months
 * share a number. {@link TibetanMonth.monthCode} is the unique one.
 *
 * **The year is Tibetan, not Gregorian.** In Tibetan 2077–2227 (CE 1950–2100) it opens between 2
 * February and 7 March, so it straddles two ISO years; far from the present it can open in any
 * month. See {@link TibetanDate.yearStartsIn}.
 *
 * A returned month is frozen, so assigning to one of its fields throws in strict mode.
 */
export interface TibetanMonth {
	// A month carries its year so that it identifies itself. `monthsFor(year)` supplies the year
	// implicitly — the caller passed it — but that holds only while `monthsFor` is the sole producer,
	// and it is not what a consumer holding one month needs.
	/**
	 * Royal-era year this month belongs to, matching {@link TibetanDate.year}.
	 *
	 * @remarks
	 * Lets a `TibetanMonth` identify itself: it can be passed to `daysInMonth`, spread into a date
	 * as `{ ...month, day: 8 }`, and returned by anything that crosses a year boundary.
	 *
	 * Tibetan years straddle two ISO years, so this is not recoverable from
	 * {@link TibetanMonth.firstDay} without redoing the conversion.
	 */
	readonly year: number;

	// The key framing leads in the summary deliberately. A consumer looking for "the month as one
	// storable value" searches for *key* or *id*, not for *lunation*. The name stays — it is what the
	// number *is* — but the summary line says what it is *for*, since that is the line an editor
	// shows on hover.
	/**
	 * The month's identity as a single sortable integer, its **database key, cache key or array index**:
	 * its place in one running count of months, new moon to new moon, from the tradition's epoch.
	 *
	 * @remarks
	 * A Tibetan month **is** a lunation, and every month counts once — leap months included — so
	 * this increases by exactly one per month with no special case, and continues across Losar
	 * without a gap. Janson calls it the true month count.
	 *
	 * It is the month's identity as a **single sortable integer**, which is what
	 * `(year, month, isLeapMonth)` cannot be. Sorting the tuple puts `false` before `true`, and
	 * whether that is the calendar's order depends on the tradition: under Phugpa the leap month
	 * comes first, so the tuple sorts the pair backwards; under the Bhutanese version it comes
	 * second, so the tuple happens to be right. A key whose correctness turns on which config
	 * produced it is not a key. Use this instead — as a database key, a cache key or an array
	 * index, and `+ 1` for the next month.
	 *
	 * Zero is the epoch, so values are large and negative before it. Do not read it as a month
	 * number.
	 */
	readonly lunation: number;

	// Rendering a month header without this field means hopping into the date tier through
	// `losarFor`, which is not a route anyone would guess from the name.
	/**
	 * The element–animal name of the year this month belongs to.
	 *
	 * @remarks
	 * The same value `yearNameFor(month.year)` returns, here so that a month header can be rendered
	 * from the month alone.
	 *
	 * A `TibetanDate` does **not** carry this field: a date would repeat one value across every day
	 * of its year, whereas a month is the tier where the name is worth storing, because a year has
	 * twelve or thirteen of them.
	 *
	 * Both halves of a leap pair carry the same name — they are two months of one year.
	 */
	readonly yearName: TibetanYearName;

	/**
	 * Month number, 1–12.
	 *
	 * @remarks
	 * A leap month shares its number with an adjacent month, so in a leap year this appears twice.
	 * Which of the two is the leap month depends on the tradition; do not assume an order.
	 */
	readonly month: number;

	/**
	 * The month as a Temporal-style code: `"M01"` through `"M12"`, with an `L` suffix for a leap
	 * month. Unique within the year, unlike {@link TibetanMonth.month}.
	 */
	readonly monthCode: string;

	/** Whether this is the leap month of the two sharing this number — not necessarily the first. */
	readonly isLeapMonth: boolean;

	/**
	 * How many **calendar days** this month spans: 29 or 30.
	 *
	 * @remarks
	 * Not the highest date number, which is always 30. See the remarks on {@link TibetanMonth}.
	 */
	readonly days: number;

	/**
	 * The date numbers no calendar day of this month carries, ascending; empty when none is skipped.
	 *
	 * @remarks
	 * A skipped number has no day in `datesFor`, and `tibetanToIso` throws `SkippedDayError` for it.
	 * `days` is `30 - skippedDays.length + doubledDays.length`.
	 */
	readonly skippedDays: readonly number[];

	/**
	 * The date numbers two consecutive calendar days of this month carry, ascending; empty when none
	 * is doubled.
	 *
	 * @remarks
	 * The first of the two days is the one with `isLeapDay: true`. This is the way to ask whether a
	 * number is doubled: `tibetanDateExists` with `isLeapDay: true` answers `true` for every number
	 * that exists, doubled or not.
	 */
	readonly doubledDays: readonly number[];

	// Computed from the previous month's last day rather than by evaluating date 1, because date 1
	// may be skipped or doubled. Janson §8 notes that evaluating it directly is the source of errors
	// in published tables.
	/**
	 * The Western calendar day this month begins on.
	 *
	 * @remarks
	 * The day after the previous month's last day. It is not found by evaluating date 1, which
	 * may be skipped (the month then begins on date 2) or doubled.
	 */
	readonly firstDay: Temporal.PlainDate;

	/** The Western calendar day this month ends on. */
	readonly lastDay: Temporal.PlainDate;
}

/**
 * The whole months a tradition can compute, as `exactRangeFor` returns them.
 *
 * @remarks
 * The edges are whole months. The range of days the arithmetic answers for runs a little past both
 * ends, into a month that is only partly inside it, and `isoToTibetan` answers there; the month
 * functions do not.
 *
 * The edge years are usually only partly inside the range, so `monthsFor` refuses them as a whole;
 * {@link ExactRange.firstYearMonths} and {@link ExactRange.lastYearMonths} list the months of each
 * that do resolve.
 *
 * The object and both arrays are frozen, and so is every month in them.
 */
export interface ExactRange {
	/** The first month both of whose ends lie inside the exact range. */
	readonly firstMonth: TibetanMonth;

	/** The last month both of whose ends lie inside the exact range. */
	readonly lastMonth: TibetanMonth;

	/**
	 * Every month of `firstMonth.year` inside the exact range, in calendar order, leap months
	 * included; `firstMonth` is its first element.
	 */
	readonly firstYearMonths: readonly TibetanMonth[];

	/**
	 * Every month of `lastMonth.year` inside the exact range, in calendar order, leap months included;
	 * `lastMonth` is its last element.
	 */
	readonly lastYearMonths: readonly TibetanMonth[];
}

/**
 * Rejects any Temporal instance passed where a Tibetan-date or Tibetan-month input is expected: a
 * `PlainDate`, `PlainDateTime` or `ZonedDateTime`, which name a Western day, and a
 * `PlainYearMonth`, `PlainMonthDay`, `PlainTime`, `Instant` or `Duration`, which name none.
 *
 * @remarks
 * `TibetanDateFields` and `Temporal.PlainDate` are structurally close enough — both are plain
 * objects exposing numeric `year`, `month` and `day` — that nothing stops a caller from handing a
 * Western date to a Tibetan-date entry point. Nothing crashes: `tibetanToIso` reads the same three
 * fields off a `PlainDate` that it would off a real `TibetanDateFields`, and returns a confident,
 * silently wrong Tibetan date. This check runs before any field validation, which would otherwise
 * accept a `PlainDate`'s in-range numeric fields without complaint.
 *
 * The runtime half of the defence; {@link TibetanDateFields.calendarId} and
 * {@link TibetanMonthFields.calendarId} are the compile-time half, for callers who stay inside the
 * type system. This half is what catches JavaScript callers, `any`, and casts.
 *
 * Reached through {@link assertTibetanShape}, which every Tibetan-date and Tibetan-month entry point
 * calls, so the message and the code are one policy wherever such an argument is taken.
 *
 * The code is `TCT_INVALID_ARGUMENT` rather than `TCT_FIELD_OUT_OF_RANGE`, and that is load-bearing
 * for `tibetanDateExists`. That predicate's allowlist for answering `false` is one class and two
 * codes — `SkippedDayError`, `TCT_FIELD_OUT_OF_RANGE` and `TCT_NO_SUCH_LEAP_MONTH` — and
 * `TCT_INVALID_ARGUMENT` is none of them, so a Temporal instance thrown from here propagates out of
 * it, telling a caller who confused the two APIs that they did, instead of reporting a Western date
 * as a Tibetan one that does not exist.
 *
 * @param functionName - The export the caller called, named in the message.
 * @param shape - Whether the caller expected a month or a date, which sets the remedy the message
 * suggests for a non-date Temporal type.
 * @param remedy - `"swap"` for an export whose argument `isoToTibetan` would itself produce, so the
 * message suggests calling `isoToTibetan` instead; `"convert"` for one that takes a Tibetan date as
 * input, so the message suggests converting first.
 *
 * @throws RangeError with code `TCT_INVALID_ARGUMENT` if `value` is any `Temporal` instance.
 */
function rejectTemporalInstance(
	functionName: string,
	value: unknown,
	shape: "month" | "date",
	remedy: "swap" | "convert",
): void {
	// Kind, not identity. `instanceof` asked whether the value came from *this* realm's Temporal, so
	// a `PlainDate` from a second implementation sailed past this guard and was then read
	// structurally for year/month/day — which a PlainDate has — turning ISO 2024-07-09 into a
	// confident royal-era answer 127 years out. See `temporal-kind.ts`.
	const typeName = temporalTypeNameOf(value, functionName);
	if (typeName === null) return;
	// A type that names no calendar day — `PlainYearMonth` above all, whose numeric `year` and
	// `month` read as a Tibetan month — is refused by its brand all the same, but is not told it
	// holds a Western day.
	if (temporalKindOf(value, functionName) === null) {
		throw rangeError(
			"TCT_INVALID_ARGUMENT",
			`${functionName}: received a Temporal.${typeName}, which is not a Tibetan date or month. ` +
				(shape === "month"
					? "Pass { year, month } fields."
					: "Pass { year, month, day } fields, or a resolved TibetanDate."),
		);
	}
	// The caller declares the remedy: an export whose argument `isoToTibetan` would itself have
	// produced (`tibetanToIso`, `tibetanDateExists`, `resolveDate`) is swapped for it; every other
	// export takes the Tibetan date as input, so the fix is to convert first. Declared rather than
	// inferred from the label, so a new export must choose and a rename cannot change the advice.
	const suggestion =
		remedy === "swap"
			? "Did you mean isoToTibetan(date)?"
			: "Convert it first with isoToTibetan(date).";
	throw rangeError(
		"TCT_INVALID_ARGUMENT",
		`${functionName}: received a Temporal.${typeName}, which names a Western ` +
			`calendar day, not a Tibetan one. ${suggestion}`,
	);
}

/**
 * Rejects a value that is not an object where a Tibetan date or month belongs, before any field of it
 * is read. Reached only through {@link assertTibetanShape}, so the message and the code are one
 * policy.
 */
function rejectNonObject(
	functionName: string,
	value: unknown,
	shape: "month" | "date",
): asserts value is object {
	if (value === null || typeof value !== "object") {
		throw rangeError(
			"TCT_INVALID_ARGUMENT",
			`${functionName}: expected an object naming a Tibetan ${shape}, received ${describe(value)}`,
		);
	}
}

/**
 * Rejects an `isLeapMonth` or `isLeapDay` flag that is present but not a boolean.
 *
 * @remarks
 * Both flags are read as `value.isLeapMonth ?? false` / `value.isLeapDay ?? false` and then used
 * for truthiness, so a non-boolean — the string `"false"`, the number `1`, a stray object — is
 * truthy and would silently select the leap month or leap day, with nothing thrown. `0` and `""`
 * would happen to fall out falsy and do the right thing by accident; every non-boolean is refused
 * all the same.
 *
 * `undefined` is deliberately still accepted here: the fields are optional and default to
 * `false`, and this check only narrows their *type* when present, not their *presence*.
 *
 * Reached through {@link assertTibetanShape}, like {@link rejectTemporalInstance} and for the same
 * reason: one policy for the message and the code. It reads the snapshot `assertTibetanShape` has
 * already taken, so the non-object case was refused before it, by {@link rejectNonObject}. The throw
 * is `TCT_INVALID_ARGUMENT` — a non-boolean flag is the wrong *kind* of argument, not a number out
 * of a range — which is what keeps it off `tibetanDateExists`'s allowlist and so thrown out to the
 * caller rather than reported as a date that does not exist.
 *
 * @throws RangeError with code `TCT_INVALID_ARGUMENT` if `isLeapMonth` or `isLeapDay` is present
 * and not a boolean.
 */
function rejectInvalidLeapFlags(
	functionName: string,
	value: { isLeapMonth?: unknown; isLeapDay?: unknown },
): void {
	for (const field of ["isLeapMonth", "isLeapDay"] as const) {
		const flag = value[field];
		if (flag !== undefined && typeof flag !== "boolean") {
			const noun = field === "isLeapMonth" ? "month" : "day";
			throw rangeError(
				"TCT_INVALID_ARGUMENT",
				`${functionName}: ${field} must be a boolean or omitted, received ${describe(flag)}. ` +
					`A string like "false" is truthy, so a non-boolean here would silently select the leap ${noun} ` +
					"instead of being rejected.",
			);
		}
	}
}

/** The fields {@link rejectMissingFields} can be asked about — the required ones of the two field types. */
type RequiredDateField = "year" | "month" | "day";

// Mirrors `rejectInvalidLeapFlags`: one policy for the message and the code in one place rather
// than the same guard written out at each entry point that needs it. The check belongs here, not
// in a wrong-shape branch, because the engine never detects that the argument is a month — only
// that a field is missing. Throwing loses nothing the `false` was giving, since neither case is
// reachable by a caller who is right about what they are passing.
/**
 * Rejects a required numeric field that is absent, nullish, or not a number at all.
 *
 * @remarks
 * The presence half of the boundary check, and it carries a **different code** from the range
 * half on purpose. `TCT_FIELD_OUT_OF_RANGE` means a number is wrong; `TCT_INVALID_ARGUMENT` means
 * the argument is the wrong *kind* of thing — and only the first is on `tibetanDateExists`'s
 * swallow-allowlist. So a month passed to `tibetanDateExists` (`{ year: 2151, month: 6,
 * isLeapMonth: true }`) and a date missing its day (`{ year: 2153, month: 1 }`) both throw
 * `TCT_INVALID_ARGUMENT` instead of being reported as a date that does not exist. The engine never
 * detects that the argument is a month; it detects a missing field. Neither case is reachable by a
 * caller who is right about what they are passing.
 *
 * **`NaN` and non-integers are deliberately *not* here.** They are present numbers that are out of
 * range, so they keep `TCT_FIELD_OUT_OF_RANGE` and keep answering `false`; the range check at each
 * call site still owns them. Four input classes, two codes, and the line between them is
 * **presence**, not validity.
 *
 * @throws RangeError with code `TCT_INVALID_ARGUMENT` if a listed field is absent, nullish or not
 * a number.
 */
function rejectMissingFields(
	functionName: string,
	value: { year?: unknown; month?: unknown; day?: unknown },
	fields: readonly RequiredDateField[],
): void {
	for (const field of fields) {
		const present = value[field];
		if (typeof present === "number") continue;
		throw rangeError(
			"TCT_INVALID_ARGUMENT",
			`${functionName}: ${field} is required and must be a number, received ` +
				`${describe(present)}. A missing or wrong-typed field is a malformed ` +
				"argument, not a date out of range, so it is thrown rather than reported as a date " +
				"that does not exist",
		);
	}
}

/** The fields each shape of Tibetan argument requires. Private: {@link assertTibetanShape} takes the shape. */
const MONTH_FIELDS = ["year", "month"] as const;
const DATE_FIELDS = ["year", "month", "day"] as const;

/**
 * Every field a shape reads, in the order it reads them: the required ones, then the leap flags. A
 * month reads `isLeapDay` too, to refuse a non-boolean one, and then drops it.
 */
const MONTH_READS = ["year", "month", "isLeapMonth", "isLeapDay"] as const;
const DATE_READS = ["year", "month", "day", "isLeapMonth", "isLeapDay"] as const;

declare const snapshotBrand: unique symbol;

/**
 * A Tibetan date's fields as read **once** off the caller's object, frozen: what
 * {@link assertTibetanShape} returns for a date, and the only thing the engine goes on to read.
 *
 * @remarks
 * Branded so that a function taking one cannot be handed the caller's own object: a getter or a Proxy
 * answers differently the second time it is asked, and a value validated on one read and computed on
 * another is a confident wrong date. `monthCountFor`, `julianDayOfFields` and
 * {@link assertTibetanRanges} take the snapshot for that reason, and a call site that still passes the
 * argument fails to compile instead of reading it again.
 */
export type TibetanDateSnapshot = Readonly<TibetanDateFields> & { readonly [snapshotBrand]: true };

/** The month-shaped counterpart of {@link TibetanDateSnapshot}: `year`, `month` and `isLeapMonth`. */
export type TibetanMonthSnapshot = Readonly<TibetanMonthFields> & {
	readonly [snapshotBrand]: true;
};

/**
 * Reads each field a shape needs off the caller's object exactly once, refusing a read that throws.
 *
 * @remarks
 * Everything in the `try` can run the caller's code — a getter, or any trap of a Proxy — so a throw
 * there is refused with `TCT_INVALID_ARGUMENT` and the caller's own error as its `cause`, rather than
 * escaping as the trap's own error. It is **not** `TCT_FIELD_OUT_OF_RANGE`: that code is on
 * `tibetanDateExists`'s allowlist, and would turn a caller's throwing getter into "that date does not
 * exist". A field that is `undefined` is left out of the snapshot, so a missing one is reported by
 * {@link rejectMissingFields} and `error.requested` on a `SkippedDayError` has no stray keys.
 */
function readFieldsOnce(
	label: string,
	value: object,
	fields: readonly (typeof DATE_READS)[number][],
): Record<string, unknown> {
	const snapshot: Record<string, unknown> = {};
	let reading: string = fields[0] ?? "";
	try {
		for (const field of fields) {
			reading = field;
			const read = (value as Record<string, unknown>)[field];
			if (read !== undefined) snapshot[field] = read;
		}
	} catch (error) {
		throw rangeError(
			"TCT_INVALID_ARGUMENT",
			`${label}: reading ${reading} threw ${thrownDetail(error)}. A Tibetan date or month is plain ` +
				"data: pass an object whose fields can be read without running code",
			error,
		);
	}
	return snapshot;
}

/**
 * The shape half of the boundary check for a Tibetan month or date argument: not a `Temporal`
 * instance, leap flags boolean or absent, the required fields present and numbers. Returns the
 * fields it read, as a frozen snapshot.
 *
 * @remarks
 * `label` is what the caller called, and for a two-argument function which argument —
 * `"addDays"`, or `"daysBetween(to)"`. Every failure here is `TCT_INVALID_ARGUMENT`, off
 * `tibetanDateExists`'s allowlist.
 *
 * **Every later read is of the snapshot, never of `value`.** Each field is read once, here, inside a
 * guard that refuses a throwing read; {@link assertTibetanRanges} and everything after it take the
 * snapshot. A getter that answers 8 and then 31 therefore gets 8 throughout, instead of passing
 * validation as 8 and being computed on as 31.
 *
 * **Kept apart from {@link assertTibetanRanges} on purpose.** `tibetanToIso` and
 * `tibetanDateExists` validate the tradition *between* the two: were the range checked before the
 * tradition, `tibetanDateExists({ year: 2153, month: 13, day: 1 }, {})` would swallow the range
 * error and report a broken config as a date that does not exist.
 *
 * @throws RangeError with code `TCT_INVALID_ARGUMENT` for a `Temporal` instance, a non-object, a
 * field whose read throws, a non-boolean leap flag, or a required field that is absent or not a
 * number.
 */
export function assertTibetanShape<S extends "month" | "date">(
	label: string,
	value: unknown,
	shape: S,
	remedy: "swap" | "convert",
): S extends "month" ? TibetanMonthSnapshot : TibetanDateSnapshot {
	rejectTemporalInstance(label, value, shape, remedy);
	rejectNonObject(label, value, shape);
	const snapshot = readFieldsOnce(label, value, shape === "month" ? MONTH_READS : DATE_READS);
	rejectInvalidLeapFlags(label, snapshot);
	rejectMissingFields(label, snapshot, shape === "month" ? MONTH_FIELDS : DATE_FIELDS);
	// A month has no day to be the leap half of, and `error.requested`-style echoes render only what the
	// shape carries.
	if (shape === "month") delete snapshot.isLeapDay;
	return Object.freeze(snapshot) as never;
}

/**
 * The range half of the boundary check: the year a safe integer, the month an integer 1–12 and, for
 * a date, the day an integer 1–30. Returns the call's echo, for the caller's later checks.
 *
 * @remarks
 * **Precondition: {@link assertTibetanShape} has already run** on the caller's value with the same
 * shape, and `value` is the snapshot it returned — which is why the type is the branded snapshot,
 * and why every field this reads is a number and every flag a boolean or absent. That is what makes
 * rendering them with a bare `${}` safe here.
 *
 * **The subject echoes the call the caller made** — `tibetanToIso({ year: 2153, month: 13, day: 1 })`,
 * or `daysBetween(to: { … })` when `parameter` names the argument — so a caller converting a table
 * of dates learns *which* row failed, and a caller of a function that delegates is told about the
 * function they called rather than the one it delegates to. It renders only what the shape reads:
 * `isLeapMonth` for a month, both flags for a date, each only when set, so a leap-day
 * `TibetanDate` passed as a month does not show the `isLeapDay` it is ignoring. It is a thunk, built
 * only on a throw, because the callers sit on paths the multi-century sweeps run daily.
 *
 * **Integrality before range**: the determinism argument rests on integer arithmetic, and `NaN`
 * satisfies neither `< 1` nor `> 30`, so the bounds alone let it through to the arithmetic.
 *
 * Every failure is `TCT_FIELD_OUT_OF_RANGE`, which `tibetanDateExists` answers as `false`. `hint`,
 * when given, is appended to whichever message fires.
 *
 * @throws RangeError with code `TCT_FIELD_OUT_OF_RANGE` if the year is not a safe integer, the month
 * is not an integer 1–12, or, for a date, the day is not an integer 1–30.
 */
export function assertTibetanRanges(
	functionName: string,
	value: TibetanMonthSnapshot,
	shape: "month",
	options?: { parameter?: string; hint?: string },
): () => string;
export function assertTibetanRanges(
	functionName: string,
	value: TibetanDateSnapshot,
	shape: "date",
	options?: { parameter?: string; hint?: string },
): () => string;
// No overload takes the union: a month snapshot range-checked as a date would read an absent day
// and refuse it as out of range, which `tibetanDateExists` swallows as `false`.
export function assertTibetanRanges(
	functionName: string,
	value: TibetanMonthSnapshot | TibetanDateSnapshot,
	shape: "month" | "date",
	options: { parameter?: string; hint?: string } = {},
): () => string {
	const subject = () => {
		const fields = [`year: ${value.year}`, `month: ${value.month}`];
		if (shape === "date") fields.push(`day: ${(value as TibetanDateSnapshot).day}`);
		if (value.isLeapMonth === true) fields.push("isLeapMonth: true");
		if (shape === "date" && (value as TibetanDateSnapshot).isLeapDay === true) {
			fields.push("isLeapDay: true");
		}
		const argument = options.parameter === undefined ? "" : `${options.parameter}: `;
		return `${functionName}(${argument}{ ${fields.join(", ")} })`;
	};
	const suffix = options.hint === undefined ? "" : `. ${options.hint}`;
	assertSafeYear(subject, value.year, suffix);
	if (!Number.isInteger(value.month) || value.month < 1 || value.month > 12) {
		throw rangeError(
			"TCT_FIELD_OUT_OF_RANGE",
			`${subject()}: month must be an integer 1-12, received ${value.month}${suffix}`,
		);
	}
	if (shape === "date") {
		const { day } = value as TibetanDateSnapshot;
		if (!Number.isInteger(day) || day < 1 || day > 30) {
			throw rangeError(
				"TCT_FIELD_OUT_OF_RANGE",
				`${subject()}: day must be an integer 1-30, received ${day}. Tibetan date numbers run ` +
					`to 30 even in a month of 29 calendar days, since a skipped number is still one of the ` +
					`thirty${suffix}`,
			);
		}
	}
	return subject;
}

/**
 * The identifying fields needed to name a Tibetan month, as accepted by `daysInMonth`.
 *
 * @remarks
 * Both {@link TibetanDate} and {@link TibetanDateFields} are assignable to this, so a value from
 * `isoToTibetan` can be passed straight in — the extra `day` is simply ignored.
 */
export interface TibetanMonthFields {
	/** Royal-era year, matching {@link TibetanDate.year}. Not Janson's *Y*. */
	year: number;

	/** Month number, 1–12. Pair with `isLeapMonth` in a leap year. */
	month: number;

	/**
	 * Select the leap month when two months share this number.
	 *
	 * @defaultValue `false` — the regular month. Under Phugpa that is the second of the two; under
	 * Bhutan, whose leap month follows the regular one, it is the first.
	 */
	isLeapMonth?: boolean;

	// Do not delete this as an unused field: it has no reads because its entire job is to make an
	// *invalid* call fail to typecheck. Checked against `lib.esnext.temporal.d.ts`, and at runtime
	// on Node 26.7.0, where `PlainDate`, `PlainDateTime` and `ZonedDateTime` return `"iso8601"`.
	/**
	 * Always absent. Present only to reject `Temporal.PlainDate`, `PlainDateTime`, `ZonedDateTime`
	 * and `PlainYearMonth` at compile time.
	 *
	 * @remarks
	 * Each of those classes declares `readonly calendarId: string`, and `string` does not satisfy
	 * `never`, so a Temporal instance stops being structurally assignable to this type — closing the
	 * compile-time half of the confusion that the argument guards close at runtime. Without the
	 * field, all four would be assignable, since each has numeric `year` and `month`.
	 */
	calendarId?: never;
}

// Named `Fields` rather than `Input` because the role is not only input: `parseTibetanDate`
// **returns** one, and a type named for being an input, appearing in a return position, tells a
// reader the wrong thing about what it is.
/**
 * The identifying fields needed to name a Tibetan date, as accepted by `tibetanToIso`.
 *
 * @remarks
 * A {@link TibetanDate} is assignable to this type, so a value obtained from `isoToTibetan` can
 * be passed straight back in.
 *
 * It holds the fields that *name* a date, resolved or not. That distinction is load-bearing rather
 * than cosmetic — naming a date without resolving it is the only way to represent a **skipped**
 * date, which is a string almanacs print and no calendar day carries, and `parseTibetanDate`
 * returns one.
 */
export interface TibetanDateFields {
	// A wrong-era year is loud enough to be caught immediately, which is part of why the royal-era
	// numbering was chosen.
	/**
	 * Royal-era year, matching {@link TibetanDate.year}.
	 *
	 * @remarks
	 * Not Janson's *Y*. Passing 2026 where 2153 is meant yields a date 127 years away.
	 */
	year: number;

	/** Month number, 1–12. Pair with `isLeapMonth` in a leap year. */
	month: number;

	/** Day number, 1–30. */
	day: number;

	/**
	 * Select the leap month when two months share this number.
	 *
	 * @defaultValue `false` — the regular month. Under Phugpa that is the second of the two; under
	 * Bhutan, whose leap month follows the regular one, it is the first.
	 */
	isLeapMonth?: boolean;

	// An unmarked identity names the regular unit and the extra unit must be marked, as an omitted
	// `isLeapMonth` names the regular month (the second under Phugpa, the first under Bhutan) and as
	// Temporal's and CLDR's month codes do (`M05` regular, `M05L` leap).
	/**
	 * Select the first day when two calendar days share this number.
	 *
	 * @defaultValue `false` — the regular second day, the one in which its lunar day ends: Janson,
	 * "a lunar day gives its name (number and month) to the calendar day where the lunar day ends".
	 * Without this flag a doubled date would be ambiguous and the conversion would have to guess.
	 *
	 * @remarks
	 * **Ignored on a day that is not doubled**, which returns that day as though the flag were
	 * absent rather than throwing. This is deliberate: a caller iterating dates and setting the
	 * flag from a previous result should not have to check whether each target happens to be
	 * doubled, and unlike a skipped date there is no ambiguity to resolve — the day exists and
	 * exactly one calendar day carries it.
	 */
	isLeapDay?: boolean;

	// Do not delete this as an unused field: it has no reads because its entire job is to make an
	// *invalid* call fail to typecheck.
	/**
	 * Always absent. Present only to reject `Temporal.PlainDate`, `PlainDateTime` and
	 * `ZonedDateTime` at compile time.
	 *
	 * @remarks
	 * See {@link TibetanMonthFields.calendarId} — the same field, for the same reason.
	 */
	calendarId?: never;
}

// Why this is the only error class: see `src/errors.ts` and
// docs/decisions/2026-08-12-error-codes-not-classes.md.
/**
 * Thrown when a requested date is a **skipped** date — by `tibetanToIso`, and by `resolveDate`,
 * `addDays`, `daysBetween` and `addMonthsToDate`, which resolve the dates they are given.
 *
 * @remarks
 * `addMonthsToDate` throws it for a skipped **starting** date under either `overflow` setting, and
 * for a skipped **target** only under `overflow: "reject"`; under `"constrain"` a skipped target
 * moves to the nearest earlier day that exists. (A target past the exact range is reported first,
 * as `TCT_OUTSIDE_EXACT_RANGE`, even for a skipped start.)
 *
 * A skipped date is a number that no calendar day carries: it happens when a lunar day begins
 * and ends inside a single calendar day, so the labelling rule of Janson §6 never assigns its
 * number. Such dates appear in written sources and in user input, but they correspond to no
 * day, so there is nothing for a conversion to return.
 *
 * This is an error rather than a `null` return because a skipped date is almost always a data
 * problem worth surfacing. Callers who want to test first should use `tibetanDateExists`.
 *
 * The only error class this package exports. Every other error carries a `code`, which is what a
 * caller branches on; {@link SkippedDayError.code} carries `TCT_SKIPPED_DAY`, so a caller can
 * switch on `code` throughout.
 */
export class SkippedDayError extends Error {
	/**
	 * The date that was requested and does not exist.
	 *
	 * @remarks
	 * When this package throws it, a frozen copy of the fields that were read from the argument, equal
	 * to it in value but not the same object: extra keys the caller's object carried are dropped, and
	 * assigning to one of its fields throws in strict mode. An error a caller constructs with `new SkippedDayError`
	 * holds whatever object it was given.
	 */
	readonly requested: Readonly<TibetanDateFields>;

	/**
	 * Always `"TCT_SKIPPED_DAY"`.
	 *
	 * @remarks
	 * Redundant with `instanceof SkippedDayError`, and present so that a caller handling several
	 * failure kinds can switch on `error.code` throughout rather than mixing the two styles.
	 */
	readonly code: TibetanCalendarErrorCode = "TCT_SKIPPED_DAY";

	constructor(requested: TibetanDateFields) {
		// Through the canonical formatter, not hand-rolled: two incompatible renderings of a date inside
		// one package is exactly what `formatTibetanDate`'s docblock argues against.
		super(`Tibetan date ${formatTibetanDate(requested)} is skipped: no calendar day carries it.`);
		this.name = "SkippedDayError";
		this.requested = requested;
	}
}
