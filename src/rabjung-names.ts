/**
 * The 60 rabjung cycle names: the Tibetan tradition's name at each position, its English, and the
 * cycle's Sanskrit name as the Indic list and the list written in Tibet carry it.
 *
 * @remarks
 * Its evidence differs from `names.ts`'s vocabulary — see {@link TibetanName}: the Tibetan names rest
 * on Janson's Wylie, Csoma de Kőrös' grammar and two EWTS converters, checked by
 * `scripts/verify-rabjung-names.mjs`; see [`docs/names/rabjung.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung.md) and [`docs/names/rabjung-sourcing.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/names/rabjung-sourcing.md).
 *
 * Both Sanskrit lists ship, side by side; see
 * [`docs/decisions/2026-12-05-rabjung-ships-both-sanskrit-lists.md`](https://github.com/nyamlen/tibetan-calendar-temporal/blob/main/docs/decisions/2026-12-05-rabjung-ships-both-sanskrit-lists.md).
 *
 * @packageDocumentation
 */

import { assertInternal } from "./errors.js";
import { deepFreeze } from "./freeze.js";
import type { Rabjung } from "./types.js";

/** One position's names: everything a `Rabjung` carries but its numbering. */
type RabjungNames = Pick<Rabjung, "englishName" | "tibetanName" | "samvatsaraNames">;

// It lives in its own module rather than joining `names.ts`, keeping one module per evidence standard
// and one generator per fixture. `test/fixtures/rabjung-names.ts` holds the generated copy and the
// suite asserts this file matches it, so a hand-edit here fails `npm test` even though the generating
// script needs the network and is not on the CI path. The fixture is deliberately fuller than this
// file: it keeps every Monier-Williams sense, the cell as the source prints it and Csoma's Roman
// columns, because they are the evidence for the rows that do ship. The suite therefore asserts this
// file against a **subset** of the fixture; that asymmetry is deliberate and is not drift.

/**
 * All sixty names, indexed by position **minus one** — `RABJUNG_NAMES[0]` is position 1.
 *
 * @remarks
 * Frozen and shared, matching `names.ts`'s `NAME_TABLES`: the names of a `Rabjung` are pointers into
 * one of these rows rather than copies.
 */
export const RABJUNG_NAMES: readonly RabjungNames[] = deepFreeze([
	{
		englishName: "Arising",
		tibetanName: { tibetan: "རབ་བྱུང", wylie: "rab byung", phonetic: "rapjung" },
		samvatsaraNames: {
			indic: {
				englishName: "production, source",
				sanskritName: { iast: "Prabhava", devanagari: "प्रभव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲབྷབ" },
			sanskritNamesDiffer: false,
		},
	}, // 1
	{
		englishName: "Full arising",
		tibetanName: { tibetan: "རྣམ་བྱུང", wylie: "rnam byung", phonetic: "namjung" },
		samvatsaraNames: {
			indic: {
				englishName: "development, evolution",
				sanskritName: { iast: "Vibhava", devanagari: "विभव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིབྷབ" },
			sanskritNamesDiffer: false,
		},
	}, // 2
	{
		englishName: "White",
		tibetanName: { tibetan: "དཀར་པོ", wylie: "dkar po", phonetic: "karpo" },
		samvatsaraNames: {
			indic: {
				englishName: "white (the colour)",
				sanskritName: { iast: "Śukla", devanagari: "शुक्ल" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཤུཀླ" },
			sanskritNamesDiffer: false,
		},
	}, // 3
	{
		englishName: "Elated",
		tibetanName: { tibetan: "རབ་མྱོས", wylie: "rab myos", phonetic: "rapnyö" },
		samvatsaraNames: {
			indic: {
				englishName: "excessive joy, delight",
				sanskritName: { iast: "Pramoda", devanagari: "प्रमोद" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲམོདི" },
			sanskritNamesDiffer: false,
		},
	}, // 4
	{
		englishName: "Lord of creatures",
		tibetanName: { tibetan: "སྐྱེས་བདག", wylie: "skyes bdag", phonetic: "kyedak" },
		samvatsaraNames: {
			indic: {
				englishName: "lord of creatures",
				sanskritName: { iast: "Prajāpati", devanagari: "प्रजापति" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲཛཔདི" },
			sanskritNamesDiffer: false,
		},
	}, // 5
	{
		englishName: "Aṅgirasa",
		tibetanName: { tibetan: "ཨང་གི་ར", wylie: "ang gi ra", phonetic: "anggira" },
		samvatsaraNames: {
			indic: {
				englishName: "a descendant of Aṅgiras",
				sanskritName: { iast: "Āṅgirasa", devanagari: "आङ्गिरस" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཨང་གི་ར" },
			sanskritNamesDiffer: false,
		},
	}, // 6
	{
		englishName: "Glorious face",
		tibetanName: { tibetan: "དཔལ་གདོང", wylie: "dpal gdong", phonetic: "peldong" },
		samvatsaraNames: {
			indic: {
				englishName: "a beautiful face",
				sanskritName: { iast: "Śrīmukha", devanagari: "श्रीमुख" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཤྲཱིམུཁ" },
			sanskritNamesDiffer: false,
		},
	}, // 7
	{
		englishName: "Entity",
		tibetanName: { tibetan: "དངོས་པོ", wylie: "dngos po", phonetic: "ngöpo" },
		samvatsaraNames: {
			indic: {
				englishName: "becoming, being",
				sanskritName: { iast: "Bhāva", devanagari: "भाव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བྷབ" },
			sanskritNamesDiffer: false,
		},
	}, // 8
	{
		englishName: "Youthful",
		tibetanName: { tibetan: "ན་ཚོད་ལྡན", wylie: "na tshod ldan", phonetic: "natsö den" },
		samvatsaraNames: {
			indic: {
				englishName: "young, youthful",
				sanskritName: { iast: "Yuvan", devanagari: "युवन्" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཡུབིག" },
			sanskritNamesDiffer: false,
		},
	}, // 9
	{
		englishName: "Holder",
		tibetanName: { tibetan: "འཛིན་བྱེད", wylie: "'dzin byed", phonetic: "dzinjé" },
		samvatsaraNames: {
			indic: {
				englishName: "bearer, supporter",
				sanskritName: { iast: "Dhātṛ", devanagari: "धातृ" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "དྷྲིཏུ" },
			sanskritNamesDiffer: false,
		},
	}, // 10
	{
		englishName: "Mighty lord",
		tibetanName: { tibetan: "དབང་ཕྱུག", wylie: "dbang phyug", phonetic: "wangchuk" },
		samvatsaraNames: {
			indic: {
				englishName: "master, lord",
				sanskritName: { iast: "Īśvara", devanagari: "ईश्वर" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཨིཤྭར" },
			sanskritNamesDiffer: false,
		},
	}, // 11
	{
		englishName: "Much grain",
		tibetanName: { tibetan: "འབྲུ་མང་པོ", wylie: "'bru mang po", phonetic: "dru mangpo" },
		samvatsaraNames: {
			indic: {
				englishName: "abounding in corn",
				sanskritName: { iast: "Bahudhānya", devanagari: "बहुधान्य" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བཧུདྷནྱ" },
			sanskritNamesDiffer: false,
		},
	}, // 12
	{
		englishName: "Intoxicated",
		tibetanName: { tibetan: "མྱོས་ལྡན", wylie: "myos ldan", phonetic: "nyönden" },
		samvatsaraNames: {
			indic: {
				englishName: "stirring about",
				sanskritName: { iast: "Pramāthī", devanagari: "प्रमाथी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲམཱཐི" },
			sanskritNamesDiffer: false,
		},
	}, // 13
	{
		englishName: "Overcoming",
		tibetanName: { tibetan: "རྣམ་གནོན", wylie: "rnam gnon", phonetic: "namnön" },
		samvatsaraNames: {
			indic: {
				englishName: "valour, courage",
				sanskritName: { iast: "Vikrama", devanagari: "विक्रम" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིཀྲམ" },
			sanskritNamesDiffer: false,
		},
	}, // 14
	{
		englishName: "Chief bull",
		tibetanName: { tibetan: "ཁྱུ་མཆོག", wylie: "khyu mchog", phonetic: "khyunchok" },
		samvatsaraNames: {
			indic: {
				englishName: "the chief, most excellent",
				sanskritName: { iast: "Vṛṣabha", devanagari: "वृषभ" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བྲིཥབྷ" },
			sanskritNamesDiffer: false,
		},
	}, // 15
	{
		englishName: "Variegated",
		tibetanName: { tibetan: "སྣ་ཚོགས", wylie: "sna tshogs", phonetic: "natsok" },
		samvatsaraNames: {
			indic: {
				englishName: "of variegated lustre",
				sanskritName: { iast: "Citrabhānu", devanagari: "चित्रभानु" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཙིཏྲ" },
			sanskritNamesDiffer: true,
		},
	}, // 16
	{
		englishName: "Sun",
		tibetanName: { tibetan: "ཉི་མ", wylie: "nyi ma", phonetic: "nyima" },
		samvatsaraNames: {
			indic: {
				englishName: "self-luminous",
				sanskritName: { iast: "Svabhānu", devanagari: "स्वभानु" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བྷནུ" },
			sanskritNamesDiffer: true,
		},
	}, // 17
	{
		englishName: "Sun-freeing",
		tibetanName: { tibetan: "ཉི་སྒྲོལ་བྱེད", wylie: "nyi sgrol byed", phonetic: "nyi dröljé" },
		samvatsaraNames: {
			indic: {
				englishName: "liberating, saving",
				sanskritName: { iast: "Tāraṇa", devanagari: "तारण" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བྷནུཏར" },
			sanskritNamesDiffer: true,
		},
	}, // 18
	{
		englishName: "Earth-protector",
		tibetanName: { tibetan: "ས་སྐྱོང", wylie: "sa skyong", phonetic: "sakyong" },
		samvatsaraNames: {
			indic: {
				englishName: "a lord of the earth",
				sanskritName: { iast: "Pārthiva", devanagari: "पार्थिव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པིརྠཔ" },
			sanskritNamesDiffer: false,
		},
	}, // 19
	{
		englishName: "Inexhaustible",
		tibetanName: { tibetan: "མི་ཟད", wylie: "mi zad", phonetic: "mizé" },
		samvatsaraNames: {
			indic: {
				englishName: "disappearance, decay",
				sanskritName: { iast: "Vyaya", devanagari: "व्यय" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཨཀྵཡ" },
			sanskritNamesDiffer: true,
		},
	}, // 20
	{
		englishName: "All-taming",
		tibetanName: { tibetan: "ཐམས་ཅད་འདུལ", wylie: "thams cad 'dul", phonetic: "tamché dül" },
		samvatsaraNames: {
			indic: {
				englishName: "all-conquering",
				sanskritName: { iast: "Sarvajit", devanagari: "सर्वजित्" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སརྦཛིཏ" },
			sanskritNamesDiffer: false,
		},
	}, // 21
	{
		englishName: "All-holding",
		tibetanName: { tibetan: "ཀུན་འཛིན", wylie: "kun 'dzin", phonetic: "kündzin" },
		samvatsaraNames: {
			indic: {
				englishName: "all-holder",
				sanskritName: { iast: "Sarvadhārī", devanagari: "सर्वधारी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སརྦདྷརི" },
			sanskritNamesDiffer: false,
		},
	}, // 22
	{
		englishName: "Opposition",
		tibetanName: { tibetan: "འགལ་བ", wylie: "'gal ba", phonetic: "gelwa" },
		samvatsaraNames: {
			indic: {
				englishName: "opposing, hindering",
				sanskritName: { iast: "Virodhī", devanagari: "विरोधी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིརོདྷི" },
			sanskritNamesDiffer: false,
		},
	}, // 23
	{
		englishName: "Transformed",
		tibetanName: { tibetan: "རྣམ་འགྱུར", wylie: "rnam 'gyur", phonetic: "namgyur" },
		samvatsaraNames: {
			indic: {
				englishName: "change, alteration",
				sanskritName: { iast: "Vikṛti", devanagari: "विकृति" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིཀྲིཏ" },
			sanskritNamesDiffer: false,
		},
	}, // 24
	{
		englishName: "Donkey",
		tibetanName: { tibetan: "བོང་བུ", wylie: "bong bu", phonetic: "bongbu" },
		samvatsaraNames: {
			indic: {
				englishName: "a donkey",
				sanskritName: { iast: "Khara", devanagari: "खर" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཁར" },
			sanskritNamesDiffer: false,
		},
	}, // 25
	{
		englishName: "Joy",
		tibetanName: { tibetan: "དགའ་བ", wylie: "dga' ba", phonetic: "gawa" },
		samvatsaraNames: {
			indic: {
				englishName: "rejoicing, gladdening",
				sanskritName: { iast: "Nandana", devanagari: "नन्दन" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ནནྡ" },
			sanskritNamesDiffer: false,
		},
	}, // 26
	{
		englishName: "Complete victory",
		tibetanName: { tibetan: "རྣམ་རྒྱལ", wylie: "rnam rgyal", phonetic: "namgyel" },
		samvatsaraNames: {
			indic: {
				englishName: "victory, conquest",
				sanskritName: { iast: "Vijaya", devanagari: "विजय" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིཛཡ" },
			sanskritNamesDiffer: false,
		},
	}, // 27
	{
		englishName: "Victory",
		tibetanName: { tibetan: "རྒྱལ་བ", wylie: "rgyal ba", phonetic: "gyelwa" },
		samvatsaraNames: {
			indic: {
				englishName: "conquest, victory",
				sanskritName: { iast: "Jaya", devanagari: "जय" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཇཡ" },
			sanskritNamesDiffer: false,
		},
	}, // 28
	{
		englishName: "Intoxicating",
		tibetanName: { tibetan: "མྱོས་བྱེད", wylie: "myos byed", phonetic: "nyöjé" },
		samvatsaraNames: {
			indic: {
				englishName: "love or the god of love",
				sanskritName: { iast: "Manmatha", devanagari: "मन्मथ" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "མད" },
			sanskritNamesDiffer: false,
		},
	}, // 29
	{
		englishName: "Ill-faced",
		tibetanName: { tibetan: "གདོང་ངན", wylie: "gdong ngan", phonetic: "dongngen" },
		samvatsaraNames: {
			indic: {
				englishName: "ugly-faced",
				sanskritName: { iast: "Durmukha", devanagari: "दुर्मुख" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "དུརྨུཁ" },
			sanskritNamesDiffer: false,
		},
	}, // 30
	{
		englishName: "Hanging gold",
		tibetanName: { tibetan: "གསེར་འཕྱང", wylie: "gser 'phyang", phonetic: "senchang" },
		samvatsaraNames: {
			indic: {
				englishName: "hanging gold",
				sanskritName: { iast: "Hemalamba", devanagari: "हेमलम्ब" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཧེམལམྦི" },
			sanskritNamesDiffer: false,
		},
	}, // 31
	{
		englishName: "Hanging down",
		tibetanName: { tibetan: "རྣམ་འཕྱང", wylie: "rnam 'phyang", phonetic: "namchang" },
		samvatsaraNames: {
			indic: {
				englishName: "hanging down, pendulous",
				sanskritName: { iast: "Viḷambi", devanagari: "विळम्बि" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིལམྦི" },
			sanskritNamesDiffer: false,
		},
	}, // 32
	{
		englishName: "Transforming",
		tibetanName: { tibetan: "སྒྱུར་བྱེད", wylie: "sgyur byed", phonetic: "gyurjé" },
		samvatsaraNames: {
			indic: {
				englishName: "liable to change, changeable",
				sanskritName: { iast: "Vikāri", devanagari: "विकारि" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིཀརི" },
			sanskritNamesDiffer: false,
		},
	}, // 33
	{
		englishName: "All-possessing",
		tibetanName: { tibetan: "ཀུན་ལྡན", wylie: "kun ldan", phonetic: "künden" },
		samvatsaraNames: {
			indic: {
				englishName: "belonging to night, nocturnal",
				sanskritName: { iast: "Śārvarī", devanagari: "शार्वरी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སརྦཔཏི" },
			sanskritNamesDiffer: true,
		},
	}, // 34
	{
		englishName: "Leaping",
		tibetanName: { tibetan: "འཕར་བ", wylie: "'phar ba", phonetic: "parwa" },
		samvatsaraNames: {
			indic: {
				englishName: "jumping, leaping",
				sanskritName: { iast: "Plava", devanagari: "प्लव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སླབ" },
			sanskritNamesDiffer: false,
		},
	}, // 35
	{
		englishName: "Virtue-making",
		tibetanName: { tibetan: "དགེ་བྱེད", wylie: "dge byed", phonetic: "gejé" },
		samvatsaraNames: {
			indic: {
				englishName: "causing welfare, auspicious",
				sanskritName: { iast: "Śubhakṛt", devanagari: "शुभकृत्" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཤུབྷཀྲིད" },
			sanskritNamesDiffer: false,
		},
	}, // 36
	{
		englishName: "Beautifying",
		tibetanName: { tibetan: "མཛེས་བྱེད", wylie: "mdzes byed", phonetic: "dzejé" },
		samvatsaraNames: {
			indic: {
				englishName: "brilliant, splendid",
				sanskritName: { iast: "Śobhana", devanagari: "शोभन" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཤོབྷན" },
			sanskritNamesDiffer: false,
		},
	}, // 37
	{
		englishName: "Wrathful (feminine)",
		tibetanName: { tibetan: "ཁྲོ་མོ", wylie: "khro mo", phonetic: "tromo" },
		samvatsaraNames: {
			indic: {
				englishName: "passionate, violent",
				sanskritName: { iast: "Krodhī", devanagari: "क्रोधी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཁྲོདྷི" },
			sanskritNamesDiffer: false,
		},
	}, // 38
	{
		englishName: "Manifold wealth",
		tibetanName: { tibetan: "སྣ་ཚོགས་དབྱིག", wylie: "sna tshogs dbyig", phonetic: "natsok yik" },
		samvatsaraNames: {
			indic: {
				englishName: "beneficent to all",
				sanskritName: { iast: "Viśvāvasu", devanagari: "विश्वावसु" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིཤྭབནྡྷུ" },
			sanskritNamesDiffer: false,
		},
	}, // 39
	{
		englishName: "Overwhelming",
		tibetanName: { tibetan: "ཟིལ་གནོན", wylie: "zil gnon", phonetic: "zilnön" },
		samvatsaraNames: {
			indic: {
				englishName: "overthrow, defeat",
				sanskritName: { iast: "Parābhava", devanagari: "पराभव" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པརཱབྷབ" },
			sanskritNamesDiffer: false,
		},
	}, // 40
	{
		englishName: "Monkey",
		tibetanName: { tibetan: "སྤྲེའུ", wylie: "spre'u", phonetic: "treu" },
		samvatsaraNames: {
			indic: {
				englishName: "a monkey",
				sanskritName: { iast: "Plavaṅga", devanagari: "प्लवङ्ग" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲབངྒ" },
			sanskritNamesDiffer: false,
		},
	}, // 41
	{
		englishName: "Peg",
		tibetanName: { tibetan: "ཕུར་བུ", wylie: "phur bu", phonetic: "purbu" },
		samvatsaraNames: {
			indic: {
				englishName: "a pin, bolt",
				sanskritName: { iast: "Kīlaka", devanagari: "कीलक" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཀཱིལཀ" },
			sanskritNamesDiffer: false,
		},
	}, // 42
	{
		englishName: "Peaceful",
		tibetanName: { tibetan: "ཞི་བ", wylie: "zhi ba", phonetic: "zhiwa" },
		samvatsaraNames: {
			indic: {
				englishName: "placid, gentle",
				sanskritName: { iast: "Saumya", devanagari: "सौम्य" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སོམྱ" },
			sanskritNamesDiffer: false,
		},
	}, // 43
	{
		englishName: "Common",
		tibetanName: { tibetan: "ཐུན་མོང", wylie: "thun mong", phonetic: "tünmong" },
		samvatsaraNames: {
			indic: {
				englishName: "belonging or applicable to many",
				sanskritName: { iast: "Sādhāraṇa", devanagari: "साधारण" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སཱདྷརཎ" },
			sanskritNamesDiffer: false,
		},
	}, // 44
	{
		englishName: "Opposition-making",
		tibetanName: { tibetan: "འགལ་བྱེད", wylie: "'gal byed", phonetic: "geljé" },
		samvatsaraNames: {
			indic: {
				englishName: "causing dissension",
				sanskritName: { iast: "Virodhakṛta", devanagari: "विरोधकृत" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "བིརོདྷཀྲིད" },
			sanskritNamesDiffer: false,
		},
	}, // 45
	{
		englishName: "Wholly-holding",
		tibetanName: { tibetan: "ཡོངས་འཛིན", wylie: "yongs 'dzin", phonetic: "yongdzin" },
		samvatsaraNames: {
			indic: {
				englishName: "running round",
				sanskritName: { iast: "Paridhāvī", devanagari: "परिधावी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པརིདྷརི" },
			sanskritNamesDiffer: false,
		},
	}, // 46
	{
		englishName: "Heedless",
		tibetanName: { tibetan: "བག་མེད", wylie: "bag med", phonetic: "bakmé" },
		samvatsaraNames: {
			indic: {
				englishName: "negligent, careless",
				sanskritName: { iast: "Pramādī", devanagari: "प्रमादी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པྲམཱདི" },
			sanskritNamesDiffer: false,
		},
	}, // 47
	{
		englishName: "Complete joy",
		tibetanName: { tibetan: "ཀུན་དགའ", wylie: "kun dga'", phonetic: "künga" },
		samvatsaraNames: {
			indic: {
				englishName: "happiness, joy",
				sanskritName: { iast: "Ānaṃda", devanagari: "आनंद" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཨཱནནྡ" },
			sanskritNamesDiffer: false,
		},
	}, // 48
	{
		englishName: "Demon",
		tibetanName: { tibetan: "སྲིན་བུ", wylie: "srin bu", phonetic: "sinbu" },
		samvatsaraNames: {
			indic: {
				englishName: "an evil or malignant demon",
				sanskritName: { iast: "Rākṣasa", devanagari: "राक्षस" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "རཀྵས" },
			sanskritNamesDiffer: false,
		},
	}, // 49
	{
		englishName: "Fire",
		tibetanName: { tibetan: "མེ", wylie: "me", phonetic: "mé" },
		samvatsaraNames: {
			indic: {
				englishName: "fire",
				sanskritName: { iast: "Anala", devanagari: "अनल" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཨནལ" },
			sanskritNamesDiffer: false,
		},
	}, // 50
	{
		englishName: "Tawny",
		tibetanName: { tibetan: "དམར་སེར་ཅན", wylie: "dmar ser can", phonetic: "marser chen" },
		samvatsaraNames: {
			indic: {
				englishName: "reddish-brown, tawny",
				sanskritName: { iast: "Piṃgala", devanagari: "पिंगल" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "པིངྒལ" },
			sanskritNamesDiffer: false,
		},
	}, // 51
	{
		englishName: "Messenger of time",
		tibetanName: { tibetan: "དུས་ཀྱི་ཕོ་ཉ", wylie: "dus kyi pho nya", phonetic: "dükyi ponya" },
		samvatsaraNames: {
			indic: {
				englishName: "fit for the (present) time",
				sanskritName: { iast: "Kālayukta", devanagari: "कालयुक्त" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཀལཡུཀྟི" },
			sanskritNamesDiffer: false,
		},
	}, // 52
	{
		englishName: "Aim accomplished",
		tibetanName: { tibetan: "དོན་གྲུབ", wylie: "don grub", phonetic: "döndrup" },
		samvatsaraNames: {
			indic: {
				englishName: "one who has accomplished an aim",
				sanskritName: { iast: "Siddhārthī", devanagari: "सिद्धार्थी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "སིདྡྷརྠི" },
			sanskritNamesDiffer: false,
		},
	}, // 53
	{
		englishName: "Fierce",
		tibetanName: { tibetan: "དྲག་པོ", wylie: "drag po", phonetic: "drakpo" },
		samvatsaraNames: {
			indic: {
				englishName: "savageness, fierceness",
				sanskritName: { iast: "Raudra", devanagari: "रौद्र" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "རུདྲ" },
			sanskritNamesDiffer: false,
		},
	}, // 54
	{
		englishName: "Ill-minded",
		tibetanName: { tibetan: "བློ་ངན", wylie: "blo ngan", phonetic: "lo-ngen" },
		samvatsaraNames: {
			indic: {
				englishName: "weak-minded, silly",
				sanskritName: { iast: "Durmati", devanagari: "दुर्मति" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "དུརམཏི" },
			sanskritNamesDiffer: false,
		},
	}, // 55
	{
		englishName: "Great drum",
		tibetanName: { tibetan: "རྔ་ཆེན", wylie: "rnga chen", phonetic: "ngachen" },
		samvatsaraNames: {
			indic: {
				englishName: "a sort of large kettledrum",
				sanskritName: { iast: "Dundubhi", devanagari: "दुन्दुभि" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "དུནདུབྷི" },
			sanskritNamesDiffer: false,
		},
	}, // 56
	{
		englishName: "Blood-spitting",
		tibetanName: { tibetan: "ཁྲག་སྐྱུག", wylie: "khrag skyug", phonetic: "trakkyuk" },
		samvatsaraNames: {
			indic: {
				englishName: "emitting blood",
				sanskritName: { iast: "Rudhirodgārī", devanagari: "रुधिरोद्गारी" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "རུདྷིརུདྒར" },
			sanskritNamesDiffer: false,
		},
	}, // 57
	{
		englishName: "Red-eyed",
		tibetanName: { tibetan: "མིག་དམར", wylie: "mig dmar", phonetic: "mikmar" },
		samvatsaraNames: {
			indic: {
				englishName: "red-eyed",
				sanskritName: { iast: "Raktākṣa", devanagari: "रक्ताक्ष" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "རཀྟཀྵི" },
			sanskritNamesDiffer: false,
		},
	}, // 58
	{
		englishName: "Wrathful (masculine)",
		tibetanName: { tibetan: "ཁྲོ་བོ", wylie: "khro bo", phonetic: "trowo" },
		samvatsaraNames: {
			indic: {
				englishName: "inclined to wrath, passionate",
				sanskritName: { iast: "Krodhana", devanagari: "क्रोधन" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཀྲོདྷན" },
			sanskritNamesDiffer: false,
		},
	}, // 59
	{
		englishName: "Exhaustion",
		tibetanName: { tibetan: "ཟད་པ", wylie: "zad pa", phonetic: "zepa" },
		samvatsaraNames: {
			indic: {
				englishName: "destruction, decay",
				sanskritName: { iast: "Kṣaya", devanagari: "क्षय" },
			},
			asWrittenInTibet: { sanskritInTibetanScript: "ཀྵཡ" },
			sanskritNamesDiffer: false,
		},
	}, // 60
]);

/**
 * Returns the names at a rabjung position.
 *
 * @param position - 1–60. The caller has already computed this via `(Y − 1026) amod 60`, which is
 * always in range, so an out-of-range position is an internal bug, not user input.
 *
 * @throws A `TCT_INTERNAL` error if `position` is not an integer from 1 to 60.
 */
export function rabjungNameOf(position: number): RabjungNames {
	return assertInternal(
		RABJUNG_NAMES[position - 1],
		`rabjung position ${position} is forced into 1..60 by amod and RABJUNG_NAMES has sixty entries`,
	);
}
