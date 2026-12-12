// node compare.mjs
// Counts how many astronomical new and full moons of 2022–2026 fall on a day carrying an FPMT moon
// of the same kind, by the moon's UTC date and by its Indian Standard Time date, for the sentences in
// docs/sources/validation-sources.md and docs/development/testing.md saying FPMT's moon dates follow
// the Tibetan calendar, not astronomy. Exits non-zero unless every expectation below holds.
//
// The phases are Meeus, Astronomical Algorithms, chapter 49, with ΔT taken as 69 s for all five years.
// Floating point is acceptable here: this is evidence about a day boundary, not engine arithmetic,
// and the method is accurate to minutes. Ported from a Python check whose counts it must reproduce.
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
// Node strips the fixture's erasable types on import.
const { FPMT_OBSERVANCES } = await import(
	pathToFileURL(join(repo, "test/fixtures/fpmt-observances.ts")).href
);

const NEW_TERMS = [
	-0.4072, 0.17241, 0.01608, 0.01039, 0.00739, -0.00514, 0.00208, -0.00111, -0.00057, 0.00056,
	-0.00042, 0.00042, 0.00038, -0.00024, -0.00017, -0.00007, 0.00004, 0.00004, 0.00003, 0.00003,
	-0.00003, 0.00003, -0.00002, -0.00002, 0.00002,
];
const FULL_TERMS = [
	-0.40614, 0.17302, 0.01614, 0.01043, 0.00734, -0.00515, 0.00209, -0.00111, -0.00057, 0.00056,
	-0.00042, 0.00042, 0.00038, -0.00024, -0.00017, -0.00007, 0.00004, 0.00004, 0.00003, 0.00003,
	-0.00003, 0.00003, -0.00002, -0.00002, 0.00002,
];
// Index of each term's power of E (the eccentricity correction): E for terms 1, 4, 5, 9, 11, 12, 13; E² for term 6.
const E_POWER = [0, 1, 0, 0, 1, 1, 2, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const PLANETARY_WEIGHTS = [
	0.000325, 0.000165, 0.000164, 0.000126, 0.00011, 0.000062, 0.00006, 0.000056, 0.000047, 0.000042,
	0.00004, 0.000037, 0.000035, 0.000023,
];
const rad = (d) => (d * Math.PI) / 180;

// Julian Ephemeris Day of the phase with lunation number k (integer: new moon; k + 0.5: full moon).
function phaseJde(k, full) {
	const T = k / 1236.85;
	let jde =
		2451550.09766 +
		29.530588861 * k +
		0.00015437 * T ** 2 -
		0.00000015 * T ** 3 +
		0.00000000073 * T ** 4;
	const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
	const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T ** 2 - 0.00000011 * T ** 3);
	const Mp = rad(
		201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4,
	);
	const F = rad(
		160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4,
	);
	const Om = rad(124.7746 - 1.56375588 * k + 0.0020672 * T ** 2 + 0.00000215 * T ** 3);
	const args = [
		Mp,
		M,
		2 * Mp,
		2 * F,
		Mp - M,
		Mp + M,
		2 * M,
		Mp - 2 * F,
		Mp + 2 * F,
		2 * Mp + M,
		3 * Mp,
		M + 2 * F,
		M - 2 * F,
		2 * Mp - M,
		Om,
		Mp + 2 * M,
		2 * Mp - 2 * F,
		3 * M,
		Mp + M - 2 * F,
		2 * Mp + 2 * F,
		Mp + M + 2 * F,
		Mp - M + 2 * F,
		Mp - M - 2 * F,
		3 * Mp + M,
		4 * Mp,
	];
	const terms = full ? FULL_TERMS : NEW_TERMS;
	for (let i = 0; i < terms.length; i++) jde += terms[i] * E ** E_POWER[i] * Math.sin(args[i]);
	const A = [
		299.77 + 0.107408 * k - 0.009173 * T ** 2,
		251.88 + 0.016321 * k,
		251.83 + 26.651886 * k,
		349.42 + 36.412478 * k,
		84.66 + 18.206239 * k,
		141.74 + 53.303771 * k,
		207.14 + 2.453732 * k,
		154.84 + 7.30686 * k,
		34.52 + 27.261239 * k,
		207.19 + 0.121824 * k,
		291.34 + 1.844379 * k,
		161.72 + 24.198154 * k,
		239.56 + 25.513099 * k,
		331.55 + 3.592518 * k,
	];
	for (let i = 0; i < A.length; i++) jde += PLANETARY_WEIGHTS[i] * Math.sin(rad(A[i]));
	return jde;
}

const DELTA_T_MS = 69_000;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const utcMs = (jde) => J2000_MS + (jde - 2451545) * 86_400_000 - DELTA_T_MS;
const isoDate = (ms) => new Date(ms).toISOString().slice(0, 10);
const IST_OFFSET_MS = (5 * 60 + 30) * 60_000;

const START = Date.UTC(2022, 0, 1);
const END = Date.UTC(2027, 0, 1);
const moons = [];
for (
	let k2 = Math.trunc((2021.9 - 2000) * 12.3685 * 2);
	k2 < Math.trunc((2027.05 - 2000) * 12.3685 * 2);
	k2++
) {
	const kind = k2 % 2 === 0 ? "new" : "full";
	const ms = utcMs(phaseJde(k2 / 2, kind === "full"));
	if (ms >= START && ms < END) moons.push({ kind, ms });
}

const fpmtMoons = new Set(
	FPMT_OBSERVANCES.filter((row) => row.moon !== undefined).map((row) => `${row.iso} ${row.moon}`),
);
const count = (offsetMs) =>
	moons.filter(({ kind, ms }) => fpmtMoons.has(`${isoDate(ms + offsetMs)} ${kind}`)).length;
const byUtc = count(0);
const byIst = count(IST_OFFSET_MS);
const february2025New = moons.find(
	({ kind, ms }) => kind === "new" && isoDate(ms).startsWith("2025-02"),
);

console.log(`astronomical moons, 2022–2026: ${moons.length}`);
console.log(`on an FPMT moon of the same kind by UTC date: ${byUtc} of ${moons.length}`);
console.log(`on an FPMT moon of the same kind by IST date: ${byIst} of ${moons.length}`);
console.log(`new moon of February 2025: ${new Date(february2025New.ms).toISOString()}`);

const failures = [];
const expect = (label, actual, expected) => {
	if (actual !== expected) failures.push(`${label}: expected ${expected}, got ${actual}`);
};
expect("astronomical moons", moons.length, 124);
expect("by UTC date", byUtc, 114);
expect("by IST date", byIst, 84);
expect("February 2025 new moon, UTC date", isoDate(february2025New.ms), "2025-02-28");
if (failures.length > 0) {
	for (const failure of failures) console.error(failure);
	process.exit(1);
}
console.log("every expectation holds");
