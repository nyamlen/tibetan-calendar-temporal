import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every shipped document opens with a contents list: a reader arriving from npm has no sidebar.
// The documents are read from package.json#files, so one joining the tarball is covered here
// without an edit to this suite.

const root = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8")) as { files: string[] };
const documents = [...new Set(["README.md", ...pkg.files.filter((file) => file.endsWith(".md"))])];

const INVISIBLE = /[\u{FE00}-\u{FE0F}\u{200B}-\u{200D}\u{2060}]/gu;

// GitHub's anchor: each space becomes its own hyphen, so "67 : 65" gives "67--65".
const githubSlug = (heading: string) =>
	heading
		.trim()
		.toLowerCase()
		.replace(INVISIBLE, "")
		.replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
		.replace(/ /g, "-");

// scripts/check-links.mjs' anchor, which collapses runs of whitespace. Where the two differ, a link
// passes check:links and breaks on GitHub, so such a heading is refused rather than linked.
const checkLinksSlug = (heading: string) =>
	heading
		.trim()
		.toLowerCase()
		.replace(INVISIBLE, "")
		.replace(/[^\p{L}\p{N}\s-]/gu, "")
		.replace(/\s+/g, "-");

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
		const base = githubSlug(text);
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

	it("has no heading whose GitHub anchor differs from check:links'", () => {
		const differing = headings
			.filter((heading) => githubSlug(heading.text) !== checkLinksSlug(heading.text))
			.map((heading) => heading.text);
		expect(differing).toEqual([]);
	});
});
