import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { headingSlug } from "../scripts/heading-slug.ts";

// Every shipped document opens with a contents list: a reader arriving from npm has no sidebar.
// The documents are read from package.json#files, so one joining the tarball is covered here
// without an edit to this suite.

const root = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8")) as { files: string[] };
const documents = [...new Set(["README.md", ...pkg.files.filter((file) => file.endsWith(".md"))])];

const stripFences = (markdown: string) =>
	markdown.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "");

interface Heading {
	readonly level: number;
	readonly text: string;
	readonly anchor: string;
}

function headingsOf(markdown: string): Heading[] {
	const seen = new Map<string, number>();
	const headings: Heading[] = [];
	for (const [, hashes, text] of stripFences(markdown).matchAll(/^(#{1,6})\s+(.+?)\s*#*$/gm)) {
		if (hashes === undefined || text === undefined) continue;
		const base = headingSlug(text);
		const count = seen.get(base) ?? 0;
		seen.set(base, count + 1);
		headings.push({ level: hashes.length, text, anchor: count === 0 ? base : `${base}-${count}` });
	}
	return headings;
}

function contentsOf(markdown: string): string[] {
	const lines = stripFences(markdown).split("\n");
	const start = lines.indexOf("## Contents");
	if (start === -1) return [];
	const block: string[] = [];
	for (const line of lines.slice(start + 1)) {
		if (/^#{1,6}\s/.test(line)) break;
		if (line.trim() !== "") block.push(line);
	}
	return block;
}

describe.each(documents)("%s", (document) => {
	const markdown = readFileSync(new URL(document, root), "utf8");
	const headings = headingsOf(markdown);
	const contentsAt = headings.findIndex(
		(heading) => heading.level === 2 && heading.text === "Contents",
	);

	it("has a ## Contents", () => {
		expect(contentsAt).toBeGreaterThanOrEqual(0);
	});

	it("lists every ## and ### heading after it, in order, each linked by its GitHub anchor", () => {
		const expected = headings
			.slice(contentsAt + 1)
			.filter((heading) => heading.level === 2 || heading.level === 3)
			.map((heading) => `${"  ".repeat(heading.level - 2)}- [${heading.text}](#${heading.anchor})`);
		expect(contentsOf(markdown)).toEqual(expected);
	});
});

// scripts/heading-slug.ts, which check:links shares, against the anchors github-slugger 2.0.0 gives,
// recorded 2026-12-19. The first two broke a link that both checks passed while each kept its own
// copy of a slug that kept `₂` and collapsed runs of spaces.
describe("the heading slug", () => {
	it.each([
		["What `a₂` is, and why there are two of them", "what-a-is-and-why-there-are-two-of-them"],
		["The 67 : 65 relation", "the-67--65-relation"],
		[
			"Doubled and skipped days — the part that surprises everyone",
			"doubled-and-skipped-days--the-part-that-surprises-everyone",
		],
		["x² and H₂O", "x-and-ho"],
		["snake_case name", "snake_case-name"],
		[
			"A second sixty-year cycle: the element–animal names",
			"a-second-sixty-year-cycle-the-elementanimal-names",
		],
		[
			"Node 24 has `--harmony-temporal`, and you should not use it here",
			"node-24-has---harmony-temporal-and-you-should-not-use-it-here",
		],
		["The Tibetan (Phugpa) calendar", "the-tibetan-phugpa-calendar"],
	])("%s", (heading, anchor) => {
		expect(headingSlug(heading)).toBe(anchor);
	});
});
