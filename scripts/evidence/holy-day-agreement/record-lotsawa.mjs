// node record-lotsawa.mjs <dir> [fromInput] [toInput]
// Run from a scratch directory outside the repository where playwright-core is installed:
//   npm init -y && npm install playwright-core && npx playwright-core install chromium-headless-shell
//   node <repo>/scripts/evidence/holy-day-agreement/record-lotsawa.mjs <dir>
// Playwright is resolved from the current directory and never enters this repository's lockfile.
//
// Types each year into the Lotsawa House Phugpa calculator and saves what its month tables show as
// rendered text (innerText), one lotsawa-YYYY.json per year typed, 1999 to 2100 by default. The year
// typed gives the Tibetan year that begins about February of that Western year. The page's scripts are
// never opened: only the rendered cells are read. The calculator computes in the browser, so after
// the one page load no year sends a request to Lotsawa House.
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { FIRST_INPUT, LAST_INPUT, lotsawaDaysOf, lotsawaFile, PAGE } from "./lotsawa.mjs";

const [dir, from = FIRST_INPUT, to = LAST_INPUT] = process.argv.slice(2);
if (dir === undefined) {
	console.error("usage: node record-lotsawa.mjs <dir> [fromInput] [toInput]");
	process.exit(2);
}
const requireFromCwd = createRequire(pathToFileURL(join(process.cwd(), "package.json")));
const playwright = await import(pathToFileURL(requireFromCwd.resolve("playwright-core")).href);
const { chromium } = playwright.chromium === undefined ? playwright.default : playwright;

mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
try {
	const page = await browser.newPage();
	await page.goto(PAGE);
	await page.waitForSelector("#year-input");
	for (let year = Number(from); year <= Number(to); year++) {
		const months = await page.evaluate((typed) => {
			document.querySelector("#year-input").value = String(typed);
			document.querySelector("#make-calendar").click();
			return [...document.querySelectorAll("table")]
				.filter((t) => /Tibetan Month/.test(t.rows[0]?.cells[0]?.innerText ?? ""))
				.map((t) => ({
					heading: t.rows[0].cells[0].innerText.trim(),
					rows: [...t.rows].slice(1).map((r) => {
						const c = [...r.cells].map((x) => x.innerText.trim());
						return { dayCell: c[2], weekday: c[3], date: c[4], label: c[5] };
					}),
				}));
		}, year);
		writeFileSync(lotsawaFile(dir, year), `${JSON.stringify(months)}\n`);
		lotsawaDaysOf(dir, year);
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
} finally {
	await browser.close();
}
