import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// A shipped page may state what another calendar prints, and never judges it:
// docs/decisions/2026-12-20-other-calendars-in-shipped-pages.md. This catches the verdict words that
// were once on these pages, in a sentence naming a compared calendar. It is a ratchet, not a proof: a
// verdict in other words, or in a sentence that says "it", passes.
//
// "Misprints" is not on the list on purpose: the page says it of four of FPMT's printed codes, on the
// evidence given beside it, and that is a statement about four codes, not about the calendar.

const ROOT = new URL("../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

const CALENDAR = /FPMT|Steinert|Lotsawa|Rabten|Drukpa|eszthoff/i;
const VERDICT = /\b(?:departs?|misses|leaves blank|leaves? \w+ blank|sides? with|errors?)\b/i;

const PAGES = [
	"README.md",
	"docs/guide.md",
	"docs/why-trust-these-dates.md",
	"docs/how-it-is-calculated.md",
];
const sentencesOf = (text: string) =>
	text
		.split(/\n\s*\n|\n(?=\s*(?:[-|#]|\d+\.) ?)|(?<=[.!?:])\s+(?=[^a-z\s])/)
		.map((sentence) => sentence.replace(/\s+/g, " ").trim());

const verdictsIn = (text: string) =>
	sentencesOf(text)
		.map((sentence) => sentence.replace(/\]\([^)]*\)/g, "]"))
		.filter((sentence) => CALENDAR.test(sentence) && VERDICT.test(sentence));

it("catches sentences these pages once had, and passes the ones that replaced them", () => {
	const old = [
		"Christian Steinert's site departs from that rule, and Lotsawa House sides with the engine on all 23.",
		"The engine also gives three marks on days Rabten leaves blank, each from a skipped date.",
		"The one it misses is Losar 2084, which Rabten prints on 7 March.",
	];
	expect(verdictsIn(`The rule is Janson's. ${old.join(" ")}`)).toEqual(old);
	const now = "Christian Steinert's site gives it the name of the second.";
	expect(verdictsIn(now)).toEqual([]);
});

it("no shipped sentence judges a compared calendar", () => {
	const texts = PAGES.map((path) => [path, read(path)] as const);
	for (const entry of readdirSync(new URL("src/", ROOT), { recursive: true })) {
		const path = `src/${String(entry).replaceAll("\\", "/")}`;
		if (!path.endsWith(".ts")) continue;
		for (const [block] of read(path).matchAll(/\/\*\*[\s\S]*?\*\//g))
			texts.push([path, block.replace(/^\s*\/?\*+\/? ?/gm, "")]);
	}
	const found = texts.flatMap(([path, text]) =>
		verdictsIn(text).map((sentence) => `${path}: ${sentence}`),
	);
	expect(found).toEqual([]);
});
