// Prints the Tibetan name's authored English beside Monier-Williams' selected gloss of the Indic name.
// Usage: node glosses.mjs <rabjung-names.ts> <rabjung-names.data.json>
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const { RABJUNG_NAMES } = await import(pathToFileURL(process.argv[2]).href);
const authored = JSON.parse(readFileSync(process.argv[3], "utf8"));
const DIVERGE = new Set([16, 17, 18, 20, 34]);
console.log("| # | Tibetan | English of the Tibetan | Indic | MW selected | composed | diverge |");
console.log("|---|---|---|---|---|---|---|");
for (const r of RABJUNG_NAMES) {
	const sel = r.selected ?? r.composed ?? "—";
	console.log(
		`| ${r.position} | ${r.wylie} | ${authored[r.position].english} | ${r.iast} | ${sel} | ${r.composed ? "yes" : ""} | ${DIVERGE.has(r.position) ? "yes" : ""} |`,
	);
}
