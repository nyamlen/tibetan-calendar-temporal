import { readFileSync } from "node:fs";

const rows = readFileSync("out.md", "utf8")
	.split("\n")
	.filter((l) => /^\| \d/.test(l))
	.map((l) => l.split("|").map((c) => c.trim()));
let exact = 0,
	exactV = 0,
	hasB = 0,
	longLost = 0;
const strip = (s) => s.toLowerCase();
for (const r of rows) {
	const t = r[3],
		indic = strip(r[6]);
	if (t === indic) exact++;
	const tv = t.replace(/b(?!h)/g, "v");
	if (tv === indic) exactV++;
	if (/b(?!h)/.test(t)) hasB++;
	const noMac = indic.normalize("NFD").replace(/̄/g, "").normalize("NFC");
	if (t !== indic && (t === noMac || tv === noMac)) longLost++;
}
console.log({
	rows: rows.length,
	exactIAST: exact,
	exactIfBreadAsV: exactV,
	rowsWithPlainB: hasB,
	differOnlyByVowelLength: longLost,
});
