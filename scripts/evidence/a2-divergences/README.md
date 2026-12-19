# Evidence: where the two values of `a₂` disagree, and which one `@hnw/date-tibetan` follows

Written 2026-12-19.
Two documents cite what these scripts measured: `docs/other-implementations.md`, on which value of `a₂` `@hnw/date-tibetan` follows, and `docs/development/roadmap.md`, on how many days could settle Bhutan's `a₂`.

## What is here

- `bhutan.mjs` lists the days from 1950 to 2047 CE on which `BHUTAN_A2_ROUNDED` and `BHUTAN_A2_EXACT` disagree.
- `hnw.mjs` compares `@hnw/date-tibetan` with both Phugpa configs on the nine days around 2001-02-10, 2006-05-10 and 2025-11-19.
  It reads only the dates the package computes, never its source.

## How to run

Both import `dist/`, so build first.
`hnw.mjs` resolves `@hnw/date-tibetan` from the directory it is run in, which must be outside the repository: the package is never a dependency of this one.

```sh
npm run build
node scripts/evidence/a2-divergences/bhutan.mjs

mkdir ../hnw-scratch && cd ../hnw-scratch && npm init -y && npm install @hnw/date-tibetan
node ../tibetan-calendar-temporal/scripts/evidence/a2-divergences/hnw.mjs
```

## What it showed, 2026-12-19

| Check | Result |
|---|---|
| Bhutanese days, 1950–2047, differing in day number, month or first-of-a-doubled-pair mark | 11 |
| the same, counting the second-of-a-pair mark too | 14 |
| of the 11, in 2001, 2004 and 2020 | 2001-12-10, 2004-04-10, 2020-04-22 and 2020-04-23 |
| the next after 2020 | 2047-07-02 |
| `@hnw/date-tibetan` 1.0.2 against `PHUGPA_A2_ROUNDED`, nine days | 9 of 9 equal |
| against `PHUGPA_A2_EXACT` | 4 of 9 equal; it differs on 2001-02-10, 2006-05-09, 2006-05-10, 2025-11-18 and 2025-11-19 |
