// Runs scripts/fetch-rabten-holy-days.mjs from a scratch copy of scripts/ against altered page sets.
// usage: node generator-mutants.mjs <repo> <pages dir> <scratch dir>
// The scratch dir is emptied first; keep it and the pages dir outside the repository.
// Expected: the control exits 0, and each of the five altered page sets exits non-zero.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [repo, pages, scratch] = process.argv.slice(2);
rmSync(scratch, { recursive: true, force: true });
mkdirSync(join(scratch, "test", "fixtures"), { recursive: true });
cpSync(join(repo, "scripts"), join(scratch, "scripts"), { recursive: true });

const page = (dir, year) => join(dir, `rabten-${year}.html`);
const once = (text, from, to) => {
	const i = text.indexOf(from);
	if (i < 0) throw new Error(`mutation target not found: ${from}`);
	return text.slice(0, i) + to + text.slice(i + from.length);
};
const mutants = [
	["control", () => {}],
	[
		"a yearly name removed",
		(dir) =>
			writeFileSync(
				page(dir, 2050),
				once(readFileSync(page(dir, 2050), "utf8"), "Saga Dawa Düchen", ""),
			),
	],
	[
		"a misspelt name",
		(dir) =>
			writeFileSync(
				page(dir, 2050),
				once(readFileSync(page(dir, 2050), "utf8"), "Saga Dawa Düchen", "Saga Dawa Duchen"),
			),
	],
	[
		"a Guru Puja tag removed",
		(dir) =>
			writeFileSync(
				page(dir, 2050),
				once(readFileSync(page(dir, 2050), "utf8"), "calTag is-tsog", "calTag is-none"),
			),
	],
	[
		"a moon's title changed",
		(dir) =>
			writeFileSync(
				page(dir, 2050),
				once(readFileSync(page(dir, 2050), "utf8"), 'title="Full moon"', 'title="Full Moon!"'),
			),
	],
	[
		"another year's page",
		(dir) => writeFileSync(page(dir, 2050), readFileSync(page(dir, 2049), "utf8")),
	],
];
let ok = true;
for (const [name, alter] of mutants) {
	const dir = join(scratch, "pages");
	rmSync(dir, { recursive: true, force: true });
	cpSync(pages, dir, { recursive: true });
	alter(dir);
	let status = 0;
	let message = "";
	try {
		execFileSync(process.execPath, [join(scratch, "scripts", "fetch-rabten-holy-days.mjs")], {
			env: { ...process.env, RABTEN_PAGES_DIR: dir },
			stdio: "pipe",
		});
	} catch (error) {
		status = error.status;
		message =
			String(error.stderr)
				.split("\n")
				.find((l) => /Error|expected|unknown|holds/.test(l)) ?? "";
	}
	const wanted = name === "control" ? status === 0 : status !== 0;
	if (!wanted) ok = false;
	console.log(
		`${wanted ? "ok  " : "FAIL"} ${name}: exit ${status} ${message.trim().slice(0, 140)}`,
	);
}
process.exitCode = ok ? 0 : 1;
