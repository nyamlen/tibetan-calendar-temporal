// Letter-for-letter transliteration of Sanskrit written in Tibetan script (Csoma §233),
// read under Sanskrit rules: every stack carries an inherent "a" unless a vowel sign follows.
// Usage: node translit.mjs <path-to-rabjung-names.ts>
import { pathToFileURL } from "node:url";

const { RABJUNG_NAMES } = await import(pathToFileURL(process.argv[2]).href);

const BASE = {
	ཀ: "k",
	ཁ: "kh",
	ག: "g",
	གྷ: "gh",
	ང: "ṅ",
	ཅ: "c",
	ཆ: "ch",
	ཇ: "j",
	ཉ: "ñ",
	ཙ: "c",
	ཚ: "ch",
	ཛ: "j",
	ཛྷ: "jh",
	ཊ: "ṭ",
	ཋ: "ṭh",
	ཌ: "ḍ",
	ཌྷ: "ḍh",
	ཎ: "ṇ",
	ཏ: "t",
	ཐ: "th",
	ད: "d",
	དྷ: "dh",
	ན: "n",
	པ: "p",
	ཕ: "ph",
	བ: "b",
	བྷ: "bh",
	མ: "m",
	ཡ: "y",
	ར: "r",
	ལ: "l",
	ཝ: "v",
	ཤ: "ś",
	ཥ: "ṣ",
	ས: "s",
	ཧ: "h",
	ཀྵ: "kṣ",
	ཨ: "",
};
// Subjoined letters are the base letters shifted by 0x50.
const SUB = {};
for (const [ch, v] of Object.entries(BASE)) {
	if (ch.length === 1) {
		const cp = ch.codePointAt(0);
		if (cp >= 0x0f40 && cp <= 0x0f6c) SUB[String.fromCodePoint(cp + 0x50)] = v;
	}
}
SUB["ྭ"] = "v"; // subjoined wa
SUB["ྷ"] = "h"; // subjoined ha (aspiration)
SUB["ྵ"] = "ṣ";
SUB["ྱ"] = "y";
SUB["ྲ"] = "r";
SUB["ླ"] = "l";

const VOWEL = {
	"ཱ": "ā",
	"ི": "i",
	"ཱི": "ī",
	"ུ": "u",
	"ཱུ": "ū",
	"ྲྀ": "ṛ",
	"ྀ": "ṛ",
	"ེ": "e",
	"ཻ": "ai",
	"ོ": "o",
	"ཽ": "au",
};

function transliterate(s) {
	const chars = [...s.normalize("NFD")];
	let out = "";
	let i = 0;
	const notes = [];
	while (i < chars.length) {
		const c = chars[i];
		if (c === "་") {
			out += "·";
			i++;
			continue;
		} // tsheg kept visible
		let cons;
		if (
			chars[i + 1] !== undefined &&
			"ྷྵ".includes(chars[i + 1]) &&
			BASE[c + chars[i + 1]] !== undefined
		) {
			cons = BASE[c + chars[i + 1]];
			i += 2;
		} else if (BASE[c] !== undefined) {
			cons = BASE[c];
			i++;
		} else {
			notes.push(`unknown ${c} U+${c.codePointAt(0).toString(16)}`);
			out += "?";
			i++;
			continue;
		}
		while (i < chars.length && SUB[chars[i]] !== undefined) {
			cons += SUB[chars[i]];
			i++;
		}
		let vowel = "a";
		// Long vowels: a-chung (0F71) followed by i/u.
		if (chars[i] === "ཱ" && (chars[i + 1] === "ི" || chars[i + 1] === "ུ")) {
			vowel = VOWEL[chars[i] + chars[i + 1]];
			i += 2;
		} else if (VOWEL[chars[i]] !== undefined) {
			vowel = VOWEL[chars[i]];
			i++;
		}
		out += cons + vowel;
		while (chars[i] === "ཾ" || chars[i] === "ཿ") {
			out += chars[i] === "ཾ" ? "ṃ" : "ḥ";
			i++;
		}
		if (chars[i] === "྄") {
			out = out.slice(0, -1);
			i++;
		} // virama drops the vowel
	}
	return { out, notes };
}

// A comparison skeleton: drop diacritics and the conventions that differ between Csoma, IAST
// and Tibetan-script Sanskrit (b/v, sh/ś, final short vowel), so that only real differences show.
function skeleton(s) {
	return s
		.toLowerCase()
		.normalize("NFD")
		.replace(/[̀-ͯ]/g, "")
		.replace(/[·'’ -]/g, "")
		.replace(/chh/g, "ch")
		.replace(/sh/g, "s")
		.replace(/w/g, "v")
		.replace(/b/g, "v")
		.replace(/([^aeiou])h/g, "$1")
		.replace(/[aeiou]$/, "");
}

const rows = [];
for (const r of RABJUNG_NAMES) {
	const { out, notes } = transliterate(r.csomaTibetan);
	const readings = r.csomaRoman.split("|");
	const sk = skeleton(out);
	const matchIdx = readings.findIndex((x) => skeleton(x) === sk);
	const indicMatch = skeleton(r.iast) === sk;
	rows.push({
		pos: r.position,
		script: r.csomaTibetan,
		translit: out,
		csoma: readings.join(" | "),
		indic: r.iast,
		csomaMatch: matchIdx === -1 ? "—" : matchIdx === 0 ? "first" : "second",
		indicMatch: indicMatch ? "yes" : "",
		notes: notes.join("; "),
	});
}
const fmt = (r) =>
	`| ${r.pos} | ${r.script} | ${r.translit} | ${r.csoma} | ${r.csomaMatch} | ${r.indic} | ${r.indicMatch} | ${r.notes} |`;
console.log(
	"| # | Script | Transliteration | Csoma §232 | Matches Csoma | Indic IAST | Matches Indic | Notes |",
);
console.log("|---|---|---|---|---|---|---|---|");
for (const r of rows) console.log(fmt(r));
const counts = { first: 0, second: 0, "—": 0 };
for (const r of rows) counts[r.csomaMatch]++;
console.error(JSON.stringify({ counts, unknown: rows.filter((r) => r.notes).length }));
